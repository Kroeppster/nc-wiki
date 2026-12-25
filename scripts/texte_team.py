#!/usr/bin/env python3
"""
================================================================================
TEAM: DAS DEUTSCHE BLATT ZIEHT FRANZOESISCH UND ITALIENISCH NACH
================================================================================
Wird von scripts/texte-einlesen.py benutzt, nachdem alle hochgeladenen Mappen
eingelesen sind.

WARUM: Das Leitungsteam steht je Sprache im Seitenkopf (Feld "ressorts"). Wer
eine neue Person nur in der deutschen Mappe eintrug, sah sie auf Franzoesisch
und Italienisch nicht. Die Namen sind aber ueberall gleich - nur Rollen und
Ressort-Titel werden uebersetzt.

WAS PASSIERT, wenn sich das deutsche Team geaendert hat, je Sprache FR und IT:
  - Wer auf Deutsch neu ist, kommt dazu; wer weg ist, faellt weg; Reihenfolge
    und Ressort sind danach wie auf Deutsch.
  - Personen werden am NAMEN erkannt (ohne Gross/Klein und Akzente), nicht an
    der Karte - Verschieben zaehlt also nicht als "weg und neu".
  - ROLLE: Hat sich die deutsche Rolle nicht geaendert, bleibt die Uebersetzung.
    Sonst wird sie nachgeschlagen: Dieselbe deutsche Rolle gab es schon, also
    gibt es die Uebersetzung auf der Seite. "Handover X" wird aus X gebildet
    ("Passation finances") und umgekehrt. Findet sich nichts, steht die Rolle vorerst auf
    Deutsch da und wird im Bericht genannt.
  - Unbesetzte Stellen ("Vakant") heissen in jeder Sprache anders.
  - Personen, die es NUR auf Franzoesisch/Italienisch gibt, bleiben stehen.
  - Ein umbenanntes Ressort behaelt seine Uebersetzung (steht im Bericht).

Wurde in derselben Runde auch die FR- oder IT-Mappe hochgeladen, gilt zuerst,
was dort steht (z. B. die Rolle einer neuen Person), dann wird nachgezogen.

Pruefung: scripts/texte-mappe-pruefen.py, Abschnitt "Team nachziehen".
================================================================================
"""
import os
import re
import unicodedata

import texte_ansicht as ta
import texte_bausteine as tb

TEAM = 'content/{s}/ueber-uns/team/_index.md'
# Wie im Baustein team-leitung.html: daran erkennt die Website eine offene Stelle
VAKANT = re.compile(r'vakant|vacant', re.IGNORECASE)
WOERTER = {
    'fr': dict(name='Französisch', vakant='Poste vacant', handover='Passation '),
    'it': dict(name='Italienisch', vakant='Posto vacante', handover='Passaggio di consegne '),
}


def _lesen(projekt, sprache):
    pfad = os.path.join(projekt, TEAM.format(s=sprache))
    if not os.path.isfile(pfad):
        return None
    with open(pfad, encoding='utf-8') as f:
        return f.read()


def ressorts(roh):
    """Die Ressorts einer Team-Seite; jede Person mit allen Angaben (auch foto)."""
    raus = []
    for r in (ta._daten(roh) if roh else {}).get('ressorts') or []:
        leute = []
        for m in r.get('mitglieder') or []:
            p = {k: str(v) for k, v in m.items() if v not in (None, '')}
            p.setdefault('name', '')
            p.setdefault('rolle', '')
            leute.append(p)
        raus.append({'titel': str(r.get('titel', '')), 'mitglieder': leute})
    return raus


def stand(projekt):
    """Vor dem Einlesen merken: {sprache: ressorts}."""
    return {s: ressorts(_lesen(projekt, s)) for s in tb.SPRACHEN}


def _schluessel(name):
    n = unicodedata.normalize('NFKD', name)
    return ' '.join(''.join(c for c in n if not unicodedata.combining(c)).casefold().split())


def _wort(text):
    return ' '.join(text.casefold().split())


def paare(de, andere):
    """Welches deutsche Ressort ist welches der anderen Sprache? {k_de: k}.
    Gleich viele = gleiche Reihenfolge, sonst nach gemeinsamen Namen."""
    if len(de) == len(andere):
        return {k: k for k in range(len(de))}
    raus, frei = {}, set(range(len(andere)))
    namen = [{_schluessel(m['name']) for m in r['mitglieder'] if not VAKANT.search(m['name'])} for r in andere]
    for k, r in enumerate(de):
        meine = {_schluessel(m['name']) for m in r['mitglieder']}
        treffer = max(frei, key=lambda j: len(meine & namen[j]), default=None)
        if treffer is not None and meine & namen[treffer]:
            raus[k] = treffer
            frei.discard(treffer)
    return raus


def woerterbuch(de, andere, sprache):
    """{deutsche Rolle oder deutscher Titel: Uebersetzung} aus dem, was auf den
    beiden Seiten nebeneinander steht."""
    buch = {}
    for k, j in paare(de, andere).items():
        a, b = de[k]['mitglieder'], andere[j]['mitglieder']
        buch.setdefault(_wort(de[k]['titel']), andere[j]['titel'])
        nach_name = {}
        for m in b:
            nach_name.setdefault(_schluessel(m['name']), m)
        offen = [m for m in b if VAKANT.search(m['name'])]
        for m in a:
            if VAKANT.search(m['name']):
                p = offen.pop(0) if offen else None
            else:
                p = nach_name.get(_schluessel(m['name']))
            if p and m['rolle'] and p['rolle']:
                buch.setdefault(_wort(m['rolle']), p['rolle'])
    # Umgekehrt: Aus "Handover X" = "Passation x" folgt auch X = "X". Sonst fehlte
    # die Uebersetzung, sobald eine Rolle nur noch als Handover auf der Seite steht
    vorsatz = WOERTER[sprache]['handover']
    for rolle, wert in list(buch.items()):
        if rolle.startswith('handover ') and wert.startswith(vorsatz):
            teil = wert[len(vorsatz):]
            buch.setdefault(rolle[len('handover '):], teil[:1].upper() + teil[1:])
    return buch


def uebersetzen(rolle, buch, sprache):
    """(Uebersetzung oder None, war sie zusammengesetzt?)"""
    if not rolle:
        return '', False
    if _wort(rolle) in buch:
        return buch[_wort(rolle)], False
    m = re.match(r'handover\s+(.+)$', rolle.strip(), re.IGNORECASE)
    if m and _wort(m.group(1)) in buch:
        teil = buch[_wort(m.group(1))]
        return WOERTER[sprache]['handover'] + teil[:1].lower() + teil[1:], True
    return None, False


def nachgezogen(de_alt, de_neu, alt, jetzt, sprache, melde):
    """Die Ressorts der anderen Sprache nach der Aenderung auf Deutsch.
    alt = vor dem Einlesen (fuers Woerterbuch), jetzt = was gerade dasteht."""
    W, buch = WOERTER[sprache], woerterbuch(de_alt, alt, sprache)
    rolle_alt = {}                                   # (Name, Rolle) auf Deutsch vorher
    for r in de_alt:
        for m in r['mitglieder']:
            rolle_alt.setdefault(_schluessel(m['name']), set()).add(_wort(m['rolle']))
    da = {}                                          # Name -> Eintraege der anderen Sprache
    for r in jetzt:
        for m in r['mitglieder']:
            if not VAKANT.search(m['name']):
                da.setdefault(_schluessel(m['name']), []).append(m)
    zu, benutzt = paare(de_alt, jetzt), set()
    titel_alt = {_wort(r['titel']): k for k, r in enumerate(de_alt)}
    neu, dazu, deutsch, gebildet = [], [], [], []
    for i, r in enumerate(de_neu):
        k = titel_alt.get(_wort(r['titel']))
        if k is None and i < len(de_alt) and _wort(de_alt[i]['titel']) not in {_wort(x['titel']) for x in de_neu}:
            k = i                                    # an derselben Stelle, umbenannt
            if k in zu:
                melde(f'Ressort «{de_alt[i]["titel"]}» heisst auf Deutsch jetzt «{r["titel"]}» - auf {W["name"]} '
                      f'bleibt «{jetzt[zu[k]]["titel"]}», bitte prüfen.')
        if k in zu:
            titel = jetzt[zu[k]]['titel']
            benutzt.add(zu[k])
        else:
            titel = buch.get(_wort(r['titel']), r['titel'])
            if titel == r['titel']:
                deutsch.append(f'Ressort «{titel}»')
        leute = []
        for m in r['mitglieder']:
            s = _schluessel(m['name'])
            if VAKANT.search(m['name']):
                eintrag = {'name': W['vakant']}
                rolle, zusammen = uebersetzen(m['rolle'], buch, sprache)
            else:
                # Hat jemand zwei Rollen, gilt der Reihe nach der naechste Eintrag
                vorhanden = da.get(s, [])
                alter = vorhanden.pop(0) if vorhanden else None
                eintrag = dict(alter or {}, name=m['name'])
                if alter is None:
                    dazu.append(m['name'])
                # Neue Person, die auch in der FR-/IT-Mappe eingetragen wurde,
                # oder deutsche Rolle unveraendert: die Rolle dort gilt
                if alter and alter['rolle'] and (s not in rolle_alt or _wort(m['rolle']) in rolle_alt[s]):
                    rolle, zusammen = alter['rolle'], False
                else:
                    rolle, zusammen = uebersetzen(m['rolle'], buch, sprache)
                for feld, wert in m.items():         # Foto und Co. gelten fuer alle Sprachen
                    if feld not in ('name', 'rolle'):
                        eintrag.setdefault(feld, wert)
            if rolle is None:
                rolle = m['rolle']
                deutsch.append(f'«{rolle}» ({m["name"]})')
            elif zusammen:
                gebildet.append(f'«{rolle}» ({m["name"]})')
            eintrag['rolle'] = rolle
            leute.append(eintrag)
        neu.append({'titel': titel, 'mitglieder': leute, '_k': zu.get(k)})
    # Wer nur in dieser Sprache steht (und nie auf Deutsch), bleibt
    weg, nur_hier = [], []
    for j, r in enumerate(jetzt):
        for m in r['mitglieder']:
            s = _schluessel(m['name'])
            if VAKANT.search(m['name']) or not any(x is m for x in da.get(s, [])):
                continue
            if s in rolle_alt:
                weg.append(m['name'])
                continue
            nur_hier.append(m['name'])
            ziel = next((x for x in neu if x['_k'] == j), None)
            if ziel is None:
                ziel = {'titel': r['titel'], 'mitglieder': [], '_k': j}
                neu.append(ziel)
            ziel['mitglieder'].append(m)
    for r in neu:
        del r['_k']
    # Dieselbe Person kann ein Ressort weniger haben, ohne ganz weg zu sein
    uebrig = {_schluessel(m['name']) for r in neu for m in r['mitglieder']}
    weg = [n for n in dict.fromkeys(weg) if _schluessel(n) not in uebrig]
    teile = [t for t in ('neu ' + ', '.join(dazu) if dazu else '', 'entfernt ' + ', '.join(weg) if weg else '') if t]
    if neu != jetzt:
        melde(f'Team auf {W["name"]} nach der deutschen Mappe nachgezogen' + (': ' + '; '.join(teile) if teile else '') + '.')
    if gebildet:
        melde(f'Auf {W["name"]} automatisch übersetzt, bitte prüfen: ' + ', '.join(gebildet) + '.')
    if deutsch:
        melde(f'Auf {W["name"]} noch deutsch - bitte in der {W["name"].lower()}en Mappe übersetzen: ' + ', '.join(deutsch) + '.')
    if nur_hier:
        melde(f'Nur auf {W["name"]} im Team, bleibt stehen: ' + ', '.join(nur_hier) + '.')
    return neu


def nachziehen(projekt, vorher, melde):
    """Nach dem Einlesen aufrufen. vorher = stand() von davor. Gibt die Liste
    der geaenderten Dateien zurueck."""
    de_neu = ressorts(_lesen(projekt, 'de'))
    if not de_neu or not vorher.get('de') or de_neu == vorher['de']:
        return []
    geaendert = []
    for s in WOERTER:
        roh, datei = _lesen(projekt, s), TEAM.format(s=s)
        if roh is None:
            continue
        jetzt = ressorts(roh)
        neu = nachgezogen(vorher['de'], de_neu, vorher[s], jetzt, s, lambda t, d=datei: melde(f'{d}: {t}'))
        if neu == jetzt:
            continue
        kopf, _, versatz = tb.kopf_trennen(roh)
        with open(os.path.join(projekt, datei), 'w', encoding='utf-8') as f:
            f.write(ta.ressorts_ersetzen(kopf, neu) + roh[versatz:])
        geaendert.append(datei)
    return geaendert
