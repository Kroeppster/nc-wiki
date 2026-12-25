#!/usr/bin/env python3
"""
================================================================================
PRUEFSTAND FUER DIE TEXTLISTE
================================================================================
    python3 scripts/texte-mappe-pruefen.py            # alles
    python3 scripts/texte-mappe-pruefen.py --behalten # Arbeitsordner nicht loeschen

Prueft texte-ausgeben.py und texte-einlesen.py so, wie sie benutzt werden:
Mappen erzeugen, darin arbeiten wie in Excel (Text aendern, Zeilen einfuegen,
loeschen, verschieben, !Löschen!, Seite loeschen, franzoesische Seite neu
anlegen ...), zurueckschreiben und nachsehen, ob GENAU das in den Dateien
steht - und alles andere Byte fuer Byte unveraendert ist.

ALLES LAEUFT IN EINER KOPIE DES PROJEKTS in einem temporaeren Ordner. Die
echten Dateien werden nie angefasst. assets/ und static/ werden nur verlinkt
(390 MB PDFs), Hugo baut die Kopie trotzdem.

WARUM DIE FORMELN IN PYTHON NACHGERECHNET WERDEN und nicht in Excel oder
LibreOffice: LibreOffice laesst sich in der Entwicklungsumgebung nicht
starten. Nachgerechnet werden deshalb die Formeln selbst (ein kleiner
Rechner fuer die paar Funktionen, die vorkommen), und geprueft wird, was ohne
Tabellenkalkulation unbemerkt schiefgehen kann: Spalten, die nicht mehr zur
Schluesselzeile passen, Bereiche, die zu kurz sind, Blattnamen ohne
Anfuehrungszeichen, und Funktionen, die es in Excel 2007 noch nicht gab (die
stuenden als #NAME? in der Zelle).

Gebraucht werden openpyxl und pyyaml, fuer den Website-Bau hugo.
================================================================================
"""
import argparse
import os
import re
import shutil
import subprocess
import sys
import tempfile

try:
    from openpyxl import Workbook, load_workbook
    from openpyxl.utils import get_column_letter
except ImportError:
    sys.exit('Fehlendes Paket: openpyxl. Bitte "pip install openpyxl pyyaml".')

PROJEKT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(PROJEKT, 'scripts'))
import texte_bausteine as tb
import texte_ansicht

AUSGEBEN = os.path.join(PROJEKT, 'scripts', 'texte-ausgeben.py')
EINLESEN = os.path.join(PROJEKT, 'scripts', 'texte-einlesen.py')
ERSTE_ZEILE = 6
ERLAUBT = {'IF', 'OR', 'AND', 'NOT', 'EXACT', 'ISNUMBER', 'SEARCH', 'SUMPRODUCT', 'COUNTIFS',
           'COUNTIF', 'COUNTA', 'SUM'}
GESPERRT = set(tb.GESPERRT)

ok = fehlt = 0


def pruef(name, bedingung, hinweis=''):
    global ok, fehlt
    if bedingung:
        ok += 1
        print('  OK    ' + name)
    else:
        fehlt += 1
        print('  FEHLT ' + name + ('   <- ' + str(hinweis)[:400] if hinweis else ''))


# ---------------------------------------------------------------------------
# Projektkopie, Skripte aufrufen
# ---------------------------------------------------------------------------
def kopie_anlegen(basis):
    ziel = os.path.join(basis, 'projekt')
    os.makedirs(ziel)
    for d in ('content', 'data', 'layouts', 'i18n', 'archetypes'):
        if os.path.isdir(os.path.join(PROJEKT, d)):
            shutil.copytree(os.path.join(PROJEKT, d), os.path.join(ziel, d))
    for d in ('assets', 'static'):
        if os.path.isdir(os.path.join(PROJEKT, d)):
            os.symlink(os.path.join(PROJEKT, d), os.path.join(ziel, d))
    shutil.copy(os.path.join(PROJEKT, 'hugo.toml'), ziel)
    return ziel


def ausgeben(projekt, ordner, *extra):
    os.makedirs(ordner, exist_ok=True)
    r = subprocess.run([sys.executable, AUSGEBEN, '--projekt', projekt, '--ziel', ordner, *extra],
                       capture_output=True, text=True)
    if r.returncode:
        sys.exit('Die Mappen liessen sich nicht erzeugen:\n' + r.stderr)
    return {s: os.path.join(ordner, f'ncwiki-texte-{s}.xlsx') for s in ('de', 'fr', 'it')}


def einlesen(projekt, *mappen):
    r = subprocess.run([sys.executable, EINLESEN, '--projekt', projekt, *mappen],
                       capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def zustand(projekt):
    raus = {}
    for ordner, _, dateien in os.walk(os.path.join(projekt, 'content')):
        for n in dateien:
            p = os.path.join(ordner, n)
            with open(p, 'rb') as f:
                raus[os.path.relpath(p, projekt).replace(os.sep, '/')] = f.read()
    return raus


def unterschiede(vorher, nachher):
    return sorted(k for k in set(vorher) | set(nachher) if vorher.get(k) != nachher.get(k))


def lesen(projekt, rel):
    with open(os.path.join(projekt, rel), encoding='utf-8') as f:
        return f.read()


def koerper(roh):
    return [(b['typ'], b['roh']) for b in tb.bausteine_aus_text(roh) if b['typ'] not in
            ('titel', 'beschreibung', 'bildtext', 'feld')]


# ---------------------------------------------------------------------------
# In einem Blatt arbeiten wie in Excel
# ---------------------------------------------------------------------------
def ist_seitenblatt(ws):
    kopf = [c.value for c in ws[1]]
    return 'text' in kopf and 'datei' in kopf


class Blatt:
    def __init__(self, ws):
        self.ws = ws
        self.sp = {c.value: c.column for c in ws[1] if c.value}

    def wert(self, r, k):
        return self.ws.cell(row=r, column=self.sp[k]).value

    def setze(self, r, k, v):
        # nicht cell(..., value=v): mit None liesse openpyxl die Zelle stehen
        self.ws.cell(row=r, column=self.sp[k]).value = v

    def zeilen(self):
        return range(ERSTE_ZEILE, self.ws.max_row + 1)

    def finde(self, **bed):
        for r in self.zeilen():
            if all((str(self.wert(r, k)) if self.wert(r, k) is not None else '') == str(v)
                   for k, v in bed.items()):
                return r
        return None

    def einfuegen(self, r, **werte):
        """Zeile einfuegen wie in Excel: alle Zellen leer, auch die versteckten."""
        self.ws.insert_rows(r)
        for k, v in werte.items():
            self.setze(r, k, v)

    def verschieben(self, von, nach):
        """Ausschneiden und an Zeile nach einfuegen (samt versteckten Spalten)."""
        werte = [self.ws.cell(row=von, column=c).value for c in range(1, self.ws.max_column + 1)]
        self.ws.delete_rows(von)
        if nach > von:
            nach -= 1
        self.ws.insert_rows(nach)
        for c, v in enumerate(werte, start=1):
            self.ws.cell(row=nach, column=c).value = v


# ---------------------------------------------------------------------------
# Formeln nachrechnen
# ---------------------------------------------------------------------------
def _search(nadel, heu):
    i = str(heu).lower().find(str(nadel).lower())
    return i + 1 if i >= 0 else '#VALUE!'


RECHNER = dict(
    _IF=lambda b, a, c='': a if b else c,
    _OR=lambda *a: any(a), _AND=lambda *a: all(a), _NOT=lambda a: not a,
    _EXACT=lambda a, b: str(a) == str(b),
    _ISNUMBER=lambda x: isinstance(x, (int, float)) and not isinstance(x, bool),
    _SEARCH=_search,
)


def rechne(formel, blatt, versatz=0):
    """Rechnet eine Zeilenformel (IF/OR/AND/NOT/EXACT/ISNUMBER/SEARCH) aus.
    versatz verschiebt relative Zeilenbezuege (fuer bedingte Formate)."""
    f = formel[1:] if formel.startswith('=') else formel
    teile = []
    for t in re.findall(r'"[^"]*"|\$?[A-Z]{1,3}\$?\d+|[A-Z]+\(|<>|[=(),]|[^"(),=<>\s]+|\s+', f):
        if t.startswith('"'):
            teile.append(repr(t[1:-1]))
        elif re.fullmatch(r'\$?[A-Z]{1,3}\$?\d+', t):
            m = re.fullmatch(r'\$?([A-Z]{1,3})(\$?)(\d+)', t)
            zeile = int(m.group(3)) + (0 if m.group(2) else versatz)
            v = blatt.ws[f'{m.group(1)}{zeile}'].value
            teile.append(repr('' if v is None else v))
        elif t.endswith('('):
            teile.append('_' + t)
        elif t == '<>':
            teile.append('!=')
        elif t == '=':
            teile.append('==')
        else:
            teile.append(t)
    return eval(''.join(teile), {'__builtins__': {}}, RECHNER)


def farbe(blatt, r):
    """Welche Farbe die bedingten Formate der Text-Zelle in Zeile r geben."""
    text_sp = get_column_letter(blatt.sp['text'])
    for cf in blatt.ws.conditional_formatting:
        rng = str(cf.sqref)
        m = re.fullmatch(r'([A-Z]+)(\d+):([A-Z]+)(\d+)', rng)
        if not m or m.group(1) != text_sp or not int(m.group(2)) <= r <= int(m.group(4)):
            continue
        for regel in cf.rules:
            if rechne(regel.formula[0], blatt, r - int(m.group(2))):
                rgb = str(regel.dxf.fill.fgColor.rgb if regel.dxf and regel.dxf.fill else '')[-6:]
                return {'E2EFDA': 'gruen', 'FFF2CC': 'gelb', 'FCE4E4': 'rot'}.get(rgb, '?' + rgb)
    return ''


def aenderungen_laut_inhalt(mappe, blattname):
    """Rechnet die Zelle "Aenderungen" im Inhaltsblatt fuer ein Blatt aus -
    und prueft dabei, dass die Formel die Spalten nimmt, die in der
    Schluesselzeile des Blatts stehen."""
    inhalt = mappe.worksheets[1]
    q = "'" + blattname.replace("'", "''") + "'!"
    for zeile in inhalt.iter_rows(min_row=5):
        f = zeile[3].value
        if isinstance(f, str) and f.startswith('=') and q in f:
            break
    else:
        return None, 'keine Formel'
    b = Blatt(mappe[blattname])
    bereiche = re.findall(r"'((?:[^']|'')+)'!\$([A-Z]+)\$(\d+):\$([A-Z]+)\$(\d+)", f)
    if {n.replace("''", "'") for n, *_ in bereiche} != {blattname}:
        return None, 'fremdes Blatt'
    spalten = [s for _, s, _, _, _ in bereiche]
    erwartet = [get_column_letter(b.sp[k]) for k in ('nr', 'text', 'original', 'nr', 'datei', 'text')]
    if spalten != erwartet:
        return None, f'Spalten {spalten} statt {erwartet}'
    von, bis = int(bereiche[0][2]), int(bereiche[0][4])
    if von != ERSTE_ZEILE or bis < b.ws.max_row:
        return None, f'Bereich {von}:{bis}, Daten bis {b.ws.max_row}'
    n = 0
    for r in range(von, bis + 1):
        nr, text, orig, datei = (b.wert(r, k) for k in ('nr', 'text', 'original', 'datei'))
        text, orig = ('' if text is None else text), ('' if orig is None else orig)
        if nr not in (None, '') and str(text) != str(orig):
            n += 1
        if nr in (None, '') and datei in (None, '') and text != '':
            n += 1
    return n, ''


# ---------------------------------------------------------------------------
# 1. Die Mappen selbst
# ---------------------------------------------------------------------------
def mappen_pruefen(projekt, mappen):
    print('\n=== Aufbau der Mappen ===')
    for sprache, pfad in mappen.items():
        m = load_workbook(pfad)
        namen = m.sheetnames
        pruef(f'{sprache}: Blattnamen gueltig (<= 31 Zeichen, keine : \\ / ? * [ ])',
              all(len(n) <= 31 and not re.search(r'[:\\/?*\[\]]', n) for n in namen),
              [n for n in namen if len(n) > 31])
        pruef(f'{sprache}: Blattnamen eindeutig', len({n.lower() for n in namen}) == len(namen))
        seitenblaetter = [Blatt(ws) for ws in m.worksheets if ist_seitenblatt(ws)]
        dateien = [b.wert(r, 'datei') for b in seitenblaetter for r in b.zeilen() if b.wert(r, 'datei')]
        vorhanden = sorted(os.path.relpath(os.path.join(o, n), projekt).replace(os.sep, '/')
                           for o, _, ds in os.walk(os.path.join(projekt, 'content', sprache))
                           for n in ds if n.endswith('.md'))
        pruef(f'{sprache}: jede Seite genau einmal in der Mappe ({len(vorhanden)} Dateien)',
              sorted(d for d in dateien if d in vorhanden) == vorhanden and len(dateien) == len(set(dateien)),
              set(vorhanden) - set(dateien))
        verz = m['_seiten']
        pruef(f'{sprache}: Seitenverzeichnis sehr versteckt und vollstaendig',
              verz.sheet_state == 'veryHidden'
              and sorted(r[0] for r in verz.iter_rows(min_row=2, values_only=True)) == sorted(dateien))

        formeln, falsch_bezogen, text_nicht_text = [], [], 0
        for b in seitenblaetter:
            tsp = get_column_letter(b.sp['text'])
            osp = get_column_letter(b.sp['original'])
            if any(b.ws.column_dimensions[get_column_letter(b.sp[k])].hidden is not True
                   for k in ('original', 'nr', 'datei', 'summe', 'art', 'seite')):
                falsch_bezogen.append(f'{b.ws.title}: versteckte Spalte sichtbar')
            for r in b.zeilen():
                if b.ws.cell(row=r, column=b.sp['text']).number_format != '@' and b.wert(r, 'text') is not None:
                    text_nicht_text += 1
                f = b.wert(r, 'aenderung')
                if isinstance(f, str) and f.startswith('='):
                    formeln.append((b.ws.title, f))
                    refs = set(re.findall(r'\$([A-Z]+)(\d+)', f))
                    erlaubt = {(get_column_letter(b.sp[k]), str(r))
                               for k in ('text', 'original', 'vorlage', 'nr', 'art')}
                    if refs - erlaubt:
                        falsch_bezogen.append(f'{b.ws.title}!{r}: {sorted(refs)}')
            for cf in b.ws.conditional_formatting:
                for regel in cf.rules:
                    formeln.append((b.ws.title, '=' + regel.formula[0]))
        pruef(f'{sprache}: Spalte "Text" ist Textformat (sonst macht Excel aus "- Punkt" eine Formel)',
              text_nicht_text == 0, f'{text_nicht_text} Zellen')
        pruef(f'{sprache}: Formeln der Spalte "Aenderung" rechnen nur mit der eigenen Zeile',
              not falsch_bezogen, falsch_bezogen[:5])
        for ws in m.worksheets[:2]:
            for zeile in ws.iter_rows():
                for z in zeile:
                    if isinstance(z.value, str) and z.value.startswith('='):
                        formeln.append((ws.title, z.value))
        fremde = sorted({f for _, w in formeln for f in re.findall(r'([A-Z][A-Z0-9_.]*)\(', w)} - ERLAUBT)
        pruef(f'{sprache}: {len(formeln)} Formeln, nur Funktionen aus Excel 2007', not fremde, fremde)
        ohne = [w for _, w in formeln
                for n in re.findall(r"([^'(,=*+\s]+)!", re.sub(r"'(?:[^']|'')+'!|\"[^\"]*\"", '', w))]
        pruef(f'{sprache}: jeder Blattverweis in Anfuehrungszeichen', not ohne, ohne[:3])
        verweise = {n.replace("''", "'") for _, w in formeln for n in re.findall(r"'((?:[^']|'')+)'!", w)}
        pruef(f'{sprache}: jedes Blatt, auf das eine Formel verweist, gibt es', verweise <= set(namen),
              verweise - set(namen))
        links = {c.hyperlink.location or c.hyperlink.target for ws in m.worksheets for zeile in ws.iter_rows()
                 for c in zeile if c.hyperlink and (c.hyperlink.target or '').startswith('#')
                 or (c.hyperlink and c.hyperlink.location)}
        ziele = {re.sub(r"^#?'?|'?!A1$", '', l).replace("''", "'") for l in links if l}
        pruef(f'{sprache}: jeder Link im Inhalt fuehrt auf ein vorhandenes Blatt', ziele <= set(namen),
              ziele - set(namen))
        pruef(f'{sprache}: keine Formel mit Zeilenumbruch', not [w for _, w in formeln if '\n' in w])

        # Jedes Seitenblatt ist eine Excel-Tabelle mit "Änderung" als
        # berechneter Spalte: nur so schreibt Excel die Formel in eine neu
        # eingefuegte Zeile (vorher blieb "Änderung" dort leer).
        tab_fehler, neu_falsch = [], []
        for b in seitenblaetter:
            tabs = list(b.ws.tables.values())
            letzte = max(r for r in b.zeilen() if b.wert(r, 'seite'))
            if len(tabs) != 1:
                tab_fehler.append(f'{b.ws.title}: {len(tabs)} Tabellen')
                continue
            t = tabs[0]
            kopf = [b.ws.cell(row=5, column=c).value for c in range(1, len(t.tableColumns) + 1)]
            berechnet = {c.name: c.calculatedColumnFormula.attr_text for c in t.tableColumns
                         if c.calculatedColumnFormula is not None}
            aend = b.ws.cell(row=5, column=b.sp['aenderung']).value
            if t.ref != f'A5:{get_column_letter(b.ws.max_column)}{letzte}' or t.autoFilter is not None \
                    or kopf != [c.name for c in t.tableColumns] \
                    or list(berechnet) != [aend] or '=' + berechnet[aend] != b.wert(ERSTE_ZEILE, 'aenderung'):
                tab_fehler.append(f'{b.ws.title}: {t.ref} {t.autoFilter} {list(berechnet)}')
                continue
            # So fuellt Excel eine eingefuegte Zeile: dieselbe Formel, auf
            # die neue Zeile verschoben. Nur Text drin, alles andere leer.
            r = letzte + 1
            formel = '=' + re.sub(r'\$([A-Z]+)%d\b' % ERSTE_ZEILE, lambda m: f'${m.group(1)}{r}', berechnet[aend])
            b.setze(r, 'text', 'Neu eingefügte Zeile')
            if rechne(formel, b) not in ('+ neu', '+ nouveau', '+ nuovo'):
                neu_falsch.append(f'{b.ws.title}: {rechne(formel, b)!r}')
            b.setze(r, 'text', None)
        pruef(f'{sprache}: jedes Seitenblatt ist eine Excel-Tabelle mit "Änderung" als berechneter Spalte, '
              'ohne Filterknoepfe', not tab_fehler, tab_fehler[:5])
        pruef(f'{sprache}: neu eingefuegte Zeile bekommt von Excel die Formel und zeigt "+ neu"',
              not neu_falsch, neu_falsch[:5])

        # Unberuehrte Mappe: nichts als geaendert markiert, nichts gefaerbt
        markiert, gefaerbt, zaehler = [], [], []
        for b in seitenblaetter:
            for r in b.zeilen():
                f = b.wert(r, 'aenderung')
                if isinstance(f, str) and f.startswith('='):
                    w = rechne(f, b)
                    if w not in ('', '· fehlt noch', '· à traduire', '· da tradurre'):
                        markiert.append(f'{b.ws.title}!{r}: {w}')
                if b.wert(r, 'text') is not None and farbe(b, r):
                    gefaerbt.append(f'{b.ws.title}!{r}: {farbe(b, r)}')
            n, fehler = aenderungen_laut_inhalt(m, b.ws.title)
            if n != 0:
                zaehler.append(f'{b.ws.title}: {n} {fehler}')
        pruef(f'{sprache}: frische Mappe - keine Zeile als geaendert markiert', not markiert, markiert[:5])
        pruef(f'{sprache}: frische Mappe - keine Zeile eingefaerbt', not gefaerbt, gefaerbt[:5])
        pruef(f'{sprache}: Inhalt zaehlt 0 Aenderungen, Formelbereiche passen zu den Spalten',
              not zaehler, zaehler[:5])


# ---------------------------------------------------------------------------
# 2. Deutsch: arbeiten wie eine Redaktorin
# ---------------------------------------------------------------------------
def seite_waehlen(m):
    """Ein Blatt mit einer Seite, auf der alles vorkommt, was geprueft wird."""
    for ws in m.worksheets[2:]:
        b = Blatt(ws) if ist_seitenblatt(ws) else None
        if not b or sum(1 for r in b.zeilen() if b.wert(r, 'art') == 'seite') != 1:
            continue
        arten = [b.wert(r, 'art') for r in b.zeilen()]
        ebenen2 = [r for r in b.zeilen() if b.wert(r, 'art') == 'ueberschrift' and b.wert(r, 'typ') == 'Überschrift']
        if arten.count('absatz') >= 4 and ebenen2 and 'liste' in arten and GESPERRT & set(arten) \
                and not [r for r in b.zeilen() if b.wert(r, 'art') == 'beschreibung' and not b.wert(r, 'text')]:
            return b
    return None


def deutsch_pruefen(projekt, mappen, ordner):
    print('\n=== Deutsch: Text aendern, Zeilen einfuegen, loeschen, verschieben ===')
    m = load_workbook(mappen['de'])
    b = seite_waehlen(m)
    if b is None:
        pruef('passende Seite fuer den Test gefunden', False)
        return None
    datei = b.wert(b.finde(art='seite'), 'datei')
    print(f'  (Testseite: {datei}, Blatt "{b.ws.title}")')
    roh = lesen(projekt, datei)
    alle = tb.bausteine_aus_text(roh)
    body = [x for x in alle if x['typ'] not in ('titel', 'beschreibung', 'bildtext', 'feld')]
    nach_typ = lambda t: [x for x in body if x['typ'] == t]
    absaetze = nach_typ('absatz')
    ueber = [x for x in nach_typ('ueberschrift') if x['ebene'] == 2][0]
    liste = nach_typ('liste')[0]
    gesperrt = [x for x in body if x['typ'] in GESPERRT][0]
    a_aendern, a_weg, a_leer, a_typ = absaetze[0], absaetze[1], absaetze[2], absaetze[3]
    letzte_zeile_weg = body[-1] if body[-1]['nr'] not in {x['nr'] for x in (
        ueber, liste, gesperrt, a_aendern, a_weg, a_leer, a_typ)} else None

    zeile = lambda x: b.finde(nr=x['nr'])
    b.setze(zeile(a_aendern), 'text', 'GEÄNDERT: ' + a_aendern['text'] + ' – mit „Anführungszeichen" & Umlauten.')
    b.setze(zeile(ueber), 'text', 'Neue Überschrift Eins')
    b.setze(zeile(a_weg), 'text', '!löschen!')                  # klein geschrieben: gilt auch
    b.setze(zeile(a_leer), 'text', None)
    b.setze(zeile(a_typ), 'typ', 'Unterüberschrift')
    b.setze(zeile(gesperrt), 'text', 'kaputt gemacht')

    # Farben und Aenderungs-Spalte nach dem Bearbeiten
    ff = lambda x: farbe(b, zeile(x))
    af = lambda x: rechne(b.wert(zeile(x), 'aenderung'), b)
    pruef('geaenderter Absatz: gelb, "✎ geändert"', (ff(a_aendern), af(a_aendern)) == ('gelb', '✎ geändert'),
          (ff(a_aendern), af(a_aendern)))
    pruef('!löschen!: rot, "✕ löschen"', (ff(a_weg), af(a_weg)) == ('rot', '✕ löschen'), (ff(a_weg), af(a_weg)))
    pruef('leere Zelle: "⚠ leer – bleibt"', af(a_leer) == '⚠ leer – bleibt', af(a_leer))
    pruef('geaenderte Tabelle/Baustein: nicht gefaerbt, "⚠ gesperrt – bleibt"',
          (ff(gesperrt), af(gesperrt)) == ('', '⚠ gesperrt – bleibt'), (ff(gesperrt), af(gesperrt)))

    # Zeilen einfuegen: unter der Ueberschrift ein Absatz und eine Liste
    r = zeile(ueber) + 1
    b.einfuegen(r, text='Ein neuer Absatz direkt unter der Überschrift.')
    b.einfuegen(r + 1, typ='Liste', text='erster Punkt\nzweiter Punkt')
    pruef('eingefuegte Zeile ohne Formel wird trotzdem gruen', farbe(b, r) == 'gruen', farbe(b, r))
    b.einfuegen(b.finde(nr=body[-1]['nr']) + 1, text=2024)     # Excel macht Zahlen aus Zahlen
    # Die Liste an den Anfang verschieben
    erste = b.finde(nr=body[0]['nr'])
    b.verschieben(zeile(liste), erste)
    # Eine Zeile ganz loeschen (statt !Löschen!)
    if letzte_zeile_weg is not None:
        b.ws.delete_rows(zeile(letzte_zeile_weg))
    n_inhalt, fehler = aenderungen_laut_inhalt(m, b.ws.title)
    # Absatz und Ueberschrift geaendert, geloescht (Text != Original), leer,
    # gesperrt, 3 neue Zeilen; der Typwechsel zaehlt dort nicht
    pruef('Inhalt zaehlt die Aenderungen des Blatts', n_inhalt == 8, (n_inhalt, fehler))

    # Zweite Seite: Beschreibung ergaenzen, Titel aendern
    q = None
    for ws in m.worksheets[2:]:
        bb = Blatt(ws) if ist_seitenblatt(ws) else None
        if bb and bb.ws.title != b.ws.title and sum(1 for r in bb.zeilen() if bb.wert(r, 'art') == 'seite') == 1:
            rb = bb.finde(art='beschreibung')
            if rb and not bb.wert(rb, 'text'):
                q = bb
                break
    q_datei = q.wert(q.finde(art='seite'), 'datei')
    q_titel = q.wert(q.finde(art='titel'), 'text')
    q.setze(q.finde(art='beschreibung'), 'text', 'Eine neue Beschreibung für "die Suche".')
    q.setze(q.finde(art='titel'), 'text', q_titel + ' (neu)')

    # Erfahrungsberichte: einen mit der Seiten-Zeile loeschen, einen mit
    # !Löschen! in Titel und allen Texten
    eb = Blatt(m['Erfahrungsberichte'])
    seiten_zeilen = [r for r in eb.zeilen() if eb.wert(r, 'art') == 'seite']
    r1, r2 = seiten_zeilen[3], seiten_zeilen[5]
    weg1, weg2 = eb.wert(r1, 'datei'), eb.wert(r2, 'datei')
    eb.setze(r1, 'text', '!Löschen!')
    ende2 = next((r for r in seiten_zeilen if r > r2), eb.ws.max_row + 1)
    for r in range(r2 + 1, ende2):
        if eb.wert(r, 'text') and eb.wert(r, 'art') not in GESPERRT:
            eb.setze(r, 'text', '!Löschen!')
    pruef('Seiten-Zeile mit !Löschen!: "✕ ganze Seite löschen" und rot in der Typ-Spalte',
          rechne(eb.wert(r1, 'aenderung'), eb) == '✕ ganze Seite löschen')

    bearbeitet = os.path.join(ordner, 'de-bearbeitet.xlsx')
    m.save(bearbeitet)
    vorher = zustand(projekt)
    rc, aus = einlesen(projekt, bearbeitet)
    nachher = zustand(projekt)
    pruef('Einlesen laeuft durch', rc == 0, aus[-300:])
    pruef('genau diese vier Dateien geaendert/geloescht', unterschiede(vorher, nachher) ==
          sorted([datei, q_datei, weg1, weg2]), unterschiede(vorher, nachher))

    # Erwartete Seite, Baustein fuer Baustein
    erwartet = []
    for x in body:
        if x is a_weg:
            continue
        if x is liste:
            continue
        if x is a_aendern:
            erwartet.append(('absatz', 'GEÄNDERT: ' + a_aendern['text'] + ' – mit „Anführungszeichen" & Umlauten.'))
        elif x is ueber:
            erwartet.append(('ueberschrift', '## Neue Überschrift Eins'))
            erwartet.append(('absatz', 'Ein neuer Absatz direkt unter der Überschrift.'))
            erwartet.append(('liste', '- erster Punkt\n- zweiter Punkt'))
        elif x is a_typ:
            erwartet.append(('ueberschrift', '### ' + a_typ['text']))
        else:
            erwartet.append((x['typ'], x['roh']))
        if x is body[-1]:
            erwartet.append(('absatz', '2024'))
    erwartet.insert(0, (liste['typ'], liste['roh']))
    neu = lesen(projekt, datei)
    ist = koerper(neu)
    pruef('Seite hat genau die erwarteten Bausteine in der erwarteten Reihenfolge', ist == erwartet,
          next((f'#{i}: {a!r} statt {e!r}' for i, (a, e) in enumerate(zip(ist, erwartet)) if a != e),
               f'{len(ist)} statt {len(erwartet)}'))
    unveraendert = [x for x in body if x not in (a_aendern, a_weg, ueber, a_typ)]
    pruef('unveraenderte Bausteine zeichengenau aus der Datei (auch Leerzeichen am Zeilenende)',
          all(roh[x['von']:x['bis']] in neu for x in unveraendert))
    pruef('keine doppelten Leerzeilen entstanden, Datei endet mit einem Zeilenumbruch',
          '\n\n\n' not in neu.replace(roh, '') and neu.endswith('\n') and not neu.endswith('\n\n'))
    pruef('Seitenkopf unveraendert', tb.kopf_trennen(neu)[0] == tb.kopf_trennen(roh)[0])
    pruef('Meldung: leere Zelle', 'Zelle leer - der Absatz bleibt' in aus)
    pruef('Meldung: gesperrt', 'ist gesperrt und bleibt' in aus)
    if letzte_zeile_weg is not None:
        pruef('Meldung: Zeile fehlt, Absatz bleibt', 'fehlt in der Mappe' in aus)
    pruef('Bericht zaehlt 1 verschoben', '1 verschoben' in aus, aus[:300])

    q_neu = lesen(projekt, q_datei)
    kopf = tb.kopf_trennen(q_neu)[0]
    zeilen_kopf = kopf.split('\n')
    ti = next(i for i, z in enumerate(zeilen_kopf) if z.startswith('title:'))
    pruef('neue Beschreibung steht direkt unter dem Titel, richtig maskiert',
          zeilen_kopf[ti + 1] == 'description: "Eine neue Beschreibung für \\"die Suche\\"."', zeilen_kopf[ti + 1])
    pruef('Titel geaendert', tb.kopf_feld(kopf, 'title')[0] == q_titel + ' (neu)')
    pruef('Rest der Seite mit neuer Beschreibung unveraendert',
          tb.kopf_trennen(q_neu)[1] == tb.kopf_trennen(vorher[q_datei].decode('utf-8'))[1])
    pruef('Bericht mit !Löschen! in der Seiten-Zeile geloescht', weg1 not in nachher)
    pruef('Bericht mit !Löschen! in Titel und allen Texten geloescht, mit Hinweis',
          weg2 not in nachher and 'als ganze Seite gelöscht' in aus)
    return dict(datei=datei, bearbeitet=bearbeitet, blatt=b.ws.title)


# ---------------------------------------------------------------------------
# 3. Franzoesisch: Luecke fuellen, Seite neu anlegen
# ---------------------------------------------------------------------------
def luecke_anlegen(projekt):
    """Sind alle franzoesischen Seiten vollstaendig uebersetzt, gibt es keine
    Luecke zum Pruefen - dann in der KOPIE einer Seite einen Absatz aus der
    Mitte entfernen. (So geschehen, als die Untertest-Seiten in allen drei
    Sprachen neu geschrieben wurden.)"""
    rel = 'content/fr/ems/uebungsaufgaben/objekte-im-raum.md'
    roh = lesen(projekt, rel)
    absaetze = [x for x in tb.bausteine_aus_text(roh) if x['typ'] == 'absatz']
    x = absaetze[len(absaetze) // 2]
    with open(os.path.join(projekt, rel), 'w', encoding='utf-8') as f:
        f.write(roh[:x['von']] + roh[x['bis']:].lstrip('\n'))


def franzoesisch_pruefen(projekt, mappen, ordner, zweiter_versuch=False):
    print('\n=== Franzoesisch: fehlenden Absatz uebersetzen, fehlende Seite anlegen ===')
    m = load_workbook(mappen['fr'])
    luecke = neu_blatt = None
    for ws in m.worksheets[2:]:
        if not ist_seitenblatt(ws):
            continue
        b = Blatt(ws)
        r_seite = b.finde(art='seite')
        if b.wert(r_seite, 'summe') == 'NEU' and neu_blatt is None:
            neu_blatt = b
            continue
        if luecke is None and b.wert(r_seite, 'summe') != 'NEU':
            for r in b.zeilen():
                if b.wert(r, 'art') in ('absatz', 'ueberschrift', 'liste') and b.wert(r, 'nr') in (None, '') \
                        and b.wert(r, 'vorlage') \
                        and r > r_seite + 1 and b.wert(r - 1, 'nr') not in (None, '') \
                        and b.wert(r - 1, 'art') not in ('titel', 'beschreibung', 'bildtext', 'feld'):
                    luecke = (b, r)
                    break
    if (luecke is None or neu_blatt is None) and not zweiter_versuch:
        if luecke is None:
            luecke_anlegen(projekt)
        if neu_blatt is None:
            # Alle Seiten uebersetzt: in der KOPIE eine franzoesische Seite
            # entfernen, damit es eine "neu anzulegende" gibt
            os.remove(os.path.join(projekt, 'content/fr/news/neue-website.md'))
        return franzoesisch_pruefen(projekt, ausgeben(projekt, os.path.join(ordner, 'mit-luecke')),
                                    ordner, zweiter_versuch=True)
    pruef('eine Luecke und eine fehlende Seite gefunden', luecke and neu_blatt)
    if not (luecke and neu_blatt):
        return None
    b, r = luecke
    datei = b.wert(b.finde(art='seite'), 'datei')
    davor_nr = int(b.wert(r - 1, 'nr'))
    print(f'  (Luecke in {datei}, Zeile {r}; neue Seite {neu_blatt.wert(neu_blatt.finde(art="seite"), "datei")})')
    pruef('leere Uebersetzungszeile: "· à traduire", nicht gefaerbt',
          (rechne(b.wert(r, 'aenderung'), b), farbe(b, r)) == ('· à traduire', ''))
    luecke_art = b.wert(r, 'art')
    b.setze(r, 'text', 'Texte traduit pour le test')
    pruef('ausgefuellt: gruen, "+ nouveau"', (farbe(b, r), rechne(b.wert(r, 'aenderung'), b)) == ('gruen', '+ nouveau'))
    # deutsche Loeschmarke im franzoesischen Blatt
    r_weg = next((rr for rr in b.zeilen() if b.wert(rr, 'art') == 'absatz' and b.wert(rr, 'nr') not in (None, '')
                  and rr != r - 1), None)
    weg_text = b.wert(r_weg, 'original') if r_weg else None
    if r_weg:
        b.setze(r_weg, 'text', '!Löschen!')

    nb = neu_blatt
    neu_datei = nb.wert(nb.finde(art='seite'), 'datei')
    quelle = nb.wert(nb.finde(art='seite'), 'quelle')
    nb.setze(nb.finde(art='titel'), 'text', 'Notre nouveau site est en ligne !')
    erster = next(rr for rr in nb.zeilen() if nb.wert(rr, 'art') == 'absatz')
    nb.setze(erster, 'text', 'Nous avons remanié NCWiki.')
    bearbeitet = os.path.join(ordner, 'fr-bearbeitet.xlsx')
    m.save(bearbeitet)

    vorher_roh = lesen(projekt, datei)
    vorher = zustand(projekt)
    rc, aus = einlesen(projekt, bearbeitet)
    nachher = zustand(projekt)
    pruef('Einlesen laeuft durch', rc == 0, aus[-300:])
    pruef('genau die Seite mit der Luecke geaendert und die neue angelegt',
          unterschiede(vorher, nachher) == sorted([datei, neu_datei]), unterschiede(vorher, nachher))
    alt_b = tb.bausteine_aus_text(vorher_roh)
    davor = next(x for x in alt_b if x['nr'] == davor_nr)
    ist = koerper(lesen(projekt, datei))
    i = next((k for k, x in enumerate(ist) if tb.anzeige(x[0], x[1]) == 'Texte traduit pour le test'), None)
    pruef(f'uebersetzte Zeile ({luecke_art}) steht mit ihrem Typ direkt hinter dem Baustein der Zeile darueber',
          i is not None and i > 0 and ist[i][0] == luecke_art and ist[i - 1] == (davor['typ'], davor['roh']),
          ist[max(0, (i or 1) - 1):(i or 0) + 1])
    if weg_text:
        pruef('!Löschen! wirkt auch im franzoesischen Blatt',
              all(tb.anzeige(t, r_) != weg_text for t, r_ in ist))
    neu_roh = lesen(projekt, neu_datei)
    kopf_neu = tb.kopf_trennen(neu_roh)[0]
    kopf_de = tb.kopf_trennen(lesen(projekt, quelle))[0]
    pruef('neue Seite: Titel franzoesisch', tb.kopf_feld(kopf_neu, 'title')[0] == 'Notre nouveau site est en ligne !')
    pruef('neue Seite: uebrige Kopffelder (Datum ...) aus der deutschen Vorlage',
          all(tb.kopf_feld(kopf_neu, f)[0] == tb.kopf_feld(kopf_de, f)[0] for f in ('date', 'draft', 'eyebrow')
              if tb.kopf_feld(kopf_de, f)[0] is not None))
    pruef('neue Seite: keine deutsche Beschreibung', tb.kopf_feld(kopf_neu, 'description')[0] is None)
    pruef('neue Seite: nur der uebersetzte Absatz, unuebersetzte weggelassen und gemeldet',
          koerper(neu_roh) == [('absatz', 'Nous avons remanié NCWiki.')] and 'ohne Übersetzung weggelassen' in aus,
          koerper(neu_roh))
    return dict(bearbeitet=bearbeitet)


# ---------------------------------------------------------------------------
# 4. Was schiefgehen kann
# ---------------------------------------------------------------------------
def fehlerfaelle_pruefen(projekt, ordner, de, fr):
    print('\n=== Noch einmal einlesen, Konflikt, sortiert, fehlende Seiten-Zeile ===')
    vorher = zustand(projekt)
    rc, aus = einlesen(projekt, de['bearbeitet'], fr['bearbeitet'])
    pruef('dieselben Mappen noch einmal: nichts geaendert, nichts uebersprungen',
          rc == 0 and unterschiede(vorher, zustand(projekt)) == [] and 'Übersprungen' not in aus
          and '0 Seite(n) geändert' in aus, aus[-400:])

    mappen = ausgeben(projekt, os.path.join(ordner, 'runde2'))
    m = load_workbook(mappen['de'])
    b = Blatt(m[de['blatt']])
    r = next(r for r in b.zeilen() if b.wert(r, 'art') == 'absatz')
    b.setze(r, 'text', 'Aenderung, die wegen eines Konflikts NICHT ankommen darf.')
    # Dieselbe Mappe aendert noch eine zweite Seite - die soll trotzdem ankommen
    b2 = Blatt(m.worksheets[2])       # Startseite
    r2 = b2.finde(art='titel')
    b2.setze(r2, 'text', b2.wert(r2, 'text') + ' – Konflikttest')
    p = os.path.join(ordner, 'konflikt.xlsx')
    m.save(p)
    pfad = os.path.join(projekt, de['datei'])
    with open(pfad, 'a', encoding='utf-8') as f:
        f.write('\nAnderswo ergaenzt.\n')
    anderswo = zustand(projekt)
    rc, aus = einlesen(projekt, p)
    danach = zustand(projekt)
    pruef('Konflikt: die anderswo geaenderte Seite wird uebersprungen und gemeldet',
          danach[de['datei']] == anderswo[de['datei']] and 'wurde seit dem Ausgeben der Mappe geändert' in aus)
    pruef('Konflikt betrifft nur diese Seite - die andere Aenderung derselben Mappe kommt an',
          unterschiede(anderswo, danach) == ['content/de/_index.md'], unterschiede(anderswo, danach))

    mappen = ausgeben(projekt, os.path.join(ordner, 'runde3'))
    m = load_workbook(mappen['de'])
    b = Blatt(m[de['blatt']])
    r_seite = b.finde(art='seite')
    zeilen = [[b.ws.cell(row=r, column=c).value for c in range(1, b.ws.max_column + 1)]
              for r in range(r_seite + 1, b.ws.max_row + 1)]
    zeilen.sort(key=lambda z: str(z[b.sp['text'] - 1] or ''))
    for i, werte in enumerate(zeilen):
        for c, v in enumerate(werte, start=1):
            b.ws.cell(row=r_seite + 1 + i, column=c).value = v
    b.setze(r_seite + 1, 'text', 'irgendeine Aenderung')
    p = os.path.join(ordner, 'sortiert.xlsx')
    m.save(p)
    vorher = zustand(projekt)
    rc, aus = einlesen(projekt, p)
    pruef('sortiertes Blatt: Seite bleibt, Meldung "sortiert"',
          unterschiede(vorher, zustand(projekt)) == [] and 'sortiert' in aus, aus[-300:])

    # Ganze Zeile kopiert, eingefuegt und bearbeitet: ein neuer Absatz, das
    # Original bleibt stehen
    m = load_workbook(mappen['de'])
    b = Blatt(m[de['blatt']])
    r = next(r for r in b.zeilen() if b.wert(r, 'art') == 'absatz')
    original = b.wert(r, 'original')
    werte = [b.ws.cell(row=r, column=c).value for c in range(1, b.ws.max_column + 1)]
    b.ws.insert_rows(r + 1)
    for c, v in enumerate(werte, start=1):
        b.ws.cell(row=r + 1, column=c).value = v
    b.setze(r + 1, 'text', 'Kopie der Zeile, bearbeitet.')
    p = os.path.join(ordner, 'kopie.xlsx')
    m.save(p)
    vorher_roh = lesen(projekt, de['datei'])
    rc, aus = einlesen(projekt, p)
    ist = [tb.anzeige(t, x) for t, x in koerper(lesen(projekt, de['datei']))]
    i = ist.index(original) if original in ist else -1
    pruef('kopierte und bearbeitete Zeile: neuer Absatz direkt hinter dem Original, Original bleibt',
          i >= 0 and ist[i + 1:i + 2] == ['Kopie der Zeile, bearbeitet.'] and ist.count(original) == 1,
          ist[max(0, i):i + 2])
    with open(os.path.join(projekt, de['datei']), 'w', encoding='utf-8') as f:
        f.write(vorher_roh)

    # Eine Seite, die anderswo geaendert wurde, an der in der Mappe aber
    # nichts geaendert ist: kein Konflikt, keine Meldung
    news = next(k for k in zustand(projekt) if k.startswith('content/de/news/') and not k.endswith('_index.md'))
    with open(os.path.join(projekt, news), 'a', encoding='utf-8') as f:
        f.write('\nNachgetragen, ohne Mappe.\n')
    vorher = zustand(projekt)
    rc, aus = einlesen(projekt, mappen['de'])
    pruef('anderswo geaenderte Seite ohne Aenderung in der Mappe: kein Konflikt, nichts geschrieben',
          rc == 0 and unterschiede(vorher, zustand(projekt)) == [] and news not in aus, aus[-300:])

    m = load_workbook(mappen['de'])
    eb = Blatt(m['Erfahrungsberichte'])
    seiten_zeilen = [r for r in eb.zeilen() if eb.wert(r, 'art') == 'seite']
    r_weg = seiten_zeilen[2]
    fremd_datei = eb.wert(r_weg, 'datei')
    davor_datei = eb.wert(seiten_zeilen[1], 'datei')
    r_text = next(r for r in range(r_weg + 1, seiten_zeilen[3]) if eb.wert(r, 'art') == 'absatz')
    eb.setze(r_text, 'text', 'Das darf nirgends ankommen.')
    eb.ws.delete_rows(r_weg)
    # Eine ganze Zeile aus einer anderen Seite hineinkopiert
    s = Blatt(m.worksheets[2])        # Startseite
    quelle = next(r for r in eb.zeilen() if eb.wert(r, 'art') == 'absatz' and r > seiten_zeilen[5])
    werte = [eb.ws.cell(row=quelle, column=c).value for c in range(1, eb.ws.max_column + 1)]
    ziel = s.ws.max_row + 1
    for c, v in enumerate(werte, start=1):
        s.ws.cell(row=ziel, column=c).value = v
    p = os.path.join(ordner, 'seitenzeile-weg.xlsx')
    m.save(p)
    vorher = zustand(projekt)
    rc, aus = einlesen(projekt, p)
    pruef('graue Seiten-Zeile geloescht: nichts geaendert, beide Faelle gemeldet',
          unterschiede(vorher, zustand(projekt)) == []
          and f'{davor_datei}: 1 Zeile(n)' not in aus and f'gehören zur Seite {fremd_datei}' in aus
          and f'{fremd_datei}: fehlt in' in aus, aus[-600:])
    pruef('hineinkopierte Zeile einer anderen Seite: gemeldet, nicht uebernommen',
          'content/de/_index.md: 1 Zeile(n)' in aus, aus[-600:])

    alt = Workbook()
    alt.active.title = 'Texte'
    alt.create_sheet('Seiten')
    p = os.path.join(ordner, 'alt.xlsx')
    alt.save(p)
    rc, aus = einlesen(projekt, p)
    pruef('Mappe im alten Format: abgelehnt, mit Hinweis auf eine frische Mappe',
          rc == 1 and 'alte Textliste' in aus, aus[-300:])


def ansicht_pruefen(projekt, ordner):
    """Startseite und Team stehen in eigenen Blaettern, aufgebaut wie die
    Website (scripts/texte_ansicht.py). Geprueft: ein Feld der Startseite
    aendern (genau eine Zeile im Seitenkopf), im Team eine Rolle aendern,
    eine Person dazu, eine weg, ein neues Ressort - und die neue Saison."""
    import json
    import yaml
    print('\n=== Ansichtsblaetter: Startseite und Team ===')
    mappen = ausgeben(projekt, os.path.join(ordner, 'ansicht'))
    m = load_workbook(mappen['de'])
    namen = [n for n in m.sheetnames if n.endswith('Ansicht')]
    pruef('Startseite, Team, Uniguide und Q&A haben je ein Ansichtsblatt, direkt hinter ihrem Seitenblatt',
          len(namen) == 4 and all(n.startswith(m.sheetnames[m.sheetnames.index(n) - 1][:10]) for n in namen),
          namen)
    import datetime as _dt
    pruef('Zeitstrahl: ein von Excel in ein Datum verwandelter Termin wird wieder JJJJ-MM-TT',
          texte_ansicht._text(_dt.datetime(2027, 7, 10)) == '2027-07-10')
    pruef('Zeitstrahl: Termine stehen mit Beginn/Ende im Startseiten-Blatt',
          any(str(c.value) == '2027-07-09' for r in m[[n for n in namen if n.startswith('Startseite')][0]].iter_rows() for c in r))
    pruef('Ansichtsblaetter sind geschuetzt, die weissen Felder nicht',
          all(m[n].protection.sheet for n in namen))
    felder = {}
    for z in m['_ansicht'].iter_rows(min_row=2, values_only=True):
        felder[(z[3], z[4])] = (m[z[1]], z[2], z[5])
    pruef('keine "Feld:"-Zeilen mehr in den Seitenblaettern',
          not any(str(ws.cell(row=r, column=1).value or '').startswith('Feld') for ws in m.worksheets
                  for r in range(1, ws.max_row + 1)))
    start, team = 'content/de/_index.md', 'content/de/ueber-uns/team/_index.md'
    def setze(datei, pfad, wert):
        ws, zelle, _ = felder[(datei, json.dumps(pfad, ensure_ascii=False))]
        ws[zelle].value = wert
    setze(start, ['hero', 'title'], 'Neuer "Titel" im Test')
    setze(team, ['r', 0, 'm', 0, 'rolle'], 'Neue Rolle')
    ressorts_jetzt = yaml.safe_load(tb.kopf_trennen(lesen(projekt, team))[0].strip().strip('-'))['ressorts']
    leer = len(ressorts_jetzt[0]['mitglieder'])                  # erste leere Karte im Ressort 1
    setze(team, ['r', 0, 'm', leer, 'name'], 'Neue Person')
    setze(team, ['r', 0, 'm', leer, 'rolle'], 'Neu dabei')
    setze(team, ['r', 1, 'm', 0, 'name'], '!Löschen!')
    n_ressorts = len(ressorts_jetzt)
    setze(team, ['r', n_ressorts, 'titel'], 'Neues Ressort')
    setze(team, ['r', n_ressorts, 'm', 0, 'name'], 'Erste Person')
    p = os.path.join(ordner, 'ansicht.xlsx')
    m.save(p)
    vorher = {d: lesen(projekt, d) for d in (start, team)}
    stand = zustand(projekt)
    rc, aus = einlesen(projekt, p)
    neu_start = lesen(projekt, start)
    anders = [(a, b) for a, b in zip(vorher[start].split('\n'), neu_start.split('\n')) if a != b]
    daten = yaml.safe_load(tb.kopf_trennen(neu_start)[0].strip().strip('-'))
    pruef('Startseite: genau eine Zeile geaendert, Wert richtig, gueltiges YAML',
          len(anders) == 1 and daten['hero']['title'] == 'Neuer "Titel" im Test', anders[:2])
    alt_t = yaml.safe_load(tb.kopf_trennen(vorher[team])[0].strip().strip('-'))['ressorts']
    neu_t = yaml.safe_load(tb.kopf_trennen(lesen(projekt, team))[0].strip().strip('-'))['ressorts']
    erwartet = [dict(r, mitglieder=[dict(x) for x in r['mitglieder']]) for r in alt_t]
    erwartet[0]['mitglieder'][0]['rolle'] = 'Neue Rolle'
    erwartet[0]['mitglieder'].append({'name': 'Neue Person', 'rolle': 'Neu dabei'})
    del erwartet[1]['mitglieder'][0]
    if not erwartet[1]['mitglieder']:
        del erwartet[1]
    erwartet.append({'titel': 'Neues Ressort', 'mitglieder': [{'name': 'Erste Person'}]})
    pruef('Team: Rolle geaendert, Person dazu, Person weg, neues Ressort - Rest gleich', neu_t == erwartet,
          neu_t[:2])
    pruef('Team: Seitentext unveraendert',
          tb.kopf_trennen(vorher[team])[1] == tb.kopf_trennen(lesen(projekt, team))[1])
    teams = [f'content/{s}/ueber-uns/team/_index.md' for s in tb.SPRACHEN]
    pruef('nur Startseite und Team geaendert (Team in allen drei Sprachen)', unterschiede(stand, zustand(projekt)) == sorted([start, *teams]),
          unterschiede(stand, zustand(projekt)))
    for d in teams[1:]:
        with open(os.path.join(projekt, d), 'wb') as f:
            f.write(stand[d])
    for d, t in vorher.items():
        with open(os.path.join(projekt, d), 'w', encoding='utf-8') as f:
            f.write(t)

    # Neue Saison ueber das Feld im Team-Blatt
    m = load_workbook(mappen['de'])
    for z in m['_ansicht'].iter_rows(min_row=2, values_only=True):
        if z[0] == 'saison':
            m[z[1]][z[2]].value = '2099/00'
    p = os.path.join(ordner, 'saison.xlsx')
    m.save(p)
    stand = zustand(projekt)
    rc, aus = einlesen(projekt, p)
    geaendert = unterschiede(stand, zustand(projekt))
    erwartet = sorted(f'content/{s}/ueber-uns/{x}/_index.md' for s in tb.SPRACHEN for x in ('team', 'archiv'))
    pruef('Neue Saison: Team und Archiv in allen drei Sprachen geaendert', geaendert == erwartet, geaendert)
    t, a = lesen(projekt, team), tb.kopf_trennen(lesen(projekt, 'content/de/ueber-uns/archiv/_index.md'))[1]
    neu_archiv = re.search(r'^## Saison \d{4}/\d{2}\n\n### Leitungsteam\n\n- \*\*', a, re.M)
    pruef('Neue Saison: Team-Seite zeigt 2099/00, Archiv hat die alte Saison samt Leitungsteam zuoberst',
          '## Leitungsteam 2099/00' in t and '## Weitere Verantwortliche 2099/00' in t and 'team-leitung' in t
          and neu_archiv is not None and neu_archiv.start() == re.search(r'^## ', a, re.M).start(), aus[-300:])


def team_pruefen(projekt, ordner):
    """Das deutsche Team-Blatt zieht FR und IT nach (scripts/texte_team.py).
    Eigene, erfundene Besetzung, damit die Pruefung nicht von den echten
    Personen abhaengt: neue Person mit bekannter, zusammengesetzter und
    unbekannter Rolle, Person weg, Stelle besetzt, Person verschoben, Rolle
    geaendert, Foto; dazu DE und FR zusammen hochgeladen, nur FR, und eine
    Person, die es nur auf Franzoesisch gibt."""
    import json
    import yaml
    print('\n=== Team nachziehen: Deutsch -> Franzoesisch und Italienisch ===')
    pfad = {s: f'content/{s}/ueber-uns/team/_index.md' for s in tb.SPRACHEN}
    echt = {s: lesen(projekt, p) for s, p in pfad.items()}
    grund = {
        'de': [('Präsidium', [('Anna Muster', 'Präsidentin'), ('Bruno Beispiel', 'Website')]),
               ('Angebot', [('Vakant', 'Kurse'), ('Célia Probe', 'Übungsserien'), ('Dario Test', 'Marketing')]),
               ('Administration', [('Eva Fall', 'Finanzen')])],
        'fr': [('Présidence', [('Anna Muster', 'Présidente'), ('Bruno Beispiel', 'Site web')]),
               ('Offre', [('Poste vacant', 'Cours'), ('Célia Probe', "Séries d'exercices"), ('Dario Test', 'Marketing')]),
               ('Administration', [('Eva Fall', 'Finances'), ('Seule Française', 'Relectrice')])],
        'it': [('Presidenza', [('Anna Muster', 'Presidente'), ('Bruno Beispiel', 'Sito web')]),
               ('Offerta', [('Posto vacante', 'Corsi'), ('Célia Probe', 'Esercizi'), ('Dario Test', 'Marketing')]),
               ('Amministrazione', [('Eva Fall', 'Finanze')])],
    }
    def schreiben(s, inhalt):
        with open(os.path.join(projekt, pfad[s]), 'w', encoding='utf-8') as f:
            f.write(inhalt)
    def aufstellen():
        for s, rs in grund.items():
            kopf, _, versatz = tb.kopf_trennen(echt[s])
            block = [{'titel': t, 'mitglieder': [dict(name=n, rolle=r, **({'foto': 'team/eva.jpg'} if n == 'Eva Fall' and s == 'de' else {}))
                                                 for n, r in leute]} for t, leute in rs]
            schreiben(s, texte_ansicht.ressorts_ersetzen(kopf, block) + echt[s][versatz:])
    def team(s):
        return [(r['titel'], [(m['name'], m.get('rolle', '')) for m in r['mitglieder']])
                for r in yaml.safe_load(tb.kopf_trennen(lesen(projekt, pfad[s]))[0].strip().strip('-'))['ressorts']]
    def bearbeiten(mappe, s, werte, name):
        m = load_workbook(mappe)
        felder = {(z[3], z[4]): (z[1], z[2]) for z in m['_ansicht'].iter_rows(min_row=2, values_only=True)}
        for p, w in werte:
            blatt, zelle = felder[(pfad[s], json.dumps(p, ensure_ascii=False))]
            m[blatt][zelle].value = w
        ziel = os.path.join(ordner, name)
        m.save(ziel)
        return ziel
    def karte(k, j, name=None, rolle=None):
        return ([(['r', k, 'm', j, 'name'], name)] if name else []) + ([(['r', k, 'm', j, 'rolle'], rolle)] if rolle else [])

    aufstellen()
    mappen = ausgeben(projekt, os.path.join(ordner, 'team'))
    m = load_workbook(mappen['fr'])
    kommentare = [c.comment.text for ws in m.worksheets if ws.title.endswith('Vue') for z in ws.iter_rows() for c in z if c.comment]
    pruef('FR-Mappe: deutsche Rolle als Kommentar an der Rolle', 'Allemand : Website' in kommentare, kommentare[:6])
    de = bearbeiten(mappen['de'], 'de',
                    karte(0, 1, '!Löschen!')                                   # Bruno geht ...
                    + karte(0, 2, 'Bruno Beispiel', 'Handover Website')        # ... und bleibt als Handover
                    + karte(1, 0, 'Franz Neu')                                 # offene Stelle besetzt
                    + karte(1, 1, '!Löschen!') + karte(1, 3, 'Gina Neu', 'Übungsserien')
                    + karte(1, 4, 'Hans Neu', 'Raumschiffe')                   # Rolle ohne Uebersetzung
                    + karte(1, 2, '!Löschen!') + karte(2, 1, 'Dario Test', 'Marketing')   # verschoben
                    + karte(2, 2, 'Vakant', 'Kurse'), 'team-de.xlsx')
    stand = zustand(projekt)
    rc, aus = einlesen(projekt, de)
    fr = [('Présidence', [('Anna Muster', 'Présidente'), ('Bruno Beispiel', 'Passation site web')]),
          ('Offre', [('Franz Neu', 'Cours'), ('Gina Neu', "Séries d'exercices"), ('Hans Neu', 'Raumschiffe')]),
          ('Administration', [('Eva Fall', 'Finances'), ('Dario Test', 'Marketing'), ('Poste vacant', 'Cours'), ('Seule Française', 'Relectrice')])]
    it = [('Presidenza', [('Anna Muster', 'Presidente'), ('Bruno Beispiel', 'Passaggio di consegne sito web')]),
          ('Offerta', [('Franz Neu', 'Corsi'), ('Gina Neu', 'Esercizi'), ('Hans Neu', 'Raumschiffe')]),
          ('Amministrazione', [('Eva Fall', 'Finanze'), ('Dario Test', 'Marketing'), ('Posto vacante', 'Corsi')])]
    pruef('nur DE hochgeladen: FR nachgezogen, Rollen uebersetzt, nur franzoesische Person bleibt', rc == 0 and team('fr') == fr, team('fr'))
    pruef('nur DE hochgeladen: IT nachgezogen, Rollen uebersetzt', team('it') == it, team('it'))
    pruef('nur die drei Team-Seiten geaendert, Seitentext unveraendert', unterschiede(stand, zustand(projekt)) == sorted(pfad.values())
          and all(koerper(lesen(projekt, p)) == koerper(echt[s]) for s, p in pfad.items()), unterschiede(stand, zustand(projekt)))
    pruef('Foto bleibt auf Deutsch und gilt auch auf FR/IT', all(lesen(projekt, p).count('foto: "team/eva.jpg"') == 1 for p in pfad.values()))
    pruef('Bericht nennt neue und entfernte Personen, fehlende und gebildete Uebersetzungen',
          all(t in aus for t in ('neu Franz Neu, Gina Neu, Hans Neu', 'entfernt Célia Probe', 'noch deutsch', '«Raumschiffe» (Hans Neu)',
                                 '«Passation site web» (Bruno Beispiel)', 'Seule Française')), aus[-900:])

    # DE und FR zusammen: Was in der FR-Mappe steht, gilt - egal, welche zuerst kommt
    for folge in ('de zuerst', 'fr zuerst'):
        aufstellen()
        a = bearbeiten(mappen['de'], 'de', karte(1, 3, 'Hans Neu', 'Raumschiffe'), 'zusammen-de.xlsx')
        b = bearbeiten(mappen['fr'], 'fr', karte(1, 3, 'Hans Neu', 'Vaisseaux spatiaux') + karte(0, 0, rolle='Présidente (test)'), 'zusammen-fr.xlsx')
        rc, aus = einlesen(projekt, *((a, b) if folge.startswith('de') else (b, a)))
        f_, i_ = dict(team('fr')), dict(team('it'))
        pruef(f'DE und FR zusammen ({folge}): Uebersetzung aus der FR-Mappe gilt, niemand doppelt',
              f_['Offre'][-1] == ('Hans Neu', 'Vaisseaux spatiaux') and len(f_['Offre']) == 4 and f_['Présidence'][0][1] == 'Présidente (test)'
              and i_['Offerta'][-1] == ('Hans Neu', 'Raumschiffe'), (f_, aus[-400:]))

    import texte_team
    buch = texte_team.woerterbuch([dict(titel='A', mitglieder=[dict(name='X Y', rolle='Handover Übungsserien')])],
                                  [dict(titel='B', mitglieder=[dict(name='X Y', rolle="Passation séries d'exercices")])], 'fr')
    pruef('Rolle steht nur noch als Handover da: Uebersetzung wird trotzdem gefunden',
          texte_team.uebersetzen('Übungsserien', buch, 'fr') == ("Séries d'exercices", False), buch)

    aufstellen()
    stand = zustand(projekt)
    einlesen(projekt, bearbeiten(mappen['fr'], 'fr', karte(0, 1, rolle='Site internet'), 'nur-fr.xlsx'))
    pruef('nur FR hochgeladen: DE und IT bleiben, wie sie sind', unterschiede(stand, zustand(projekt)) == [pfad['fr']]
          and team('fr')[0][1][1] == ('Bruno Beispiel', 'Site internet'))
    for s in pfad:
        schreiben(s, echt[s])


def uniguide_pruefen(projekt, ordner):
    """Das Blatt "Uniguide - Ansicht" (scripts/texte_uniguide.py): die ganze
    Uni-Tabelle, geschrieben wird gezielt in data/unis.yaml. Geprueft:
    Sprachfelder je Sprache, gemeinsame Felder, Listen, Zahl, Datum, Loeschen,
    ungueltige Eingabe, Konflikt - und dass die Kommentare der Datei bleiben."""
    import datetime
    import json
    import yaml
    print('\n=== Uniguide-Blatt: data/unis.yaml ===')
    unis_pfad = os.path.join(projekt, 'data', 'unis.yaml')
    roh = lesen(projekt, 'data/unis.yaml')
    sp_roh = lesen(projekt, 'data/uniguide-spalten.yaml')
    alt = {u['slug']: u for u in yaml.safe_load(roh)}
    mappen = ausgeben(projekt, os.path.join(ordner, 'uni'))

    def zellen(pfad):
        m = load_workbook(pfad)
        z = {}
        for r in m['_ansicht'].iter_rows(min_row=2, values_only=True):
            if r[0] == 'uni':
                slug, feld = json.loads(r[4])[:2]
                z[(slug, feld)] = (m[r[1]], r[2])
            elif r[0] in ('unikopf', 'unizeigen', 'unineu', 'unineuzeigen'):
                z[(r[0], json.loads(r[4])[0])] = (m[r[1]], r[2])
            elif r[0] == 'unineuwert':
                n, slug, _ = json.loads(r[4])
                z[('unineuwert', n, slug)] = (m[r[1]], r[2])
        return m, z

    m, z = zellen(mappen['de'])
    pruef('Uniguide-Blatt: je Uni eine Zeile, direkt hinter dem Uniguide-Blatt',
          any(n.startswith('Uniguide') and n.endswith('Ansicht') for n in m.sheetnames)
          and len({k[0] for k in z if k[0] in alt}) == len(alt), sorted({str(k[0]) for k in z})[:3])
    def setze(*schluessel_wert):
        *schluessel, wert = schluessel_wert
        ws, c = z[tuple(schluessel)]
        ws[c].value = wert
    setze('basel', 'anmeldefrist', '15. Februar')
    setze('bern', 'besonderheiten', 'Erste Besonderheit\nZweite Besonderheit')
    setze('zuerich', 'plaetze_bachelor', 123)
    setze('lausanne', 'semestergebuehr', 'CHF 600')
    # Spalten: umbenennen, Anzeige, loeschen (auch eine feste), neue Spalte
    setze('unikopf', 'studienort', 'Stadt\nHilfe')
    setze('unizeigen', 'plaetze_master', 'Tabelle')
    setze('unikopf', 'wohnsitzvorteil', '!Löschen!')
    setze('unikopf', 'sprache', '!Löschen!')
    setze('unineu', 0, 'Mentoring-Programm')
    setze('unineuzeigen', 0, 'Tabelle')
    setze('unineuwert', 0, 'basel', 'Ja, ab 1. Jahr')
    setze('unineuwert', 1, 'bern', 'Wert ohne Spaltenname')
    setze('genf', 'ems_erforderlich', 'vielleicht')
    setze('basel', 'website_medizin', 'https://medizin.unibas.ch')
    setze('eth-zuerich', 'besonderheiten', '!Löschen!')
    setze('neuenburg', 'stand', datetime.datetime(2027, 1, 15))
    setze('freiburg', 'sprache', 'deutsch, français')
    p = os.path.join(ordner, 'uni-de.xlsx')
    m.save(p)
    vorher = zustand(projekt)
    rc, aus = einlesen(projekt, p)
    neu = {u['slug']: u for u in yaml.safe_load(lesen(projekt, 'data/unis.yaml'))}
    pruef('Uniguide: nur data/unis.yaml geaendert, keine Seite', unterschiede(vorher, zustand(projekt)) == [])
    pruef('Uniguide: Sprachfeld (Anmeldefrist) steht auf Deutsch', neu['basel']['anmeldefrist'] == {'de': '15. Februar', 'fr': '15.02.2027', 'it': '15.02.2027'},
          neu['basel']['anmeldefrist'])
    pruef('Uniguide: zwei Besonderheiten aus zwei Zeilen, FR/IT unberuehrt',
          neu['bern']['besonderheiten']['de'] == ['Erste Besonderheit', 'Zweite Besonderheit']
          and neu['bern']['besonderheiten']['fr'] == alt['bern']['besonderheiten']['fr'],
          neu['bern']['besonderheiten'])
    pruef('Uniguide: Zahl als Text (je Sprache), Link, Datum als Text',
          neu['zuerich']['plaetze_bachelor'] == {'de': '123', 'fr': '280', 'it': '280'}
          and neu['basel']['website_medizin'] == 'https://medizin.unibas.ch'
          and neu['neuenburg']['stand'] == '2027-01-15', (neu['zuerich']['plaetze_bachelor'], neu['neuenburg']['stand']))
    pruef('Uniguide: einfacher Wert (fuer alle Sprachen) auf Deutsch geaendert, FR/IT behalten den alten',
          neu['lausanne']['semestergebuehr'] == {'de': 'CHF 600', 'fr': 'CHF 580', 'it': 'CHF 580'},
          neu['lausanne']['semestergebuehr'])
    sp = {s['feld']: s for s in yaml.safe_load(lesen(projekt, 'data/uniguide-spalten.yaml'))}
    reihe = [s['feld'] for s in yaml.safe_load(lesen(projekt, 'data/uniguide-spalten.yaml'))]
    pruef('Uniguide: Spalte umbenannt (nur DE, Hilfezeile ignoriert)',
          sp['studienort']['titel'] == {'de': 'Stadt', 'fr': "Lieu d'études", 'it': 'Sede di studio'},
          sp['studienort']['titel'])
    pruef('Uniguide: Anzeige "Tabelle" gesetzt', sp['plaetze_master']['tabelle'] is True)
    pruef('Uniguide: Spalte geloescht samt Werten',
          'wohnsitzvorteil' not in sp and all('wohnsitzvorteil' not in u for u in neu.values()))
    pruef('Uniguide: feste Spalte nicht geloescht, gemeldet', 'sprache' in sp and 'braucht die Website' in aus,
          aus[-300:])
    pruef('Uniguide: neue Spalte angelegt, vor den Quellen, mit Wert',
          sp.get('mentoring_programm', {}).get('tabelle') is True
          and reihe.index('mentoring_programm') < reihe.index('website')
          and neu['basel'].get('mentoring_programm') == {'de': 'Ja, ab 1. Jahr'}, (reihe, neu['basel'].get('mentoring_programm')))
    pruef('Uniguide: Werte ohne Spaltenname gemeldet', 'ohne Namen' in aus, aus[-300:])
    pruef('Uniguide: !Löschen! entfernt nur den deutschen Text, FR/IT bleiben',
          'de' not in neu['eth-zuerich']['besonderheiten'] and neu['eth-zuerich']['besonderheiten'].get('fr')
          == alt['eth-zuerich']['besonderheiten']['fr'], neu['eth-zuerich']['besonderheiten'])
    pruef('Uniguide: Sprachen aus Namen in jeder Schreibweise', neu['freiburg']['sprache'] == ['Deutsch', 'Français'],
          neu['freiburg']['sprache'])
    pruef('Uniguide: ungueltiger EMS-Wert nicht uebernommen und gemeldet',
          neu['genf']['ems_erforderlich'] == alt['genf']['ems_erforderlich'] and 'vielleicht' in aus, aus[-300:])
    geaendert = {'basel', 'bern', 'zuerich', 'eth-zuerich', 'neuenburg', 'freiburg', 'lausanne'}
    ohne = lambda u: {k: v for k, v in u.items() if k != 'wohnsitzvorteil'}
    pruef('Uniguide: alle anderen Unis unveraendert',
          all(neu[s] == ohne(alt[s]) for s in alt if s not in geaendert))
    nach = lesen(projekt, 'data/unis.yaml')
    kommentare = lambda t: [z for z in t.split('\n') if z.lstrip().startswith('#')]
    pruef('Uniguide: alle Kommentare in data/unis.yaml bleiben', kommentare(nach) == kommentare(roh))

    # Franzoesisch: eigener Text, der deutsche bleibt
    m, z = zellen(ausgeben(projekt, os.path.join(ordner, 'uni-fr'))['fr'])
    ws = m[[n for n in m.sheetnames if n.startswith('Uniguide') and n.endswith('Vue')][0]]
    zeile = {ws.cell(row=r, column=1).value: [ws.cell(row=r, column=c).value for c in range(2, 6)]
             for r in range(6, ws.max_row + 1)}
    pruef('Uniguide FR: Name, Sprache und AMS auf Französisch',
          zeile.get('basel', [])[:1] == ['Université de Bâle'] and zeile['basel'][2:4] == ['allemand', 'oui']
          and zeile['lugano'][2] == 'anglais, italien' and zeile['genf'][3] == 'non', zeile.get('basel'))
    setze('basel', 'anmeldefrist', '15 février')
    setze('genf', 'sprache', 'français, anglais')
    setze('genf', 'ems_erforderlich', 'oui')
    p = os.path.join(ordner, 'uni-fr.xlsx')
    m.save(p)
    einlesen(projekt, p)
    neu = {u['slug']: u for u in yaml.safe_load(lesen(projekt, 'data/unis.yaml'))}
    pruef('Uniguide FR: franzoesischer Text dazu, deutscher bleibt',
          neu['basel']['anmeldefrist'] == {'de': '15. Februar', 'fr': '15 février', 'it': '15.02.2027'}, neu['basel']['anmeldefrist'])
    pruef('Uniguide FR: Sprache und AMS auf Französisch eingelesen',
          neu['genf']['sprache'] == ['Français', 'English'] and neu['genf']['ems_erforderlich'] == 'ja'
          and neu['basel']['sprache'] == alt['basel']['sprache'] and neu['basel']['name'] == alt['basel']['name'],
          (neu['genf']['sprache'], neu['genf']['ems_erforderlich']))
    bauen(projekt, ordner)

    # Konflikt: dasselbe Feld inzwischen anderswo geaendert
    m, z = zellen(ausgeben(projekt, os.path.join(ordner, 'uni-k'))['de'])
    daneben = lesen(projekt, 'data/unis.yaml').replace('"15. Februar"', '"16. Februar"')
    with open(unis_pfad, 'w', encoding='utf-8') as f:
        f.write(daneben)
    setze('basel', 'anmeldefrist', '1. März')
    p = os.path.join(ordner, 'uni-k.xlsx')
    m.save(p)
    rc, aus = einlesen(projekt, p)
    pruef('Uniguide: inzwischen anderswo geaendert - uebersprungen und gemeldet',
          lesen(projekt, 'data/unis.yaml') == daneben and 'anderswo' in aus, aus[-300:])
    with open(unis_pfad, 'w', encoding='utf-8') as f:
        f.write(roh)
    with open(os.path.join(projekt, 'data', 'uniguide-spalten.yaml'), 'w', encoding='utf-8') as f:
        f.write(sp_roh)


def faq_pruefen(projekt, ordner):
    """Das Blatt "Q&A - Ansicht" (scripts/texte_faq.py): Fragen aendern,
    loeschen, neu anlegen."""
    import json
    import yaml
    print('\n=== Q&A-Blatt: data/faq.yaml ===')
    faq_pfad = os.path.join(projekt, 'data', 'faq.yaml')
    roh = lesen(projekt, 'data/faq.yaml')
    alt = {e['id']: e for e in yaml.safe_load(roh)}
    ids = list(alt)

    def zellen(pfad):
        m = load_workbook(pfad)
        z = {}
        for r in m['_ansicht'].iter_rows(min_row=2, values_only=True):
            if r[0] in ('faq', 'faqneu'):
                a, b, _ = json.loads(r[4])
                z[(a, b)] = (m[r[1]], r[2])
        return m, z

    m, z = zellen(ausgeben(projekt, os.path.join(ordner, 'faq'))['de'])
    pruef('Q&A-Blatt: je Frage eine Zeile plus leere Zeilen',
          any(n.startswith('Häufige Fragen') and n.endswith('Ansicht') for n in m.sheetnames)
          and len({k[0] for k in z if k[0] in alt}) == len(alt) and (4, 'question') in z)

    def setze(a, b, wert):
        ws, c = z[(a, b)]
        ws[c].value = wert
    kat_de = alt[ids[0]]['category']['de']
    setze(ids[0], 'question', 'Neu formulierte Frage?')
    setze(ids[1], 'question', '!Löschen!')
    setze(ids[2], 'href', '/gibt/es/nicht')
    setze(ids[3], 'href', '/ems/qa')
    setze(0, 'category', kat_de)
    setze(0, 'question', 'Darf ich den EMS wiederholen?')
    setze(0, 'answer', 'Ja, einmal.')
    setze(0, 'href', '/ems/uniguide')
    setze(0, 'label', 'Zum Uniguide')
    setze(1, 'question', 'Frage ohne Antwort?')
    p = os.path.join(ordner, 'faq-de.xlsx')
    m.save(p)
    vorher = zustand(projekt)
    rc, aus = einlesen(projekt, p)
    neu_liste = yaml.safe_load(lesen(projekt, 'data/faq.yaml'))
    neu = {e['id']: e for e in neu_liste}
    pruef('Q&A: nur data/faq.yaml geaendert, keine Seite', unterschiede(vorher, zustand(projekt)) == [])
    pruef('Q&A: Frage geaendert (DE), FR/IT bleiben',
          neu[ids[0]]['question']['de'] == 'Neu formulierte Frage?'
          and neu[ids[0]]['question']['fr'] == alt[ids[0]]['question']['fr'], neu[ids[0]]['question'])
    pruef('Q&A: !Löschen! in "Frage" entfernt die ganze Frage', ids[1] not in neu)
    pruef('Q&A: Link auf eine Seite, die es nicht gibt, nicht uebernommen und gemeldet',
          neu[ids[2]].get('link') == alt[ids[2]].get('link') and 'gibt es nicht' in aus, aus[-300:])
    pruef('Q&A: Link-Ziel als Pfad geschrieben', neu[ids[3]]['link']['href'] == 'ems/qa/', neu[ids[3]].get('link'))
    frisch = [e for e in neu_liste if e['id'] not in alt]
    pruef('Q&A: neue Frage mit Kategorie (alle Sprachen), Link, am Ende ihrer Kategorie',
          len(frisch) == 1 and frisch[0]['category'] == alt[ids[0]]['category']
          and frisch[0]['answer'] == {'de': 'Ja, einmal.'}
          and frisch[0]['link'] == {'href': 'ems/uniguide/', 'label': {'de': 'Zum Uniguide'}}
          and neu_liste.index(frisch[0]) <= max(i for i, e in enumerate(neu_liste)
                                               if e['category'] == frisch[0]['category']), frisch)
    pruef('Q&A: neue Frage ohne Antwort gemeldet, nicht angelegt', 'Frage und Antwort' in aus, aus[-300:])
    kommentare = lambda t: [z for z in t.split('\n') if z.lstrip().startswith('#')]
    pruef('Q&A: Kopfkommentar in data/faq.yaml bleibt', kommentare(lesen(projekt, 'data/faq.yaml')) == kommentare(roh))
    bauen(projekt, ordner)
    with open(faq_pfad, 'w', encoding='utf-8') as f:
        f.write(roh)


def zeitstrahl_pruefen(projekt, ordner):
    """Zeitstrahl-Tabelle im Startseiten-Blatt (scripts/texte_zeitstrahl.py):
    Eintrag aendern, loeschen, neu anlegen."""
    import datetime
    import json
    import yaml
    print('\n=== Zeitstrahl-Tabelle: Startseite ===')
    pfad = 'content/de/_index.md'
    roh = lesen(projekt, pfad)

    def liste():
        k = lesen(projekt, pfad).split('---')[1]
        return yaml.safe_load(k)['weg']['termine']
    alt = liste()
    m = load_workbook(ausgeben(projekt, os.path.join(ordner, 'zeit'))['de'])
    z = {}
    for r in m['_ansicht'].iter_rows(min_row=2, values_only=True):
        if r[0] == 'zeit':
            a, b = json.loads(r[4])
            z[(a, b)] = (m[r[1]], r[2])
    pruef('Zeitstrahl: je Eintrag eine Zeile plus leere Zeilen',
          all((i, 'titel') in z for i in range(len(alt))) and ('n0', 'titel') in z and ('n5', 'titel') in z)

    def setze(a, b, wert):
        ws, c = z[(a, b)]
        ws[c].value = wert
    setze(0, 'wann', 'Geaenderter Zeitpunkt')
    setze(1, 'von', datetime.datetime(2026, 12, 5))        # Excel macht gern ein Datum daraus
    setze(2, 'titel', '!Löschen!')
    setze(3, 'art', 'irgendwas')
    setze('n0', 'titel', 'Neuer Termin')
    setze('n0', 'von', '15.03.2027')
    setze('n0', 'art', 'offiziell')
    setze('n0', 'fuer', 'ohne')
    setze('n1', 'titel', 'Neues Angebot')
    setze('n1', 'von', '2027-03-01')
    setze('n1', 'bis', '2027-03-20')
    setze('n1', 'art', 'angebot')
    setze('n1', 'mittel', 'Uniguide | /ems/uniguide\nDiscord | https://discord.com/invite/x')
    setze('n2', 'titel', 'Ohne Beginn')
    p = os.path.join(ordner, 'zeit-de.xlsx')
    m.save(p)
    vorher = zustand(projekt)
    rc, aus = einlesen(projekt, p)
    neu = liste()
    pruef('Zeitstrahl: nur die Startseite geaendert', unterschiede(vorher, zustand(projekt)) == ['content/de/_index.md'])
    pruef('Zeitstrahl: Anzeigetext geaendert', neu[0]['wann'] == 'Geaenderter Zeitpunkt', neu[0])
    pruef('Zeitstrahl: Excel-Datum wird JJJJ-MM-TT', neu[1]['von'] == '2026-12-05', neu[1])
    pruef('Zeitstrahl: !Löschen! entfernt den Eintrag', len(neu) == len(alt) - 1 + 2 and alt[2]['titel'] not in
          [e['titel'] for e in neu], [e['titel'] for e in neu])
    pruef('Zeitstrahl: ungueltige Art nicht uebernommen und gemeldet',
          [e['art'] for e in neu if e['titel'] == alt[3]['titel']] == [alt[3]['art']] and 'irgendwas' in aus, aus[-300:])
    n1 = [e for e in neu if e['titel'] == 'Neuer Termin']
    pruef('Zeitstrahl: neuer Termin mit Datum aus TT.MM.JJJJ, Anzeigetext automatisch',
          len(n1) == 1 and n1[0]['von'] == '2027-03-15' and n1[0]['fuer'] == 'ohne' and n1[0]['wann'] == '15.03.2027', n1)
    n2 = [e for e in neu if e['titel'] == 'Neues Angebot']
    pruef('Zeitstrahl: neues Angebot mit Ende, Links (intern und extern)',
          len(n2) == 1 and n2[0]['bis'] == '2027-03-20' and n2[0]['mittel'] ==
          [{'titel': 'Uniguide', 'url': 'ems/uniguide/'}, {'titel': 'Discord', 'url': 'https://discord.com/invite/x'}]
          and n2[0]['wann'] == '01.03.2027 – 20.03.2027', n2)
    pruef('Zeitstrahl: neuer Eintrag ohne Beginn gemeldet, nicht angelegt',
          'Ohne Beginn' not in [e['titel'] for e in neu] and 'Titel und Beginn' in aus, aus[-300:])
    pruef('Zeitstrahl: restliche Seite unveraendert',
          lesen(projekt, pfad).split('weg:')[0] == roh.split('weg:')[0]
          and lesen(projekt, pfad).split('material:')[1] == roh.split('material:')[1])
    bauen(projekt, ordner)
    with open(os.path.join(projekt, pfad), 'w', encoding='utf-8') as f:
        f.write(roh)


def verrutscht_pruefen(projekt, ordner):
    """Zellen statt ganzer Zeilen eingefuegt bzw. geloescht - so geschehen bei
    "Muster zuordnen": Der sichtbare Text rutscht, die versteckten Spalten
    nicht. Excel passt dabei die Formel "Änderung" an: Der Verweis auf den
    (verschobenen) Text zeigt auf die neue Zeile, der auf den (nicht
    verschobenen) Originaltext bleibt. Genau so wird es hier nachgestellt -
    openpyxl.move_range(translate=True) wuerde beide Verweise verschieben."""
    print('\n=== Zellen statt Zeilen eingefuegt/geloescht (Zeilen verrutscht) ===')
    datei = 'content/de/ems/uebungsaufgaben/muster-zuordnen.md'

    def blatt_holen(mappe):
        for ws in mappe.worksheets:
            if ist_seitenblatt(ws):
                b = Blatt(ws)
                if b.finde(art='seite', datei=datei):
                    return b
        return None

    def zellen_schieben(b, ab, um):
        """Sichtbare Spalten A-F ab Zeile ab um "um" Zeilen verschieben (+ runter, - hoch)."""
        letzte = b.ws.max_row
        sicht = range(1, b.sp['bemerkung'] + 1)
        spalte_b = get_column_letter(b.sp['text'])
        alt = {(r, c): b.ws.cell(row=r, column=c).value for r in range(ab, letzte + 1) for c in sicht}
        for r in range(min(ab, ab + um), letzte + abs(um) + 1):
            for c in sicht:
                b.ws.cell(row=r, column=c).value = None
        for (r, c), v in alt.items():
            ziel = r + um
            if isinstance(v, str) and v.startswith('=') and c == b.sp['aenderung']:
                v = re.sub(r'\$%s%d\b' % (spalte_b, r), f'${spalte_b}{ziel}', v)
            b.ws.cell(row=ziel, column=c).value = v

    roh = lesen(projekt, datei)
    vorher_liste = [tb.anzeige(t, x) for t, x in koerper(roh)]
    mappen = ausgeben(projekt, os.path.join(ordner, 'verrutscht'))

    # 1) Zwei Zellen einfuegen (nach unten verschieben) und dort schreiben,
    #    weiter unten einen verrutschten Absatz aendern
    m = load_workbook(mappen['de'])
    b = blatt_holen(m)
    if b is None:
        pruef('Blatt "Muster zuordnen" gefunden', False)
        return
    ueber = [r for r in b.zeilen() if b.wert(r, 'art') == 'ueberschrift']
    r0 = ueber[1]
    zweite = b.wert(r0, 'text')
    geaendert_alt = b.wert(ueber[2] + 1, 'text')
    zellen_schieben(b, r0, 2)
    b.setze(r0, 'typ', 'Überschrift')
    b.setze(r0, 'text', 'Neue Zwischenüberschrift')
    b.setze(r0 + 1, 'typ', 'Absatz')
    b.setze(r0 + 1, 'text', 'Neuer Absatz aus verrutschten Zellen.')
    b.setze(ueber[2] + 3, 'text', 'Geändert nach dem Verrutschen.')
    pm = os.path.join(ordner, 'verrutscht-einfuegen.xlsx')
    m.save(pm)
    vorher = zustand(projekt)
    rc, aus = einlesen(projekt, pm)
    ist = [tb.anzeige(t, x) for t, x in koerper(lesen(projekt, datei))]
    i = vorher_liste.index(zweite)
    soll = vorher_liste[:i] + ['Neue Zwischenüberschrift', 'Neuer Absatz aus verrutschten Zellen.'] \
        + [('Geändert nach dem Verrutschen.' if x == geaendert_alt else x) for x in vorher_liste[i:]]
    pruef('Zellen eingefuegt: Seite genau so, wie sie in der Mappe zu sehen ist', ist == soll,
          [x[:40] for x in ist if x not in soll] + ['|'] + [x[:40] for x in soll if x not in ist])
    pruef('Zellen eingefuegt: verrutscht gemeldet, keine andere Datei geaendert',
          'verrutscht' in aus and unterschiede(vorher, zustand(projekt)) == [datei], aus[-400:])
    with open(os.path.join(projekt, datei), 'w', encoding='utf-8') as f:
        f.write(roh)

    # 2) Eine Zelle loeschen (nach oben verschieben): der Absatz fehlt danach
    m = load_workbook(mappen['de'])
    b = blatt_holen(m)
    absaetze = [r for r in b.zeilen() if b.wert(r, 'art') in ('absatz', 'liste')]
    r_weg = absaetze[2]
    weg = b.wert(r_weg, 'text')
    zellen_schieben(b, r_weg + 1, -1)
    pm = os.path.join(ordner, 'verrutscht-loeschen.xlsx')
    m.save(pm)
    rc, aus = einlesen(projekt, pm)
    ist = [tb.anzeige(t, x) for t, x in koerper(lesen(projekt, datei))]
    pruef('Zelle geloescht: genau dieser Absatz fehlt, alles andere bleibt in Reihenfolge',
          ist == [x for x in vorher_liste if x != weg], [x[:40] for x in ist][:12])
    pruef('Zelle geloescht: Entfernen gemeldet', 'entfernt' in aus and 'verrutscht' in aus, aus[-400:])
    with open(os.path.join(projekt, datei), 'w', encoding='utf-8') as f:
        f.write(roh)


def stand_pruefen(projekt, ordner, mappen):
    print('\n=== Stand, Bemerkung, Zustaendig: ueber stand.json in die naechste Mappe ===')
    m = load_workbook(mappen['de'])
    # erstes Seitenblatt mit einem Absatz (die Startseite hat keinen Fliesstext)
    idx = next(i for i in range(2, len(m.worksheets))
               if 'art' in Blatt(m.worksheets[i]).sp
               and any(Blatt(m.worksheets[i]).wert(z, 'art') == 'absatz' for z in Blatt(m.worksheets[i]).zeilen()))
    b = Blatt(m.worksheets[idx])
    r = next(r for r in b.zeilen() if b.wert(r, 'art') == 'absatz')
    nr = b.wert(r, 'nr')
    b.setze(r, 'stand', 'fertig')
    b.setze(r, 'bemerkung', 'Bitte noch gegenlesen.')
    inhalt = m.worksheets[1]
    inhalt.cell(row=5, column=7).value = 'Team Texte'
    p1 = os.path.join(ordner, 'stand1.xlsx')
    m.save(p1)
    js = os.path.join(ordner, 'stand.json')
    r1 = subprocess.run([sys.executable, AUSGEBEN, '--projekt', projekt, '--uebernehmen', p1,
                         '--stand-speichern', js], capture_output=True, text=True)
    neu = ausgeben(projekt, os.path.join(ordner, 'nach-stand'), '--uebernehmen', js)
    m2 = load_workbook(neu['de'])
    b2 = Blatt(m2.worksheets[idx])
    r2 = b2.finde(nr=nr)
    pruef('Stand und Bemerkung kommen ueber stand.json in die naechste Mappe, an dieselbe Zeile',
          r1.returncode == 0 and (b2.wert(r2, 'stand'), b2.wert(r2, 'bemerkung')) == ('fertig', 'Bitte noch gegenlesen.'),
          (r1.stderr[-200:], b2.wert(r2, 'stand'), b2.wert(r2, 'bemerkung')))
    pruef('Zustaendig im Inhalt ebenso', m2.worksheets[1].cell(row=5, column=7).value == 'Team Texte')
    with open(js, encoding='utf-8') as f:
        pruef('stand.json enthaelt die Texte nicht, nur Pruefsummen', b.wert(r, 'text')[:30] not in f.read())
    # Bemerkung in einer neueren Mappe wieder leeren: dann ist sie weg
    b2.setze(r2, 'bemerkung', None)
    p2 = os.path.join(ordner, 'stand2.xlsx')
    m2.save(p2)
    subprocess.run([sys.executable, AUSGEBEN, '--projekt', projekt, '--uebernehmen', js, p2,
                    '--stand-speichern', js], capture_output=True, text=True)
    neu = ausgeben(projekt, os.path.join(ordner, 'nach-stand2'), '--uebernehmen', js)
    b3 = Blatt(load_workbook(neu['de']).worksheets[idx])
    r3 = b3.finde(nr=nr)
    pruef('in neuerer Mappe geleerte Bemerkung ist weg, der Stand bleibt',
          (b3.wert(r3, 'stand'), b3.wert(r3, 'bemerkung')) == ('fertig', None))

    print('\n=== Veroeffentlichte Mappen (--oeffentlich) ===')
    oeff = ausgeben(projekt, os.path.join(ordner, 'oeffentlich'), '--oeffentlich',
                    '--basis-url', 'https://beispiel.example/nc-wiki/')
    for sprache, pfad in oeff.items():
        mo = load_workbook(pfad)
        dateien = [r[0] for r in mo['_seiten'].iter_rows(min_row=2, values_only=True)]
        geschuetzt = [d for d in dateien if re.search(r'^geschuetzt:\s*true|^draft:\s*true',
                                                         lesen(projekt, d) if os.path.exists(os.path.join(projekt, d))
                                                         else lesen(projekt, d.replace(f'content/{sprache}/', 'content/de/', 1)),
                                                         re.M)]
        links = [c.hyperlink.target for ws in mo.worksheets for zeile in ws.iter_rows() for c in zeile
                 if c.hyperlink and c.hyperlink.target and c.hyperlink.target.startswith('http')]
        anleitung = ' '.join(str(c.value) for zeile in mo.worksheets[0].iter_rows() for c in zeile if c.value)
        pruef(f'{sprache}: keine geschuetzten Seiten und keine Entwuerfe ({len(dateien)} Seiten)',
              not geschuetzt and dateien, geschuetzt[:3])
        pruef(f'{sprache}: Links auf die Website mit der angegebenen Adresse, nie localhost',
              links and all(l.startswith('https://beispiel.example/nc-wiki/') for l in links), links[:2])
        pruef(f'{sprache}: Anleitung nennt die Download-Adresse der Mappe',
              f'https://github.com/Kroeppster/nc-wiki/releases/download/textmappen/ncwiki-texte-{sprache}.xlsx' in anleitung)


def editor_kopf_pruefen(projekt, ordner):
    """Eine Seite, die der Web-Editor gespeichert hat: Der Seitenkopf ist neu
    geschrieben, ohne Anfuehrungszeichen, lange Texte auf mehrere Zeilen
    umbrochen. Die Mappe muss den ganzen Text zeigen, und Aendern und
    Loeschen muessen das ganze Feld treffen - nicht nur die erste Zeile."""
    import yaml
    print('\n=== Seite, die der Web-Editor gespeichert hat (umbrochener Seitenkopf) ===')
    rel = 'content/de/impressum.md'
    roh = lesen(projekt, rel)
    kopf, koerper, _ = tb.kopf_trennen(roh)
    daten = yaml.safe_load(kopf.strip().strip('-'))
    lang = 'Ein langer Beschreibungstext, der ueber mehrere Zeilen umbrochen wird, so wie ihn der Web-Editor schreibt.'
    daten['description'] = lang
    neu_kopf = '---\n' + yaml.safe_dump(daten, allow_unicode=True, sort_keys=False, width=50) + '---\n'
    with open(os.path.join(projekt, rel), 'w', encoding='utf-8') as f:
        f.write(neu_kopf + koerper)
    pruef('Testseite hat einen umbrochenen Seitenkopf', re.search(r'^description: .*\n  \S', neu_kopf, re.M),
          neu_kopf[:200])
    mappen = ausgeben(projekt, os.path.join(ordner, 'editor-kopf'), '--sprachen', 'de')
    m = load_workbook(mappen['de'])
    b = next(Blatt(ws) for ws in m.worksheets if ist_seitenblatt(ws) and Blatt(ws).finde(datei=rel))
    r_seite = b.finde(datei=rel)
    r = next(r for r in b.zeilen() if r > r_seite and b.wert(r, 'art') == 'beschreibung')
    pruef('Mappe zeigt die ganze umbrochene Beschreibung', b.wert(r, 'text') == lang, b.wert(r, 'text'))
    b.setze(r, 'text', 'Kurz und neu.')
    p = os.path.join(ordner, 'editor-kopf.xlsx')
    m.save(p)
    rc, aus = einlesen(projekt, p)
    nachher = lesen(projekt, rel)
    k2 = tb.kopf_trennen(nachher)[0]
    try:
        d2 = yaml.safe_load(k2.strip().strip('-'))
    except Exception as e:
        d2 = {'fehler': str(e)}
    erwartet = dict(daten, description='Kurz und neu.')
    pruef('geaenderte Beschreibung ersetzt das ganze Feld, Seitenkopf bleibt gueltig, alles andere gleich',
          rc == 0 and d2 == erwartet and tb.kopf_trennen(nachher)[1] == koerper, (d2, aus[-200:]))
    with open(os.path.join(projekt, rel), 'w', encoding='utf-8') as f:
        f.write(roh)


def bauen(projekt, ordner):
    print('\n=== Website aus der bearbeiteten Kopie bauen ===')
    hugo = os.environ.get('HUGO') or shutil.which('hugo') or os.path.expanduser('~/bin/hugo')
    if not os.path.exists(hugo) and not shutil.which(hugo):
        print('  (hugo nicht gefunden - Bau uebersprungen)')
        return
    r = subprocess.run([hugo, '--source', projekt, '--destination', os.path.join(ordner, 'public'),
                        '--quiet'], capture_output=True, text=True)
    pruef('hugo baut die Kopie mit allen Aenderungen fehlerfrei', r.returncode == 0,
          (r.stderr or r.stdout)[-400:])


def main():
    ap = argparse.ArgumentParser(description='Textliste pruefen (in einer Kopie des Projekts).')
    ap.add_argument('--behalten', action='store_true', help='Arbeitsordner nicht loeschen')
    a = ap.parse_args()
    ordner = tempfile.mkdtemp(prefix='ncwiki-texte-')
    try:
        projekt = kopie_anlegen(ordner)
        mappen = ausgeben(projekt, os.path.join(ordner, 'mappen'))
        mappen_pruefen(projekt, mappen)
        print('\n=== Frische Mappen unveraendert einlesen ===')
        vorher = zustand(projekt)
        rc, aus = einlesen(projekt, *mappen.values())
        pruef('drei unberuehrte Mappen: keine einzige Datei geaendert',
              rc == 0 and unterschiede(vorher, zustand(projekt)) == [], aus[-300:])
        stand_pruefen(projekt, ordner, mappen)
        de = deutsch_pruefen(projekt, mappen, ordner)
        fr = franzoesisch_pruefen(projekt, mappen, ordner)
        bauen(projekt, ordner)
        if de and fr:
            fehlerfaelle_pruefen(projekt, ordner, de, fr)
        editor_kopf_pruefen(projekt, ordner)
        verrutscht_pruefen(projekt, ordner)
        ansicht_pruefen(projekt, ordner)
        team_pruefen(projekt, ordner)
        uniguide_pruefen(projekt, ordner)
        faq_pruefen(projekt, ordner)
        zeitstrahl_pruefen(projekt, ordner)
    finally:
        if a.behalten:
            print(f'\nArbeitsordner: {ordner}')
        else:
            shutil.rmtree(ordner, ignore_errors=True)
    print(f'\n==== {ok} bestanden, {fehlt} nicht ====')
    sys.exit(1 if fehlt else 0)


if __name__ == '__main__':
    main()
