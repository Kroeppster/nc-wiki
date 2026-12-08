#!/usr/bin/env python3
"""
================================================================================
LÖSUNGEN DER ÜBUNGSSERIEN VEREINHEITLICHEN
================================================================================
Ziel: Jede Übungsserie hat ein Aufgaben-PDF OHNE Lösung und daneben ein eigenes
Lösungs-PDF im Format des NCWiki-Formatierungstools - Lösungstabelle und
Lösungsschlüssel auf dem echten Antwortbogen (nur die Spalte des Untertests
schwarz). So lässt sich jede Serie auch mit «Antwortbogen auswerten» prüfen.

    pip install pymupdf pyyaml
    python3 scripts/loesungen-vereinheitlichen.py objekte-im-raum          # nur lesen, Bericht
    python3 scripts/loesungen-vereinheitlichen.py objekte-im-raum --probe DIR
        # baut alles in DIR (Kopie), das Repo bleibt unberührt - zum Ansehen
    python3 scripts/loesungen-vereinheitlichen.py objekte-im-raum --schreiben
        # ersetzt die PDFs im Repo, trägt die Lösungen in
        # data/uebungsserien-loesungen.yaml ein und passt data/downloads.yaml an
    python3 scripts/loesungen-vereinheitlichen.py objekte-im-raum --nur-daten
        # nur data/uebungsserien-loesungen.yaml (für «Antwortbogen auswerten»),
        # die PDFs bleiben, wie sie sind

Das Lösungs-PDF baut das Formatierungstool (privat, eigenes Repo:
werkzeug/loesungen_nachbauen.py) - Pfad in der Umgebungsvariablen
FORMATIERUNGSTOOL, sonst ../ncwiki-formatierungstool. Dazu Typst wie dort.

WAS DAS SKRIPT TUT, je Serie und Sprache (Deutsch im Ordner, fr/ und it/):
  1. Lösung finden: eigene Datei <Name>_Loesung.pdf, sonst die Lösungsseiten
     am Ende des Aufgaben-PDFs (Überschrift «Lösungen/Solutions/Soluzioni»).
  2. Buchstaben lesen: «1) B» bzw. «1 B». Übernommen wird nur, was eindeutig
     ist: jede Nummer 1..n genau einmal, nur A-E. Sonst: Meldung, nichts
     geschrieben (lieber keine Lösung als eine verrutschte).
  3. Französisch/Italienisch mit Deutsch vergleichen (gleicher Dateiname).
  4. Stehen auf den alten Lösungsseiten mehr als die Buchstaben (Erklärungen,
     Rechenwege, Bilder), kommen sie hinten ins neue Lösungs-PDF. Seiten mit
     nur den Buchstaben ersetzt das neue Lösungsblatt.
  5. Lösungsseiten im Aufgaben-PDF werden dort entfernt.
================================================================================
"""
import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

import pymupdf
import yaml

PROJEKT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORDNER = os.path.join(PROJEKT, 'assets', 'downloads', 'uebungsaufgaben')
TOOL = os.environ.get('FORMATIERUNGSTOOL', os.path.join(os.path.dirname(PROJEKT), 'ncwiki-formatierungstool'))
DATEN = os.path.join(PROJEKT, 'data', 'uebungsserien-loesungen.yaml')
# SONDERFÄLLE, die die Regeln oben nicht erkennen - von Hand geprüft (Dezember 2026):
#   seiten     Lösungsseiten im Aufgaben-PDF (1-basiert): werden entfernt; was mehr
#              als die Liste zeigt (Lösung im Bild, Lösungswege), kommt hinten ins
#              neue Lösungs-PDF
#   schneiden  {Seite: Überschrift}: Seite mit Aufgabe UND Anfang der Lösungsliste -
#              die Liste (ab der Überschrift) wird auf der Seite weiss abgedeckt,
#              die Aufgabe bleibt
VON_HAND = {
    'fr/2025_muster-zuordnen_S04': dict(seiten=[6, 7, 8, 9, 10, 11]),          # Liste S. 6, S. 7-11 Lösung im Bild
    'fr/2022_quantitative-probleme_S02': dict(seiten=[11, 12, 13, 14, 15]),    # Liste, dann Lösungswege (deutsch)
    'fr/2024_quantitative-probleme_S02': dict(seiten=[7], schneiden={6: 'Réponses'}),
    'fr/2024_quantitative-probleme_S03': dict(seiten=[7], schneiden={6: 'Réponses'}),
}
# Überschrift der Schlüsselseite im Tool (sprache/*.yaml: loesungsschluessel)
FERTIG = ('Lösungsschlüssel', 'Grille de correction', 'Chiave di correzione')
DOWNLOADS = os.path.join(PROJEKT, 'data', 'downloads.yaml')
SPRACHEN = ('de', 'fr', 'it')

# Thema im Dateinamen -> Spalte des Antwortbogens (Schlüssel im Formatierungstool)
SPALTE = {
    'muster-zuordnen': 'muster-zuordnen', 'med-nat-grundverstaendnis': 'med-nat',
    'objekte-im-raum': 'objekte-im-raum', 'schlauchfiguren': 'objekte-im-raum',
    'quantitative-probleme': 'quantitative-probleme', 'textverstaendnis': 'textverstaendnis',
    'figuren-einpraegen': 'figuren-lernen', 'fakten-einpraegen': 'fakten-lernen',
    'diagramme-tabellen': 'diagramme-tabellen',
}
# Name des Untertests, wo er vom Bogentitel abweicht (alter Untertest)
UNTERTEST = {'schlauchfiguren': {'de': 'Schlauchfiguren', 'fr': 'Figures tubulaires', 'it': 'Figure tubulari'}}
SERIE = {'de': 'Serie {n} ({j})', 'fr': 'Série {n} ({j})', 'it': 'Serie {n} ({j})'}
# Überschrift der Lösungsseite - in einigen PDFs verstümmelt («Lösungen¨», «Solu»),
# mit Zusatz («MedNat Lösungen, Serie 2») oder französisch «Réponses».
LOESUNG_KOPF = re.compile(r'^.*\b(Lösung|Solu|Réponse|Risposte|Correzion|Corrigé)\S*.*$', re.M | re.I)
# Vermerke, bei denen eine Lösung nicht als Buchstabe stimmt - dann von Hand
UNLOESBAR = re.compile(r'not solvable|non[- ]résolvable|non risolvibil|nicht lösbar|unlösbar', re.I)
# «1) B», «1. B», «1 B», «1) (B)», auch mit Zeilenumbruch dazwischen. Die Nummer
# muss am Zeilenanfang stehen, sonst zählen Zahlen aus Rechenwegen mit.
ZWSP = '\u200b'
PAAR = re.compile(r'(?m)^[ \t]*(\d{1,2})[ \t]*[).:]?\s*\(?([A-E])\)?(?![A-Za-zÀ-ÿ0-9])')


def text_von(seite):
    return seite.get_text().replace(ZWSP, '')


NAME = re.compile(r'^(\d{4})_([a-z-]+)_S(\d{2})\.pdf$')


def lizenz(sprache):
    with open(os.path.join(PROJEKT, 'i18n', f'{sprache}.yaml'), encoding='utf-8') as f:
        t = yaml.safe_load(f)
    return ' '.join([t['uebungsaufgaben_license_prefix'], t['uebungsaufgaben_license_link'],
                     t['uebungsaufgaben_license_suffix']]) + ' © NCWiki'


def paare(text):
    """Nummer -> Buchstabe; None, wenn eine Nummer zwei verschiedene Buchstaben hat."""
    aus = {}
    for nr, b in PAAR.findall(text.replace(ZWSP, '')):
        nr = int(nr)
        if nr in aus and aus[nr] != b:
            return None
        aus[nr] = b
    return aus


def nur_buchstaben(seite):
    """Steht auf der Seite mehr als Überschrift, «1) B»-Paare und Fusszeile?"""
    t = text_von(seite)
    t = LOESUNG_KOPF.sub(' ', t)
    t = PAAR.sub(' ', t)
    t = re.sub(r'\d*\s*nc-wiki\.ch|\bS\.\s*\d+|^\s*\d+\s*$', ' ', t, flags=re.M | re.I)
    t = re.sub(r'^.*\bS[ée]rie\b.*$', ' ', t, flags=re.M)        # Titelzeile «… – Serie 2 (2022)»
    # Ein Titel («Testserie 28. Mai», «18 Aufgaben Zeit: 50 Minuten») ist keine
    # Erklärung - erst ab einem Dutzend Wörtern kommt die Seite mit.
    return len(t.split()) <= 12


def mit_aufgabe(seite):
    """Steht auf der Seite (auch) eine Aufgabe? Eine Frage «16) Un patient
    reçoit …» oder Antwortmöglichkeiten mit Text «(A) Aucune …». Solche Seiten
    werden NIE aus dem Aufgaben-PDF genommen."""
    t = text_von(seite)
    return bool(re.search(r'(?m)^[ \t]*\d{1,2}[ \t]*[).][ \t]*\S.{30,}', t)
                or re.search(r'(?m)^[ \t]*\([A-E]\)[ \t]*\S.{3,}', t))


def oben(seite, zeichen=260):
    """Der Anfang der Seite (ohne leere Zeilen) - dort steht eine Überschrift."""
    return re.sub(r'\s+', ' ', text_von(seite)).strip()[:zeichen]


def antwortseite(seite):
    """Seite mit Antwortmöglichkeiten je Aufgabe («(A)», gleich darauf «(B)»,
    z. B. die Bild-Lösungen bei Muster zuordnen): dort ist «1) (A)» KEINE Lösung.
    In einer Lösungsliste «1) (A) 2) (B)» steht immer eine Nummer dazwischen."""
    return bool(re.search(r'\(A\)\s*\(B\)', text_von(seite)))


QUELLEN = re.compile(r'^(\d+\s*)?(nc-wiki\.ch\s*)?(Quellen|Sources|Fonti|Bildquellen|Références)\b', re.I)


def kopf(seite):
    """Trägt die Seite oben eine Lösungsüberschrift? Nur eine kurze Zeile unter
    den ersten sechs, die nicht mit einer Aufgabennummer beginnt - sonst zählte
    «17) Sie müssen eine 0.9% NaCl Lösung …» als Überschrift."""
    zeilen = [z.strip() for z in text_von(seite).split('\n') if z.strip()][:6]
    return any(len(z) <= 70 and not re.match(r'\d+\s*[).]', z) and LOESUNG_KOPF.search(z) for z in zeilen)


def seiten_am_ende(doc):
    """Die Lösungsseiten am ENDE eines Aufgaben-PDFs. Von hinten her: eine
    Quellenseite ganz am Schluss wird übersprungen (bleibt im Aufgaben-PDF);
    dann Seiten mit Lösungsüberschrift oder mit einer Liste «Nummer Buchstabe»,
    bis der Anfang der Liste (Aufgabe 1) und eine Überschrift dabei sind -
    höchstens vier. Dahinter dürfen «Hinweise zu den Lösungen» stehen."""
    i = len(doc) - 1
    while i >= 0 and QUELLEN.match(oben(doc[i])):
        i -= 1
    hinten, nummern, mit_kopf = [], set(), False
    while i >= 0 and len(hinten) < 4:
        if antwortseite(doc[i]):
            break
        k = kopf(doc[i])
        p = PAAR.findall(text_von(doc[i]))
        if not (k or len(p) >= 4):
            break
        hinten.insert(0, i)
        nummern |= {int(n) for n, _ in p}
        mit_kopf |= k
        if mit_kopf and 1 in nummern:
            break
        i -= 1
    return hinten if mit_kopf else []


def liste_aus(doc, seiten, text=''):
    """(buchstaben) oder Fehlertext - aus genau diesen Seiten (und text davor)."""
    text = text + '\n'.join(text_von(doc[i]) for i in seiten)
    if UNLOESBAR.search(text):
        return 'Vermerk «nicht lösbar» auf der Lösungsseite - von Hand klären'
    p = paare(text)
    if p is None:
        return 'eine Nummer mit zwei verschiedenen Buchstaben'
    n = max(p) if p else 0
    if n > 18:
        return f'{n} Aufgaben - der Antwortbogen hat nur 18 Zeilen je Untertest'
    if n < 10 or sorted(p) != list(range(1, n + 1)):
        fehlt = [i for i in range(1, n + 1) if i not in p]
        return f'Liste unvollständig (bis {n}, fehlt {fehlt})' if n else 'keine Liste «Nummer Buchstabe»'
    return [p[i] for i in range(1, n + 1)]


def loesung_lesen(pfad):
    """dict(loesungen, quelle, seiten, eigen, nur, bild_loesung) oder Fehlertext.

    Zwei mögliche Fundstellen: die Liste hinten im Aufgaben-PDF und das eigene
    Lösungs-PDF. Gelten beide, müssen sie übereinstimmen. Hat das Lösungs-PDF
    keine Buchstaben (nur Bilder mit markierter Antwort), zählt die Liste im
    Aufgaben-PDF, und das alte Lösungs-PDF kommt ganz als Erklärung mit."""
    eigen = pfad[:-4] + '_Loesung.pdf'
    a = pymupdf.open(pfad)
    schluessel = os.path.relpath(pfad, ORDNER).split(os.sep, 1)[1][:-4]
    if schluessel in VON_HAND and len(a) >= max(VON_HAND[schluessel]['seiten']):   # sonst schon ausgetauscht
        vh = VON_HAND[schluessel]
        ende = [x - 1 for x in vh['seiten']]
        schnitt, vorweg = {}, ''
        for nr, wort in vh.get('schneiden', {}).items():
            seite = a[nr - 1]
            y = max(r.y0 for r in seite.search_for(wort))     # die Überschrift: letzter Treffer
            schnitt[nr] = y
            vorweg += seite.get_text('text', clip=pymupdf.Rect(0, y - 2, seite.rect.width, seite.rect.height)) + '\n'
        l = liste_aus(a, [i for i in ende if not antwortseite(a[i])], vorweg)
        if not isinstance(l, list):
            return f'Sonderfall: {l}'
        return dict(loesungen=l, quelle=os.path.basename(pfad), seiten=vh['seiten'], eigen=False,
                    nur=all(nur_buchstaben(a[i]) for i in ende), bild_loesung=False,
                    entfernen=vh['seiten'], schneiden=schnitt, hinweis='Sonderfall (VON_HAND)')
    ende = seiten_am_ende(a)
    aus_aufgaben = liste_aus(a, ende) if ende else 'keine Lösungsseite am Ende'
    aus_eigen, e_seiten, e = None, [], None
    if os.path.exists(eigen):
        e = pymupdf.open(eigen)
        e_seiten = [i for i in range(len(e)) if not antwortseite(e[i])]
        aus_eigen = liste_aus(e, e_seiten) if e_seiten else 'nur Bild-Lösungen'
    ok_a, ok_e = isinstance(aus_aufgaben, list), isinstance(aus_eigen, list)
    if ok_a and ok_e and aus_aufgaben != aus_eigen:
        abw = [i + 1 for i, (x, y) in enumerate(zip(aus_aufgaben, aus_eigen)) if x != y]
        return f'Lösungsliste im Aufgaben-PDF und Lösungs-PDF widersprechen sich (Aufgaben {abw})'
    hinweis = None
    if ok_a and any(mit_aufgabe(a[i]) for i in ende):
        gemischt = [i + 1 for i in ende if mit_aufgabe(a[i])]
        if not ok_e:
            return f'Lösungsliste steht auf einer Seite zusammen mit einer Aufgabe (S. {gemischt}) - von Hand trennen'
        hinweis = f'Lösungsliste im Aufgaben-PDF bleibt stehen (S. {gemischt} hat auch eine Aufgabe) - von Hand trennen'
        ok_a, ende = False, []
    if ok_e:
        # Schon im Format des Tools (Seite mit dem Lösungsschlüssel auf dem
        # Antwortbogen)? Dann bleibt das Lösungs-PDF, wie es ist.
        fertig = any(e[i].get_text().lstrip().startswith(FERTIG) for i in range(len(e)))
        return dict(loesungen=aus_eigen, quelle=os.path.basename(eigen), seiten=[i + 1 for i in range(len(e))],
                    eigen=True, nur=fertig or all(nur_buchstaben(e[i]) for i in range(len(e))), bild_loesung=False,
                    entfernen=[i + 1 for i in ende] if ok_a else [], hinweis=hinweis, fertig=fertig)
    if ok_a:
        return dict(loesungen=aus_aufgaben, quelle=os.path.basename(pfad), seiten=[i + 1 for i in ende],
                    eigen=e is not None, nur=all(nur_buchstaben(a[i]) for i in ende), bild_loesung=e is not None,
                    entfernen=[i + 1 for i in ende], hinweis=None)
    if e is not None:
        return f'Lösungs-PDF: {aus_eigen}; Aufgaben-PDF: {aus_aufgaben}'
    return aus_aufgaben


def serien(untertest):
    aus = []
    for sprache in SPRACHEN:
        ordner = os.path.join(ORDNER, untertest, '' if sprache == 'de' else sprache)
        for p in sorted(glob.glob(os.path.join(ordner, '*.pdf'))):
            m = NAME.match(os.path.basename(p))
            if m and m.group(2) in SPALTE:
                aus.append(dict(sprache=sprache, pfad=p, jahr=m.group(1), thema=m.group(2), nr=int(m.group(3)),
                                name=os.path.basename(p)[:-4]))
    return aus


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('untertest', help='Ordner unter assets/downloads/uebungsaufgaben/, z. B. objekte-im-raum')
    ap.add_argument('--probe', metavar='ORDNER', help='alles in diesen Ordner bauen, Repo unberührt')
    ap.add_argument('--schreiben', action='store_true', help='im Repo ersetzen und eintragen')
    ap.add_argument('--nur-daten', action='store_true',
                    help='nur die Lösungen in data/uebungsserien-loesungen.yaml eintragen, PDFs unberührt')
    ap.add_argument('--bericht', metavar='JSON', help='Ergebnis je Serie als JSON (für die Kontrolle)')
    ap.add_argument('--alle-lesbaren', action='store_true',
                    help='mit --schreiben: alle gelesenen Serien schreiben, auch mit Abweichung zu Deutsch '
                         '(die nicht lesbaren bleiben ohnehin unverändert)')
    ap.add_argument('--ohne-gemeldete', action='store_true',
                    help='mit --schreiben: Serien mit Meldung auslassen (bleiben unverändert), die anderen schreiben')
    a = ap.parse_args()

    liste = serien(a.untertest)
    fehler, ergebnis = [], []
    de = {}
    for s in liste:
        r = loesung_lesen(s['pfad'])
        if isinstance(r, str):
            fehler.append(f"{s['sprache']}/{s['name']}: {r}")
            continue
        s.update(r)
        # Figuren/Fakten 2022: auch das Einprägephase-PDF trägt hinten die Lösung
        ep = s['pfad'][:-4] + '_Einpraegephase.pdf'
        s['einpraegen_entfernen'] = []
        if os.path.exists(ep):
            d = pymupdf.open(ep)
            ende = seiten_am_ende(d)
            if ende:
                l = liste_aus(d, ende)
                if l != s['loesungen']:
                    fehler.append(f"{s['sprache']}/{s['name']}: Lösung im Einprägephase-PDF passt nicht ({l})")
                    s['abweichung'] = ['Einprägephase']
                s['einpraegen_entfernen'] = [i + 1 for i in ende]
        if s['sprache'] == 'de':
            de[s['name']] = s['loesungen']
        ergebnis.append(s)
    for s in ergebnis:
        if s['sprache'] != 'de' and s['name'] in de and de[s['name']] != s['loesungen']:
            abw = [f"{i + 1}: de {x} / {s['sprache']} {y}" for i, (x, y) in enumerate(zip(de[s['name']], s['loesungen'])) if x != y]
            fehler.append(f"{s['sprache']}/{s['name']}: weicht von Deutsch ab ({', '.join(abw)})")
            s['abweichung'] = abw

    for s in ergebnis:
        print(f"{s['sprache']}/{s['name']:34} {''.join(s['loesungen'])}  aus {s['quelle']} S.{s['seiten']}"
              f"{'' if s['nur'] else '  + Erklärseiten'}{'  (Bild-Lösung)' if s['bild_loesung'] else ''}"
              f"{'  raus aus Aufgaben: S.' + str(s['entfernen']) if s['entfernen'] else ''}"
              f"{'  raus aus Einprägephase: S.' + str(s['einpraegen_entfernen']) if s['einpraegen_entfernen'] else ''}")
    print(f'\n{len(ergebnis)} Serien gelesen, {len(fehler)} Meldungen')
    for f in fehler:
        print('  MELDUNG', f)
    if a.bericht:
        with open(a.bericht, 'w', encoding='utf-8') as f:
            json.dump([{k: v for k, v in s.items()} for s in ergebnis] + [{'meldung': f} for f in fehler],
                      f, ensure_ascii=False, indent=1)
    if a.nur_daten:
        daten_eintragen(a.untertest, ergebnis)
        print('eingetragen:', os.path.relpath(DATEN, PROJEKT))
        return 0
    if not (a.probe or a.schreiben):
        return 0
    if a.schreiben and fehler and not (a.ohne_gemeldete or a.alle_lesbaren):
        sys.exit('Es gibt Meldungen - erst klären oder mit --ohne-gemeldete auslassen. Nichts geschrieben.')
    if a.ohne_gemeldete:
        ergebnis = [s for s in ergebnis if not s.get('abweichung')]

    ziel_wurzel = os.path.abspath(a.probe) if a.probe else ORDNER
    auftraege, entfernen = [], []
    for s in ergebnis:
        rel = os.path.relpath(s['pfad'], ORDNER)
        aufgaben_ziel = os.path.join(ziel_wurzel, rel)
        loesung_ziel = aufgaben_ziel[:-4] + '_Loesung.pdf'
        os.makedirs(os.path.dirname(aufgaben_ziel), exist_ok=True)
        if s.get('fertig'):
            # Lösungs-PDF ist schon im Tool-Format: nicht neu bauen, nur
            # allfällige Lösungsseiten aus dem Aufgaben-PDF nehmen.
            if a.probe:
                shutil.copy(s['pfad'][:-4] + '_Loesung.pdf', loesung_ziel)
            if s['entfernen']:
                entfernen.append((s['pfad'], aufgaben_ziel, s['entfernen']))
            elif a.probe:
                shutil.copy(s['pfad'], aufgaben_ziel)
            s['anhang_seiten'] = 0
            continue
        # Was hinten ins neue Lösungs-PDF kommt (zuerst in Kopien - die
        # Quellen werden gleich ersetzt):
        #  - das alte Lösungs-PDF ganz, wenn es mehr als Buchstaben enthält
        #    (Erklärungen, Rechenwege) oder nur Bilder mit markierter Antwort
        #  - Lösungsseiten aus dem Aufgaben-PDF, wenn dort mehr als die Liste
        #    steht («Hinweise zu den Lösungen», Erklärung zu einer Aufgabe)
        anhang = []
        alt_loesung = s['pfad'][:-4] + '_Loesung.pdf'
        if os.path.exists(alt_loesung):
            alt = pymupdf.open(alt_loesung)
            if s['bild_loesung'] or not all(nur_buchstaben(alt[i]) for i in range(len(alt))):
                kopie = tempfile.mktemp(suffix='.pdf')
                shutil.copy(alt_loesung, kopie)
                anhang.append({'pdf': kopie, 'seiten': list(range(1, len(alt) + 1))})
        if s['entfernen']:
            auf = pymupdf.open(s['pfad'])
            mehr = [x for x in s['entfernen'] if not nur_buchstaben(auf[x - 1])]
            if mehr:
                kopie = tempfile.mktemp(suffix='.pdf')
                shutil.copy(s['pfad'], kopie)
                anhang.append({'pdf': kopie, 'seiten': mehr})
            entfernen.append((s['pfad'], aufgaben_ziel, s['entfernen'], s.get('schneiden', {})))
        elif a.probe:
            shutil.copy(s['pfad'], aufgaben_ziel)
        if s['einpraegen_entfernen']:
            ep = s['pfad'][:-4] + '_Einpraegephase.pdf'
            entfernen.append((ep, os.path.join(ziel_wurzel, os.path.relpath(ep, ORDNER)), s['einpraegen_entfernen']))
        s['anhang_seiten'] = sum(len(x['seiten']) for x in anhang)
        titel = SERIE[s['sprache']].format(n=s['nr'], j=s['jahr'])
        auftraege.append({'sprache': s['sprache'], 'titel': titel, 'untertest-schluessel': SPALTE[s['thema']],
                          **({'untertest': UNTERTEST[s['thema']][s['sprache']]} if s['thema'] in UNTERTEST else {}),
                          'loesungen': s['loesungen'], 'aus': loesung_ziel, 'lizenz': lizenz(s['sprache']),
                          'anhang': anhang})
    with tempfile.NamedTemporaryFile('w', suffix='.yaml', delete=False, encoding='utf-8') as f:
        yaml.safe_dump(auftraege, f, allow_unicode=True, sort_keys=False)
        auftrag_datei = f.name
    r = subprocess.run([sys.executable, os.path.join(TOOL, 'werkzeug', 'loesungen_nachbauen.py'), auftrag_datei],
                       capture_output=True, text=True)
    if r.returncode:
        sys.exit('Formatierungstool: ' + r.stdout[-500:] + r.stderr[-1500:])
    # Lösungsseiten aus den Aufgaben-PDFs nehmen
    for quelle, ziel, seiten, *rest in entfernen:
        doc = pymupdf.open(quelle)
        # Gemischte Seite: die Zeilen der Liste ab der Überschrift weiss abdecken
        # (nur Text - Bilder, Linien und die Aufgabe darüber bleiben)
        for nr, y in (rest[0] if rest else {}).items():
            seite = doc[nr - 1]
            for b in seite.get_text('dict')['blocks']:
                for z in b.get('lines', []):
                    if z['bbox'][1] >= y - 2 and ''.join(x['text'] for x in z['spans']).strip():
                        seite.add_redact_annot(pymupdf.Rect(z['bbox']))
            seite.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
        doc.delete_pages([x - 1 for x in seiten])
        tmp = ziel + '.neu'
        doc.save(tmp, garbage=3, deflate=True)
        doc.close()
        os.replace(tmp, ziel)
    print(f'{len(auftraege)} Lösungs-PDFs gebaut, {len(entfernen)} Aufgaben-PDFs ohne Lösungsseiten'
          + (f' - in {ziel_wurzel}' if a.probe else ''))

    if a.schreiben:
        daten_eintragen(a.untertest, ergebnis)
        downloads_anpassen(ergebnis)
    return 0


def daten_eintragen(untertest, ergebnis):
    """data/uebungsserien-loesungen.yaml: die Buchstaben je Serie und Sprache -
    für «Antwortbogen auswerten». Ein Untertest wird als Ganzes ersetzt."""
    alt = {}
    if os.path.exists(DATEN):
        with open(DATEN, encoding='utf-8') as f:
            alt = (yaml.safe_load(f) or {}).get('serien', {})
    alt = {k: v for k, v in alt.items() if v.get('ordner') != untertest}
    for s in ergebnis:
        e = alt.setdefault(s['name'], {'ordner': untertest, 'spalte': SPALTE[s['thema']], 'jahr': int(s['jahr']),
                                       'serie': s['nr'], 'thema': s['thema'], 'loesungen': {}})
        e['loesungen'][s['sprache']] = ''.join(s['loesungen'])
    kopf = ('# ============================================================================\n'
            '# LÖSUNGEN DER ÜBUNGSSERIEN - für «Antwortbogen auswerten»\n'
            '# ============================================================================\n'
            '# Erzeugt von scripts/loesungen-vereinheitlichen.py aus den Lösungs-PDFs,\n'
            '# NIE von Hand ändern. Je Serie: Spalte des Antwortbogens und die Lösungen\n'
            '# (Aufgabe 1, 2, ... als Buchstabenfolge) je Sprache.\n'
            '# ============================================================================\n')
    with open(DATEN, 'w', encoding='utf-8') as f:
        f.write(kopf)
        yaml.safe_dump({'serien': dict(sorted(alt.items()))}, f, allow_unicode=True, sort_keys=False, width=200)


def downloads_anpassen(ergebnis):
    """Serien, deren Lösung jetzt in einer eigenen Datei steht, aus
    «mit_loesung» nehmen (sonst hiesse der Knopf «Aufgaben mit Lösung»)."""
    weg = {(s['name'] if s['sprache'] == 'de' else f"{s['sprache']}/{s['name']}") for s in ergebnis if s['entfernen']}
    with open(DOWNLOADS, encoding='utf-8') as f:
        zeilen = f.read().split('\n')
    neu = [z for z in zeilen if not (z.startswith('  - ') and z[4:].strip() in weg)]
    with open(DOWNLOADS, 'w', encoding='utf-8') as f:
        f.write('\n'.join(neu))


if __name__ == '__main__':
    sys.exit(main())
