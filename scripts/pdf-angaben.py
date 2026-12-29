#!/usr/bin/env python3
"""Titel, Sprache und Herausgeber in den PDFs der fertigen Website setzen.

  python3 scripts/pdf-angaben.py public            setzen (läuft in hugo.yml nach dem Bauen)
  python3 scripts/pdf-angaben.py public --zeigen   nur auflisten, nichts ändern

Warum: Den im PDF gespeicherten Titel zeigen Google, der Browser-Tab und Vorleseprogramme.
In vielen unserer PDFs steht dort «UT9_A2_2022.docx» oder gar nichts, und als Autor der Name
einer Person oder eines Computers. Hier wird daraus z. B.
«Diagramme und Tabellen – Serie 4 (2025), Lösung – NCWiki».

Der Titel entsteht aus Ordner und Dateiname (Namen wie auf der Website: data/subtests.yaml,
data/downloads.yaml, i18n/). Neue PDFs brauchen deshalb keinen Handgriff.

Geändert werden nur die Kopien im fertigen Ordner, nie die Dateien im Projekt. Die Angaben
werden hinten an die Datei angehängt, der Inhalt bleibt Byte für Byte gleich. Lässt sich ein
PDF nicht ändern, bleibt es, wie es ist (Meldung), und die Veröffentlichung läuft weiter.
Braucht: pip install pymupdf pyyaml
"""
import os
import re
import shutil
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import yaml

ORT = Path(__file__).resolve().parent.parent
SPRACHEN = ('de', 'fr', 'it')
HERAUSGEBER = 'NCWiki'
THEMA = 'nc-wiki.ch – CC BY-NC 4.0'
SERIE = re.compile(r'^(\d{4})_(.+)_S(\d{2})(?:_(Loesung|Einpraegephase))?$')


def lade(pfad):
    return yaml.safe_load((ORT / pfad).read_text(encoding='utf-8')) or {}


def namen():
    """{sprache: {thema: Name}} und die übrigen Wörter, wie sie die Website zeigt."""
    ui = {s: lade(f'i18n/{s}.yaml') for s in SPRACHEN}
    themen = {s: {t['slug']: t[s] for t in lade('data/subtests.yaml')} for s in SPRACHEN}
    for s in SPRACHEN:
        themen[s]['figuren-einpraegen'] = ui[s]['lg_figuren']
        themen[s]['fakten-einpraegen'] = ui[s]['lg_fakten']
        themen[s]['schlauchfiguren'] = ui[s]['downloads_schlauchfiguren']
    woerter = {s: {'serie': ui[s]['downloads_serie'], 'Loesung': ui[s]['downloads_solution_label'],
                   'Einpraegephase': ui[s]['downloads_einpraegephase']} for s in SPRACHEN}
    return themen, woerter, lade('data/downloads.yaml').get('overrides') or {}


def titel(pfad, themen, woerter, einzeln):
    """(Titel, Sprache) für eine Datei, Titel None = nicht anfassen."""
    s = next((t for t in pfad.parts if t in SPRACHEN), 'de')
    m = SERIE.match(pfad.stem)
    if m and m[2] in themen[s]:
        teil = f', {woerter[s][m[4]]}' if m[4] else ''
        return f'{themen[s][m[2]]} – {woerter[s]["serie"]} {int(m[3])} ({m[1]}){teil} – {HERAUSGEBER}', s
    n = einzeln.get(pfad.stem) or {}
    name = (n.get(s) or n.get('de') or '').replace(' (PDF)', '')
    if not name:
        return None, s
    m = re.match(r'^(\d{4})_([a-z-]+)_', pfad.stem)
    if m and m[2] in themen[s]:
        name = f'{themen[s][m[2]]} – {name} ({m[1]})'
    return f'{name} – {HERAUSGEBER}', s


def setzen(auftrag):
    datei, neu, sprache, ablage = auftrag
    import pymupdf
    pymupdf.TOOLS.mupdf_display_errors(False)
    tmp = os.path.join(ablage, f'{os.getpid()}.pdf')      # neben dem fertigen Ordner, nie darin
    try:
        shutil.copyfile(datei, tmp)
        d = pymupdf.open(tmp)
        seiten = len(d)
        if d.needs_pass or not d.can_save_incrementally():
            d.close()
            return datei, 'lässt sich nicht ergänzen'
        alt = {k: v for k, v in (d.metadata or {}).items() if k in ('creator', 'producer', 'creationDate', 'modDate') and v}
        d.set_metadata({**alt, 'title': neu, 'author': HERAUSGEBER, 'subject': THEMA})
        d.del_xml_metadata()        # sonst stünde dort weiter der alte Titel
        katalog = d.pdf_catalog()
        d.xref_set_key(katalog, 'Lang', f'({sprache}-CH)')
        d.xref_set_key(katalog, 'ViewerPreferences/DisplayDocTitle', 'true')
        d.saveIncr()
        d.close()
        # Nachprüfen: Anfang der Datei unverändert, gleich viele Seiten, Titel gesetzt
        with open(datei, 'rb') as a, open(tmp, 'rb') as b:
            while stueck := a.read(1 << 20):
                if b.read(len(stueck)) != stueck:
                    return datei, 'Inhalt wäre verändert'
        d = pymupdf.open(tmp)
        gut = len(d) == seiten and d.metadata.get('title') == neu
        d.close()
        if not gut:
            return datei, 'Kontrolle fehlgeschlagen'
        os.replace(tmp, datei)      # ersetzt die Datei als Ganzes, nie halb geschrieben
        return datei, None
    except Exception as e:          # noqa: BLE001 - ein einzelnes PDF darf nichts aufhalten
        return datei, f'{type(e).__name__}: {e}'
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)


def main():
    if len(sys.argv) < 2 or not Path(sys.argv[1]).is_dir():
        raise SystemExit(__doc__)
    wurzel = Path(sys.argv[1])
    themen, woerter, einzeln = namen()
    auftraege, ohne = [], []
    for f in sorted((wurzel / 'downloads').rglob('*.pdf')):
        t, s = titel(f.relative_to(wurzel), themen, woerter, einzeln)
        (auftraege if t else ohne).append((str(f), t, s))
    if '--zeigen' in sys.argv:
        for f, t, s in auftraege + ohne:
            print(f'{s}  {os.path.relpath(f, wurzel)}  ->  {t or "(bleibt)"}')
        return
    with tempfile.TemporaryDirectory(dir=wurzel.resolve().parent) as ablage, \
            ProcessPoolExecutor(min(4, os.cpu_count() or 1)) as pool:
        meldungen = [(f, m) for f, m in pool.map(setzen, [(*a, ablage) for a in auftraege], chunksize=8) if m]
    print(f'pdf-angaben: {len(auftraege) - len(meldungen)} PDFs gesetzt, {len(ohne)} ohne passenden Namen, {len(meldungen)} nicht möglich')
    for f, m in meldungen:
        print(f'  {os.path.relpath(f, wurzel)}: {m}')
    for f, _, _ in ohne:
        print(f'  ohne Namen: {os.path.relpath(f, wurzel)}')


if __name__ == '__main__':
    main()
