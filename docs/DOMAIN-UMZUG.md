# Umzug auf www.nc-wiki.ch

Anleitung, um die neue Website (bisher `kroeppster.github.io/nc-wiki`) unter der
Vereinsadresse **www.nc-wiki.ch** zu zeigen. Dort läuft bis dahin die alte
WordPress-Website.

> **Hier nie Passwörter oder Zugangsdaten eintragen** – das Repository ist öffentlich.

**Wer:** eine Person mit Zugang zu **Servertown** (Plesk, dort liegt das DNS) und zu den
Einstellungen des GitHub-Repos. Hostpoint braucht es nicht: Dort ist die Domain nur
registriert.
**Dauer:** Vorbereitung 20 bis 30 Minuten, Umzugstag 30 Minuten plus Wartezeit.

## Stand

- [x] Weiterleitungen von allen alten Adressen (`data/alte-adressen.yaml`)
- [x] Website mit der neuen Adresse durchgebaut und geprüft (Dezember 2026)
- [x] Bestätigung für die Google Search Console übernommen
- [x] Erfahrungsberichte zum EMS 2026 aus dem alten Forum übernommen
- [ ] Teil 1: Vorbereitung (mindestens einen Tag vorher)
- [ ] Teil 2: Umzugstag
- [ ] Teil 3: Danach

---

## Teil 1: Vorbereitung (mindestens einen Tag vorher)

### 1. Wartezeit im DNS verkürzen

Damit die Umstellung schnell wirkt – und sich notfalls schnell zurücknehmen lässt.

Plesk → **Websites & Domains → nc-wiki.ch → DNS** → Reiter **SOA-Eintrag** → Feld **TTL**
auf **5 Minuten** (300 Sekunden) → speichern. Es wirkt erst, wenn die alte Dauer abgelaufen
ist, meist nach einem Tag. Gibt es das Feld nicht, geht der Umzug trotzdem, dauert für
manche Besucher\*innen aber bis zu einem Tag.

### 2. Prüfen, dass die E-Mails den Umzug überstehen

Die Postfächer `@nc-wiki.ch` bleiben bei Servertown. Umgestellt wird nur, wohin die
**Website** zeigt. Drei Stellen könnten trotzdem daran hängen:

| Wo nachsehen | In Ordnung | Sonst zuerst ändern |
| --- | --- | --- |
| Plesk, DNS: Eintrag vom Typ **MX** | zeigt auf `mail.nc-wiki.ch` oder einen Namen von Servertown | Zeigt er auf `nc-wiki.ch` selbst: A-Eintrag `mail.nc-wiki.ch` → `94.231.94.146` anlegen und den MX auf `mail.nc-wiki.ch` ändern |
| Plesk, DNS: TXT-Eintrag, der mit **`v=spf1`** beginnt | enthält `mx`, `ip4:94.231.94.146` oder ein `include:` von Servertown | Steht dort nur `a` (ohne die anderen): `ip4:94.231.94.146` ergänzen. `a` meint die Adresse der Website, und die ändert sich |
| Gmail → Einstellungen → **Konten**: Servername beim Abrufen und Senden | ein Name von Servertown oder `mail.nc-wiki.ch` | Steht dort `nc-wiki.ch`: auf den Servernamen von Servertown ändern (steht in Plesk unter *Mail*) |

Die Brevo-Einträge (`brevo-code`, `brevo1._domainkey`, `brevo2._domainkey`) und `_dmarc`
bleiben, wie sie sind.

### 3. Domain bei GitHub bestätigen

Verhindert, dass jemand anderes die Domain bei GitHub für sich einträgt.

1. GitHub → Profilbild → **Settings → Pages → Add a domain** → `nc-wiki.ch`.
2. GitHub zeigt einen TXT-Eintrag (`_github-pages-challenge-…`). In Plesk anlegen: Typ TXT,
   Name und Wert von GitHub übernehmen. Den Teil `.nc-wiki.ch` hängt Plesk selbst an.
3. Einige Minuten warten, bei GitHub auf **Verify** klicken. Den Eintrag stehen lassen.

### 4. Alte Website sichern

Plesk → **Backup-Manager** → vollständige Sicherung (Dateien und Datenbank) erstellen,
herunterladen und am sicheren Ort des Vereins ablegen. Sie enthält Personendaten der
Forumskonten und gehört nicht ins Repository.

### 5. Forum schliessen

Seit Dezember 2026 schreiben Werberoboter im Forum. WordPress → **Einstellungen → Foren** →
«Anonymes Schreiben» ausschalten.

### 6. Formulare freigeben

Formhook nimmt Einsendungen nur von eingetragenen Adressen an. Auf formhook.app in jedem der
fünf Formulare unter **«Erlaubte Origins»** nachsehen: Dort müssen `https://nc-wiki.ch` und
`https://www.nc-wiki.ch` stehen, zusätzlich zu `https://kroeppster.github.io`. Fehlen sie,
kommen nach dem Umzug keine Nachrichten mehr an.

---

## Teil 2: Umzugstag

Am besten abends oder am Wochenende. Reihenfolge einhalten – so ist die Website nie ohne
Gestaltung zu sehen.

1. **GitHub, Domain eintragen:** Repo → **Settings → Pages → Custom domain** →
   `www.nc-wiki.ch` → **Save**. Die Meldung «DNS check unsuccessful» ist jetzt noch richtig.
   Ab hier führt die bisherige github.io-Adresse auf www.nc-wiki.ch, also kurz noch auf die
   alte Website.
2. **Neu veröffentlichen:** Repo → **Actions → Deploy Hugo site to GitHub Pages → Run
   workflow** (Branch `main`) und warten, bis der Lauf grün ist (rund zehn Minuten). Erst
   damit passen alle Pfade zur neuen Adresse.
3. **DNS umstellen:** Plesk → **Websites & Domains → nc-wiki.ch → DNS**.
   - Den **A-Eintrag** von `nc-wiki.ch` (bisher `94.231.94.146`) löschen und vier neue
     anlegen: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - Gibt es für `nc-wiki.ch` einen **AAAA-Eintrag**: löschen.
   - **`www.nc-wiki.ch`**: den bisherigen Eintrag löschen, neu Typ **CNAME** mit dem Wert
     `kroeppster.github.io` (ohne `/nc-wiki`).
   - Alles andere (MX, TXT, `mail`, `webmail`, Brevo) nicht anfassen. Zum Schluss
     **Aktualisieren** klicken, sonst übernimmt Plesk nichts.
4. **HTTPS:** Bei GitHub unter **Settings → Pages** nach einigen Minuten auf **Check again**
   klicken, bis dort «DNS check successful» steht. Danach stellt GitHub das Zertifikat aus,
   meist innert einer Stunde, im schlechtesten Fall innert 24 Stunden. Bis dahin warnen
   Browser vor der Website. Sobald es geht: **Enforce HTTPS** ankreuzen. Tut sich nach einer
   Stunde nichts: Domain in dem Feld entfernen, speichern, wieder eintragen.
5. **Prüfen:**
   - `https://www.nc-wiki.ch` und `https://nc-wiki.ch` zeigen die neue Website
   - alte Adresse, z. B. `https://www.nc-wiki.ch/ubungsserien/`, landet bei den Übungsserien
   - `/fr/` und `/it/`, Suche, ein PDF, ein Testheft
   - Kontaktformular absenden und die Mail erhalten
   - Eine Mail **an** und **von** `info@nc-wiki.ch`

### Zurück, falls etwas schiefgeht

In Plesk die vier A-Einträge löschen, `nc-wiki.ch` A → `94.231.94.146` und `www` CNAME →
`nc-wiki.ch` wieder anlegen, bei GitHub das Feld *Custom domain* leeren und neu
veröffentlichen. Nach der TTL (5 Minuten) ist die alte Website wieder da.

---

## Teil 3: Danach

- **Brevo:** in den drei Anmeldeformularen die Weiterleitung nach der Bestätigung ändern:
  `https://www.nc-wiki.ch/newsletter-bestaetigt/`, `…/fr/newsletter-bestaetigt/`,
  `…/it/newsletter-bestaetigt/`. Bis dahin klappt es auch mit der alten Adresse, GitHub
  leitet weiter.
- **Google Search Console:** Der bestehende Zugang gilt weiter (gleiche Bestätigung auf der
  Startseite). Unter *Sitemaps* `https://www.nc-wiki.ch/sitemap.xml` einreichen.
- **Google Analytics:** Die neue Website zählt in einer eigenen Statistik
  (`google_analytics_id` in `hugo.toml`), nicht in der von WordPress.
- **ncwiki.ch** (ohne Bindestrich): in Plesk als Weiterleitung (301) auf
  `https://www.nc-wiki.ch` einrichten, sonst zeigt sie weiter die alte Website.
- **Im Projekt** die Adresse nachführen: `README.md`, `CLAUDE.md`, `docs/WARTUNG*.md`,
  `docs/NEWSLETTER-BREVO.md`, `LIVE_URL` in `scripts/texte-ausgeben.py`. Die News «Unsere
  neue Website ist online» auf den Umzugstag datieren.
- **Hosting bei Servertown nicht kündigen:** Dort liegen weiterhin die Postfächer und das DNS.
- **Zertifikat für die Mail:** nur falls in Gmail oder einem Mailprogramm `mail.nc-wiki.ch`
  als Server eingetragen ist. Plesk erneuert Zertifikate normalerweise über die Website, und
  die liegt nun anderswo. In Plesk unter *SSL/TLS* nachsehen, ob sich ein
  Wildcard-Zertifikat (`*.nc-wiki.ch`) ausstellen lässt, sonst den Servernamen von
  Servertown eintragen. Sonst könnte in den Monaten danach ein abgelaufenes Zertifikat
  gemeldet werden.
- **Nach ein paar Wochen** WordPress samt Datenbank löschen (die Sicherung bleibt). Alte
  Installationen ohne Pflege sind ein Risiko, und die Forumskonten enthalten Personendaten.

## Gut zu wissen

- **Warum mit «www»:** Die alte Website lief unter `www.nc-wiki.ch`. So bleiben die Adressen
  bei Google gleich. `nc-wiki.ch` ohne www leitet GitHub von selbst weiter.
- **Alte Adressen:** `data/alte-adressen.yaml` hält fest, welche alte Seite auf welche neue
  führt. Fehlt eine, dort ergänzen. Einzelne Forumsbeiträge haben absichtlich keine eigene
  Weiterleitung.
- **Eine Datei `CNAME` braucht es nicht.** Beim Veröffentlichen über GitHub Actions zählt nur
  die Einstellung unter *Settings → Pages*.
- **Grenzen von GitHub Pages:** höchstens 1 GB pro Website (Stand Dezember 2026: rund 0,72 GB)
  und als Richtwert 100 GB Datenverkehr im Monat. Meldet sich GitHub deswegen, lassen sich
  weitere PDF-Ordner auf GitHub-Releases auslagern wie die Testsimulationen
  (`docs/WARTUNG-DETAILLIERT.md`, Abschnitt 2).

Quellen: GitHub Docs,
[Eigene Domain verwalten](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site),
[Domain bestätigen](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages),
[HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https),
[Grenzen](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).
