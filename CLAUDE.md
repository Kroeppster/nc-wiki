# NCWiki

Mehrsprachige Hugo-Website (statisch) für einen Schweizer Studierendenverein, der
kostenlose EMS-Vorbereitung (Eignungstest Medizinstudium) anbietet. Deutsch ist die
Standardsprache ohne URL-Präfix, Französisch liegt unter `/fr/`, Italienisch unter `/it/`.
Deploy auf GitHub Pages via GitHub Actions bei jedem Push auf `main`.

Live: https://kroeppster.github.io/nc-wiki/
Repo: `Kroeppster/nc-wiki`

## Befehle

```bash
npm install          # einmalig
hugo server -D       # lokaler Dev-Server, http://localhost:1313/
npm run build        # Produktions-Build: hugo --minify && pagefind-Suchindex
```

Hugo Extended wird gebraucht (Version siehe `.github/workflows/hugo.yml`), auf Windows via
`winget install Hugo.Hugo.Extended`.

Vor einem Commit immer lokal mit `hugo --minify` bzw. `hugo server -D` prüfen, dass der
Build fehlerfrei durchläuft — der CI-Workflow prüft zusätzlich interne Links und schlägt
sonst fehl.

## Struktur

| Ordner | Inhalt |
| --- | --- |
| `content/de\|fr\|it/` | Seiteninhalte, parallele Struktur pro Sprache. `_index.md` = Übersichtsseite eines Ordners, alle anderen `.md` = Einzelseiten. |
| `data/*.yaml` | Tabellarische Daten statt Hardcoding: `subtests.yaml` (Untertest-Liste), `unis.yaml`, `faq.yaml`, `sponsors.yaml`, `downloads.yaml`, `antwortbogen.yaml` (Lösungen der Testsimulationen für «Antwortbogen auswerten», erzeugt von `scripts/antwortbogen-loesungen.py`, nie von Hand), `uebungsserien-loesungen.yaml` (Lösungen der Übungsserien je Sprache für «Antwortbogen auswerten» → Übungsserie, erzeugt von `scripts/loesungen-vereinheitlichen.py … --nur-daten`, nie von Hand), `konztest.yaml` (Raster und Lösung aller Konztests der Webseite mit Lösungsblatt, erzeugt von `scripts/konztest-loesungen.py`; dasselbe Verfahren liest im Browser einen hochgeladenen eigenen Konztest, `layouts/partials/bausteine/konztest-lesen.html`). |
| `i18n/de\|fr\|it.yaml` | Feste UI-Texte (Buttons, Menüs, Labels) — jede neue UI-Zeichenkette in allen drei Dateien ergänzen. |
| `layouts/` | Templates: `_default/baseof.html` (Grundgerüst), `partials/` (header, footer, head, Formulare, Grids), `_default/list.html` + `single.html` (generisch für alle Bereiche), `index.html` (Startseite). |
| `assets/css/style.css` | Das ganze Design in einer Datei (geladen über `resources.Get` in `layouts/partials/head.html`); ursprünglich aus der HTML-Vorlage übernommen, seither erweitert. |
| `assets/js/bausteine/` | Die Skripte der Auswertungs-Tools (`bild-lesen.js`, `antwortbogen-auswertung.js`, `konztest-auswertung.js`, `konztest-lesen.js`), eingebunden von den gleichnamigen Partials unter `layouts/partials/bausteine/` (dort auch die Erklärung). Sie laufen beim Bauen durch Hugo (`resources.ExecuteAsTemplate`), `{{ i18n … }}` darin setzt die Texte je Sprache ein. |
| `archetypes/`, `docs/vorlage-*.md` | Copy-Paste-Vorlagen für neue Seiten (News, Erfahrungsbericht, Jahresbericht). |
| `scripts/playwright.mjs` | Lädt Playwright für alle Prüfstände (`*-pruefen.mjs`, Kamera-Labor): Umgebungsvariable `PLAYWRIGHT`, sonst das npm-Paket, sonst der bisherige feste Pfad. Playwright steht bewusst nicht in `package.json`. |
| `layouts/index.llms.txt`, `index.llmsfull.txt`, `partials/llms/` | `llms.txt` (Kurzbeschreibung + Seitenliste) und `llms-full.txt` (ganzer Text + FAQ + Uni-Angaben) für KI-Assistenten, je Sprache, automatisch aus den öffentlichen Seiten (Auswahl wie Sitemap). Texte `i18n` `llms_*`; Prüfung in `scripts/ausgabe-pruefen.py`. |
| `docs/STYLEGUIDE.md` | Schreibregeln für alle Texte (Anrede, Ton, Titel, Begriffe, Schreibweisen). |
| `docs/NEWSLETTER-BREVO.md` | Anleitung und Stand für den Newsletter mit Brevo. Einbau auf der Website live (`data/newsletter.yaml` = Brevo-Formular je Sprache, `layouts/partials/newsletter-form.html`, Seiten «Einschreiben»/«Abmelden»/«Anmeldung bestätigt»). `newsletter_url` in `hugo.toml` ist der Schalter: leer = alles Newsletter-Sichtbare verborgen. |
| `docs/DOMAIN-UMZUG.md`, `data/alte-adressen.yaml` | Umzug auf `www.nc-wiki.ch`: Anleitung (Vorbereitung, Umzugstag, Rückweg) und die Weiterleitungen von allen Adressen der alten WordPress-Website (`layouts/partials/alte-adressen.html` baut je Zeile eine Seite, bricht bei fehlender Zielseite ab; Rest über die Regeln `muster` in `layouts/404.html`). Prüfung in `scripts/verhalten-pruefen.mjs`. `scripts/umzug-pruefen.py` + Workflow «Umzug prüfen» (Knopfdruck, liest nur) sagt vor dem Umzug, was noch fehlt (DNS, Mail-Einträge, GitHub-Bestätigung), und danach, ob alles läuft; nach dem Umzug löschbar. |
| `docs/WARTUNG.md`, `docs/WARTUNG-DETAILLIERT.md` (+ `.fr.md`, `.it.md`) | Kurzanleitung (nur Alltag: Mappe, Web-Editor, News, PDF, Bild, Löschen) bzw. ausführliche Anleitung (alles andere) — dreisprachig; bei Änderungen an Navigation, Design, Formularen etc. alle Sprachfassungen mitpflegen. |
| `.github/workflows/hugo.yml` | Build + interner Link-Check laufen bei jedem PR gegen `main` und bei Push; **Deploy läuft nur bei Push auf `main`** (oder von Hand auf `main` gestartet), nie bei PRs. |
| `.github/workflows/pruefstand.yml`, `links-extern.yml` | Prüfstand: jede Nacht (und auf Knopfdruck) bauen und die Browser-Prüfstände laufen lassen (`verhalten-pruefen.mjs`, `seiten-pruefen.mjs`, `antwortbogen-pruefen.mjs`, `konztest-pruefen.mjs`, `konztest-generator-pruefen.mjs`, `raum-generator-pruefen.mjs`); ändert nichts an der Website. Externe Links: einmal pro Woche, getrennt von der Veröffentlichung (dort bremste die Prüfung jeden Lauf um rund zehn Minuten). |
| `scripts/pdf-angaben.py` | Setzt nach dem Bauen Titel, Sprache und Herausgeber in den PDF-Kopien in `public/` (Schritt «Set PDF titles» in `hugo.yml`, hält die Veröffentlichung nie auf). Titel aus Ordner und Dateiname, Namen aus `data/subtests.yaml`, `data/downloads.yaml`, `i18n/`. Die PDFs im Repo bleiben unverändert. |
| `scripts/downloads-release.py`, `params.downloads_release` in `hugo.toml` | Testsimulationen und Kursskript-Archiv liegen im Repo, die Website verlinkt sie aber auf GitHub-Releases (`layouts/partials/download-adresse.html`, Name mit `_fr`/`_it` je Sprache). Job «pdf-release» in `hugo.yml` gleicht die Releases vor jedem Deploy ab, `… links public` prüft die Links beim Bauen. Releases nie von Hand ändern. Siehe `docs/WARTUNG-DETAILLIERT.md` 2. |
| `.github/workflows/textmappen.yml` | Legt nach jedem Push auf `main` frische Textmappen und die Wortliste des Fakten-Generators an das GitHub-Release `textmappen` (bewusst nicht auf die Website). |
| `.pages.yml` | Web-Editor Pages CMS (app.pagescms.org). `settings.content.merge: true` nie entfernen (sonst verschwinden Menü & Co. beim Speichern). Nach Änderungen `node scripts/editor-rundlauf.mjs` (baut alles nach einem simulierten Speichern jeder Seite und vergleicht). Siehe `docs/WARTUNG-DETAILLIERT.md` 4. |
| `redaktion/`, `.github/workflows/texte-einlesen.yml` | Textmappen (Excel, eine je Sprache, `scripts/texte-*.py`): hochgeladen in `redaktion/` → Workflow liest ein und eröffnet einen PR. `redaktion/stand.json` = Stand/Bemerkungen, vom Workflow gepflegt. Ansicht-Blätter für Startseite, Team, Uniguide und Q&A (`texte_ansicht.py`, `texte_uniguide.py` → `data/unis.yaml` + `data/uniguide-spalten.yaml`, `texte_faq.py` → `data/faq.yaml`, `texte_zeitstrahl.py` → Zeitstrahl-Tabelle der Startseite). Änderungen am deutschen Team ziehen FR/IT automatisch nach (`texte_team.py`). Siehe `docs/WARTUNG-DETAILLIERT.md` 3; nach Änderungen an den Skripten `scripts/texte-mappe-pruefen.py`. |
| `scripts/wortliste.py`, `.github/workflows/wortliste-einlesen.yml` | Wortliste des Fakten-Generators (`data/fakten-generator/de.yaml`) als **eigene** Excel `ncwiki-wortliste-fakten-generator.xlsx` (nicht Teil der Textmappen): erzeugen/einlesen mit Prüfung (Mindestmengen, Duplikate), hochgeladen in `redaktion/` → Workflow prüft, liest ein, eröffnet einen PR (bei Fehlern kein PR, Lauf rot). Ersetzt nur die Wortlisten-Blöcke, der Erklärkommentar bleibt. Siehe `docs/WARTUNG-DETAILLIERT.md` 11; nach Änderungen `scripts/wortliste-pruefen.py`. Namen und Namensgruppen sind in DE/FR/IT gleich: Das Einlesen schreibt sie auch in `fr.yaml`/`it.yaml`. Übrige FR/IT-Wortlisten (mit `grammatik`) nur direkt in der YAML; Prüfung `scripts/fakten-generator-sprachen-pruefen.mjs`. |
| `scripts/kamera-labor/` | Kamera-Labor für «Antwortbogen/Konztest auswerten» mit Live-Kamera: `szene.py` rendert ein realistisches Handyvideo eines ausgefüllten Bogens (Wölbung, Zittern, Licht, Schatten, Handy-Bildverarbeitung, JPEG) samt Wahrheit, `lauf.mjs` spielt es in Chromium als Kamera ab (Android- und iPhone-Weg) und vergleicht, `batch.mjs` + `szenarien.json` = Standardsatz (~30 Min. Rechenzeit). Nach Änderungen an den Auswertungs-Tools (`layouts/partials/bausteine/bild-lesen.html`, `antwortbogen-auswertung.html`, `konztest-auswertung.html` und ihre Skripte unter `assets/js/bausteine/`) laufen lassen (zusätzlich zu `antwortbogen-pruefen.mjs`/`konztest-pruefen.mjs`). Zählt «still falsch» (gelesen ≠ Wahrheit ohne orange Markierung) als Fehler. `bilder.mjs` liest feste Bilder (Standbilder, ausgewertete Bilder der Läufe) mit zwei gebauten Ständen und vergleicht unsichere und still falsche Zeilen – ohne den Zufall der Live-Läufe; vor Änderungen an Schwellen damit den alten gegen den neuen Stand prüfen. |

## Konventionen

- Referenz-Design für neue Seiten/Komponenten: **ncwiki-new.ch** (Navigation, Team-Seite,
  Übungsaufgaben-Layout, Flip-Clock-Countdown wurden explizit danach nachgebaut).
- Texte schreiben wir nach `docs/STYLEGUIDE.md` (du-Anrede, Begriffe wie «Uniguide», «Häufige Fragen»,
  «Übungsserien», EMS statt NC, Genderstern, «Guillemets», Datum «9. Juli 2027»).
- Neue sichtbare Texte immer dreisprachig anlegen (`content/de|fr|it/...` bzw.
  `i18n/de|fr|it.yaml`) — nie nur Deutsch.
- Harte Links vermeiden, stattdessen Hugo-Funktionen: `relLangURL`, `.Site.Menus`,
  `.Parent` (für Zurück-Links zur Übersichtsseite). Im Seitentext interne Links als
  normale Markdown-Links schreiben (`[Uniguide](/ems/uniguide)`) – der Render-Hook
  `layouts/_default/_markup/render-link.html` macht daraus die Adresse in der richtigen
  Sprache und bricht den Build bei toten Links ab. **Kein `{{< ref >}}` und keine
  Shortcodes im Inhalt**: Der Web-Editor (Pages CMS) zerstört sie beim Speichern.
  Eingebettete Bausteine stattdessen als Code-Block ```` ```baustein ```` (siehe
  `render-codeblock-baustein.html`).
- Übungsaufgaben-Inhalte (`content/*/ems/uebungsaufgaben/` und zugehörige PDFs unter
  `assets/downloads/uebungsaufgaben/`) stehen unter CC BY-NC 4.0 — Lizenzhinweis nicht
  entfernen.
- Commit-Identität: Es ist bewusst keine globale Git-Identität gesetzt. Nach einem
  frischen Clone einmalig `git config --local user.name "..."` und
  `git config --local user.email "..."` setzen — danach genügen normale `git commit`
  ohne `-c`-Flags. `.git/config` ist nicht versioniert, die Angaben landen also nicht
  im Repo.
- Nach jedem Push den GitHub-Actions-Run per API prüfen (`.../actions/runs?per_page=1`),
  bis `conclusion: success`, bevor die Aufgabe als erledigt gilt.
