# Website pflegen – ausführliche Anleitung

**Deutsch** · [Français](WARTUNG-DETAILLIERT.fr.md) · [Italiano](WARTUNG-DETAILLIERT.it.md)

Die Alltagsaufgaben (Texte, News, PDFs, Bilder, Löschen) stehen in der
**[Kurzanleitung](WARTUNG.md)**. Hier steht alles andere – vom Menü über Startseite,
Team und Design bis zur Technik dahinter. Die meisten Abschnitte gehen im Browser auf
github.com; wo es einen eigenen Rechner oder Programmierkenntnisse braucht, steht das
dabei.

## Inhalt

1. [Aufbau des Projekts](#1-aufbau-des-projekts)
2. [Seiten, Menü und Navigation](#2-seiten-menü-und-navigation)
3. [Textmappen (Excel) im Detail](#3-textmappen-excel-im-detail)
4. [Web-Editor (Pages CMS) im Detail](#4-web-editor-pages-cms-im-detail)
5. [Links, Bausteine und zeitgesteuerte Inhalte](#5-links-bausteine-und-zeitgesteuerte-inhalte)
6. [Startseite](#6-startseite)
7. [Team und neue Saison](#7-team-und-neue-saison)
8. [Unterstützen, Spenden, Sponsoren](#8-unterstützen-spenden-sponsoren)
9. [FAQ, Uniguide, Untertests, Download-Namen](#9-faq-uniguide-untertests-download-namen)
10. [Simulationsmodus](#10-simulationsmodus)
11. [Lern-Generatoren und Alpha-Seite](#11-lern-generatoren-und-alpha-seite)
12. [Mitgliederbereich](#12-mitgliederbereich)
13. [Formulare](#13-formulare)
14. [Einstellungen in hugo.toml](#14-einstellungen-in-hugotoml)
15. [Feste Texte (i18n)](#15-feste-texte-i18n)
16. [Design: Farben, Schrift, Logo, Abschnittsliste](#16-design-farben-schrift-logo-abschnittsliste)
17. [Einen ganzen Bereich löschen](#17-einen-ganzen-bereich-löschen)
18. [Automatisierungen (GitHub Actions)](#18-automatisierungen-github-actions)
19. [Die Website prüfen](#19-die-website-prüfen)
20. [Drittdienste und Zugänge](#20-drittdienste-und-zugänge)
21. [Wo hört „nur ausfüllen“ auf?](#21-wo-hört-nur-ausfüllen-auf)

---

## Was kann ich ohne Vorkenntnisse?

Fast alles hier geht im Browser auf github.com, so wie in der
[Kurzanleitung, Abschnitt 11](WARTUNG.md#11-eine-datei-direkt-auf-github-ändern)
beschrieben: Datei öffnen, Stift, ändern, speichern. Die Tabelle zeigt, wo das genügt.

| Abschnitt | Ohne Vorkenntnisse im Browser | Dafür braucht es jemanden mit Technik-Kenntnissen |
| --- | --- | --- |
| 2 Seiten und Menü | Seite anlegen, ins Menü nehmen, umbenennen | – |
| 3 Textmappen | Mappe holen, ausfüllen, hochladen, Vorschlag übernehmen | Mappen am eigenen Rechner erzeugen, die Skripte ändern |
| 4 Web-Editor | Texte ändern, News anlegen | einrichten, `.pages.yml` ändern |
| 5 Links und Bausteine | Links setzen, Bausteine verschieben | neue Bausteine bauen |
| 6 Startseite, 7 Team, 8 Unterstützen | alles (am einfachsten über die Textmappe) | neue Abschnitte auf der Startseite |
| 9 FAQ, Uniguide, Untertests | alles (FAQ und Uniguide über die Textmappe) | – |
| 10 Simulationsmodus | Zeiten und Texte | Ansagen neu aufnehmen und schneiden, das Verhalten ändern |
| 11 Generatoren, Alpha-Seite | Wortliste des Fakten-Generators (Excel) | alles andere: Auswertungs-Tools, Lösungen einlesen, Kamera-Labor |
| 12 Mitgliederbereich | geschützte Seite anlegen; Passwort wechseln (braucht Verwalter-Rechte auf GitHub) | – |
| 13 Formulare | einen eingesandten Erfahrungsbericht anlegen | neue Formulare, neue Felder, anderer Empfänger |
| 14 Einstellungen, 15 feste Texte | einen Wert oder Text ändern (in allen drei Sprachen) | neue Einstellungen oder Schlüssel einführen |
| 16 Design | eine Farbe ändern (hell **und** dunkel) | Schrift, Logo, Layout |
| 17 Bereich löschen | ja, mit Vorsicht (alle drei Sprachen) | – |
| 18 Automatisierungen, 19 Prüfen | einen Lauf ansehen oder von Hand starten | Abläufe ändern, Prüfungen am eigenen Rechner |

Unsicher? Unter *Issues → New issue* beschreiben, was du vorhast. Und: Eine Änderung lässt
sich immer zurücknehmen
([Kurzanleitung, Abschnitt 12](WARTUNG.md#12-kontrollieren-und-rückgängig-machen)).

---

## 1. Aufbau des Projekts

Die Website wird mit [Hugo](https://gohugo.io/) aus Textdateien gebaut. Jede Änderung auf
`main` löst einen Bau aus; nach ein bis zwei Minuten ist die neue Fassung auf GitHub Pages
live (`kroeppster.github.io/nc-wiki/`).

| Ordner / Datei | Inhalt | Anfassen? |
| --- | --- | --- |
| `content/de\|fr\|it/` | Alle Seiten, gleiche Struktur je Sprache | ständig |
| `data/*.yaml` | Listen: FAQ, Unis, Untertests, Testablauf, Sponsoren, Download-Namen, Spenden-/Sponsoring-Kontakt, Wortlisten | gelegentlich |
| `assets/downloads/` | PDFs, die automatisch aufgelistet werden | beim Hochladen |
| `assets/images/`, `static/images/` | Bilder (Titelbilder, Logos) bzw. Logo und feste Grafiken | gelegentlich |
| `i18n/de\|fr\|it.yaml` | feste Texte (Knöpfe, Formulare, Ansagen) | selten |
| `hugo.toml` | Einstellungen (Countdown, Analytics, Social Media) | selten |
| `layouts/`, `assets/css/` | Aussehen und Logik | nur mit Kenntnissen |
| `.github/workflows/` | Automatisierungen | nur mit Kenntnissen |
| `redaktion/` | Ablage für hochgeladene Textmappen | beim Hochladen |
| `scripts/` | Hilfsprogramme (Textmappen, Prüfungen, Bilder) | nur mit Kenntnissen |
| `archetypes/`, `docs/vorlage-*.md` | Vorlagen zum Kopieren | als Hilfe |

In jedem Ordner unter `content/` ist **`_index.md`** die Übersichtsseite des Ordners; jede
andere `.md`-Datei ist eine einzelne Seite. Ein neuer Bereich braucht immer zuerst eine
`_index.md` – ohne sie gibt es den Ordner für Hugo nicht.

Jede Datei beginnt mit einem **Seitenkopf** zwischen zwei `---`-Zeilen (Titel,
Beschreibung, Menü, Datum …), danach folgt der Text in Markdown (`**fett**`,
`[Link](/pfad)`, `- ` für Listen, `## ` für Zwischentitel).

**Lokal arbeiten** (nur wer will): Hugo Extended installieren (Version siehe
`.github/workflows/hugo.yml`), dann `npm install` und `hugo server -D` –
die Seite läuft auf http://localhost:1313/. `npm run build` baut wie auf GitHub.

---

## 2. Seiten, Menü und Navigation

### Wichtige Felder im Seitenkopf

| Feld | Wirkung |
| --- | --- |
| `title` | Seitentitel |
| `description` | Text unter dem Titel in Google; höchstens ~160 Zeichen |
| `draft: true` | Seite wird nicht veröffentlicht |
| `date` | bei News und Jahresberichten: Sortierung |
| `featured_image`, `featured_image_alt` | Titelbild, siehe Kurzanleitung 6 |
| `menu` | Menüpunkt, siehe unten |
| `aliases` | alte Adressen, die hierher weiterleiten |
| `downloads` | eigene PDF-Liste (Jahresberichte) |
| `download_ordner` | automatische PDF-Liste aus einem Ordner unter `assets/` |
| `leer_hinweis: true` | Übersichtsseite zeigt einen Hinweis, solange es noch keine Unterseiten gibt (Jahresberichte) |
| `geschuetzt: true` | Passwortschutz, siehe [12](#12-mitgliederbereich) |
| `simulationsmodus: true` | Simulationsmodus unter dem Seitentext (heute nur Testsimulationen), siehe [10](#10-simulationsmodus) |
| `layout` | besondere Vorlage, z. B. `spenden` |

### Das Menü

Das Hauptmenü setzt sich **nur aus den Seitenköpfen** zusammen – es gibt keine eigene
Menüdatei. Oberste Ebene heute:

| Menüpunkt | `identifier` | Darunter |
| --- | --- | --- |
| Startseite | `home` | – |
| News | `news` | – |
| EMS | `ems` | Übungsserien, Testsimulationen (mit dem Simulationsmodus), Vorbereitungskurse, Uniguide, Häufige Fragen, Erfahrungsberichte |
| Unterstützer\*innen | `unterstuetzer-innen` | Jetzt unterstützen |
| Über uns | `ueber-uns` | Team, Mitmachen, Jahresberichte, Archiv |
| Kontakt | `kontakt` | – |

Nicht jede Seite braucht einen Menüpunkt: Der Nachteilsausgleich (`/ems/nachteilsausgleich/`)
hat bewusst keinen `menu`-Block und ist von der EMS-Seite aus verlinkt.

Die Adressen der Seiten hängen **nicht** am Menü: Übungsserien liegen unter
`/ems/uebungsaufgaben/`, egal wo sie im Menü stehen. Eine Gruppe ohne eigene Seite ginge
auch (Eintrag in `hugo.toml` unter `[[languages.xx.menus.main]]`); sie klappt beim Klick
ihr Untermenü auf. Im Oktober 2026 gab es kurz die Aufteilung «Der EMS» / «Vorbereitung» –
zurückgenommen, weil die Kopfzeile damit unübersichtlich wurde.

```yaml
menu:
  main:
    parent: ueber-uns   # unter welchem Menüpunkt
    weight: 5           # Reihenfolge, kleiner = weiter vorne
    name: "Kurzname"    # optional, sonst gilt der title
```

- `parent` ist der `identifier` des übergeordneten Menüpunkts (`ems`, `ueber-uns`,
  `unterstuetzer-innen`); ohne `parent` wird die Seite ein Punkt der obersten Ebene.
- `weight` darf auch eine Kommazahl sein (`2.5`), um etwas dazwischenzuschieben.
- Der Menüblock muss in **jeder Sprachfassung** stehen.
- Die Fusszeile hat ein eigenes Menü `legal` (Impressum, Datenschutz …), gleich aufgebaut.
- Untermenüs öffnen per Maus und per Tippen; auf dem Handy nur per Tippen. Dafür ist
  nichts einzustellen. Unter 1020 px Breite wird das Menü zum Hamburger-Menü (darüber
  passt die Kopfzeile in allen drei Sprachen auf eine Zeile).

### Seite umbenennen oder verschieben

Die Adresse ändert sich mit. Damit alte Links weiter funktionieren, am **neuen** Ort:

```yaml
aliases:
  - /alter/pfad/
```

Links innerhalb der Website zeigen danach ins Leere, bis sie angepasst sind – der Bau
nennt jede Stelle.

Die Adressen der **früheren WordPress-Website** (`www.nc-wiki.ch/ubungsserien/` usw.) stehen
gesammelt in `data/alte-adressen.yaml`: links die alte Adresse, rechts die neue Seite. Wird
eine Zielseite umbenannt, bricht der Bau mit einem Hinweis ab, dann dort anpassen. Was nicht
einzeln steht, leitet die Fehlerseite nach den Regeln unter `muster` weiter.

### Jahresbericht und andere Einzeldokumente

1. PDF hochladen nach `static/downloads/jahresberichte/2027.pdf`.
2. Neue Seite unter `content/de/ueber-uns/jahresberichte/2027.md` (Vorlage:
   `archetypes/jahresbericht.md`):

   ```yaml
   ---
   title: "Jahresbericht 2027"
   date: 2027-01-01
   downloads:
     - path: "downloads/jahresberichte/2027.pdf"   # relativ zu static/
       label: "Jahresbericht 2027 (PDF)"
   ---
   Zwei, drei Sätze zum Jahr.
   ```

   Die Dateigrösse wird automatisch ergänzt. Dasselbe in FR und IT.

### Automatische PDF-Listen

`download_ordner: "downloads/mitglieder"` im Seitenkopf listet alle PDFs aus
`assets/downloads/mitglieder/` auf. Übungsaufgaben, Testsimulationen und Kursskripte
haben ihre Listen fest eingebaut. Schönere Anzeigenamen als den Dateinamen: in
`data/downloads.yaml` (dort steht das Format, mit Übersetzungen).

**Titel im PDF:** Google und der Browser-Tab zeigen den Titel, der im PDF gespeichert ist.
Beim Veröffentlichen setzt ihn `scripts/pdf-angaben.py` von selbst, aus Ordner und
Dateiname: «Diagramme und Tabellen – Serie 4 (2025), Lösung – NCWiki». Als Autor steht dort
NCWiki, nicht der Name einer Person. Geändert wird nur die Kopie auf der Website, nie die Datei
im Projekt; zu tun gibt es nichts, solange der Dateiname stimmt. PDFs in den Releases (siehe
unten) sind davon ausgenommen.

### Testsimulationen und Kursskript-Archiv als GitHub-Release

Die PDFs unter `assets/downloads/testsimulationen/` und `assets/downloads/archiv-kursskripte/`
lädt man wie alle anderen ins Repo hoch. Die Website liefert sie aber nicht selbst aus:
Die Knöpfe zeigen auf die GitHub-Releases «testsimulationen» und «kursskript-archiv»
(rechts auf der Repo-Startseite unter *Releases*). Das schont die Grenzen von GitHub Pages
(1 GB Website, rund 100 GB Datenverkehr im Monat), wenn vor dem EMS viele gleichzeitig
die Testsimulation laden.

- **Nachgeführt wird automatisch:** Vor jeder Veröffentlichung lädt der Job «pdf-release»
  in `.github/workflows/hugo.yml` neue und geänderte PDFs hoch, löscht entfernte und prüft
  nach (`scripts/downloads-release.py abgleichen`). Erst danach geht die Website online.
  Schlägt das fehl, bleibt die bisherige Website stehen.
- **Die Releases nie von Hand ändern.** Der nächste Lauf stellt sie wieder auf den Stand
  des Repos.
- **Namen im Release:** Französische und italienische Dateien bekommen `_fr` bzw. `_it`
  vor `.pdf`. Dateinamen nur mit Buchstaben, Ziffern, Punkt, `_` und `-` (sonst bricht
  der Bau mit einer Meldung ab).
- **Prüfung beim Bauen:** `scripts/downloads-release.py links public` meldet Links ins
  Leere, nicht verlinkte Dateien und PDFs, die doch auf der Website liegen.
  `… liste` zeigt, welche Datei unter welchem Namen wohin gehört.
- **Schalter:** `downloads_release` in `hugo.toml`. Eine Zeile entfernen, und die PDFs
  dieses Ordners liegen wieder auf der Website. Ein weiterer Ordner lässt sich ebenso
  ergänzen.

---

## 3. Textmappen (Excel) im Detail

Ablauf für Redaktion: [Kurzanleitung 2](WARTUNG.md#2-texte-ändern-mit-der-excel-textmappe).

### Wie die Mappen entstehen

`.github/workflows/textmappen.yml` erzeugt nach jeder Änderung auf `main` drei Mappen
(`scripts/texte-ausgeben.py`) und hängt sie an das GitHub-Release **„Textmappen“** – bewusst
nicht auf die Website. Sie enthalten keine Entwürfe und keine passwortgeschützten Seiten.

Aufbau: Blatt „Anleitung“ (in der Sprache der Mappe), Blatt „Inhalt“ (Link zu jeder Seite,
Änderungszähler, fehlende Beschreibungen, Spalten Zuständig/Stand/Bemerkung), danach ein
Blatt je Seite in der Reihenfolge der Navigation. Jedes Seitenblatt ist eine
**Excel-Tabelle** mit der berechneten Spalte „Änderung“ – fügt man in Excel eine Zeile
ein, steht dort automatisch „+ neu“. (LibreOffice, Numbers und Google Tabellen rechnen das
nicht mit; der Text wird trotzdem grün.) Versteckte Spalten merken sich, zu welchem Absatz
eine Zeile gehört.

### Ansicht-Blätter für Startseite und Team

„Startseite – Ansicht“ und „Team – Ansicht“ (orange Lasche) sind wie die Website
aufgebaut: Kopfbereich, Zeitstrahl-Etappen und Kacheln nebeneinander, im Team je Ressort
eine Reihe Karten. Nur die weissen Felder sind beschreibbar (Blattschutz ohne Passwort).

- Team: leere Karte = neue Person, `!Löschen!` im Namen = Person weg, im Ressort-Titel =
  ganzes Ressort weg; unten stehen zwei leere Ressorts für neue bereit.
- Auf FR/IT steht der deutsche Text als Kommentar an der Zelle.
- **Das Team pflegt man in der deutschen Mappe**, Französisch und Italienisch ziehen beim
  Einlesen nach (`scripts/texte_team.py`): neue, entfernte und verschobene Personen, Reihenfolge,
  Foto. Erkannt werden Personen am Namen. Rollen, die es schon gab, werden mit der vorhandenen
  Übersetzung übernommen, «Handover X» wird aus X gebildet; was sich nicht findet, steht vorerst
  auf Deutsch da und im Bericht. Übersetzt wird in der FR-/IT-Mappe. Wer mehrere Mappen
  bearbeitet, lädt sie am besten **zusammen** hoch: Dann gilt zuerst, was in der FR-/IT-Mappe steht.
- Wird das Team im Web-Editor oder direkt in der Datei geändert, zieht nichts nach – dann alle drei
  Sprachen von Hand ändern.

Code: `scripts/texte_ansicht.py`, `scripts/texte_team.py`.

### Uniguide-Blatt

„Uniguide – Ansicht“ zeigt die ganze Tabelle aus `data/unis.yaml`: je Uni eine Zeile,
je Angabe eine Spalte. Welche Spalten es gibt, wie sie heissen und wo sie erscheinen,
steht in `data/uniguide-spalten.yaml` – und lässt sich direkt im Blatt ändern:

- **Spalte umbenennen:** den Namen in Zeile 4 überschreiben (gilt für die Sprache der
  Mappe; die kleine Hilfezeile darunter darf stehen bleiben oder weg).
- **Spalte löschen:** `!Löschen!` in Zeile 4 – die Spalte verschwindet samt allen Werten.
  Spalten, die die Website braucht (Name, Sprache, EMS, Studiengänge, Bachelor/Master in,
  Website, Stand, Quelle), lassen sich nur umbenennen; der Kommentar im Kopf sagt es.
- **Anzeige (Zeile 5):** *Tabelle* = eigene Spalte in der grossen Tabelle, *Seite* = nur auf
  der Uni-Seite und im Vergleich, *aus* = nirgends (bleibt nur in der Mappe).
- **Neue Spalte:** rechts sind drei graue, leere Spalten. Namen in Zeile 4 eintragen, Werte
  darunter – daraus wird eine neue Angabe (Text je Sprache, auf der Uni-Seite unter
  „Studium und Standort“). Werte ohne Spaltennamen werden nicht übernommen.
- **Grüne Spaltenköpfe** sind Texte je Sprache und gelten nur für die Sprache der Mappe.
  Fehlt eine Übersetzung, zeigt die Website den deutschen Text. **Dunkle Spaltenköpfe**
  gelten für alle Sprachen.
- Werte sind freier Text – auch bei den Studienplätzen („nicht beschränkt (ca. 450
  Studierende)“ geht). Mehrere Besonderheiten: je eine pro Zeile. Listen (Studiengänge,
  Bachelor in, Master in) mit Komma. Sprachen in jeder Schreibweise („deutsch,
  français“). EMS: ja / nein / teilweise. Links mit `https://`.
- Leere Zelle löscht nichts, `!Löschen!` leert das Feld. Ungültige Eingaben werden nicht
  übernommen und im Bericht genannt.
- Beim Einlesen ändert sich in `data/unis.yaml` nur genau das Feld; die Kommentare bleiben.
- Nur eintragen, was auf einer offiziellen Seite steht, und dann „Stand“ und „Quelle“
  mitändern. Eine neue Uni anlegen geht nicht über die Mappe (siehe [9](#9-faq-uniguide-untertests-download-namen)).

Code: `scripts/texte_uniguide.py`.

### Blatt «Häufige Fragen»

„Häufige Fragen – Ansicht“ zeigt alle Fragen aus `data/faq.yaml`: je Frage eine Zeile mit Kategorie,
Frage, Antwort, Link-Ziel und Link-Text.

- **Neue Frage:** unten stehen fünf leere Zeilen. Frage und Antwort eintragen, Kategorie aus
  der Auswahlliste wählen (oder eine neue schreiben). Die Frage erscheint am Ende ihrer
  Kategorie. In den anderen Sprachen steht bis zur Übersetzung der deutsche Text – in der
  FR/IT-Mappe ist die Zeile dann leer und lässt sich ausfüllen.
- **Frage löschen:** `!Löschen!` in die Zelle „Frage“ – die Frage verschwindet in allen
  Sprachen.
- **Link-Ziel:** Pfad einer eigenen Seite, z. B. `/ems/uniguide`, oder eine volle Adresse mit `https://` (z. B. Discord). Gibt es die eigene Seite nicht,
  wird der Link nicht übernommen und gemeldet.
- Antworten sind reiner Text ohne Formatierung (sie landen auch im Datenblock für
  Suchmaschinen).


### Was beim Einlesen passiert

`.github/workflows/texte-einlesen.yml` liest hochgeladene Mappen mit
`scripts/texte-einlesen.py` ein, baut die Website probeweise und eröffnet einen Pull
Request mit Bericht. Jede geänderte Seite wird aus den Zeilen ihres Blatts neu
zusammengesetzt; unveränderte Absätze bleiben zeichengenau, unveränderte Seiten werden
nicht angefasst. Lieber eine Meldung als ein falscher Text:

| Fall | Was passiert |
| --- | --- |
| Seite wurde inzwischen anderswo geändert | Seite wird übersprungen, Rest kommt an – Änderung in frischer Mappe neu eintragen |
| Dieselbe Mappe zweimal hochgeladen | schadet nicht („schon übernommen“) |
| Leere Zelle / gelöschte Zeile | Absatz bleibt – gelöscht wird nur mit `!Löschen!` (auch `!Supprimer!`, `!Eliminare!`) |
| Tabellen, Bausteine, Code (grau, kursiv) | bleiben unverändert; die ändert man in der Datei |
| Blatt sortiert | Seite bleibt, Meldung |
| Zellen statt ganzer Zeilen verschoben | wird an der Formel in „Änderung“ erkannt; die Seite wird so übernommen, wie sie **zu sehen** ist, jeder weggefallene Absatz steht im Bericht |
| Zeile aus anderer Seite hineinkopiert, graue Seiten-Zeile gelöscht | erkannt und gemeldet |
| Titel und alle Texte mit `!Löschen!` | Seite wird gelöscht |
| Seite löschen, auf die noch verlinkt wird | wird gelöscht, Bericht nennt die Links (sonst wird der Bau rot) |
| Übersichtsseite (`_index.md`) löschen | nur, wenn alle Seiten darunter ebenfalls markiert sind |
| Französische/italienische Seite fehlt | Blatt ausfüllen → Seite wird mit dem Kopf der deutschen Seite angelegt |
| Feld „Neue Saison“ im Team-Blatt | Saisonwechsel wie [7](#7-team-und-neue-saison) |

„Stand“, „Bemerkung“ und „Zuständig“ gehen nicht auf die Website; der Workflow speichert
sie in `redaktion/stand.json` (je Text nur eine Prüfsumme), die nächste Mappe hat sie
wieder.

### Einmalig einzustellen

*Settings → Actions → General → Workflow permissions → „Allow GitHub Actions to create and
approve pull requests“*. Sonst schlägt der letzte Schritt fehl; der Bericht steht dann in
der Zusammenfassung des Laufs. Ein vom Workflow eröffneter Pull Request bekommt keinen
Bau-Haken von `hugo.yml` (GitHub lässt Workflows keine Workflows starten) – deshalb baut
`texte-einlesen.yml` selbst und schreibt ✅/❌ in den Pull Request.

### Am eigenen Rechner

```bash
pip install openpyxl pyyaml
python3 scripts/texte-ausgeben.py --uebernehmen redaktion/stand.json   # drei Mappen
python3 scripts/texte-einlesen.py ncwiki-texte-de.xlsx --probe         # nur zeigen
python3 scripts/texte-einlesen.py ncwiki-texte-de.xlsx                 # schreiben
```

`--sprachen fr` erzeugt nur eine Mappe. Mappen gehören nicht ins Repo (`.gitignore`).

### Wer an den Skripten etwas ändert

Die Zerlegung einer Seite in Absätze steht genau einmal, in `scripts/texte_bausteine.py`.
Danach immer **`python3 scripts/texte-mappe-pruefen.py`**: Es arbeitet in einer Kopie des
Projekts wie eine Redaktorin (ändern, einfügen, verschieben, löschen, Ansicht-Blätter,
neue Saison, Konflikte …), prüft jede Seite und baut die Kopie. Die echten Dateien fasst es
nicht an. Die Formeln der Mappen prüft es in Python nach (Bezüge, Bereiche, keine
Funktionen neuer als Excel 2007). Die Spalte „Text“ ist als Text formatiert, sonst hielte
Excel „- Punkt“ für eine Formel.

---

## 4. Web-Editor (Pages CMS) im Detail

Bedienung: [Kurzanleitung 3](WARTUNG.md#3-kleine-korrekturen-im-web-editor).

### Einrichten (einmalig)

1. Auf [app.pagescms.org](https://app.pagescms.org) mit GitHub anmelden.
2. *Install GitHub App* und das Repository `Kroeppster/nc-wiki` freigeben.
3. Repository öffnen, Branch `main`. Die Einstellungen stehen in
   [`.pages.yml`](../.pages.yml).
4. Mitschreibende unter *Collaborators* per E-Mail einladen – sie brauchen kein
   GitHub-Konto.

### Was drin ist – und was absichtlich nicht

Je Sprache: **Seiten** (ganzer Baum), **News**, **Erfahrungsberichte**. Anlegen geht,
umbenennen und löschen nicht (das bricht Links).

Nicht im Editor: **Mitgliederbereich** und **Alpha** (ein erklärender Kommentar im
Seitenkopf ginge verloren), **`data/*.yaml`** (voller Kommentare, die der Editor löschen
würde), **Bilder hochladen**.

### Was der Editor an Dateien ändert

Beim Speichern schreibt Pages CMS die ganze Datei neu: Anführungszeichen im Kopf fallen
weg, lange Texte werden umbrochen, Listen untereinander geschrieben, `&` wird `&amp;`,
Tabellen neu ausgerichtet. Für Hugo ist das dasselbe. `scripts/editor-rundlauf.mjs`
speichert jede Seite so, wie Pages CMS es tut, baut beide Fassungen und vergleicht –
zuletzt 440 von 440 Seiten gleich. Die Textmappen kommen mit den umbrochenen Texten
zurecht.

### Wer `.pages.yml` ändert

- **`settings.content.merge: true` muss bleiben.** Sonst schreibt Pages CMS nur die dort
  genannten Felder zurück – Menü, Reihenfolge, Tags und die Startseite (`hero`, `weg`,
  `material`) wären nach dem ersten Speichern weg.
- Danach `node scripts/editor-rundlauf.mjs` (braucht einmalig ein paar npm-Pakete in
  einem eigenen Ordner, siehe Kopf des Skripts).
- Unbekannte Schlüssel lehnt Pages CMS ab; wiederverwendete Felder stehen deshalb als
  YAML-Anker (`&titel`, `*titel`) beim Deutschen.

---

## 5. Links, Bausteine und zeitgesteuerte Inhalte

### Interne Links

Normale Markdown-Links mit Pfad, ohne Sprache und ohne `/nc-wiki/`:
`[Uniguide](/ems/uniguide)`. Der Render-Hook
`layouts/_default/_markup/render-link.html` macht daraus die richtige Adresse in der
Sprache der Seite und bricht den Bau ab, wenn es das Ziel nicht gibt.

**Kein `{{< ref >}}` und keine anderen Shortcodes im Text.** Der Web-Editor schreibt sie
beim Speichern kaputt – schon, wenn jemand auf der Seite nur ein Komma ändert.

### Bilder im Text

Normales Markdown-Bild auf einer eigenen Zeile, Pfad relativ zu `assets/images/`:
`![Beschreibung](news/neue-website/uniguide.png "Bildunterschrift")`. Der Render-Hook
`layouts/_default/_markup/render-image.html` macht daraus ein `<figure>` mit
Bildunterschrift und schickt das Bild durch `partials/image.html` (WebP in drei Grössen).
Er bricht den Bau ab, wenn die Datei fehlt oder die Beschreibung leer ist. Damit ein Bild
auf eigener Zeile nicht in einem Absatz landet, steht in `hugo.toml`
`wrapStandAloneImageWithinParagraph = false`. Solche Bilder übersteht der Web-Editor
unverändert. Beispiel: der News-Beitrag «Neue Website», Bilder je Sprache unter
`assets/images/news/neue-website/` (DE) bzw. `…/fr/` und `…/it/`.

### Bausteine

Als Code-Block mit der Sprache `baustein` (`layouts/_default/_markup/render-codeblock-baustein.html`):

| Name | Was | Daten |
| --- | --- | --- |
| `testablauf` | Tabelle Tagesablauf | `data/testablauf.yaml` |
| `team-leitung` | Karten des Leitungsteams | `ressorts:` im Kopf der Team-Seite |
| `lern-generator` | Lern-Generator: Figuren lernen, Fakten lernen oder beides (Häkchen) | `data/fakten-generator/` |
| `fakten-generator`, `figuren-generator` | alte Namen, zeigen ebenfalls den Lern-Generator | – |
| `sponsoring-kontakt` | E-Mail-/Telefon-Knopf | `data/sponsoring.yaml` |
| `antwortbogen-auswertung` | Antwortbogen per Foto auswerten (Testsimulationen) | `data/antwortbogen.yaml` |
| `konztest-auswertung` | Konzentrationstest per Foto auswerten (Testsimulationen, Konzentriertes Arbeiten) | `data/konztest.yaml` |
| `mitmachen-aufgaben` | Karten „Was du bei uns machen kannst“ | `aufgaben:` im Kopf der Seite Mitmachen |
| `offene-rollen` | offene Rollen (im Moment nicht eingebunden, siehe [7](#7-team-und-neue-saison)) | Rollen mit Name „Vakant“ auf der Team-Seite |

Ein Tippfehler im Namen bricht den Bau ab. Neue Bausteine: Partial unter
`layouts/partials/bausteine/` anlegen und den Namen in die Liste `$erlaubt` im Render-Hook
aufnehmen.

### Etwas erst ab einer bestimmten Uhrzeit zeigen

```
{{< reveal-at when="2027-02-10T22:00:00+01:00" >}}
[Jetzt anmelden](https://...)
{{< /reveal-at >}}
```

Zeitzone ist Pflicht (`+01:00` Winter, `+02:00` Sommer); ohne gültiges Datum bleibt der
Inhalt versteckt. Das Verstecken passiert nur im Browser – nicht für Geheimes geeignet.
**Achtung:** Das ist ein Shortcode. Die Seite danach nicht im Web-Editor speichern, und den
Block nach dem Termin wieder entfernen.

---

## 6. Startseite

Die Startseite wird aus dem **Seitenkopf** von `content/de|fr|it/_index.md` gebaut
(Vorlage `layouts/index.html`). Texte am einfachsten über das Blatt „Startseite – Ansicht“
der Textmappe; sonst in allen drei Dateien.

### Reihenfolge der Abschnitte

Hero → News → „Was du wann brauchst“ (Zeitstrahl) → „Das Material selbst“ → die acht
Untertests → Mission → Marken-Band → Spendenaufruf. Umsortieren: die `<section>`-Blöcke
in `layouts/index.html` verschieben und dabei die Klasse `section-surface` so verteilen,
dass sich helle und getönte Abschnitte abwechseln.

### Hero

```yaml
hero:
  bild: "testsimulationen/testsimulation-2023.jpg"   # relativ zu assets/images/
  bild_alt: "Voller Hörsaal während einer Testsimulation …"
```

`bild_alt` ist Pflicht, sobald ein Bild gesetzt ist (in jeder Sprache übersetzt). Ohne
`bild` erscheint kein Foto. Das Foto soll zeigen, dass hier Echtes passiert – kein
Symbolbild.

### Zeitstrahl (`weg:`)

```yaml
weg:
  start: "2026-10-01"            # Beginn der Zeitachse
  ende: "2027-09-30"             # Ende der Zeitachse
  termine:
    - wann: "Dez. bis 15. Feb."  # Text, wie er angezeigt wird
      titel: "Voranmeldung bei swissuniversities"
      von: "2026-12-01"          # bestimmt die Lage auf der Achse
      bis: "2027-02-15"          # weglassen = einzelner Tag
      art: "offiziell"           # offiziell | angebot
      fuer: "mit"                # mit | ohne | beide (Umschalter mit/ohne EMS)
    - wann: "Februar bis Mai"
      titel: "Technik aufbauen"
      text: "…"                  # nur beim Angebot angezeigt
      von: "2027-02-16"
      bis: "2027-04-30"
      art: "angebot"
      fuer: "beide"
      mittel:                    # Links, nur beim Angebot
        - titel: "Uniguide"
          url: "ems/uniguide/"
```

Vier Phasen nebeneinander (Einträge mit `art: angebot`), und **jeder offizielle Termin steht
automatisch in der Phase, in deren Zeit er beginnt** (`von`). Die Seite kennt das heutige
Datum: Oben steht «Nächster Termin», die laufende Phase trägt «jetzt», auf der Monatsachse
steht eine Heute-Marke. Kurz vor einer Frist heisst es «endet in … Tagen» – als Frist gilt
ein Zeitraum nur, wenn sein «Zeitpunkt» einen Tag nennt («Dez. bis 15. Feb.», nicht «Sept. bis
Nov.»). Zum Ausprobieren eines anderen Tages `?heute=2027-03-01` an die Adresse hängen. Ein
Umschalter wechselt zwischen den Terminen für Universitäten mit und ohne
EMS (`fuer`), auch beim Angebot: Was nur mit EMS gilt (Lösungstechniken, Testbedingungen,
Testtag), steht auf `mit`; ein Eintrag mit eigenem Text für «ohne EMS» steht doppelt da, einmal
`mit`, einmal `ohne`. Neue Saison: `start`, `ende` und die Jahre bei den Daten ändern, in allen drei
Sprachen. Alles steht in der Textmappe im Blatt „Startseite – Ansicht“ als Tabelle (eine
Zeile je Eintrag; **neue Einträge** in einer der leeren Zeilen unten ausfüllen, nötig sind Titel
und Beginn; Löschen mit `!Löschen!` im Titel; Links als „Titel | ems/uniguide/“, eine Zeile je
Link). Code: `scripts/texte_zeitstrahl.py`. Die Termine nur ändern, wenn sie bei swissuniversities so
stehen. Auf dem Handy stehen die Phasen untereinander, nur die laufende ist aufgeklappt. Berechnung:
`layouts/partials/weg-positionen.html`, Darstellung `weg-grid.html`.

### Suchmaschinen (Titel, strukturierte Daten)

Alles in `layouts/partials/head.html`: Der Seitentitel steht vor dem Namen («Testsimulationen –
NCWiki»), die Startseite heisst «NCWiki – …» (`site_title_home` in `i18n/`), Folgeseiten von Listen
tragen «(Seite 2)». Strukturierte Daten (schema.org): Verein und Website auf der Startseite, der
Pfad auf allen anderen Seiten, bei News zusätzlich der Beitrag mit Datum. Prüfen mit dem
«Rich Results Test» von Google.

### Werkzeuge (`werkzeuge:`)

Vier Karten auf der Startseite, die direkt zu den Werkzeugen springen (Lern-Generator,
Simulationsmodus, Antwortbogen und Konzentrationstest auswerten). Texte im Seitenkopf der
Startseite und in der Textmappe; `beta: true` zeigt die Marke «Beta» – Zeile löschen, sobald ein
Werkzeug freigegeben ist. Ziel und Symbol je `key` stehen in
`layouts/partials/werkzeuge-grid.html`.

### Material-Kacheln (`material:`)

Die Kachel «Übungsserien» steht nicht bei den drei anderen, sondern im Abschnitt darunter neben
den acht Untertests (auf dem Handy bleibt davon nur der Satz mit der Anzahl) – gepflegt wird
sie trotzdem hier im Block `material:`.

```yaml
material:
  items:
    - key: uebungsaufgaben        # nicht übersetzen
      titel: "Übungsserien"
      zahlen: ["uebungen"]        # füllt {1}
      text: "{1} Serien zu allen acht Untertests, mit Lösungen."
```

Erlaubte `key`: `uebungsaufgaben`, `testsimulationen`, `vorbereitungskurse`, `community`.

**Zahlen nie von Hand schreiben.** `layouts/partials/angebot-zahlen.html` zählt bei jedem
Bau neu: Übungsserien ohne Lösungs-PDFs, Testsimulationen als Jahrgänge, Unis und Fragen
aus den Datendateien, Erfahrungsberichte je Sprache. In den Text kommt `{1}`, `{2}` …

Welche Bilder eine Kachel zeigt, steht in `layouts/partials/material-grid.html` (Block
`$quellen`). PDF-Seiten werden immer **ganz** gezeigt (`papier: true`, weisser Grund,
`object-fit: contain`) – die Quell-PDFs sind teils A4, teils US Letter. Fotos dürfen
angeschnitten werden. Ein Name mit Endung wird unter `assets/images/` gesucht, einer ohne
unter `assets/images/angebot/`. Neu erzeugen mit `python3 scripts/angebot-bilder-erzeugen.py`
(braucht `pip install pymupdf`; oben im Skript stehen PDF und Seite je Bild). Testheft, Kursskript,
Uniguide-Tabelle und Erfahrungsbericht gibt es je Sprache (`testheft.fr.png` …); die Seite nimmt
das Bild ihrer Sprache und sonst das deutsche. Die beiden Bildschirmfotos erzeugt
`node scripts/angebot-bildschirmfotos.mjs` (Testserver auf Port 8123). Das
Discord-Feld ist kein Bild, sondern Text: drei erfundene Sprechblasen (`mat_chat_1` bis
`mat_chat_3` in `i18n/`), bewusst kein Screenshot des echten Servers.

Etappen und Kacheln entfernen oder umsortieren: Eintrag in allen drei Dateien löschen bzw.
verschieben. Eine ganz neue Kachel braucht einen Eintrag in `$quellen` (Entwickler-Schritt).

Achtung im Template: Ein Hugo-Kommentar `{{/* */}}` innerhalb eines `dict` bricht den Bau.

---

## 7. Team und neue Saison

### Leitungsteam

Steht im Kopf von `content/<sprache>/ueber-uns/team/_index.md` unter `ressorts:`; der
Baustein `team-leitung` macht daraus die Karten.

```yaml
ressorts:
  - titel: "Präsidium"
    mitglieder:
      - name: "Vorname Nachname"
        rolle: "Co-Präsident"
        foto: "team/vorname-nachname.jpg"   # optional, relativ zu assets/images/
```

Reihenfolge der Blöcke = Reihenfolge auf der Seite. Ohne Foto erscheint ein farbiger
Kreis mit Initialen. Namen sind in allen Sprachen gleich, `titel` und `rolle` werden
übersetzt. Am einfachsten über das Blatt „Team – Ansicht“ der **deutschen** Textmappe – FR und IT
ziehen dann nach (siehe [3](#ansicht-blätter-für-startseite-und-team)).

### Neue Saison

Zwei Wege, beide machen dasselbe (`scripts/texte_saison.py`):

- in der Textmappe, Blatt „Team – Ansicht“, das Feld „Neue Saison starten“ ausfüllen und
  hochladen, **oder**
- auf GitHub *Actions → Neue Saison starten → Run workflow*, Saison eintragen (ergibt
  einen Pull Request).

In allen drei Sprachen wandert der Abschnitt „Weitere Verantwortliche …“ samt einer Liste
des Leitungsteams als neuer Abschnitt „Saison …“ zuoberst ins Archiv (`ueber-uns/archiv/`),
und auf der Team-Seite tragen die Überschriften die neue Saison; der Abschnitt „Weitere
Verantwortliche“ beginnt mit einem Platzhalter-Satz. Das Leitungsteam
selbst bleibt stehen; wer wechselt, wird danach geändert. Ein zweiter Lauf mit derselben
Saison tut nichts.

### Seite Mitmachen

`content/<sprache>/ueber-uns/mitmachen.md`: Die Karten „Was du bei uns machen kannst“ stehen im
Kopf unter `aufgaben:` (je `titel` und `text`, auch in der Textmappe), darunter das
Anmeldeformular (`mitmachen_form: true`, siehe [13](#13-formulare)).

**Offene Rollen zeigen:** Der Baustein `offene-rollen` listet alle Rollen der Team-Seite, bei
denen als Name `Vakant` steht (Rolle und Ressort). Im Moment sind alle Rollen besetzt, er ist
deshalb nicht auf der Seite. Braucht es ihn wieder: auf der Team-Seite die offene Rolle mit
Name `Vakant` eintragen und auf der Seite Mitmachen (alle drei Sprachen) zum Beispiel nach
den Karten einfügen:

````markdown
## Offene Rollen 2027/28

Für diese Saison suchen wir noch Verantwortliche für:

```baustein
offene-rollen
```
````

Wird die Rolle besetzt (Name statt `Vakant`), verschwindet sie von selbst; ist keine mehr
offen, steht dort ein Satz, dass alle Rollen besetzt sind.

### Archiv

`content/<sprache>/ueber-uns/archiv/_index.md` ist normaler Text: frühere Saisons,
ehemalige Verantwortliche, ältere Kursskripte (automatische Liste aus
`assets/downloads/archiv-kursskripte/`) und darunter die früheren News
(`ueber-uns/archiv/news/`).

---

## 8. Unterstützen, Spenden, Sponsoren

### „Jetzt unterstützen“

`content/<sprache>/unterstuetzer-innen/jetzt-unterstuetzen.md` hat `layout: spenden`
(`layouts/_default/spenden.html`):

- die **erste** `##`-Überschrift mit ihrem Text steht links neben dem grossen TWINT-Code,
  darunter der Knopf „Spenden mit Überweisung“;
- die **zweite** `##`-Überschrift bildet den Sponsoring-Teil mit dem Knopf „Weitere
  Informationen“ (zur Seite Sponsoren).

Die Texte bleiben also normaler Seitentext (Mappe, Editor). Knopf-Beschriftungen:
`i18n`, Präfix `spenden_`. TWINT-Code austauschen: `assets/images/unterstuetzen/twint-qr.png`
ersetzen (quadratisch). Er steht auch im Dunkelmodus auf Weiss, damit die App ihn liest.
Die Kontoangaben stehen auf `unterstuetzer-innen/spenden-ueberweisung.md`.
Kartenzahlung gibt es noch nicht.

### Sponsoren-Seite

`unterstuetzer-innen/sponsoren.md` ist normaler Text; am Ende steht der Baustein
`sponsoring-kontakt`. E-Mail und Telefon in `data/sponsoring.yaml` – ist `telefon` leer,
erscheint kein Telefon-Knopf.

### Sponsoren-Logos

Die Logos auf „Unterstützer:innen“ kommen aus `data/sponsors.yaml` (in der Datei Feld für
Feld erklärt):

1. Logo nach `assets/images/sponsors/` hochladen (SVG bevorzugt).
2. Eintrag ergänzen:

   ```yaml
   - name: "Firmenname"
     logo: "dateiname.svg"
     website: "https://beispiel.ch/"
   ```

Reihenfolge in der Datei = Reihenfolge der Kacheln. Entfernen: Eintrag löschen. Dunkle
Logos bekommen automatisch einen hellen Hintergrund-Chip (`.sponsor-logo`).

**Hauptsponsoren in der Fusszeile:** Die Zeile „Unterstützt von“ über „© NCWiki“ (auf jeder
Seite) zeigt alle Einträge mit `hauptsponsor: <Zahl>`, sortiert nach dieser Zahl. Zeile
`hauptsponsor` löschen = Sponsor nur noch auf „Unterstützer:innen“; fehlt sie bei allen,
verschwindet die Zeile. Dort sind alle Logos weiss eingefärbt und gleich gross nach Fläche
(Datei `layouts/partials/hauptsponsoren.html`). Ein PNG/JPG mit weissem Hintergrund würde
dabei zum weissen Kasten – dafür mit `logo_einfarbig: "datei.png"` eine Fassung mit
durchsichtigem Hintergrund angeben (wie bei swimsa).

---

## 9. FAQ, Uniguide, Untertests, Download-Namen

### FAQ (`data/faq.yaml`)

Am einfachsten über das Blatt „Häufige Fragen – Ansicht“ der Textmappe ([3](#3-textmappen-excel-im-detail)). In der Datei:

```yaml
- id: "eindeutige-kurzbezeichnung"
  category: { de: "…", fr: "…", it: "…" }
  question:
    de: "…?"
  answer:
    de: "…"
  link:
    href: "ems/uniguide/"
    label:
      de: "…"
```

Die Seite gruppiert nach Kategorie, in der Reihenfolge der Datei. Die Frage „Welche
Untertests gibt es?“ hängt automatisch die Liste aus `data/subtests.yaml` an
(`dynamic: subtests`); der Satz davor („9 Untertests“) steht fest in der FAQ.

### Uniguide (`data/unis.yaml`, `data/uniguide-spalten.yaml`)

Die Werte stehen in `data/unis.yaml`; welche Angaben es gibt, wie sie heissen, ob sie als
Spalte in der Tabelle, nur auf der Uni-Seite oder gar nicht erscheinen und in welchem
Abschnitt der Uni-Seite, steht in `data/uniguide-spalten.yaml` (Feldbeschreibung im Kopf
der Datei). Tabelle, Vergleich und Uni-Seite bauen sich daraus von selbst – eine neue Spalte
braucht keinen Code. Jede Uni braucht zusätzlich eine fast leere Seite
`content/<sprache>/ems/uniguide/<slug>.md` mit `title` und `uni_slug`. Bearbeiten am
einfachsten über das Blatt „Uniguide – Ansicht“ der Textmappe ([3](#3-textmappen-excel-im-detail)).

Ein einfacher Wert (`semestergebuehr: "CHF 850"`) gilt für alle Sprachen, sonst je Sprache
(`de:`/`fr:`/`it:`). Die Namen der Unterrichtssprachen kommen aus `i18n` (`sprache_…`).
„Studienort“ ist die Stadt; der Wohnsitzvorteil hat eine eigene Spalte; „Bachelor in“ und
„Master in“ zeigen, wo die beiden Stufen studiert werden.

**Nichts schätzen.** Ein Feld bleibt `null`, bis der Wert auf einer offiziellen Seite
steht – dann `stand` (Datum) und `quelle` (Link) mitändern. Die Studienplätze stammen aus
der Aufnahmekapazität von swissuniversities (Quellenhinweis in der Spalte `hinweis`).
Leere Felder erscheinen nicht; Spalten mit `fehlt: true` stehen dann im Kasten „Diese
Angaben fehlen noch“ auf der Uni-Seite.

`berichte_ort` muss genau dem `ort:` der Erfahrungsberichte entsprechen; dann erscheinen
die drei neuesten Berichte auf der Uni-Seite. Im Vergleich lassen sich bis zu vier Unis
nebeneinander stellen (`var MAX = 4` in `layouts/partials/uniguide-table.html`).

### Untertests (`data/subtests.yaml`)

Speist die Untertest-Kacheln. **Reihenfolge = Reihenfolge am Testtag** und muss zu
`data/testablauf.yaml` passen. `slug` = Ordnername unter
`content/<sprache>/ems/uebungsaufgaben/`; `number` wird nicht angezeigt. Beim Umsortieren
auch das `weight` der Übungsseiten nachziehen. Die Website hat 8 Übungsseiten, weil
„Figuren & Fakten lernen“ zwei offizielle Untertests zusammenfasst – der echte EMS hat 9.

Ein zusätzlicher Hinweis bei den Downloads einer Übungsseite:
`downloads_notice: "Neues Layout!"` im Kopf (je Sprache).

### Download-Namen (`data/downloads.yaml`)

Übungsserien und Testsimulationen erscheinen nach Jahr gruppiert (das neueste Jahr ist
aufgeklappt). Bei Serien entsteht die Beschriftung („Serie 2“, Knöpfe „Aufgaben“ und
„Lösung“) automatisch aus dem Dateinamen. Steckt die Lösung im selben PDF, steht der
Dateiname unter `mit_loesung:` – der Knopf heisst dann „Aufgaben mit Lösung“. Alle anderen
Dateien (Testhefte, Auswertungen, Kursskripte) bekommen unter `overrides:` einen Namen mit
Übersetzungen, bei Testsimulationen ohne Jahreszahl. Das Format steht im Kopf der Datei.

**Lösungen einheitlich (seit Dezember 2026):** Jede Serie hat ein Aufgaben-PDF ohne Lösung
und daneben `_Loesung.pdf` im Format des Formatierungstools – Lösungstabelle und
Lösungsschlüssel auf dem echten Antwortbogen (nur die Spalte des Untertests schwarz),
dahinter allfällige alte Erklärseiten. Konztests haben die Musterlösung (□/■) im Layout des
Bogens, Testsimulationen den Lösungsschlüssel als erste Seite ihres Lösungs-PDFs. Neue Serien
deshalb immer mit dem Lösungs-PDF aus dem Tool hochladen. Umgestellt wurde mit
`scripts/loesungen-vereinheitlichen.py <ordner> --schreiben` (liest alte Listen, baut über
`werkzeug/loesungen_nachbauen.py` des Tools, Sonderfälle in `VON_HAND`); `mit_loesung:` ist
seither leer und nur nötig, falls wieder einmal eine Serie ihre Lösung im selben PDF trägt.

**Je Sprache eigene Dateien:** Übungsserien, Testsimulationen, Kursskripte und das
Kursskript-Archiv gibt es je Sprache. Deutsche Dateien liegen direkt im Ordner,
französische im Unterordner `fr/`, italienische in `it/` – gleich benannt. Jede
Sprachfassung zeigt nur ihre eigenen Dateien (`layouts/partials/download-list.html`), und
die Zahlen auf der Startseite zählen ebenfalls nur diese (`angebot-zahlen.html`). Unter
`mit_loesung:` stehen französische und italienische Dateien mit `fr/` bzw. `it/` davor.
Alte Serien zu den Schlauchfiguren (Untertest bis 2024) liegen bei Objekte im Raum als
`<Jahr>_schlauchfiguren_S<Nummer>.pdf` und erscheinen mit eigener Beschriftung.

---

## 10. Simulationsmodus

Abschnitt auf `/ems/testsimulationen/`, unter den Testheften: liest Anweisungen vor, zeigt
eine Vollbild-Uhr und sagt „Stopp“ – für einen Untertest oder den ganzen Testtag ohne
Pausen. Die Aufgaben kommen aus den PDFs. Eingeschaltet mit `simulationsmodus: true` im
Seitenkopf, Vorlage `layouts/partials/simulationsmodus.html`, Titel und Einleitung in
`i18n/*.yaml` (`pm_titel`, `pm_einleitung`, `pm_so_gehts`).

Bis Oktober 2026 hiess er «Prüfungsmodus» und hatte die eigene Seite `/ems/pruefungsmodus/`.
Die leitet weiter (`aliases` auf der Seite Testsimulationen); `layouts/alias.html` nimmt
dabei den Teil hinter `#` mit, damit geteilte Abläufe (`#ablauf=…`) gültig bleiben.

### Zeiten und Reihenfolge

Alles in **`data/testablauf.yaml`**: Blöcke in der Reihenfolge des Testtags mit
`minuten`, Aufgabenzahl, Punkten und Namen in drei Sprachen. Die Datei speist die Tabelle
auf `/ems/` (Baustein `testablauf`), den Simulationsmodus und die Vorgabezeiten der
Generatoren. Die Gesamtzeit wird zusammengezählt. **Sorgfältig ändern** – eine falsche
Zahl heisst monatelanges Üben mit falscher Dauer.

### Eigener Ablauf

- **Normal:** Untertests und Aufgabenzahl wählen; die Zeit rechnet sich im Tempo des
  echten EMS (7 Aufgaben „Muster zuordnen“ = 6:13). Intern wird in **Sekunden** gerechnet.
- `aufgaben_fest: true` (Figuren/Fakten einprägen): dort ist die **Zeit** einstellbar
  statt der Anzahl.
- **Expertenmodus:** Minuten und Pausen frei. Ein geteilter Link, der das braucht, schaltet
  ihn selbst ein. Zeitformat im Link `6m13` (reine Zahlen gelten als Minuten, alte Links
  bleiben gültig).
- Die Zusammenstellung lässt sich als Link teilen; nichts wird auf einem Server
  gespeichert.

### Ansagen

Texte in `i18n/*.yaml`, Präfix `pm_` – kurz, ohne Klammern und Abkürzungen, sie werden
gesprochen. Anrede **Sie** (FR vous, IT voi), wie eine Aufsichtsperson. Für alle drei
Sprachen liegen je 31 Aufnahmen unter `assets/audio/simulationsmodus/<sprache>/` (Liste
mit Wortlaut und Stimme im README dort, erzeugt mit Google AI Studio); eine Aufnahme hat
Vorrang vor der Sprachausgabe des Browsers. Ablauf der ganzen Simulation wie im Saal:
Begrüssung, vor Teil B «Ende von Teil A», vor dem Konzentrationstest die vorgelesene
Instruktion (auch wenn man ihn einzeln übt). Im eigenen Ablauf mit geänderter Zeit oder
Aufgabenzahl spielt die Kurzansage (nur der Name, die Zahlen stehen auf dem Bildschirm).
Nach einer Änderung an einem `pm_`-Text die passende Aufnahme neu machen: pro Sprache eine
Aufnahme mit allen Sätzen, dann `scripts/ansagen-schneiden.py` (Anleitung im README).
Echte Aufnahmen aus dem Verein: Datei mit gleichem Namen überschreiben.

### Technisches, das man kennen muss

- Die Uhr merkt sich einen **Endzeitpunkt** statt Sekunden zu zählen (Browser bremsen
  Hintergrund-Tabs).
- Wake-Lock hält den Bildschirm an; Vollbild ist nur Zugabe.
- Zwischen Blöcken wird nicht gewartet, eine Endzeit wird nie angezeigt, die Pause ist
  als „nur zum Üben“ beschriftet.
- Geänderte Aufgabenzahl/Zeit → der Satz wird vorgelesen statt der Aufnahme (die nennt die
  echten Werte). `{dauer}` nutzt `pm_dauer_min`/`pm_dauer_min_sek`.
- `safeJS` in `layouts/partials/simulationsmodus.html` nicht entfernen – sonst bleibt der
  Simulationsmodus stumm.

---

## 11. Lern-Generatoren und Alpha-Seite

Material für „Figuren & Fakten lernen“ ist nur einmal brauchbar – deshalb würfeln zwei
Generatoren immer neue Sets. Beide lassen sich am Bildschirm mit Uhr durchspielen oder als
sechsseitiges Testheft drucken (Anleitung, Einprägeseite, Fragen, Antwortbogen,
Lösungsblatt; Kopfzeile, Seitenzahl, CC-BY-NC-Signet). Vorgabezeiten und die Pause (die
echte Lücke am Testtag) kommen aus `data/testablauf.yaml`.

**Stand:** Beide Generatoren sind öffentlich, als Lern-Generator auf der Seite „Figuren &
Fakten lernen“ (Baustein `lern-generator`, in allen drei Sprachen) und auf der Startseite.
Die Prüfungen (`fakten-generator-pruefen.mjs`, `figuren-generator-pruefen.mjs`, `verhalten-pruefen.mjs`,
`wortliste-pruefen.py`) laufen auf dieser Seite.

### Heftformat

Masse aus dem privaten **NCWiki-Formatierungstool** (`vorlage/ems.typ`). Gemeinsamer Rahmen:
`layouts/partials/bausteine/ems-heft.html`, Stile in `assets/css/style.css`
(„EMS-Heft“). Ein Mass zuerst im Tool ändern, dann dieselbe Zahl übernehmen. **Nur das
Format übernehmen, nie Inhalte** – das Tool ist privat, die Website öffentlich. Vor
Änderungen an den Druckregeln den Kommentar bei `@media print` lesen (Heftseiten kommen
in einen eigenen Behälter unter `<body>`; Regeln hängen an `body.fg-druckt`).
Stand: `ems.typ` nach dem Abgleich mit den InDesign-Dateien des Probelaufs 2026 (Ränder
15 mm, erste Grundlinie 98.66, Kasten, Pfeil und STOPP, Figuren-Raster, zweispaltige
Fakten-Fragen auf festen Plätzen, Lösungsschlüssel). Die Anleitungstexte stehen im Wortlaut
des offiziellen Hefts in `i18n` (`fg_anl_*`, `fig_anl_*`, `ems_*`). Nachmessen: ein Set
drucken («Als PDF sichern») und Lage von Text und Linien mit dem Aufgabenblatt aus dem Tool
vergleichen (z. B. mit `pymupdf`); erlaubt sind Abweichungen unter 1 pt (der Browser rundet
auf Bildpunkte).

### Fakten-Generator

Wortlisten in `data/fakten-generator/<sprache>.yaml` (`de.yaml`, `fr.yaml`, `it.yaml`; fehlt
eine, zeigt der Generator dort einen Hinweis). FR und IT haben `grammatik: fr|it`: Merkmale mit
einer Form je Geschlecht (`{ m: "nerveux", w: "nerveuse" }`), Artikel vor Berufen
(`fragen.artikel_beruf`: L'avocate, Lo psicologo), «d'» vor Diagnosen (`fragen.praep_de`), IT
Diagnosen mit Artikel unter `dativ`; Berufe nur mit sichtbar verschiedener weiblicher Form.
Die Excel unten gibt es nur für Deutsch; ihre Namen und Namensgruppen übernimmt das Einlesen aber auch in
FR und IT. Berufe, Krankheiten und Merkmale für FR/IT direkt in der YAML bearbeiten, danach
`node scripts/fakten-generator-sprachen-pruefen.mjs`. Kategorien nicht auflösen: Eine
echte Serie gibt jeder Altersgruppe drei Berufe aus **einem** Feld und drei Krankheiten aus
**drei** Arten. Fragen entstehen aus Satzvorlagen (`fragen`), dazu `namensgruppen`,
`dativ`, `nicht_attributiv`. Zuletzt gezogene Namensgruppen merkt sich der Browser und nimmt
sie erst wieder, wenn die anderen durch sind (bei 69 Gruppen: 13 Sets ohne Wiederholung) –
je mehr Gruppen, desto mehr Abwechslung. `scripts/fakten-listen-auslesen.py` liest Wörter aus den PDFs,
überschreibt die YAML aber nicht. Die Kategorien sind freigegeben (November 2026). Alle drei
Sprachen haben rund 80 Einträge je Liste (Berufe, Krankheiten, Merkmale); Namen und
Namensgruppen sind in allen drei Sprachen gleich (243 Namen, 69 Gruppen) - neue Namen in allen drei Dateien ergänzen.

**Pflege per Excel** (eigene Datei, nicht die Textmappen): `ncwiki-wortliste-fakten-generator.xlsx`,
immer frisch unter *Releases → Textmappen* (https://github.com/Kroeppster/nc-wiki/releases/download/textmappen/ncwiki-wortliste-fakten-generator.xlsx).
Ein Blatt je Liste (Namensgruppen, Einzelne Namen, Berufe, Krankheiten, Merkmale, Dativ-Plural), dazu
„Anleitung“ und „Übersicht“ (zählt per Formel mit, ob die Mindestmengen erreicht sind). Bearbeiten,
speichern, in `redaktion/` hochladen (Dateiname beginnt mit `ncwiki-wortliste`): `wortliste-einlesen.yml`
prüft die Datei mit `scripts/wortliste.py` und eröffnet einen Pull Request mit Bericht (neu / entfernt /
Hinweise). **Bei einem Fehler** wird nichts übernommen und kein Pull Request eröffnet; der Lauf wird rot,
seine Zusammenfassung nennt jeden Fehler mit Blatt und Zeile (zu wenige Wörter, Wort doppelt, weibliche oder
männliche Berufsform fehlt, Zeichen `< > & { }`). Mindestmengen: 15 einzelne Namen; mindestens 5 Berufsfelder mit je
mindestens 3 Berufen; mindestens 3 Krankheits-Arten und 15 Krankheiten; mindestens 15 klein geschriebene
Merkmale. Die Excel ersetzt die **ganze** Liste (Schnappschuss); beruht sie auf einem älteren Stand der
Liste, warnt der Bericht. Ersetzt werden nur die Wortlisten-Blöcke – Erklärkommentar, Altersgruppen und
Fragevorlagen bleiben. Ein neues Berufsfeld oder eine neue Art entsteht, indem man einen neuen Namen
einträgt (kurz, klein, ohne Leerzeichen; «Technik und Bau» wäre ein NEUES Feld `technik_und_bau`, darum
die Auswahlliste benutzen). Lokal: `python3 scripts/wortliste.py ausgeben` bzw. `einlesen DATEI [--probe]`;
nach Änderungen am Skript `python3 scripts/wortliste-pruefen.py`.

### Figuren-Generator

Braucht keine Datendatei, Beschriftungen in `i18n` (Präfix `fig_`). Jede **Serie** würfelt
zuerst ihren Stil (Ecken, Zackigkeit, Grösse, Bauart frei/Nabe/Band), die 18 Figuren folgen
ihm – sonst sähen alle Serien gleich aus. Drei **Schwierigkeitsstufen** (Auswahl im
Lern-Generator, `STUFEN` und `serienstil` im Skript): «mittel» ist der an den echten Serien
gemessene Stand, «leicht» nimmt markante Umrisse und ungleich grosse Felder, «schwer»
glatte Kiesel mit fast gleich grossen Feldern. Die Stufen sind an diesen Massen gemessen,
nicht an Menschen geeicht. (Die Fakten haben dieselben drei Stufen, ohne eigene Wortlisten:
Namen, Altersabstand, Diagnosen je Gruppe und Ablenker – Tabelle im Kopf von
`fakten-generator.html`.) Messen statt schätzen:
`python3 scripts/figuren-vergleichen.py 30 [--original <PDF>] [--stufe=leicht|schwer]` (braucht `pymupdf numpy
scipy pillow`; das offizielle Beispiel-PDF von swissuniversities liegt nicht im Repo).
Vor Änderungen am Zeichnen den Kommentarkopf in
`layouts/partials/bausteine/figuren-generator.html` lesen – dort stehen die bisherigen
Fehler (doppelte Clip-Kennungen, zerfallende Felder, getrennt geglättete Konturen,
Buchstaben im Schwerpunkt, Logo als Figur mitgemessen).

### Alpha-Seite

`content/de/alpha/` ist die Werkbank für neue Funktionen: passwortgeschützt, nirgends
verlinkt, in allen drei Sprachen (`content/de|fr|it/alpha/`). Pro Funktion ein Abschnitt, der sagt, was zu beurteilen ist.
Aktuell dort: die Generatoren für «Objekte im Raum» und den Konzentrationstest. Freigegebene Funktionen verschwinden von hier; ihre Prüfungen laufen auf der echten Seite (Auswertungs-Tools und Kamera-Labor auf «Testsimulationen», Lern-Generator auf «Figuren & Fakten lernen»).

**Objekte-im-Raum-Generator** (Baustein `raum-generator`, `layouts/partials/bausteine/raum-generator.html`,
Skript `assets/js/bausteine/raum-generator.js`): würfelt Aufgaben mit einem Glaswürfel in drei Stufen
(`STUFEN` im Skript). Dreizehn Bauarten (`BAUARTEN`): verstreute Kleinteile (`KLEIN`: Schraube, Spritze, Knochen …,
berühren sich nachgerechnet nie), ganze Gegenstände (`GEGENSTAENDE`), Gefässbaum, Drähte, Bauklötze,
Buchstabenklötze, Metallkugeln und frei geformte Objekte. Blickwinkel, Glas, Grauwerte und Füllung des
Würfels sind an unseren Serien ausgemessen (Dezember 2026, 219 Bilder); nur Graustufen.
- **Antworten:** Zuerst werden fünf Bewegungsfolgen mit fünf verschiedenen Endlagen gezogen, dann wird
  ausgelost, welche stimmt. Nie umgekehrt: Baut man die falschen der richtigen nach, verrät sie sich durch
  Gemeinsamkeiten (früher 60 % Treffer ohne Bilder, blind geraten sind es 20 %).
- **Objekt:** aus mehreren Zufallslagen die übersichtlichste, dann genau in den Würfel eingepasst. Sieht eine
  falsche Antwort wegen Symmetrie gleich aus wie die richtige, kommt ein neues Objekt.
- **Code** auf dem Blatt = Startwert und Stufe, ergibt dasselbe Set wieder. Änderungen an Würfelreihenfolge,
  Bauarten oder Stufen machen alte Codes ungültig.
- **Bilder:** eigener WebGL-Shader ohne 3D-Bibliothek, doppelt so gross gezeichnet und verkleinert; auf
  langsamen Geräten automatisch gröber.
- **Pfeile** wie in der Anleitung des Testhefts: → die linke Seite kommt nach vorne, ← die rechte, ↓ die obere,
  ↑ die untere.

Prüfung: `scripts/raum-generator-pruefen.mjs` (auch nachts im Prüfstand): Pfeilrichtung, 900 nachgerechnete
Aufgaben, Raten ohne Bilder, Bedienung und Druck in DE/FR/IT, Fehlerfälle.
Ist sie freigegeben, wandert der Baustein auf die echte Seite.

**Konztest-Generator** (Baustein `konztest-generator`, `layouts/partials/bausteine/konztest-generator.html`,
Skript `assets/js/bausteine/konztest-generator.js`): würfelt einen Konzentrationstest aus einer
Zeichenfamilie und einer Regel (`FAMILIEN` im Skript: Fahnen, Säulen, Waagen, Treppen, Häuser, je drei bis fünf
Regeln; Regeltexte `kg_regel_…` in `i18n`). **Bewusst keine Zeichen des privaten Formatierungstools** –
neue Familien nur, wenn es sie dort nicht gibt. Zwei Arten von Regeln: nur das Zeichen
selbst (`ziel`) oder zusammen mit dem nächsten Zeichen rechts (`paar`, in drei von vier Tests – so sind 17 unserer 23
Konztests aufgebaut; das letzte Zeichen einer Zeile ist dann nie ein Ziel). Jede Zeile hat genau 10 Ziele (wie unsere Serien);
ein Code auf dem Blatt erzeugt denselben Test wieder. Am Computer steht eine Zeile ganz nebeneinander, auf Tablet
und Handy wird sie umbrochen (20 bzw. 10 Zeichen), gezählt wird gleich. Gedruckt: Anleitung mit Beispielzeile, Testseite im Raster der echten
Konztests in Magenta, Lösungsblatt mit Kästchen – dieses PDF liest «Konzentrationstest auswerten» als
eigenen Konztest. Jedes Zeichen muss ein zusammenhängender Fleck sein, mittig im Feld (das Kameratool
findet die Spalten über die Mitte der Zeichen). Prüfung: `scripts/konztest-generator-pruefen.mjs`
(auch nachts im Prüfstand).

### Antwortbogen auswerten

Ein Foto des ausgefüllten Antwortbogens einer Testsimulation wird im Browser gelesen und mit
den Lösungen verglichen – das Foto verlässt das Gerät nicht. Das Verfahren ist das des
Formatierungstools (`werkzeug/auswertung.py`), nach JavaScript übertragen
(`layouts/partials/bausteine/antwortbogen-auswertung.html`, Kommentarkopf lesen; die Skripte aller Auswertungs-Bausteine liegen gleichnamig unter `assets/js/bausteine/*.js`; das
Gemeinsame – Bild, Laden, PDF, Live-Kamera – steht in `bausteine/bild-lesen.html`). Die
**Live-Kamera** sucht die vier schwarzen Ecken schon im Sucher und löst selbst aus, sobald
der Bogen ruhig liegt; wo sie nicht geht, bleibt «Foto aufnehmen» (Kamera-App). Beim Auslösen
macht sie, wo der Browser es kann (Chrome auf Android), ein richtiges Foto; sonst (iPhone,
Firefox …) nimmt sie bis zu fünf Videobilder in höchstens 2,5 s, richtet sie aufeinander aus
(5 × 5 Kacheln, affine Abbildung) und mittelt sie – weniger Rauschen, feine
Bleistiftstriche bleiben (`stapeln` in `bild-lesen.html`; geprüft in `antwortbogen-pruefen.mjs`).
Das Ergebnisbild zeigt standardmässig eine **Scan-Ansicht** (gerade gerückt, Papier weiss,
`scan` in `bild-lesen.html`); «Originalfoto zeigen» schaltet aufs Foto um. Gelesen wird immer
im Originalbild. Alle
Testsimulationen seit 2022 haben denselben Bogen. Die Lösungen stehen in
`data/antwortbogen.yaml` und werden **nicht von Hand** gepflegt: Für eine neue
Testsimulation das Lösungs-PDF wie gewohnt hochladen, in `scripts/antwortbogen-loesungen.py`
eintragen und `python3 scripts/antwortbogen-loesungen.py --schreiben` laufen lassen (bricht
ab, wenn nicht genau 144 Lösungen gefunden werden). Für Simulationen, die nicht auf der Website
stehen, gibt es «Eigener Lösungsschlüssel»: das Lösungs-PDF aus dem Tool (oder ein Foto der
Lösungsschlüssel-Seite) wird wie ein ausgefüllter Bogen gelesen, die schwarzen Kästchen sind
die Lösungen; Zeilen ohne Kästchen zählen nicht. Auch die Generatoren (Figuren, Fakten, Objekte im Raum) drucken Antwortbogen und Lösungsschlüssel in diesem grossen Format (`grosserBogen` in `bausteine/ems-heft.html`, Masse aus `ems.typ`; bis 18 Aufgaben, sonst der kleine Bogen) – ausgefüllt wird die Spalte des Untertests, und der Schlüssel des Sets lässt sich hier hochladen. Hat ein solches PDF nur eine kurze Liste (die Tabelle einer einzelnen Serie, «1 B … 18 D»), gilt zuerst der Bogen dahinter – sonst landete die Serie in der Spalte «Muster zuordnen». **Übungsserie (eine Spalte)**: Untertest und Serie wählen, ausgewertet wird nur die Spalte dieses Untertests. Die Lösungen stehen in `data/uebungsserien-loesungen.yaml` (nur die der Seitensprache kommen in die Seite), erzeugt von `python3 scripts/loesungen-vereinheitlichen.py <ordner> --nur-daten` aus den Lösungs-PDFs, **nie von Hand**. PDFs öffnet pdf.js aus
`static/vendor/pdfjs/` (bewusst nicht von einem CDN: nichts soll das Gerät verlassen; beim
Aktualisieren beide `.mjs` aus dem npm-Paket `pdfjs-dist` ersetzen). Markiert wird am EMS mit **Bleistift, ein schräger Strich je Kästchen**
(Anleitung oben auf dem Bogen), nicht mit Kreuzen. Gemessen wird deshalb abgestufte Dunkelheit
statt «Tinte ja/nein», mit Schwellen aus dem Foto selbst (Grundrauschen) – bewusst anders als im
Formatierungstool, wo ein feiner Bleistiftstrich im Foto oft ganz herausfiel. Nach Änderungen am Lesen:
`python3 scripts/antwortbogen-testbilder.py /tmp/ab` (Testfotos mit bekannten Bleistiftstrichen) und
`node scripts/antwortbogen-pruefen.mjs /tmp/ab`.

### Konzentrationstest auswerten

Wie der Antwortbogen, aber nach dem Verfahren von `werkzeug/konztest_auswertung.py`: Der Bogen
hat keine Passermarken, das Raster der 1600 Zeichen selbst dient als Marke (Flecken in
Magenta → Gitter → Lage über die Ähnlichkeit gleicher Zeichen → Abbildung → Tinte je Zeichen).
Gezählt wird nach der Anleitung: richtig minus falsch markiert minus ausgelassene Zielzeichen
vor dem letzten markierten (Rohwert); ein violetter Balken zeigt dieses letzte. Ein Tippen aufs Bild schaltet eine Markierung um.
Tinte je Zeichen: wie viel dunkler als das Papier gleich daneben (so stören Schatten nicht), minus
was dasselbe Zeichen ohne Markierung an derselben Stelle hat. Die Schwelle «markiert» ergibt sich je
Bild aus den Werten selbst; heben sich die Striche nicht klar ab (zu viele Zweifelsfälle, Spiegelung),
kommt die Bitte um ein neues Foto statt eines unsicheren Ergebnisses.
Partial `layouts/partials/bausteine/konztest-auswertung.html`. Raster, Lage und Lösung aller
Konztests der Webseite mit Lösungsblatt stehen in `data/konztest.yaml`, erzeugt von
`python3 scripts/konztest-loesungen.py --schreiben`: Testseite zeichnen, die 40 × 40 Zeichen
als Flecken finden, gleiche Zeichen zu Klassen zusammenfassen; im Lösungsblatt die
ausgefüllten Kästchen suchen und aufs Raster legen. Prüfungen: 40 × 40 gefunden, Lösung
eindeutig, «10 je Zeile» wo vorgegeben, und die Regelprobe (jede Regel hängt nur vom Zeichen
und einem Nachbarn ab). Ein neuer Konztest kommt in die Liste `KONZTESTS` im Skript, seine
Nummer auf Französisch und Italienisch in `NUMMERN` (die französischen Serien 2025 sind um eins
verschoben: FR S02 = DE S03; das Skript prüft jedes Blatt gegen das deutsche). Nicht
dabei: Testsimulation 2024 und 2025 (kein Lösungsblatt auf der
Webseite), 2025 S18 (Zeichen berühren sich), 2021 S03 (Kästchen von Hand, nicht eindeutig), 2022 S02 (Zeichen schwarz gedruckt – ein
Konztest hat die Zeichen immer in Farbe; hochgeladene schwarz gedruckte lehnt die Seite ab). **Eigener Konztest:** In der Auswahl
«Eigener Konztest» Aufgabe und Lösungsblatt als PDF hochladen (eine Datei oder zwei); der
Baustein `konztest-lesen.html` liest sie mit demselben Verfahren im Browser und merkt sie sich
im Browser. Ändert sich das Verfahren, beide anpassen – `scripts/konztest-pruefen.mjs`
vergleicht Browser und Skript an PDFs der Webseite. Prüfen: `python3
scripts/konztest-testbilder.py /tmp/kt` und `node scripts/konztest-pruefen.mjs /tmp/kt`
(aus dem Repo-Ordner).

---

## 12. Mitgliederbereich

`content/<sprache>/mitglieder/` – nicht im Menü, beim Veröffentlichen mit Passwort
verschlüsselt (StatiCrypt, `scripts/encrypt-protected-pages.mjs`).

### Was der Schutz leistet

Er hält Suchmaschinen und Zufallsbesuche fern, ist aber **kein Login**: ein gemeinsames
Passwort; die verschlüsselte Seite ist öffentlich und kann offline durchprobiert werden;
**verlinkte PDFs sind nicht geschützt** (wer die Adresse kennt, kann sie laden). Also nur
Internes ohne Schadenspotenzial – keine Personendaten, Kontoauszüge, Bewerbungen.

### Neue geschützte Seite

Wie jede Seite, zusätzlich `geschuetzt: true` im Kopf (in allen drei Sprachen). Das setzt
`noindex`, nimmt die Seite aus Suche, Sitemap und RSS und verschlüsselt sie. PDF-Liste:
`download_ordner: "downloads/mitglieder"`.

### Passwort

- Gilt **zwei Stunden** ab dem letzten Aufruf, für alle Mitgliederseiten und Sprachen
  (`MERKDAUER_MINUTEN` in `scripts/passwort-vorlage.html`). Im Browser liegt ein gesalzener
  Prüfwert, nicht das Passwort. Abmelden: `?staticrypt_logout` an die Adresse hängen.
- **Ändern:** *Settings → Secrets and variables → Actions →* `MITGLIEDER_PASSWORT` →
  neues Passwort (mindestens 16 zufällige Zeichen) → danach *Actions → Deploy Hugo site
  to GitHub Pages → Run workflow*. Neues Passwort in den Passwort-Manager und an die
  Mitglieder. Das `SALZ` im Skript bleibt.
- **Bau rot mit „Kein Passwort gesetzt“:** Secret fehlt – der Bau bricht absichtlich ab,
  statt unverschlüsselt zu veröffentlichen. Bei Pull Requests nur Warnung.
- Lokal: `npm run build && STATICRYPT_PASSWORD='test' npm run schuetzen`, Ergebnis in
  `public/mitglieder/`.

---

## 13. Formulare

Die Website hat keinen Server; Formulare laufen über **Formhook** (formhook.app, Daten bei
Hetzner in Deutschland, Gratis-Tarif: 5 Formulare, 250 Einsendungen pro Monat). Die Adressen
stehen in **`data/formulare.yaml`** – eine neue Adresse nur dort eintragen.

| Formular | Wo | Formhook-Formular | geht an | Datei |
| --- | --- | --- | --- | --- |
| Kontakt | `/kontakt/` | «Kontakt» | PR | `layouts/partials/contact-form.html` |
| Mitmachen (Anmeldung) | `/ueber-uns/mitmachen/` | «Mitmachen» | Präsidium | `layouts/partials/mitmachen-form.html` |
| Erfahrungsbericht | `/ems/erfahrungsberichte/bericht-einreichen/` | «Erfahrungsbericht» | IT | `layouts/partials/experience-form.html` |
| Fehler melden | Übungsserien (Übersicht und Unterseiten) | «Fehler melden» | QK | `layouts/partials/report-error-general.html` |
| Sponsoring-Anfrage | `/unterstuetzer-innen/sponsoren/` | «Sponsoring» | Finanzen | `layouts/partials/sponsoring-form.html` |

**Wer bekommt was:** Formhook schickt jede Einsendung per E-Mail an die Adresse des Kontos
(Gmail des Vereins). Eine eigene Empfängeradresse je Formular gibt es im Gratis-Tarif nicht;
Gmail-Filter nach Formularname leiten an die zuständige Person weiter. In Formhook je
Formular: E-Mail-Benachrichtigung an, «Erlaubte Origins» `https://kroeppster.github.io`,
`https://nc-wiki.ch`, `https://www.nc-wiki.ch`, Turnstile aus (es lädt sonst ein Skript von
Cloudflare bei allen Besucher*innen). Formhook löscht nie von selbst: erledigte Einsendungen
ab und zu im Dashboard löschen.

**Spamschutz:** Jedes Formular hat ein für Menschen unsichtbares Feld `_gotcha`. Füllt ein
Roboter es aus, schickt die Website nichts ab, zeigt aber «Danke» an.

**Erfahrungsberichte kommen per E-Mail:** jede Einsendung mit allen Feldern und zusätzlich
`dateiname` (Pfad im Repo, im Ordner der Sprache, in der das Formular ausgefüllt wurde) und
`dateiinhalt` (die fertige Datei mit den Zwischentiteln dieser Sprache). Bericht prüfen,
dann anlegen: im Web-Editor unter «Erfahrungsberichte» der Sprache einen neuen Eintrag mit
den Feldern aus der Mail, oder auf GitHub mit «Add file» unter dem Pfad aus `dateiname` und
dem Inhalt aus `dateiinhalt`. Wer «Früher» als Jahr wählt, bekommt keinen Eintrag `jahr:` –
ohne Jahr erscheint der Bericht nicht in der Übersicht, also nachfragen und ergänzen. Vor
dem Anlegen ist nichts öffentlich.

Das Senden im Hintergrund erledigen `layouts/partials/formular-senden.html` (Kontakt,
Mitmachen, Sponsoring), ein Skript in `experience-form.html` und eines in
`layouts/partials/footer.html` (Formulare mit der Klasse `report-error`). Ein neues
Formular an neuer Stelle ist ein Entwickler-Schritt; danach Datenschutzerklärung
(Abschnitt Formulare) und `scripts/verhalten-pruefen.mjs` ergänzen.

---
## 14. Einstellungen in hugo.toml

Unter `[params]`:

| Feld | Wirkung |
| --- | --- |
| `ems_exam_date = '2027-07-09T08:00:00+02:00'` | Ziel des Countdowns auf der Startseite (Zeitzone Pflicht). Ist der Termin vorbei, verschwindet der Countdown, und der Bau warnt, bis das nächste Datum eingetragen ist. Der Text über dem Countdown übernimmt das Datum von hier: Steht darin `{datum}` (Textmappe, Startseite, «Countdown»), wird es ausgeschrieben eingesetzt. Zeitstrahl, Q&A und die Seite «EMS» nennen das Datum eigens – dort von Hand anpassen. |
| `google_analytics_id` | Google Analytics; leer = aus |
| `google_site_verification` | Bestätigung für die Google Search Console (steht auf der Startseite); leer = keine |
| `social_instagram`, `social_discord`, `social_linkedin` | Knöpfe in der Fusszeile; leer = kein Knopf |
| `hinweis_fenster` | Fenster beim ersten Besuch (Text: `alpha_notice_…` in `i18n`); `false` = aus, `true` = erscheint einmal pro Browser |
| `newsletter_url` | Schalter für den Newsletter: leer = verborgen (kein Block in der Fusszeile, kein Knopf auf der Startseite, Newsletter-Seiten nicht in Suche und Sitemap); gesetzt (z. B. `'/newsletter-einschreiben/'`) = live. Siehe `docs/NEWSLETTER-BREVO.md` |

Google Analytics lädt **nur**, wenn im Cookie-Banner „Akzeptieren“ gewählt wurde. Der Link
„Cookie-Einstellungen“ unter „Rechtliches“ öffnet den Banner wieder; „Ablehnen“ schaltet
Analytics sofort ab und löscht dessen Cookies (Link erscheint nur mit `google_analytics_id`). Texte
des Banners: `i18n`, Präfix `cookie_`.

### llms.txt für KI-Assistenten

`/llms.txt` und `/llms-full.txt` (dazu `/fr/…` und `/it/…`) beschreiben die Website für
KI-Assistenten wie ChatGPT, Claude oder Perplexity (Vorschlag von llmstxt.org, kein fester
Standard; ob die grossen Anbieter die Datei lesen, ist nicht bestätigt). Hugo baut beide bei
jedem Veröffentlichen neu, **nichts von Hand pflegen**: `llms.txt` = Kurzbeschreibung und alle
öffentlichen Seiten mit ihrer Beschreibung aus dem Seitenkopf, `llms-full.txt` = der ganze Text
aller öffentlichen Seiten, dazu Häufige Fragen und Uni-Angaben aus `data/`. Einleitung = Starttext
der Startseite. Feste Texte: `i18n`, Präfix `llms_`. Vorlagen: `layouts/index.llms.txt`,
`layouts/index.llmsfull.txt`, Auswahl und Reihenfolge der Seiten
`layouts/partials/llms/seiten.html`; eingeschaltet in `hugo.toml` (`[outputs]`). Geschützte
Seiten, `noindex` und verborgene Newsletter-Seiten fehlen wie in der Sitemap.
`scripts/ausgabe-pruefen.py` prüft vor jedem Veröffentlichen, dass alle Links darin stimmen.
Wirkt erst richtig nach dem Umzug auf nc-wiki.ch (gesucht wird `nc-wiki.ch/llms.txt`).

---

## 15. Feste Texte (i18n)

`i18n/de.yaml`, `fr.yaml`, `it.yaml` enthalten alle Texte, die nicht zu einer Seite
gehören: Knöpfe, Formulare, Cookie-Banner, Ansagen, Beschriftungen. Links steht der
Schlüssel, rechts der Text; **alle drei Dateien haben dieselben Schlüssel**. Einen Text
immer in allen drei Dateien ändern. Ein neuer Schlüssel wirkt nur, wenn er in `layouts/`
auch benutzt wird.

---

## 16. Design: Farben, Schrift, Logo, Abschnittsliste

### Farben

Alles in `assets/css/style.css`, oben als Variablen. Es gibt **zwei Paletten**: `:root{…}`
(hell) und `:root[data-theme="dark"]{…}` (dunkel) – eine Farbänderung immer in beiden.

- `--color-signal` ist die Link- und Markenfarbe, `--color-btn-bg` der Hintergrund
  gefüllter Knöpfe. Im Dunkelmodus unterscheiden sie sich absichtlich (heller Text-Link,
  aber genug Kontrast für weisse Knopfschrift) – beide anpassen.
- `--cta-from`/`--cta-to` und `--color-avatar-0…5` stehen nur hell, weil weisser Text
  darauf steht – nie zu hell machen.
- Tiefe: `--shadow-sm|md|lg`, `--glow-*`, `--band-*`, `--color-section-alt`. Schatten sind
  im Dunkelmodus kräftiger.
- Vor jeder Farbänderung Kontrast prüfen („WCAG contrast checker“): Text 4.5 : 1,
  grosse Überschriften 3 : 1, in beiden Modi.

### Schrift

**Poppins** (Überschriften) und **Inter** (Text), selbst ausgeliefert aus `static/fonts/`
(nicht von Google geladen – Datenschutz). Lizenz: SIL Open Font License, der Text
liegt als `static/fonts/OFL.txt` daneben und muss mit den Dateien mitkommen. Austauschen: `.woff2` dort ablegen **und** den
`@font-face`-Block sowie `--font-display`/`--font-body` anpassen, dazu die drei
`rel="preload"`-Zeilen in `layouts/partials/head.html` (sonst springt die Seite beim
Schrifttausch).

### Logo und Favicon

Logo: `static/images/logo.webp` (Kopfzeile, Hero, Marken-Band; 28 KB, aus der Quelldatei
`logo.svg` erzeugt, die mit 214 KB zu gross zum Anzeigen ist). Es ist dunkel gezeichnet und
wird im Dunkelmodus und im dunklen Band per Filter weiss (`--logo-filter`,
`.brand-band-logo`). Ein mehrfarbiges neues Logo braucht dafür eine eigene Lösung.
Favicon (`static/favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`) wird nicht
automatisch erzeugt – bei neuem Logo mit einem Bild- oder Favicon-Werkzeug neu machen und
unter denselben Namen hochladen.

### Abschnittsliste („Auf dieser Seite“)

Entsteht automatisch aus den `##`-Überschriften (erst ab zwei) und den Überschriften aus
Vorlagen (Uniguide-Seiten, Q&A, Simulationsmodus, Download-Kasten). Hugo füllt sie schon
beim Bauen (`layouts/partials/abschnitte.html`), damit nach dem Laden nichts springt; eine
neue Vorlagen-Überschrift braucht dafür eine `id` und muss in `single.html`/`list.html`
vorab erzeugt werden (siehe `vorlagen-html`). Ab 1100 px rechts neben
dem Text, darunter zugeklappt über dem Text. Code: `layouts/partials/seiten-uebersicht.html`,
Raster `.seite-raster`/`.mit-liste` in `single.html`/`list.html`, Beschriftung
`auf_dieser_seite`. Nicht zurückbauen zu: Block zwischen Titel und Text, Leiste erst beim
Scrollen, waagrechte Scroll-Reihe. Das Skript wartet auf `DOMContentLoaded`, baut die Liste
aus allen Überschriften neu auf, holt sich Platz aus dem Seitenrand (`--rand-ausbruch`) und
braucht `--sprung-abstand`/`--kopf-hoehe`, damit Sprungziele nicht unter der Kopfzeile
landen.

---

## 17. Einen ganzen Bereich löschen

- `_index.md` und alle Seiten darunter löschen, **in allen drei Sprachen**. Der Menüpunkt
  verschwindet mit.
- Der Bau wird rot, solange noch Links auf den Bereich zeigen – die Stellen anpassen.
- PDFs und Bilder unter `assets/` bzw. `static/` werden nicht mitgelöscht.
- Alternativ in der Textmappe: Titel und alle Texte mit `!Löschen!` markieren.

---

## 18. Automatisierungen (GitHub Actions)

| Workflow | Wann | Was |
| --- | --- | --- |
| `hugo.yml` | jede Änderung an `main`, jeder Pull Request | bauen, geschützte Leerzeichen setzen (`scripts/typografie.mjs`: FR vor ! ? : ;, DE in «z. B.», Daten, CHF), Suche (Pagefind), interne Links prüfen (bricht ab), Mitgliederbereich verschlüsseln, PDF-Titel setzen (`scripts/pdf-angaben.py`), fertige Website prüfen (`scripts/ausgabe-pruefen.py`: Adressen ohne Projektpfad, Titel/Beschreibung/h1/Sprache, geschützte Seiten verschlüsselt und nirgends im Klartext; bricht ab), veröffentlichen (nur `main`) |
| `links-extern.yml` | einmal pro Woche, von Hand (*Run workflow*) | Links auf fremde Websites prüfen; rot, wenn einer kaputt ist (ändert nichts an der Website) |
| `pruefstand.yml` | jede Nacht, von Hand (*Run workflow*) | bauen und die Website im Browser durchklicken (`scripts/verhalten-pruefen.mjs`, `seiten-pruefen.mjs`, `antwortbogen-pruefen.mjs`, `konztest-pruefen.mjs`); rot, wenn etwas nicht tut, was es soll (ändert nichts an der Website) |
| `textmappen.yml` | jede Änderung an `main` | frische Textmappen und Wortliste ans Release „Textmappen“ |
| `texte-einlesen.yml` | Mappe in `redaktion/` hochgeladen | einlesen, probeweise bauen, Pull Request mit Bericht |
| `wortliste-einlesen.yml` | `ncwiki-wortliste*.xlsx` in `redaktion/` hochgeladen | prüfen, einlesen, probeweise bauen, Pull Request mit Bericht; bei Fehlern kein Pull Request, Lauf rot |
| `neue-saison.yml` | von Hand (*Run workflow*) | Saisonwechsel als Pull Request |

Ein fehlgeschlagener Bau nimmt die Website nicht offline; es bleibt die letzte gute
Fassung. Hugo-Version: in `hugo.yml` fest eingetragen – beim Erhöhen auch lokal testen.

---

## 19. Die Website prüfen

**Ohne eigenen Rechner:** Der Ablauf «Prüfstand» baut die Website jede Nacht und klickt
sie in einem Browser durch (Dunkelmodus, Sprachwahl, Suche, Formulare, Simulationsmodus,
Auswertungs-Tools). Ist er rot, steht im Log des roten Schritts eine Zeile mit «FEHLT».
Von Hand starten: *Actions → Prüfstand → Run workflow*. «Externe Links prüfen» geht einmal
pro Woche alle Links auf fremde Websites durch; ist er rot, nennt er den toten Link und
die Seite, auf der er steht. Was folgt, ist nur für die Arbeit am eigenen Rechner.

Der Bau prüft interne Links und die fertige Website (`scripts/ausgabe-pruefen.py`, siehe
Kopf der Datei) selbst. Zusätzlich gibt es Prüfskripte (lokal, mit gebauter
Seite unter `public/`):

```bash
npm run build
npx http-server public -p 8099 -s &
BREITEN=1280,768,390 MODI=light,dark node scripts/seiten-pruefen.mjs  # Layout, Kontrast, Bilder
python3 scripts/struktur-pruefen.py                                  # Duplikate, unerreichbare Seiten, tote Links
python3 scripts/ausgabe-pruefen.py public                            # Adressen, Titel, h1, Sprache (wie im Bau)
npx pagefind --site public && node scripts/verhalten-pruefen.mjs     # Bedienung, Formulare (Formhook abgefangen)
node scripts/fakten-generator-pruefen.mjs                            # 150 Sets + PDF
node scripts/fakten-generator-sprachen-pruefen.mjs                    # FR/IT-Sets + Druck
node scripts/figuren-generator-pruefen.mjs                           # 12 Sets + PDF
node scripts/raum-generator-pruefen.mjs                              # Objekte im Raum: Pfeile, Lösungen, Druck
python3 scripts/antwortbogen-testbilder.py /tmp/ab && node scripts/antwortbogen-pruefen.mjs /tmp/ab  # Antwortbogen-Fotos
python3 scripts/konztest-testbilder.py /tmp/kt && node scripts/konztest-pruefen.mjs /tmp/kt              # Konztest-Fotos
ADRESSE=http://127.0.0.1:8123/fr node scripts/antwortbogen-pruefen.mjs /tmp/ab        # (fr/it: dieselben Prüfungen)
python3 scripts/texte-mappe-pruefen.py                               # Textmappen
python3 scripts/wortliste-pruefen.py                                 # Wortliste (Excel)
node scripts/editor-rundlauf.mjs                                     # Web-Editor
```

Anderer Port: `ADRESSE=http://127.0.0.1:8123` davor. Erwartet: genau 15 unerreichbare
Seiten (Mitgliederbereich, Alpha und die drei Seiten «Anmeldung bestätigt»; ist der
Newsletter ausgeblendet, `newsletter_url` leer, zusätzlich die sechs Seiten
«Einschreiben»/«Abmelden», also 21). Eine neue Prüfung zuerst an einem echten, bekannten
Fehler testen und Fehlalarme abschalten – sonst liest sie bald niemand mehr.

---

## 20. Drittdienste und Zugänge

| Dienst | Wofür |
| --- | --- |
| GitHub Pages / Actions | Hosting und Automatisierung. Umzug auf `www.nc-wiki.ch`: vorbereitet, Schritt für Schritt in `docs/DOMAIN-UMZUG.md`. |
| Domain `nc-wiki.ch` | Registriert bei **Hostpoint**, DNS (Nameserver) bei **Servertown** – DNS-Einträge (Website, Brevo, Mail) also bei Servertown ändern, nicht im Hostpoint-Panel. Brevo-Einträge (DKIM, DMARC) seit Dezember 2026; dort nichts löschen. |
| Formhook | Formulare ([13](#13-formulare)) |
| Pages CMS | Web-Editor ([4](#4-web-editor-pages-cms-im-detail)) |
| Pagefind | Suche, läuft ganz im Browser |
| Google Analytics | nur nach Einwilligung |
| Instagram, Discord | nur Links |

**Zugänge gehören nie ins Repository** – auch gelöschte Dateien bleiben in der Geschichte
lesbar. Sie gehören in einen gemeinsamen Passwort-Manager des Vereins, mindestens:
Owner/Admins des Repos, `MITGLIEDER_PASSWORT`, Formhook-Login (welches Formular wozu,
Gmail-Filter zur Weiterleitung), Admins von Instagram/Discord, Registrar
und Zugang der Domain `nc-wiki.ch`, das Postfach `sponsoring@nc-wiki.ch`.

---

## 21. Wo hört „nur ausfüllen“ auf?

**Selbst machen:** alles, was sich als „Feld X in Datei Y auf Wert Z setzen“ beschreiben
lässt, wo Y eine der hier genannten Dateien ist.

**Hilfe holen** (jemand mit Hugo-/Web-Kenntnissen oder ein KI-Assistent mit Repo-Zugriff):

- neue Art von Seite, Abschnitt, Formular oder interaktivem Element;
- Änderungen unter `layouts/`, `assets/css/` oder `.github/workflows/`;
- neue Schrift, neues Favicon;
- alles, was mehrere Stellen gleichzeitig betrifft (Farbvariablen,
  `data/testablauf.yaml`, `data/subtests.yaml`).
