#!/usr/bin/env python3
"""
================================================================================
UMZUG AUF www.nc-wiki.ch PRÜFEN
================================================================================
    python3 scripts/umzug-pruefen.py

Sieht von aussen nach, ob für den Umzug alles bereit ist und ob er geklappt hat
(Anleitung: docs/DOMAIN-UMZUG.md). Läuft auf GitHub: Tab "Actions" -> "Umzug
prüfen" -> "Run workflow"; das Ergebnis steht in der Zusammenfassung des Laufs
("Summary"). Das Skript liest nur und ändert nichts, weder bei GitHub noch im DNS.

DREI LAGEN - welche gilt, merkt das Skript selbst:
  vorher      Die Domain zeigt noch auf die alte Website. Was fehlt noch aus
              Teil 1, und worauf ist am Umzugstag zu achten?
  bereit      Wie vorher, aber GitHub liefert die neue Website schon unter der
              neuen Adresse aus (Teil 2, Schritte 1 und 2). Jetzt das DNS umstellen.
  umgezogen   Die Domain zeigt auf GitHub. Stimmen Zertifikat, Seiten, alte
              Adressen und die Mail-Einträge?

VIER ERGEBNISSE je Punkt:
  FEHLER   Nach dem Umzug funktioniert etwas nicht. Nur das macht den Lauf rot.
  TUN      Schritt aus der Anleitung, der noch offen ist.
  HINWEIS  Gut zu wissen, meist nichts zu tun.
  OK       In Ordnung.

WARUM ÜBER GITHUB: Die Mail-Einträge und Wartezeiten einer Domain sind
öffentlich, aber von Hand umständlich abzufragen ("dig"). So muss sie niemand
aus Plesk abtippen, und Anwesende am Umzugstag sehen mit einem Klick, ob alles
läuft. Nicht prüfbar von hier: der Servername in Gmail, die Formulare
(Formhook) und ob eine Mail wirklich ankommt - das bleibt Handarbeit.
================================================================================
"""
import concurrent.futures
import http.client
import ipaddress
import os
import re
import socket
import ssl
import subprocess
import sys
from pathlib import Path
from urllib.parse import urljoin, urlsplit

DOMAIN = 'nc-wiki.ch'
WWW = f'www.{DOMAIN}'
NEUE_ADRESSE = f'https://{WWW}/'
BISHER = 'https://kroeppster.github.io/nc-wiki/'
NEBENDOMAIN = 'ncwiki.ch'                 # ohne Bindestrich, gehört auch dem Verein
ALTER_SERVER = '94.231.94.146'            # Servertown: alte Website und Postfächer
GITHUB_NAME = 'kroeppster.github.io'
GITHUB_A = {f'185.199.{n}.153' for n in (108, 109, 110, 111)}
GITHUB_AAAA = {f'2606:50c0:800{n}::153' for n in range(4)}
BESTAETIGUNG = f'_github-pages-challenge-Kroeppster.{DOMAIN}'
OEFFENTLICH = {'1.1.1.1': 'Cloudflare', '8.8.8.8': 'Google', '9.9.9.9': 'Quad9'}
ZEIT = 12                                 # Sekunden je Abruf
ALTE_ADRESSEN = Path(__file__).resolve().parent.parent / 'data' / 'alte-adressen.yaml'

ERGEBNISSE = []


def melde(art, titel, text=''):
    ERGEBNISSE.append((art, titel, text))


# ------------------------------------------------------------------------------
# Nachsehen: DNS und Webseiten
# ------------------------------------------------------------------------------
def dns(name, typ, server=None):
    """Alle Antworten als (Art, Wartezeit in Sekunden, Wert), Zwischenschritte (CNAME) inbegriffen."""
    befehl = ['dig', '+noall', '+answer', '+time=3', '+tries=2', name, typ] + ([f'@{server}'] if server else [])
    try:
        ausgabe = subprocess.run(befehl, capture_output=True, text=True, timeout=20).stdout
    except (OSError, subprocess.TimeoutExpired):
        return []
    antworten = []
    for zeile in ausgabe.splitlines():
        teile = zeile.split(None, 4)
        if zeile.startswith(';') or len(teile) < 5 or not teile[1].isdigit():
            continue
        art, wert = teile[3], teile[4].strip()
        if art == 'TXT':      # lange Einträge kommen in mehreren Stücken in Anführungszeichen
            wert = ''.join(re.findall(r'"((?:[^"\\]|\\.)*)"', wert))
        else:
            wert = wert.rstrip('.').lower() if art != 'CAA' else wert
        antworten.append((art, int(teile[1]), wert))
    return antworten


def werte(name, typ, server=None):
    return [wert for art, _, wert in dns(name, typ, server) if art == typ]


def verweis_auf_website(name):
    """Ist der Name nur ein Verweis (CNAME) auf nc-wiki.ch? Dann zieht er mit der Website um."""
    return any(art == 'CNAME' and wert in (DOMAIN, WWW) for art, _, wert in dns(name, 'A'))


class Seite:
    """Antwort auf einen Abruf; bei einem Problem steht es in .problem."""
    def __init__(self, status=0, kopf=None, inhalt=b'', problem=''):
        self.status, self.kopf, self.inhalt, self.problem = status, kopf or {}, inhalt, problem

    @property
    def text(self):
        return self.inhalt.decode('utf-8', 'replace')

    @property
    def ziel(self):
        return self.kopf.get('location', '')

    def __str__(self):
        return self.problem or f'Antwort {self.status}' + (f' → {self.ziel}' if self.ziel else '')


def hole(url, server=None):
    """Eine Adresse abrufen, ohne Weiterleitungen zu folgen. server: fragt direkt diese IP (nur http)."""
    teile = urlsplit(url)
    pfad = (teile.path or '/') + (f'?{teile.query}' if teile.query else '')
    try:
        if teile.scheme == 'https':
            verbindung = http.client.HTTPSConnection(teile.hostname, timeout=ZEIT, context=ssl.create_default_context())
        else:
            verbindung = http.client.HTTPConnection(server or teile.hostname, timeout=ZEIT)
        verbindung.request('GET', pfad, headers={'Host': teile.hostname, 'User-Agent': 'NCWiki-Umzug-pruefen'})
        antwort = verbindung.getresponse()
        seite = Seite(antwort.status, {k.lower(): v for k, v in antwort.getheaders()}, antwort.read())
        verbindung.close()
        return seite
    except ssl.SSLCertVerificationError:
        return Seite(problem='kein gültiges Zertifikat')
    except (OSError, http.client.HTTPException) as fehler:
        return Seite(problem=f'nicht erreichbar ({type(fehler).__name__})')


def folge(url, schritte=6):
    """Weiterleitungen folgen; gibt die letzte Adresse und ihre Antwort zurück."""
    seite = hole(url)
    while seite.ziel and 300 <= seite.status < 400 and schritte:
        url, schritte = urljoin(url, seite.ziel), schritte - 1
        seite = hole(url)
    return url, seite


def canonical(seite):
    m = re.search(r'<link rel="?canonical"? href="?([^">\s]+)', seite.text)
    return m[1] if m else ''


def dauer(sekunden):
    if sekunden >= 5400:
        return f'{sekunden / 3600:g} Stunden'
    return f'{max(1, round(sekunden / 60))} Minuten'


# ------------------------------------------------------------------------------
# E-Mail: hängt sie an der Adresse der Website?
# ------------------------------------------------------------------------------
def spf_netze(eintrag, tiefe=0):
    """Welche Absender-Adressen erlaubt der SPF-Eintrag, wenn die Website bei GitHub liegt? («a» meint die Website.)
    Ein falscher MX zählt so, als wäre er schon korrigiert - er wird getrennt gemeldet."""
    def adressen(name):
        return set(GITHUB_A) if name in (DOMAIN, WWW) else set(werte(name, 'A') + werte(name, 'AAAA'))
    netze = set()
    for teil in eintrag.split()[1:]:
        art, _, wert = teil.lstrip('+?~-').partition(':')
        name = (wert or DOMAIN).split('/')[0].lower()
        if teil[0] in '-~':
            continue
        if art in ('ip4', 'ip6'):
            netze.add(wert)
        elif art.split('/')[0] == 'a':
            netze |= adressen(name)
        elif art.split('/')[0] == 'mx':
            ziele = [mx.split()[-1] for mx in werte(name, 'MX')]
            if name == DOMAIN and (not ziele or set(ziele) & {DOMAIN, WWW}):
                netze.add(ALTER_SERVER)
            for ziel in set(ziele) - {DOMAIN, WWW}:
                netze |= adressen(ziel)
        elif (art == 'include' or teil.startswith('redirect=')) and tiefe < 4:
            for txt in werte(wert or teil.partition('=')[2], 'TXT'):
                if txt.lower().startswith('v=spf1'):
                    netze |= spf_netze(txt, tiefe + 1)
    return netze


def mail_pruefen(umgezogen):
    schlimm = 'FEHLER' if umgezogen else 'TUN'
    mailserver = set()
    mx_namen = [w.split()[-1] for w in werte(DOMAIN, 'MX')]
    if not mx_namen:
        melde(schlimm, 'Mail: kein MX-Eintrag', f'Ohne ihn gehen Mails an die Adresse der Website, also nach dem Umzug '
              f'ins Leere. In Plesk anlegen: `mail.{DOMAIN}` Typ A → `{ALTER_SERVER}`, dann MX → `mail.{DOMAIN}`.')
    for name in mx_namen:
        adressen = set(werte(name, 'A'))
        if name in (DOMAIN, WWW):
            melde(schlimm, 'Mail: MX zeigt auf die Website selbst', f'Teil 1, Schritt 2: `mail.{DOMAIN}` Typ A → '
                  f'`{ALTER_SERVER}` anlegen und den MX auf `mail.{DOMAIN}` ändern.')
        elif verweis_auf_website(name):
            melde(schlimm, f'Mail: `{name}` ist nur ein Verweis auf die Website', f'Er würde mit umziehen. In Plesk den '
                  f'CNAME löschen und als Typ A → `{ALTER_SERVER}` neu anlegen.')
        elif not adressen or adressen & GITHUB_A:
            melde(schlimm, f'Mail: `{name}` führt nicht zum Mailserver', f'Adresse: {", ".join(sorted(adressen)) or "keine"}.')
        else:
            mailserver |= adressen
            melde('OK', 'Mails an @nc-wiki.ch', f'gehen an `{name}` ({", ".join(sorted(adressen))}), unabhängig von der Website.')

    spf = [t for t in werte(DOMAIN, 'TXT') if t.lower().startswith('v=spf1')]
    if not spf:
        melde('HINWEIS', 'Mail: kein SPF-Eintrag gefunden', 'Mails von @nc-wiki.ch landen so eher im Spam.')
    else:
        netze = []
        for netz in spf_netze(spf[0]):
            try:
                netze.append(ipaddress.ip_network(netz, strict=False))
            except ValueError:
                pass
        gesucht = mailserver or {ALTER_SERVER}
        fehlt = [a for a in sorted(gesucht) if not any(ipaddress.ip_address(a) in n for n in netze)]
        if fehlt:
            melde(schlimm, 'Mail: SPF-Eintrag erlaubt den Mailserver nach dem Umzug nicht', f'Teil 1, Schritt 2: '
                  f'`ip4:{fehlt[0]}` vor dem letzten Teil ergänzen. Jetzt steht dort: `{spf[0]}`')
        else:
            melde('OK', 'SPF-Eintrag', f'erlaubt den Mailserver auch ohne die alte Website: `{spf[0]}`')

    for art, namen in (('mail', ('mail', 'smtp', 'imap', 'pop', 'pop3')), ('übrige', ('webmail', 'autodiscover', 'autoconfig', 'ftp'))):
        mit = [f'{n}.{DOMAIN}' for n in namen if verweis_auf_website(f'{n}.{DOMAIN}')]
        mit = [n for n in mit if n not in mx_namen]
        if mit and art == 'mail':
            melde(schlimm, 'Mailprogramme: ' + ', '.join(f'`{n}`' for n in mit), 'sind nur Verweise auf die Website und würden '
                  f'mit umziehen. Falls ein Mailprogramm oder Gmail sie als Server nutzt: als Typ A → `{ALTER_SERVER}` neu anlegen.')
        elif mit:
            melde('HINWEIS', 'Verweise auf die Website: ' + ', '.join(f'`{n}`' for n in mit), 'ziehen mit um. Wer sie braucht: '
                  f'als Typ A → `{ALTER_SERVER}` neu anlegen.')


# ------------------------------------------------------------------------------
# Vor dem Umzug
# ------------------------------------------------------------------------------
def vorher_pruefen():
    """Gibt True zurück, wenn GitHub die neue Website schon unter der neuen Adresse ausliefert."""
    direkt = next((n for n in werte(DOMAIN, 'NS') if werte(DOMAIN, 'SOA', n)), None)     # der Nameserver selbst: volle Wartezeit
    zeiten = [ttl for name in (DOMAIN, WWW) for _, ttl, _ in dns(name, 'A', direkt)]
    if zeiten and max(zeiten) <= 600:
        melde('OK', 'Wartezeit im DNS', f'steht auf {dauer(max(zeiten))}.')
    elif zeiten:
        melde('TUN', 'Wartezeit im DNS verkürzen', f'Teil 1, Schritt 1: Sie steht auf {dauer(max(zeiten))}. Auf 5 Minuten '
              'stellen, mindestens einen Tag vor dem Umzug.')

    if werte(BESTAETIGUNG, 'TXT'):
        melde('OK', 'Domain bei GitHub bestätigen', 'Der Eintrag ist da. Bei GitHub muss «Verified» stehen.')
    else:
        melde('TUN', 'Domain bei GitHub bestätigen', f'Teil 1, Schritt 3: Der Eintrag `{BESTAETIGUNG}` fehlt noch.')

    ausgabestellen = [w for w in werte(DOMAIN, 'CAA') if ' issue ' in f' {w} ']
    if ausgabestellen and not any('letsencrypt.org' in w for w in ausgabestellen):
        melde('TUN', 'Zertifikat erlauben', 'Ein CAA-Eintrag verbietet GitHub, ein Zertifikat auszustellen. In Plesk '
              f'ergänzen: Typ CAA, `0 issue "letsencrypt.org"`. Jetzt: {"; ".join(ausgabestellen)}')
    else:
        melde('OK', 'Zertifikat', 'GitHub darf für die Domain eines ausstellen.')

    www = dns(WWW, 'A')
    art = 'CNAME → ' + www[0][2] if www and www[0][0] == 'CNAME' else 'A → ' + ', '.join(w for a, _, w in www if a == 'A')
    ipv6 = werte(DOMAIN, 'AAAA')
    melde('HINWEIS', 'Am Umzugstag zu ersetzen', f'`{DOMAIN}` A → {", ".join(werte(DOMAIN, "A"))} und `{WWW}` {art}. '
          + (f'Dazu die AAAA-Einträge löschen: {", ".join(ipv6)}.' if ipv6 else 'AAAA-Einträge gibt es keine, dort ist nichts zu löschen.'))

    seite = hole(f'http://{WWW}/', server=min(GITHUB_A))
    if seite.status == 200 and canonical(seite) == NEUE_ADRESSE:
        melde('TUN', 'Jetzt das DNS umstellen', 'GitHub liefert die neue Website schon unter der neuen Adresse aus. Weiter mit '
              'Teil 2, Schritt 3.')
        return True
    if seite.status == 200:
        melde('TUN', 'Neu veröffentlichen', 'Teil 2, Schritt 2: Die Domain ist bei GitHub eingetragen, die Website aber noch mit '
              'der alten Adresse gebaut.')
        return True
    bisher = hole(BISHER)
    melde('OK' if bisher.status == 200 else 'FEHLER', 'Neue Website', f'ist unter {BISHER} erreichbar.' if bisher.status == 200 else f'{BISHER}: {bisher}')
    return False


# ------------------------------------------------------------------------------
# Nach dem Umzug
# ------------------------------------------------------------------------------
def alte_adressen():
    """(alte Adresse, Sprache) aus data/alte-adressen.yaml; die Regeln unter «muster» gehören zur Fehlerseite."""
    sprache, liste = None, []
    for zeile in ALTE_ADRESSEN.read_text(encoding='utf-8').splitlines():
        if m := re.match(r'(\w+):\s*$', zeile):
            sprache = m[1]
        elif (m := re.match(r'  ([^\s#:]+):\s+/', zeile)) and sprache in ('de', 'fr', 'it'):
            vorne = '' if sprache == 'de' or m[1].startswith('/') else f'{sprache}/'
            liste.append(vorne + m[1].strip('/') + '/')
    return liste


def umgezogen_pruefen():
    # DNS
    eintraege = set(werte(DOMAIN, 'A'))
    if ueberzaehlig := eintraege - GITHUB_A:
        melde('FEHLER', 'DNS: alter A-Eintrag noch da', f'`{DOMAIN}` → {", ".join(sorted(ueberzaehlig))} in Plesk löschen.')
    if fehlend := GITHUB_A - eintraege:
        melde('TUN', 'DNS: A-Einträge ergänzen', f'`{DOMAIN}` → {", ".join(sorted(fehlend))}')
    if fremd := set(werte(DOMAIN, 'AAAA')) - GITHUB_AAAA:
        melde('FEHLER', 'DNS: AAAA-Eintrag löschen', f'`{DOMAIN}` → {", ".join(sorted(fremd))}. Manche Besucher*innen landen sonst '
              'auf der alten Website.')
    www = [w for a, _, w in dns(WWW, 'A') if a == 'CNAME']
    if www[:1] == [GITHUB_NAME]:
        melde('OK', 'DNS', f'`{WWW}` zeigt auf GitHub' + (f', `{DOMAIN}` auch.' if eintraege == GITHUB_A else '.'))
    else:
        melde('FEHLER', f'DNS: `{WWW}`', f'muss Typ CNAME → `{GITHUB_NAME}` sein, ist aber {www[0] if www else "kein CNAME"}.')
    hinten = [n for s, n in OEFFENTLICH.items() if not set(werte(DOMAIN, 'A', s)) & GITHUB_A]
    melde('HINWEIS' if hinten else 'OK', 'Verbreitung', f'Noch nicht angekommen bei {", ".join(hinten)}. Das braucht etwas Zeit.' if hinten
          else 'Die Umstellung ist bei Cloudflare, Google und Quad9 angekommen.')

    # Zertifikat und Weiterleitungen
    start = hole(NEUE_ADRESSE)
    ohne = start.problem == 'kein gültiges Zertifikat'
    basis = f'http://{WWW}/' if ohne else NEUE_ADRESSE
    if ohne:
        melde('TUN', 'Zertifikat fehlt noch', 'Teil 2, Schritt 4: In den ersten Stunden normal (höchstens 24). Tut sich nach einer Stunde '
              'nichts: Domain bei GitHub entfernen, speichern, wieder eintragen.')
        start = hole(basis)
    elif start.problem:
        melde('FEHLER', 'Website nicht erreichbar', f'{NEUE_ADRESSE}: {start}')
        return
    else:
        melde('OK', 'Zertifikat', f'{NEUE_ADRESSE} ist verschlüsselt erreichbar.')
        unverschluesselt = hole(f'http://{WWW}/')
        if unverschluesselt.ziel.startswith('https://'):
            melde('OK', 'https', 'wird immer verwendet.')
        else:
            melde('TUN', 'https erzwingen', 'Teil 2, Schritt 4: bei GitHub unter Settings → Pages «Enforce HTTPS» ankreuzen.')
        ziel, seite = folge(f'https://{DOMAIN}/')
        melde('OK' if ziel == NEUE_ADRESSE and seite.status == 200 else 'FEHLER', f'https://{DOMAIN}', f'führt auf {ziel} ({seite}).')
    ziel, seite = folge(BISHER)
    melde('OK' if urlsplit(ziel).hostname == WWW else 'FEHLER', 'Bisherige Adresse', f'{BISHER} führt auf {ziel}.')

    # Seiten und Dateien
    maengel = []
    for sprache, pfad in (('de', ''), ('fr', 'fr/'), ('it', 'it/')):
        seite = hole(basis + pfad)
        if seite.status != 200:
            maengel.append(f'`/{pfad}`: {seite}')
        elif 'Hugo' not in seite.text:
            maengel.append(f'`/{pfad}`: zeigt noch die alte Website')
        elif canonical(seite) != NEUE_ADRESSE + pfad:
            maengel.append(f'`/{pfad}`: noch mit der alten Adresse gebaut ({canonical(seite) or "ohne Angabe"}) – Teil 2, Schritt 2')
        elif GITHUB_NAME in seite.text:
            maengel.append(f'`/{pfad}`: enthält noch die Adresse {GITHUB_NAME}')
        elif not re.search(rf'<html[^>]* lang="?{sprache}', seite.text):
            maengel.append(f'`/{pfad}`: falsche Sprache')
    uebung = hole(basis + 'ems/uebungsaufgaben/muster-zuordnen/')
    dateien = {'sitemap.xml': NEUE_ADRESSE, 'robots.txt': NEUE_ADRESSE + 'sitemap.xml', 'llms.txt': 'NCWiki', 'pagefind/pagefind.js': ''}
    for muster, seite in ((r'<link rel="?stylesheet"? href="?([^">\s]+)', start), (r'href="?([^">\s]+\.pdf)', uebung)):
        if m := re.search(muster, seite.text):
            dateien[urlsplit(urljoin(basis, m[1])).path.lstrip('/')] = ''
        else:
            maengel.append('Gestaltung (CSS) nicht gefunden' if seite is start else 'kein PDF auf der Seite «Muster zuordnen» gefunden')
    for pfad, enthaelt in dateien.items():
        seite = hole(basis + pfad)
        if seite.status != 200 or not seite.inhalt or enthaelt not in seite.text:
            maengel.append(f'`/{pfad}`: {seite}' + ('' if seite.status != 200 else ', Inhalt nicht wie erwartet'))
    fehlerseite = hole(basis + 'diese-seite-gibt-es-nicht/')
    if fehlerseite.status != 404 or 'NCWiki' not in fehlerseite.text:
        maengel.append(f'Fehlerseite: {fehlerseite}')
    melde('FEHLER' if maengel else 'OK', 'Seiten', '; '.join(maengel) if maengel else 'Startseiten in drei Sprachen, Gestaltung, Suche, ein PDF, '
          'Sitemap und Fehlerseite in Ordnung.')

    # Adressen der alten WordPress-Website
    alte = alte_adressen()
    with concurrent.futures.ThreadPoolExecutor(8) as gleichzeitig:
        antworten = list(gleichzeitig.map(lambda pfad: hole(basis + pfad), alte))
        ziele = {}
        tot = []
        for pfad, seite in zip(alte, antworten):
            m = re.search(r'http-equiv="?refresh"? content="0; url=([^"]+)"', seite.text) if seite.status == 200 else None
            if m:
                ziele.setdefault(urljoin(basis, m[1]), pfad)
            else:
                tot.append(f'`/{pfad}` ({seite})')
        for (ziel, pfad), seite in zip(ziele.items(), gleichzeitig.map(hole, ziele)):
            if seite.status != 200:
                tot.append(f'`/{pfad}` → {ziel} ({seite})')
    melde('FEHLER' if tot else 'OK', 'Alte Adressen', f'{len(tot)} von {len(alte)} führen ins Leere: ' + '; '.join(tot[:12]) if tot
          else f'Alle {len(alte)} leiten auf die richtige neue Seite weiter.')

    for name in (NEBENDOMAIN, f'www.{NEBENDOMAIN}'):
        ziel, seite = folge(f'http://{name}/')
        if urlsplit(ziel).hostname == WWW:
            melde('OK', name, f'führt auf {ziel}.')
            continue
        wohin = ', '.join(f'{art} {wert}' for typ in ('A', 'AAAA') for art, _, wert in dns(name, typ)) or 'kein Eintrag'
        melde('TUN', name, f'Teil 3: als Weiterleitung (301) auf {NEUE_ADRESSE.rstrip("/")} einrichten. Jetzt: {ziel} ({seite}); '
              f'DNS: {wohin}; Nameserver: {", ".join(werte(NEBENDOMAIN, "NS")) or "keine"}; verschlüsselt: {hole(f"https://{name}/")}; '
              f'alter Server: {hole(f"http://{name}/", server=ALTER_SERVER)}')


# ------------------------------------------------------------------------------
# Bericht
# ------------------------------------------------------------------------------
UEBERSCHRIFT = {'FEHLER': 'Funktioniert nicht', 'TUN': 'Noch zu tun', 'HINWEIS': 'Hinweise', 'OK': 'In Ordnung'}


def bericht(lage):
    gruppen = [(art, [(t, x) for a, t, x in ERGEBNISSE if a == art]) for art in UEBERSCHRIFT]
    titel = {'vorher': 'vor dem Umzug', 'bereit': 'mitten im Umzug', 'umgezogen': 'nach dem Umzug'}[lage]
    zeilen = [f'# {WWW}: {titel}', '']
    for art, punkte in gruppen:
        if punkte:
            zeilen += [f'## {UEBERSCHRIFT[art]} ({len(punkte)})', ''] + [f'- **{t}** – {x}' for t, x in punkte] + ['']
    text = '\n'.join(zeilen)
    print(text)
    if ziel := os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(ziel, 'a', encoding='utf-8') as datei:
            datei.write(text + '\n\nAnleitung: `docs/DOMAIN-UMZUG.md`\n')
        # Dasselbe als Anmerkung am Lauf, damit es auch ohne Anmeldung bei GitHub lesbar ist
        art = 'error' if any(a == 'FEHLER' for a, _, _ in ERGEBNISSE) else 'notice'
        einzeilig = '\n'.join(zeilen[2:]).replace('%', '%25').replace('\r', '').replace('\n', '%0A')
        print(f'::{art} title={WWW} – {titel}::{einzeilig}')


def main():
    adressen = set(werte(DOMAIN, 'A'))
    if not adressen:
        sys.exit(f'Keine Antwort auf die DNS-Abfrage für {DOMAIN}. Ist «dig» installiert?')
    umgezogen = bool(adressen & GITHUB_A) or any(w == GITHUB_NAME for a, _, w in dns(WWW, 'A') if a == 'CNAME')
    if umgezogen:
        umgezogen_pruefen()
        lage = 'umgezogen'
    else:
        lage = 'bereit' if vorher_pruefen() else 'vorher'
    mail_pruefen(umgezogen)
    bericht(lage)
    return 1 if umgezogen and any(art == 'FEHLER' for art, _, _ in ERGEBNISSE) else 0


if __name__ == '__main__':
    socket.setdefaulttimeout(ZEIT)
    sys.exit(main())
