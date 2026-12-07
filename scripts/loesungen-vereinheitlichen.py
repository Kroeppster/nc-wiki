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
# Überschrift der Lösungsseite - in einigen PDFs verstümmelt («Lösungen¨», «Solu»)
# oder mit Zusatz («Solutions: Figures tubulaires (1)»).
LOESUNG_KOPF = re.compile(r'^\s*(Lösung|Solu)\S*.*$', re.M | re.I)
# Vermerke, bei denen eine Lösung nicht als Buchstabe stimmt - dann von Hand
UNLOESBAR = re.compile(r'not solvable|non[- ]résolvable|non risolvibil|nicht lösbar|unlösbar', re.I)
PAAR = re.compile(r'(?<![\d,.])(\d{1,2})\s*[).:]?[\s​]*([A-E])(?![A-Za-zÀ-ÿ])')
NAME = re.compile(r'^(\d{4})_([a-z-]+)_S(\d{2})\.pdf$')


def lizenz(sprache):
    with open(os.path.join(PROJEKT, 'i18n', f'{sprache}.yaml'), encoding='utf-8') as f:
        t = yaml.safe_load(f)
    return ' '.join([t['uebungsaufgaben_license_prefix'], t['uebungsaufgaben_license_link'],
                     t['uebungsaufgaben_license_suffix']]) + ' © NCWiki'


def paare(text):
    """Nummer -> Buchstabe; None, wenn eine Nummer zwei verschiedene Buchstaben hat."""
    aus = {}
    for nr, b in PAAR.findall(text.replace('​', '')):
        nr = int(nr)
        if nr in aus and aus[nr] != b:
            return None
        aus[nr] = b
    return aus


def nur_buchstaben(seite):
    """Steht auf der Seite mehr als Überschrift, «1) B»-Paare und Fusszeile?"""
    t = seite.get_text().replace('​', '')
    t = LOESUNG_KOPF.sub(' ', t)
    t = PAAR.sub(' ', t)
    t = re.sub(r'\d*\s*nc-wiki\.ch|\bS\.\s*\d+|^\s*\d+\s*$', ' ', t, flags=re.M | re.I)
    t = re.sub(r'^.*\bS[ée]rie\b.*$', ' ', t, flags=re.M)        # Titelzeile «… – Serie 2 (2022)»
    rest = re.sub(r'\s+', '', t)
    return len(rest) <= 8


def loesung_lesen(pfad):
    """(buchstaben, quelle, seiten, eigene_datei, nur_buchstaben) oder Fehlertext."""
    eigen = pfad[:-4] + '_Loesung.pdf'
    if os.path.exists(eigen):
        doc = pymupdf.open(eigen)
        seiten = list(range(len(doc)))
    else:
        doc = pymupdf.open(pfad)
        seiten = [i for i in range(len(doc)) if LOESUNG_KOPF.search(doc[i].get_text())]
        # nur Lösungsseiten am ENDE des Hefts (eine «Lösung» mitten in einer
        # Aufgabe ist keine Lösungsseite)
        hinten = []
        for i in range(len(doc) - 1, -1, -1):
            if i in seiten:
                hinten.insert(0, i)
            elif hinten:
                break
            else:
                break
        seiten = hinten
        if not seiten:
            return 'keine Lösungsseite am Ende gefunden'
    text = '\n'.join(doc[i].get_text() for i in seiten)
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
        extra = [i for i in p if not 1 <= i <= n]
        return f'nicht genau 1..{n}: fehlt {fehlt}, zusätzlich {extra}'
    nur = all(nur_buchstaben(doc[i]) for i in seiten)
    return ([p[i] for i in range(1, n + 1)], os.path.basename(eigen if os.path.exists(eigen) else pfad),
            [i + 1 for i in seiten], os.path.exists(eigen), nur)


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
    ap.add_argument('--bericht', metavar='JSON', help='Ergebnis je Serie als JSON (für die Kontrolle)')
    a = ap.parse_args()

    liste = serien(a.untertest)
    fehler, ergebnis = [], []
    de = {}
    for s in liste:
        r = loesung_lesen(s['pfad'])
        if isinstance(r, str):
            fehler.append(f"{s['sprache']}/{s['name']}: {r}")
            continue
        s['loesungen'], s['quelle'], s['seiten'], s['eigen'], s['nur'] = r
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
              f"{'' if s['nur'] else '  + Erklärseiten'}")
    print(f'\n{len(ergebnis)} Serien gelesen, {len(fehler)} Meldungen')
    for f in fehler:
        print('  MELDUNG', f)
    if a.bericht:
        with open(a.bericht, 'w', encoding='utf-8') as f:
            json.dump([{k: v for k, v in s.items()} for s in ergebnis] + [{'meldung': f} for f in fehler],
                      f, ensure_ascii=False, indent=1)
    if not (a.probe or a.schreiben):
        return 0
    if a.schreiben and fehler:
        sys.exit('Es gibt Meldungen - erst klären (oder die betroffenen Serien bewusst auslassen). Nichts geschrieben.')

    ziel_wurzel = os.path.abspath(a.probe) if a.probe else ORDNER
    auftraege, entfernen = [], []
    for s in ergebnis:
        rel = os.path.relpath(s['pfad'], ORDNER)
        aufgaben_ziel = os.path.join(ziel_wurzel, rel)
        loesung_ziel = aufgaben_ziel[:-4] + '_Loesung.pdf'
        os.makedirs(os.path.dirname(aufgaben_ziel), exist_ok=True)
        anhang = []
        if not s['nur']:
            quelle = s['pfad'][:-4] + '_Loesung.pdf' if s['eigen'] else s['pfad']
            # Erklärseiten zuerst in eine Kopie (die Quelle wird gleich ersetzt)
            kopie = tempfile.mktemp(suffix='.pdf')
            shutil.copy(quelle, kopie)
            anhang = [{'pdf': kopie, 'seiten': s['seiten']}]
        if not s['eigen']:
            entfernen.append((s['pfad'], aufgaben_ziel, s['seiten']))
        elif a.probe:
            shutil.copy(s['pfad'], aufgaben_ziel)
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
    for quelle, ziel, seiten in entfernen:
        doc = pymupdf.open(quelle)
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
    weg = {(s['name'] if s['sprache'] == 'de' else f"{s['sprache']}/{s['name']}") for s in ergebnis if not s['eigen']}
    with open(DOWNLOADS, encoding='utf-8') as f:
        zeilen = f.read().split('\n')
    neu = [z for z in zeilen if not (z.startswith('  - ') and z[4:].strip() in weg)]
    with open(DOWNLOADS, 'w', encoding='utf-8') as f:
        f.write('\n'.join(neu))


if __name__ == '__main__':
    sys.exit(main())
