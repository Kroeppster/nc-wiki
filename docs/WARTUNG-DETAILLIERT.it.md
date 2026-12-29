# Curare il sito – guida dettagliata

[Deutsch](WARTUNG-DETAILLIERT.md) · [Français](WARTUNG-DETAILLIERT.fr.md) · **Italiano**

I compiti quotidiani (testi, notizie, PDF, immagini, eliminare) sono nella
**[guida breve](WARTUNG.it.md)**. Qui c'è tutto il resto – dal menu alla pagina iniziale, al
team e al design fino alla tecnica. La maggior parte delle sezioni si fa nel browser su
github.com; dove serve un computer proprio o conoscenze di programmazione, è indicato.

I nomi di file, cartelle e campi restano in tedesco, perché sono i nomi reali nel
repository.

## Indice

1. [Struttura del progetto](#1-struttura-del-progetto)
2. [Pagine, menu e navigazione](#2-pagine-menu-e-navigazione)
3. [Cartelle Excel nel dettaglio](#3-cartelle-excel-nel-dettaglio)
4. [Editor web (Pages CMS) nel dettaglio](#4-editor-web-pages-cms-nel-dettaglio)
5. [Link, blocchi e contenuti programmati](#5-link-blocchi-e-contenuti-programmati)
6. [Pagina iniziale](#6-pagina-iniziale)
7. [Team e nuova stagione](#7-team-e-nuova-stagione)
8. [Sostegno, donazioni, sponsor](#8-sostegno-donazioni-sponsor)
9. [FAQ, Uniguide, subtest, nomi dei download](#9-faq-uniguide-subtest-nomi-dei-download)
10. [Modalità simulazione](#10-modalità-simulazione)
11. [Generatori di apprendimento e pagina Alpha](#11-generatori-di-apprendimento-e-pagina-alpha)
12. [Area membri](#12-area-membri)
13. [Moduli](#13-moduli)
14. [Impostazioni in hugo.toml](#14-impostazioni-in-hugotoml)
15. [Testi fissi (i18n)](#15-testi-fissi-i18n)
16. [Design: colori, carattere, logo, elenco delle sezioni](#16-design-colori-carattere-logo-elenco-delle-sezioni)
17. [Eliminare un'intera sezione](#17-eliminare-unintera-sezione)
18. [Automazioni (GitHub Actions)](#18-automazioni-github-actions)
19. [Verificare il sito](#19-verificare-il-sito)
20. [Servizi terzi e accessi](#20-servizi-terzi-e-accessi)
21. [Dove finisce il «semplice compilare»?](#21-dove-finisce-il-semplice-compilare)

---

## Che cosa posso fare senza conoscenze preliminari?

Quasi tutto qui si fa nel browser su github.com, come descritto nella
[guida breve, sezione 11](WARTUNG.it.md#11-modificare-un-file-direttamente-su-github):
aprire il file, matita, modificare, salvare. La tabella mostra dove questo basta.

| Sezione | Senza conoscenze, nel browser | Serve qualcuno con conoscenze tecniche |
| --- | --- | --- |
| 2 Pagine e menu | creare una pagina, metterla nel menu, rinominarla | – |
| 3 Cartelle Excel | scaricare la cartella, compilarla, caricarla, accettare la proposta | generare le cartelle sul proprio computer, modificare gli script |
| 4 Editor web | modificare testi, creare una notizia | configurarlo, modificare `.pages.yml` |
| 5 Link e blocchi | inserire link, spostare blocchi | creare nuovi blocchi |
| 6 Pagina iniziale, 7 Team, 8 Sostenere | tutto (il modo più semplice: la cartella Excel) | nuove sezioni sulla pagina iniziale |
| 9 FAQ, Uniguide, sottotest | tutto (FAQ e Uniguide con la cartella Excel) | – |
| 10 Modalità simulazione | durate e testi | registrare e tagliare di nuovo gli annunci, cambiare il comportamento |
| 11 Generatori, pagina alpha | elenco di parole del generatore di fatti (Excel) | tutto il resto: strumenti di valutazione, lettura delle soluzioni, laboratorio fotocamera |
| 12 Area membri | creare una pagina protetta; cambiare la password (servono i diritti di amministrazione su GitHub) | – |
| 13 Moduli | creare una testimonianza arrivata dal modulo | nuovi moduli, nuovi campi, altro destinatario |
| 14 Impostazioni, 15 testi fissi | cambiare un valore o un testo (nelle tre lingue) | introdurre nuove impostazioni o chiavi |
| 16 Design | cambiare un colore (chiaro **e** scuro) | carattere, logo, impaginazione |
| 17 Eliminare un'area | sì, con prudenza (le tre lingue) | – |
| 18 Automazioni, 19 Verificare | guardare un'esecuzione o avviarla a mano | modificare le esecuzioni, verifiche sul proprio computer |

Un dubbio? Descrivere che cosa vuoi fare sotto *Issues → New issue*. E: una modifica si
può sempre annullare
([guida breve, sezione 12](WARTUNG.it.md#12-controllare-e-annullare)).

---

## 1. Struttura del progetto

Il sito è costruito con [Hugo](https://gohugo.io/) a partire da file di testo. Ogni
modifica su `main` avvia una costruzione; uno o due minuti dopo la nuova versione è online
su GitHub Pages (`kroeppster.github.io/nc-wiki/`).

| Cartella / file | Contenuto | Da toccare? |
| --- | --- | --- |
| `content/de\|fr\|it/` | tutte le pagine, stessa struttura per lingua | sempre |
| `data/*.yaml` | elenchi: FAQ, università, subtest, svolgimento del test, sponsor, nomi dei download, contatto donazioni/sponsorizzazione, elenchi di parole | a volte |
| `assets/downloads/` | PDF elencati automaticamente | quando si carica |
| `assets/images/`, `static/images/` | immagini (copertine, loghi) o logo e grafiche fisse | a volte |
| `i18n/de\|fr\|it.yaml` | testi fissi (pulsanti, moduli, annunci) | raramente |
| `hugo.toml` | impostazioni (conto alla rovescia, Analytics, social) | raramente |
| `layouts/`, `assets/css/` | aspetto e logica | solo con conoscenze |
| `.github/workflows/` | automazioni | solo con conoscenze |
| `redaktion/` | deposito per le cartelle Excel caricate | quando si carica |
| `scripts/` | strumenti (cartelle, verifiche, immagini) | solo con conoscenze |
| `archetypes/`, `docs/vorlage-*.md` | modelli da copiare | come aiuto |

In ogni cartella sotto `content/`, **`_index.md`** è la pagina panoramica della cartella;
ogni altro file `.md` è una pagina singola. Una nuova sezione ha sempre bisogno prima di un
`_index.md` – senza, per Hugo la cartella non esiste.

Ogni file comincia con un'**intestazione** tra due righe `---` (titolo, descrizione, menu,
data …), seguita dal testo in Markdown (`**grassetto**`, `[link](/percorso)`, `- ` per gli
elenchi, `## ` per i sottotitoli).

**Lavorare in locale** (facoltativo): installare Hugo Extended (versione in
`.github/workflows/hugo.yml`), poi `npm install` e `hugo server -D` – il sito gira su
http://localhost:1313/. `npm run build` costruisce come su GitHub.

---

## 2. Pagine, menu e navigazione

### Campi importanti dell'intestazione

| Campo | Effetto |
| --- | --- |
| `title` | titolo della pagina |
| `description` | testo sotto il titolo in Google; max. ~160 caratteri |
| `draft: true` | la pagina non viene pubblicata |
| `date` | notizie e rapporti annuali: ordinamento |
| `featured_image`, `featured_image_alt` | immagine di copertina, vedi guida breve 6 |
| `menu` | voce di menu, vedi sotto |
| `aliases` | vecchi indirizzi che rimandano qui |
| `downloads` | elenco di PDF proprio (rapporti annuali) |
| `download_ordner` | elenco di PDF automatico da una cartella sotto `assets/` |
| `leer_hinweis: true` | la pagina elenco mostra una nota finché non ci sono sottopagine (rapporti annuali) |
| `geschuetzt: true` | protezione con password, vedi [12](#12-area-membri) |
| `simulationsmodus: true` | modalità simulazione sotto il testo della pagina (oggi solo Simulazioni del test), vedi [10](#10-modalità-simulazione) |
| `layout` | modello particolare, p. es. `spenden` |

### Il menu

Il menu principale è composto **solo dalle intestazioni delle pagine** – non c'è un file
di menu proprio. Primo livello oggi:

| Voce | `identifier` | Sotto |
| --- | --- | --- |
| Pagina iniziale | `home` | – |
| News | `news` | – |
| EMS | `ems` | Serie di esercizi, Simulazioni del test (con la modalità simulazione), Corsi di preparazione, Uniguide, Domande frequenti, Testimonianze |
| Sostenitori e sostenitrici | `unterstuetzer-innen` | Sostienici ora |
| Chi siamo | `ueber-uns` | Team, Partecipare, Rapporti annuali, Archivio |
| Contatto | `kontakt` | – |

Non ogni pagina ha bisogno di una voce di menu: la compensazione degli svantaggi
(`/ems/nachteilsausgleich/`) volutamente non ha un blocco `menu` ed è collegata dalla pagina EMS.

Gli indirizzi delle pagine **non dipendono** dal menu: le serie di esercizi stanno sotto
`/it/ems/uebungsaufgaben/`, ovunque compaiano nel menu. Un gruppo senza pagina propria
sarebbe possibile (voce in `hugo.toml` sotto `[[languages.xx.menus.main]]`); apre il suo
sottomenu al clic. Nell'ottobre 2026 è esistita per poco la divisione «L'EMS» /
«Preparazione» – abbandonata perché l'intestazione diventava poco chiara.

```yaml
menu:
  main:
    parent: ueber-uns   # sotto quale voce
    weight: 5           # ordine, più piccolo = più avanti
    name: "Nome breve"  # facoltativo, altrimenti vale il title
```

- `parent` è l'`identifier` della voce superiore (`ems`, `ueber-uns`,
  `unterstuetzer-innen`); senza `parent` la pagina diventa una voce di primo livello.
- `weight` può essere decimale (`2.5`) per inserire una voce tra due altre.
- Il blocco di menu deve stare in **ogni versione linguistica**.
- Il piè di pagina ha un proprio menu `legal` (impressum, privacy …), costruito allo stesso
  modo.
- I sottomenu si aprono con il mouse e al tocco; sul telefono solo al tocco. Niente da
  impostare. Sotto i 1020 px di larghezza il menu diventa un menu hamburger.

### Rinominare o spostare una pagina

Cambia anche l'indirizzo. Perché i vecchi link funzionino ancora, nella **nuova**
posizione:

```yaml
aliases:
  - /vecchio/percorso/
```

I link interni al sito puntano nel vuoto finché non vengono adattati – la costruzione indica
ogni punto.

Gli indirizzi del **vecchio sito WordPress** (`www.nc-wiki.ch/it/serie-di-esercizi/` ecc.) sono
raccolti in `data/alte-adressen.yaml`: a sinistra il vecchio indirizzo, a destra la nuova
pagina. Se una pagina di destinazione viene rinominata, la costruzione si ferma con
un'indicazione: adattare allora questo file. Ciò che non vi figura viene reindirizzato dalla
pagina d'errore secondo le regole sotto `muster`.

### Rapporto annuale e altri documenti singoli

1. Caricare il PDF in `static/downloads/jahresberichte/2027.pdf`.
2. Nuova pagina `content/it/ueber-uns/jahresberichte/2027.md` (modello:
   `archetypes/jahresbericht.md`):

   ```yaml
   ---
   title: "Rapporto annuale 2027"
   date: 2027-01-01
   downloads:
     - path: "downloads/jahresberichte/2027.pdf"   # relativo a static/
       label: "Rapporto annuale 2027 (PDF)"
   ---
   Due o tre frasi sull'anno.
   ```

   La dimensione del file viene aggiunta automaticamente. Lo stesso in DE e FR.

### Elenchi di PDF automatici

`download_ordner: "downloads/mitglieder"` nell'intestazione elenca tutti i PDF di
`assets/downloads/mitglieder/`. Esercizi, simulazioni e dispense hanno i loro elenchi
integrati. Per un nome più bello del nome del file: `data/downloads.yaml` (il formato è
spiegato lì, con traduzioni).

**Titolo nel PDF:** Google e la scheda del browser mostrano il titolo salvato nel PDF. Alla
pubblicazione `scripts/pdf-angaben.py` lo imposta da solo in base alla cartella e al nome del
file: «Diagrammi e tabelle – Serie 4 (2025), Soluzione – NCWiki». Come autore figura NCWiki,
non il nome di una persona. Viene modificata solo la copia sul sito, mai il file nel progetto;
non c'è nulla da fare finché il nome del file è corretto. I PDF nelle release (vedi sotto) sono
esclusi.

### Simulazioni e archivio delle dispense in una release GitHub

I PDF in `assets/downloads/testsimulationen/` e `assets/downloads/archiv-kursskripte/`
si caricano nel repo come tutti gli altri. Il sito però non li distribuisce direttamente:
i pulsanti puntano alle release GitHub «testsimulationen» e «kursskript-archiv» (a destra
nella pagina iniziale del repo, sotto *Releases*). Così si rispettano i limiti di GitHub
Pages (sito di 1 GB, circa 100 GB di traffico al mese) quando prima dell'EMS molte persone
scaricano la simulazione contemporaneamente.

- **Aggiornamento automatico:** prima di ogni pubblicazione il job «pdf-release» in
  `.github/workflows/hugo.yml` carica i PDF nuovi o modificati, elimina quelli rimossi e
  verifica il risultato (`scripts/downloads-release.py abgleichen`). Solo dopo il sito va
  online. Se fallisce, resta online la versione precedente.
- **Non modificare mai le release a mano.** L'esecuzione successiva le riporta allo stato
  del repo.
- **Nomi nella release:** i file francesi e italiani ricevono `_fr` o `_it` prima di
  `.pdf`. Nomi di file solo con lettere, cifre, punto, `_` e `-` (altrimenti la
  compilazione si interrompe con un messaggio).
- **Controllo durante la compilazione:** `scripts/downloads-release.py links public`
  segnala link interrotti, file non collegati e PDF che si trovano comunque sul sito.
  `… liste` mostra quale file va dove e con quale nome.
- **Interruttore:** `downloads_release` in `hugo.toml`. Togliendo una riga, i PDF di
  quella cartella tornano sul sito. Allo stesso modo si può aggiungere un'altra cartella.

---

## 3. Cartelle Excel nel dettaglio

Procedura per la redazione: [guida breve 2](WARTUNG.it.md#2-modificare-i-testi-con-la-cartella-excel).

### Come nascono le cartelle

`.github/workflows/textmappen.yml` crea dopo ogni modifica su `main` tre cartelle
(`scripts/texte-ausgeben.py`) e le allega alla release GitHub **«Textmappen»** – di proposito
non sul sito. Non contengono bozze né pagine protette.

Struttura: foglio di istruzioni (nella lingua della cartella), foglio indice (link a ogni
pagina, contatore delle modifiche, descrizioni mancanti, colonne Responsabile/Stato/Nota),
poi un foglio per pagina nell'ordine della navigazione. Ogni foglio di pagina è una
**tabella Excel** con la colonna calcolata «Modifica» – se in Excel si inserisce una riga,
vi compare automaticamente «+ nuovo». (LibreOffice, Numbers e Google Fogli non lo
calcolano; il testo diventa comunque verde.) Colonne nascoste ricordano a quale paragrafo
appartiene una riga.

### Fogli «Vista» per pagina iniziale e team

I fogli «… – Vista» (linguetta arancione) sono costruiti come il sito: intestazione, tappe
della linea del tempo e riquadri affiancati, per il team una fila di schede per settore.
Solo le caselle bianche sono modificabili (protezione del foglio senza password).

- Team: scheda vuota = nuova persona, `!Eliminare!` nel nome = persona tolta, nel titolo del
  settore = settore intero tolto; in fondo due settori vuoti sono pronti.
- In FR/IT il testo tedesco è un commento sulla cella.
- **Il team si cura nella cartella tedesca**; francese e italiano seguono alla lettura
  (`scripts/texte_team.py`): persone nuove, tolte o spostate, ordine, foto. Le persone si riconoscono
  dal nome. Un ruolo che esisteva già riprende la sua traduzione, «Handover X» si forma da X; ciò che
  manca compare per ora in tedesco e nel rapporto. Si traduce nella cartella FR/IT. Chi modifica più
  cartelle le carichi **insieme**: vale allora prima ciò che sta nella cartella FR/IT.
- Se il team viene modificato nell'editor web o direttamente nel file, non segue nulla – modificare
  allora a mano le tre lingue.

Codice: `scripts/texte_ansicht.py`.

### Foglio Uniguide

«Uniguide – Vista» mostra l'intera tabella di `data/unis.yaml`: una riga per università,
una colonna per informazione. Quali colonne esistono, come si chiamano e dove compaiono è
definito in `data/uniguide-spalten.yaml` – e si modifica direttamente nel foglio:

- **Rinominare una colonna:** sovrascrivere il nome alla riga 4 (vale per la lingua della
  cartella; la piccola riga d'aiuto sotto può restare o sparire).
- **Eliminare una colonna:** `!Eliminare!` alla riga 4 – la colonna sparisce con tutti i
  valori. Le colonne di cui il sito ha bisogno (nome, lingua, EMS, corsi di laurea,
  bachelor/master a, sito, stato, fonte) si possono solo rinominare; lo dice il commento
  nell'intestazione.
- **Visualizzazione (riga 5):** *Tabella* = colonna nella grande tabella, *Pagina* = solo
  sulla pagina dell'università e nel confronto, *nascosto* = da nessuna parte (resta nella
  cartella).
- **Nuova colonna:** a destra ci sono tre colonne grigie vuote. Scrivere il nome alla riga 4
  e i valori sotto – ne nasce una nuova informazione (testo per lingua, sulla pagina
  dell'università sotto «Studio & sede»). Valori senza nome di colonna non vengono ripresi.
- **Intestazioni verdi**: testi per lingua, validi solo per la lingua della cartella. Se
  manca una traduzione, il sito mostra il testo tedesco. **Intestazioni scure**: valide per
  tutte le lingue.
- I valori sono testo libero – anche per i posti («non limitati (ca. 450 studenti)» è
  possibile). Più particolarità: una per riga. Elenchi (corsi di laurea, bachelor a, master
  a) separati da virgole. Lingue in qualsiasi grafia («tedesco, français»). EMS: ja / nein /
  teilweise (sì/no/in parte). Link con `https://`.
- Una casella vuota non elimina nulla, `!Eliminare!` svuota il campo. Le immissioni non
  valide non vengono riprese e sono segnalate nel rapporto.
- Alla lettura, in `data/unis.yaml` cambia solo quel campo; i commenti restano.
- Inserire solo ciò che figura su una pagina ufficiale, e modificare allora anche «Stato» e
  «Fonte». Una nuova università non si aggiunge tramite la cartella (vedi [9](#9-faq-uniguide-subtest-nomi-dei-download)).

Codice: `scripts/texte_uniguide.py`.

### Foglio Domande frequenti

«Domande frequenti – Vista» mostra tutte le domande di `data/faq.yaml`: una riga per domanda con
categoria, domanda, risposta, destinazione del link e testo del link.

- **Nuova domanda:** in basso ci sono cinque righe vuote. Scrivere domanda e risposta,
  scegliere la categoria dall'elenco (o scriverne una nuova). La domanda compare alla fine
  della sua categoria. Nelle altre lingue compare il testo tedesco fino alla traduzione –
  nella cartella FR/IT la riga è allora vuota e si può compilare.
- **Eliminare una domanda:** `!Eliminare!` nella casella «Domanda» – sparisce in tutte le
  lingue.
- **Destinazione del link:** percorso di una nostra pagina, p. es. `/ems/uniguide`, o un indirizzo completo con `https://` (p. es. Discord). Se la nostra
  pagina non esiste, il link non viene ripreso e lo si segnala.
- Le risposte sono testo semplice senza formattazione (finiscono anche nel blocco di dati
  per i motori di ricerca).

Codice: `scripts/texte_faq.py`.

### Cosa succede alla lettura

`.github/workflows/texte-einlesen.yml` legge le cartelle caricate con
`scripts/texte-einlesen.py`, costruisce il sito di prova e apre una pull request con un
rapporto. Ogni pagina modificata viene ricomposta dalle righe del suo foglio; i paragrafi
invariati restano identici carattere per carattere, le pagine invariate non vengono
toccate. Meglio un messaggio che un testo sbagliato:

| Caso | Cosa succede |
| --- | --- |
| La pagina è stata modificata altrove nel frattempo | pagina tralasciata, il resto arriva – riportare la modifica in una cartella recente |
| Stessa cartella caricata due volte | nessun danno («già ripreso») |
| Cella vuota / riga eliminata | il paragrafo resta – elimina solo `!Eliminare!` (anche `!Löschen!`, `!Supprimer!`) |
| Tabelle, blocchi, codice (grigio, corsivo) | restano invariati; si modificano nel file |
| Foglio ordinato | la pagina resta, messaggio |
| Celle spostate invece di righe intere | riconosciuto dalla formula di «Modifica»; la pagina viene ripresa come **appare**, ogni paragrafo sparito è nel rapporto |
| Riga copiata da un'altra pagina, riga grigia della pagina eliminata | riconosciuto e segnalato |
| Titolo e tutti i testi con `!Eliminare!` | la pagina viene eliminata |
| Eliminare una pagina ancora collegata | eliminata, il rapporto indica i link (altrimenti la costruzione diventa rossa) |
| Eliminare una pagina panoramica (`_index.md`) | solo se anche tutte le pagine sotto sono segnate |
| Pagina francese/italiana mancante | compilare il foglio → la pagina viene creata con l'intestazione di quella tedesca |
| Campo «nuova stagione» del foglio del team | cambio di stagione come in [7](#7-team-e-nuova-stagione) |

«Stato», «Nota» e «Responsabile» non vanno sul sito; il workflow li salva in
`redaktion/stand.json` (solo una somma di controllo per testo), la cartella successiva li
riprende.

### Da impostare una volta

*Settings → Actions → General → Workflow permissions → «Allow GitHub Actions to create and
approve pull requests»*. Altrimenti l'ultimo passaggio fallisce; il rapporto si trova allora
nel riepilogo dell'esecuzione. Una pull request aperta da un workflow non riceve la spunta
di `hugo.yml` (GitHub non lascia che un workflow ne avvii un altro) – perciò
`texte-einlesen.yml` costruisce da sé e scrive ✅/❌ nella pull request.

### Sul proprio computer

```bash
pip install openpyxl pyyaml
python3 scripts/texte-ausgeben.py --uebernehmen redaktion/stand.json   # tre cartelle
python3 scripts/texte-einlesen.py ncwiki-texte-it.xlsx --probe         # solo mostrare
python3 scripts/texte-einlesen.py ncwiki-texte-it.xlsx                 # scrivere
```

`--sprachen it` crea una sola cartella. Le cartelle non vanno nel repository
(`.gitignore`).

### Chi modifica gli script

La suddivisione di una pagina in paragrafi è definita una sola volta, in
`scripts/texte_bausteine.py`. Poi sempre **`python3 scripts/texte-mappe-pruefen.py`**:
lavora in una copia del progetto come una redattrice (modificare, inserire, spostare,
eliminare, fogli «Vista», nuova stagione, conflitti …), verifica ogni pagina e costruisce la
copia. Non tocca i file veri. Verifica anche le formule delle cartelle in Python
(riferimenti, intervalli, nessuna funzione più recente di Excel 2007). La colonna «Testo» è
formattata come testo, altrimenti Excel prenderebbe «- punto» per una formula.

---

## 4. Editor web (Pages CMS) nel dettaglio

Uso: [guida breve 3](WARTUNG.it.md#3-piccole-correzioni-nelleditor-web).

### Configurazione (una volta)

1. Accedere su [app.pagescms.org](https://app.pagescms.org) con GitHub.
2. *Install GitHub App* e autorizzare il repository `Kroeppster/nc-wiki`.
3. Aprire il repository, branch `main`. Le impostazioni sono in [`.pages.yml`](../.pages.yml).
4. Invitare chi scrive per e-mail sotto *Collaborators* – non serve un account GitHub.

### Cosa c'è – e cosa di proposito no

Per lingua: **pagine** (tutto l'albero), **notizie**, **resoconti**. Creare è possibile,
rinominare ed eliminare no (romperebbe dei link).

Non nell'editor: **area membri** e **Alpha** (un commento esplicativo nell'intestazione
andrebbe perso), **`data/*.yaml`** (pieni di commenti che l'editor cancellerebbe),
**caricare immagini**.

### Cosa cambia l'editor nei file

Al salvataggio Pages CMS riscrive tutto il file: le virgolette nell'intestazione
spariscono, i testi lunghi vengono spezzati, gli elenchi scritti uno sotto l'altro, `&`
diventa `&amp;`, le tabelle vengono riallineate. Per Hugo è lo stesso.
`scripts/editor-rundlauf.mjs` salva ogni pagina come fa Pages CMS, costruisce le due
versioni e confronta – l'ultima volta 440 pagine su 440 uguali. Le cartelle Excel se la
cavano con i testi spezzati.

### Chi modifica `.pages.yml`

- **`settings.content.merge: true` deve restare.** Altrimenti Pages CMS riscrive solo i
  campi nominati lì – menu, ordine, tag e la pagina iniziale (`hero`, `weg`, `material`)
  sparirebbero al primo salvataggio.
- Poi `node scripts/editor-rundlauf.mjs` (serve una volta qualche pacchetto npm in una
  cartella a parte, vedi l'intestazione dello script).
- Pages CMS rifiuta le chiavi sconosciute; i campi riutilizzati sono quindi ancore YAML
  (`&titel`, `*titel`) nella parte tedesca.

---

## 5. Link, blocchi e contenuti programmati

### Link interni

Link Markdown normali con il percorso, senza lingua né `/nc-wiki/`:
`[Uniguide](/ems/uniguide)`. L'hook `layouts/_default/_markup/render-link.html` ne fa
l'indirizzo giusto nella lingua della pagina e interrompe la costruzione se la
destinazione non esiste.

**Niente `{{< ref >}}` né altri shortcode nel testo.** L'editor web li rompe al
salvataggio – anche se qualcuno cambia solo una virgola sulla pagina.

### Immagini nel testo

Immagine Markdown normale su una riga a sé, percorso relativo a `assets/images/`:
`![Descrizione](news/neue-website/it/uniguide.png "Didascalia")`. L'hook
`layouts/_default/_markup/render-image.html` ne fa una `<figure>` con didascalia e passa
l'immagine attraverso `partials/image.html` (WebP in tre dimensioni). Interrompe la
costruzione se il file manca o se la descrizione è vuota. Perché un'immagine da sola su
una riga non finisca in un paragrafo, in `hugo.toml` c'è
`wrapStandAloneImageWithinParagraph = false`. L'editor web conserva queste immagini così
come sono. Esempio: la notizia «Nuovo sito», immagini per lingua in
`assets/images/news/neue-website/` (DE) o `…/fr/` e `…/it/`.

### Blocchi

Blocco di codice con la lingua `baustein` (`layouts/_default/_markup/render-codeblock-baustein.html`):

| Nome | Cosa | Dati |
| --- | --- | --- |
| `testablauf` | tabella dello svolgimento | `data/testablauf.yaml` |
| `team-leitung` | schede del team dirigente | `ressorts:` nell'intestazione della pagina del team |
| `lern-generator` | generatore di apprendimento: figure, fatti o entrambi (caselle) | `data/fakten-generator/` |
| `fakten-generator`, `figuren-generator` | vecchi nomi, mostrano anch’essi il generatore di apprendimento | – |
| `sponsoring-kontakt` | pulsante e-mail/telefono | `data/sponsoring.yaml` |
| `antwortbogen-auswertung` | valutare il foglio delle risposte da foto (Simulazioni del test) | `data/antwortbogen.yaml` |
| `konztest-auswertung` | valutare il test di concentrazione da foto (Simulazioni del test, Lavoro concentrato) | `data/konztest.yaml` |
| `mitmachen-aufgaben` | schede «Cosa puoi fare con noi» | `aufgaben:` nell'intestazione della pagina Partecipare |
| `offene-rollen` | ruoli aperti (al momento non inserito, vedi sezione 7) | ruoli con il nome «Vakant» sulla pagina del team |

Un errore di battitura nel nome interrompe la costruzione. Nuovi blocchi: creare un partial
sotto `layouts/partials/bausteine/` e aggiungere il nome alla lista `$erlaubt` dell'hook.

### Mostrare qualcosa solo da una certa ora

```
{{< reveal-at when="2027-02-10T22:00:00+01:00" >}}
[Iscriviti ora](https://...)
{{< /reveal-at >}}
```

Il fuso orario è obbligatorio (`+01:00` inverno, `+02:00` estate); senza data valida il
contenuto resta nascosto. Il nascondere avviene solo nel browser – non adatto a cose
segrete. **Attenzione:** è uno shortcode. Poi non salvare più la pagina nell'editor web, e
togliere il blocco dopo la scadenza.

---

## 6. Pagina iniziale

La pagina iniziale è costruita dall'**intestazione** di `content/de|fr|it/_index.md`
(modello `layouts/index.html`). I testi si modificano più facilmente con il foglio
«… – Vista» della pagina iniziale nella cartella Excel; altrimenti nei tre file.

### Ordine delle sezioni

Hero → notizie → «Cosa ti serve e quando» (linea del tempo) → «Il materiale» → gli otto
subtest → missione → fascia del marchio → appello alle donazioni. Riordinare: spostare i
blocchi `<section>` in `layouts/index.html` e distribuire la classe `section-surface` in
modo che sezioni chiare e colorate si alternino.

### Hero

```yaml
hero:
  bild: "testsimulationen/testsimulation-2023.jpg"   # relativo a assets/images/
  bild_alt: "Aula piena durante una simulazione …"
```

`bild_alt` è obbligatorio appena c'è un'immagine (tradotto in ogni lingua). Senza `bild`
non compare nessuna foto. La foto deve mostrare che qui succede qualcosa di vero – niente
immagini simboliche.

### Linea del tempo (`weg:`)

```yaml
weg:
  start: "2026-10-01"            # inizio dell'asse
  ende: "2027-09-30"             # fine dell'asse
  termine:
    - wann: "Dez. bis 15. Feb."  # testo come mostrato
      titel: "Voranmeldung bei swissuniversities"
      von: "2026-12-01"          # determina la posizione sull'asse
      bis: "2027-02-15"          # vuoto = un solo giorno
      art: "offiziell"           # offiziell | angebot
      fuer: "mit"                # mit | ohne | beide (selettore con/senza EMS)
    - wann: "Februar bis Mai"
      titel: "Technik aufbauen"
      text: "…"                  # mostrato solo per l'offerta
      von: "2027-02-16"
      bis: "2027-04-30"
      art: "angebot"
      fuer: "beide"
      mittel:                    # link, solo per l'offerta
        - titel: "Uniguide"
          url: "ems/uniguide/"
```

Quattro fasi affiancate (voci con `art: angebot`), e **ogni data ufficiale si colloca
automaticamente nella fase in cui inizia** (`von`). La pagina conosce la data di oggi: in alto
«Prossima scadenza», la fase in corso porta «adesso», sull'asse dei mesi c'è un segno «Oggi».
Poco prima di un termine si legge «termina tra … giorni» – un periodo vale come termine solo se
il suo «momento» indica un giorno («Dic. – 15 feb.», non «Sett. – nov.»). Per provare un altro
giorno, aggiungere `?heute=2027-03-01` all'indirizzo. Un selettore
passa dalle date per le università con EMS a quelle senza (`fuer`), anche per la nostra offerta: ciò che vale solo con
l'EMS (tecniche, condizioni del test, giorno del test) è su `mit`; una voce con un testo proprio
per «senza EMS» compare due volte, una volta `mit`, una volta `ohne`. Nuova stagione: modificare
`start`, `ende` e gli anni delle date, nelle tre lingue. Tutto si trova nella cartella Excel,
foglio «Pagina iniziale – Vista», come tabella (una riga per voce; **nuove voci**: compilare una
delle righe vuote in basso, necessari titolo e inizio; eliminare con `!Eliminare!` nel titolo; link
«Titolo | ems/uniguide/», una riga per link). Codice: `scripts/texte_zeitstrahl.py`. Modificare le
date solo se così figurano presso swissuniversities. Su smartphone le fasi stanno una sotto l'altra, solo quella in corso è aperta.
Calcolo: `layouts/partials/weg-positionen.html`, visualizzazione `weg-grid.html`.

### Motori di ricerca (titoli, dati strutturati)

Tutto in `layouts/partials/head.html`: il titolo della pagina precede il nome («Simulazioni del
test – NCWiki»), la pagina iniziale si chiama «NCWiki – …» (`site_title_home` in `i18n/`), le
pagine successive di un elenco portano «(Pagina 2)». Dati strutturati (schema.org): associazione
e sito sulla pagina iniziale, il percorso su tutte le altre pagine, e per le news l'articolo con
la data. Da verificare con il «Rich Results Test» di Google.

### Strumenti (`werkzeuge:`)

Quattro schede sulla pagina iniziale che portano direttamente agli strumenti (generatore di
esercizi, modalità simulazione, valutazione del foglio delle risposte e del test di
concentrazione). Testi nell'intestazione della pagina iniziale e nella cartella Excel;
`beta: true` mostra il marchio «Beta» – eliminare la riga quando uno strumento è approvato.
Destinazione e simbolo per `key`: `layouts/partials/werkzeuge-grid.html`.

### Riquadri del materiale (`material:`)

Il riquadro «Serie di esercizi» non sta con gli altri tre ma nella sezione successiva, accanto
agli otto sottotest (su smartphone ne resta solo la frase con il numero) – si gestisce comunque
qui, nel blocco `material:`.

```yaml
material:
  items:
    - key: uebungsaufgaben        # non tradurre
      titel: "Serie di esercizi"
      zahlen: ["uebungen"]        # riempie {1}
      text: "{1} serie per tutti gli otto subtest, con soluzioni."
```

`key` ammessi: `uebungsaufgaben`, `testsimulationen`, `vorbereitungskurse`, `community`.

**Mai scrivere i numeri a mano.** `layouts/partials/angebot-zahlen.html` riconta a ogni
costruzione: serie senza i PDF delle soluzioni, simulazioni per annata, università e
domande dai file di dati, resoconti per lingua. Nel testo si mette `{1}`, `{2}` …

Le immagini di un riquadro sono definite in `layouts/partials/material-grid.html` (blocco
`$quellen`). Le pagine dei PDF sono sempre mostrate **intere** (`papier: true`, sfondo
bianco, `object-fit: contain`) – i PDF di origine sono in parte A4, in parte US Letter. Le
foto possono essere ritagliate. Un nome con estensione si cerca sotto `assets/images/`,
senza estensione sotto `assets/images/angebot/`. Rigenerare con
`python3 scripts/angebot-bilder-erzeugen.py` (serve `pip install pymupdf`; in cima allo
script ci sono PDF e pagina di ogni immagine). Fascicolo del test, script del corso, tabella
Uniguide e testimonianza esistono per lingua (`testheft.fr.png` …); la pagina prende
l'immagine della sua lingua, altrimenti quella tedesca. I due screenshot si creano con
`node scripts/angebot-bildschirmfotos.mjs` (server di prova sulla porta 8123). Il campo Discord non è
un'immagine ma testo: tre fumetti inventati (`mat_chat_1` – `mat_chat_3` in `i18n/`), di
proposito non uno screenshot del vero server.

Togliere o riordinare tappe e riquadri: eliminare o spostare la voce nei tre file. Un
riquadro del tutto nuovo richiede una voce in `$quellen` (passo di sviluppo).

Attenzione nel modello: un commento Hugo `{{/* */}}` dentro un `dict` rompe la costruzione.

---

## 7. Team e nuova stagione

### Team dirigente

Si trova nell'intestazione di `content/<lingua>/ueber-uns/team/_index.md` sotto
`ressorts:`; il blocco `team-leitung` ne fa le schede.

```yaml
ressorts:
  - titel: "Presidenza"
    mitglieder:
      - name: "Nome Cognome"
        rolle: "Co-presidente"
        foto: "team/nome-cognome.jpg"   # facoltativo, relativo a assets/images/
```

Ordine dei blocchi = ordine sulla pagina. Senza foto compare un cerchio colorato con le
iniziali. I nomi sono uguali in tutte le lingue, `titel` e `rolle` si traducono. Il modo
più semplice: il foglio «… – Vista» del team nella cartella Excel.

### Nuova stagione

Due strade che fanno la stessa cosa (`scripts/texte_saison.py`):

- nella cartella Excel, foglio «… – Vista» del team, compilare «Iniziare una nuova
  stagione» e caricare, **oppure**
- su GitHub *Actions → Neue Saison starten → Run workflow*, inserire la stagione (dà una
  pull request).

In tutte e tre le lingue la sezione «Altri responsabili …» passa, insieme a un elenco del
team dirigente, nell'archivio (`ueber-uns/archiv/`), in cima, come nuova sezione «Stagione …»;
sulla pagina del team i titoli riportano la nuova stagione e la sezione «Altri responsabili»
inizia con una frase provvisoria. Il team dirigente
stesso resta; i cambi si fanno dopo. Una seconda esecuzione con la stessa stagione non fa
nulla.

### Pagina Partecipare

`content/<lingua>/ueber-uns/mitmachen.md`: le schede «Cosa puoi fare con noi» si trovano
nell'intestazione sotto `aufgaben:` (ognuna con `titel` e `text`, anche nella cartella dei
testi), seguite dal modulo d'iscrizione (`mitmachen_form: true`, vedi sezione 13).

**Mostrare i ruoli aperti:** il blocco `offene-rollen` elenca tutti i ruoli della pagina del
team con il nome `Vakant` (ruolo e ressort). Al momento tutti i ruoli sono occupati, perciò
non è sulla pagina. Se serve di nuovo: inserire il ruolo aperto con il nome `Vakant` sulla
pagina del team e aggiungere sulla pagina Partecipare (in tutte e tre le lingue), per
esempio dopo le schede:

````markdown
## Ruoli aperti 2027/28

Per questa stagione cerchiamo ancora responsabili per:

```baustein
offene-rollen
```
````

Quando il ruolo è occupato (un nome invece di `Vakant`), scompare da solo; se non ce n'è più
nessuno aperto, compare una frase che dice che tutti i ruoli sono occupati.

### Archivio

`content/<lingua>/ueber-uns/archiv/_index.md` è testo normale: stagioni precedenti, ex
responsabili, vecchie dispense (elenco automatico da `assets/downloads/archiv-kursskripte/`)
e sotto le vecchie notizie (`ueber-uns/archiv/news/`).

---

## 8. Sostegno, donazioni, sponsor

### «Sostienici ora»

`content/<lingua>/unterstuetzer-innen/jetzt-unterstuetzen.md` ha `layout: spenden`
(`layouts/_default/spenden.html`):

- il **primo** sottotitolo `##` con il suo testo sta a sinistra del grande codice TWINT,
  sotto il pulsante «Donare con bonifico»;
- il **secondo** sottotitolo `##` forma la parte sponsorizzazione con il pulsante
  «Ulteriori informazioni» (verso la pagina Sponsor).

I testi restano quindi testo normale (cartella, editor). Etichette dei pulsanti: `i18n`,
prefisso `spenden_`. Cambiare il codice TWINT: sostituire
`assets/images/unterstuetzen/twint-qr.png` (quadrato). Resta su fondo bianco anche in
modalità scura, perché l'app lo legga. Le coordinate bancarie sono su
`unterstuetzer-innen/spenden-ueberweisung.md`. Pagamento con carta non ancora disponibile.

### Pagina Sponsor

`unterstuetzer-innen/sponsoren.md` è testo normale; alla fine c'è il blocco
`sponsoring-kontakt`. E-mail e telefono in `data/sponsoring.yaml` – se `telefon` è vuoto,
non compare il pulsante del telefono.

### Loghi degli sponsor

I loghi su «Sostenitori e sostenitrici» vengono da `data/sponsors.yaml` (spiegato campo per
campo nel file):

1. Caricare il logo in `assets/images/sponsors/` (preferibilmente SVG).
2. Aggiungere una voce:

   ```yaml
   - name: "Nome dell'azienda"
     logo: "file.svg"
     website: "https://esempio.ch/"
   ```

Ordine nel file = ordine dei riquadri. Togliere: eliminare la voce. I loghi scuri ricevono
automaticamente uno sfondo chiaro (`.sponsor-logo`).

**Sponsor principali nel piè di pagina:** la riga «Con il sostegno di» sopra «© NCWiki» (su
ogni pagina) mostra tutte le voci con `hauptsponsor: <numero>`, ordinate secondo questo
numero. Eliminare la riga `hauptsponsor` = lo sponsor compare solo su «Sostenitori e
sostenitrici»; se nessuna voce ce l'ha, la riga scompare. Lì tutti i loghi sono colorati di
bianco e della stessa grandezza in base alla superficie (file
`layouts/partials/hauptsponsoren.html`). Un PNG/JPG con sfondo bianco diventerebbe un
rettangolo bianco: in quel caso indicare con `logo_einfarbig: "file.png"` una versione con
sfondo trasparente (come per swimsa).

---

## 9. FAQ, Uniguide, subtest, nomi dei download

### FAQ (`data/faq.yaml`)

Il modo più semplice: il foglio «Domande frequenti – Vista» della cartella Excel ([3](#3-cartelle-excel-nel-dettaglio)). Nel file:

```yaml
- id: "identificativo-unico"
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

La pagina raggruppa per categoria, nell'ordine del file. La domanda «Quali subtest ci
sono?» aggiunge automaticamente l'elenco di `data/subtests.yaml` (`dynamic: subtests`); la
frase che precede («9 subtest») è fissa nella FAQ.

### Uniguide (`data/unis.yaml`, `data/uniguide-spalten.yaml`)

I valori stanno in `data/unis.yaml`; quali informazioni esistono, come si chiamano, se
compaiono come colonna della tabella, solo sulla pagina dell'università o da nessuna parte,
e in quale sezione della pagina, sta in `data/uniguide-spalten.yaml` (descrizione dei campi
in testa al file). Tabella, confronto e pagina dell'università si costruiscono da soli – una
nuova colonna non richiede codice. Ogni università ha bisogno in più di una pagina quasi
vuota `content/<lingua>/ems/uniguide/<slug>.md` con `title` e `uni_slug`. Il modo più
semplice per modificare: il foglio «Uniguide – Vista» della cartella Excel ([3](#3-cartelle-excel-nel-dettaglio)).

Un valore semplice (`semestergebuehr: "CHF 850"`) vale per tutte le lingue, altrimenti per
lingua (`de:`/`fr:`/`it:`). I nomi delle lingue d'insegnamento vengono da `i18n`
(`sprache_…`). «Sede di studio» è la città; il vantaggio del domicilio ha una colonna
propria; «Bachelor a» e «Master a» indicano dove si studiano i due livelli.

**Niente stime.** Un campo resta `null` finché il valore non figura su una pagina
ufficiale – allora modificare anche `stand` (data) e `quelle` (link). I posti provengono
dalle capacità d'accoglienza di swissuniversities (indicazione della fonte nel campo
`hinweis` della colonna). I campi vuoti non compaiono; le colonne con `fehlt: true`
figurano allora nel riquadro «Queste informazioni mancano ancora» della pagina
dell'università.

`berichte_ort` deve corrispondere esattamente all'`ort:` dei resoconti; allora i tre più
recenti compaiono sulla pagina dell'università. Il confronto permette fino a quattro
università affiancate (`var MAX = 4` in `layouts/partials/uniguide-table.html`).

### Subtest (`data/subtests.yaml`)

Alimenta i riquadri dei subtest. **L'ordine = l'ordine nel giorno del test** e deve
corrispondere a `data/testablauf.yaml`. `slug` = nome della cartella sotto
`content/<lingua>/ems/uebungsaufgaben/`; `number` non viene mostrato. Riordinando, adattare
anche il `weight` delle pagine di esercizi. Il sito ha 8 pagine di esercizi, perché
«Figure e fatti» riunisce due subtest ufficiali – il vero EMS ne ha 9.

Un'indicazione in più accanto ai download di una pagina di esercizi:
`downloads_notice: "Nuovo layout!"` nell'intestazione (per lingua).

### Nomi dei download (`data/downloads.yaml`)

Le serie di esercizi e le simulazioni del test compaiono raggruppate per anno (il più
recente è aperto). Per le serie la dicitura («Serie 2», pulsanti «Esercizi» e «Soluzione») nasce
automaticamente dal nome del file. Se la soluzione è nello stesso PDF, il nome del file va
sotto `mit_loesung:` – il pulsante si chiama allora «Esercizi con soluzione». Tutti gli altri
file (fascicoli del test, valutazioni, dispense) ricevono sotto `overrides:` un nome con
traduzioni, per le simulazioni del test senza l'anno. Il formato è spiegato in testa al file.

**Soluzioni uniformi (da dicembre 2026):** ogni serie ha un PDF degli esercizi senza
soluzione e accanto `_Loesung.pdf` nel formato dello strumento di impaginazione – tabella
delle soluzioni e chiave di correzione sul vero foglio delle risposte (in nero solo la
colonna del sottotest), seguite da eventuali vecchie pagine di spiegazione. I test di
concentrazione hanno la soluzione modello (□/■) nell'impaginazione del foglio, le simulazioni
del test la chiave di correzione come prima pagina del loro PDF delle soluzioni. Le nuove
serie vanno quindi sempre caricate con il PDF delle soluzioni dello strumento. La conversione
è stata fatta con `scripts/loesungen-vereinheitlichen.py <cartella> --schreiben` (legge le
vecchie liste, costruisce tramite `werkzeug/loesungen_nachbauen.py` dello strumento, casi
particolari in `VON_HAND`); `mit_loesung:` da allora è vuoto e serve solo se una serie contiene
di nuovo la soluzione nello stesso PDF.

**File per lingua:** serie di esercizi, simulazioni del test, dispense e archivio delle
dispense esistono per lingua. I file tedeschi stanno direttamente nella cartella, quelli
francesi nella sottocartella `fr/`, quelli italiani in `it/` – con lo stesso nome. Ogni
versione linguistica mostra solo i propri file (`layouts/partials/download-list.html`), e
anche i numeri della pagina iniziale contano solo questi (`angebot-zahlen.html`). Sotto
`mit_loesung:` i file francesi e italiani hanno davanti `fr/` o `it/`. Le vecchie serie
delle figure tubulari (subtest fino al 2024) stanno in Oggetti nello spazio, con il nome
`<anno>_schlauchfiguren_S<numero>.pdf`, e compaiono con una propria dicitura.

---

## 10. Modalità simulazione

Sezione di `/ems/testsimulationen/`, sotto i fascicoli del test: legge ad alta voce le
istruzioni, mostra un orologio a schermo intero e dice «Stop» – per un subtest o per tutto
il giorno senza pause. Gli esercizi vengono dai PDF. Attivata con `simulationsmodus: true`
nell'intestazione, modello `layouts/partials/simulationsmodus.html`, titolo e introduzione
in `i18n/*.yaml` (`pm_titel`, `pm_einleitung`, `pm_so_gehts`).

Fino a ottobre 2026 si chiamava «modalità esame» e aveva una pagina propria
`/ems/pruefungsmodus/`. Questa reindirizza (`aliases` sulla pagina Simulazioni del test);
`layouts/alias.html` conserva la parte dopo `#`, così gli svolgimenti condivisi
(`#ablauf=…`) restano validi.

### Durate e ordine

Tutto in **`data/testablauf.yaml`**: blocchi nell'ordine del giorno del test con `minuten`,
numero di esercizi, punti e nomi nelle tre lingue. Il file alimenta la tabella su `/ems/`
(blocco `testablauf`), la modalità simulazione e le durate predefinite dei generatori. Il tempo
totale viene sommato. **Modificare con cura** – un numero sbagliato significa mesi di
esercizio con la durata sbagliata.

### Svolgimento personalizzato

- **Normale:** scegliere subtest e numero di esercizi; il tempo si calcola al ritmo del
  vero EMS (7 esercizi «Muster zuordnen» = 6:13). Internamente si calcola in **secondi**.
- `aufgaben_fest: true` (memorizzare figure/fatti): lì è regolabile il **tempo** invece del
  numero.
- **Modalità esperto:** minuti e pause liberi. Un link condiviso che ne ha bisogno la
  attiva da sé. Formato del tempo nel link `6m13` (un numero solo vale come minuti, i
  vecchi link restano validi).
- La composizione si condivide tramite link; nulla viene salvato su un server.

### Annunci

Testi in `i18n/*.yaml`, prefisso `pm_` – brevi, senza parentesi né abbreviazioni, perché
vengono pronunciati. Si rivolgono al gruppo (DE Sie, FR vous, IT voi), come un·a
sorvegliante. Per tutte e tre le lingue ci sono 31 registrazioni ciascuna sotto
`assets/audio/simulationsmodus/<lingua>/` (elenco con testo e voce nel README, create con
Google AI Studio); una registrazione ha la precedenza sulla sintesi vocale del browser.
Svolgimento della simulazione completa come in aula: benvenuto, «Fine della parte A» prima
della parte B, lettura delle istruzioni prima del test di concentrazione (anche quando lo si
esercita da solo). Nello svolgimento personalizzato con tempo o numero di esercizi modificati
viene riprodotto l'annuncio breve (solo il nome, i numeri sono sullo schermo). Dopo una
modifica a un testo `pm_`, rifare la registrazione: una registrazione per lingua con tutte le
frasi, poi `scripts/ansagen-schneiden.py` (istruzioni nel README). Registrazioni vere
dell'associazione: sovrascrivere il file con lo stesso nome.

### Tecnica da conoscere

- L'orologio memorizza un'**ora di fine** invece di contare i secondi (i browser rallentano
  le schede in secondo piano).
- Wake-Lock tiene acceso lo schermo; lo schermo intero è solo un extra.
- Nessuna attesa tra i blocchi, nessuna ora di fine mostrata, la pausa è indicata come
  «solo per esercitarsi».
- Numero di esercizi/tempo modificato → la frase viene letta invece della registrazione
  (che cita i valori veri). `{dauer}` usa `pm_dauer_min`/`pm_dauer_min_sek`.
- Non togliere `safeJS` in `layouts/partials/simulationsmodus.html` – altrimenti la
  modalità simulazione resta muta.

---

## 11. Generatori di apprendimento e pagina Alpha

Il materiale per «Figure e fatti» serve una volta sola – due generatori creano quindi
sempre nuovi set. Entrambi si svolgono a schermo con orologio o si stampano come fascicolo
di sei pagine (istruzioni, pagina da memorizzare, domande, foglio risposte, soluzioni;
intestazione, numero di pagina, logo CC-BY-NC). Durate e pausa (il vero intervallo nel
giorno del test) vengono da `data/testablauf.yaml`.

**Stato attuale:** i due generatori sono pubblici, come generatore di esercizi sulla pagina
«Figure e fatti» (blocco `lern-generator`, nelle tre lingue) e sulla pagina iniziale.
Le verifiche (`fakten-generator-pruefen.mjs`, `figuren-generator-pruefen.mjs`, `verhalten-pruefen.mjs`,
`wortliste-pruefen.py`) girano su questa pagina.

### Formato del fascicolo

Misure prese dallo **strumento di formattazione NCWiki** privato (`vorlage/ems.typ`).
Cornice comune: `layouts/partials/bausteine/ems-heft.html`, stili in `assets/css/style.css`
(«EMS-Heft»). Modificare una misura prima nello strumento, poi riprendere lo stesso numero.
**Riprendere solo il formato, mai i contenuti** – lo strumento è privato, il sito pubblico.
Prima di toccare le regole di stampa, leggere il commento presso `@media print` (le pagine
del fascicolo vanno in un contenitore a parte sotto `<body>`; regole legate a
`body.fg-druckt`).
Stato: `ems.typ` dopo l'allineamento ai file InDesign del Probelauf 2026 (margini 15 mm,
prima linea di base 98.66, riquadro, freccia e STOP, griglia delle figure, domande sui fatti
su due colonne in posti fissi, chiave di correzione). Le istruzioni seguono il testo del
fascicolo ufficiale in `i18n` (`fg_anl_*`, `fig_anl_*`, `ems_*`). Per verificare: stampare
un set («Salva come PDF») e confrontare la posizione di testi e linee con il foglio dello
strumento (p. es. con `pymupdf`); scarti tollerati sotto 1 pt (il browser arrotonda ai pixel).

### Generatore di fatti

Elenchi di parole in `data/fakten-generator/<lingua>.yaml` (`de.yaml`, `fr.yaml`, `it.yaml`; se
ne manca uno, il generatore mostra un avviso). FR e IT hanno `grammatik: fr|it`:
caratteristiche con una forma per genere (`{ m: "nervoso", w: "nervosa" }`), articolo davanti
alle professioni (`fragen.artikel_beruf`: L'avvocata, Lo psicologo), «d'» davanti alle diagnosi
in francese (`fragen.praep_de`), in italiano diagnosi con articolo sotto `dativ`; professioni
solo con forma femminile visibilmente diversa. L'Excel qui sotto esiste solo in tedesco;
nomi e gruppi di nomi vengono però ripresi anche in FR e IT durante l'importazione. Professioni,
malattie e tratti FR/IT: modificare direttamente nello YAML, poi `node scripts/fakten-generator-sprachen-pruefen.mjs`. Non sciogliere le categorie: una vera serie
dà a ogni fascia d'età tre professioni di **un** campo e tre malattie di **tre** tipi. Le
domande nascono da modelli di frase (`fragen`), più `namensgruppen`, `dativ`,
`nicht_attributiv`. Il browser ricorda i gruppi di nomi estratti per ultimi e li riprende solo
quando gli altri sono esauriti (con 69 gruppi: 13 set senza ripetizioni) – più gruppi,
più varietà. `scripts/fakten-listen-auslesen.py` estrae parole dai PDF ma non
sovrascrive lo YAML. Le categorie sono approvate (novembre 2026). Tutte e tre
le lingue hanno circa 80 voci per lista (professioni, malattie, tratti); nomi e gruppi di
nomi sono uguali nelle tre lingue (243 nomi, 69 gruppi) - aggiungere un nuovo nome in tutti e tre i file.

**Gestione con Excel** (file a sé, non le cartelle di testi): `ncwiki-wortliste-fakten-generator.xlsx`,
sempre aggiornato sotto *Releases → Textmappen* (https://github.com/Kroeppster/nc-wiki/releases/download/textmappen/ncwiki-wortliste-fakten-generator.xlsx).
Un foglio per elenco (Namensgruppen, Einzelne Namen, Berufe, Krankheiten, Merkmale, Dativ-Plural), più
«Anleitung» e «Übersicht» (conta con formule se le quantità minime sono raggiunte). Modificare, salvare,
caricare in `redaktion/` (il nome inizia con `ncwiki-wortliste`): `wortliste-einlesen.yml` controlla il file con
`scripts/wortliste.py` e apre una pull request con rapporto (nuovo / rimosso / avvisi). **In caso di errore**
non viene accettato nulla e non si apre nessuna pull request; l'esecuzione diventa rossa e il suo riepilogo
nomina ogni errore con foglio e riga (troppe poche parole, parola doppia, forma femminile o maschile di una professione mancante, caratteri
`< > & { }`). Quantità minime: 15 nomi singoli; almeno 5 campi professionali con almeno 3 professioni
ciascuno; almeno 3 tipi di malattia e 15 malattie; almeno 15 caratteristiche in minuscolo. L'Excel sostituisce
l'elenco **intero** (istantanea); se si basa su uno stato più vecchio, il rapporto avvisa. Si sostituiscono solo
i blocchi di parole – il commento esplicativo, i gruppi d'età e i modelli di domanda restano. Un nuovo campo o
tipo nasce inserendo un nuovo nome (corto, minuscolo, senza spazi; «Technik und Bau» darebbe un NUOVO campo
`technik_und_bau`, quindi usare l'elenco a tendina). In locale: `python3 scripts/wortliste.py ausgeben` oppure
`einlesen FILE [--probe]`; dopo modifiche allo script `python3 scripts/wortliste-pruefen.py`.

### Generatore di figure

Nessun file di dati, etichette in `i18n` (prefisso `fig_`). Ogni **serie** estrae prima il
suo stile (angoli, frastagliatura, grandezza, costruzione libera/mozzo/fasce), le 18 figure
lo seguono – altrimenti tutte le serie si somiglierebbero. Tre **livelli di difficoltà**
(scelta nel generatore di apprendimento, `STUFEN` e `serienstil` nello script): «media» è
lo stato misurato sulle serie vere, «facile» usa contorni marcati e campi di grandezza
diversa, «difficile» ciottoli lisci con campi quasi uguali. I livelli sono misurati su
queste grandezze, non tarati su persone. (I fatti hanno gli stessi tre livelli, senza liste
di parole proprie: nomi, distanza d'età, diagnosi per gruppo e distrattori – tabella in
`fakten-generator.html`.) Misurare invece di stimare:
`python3 scripts/figuren-vergleichen.py 30 [--original <PDF>] [--stufe=leicht|schwer]` (serve `pymupdf numpy scipy
pillow`; il PDF di esempio ufficiale di swissuniversities non è nel repository). Prima di
toccare il disegno, leggere l'intestazione di commenti di
`layouts/partials/bausteine/figuren-generator.html` – lì ci sono gli errori passati
(identificativi di clip doppi, campi che si frammentano, contorni levigati separatamente,
lettere nel baricentro, logo misurato come figura).

### Pagina Alpha

`content/de/alpha/` è il banco di lavoro per le nuove funzioni: protetta da password, non
collegata da nessuna parte, nelle tre lingue (`content/de|fr|it/alpha/`). Una sezione per funzione, che dice cosa
valutare. Una volta approvata, il blocco passa sulla pagina vera.
Attualmente: i generatori «Oggetti nello spazio» e test di concentrazione. Le funzioni approvate spariscono da qui; le loro verifiche girano sulla pagina vera (strumenti di valutazione e laboratorio fotocamera su «Simulazioni del test», generatore di esercizi su «Figure e fatti»).

**Generatore Oggetti nello spazio** (blocco `raum-generator`, `layouts/partials/bausteine/raum-generator.html`,
script `assets/js/bausteine/raum-generator.js`): genera esercizi con un cubo di vetro su tre livelli (`STUFEN`
nello script). Tredici tipi (`BAUARTEN`): piccoli pezzi sparsi (`KLEIN`: vite, siringa, osso …, di cui si verifica
con il calcolo che non si toccano mai), oggetti interi (`GEGENSTAENDE`), albero vascolare, fili, blocchi da
costruzione, cubi con lettere, sfere di metallo e forme libere. Angolo di vista, vetro, grigi e riempimento del
cubo sono stati misurati sulle nostre serie (dicembre 2026, 219 immagini); solo scala di grigi.
- **Risposte:** prima si estraggono cinque sequenze di movimenti che portano a cinque posizioni diverse, poi si
  sorteggia quella giusta. Mai il contrario: se si costruiscono le sbagliate a partire dalla giusta, questa si
  tradisce per i tratti in comune (prima 60 % di risposte giuste senza immagini, tirando a caso 20 %).
- **Oggetto:** la posizione più leggibile fra più posizioni casuali, poi adattato esattamente al cubo. Se una
  risposta sbagliata sembra uguale alla giusta per simmetria, si estrae un nuovo oggetto.
- **Codice** sul foglio = valore di partenza e livello, ricrea lo stesso gruppo. Cambiare l'ordine delle
  estrazioni, i tipi o i livelli rende non validi i vecchi codici.
- **Immagini:** shader WebGL proprio senza libreria 3D, disegnate in formato doppio e poi ridotte; sui
  dispositivi lenti automaticamente meno fini.
- **Frecce** come nelle istruzioni del quaderno: → la faccia sinistra viene davanti, ← la destra, ↓ quella in alto,
  ↑ quella in basso.

Verifica: `scripts/raum-generator-pruefen.mjs` (anche di notte nel banco di prova).

**Generatore di test di concentrazione** (blocco `konztest-generator`, `layouts/partials/bausteine/konztest-generator.html`,
script `assets/js/bausteine/konztest-generator.js`): genera un test di concentrazione da una famiglia di simboli e
una regola (`FAMILIEN` nello script: bandiere, colonne, bilance, scale, case, da tre a cinque regole ciascuna; testi delle
regole `kg_regel_…` in `i18n`). **Volutamente nessun simbolo dello strumento di impaginazione privato** – nuove
famiglie solo se lì non esistono. Due tipi di regole: solo il simbolo (`ziel`) o insieme al simbolo
successivo a destra (`paar`, in tre test su quattro – come 17 dei nostri 23 test di concentrazione; l'ultimo simbolo
di una riga non è allora mai un obiettivo). Ogni riga ha esattamente 10 obiettivi (come le nostre serie); un codice sul foglio
ricrea lo stesso test. Al computer una riga sta tutta in larghezza; su tablet e telefono va a capo (20 o 10 simboli),
il conteggio resta uguale. Stampato: istruzioni con riga d'esempio, pagina del test nella griglia dei veri test di concentrazione in
magenta, foglio delle soluzioni con caselle – «Valutare il test di concentrazione» legge questo PDF come test
personale. Ogni simbolo deve essere una sola macchia, centrata nel campo (lo strumento fotocamera trova le colonne
dal centro dei simboli). Verifica: `scripts/konztest-generator-pruefen.mjs` (anche di notte nel banco di prova).

### Valutare il foglio delle risposte

Una foto del foglio delle risposte compilato di una simulazione viene letta nel browser e
confrontata con le soluzioni – la foto non lascia il dispositivo. Il procedimento è quello
dello strumento di formattazione (`werkzeug/auswertung.py`), trasposto in JavaScript
(`layouts/partials/bausteine/antwortbogen-auswertung.html`, leggere il commento in testa; gli script di tutti questi blocchi si trovano con lo stesso nome in `assets/js/bausteine/*.js`; la
parte comune – immagine, caricamento, PDF, fotocamera dal vivo – è in
`bausteine/bild-lesen.html`). La **fotocamera dal vivo** cerca i quattro angoli neri già nel
mirino e scatta da sola appena il foglio è fermo; altrimenti resta «Scatta una foto» (app
fotocamera). Allo scatto fa una vera foto dove il browser lo permette (Chrome su Android);
altrimenti (iPhone, Firefox …) fino a cinque immagini video in al massimo 2,5 s, allineate tra loro
(riquadri, trasformazione affine) e mediate – meno rumore, i tratti di matita sottili restano
(`stapeln` in `bild-lesen.html`; verificato in `antwortbogen-pruefen.mjs`). L'immagine del
risultato mostra di base una **vista scansione** (raddrizzata, carta bianca, `scan` in
`bild-lesen.html`); «Mostra la foto originale» passa alla foto. La lettura avviene sempre
nell'immagine originale.
Tutte le simulazioni dal 2022 hanno lo stesso foglio. Le soluzioni sono in
`data/antwortbogen.yaml` e **non si modificano a mano**: per una nuova simulazione caricare
come sempre il PDF delle soluzioni, inserirlo in `scripts/antwortbogen-loesungen.py` e
lanciare `python3 scripts/antwortbogen-loesungen.py --schreiben` (si interrompe se non trova
esattamente 144 soluzioni). Per le simulazioni che non sono sul sito c'è «Eigener
Lösungsschlüssel»: il PDF delle soluzioni dello strumento (o una foto della pagina con la chiave
di correzione) viene letto come un foglio compilato, le caselle nere sono le soluzioni; le
righe senza casella non contano. Anche i generatori (figure, fatti, oggetti nello spazio) stampano foglio delle risposte e chiave di correzione in questo grande formato (`grosserBogen` in `bausteine/ems-heft.html`, misure da `ems.typ`; fino a 18 esercizi, altrimenti il foglio piccolo) – si compila la colonna del sottotest e la chiave del set si carica qui. Se un tale PDF contiene solo un breve elenco (la tabella di una singola serie, «1 B … 18 D»), vale prima il foglio che segue – altrimenti la serie finirebbe nella colonna «Muster zuordnen». **Serie di esercizi (una colonna)**: scegliere sottotest e serie, viene valutata solo la colonna di quel sottotest. Le soluzioni sono in `data/uebungsserien-loesungen.yaml` (nella pagina solo quelle della lingua della pagina), generate da `python3 scripts/loesungen-vereinheitlichen.py <cartella> --nur-daten` dai PDF delle soluzioni, **mai a mano**. I PDF vengono aperti da pdf.js in `static/vendor/pdfjs/`
(volutamente non da una CDN: nulla deve lasciare il dispositivo; per aggiornarlo sostituire i
due `.mjs` del pacchetto npm `pdfjs-dist`). All'AMS si segna **a matita, un tratto obliquo per
casella** (istruzione in alto sul foglio), non con crocette. La lettura misura quindi un'oscurità
graduata invece di «inchiostro sì/no», con soglie ricavate dalla foto stessa (rumore di fondo) –
volutamente diversa dallo strumento di impaginazione, dove un tratto di matita sottile spesso
spariva. Dopo modifiche alla lettura: `python3
scripts/antwortbogen-testbilder.py /tmp/ab` (foto di prova con tratti a matita noti) e
`node scripts/antwortbogen-pruefen.mjs /tmp/ab`.

### Valutare il test di concentrazione

Come il foglio delle risposte, ma con il procedimento di `werkzeug/konztest_auswertung.py`: il
foglio non ha marche di riferimento, la griglia dei 1600 simboli fa essa stessa da riferimento
(macchie magenta → griglia → posizione dalla somiglianza dei simboli uguali → trasformazione
→ inchiostro per simbolo). Conteggio secondo le istruzioni: giusti meno sbagliati meno simboli
bersaglio omessi prima dell'ultimo segnato (valore grezzo); una barra viola indica quest'ultimo.
Toccare l'immagine inverte un segno. Inchiostro per simbolo: quanto è più scuro della carta subito
accanto (così le ombre non disturbano), meno ciò che lo stesso simbolo senza segno ha nello stesso
punto. La soglia «segnato» si ricava da ogni immagine; se i tratti non si distinguono chiaramente
(troppi casi dubbi, riflessi), la pagina chiede una nuova foto invece di un risultato incerto. Partial `layouts/partials/bausteine/konztest-auswertung.html`. Griglia, posizione e
soluzione di tutti i test di concentrazione del sito con foglio delle soluzioni in
`data/konztest.yaml`, generato da `python3 scripts/konztest-loesungen.py --schreiben`:
disegnare la pagina del test, trovare i 40 × 40 simboli come macchie, raggruppare i simboli
uguali in classi; nel foglio delle soluzioni cercare le caselle riempite e posarle sulla
griglia. Controlli: 40 × 40 trovati, soluzione univoca, «10 per riga» dove previsto, e la prova
della regola (ogni regola dipende solo dal simbolo e da un vicino). Un nuovo test va nella lista
`KONZTESTS` dello script, il suo numero in francese e italiano in `NUMMERN` (le serie francesi
2025 sono spostate di uno: FR S02 = DE S03; lo script confronta ogni foglio con quello tedesco).
Esclusi: simulazioni 2024 e 2025 (nessun
foglio delle soluzioni sul sito), 2025 S18 (i simboli si toccano), 2021 S03 (caselle messe a mano, non univoche), 2022 S02
(simboli stampati in nero – un test di concentrazione ha sempre i simboli a colori; la pagina
rifiuta i test caricati stampati in nero). **Test
proprio:** nella scelta «Test di concentrazione proprio» caricare compito e foglio delle
soluzioni in PDF (uno o due file); il blocco `konztest-lesen.html` li legge con lo stesso
procedimento nel browser e li memorizza. Se il procedimento cambia, adattare entrambi –
`scripts/konztest-pruefen.mjs` confronta browser e script su PDF del sito. Verificare: `python3
scripts/konztest-testbilder.py /tmp/kt` e `node scripts/konztest-pruefen.mjs /tmp/kt` (dalla
cartella del repository).

---

## 12. Area membri

`content/<lingua>/mitglieder/` – non nel menu, cifrata con password alla pubblicazione
(StatiCrypt, `scripts/encrypt-protected-pages.mjs`).

### Cosa offre la protezione

Tiene lontani motori di ricerca e visite casuali, ma **non è un login**: una password
comune; la pagina cifrata è pubblica e può essere attaccata offline; **i PDF collegati non
sono protetti** (chi conosce l'indirizzo può scaricarli). Quindi solo cose interne senza
rischi – niente dati personali, estratti conto, candidature.

### Nuova pagina protetta

Come ogni pagina, in più `geschuetzt: true` nell'intestazione (in tutte e tre le lingue).
Questo mette `noindex`, toglie la pagina da ricerca, sitemap e RSS e la cifra. Elenco di
PDF: `download_ordner: "downloads/mitglieder"`.

### Password

- Vale **due ore** dall'ultimo accesso, per tutte le pagine membri e lingue
  (`MERKDAUER_MINUTEN` in `scripts/passwort-vorlage.html`). Il browser conserva un valore di
  controllo con sale, non la password. Uscire: aggiungere `?staticrypt_logout`
  all'indirizzo.
- **Cambiare:** *Settings → Secrets and variables → Actions →* `MITGLIEDER_PASSWORT` →
  nuova password (almeno 16 caratteri casuali) → poi *Actions → Deploy Hugo site to GitHub
  Pages → Run workflow*. Nuova password nel gestore di password e ai membri. Il `SALZ` dello
  script resta.
- **Costruzione rossa con «Kein Passwort gesetzt»:** manca il secret – la costruzione si
  interrompe di proposito invece di pubblicare in chiaro. Per le pull request solo un
  avviso.
- In locale: `npm run build && STATICRYPT_PASSWORD='test' npm run schuetzen`, risultato in
  `public/mitglieder/`.

---

## 13. Moduli

Il sito non ha un server; i moduli passano per **Formhook** (formhook.app, dati presso
Hetzner in Germania, piano gratuito: 5 moduli, 250 invii al mese). Gli indirizzi si trovano
in **`data/formulare.yaml`** – un nuovo indirizzo si inserisce solo lì.

| Modulo | Dove | Modulo Formhook | va a | File |
| --- | --- | --- | --- | --- |
| Contatto | `/it/kontakt/` | «Kontakt» | PR | `layouts/partials/contact-form.html` |
| Partecipare (iscrizione) | `/it/ueber-uns/mitmachen/` | «Mitmachen» | presidenza | `layouts/partials/mitmachen-form.html` |
| Testimonianza | `/it/ems/erfahrungsberichte/bericht-einreichen/` | «Erfahrungsbericht» | IT | `layouts/partials/experience-form.html` |
| Segnalare un errore | serie di esercizi (panoramica e sottopagine) | «Fehler melden» | QK | `layouts/partials/report-error-general.html` |
| Richiesta di sponsoring | `/it/unterstuetzer-innen/sponsoren/` | «Sponsoring» | finanze | `layouts/partials/sponsoring-form.html` |

**Chi riceve cosa:** Formhook invia ogni invio per e-mail all'indirizzo dell'account (Gmail
dell'associazione). Il piano gratuito non permette un indirizzo per modulo; dei filtri Gmail
in base al nome del modulo inoltrano alla persona responsabile. In Formhook, per ogni
modulo: notifica e-mail attiva, «Origini consentite» `https://kroeppster.github.io`,
`https://nc-wiki.ch`, `https://www.nc-wiki.ch`, Turnstile disattivato (altrimenti si carica
uno script di Cloudflare per tutti i visitatori). Formhook non cancella mai nulla da solo:
cancellare di tanto in tanto gli invii evasi nella dashboard.

**Protezione antispam:** ogni modulo ha un campo `_gotcha` invisibile per le persone. Se un
robot lo compila, il sito non invia nulla ma mostra «Grazie».

**Le testimonianze arrivano per e-mail:** ogni invio con tutti i campi, più `dateiname`
(percorso nel repository, nella cartella della lingua del modulo) e `dateiinhalt` (il file
pronto, con i sottotitoli di quella lingua). Verificare la testimonianza, poi crearla:
nell'editor web sotto «Testimonianze» della lingua, una nuova voce con i campi dell'e-mail,
oppure su GitHub con «Add file» sotto il percorso di `dateiname` e il contenuto di
`dateiinhalt`. Chi sceglie «Prima» come anno non ha la voce `jahr:` – senza anno la
testimonianza non appare nella panoramica: chiedere e completare. Prima della creazione
nulla è pubblico.

L'invio in background è gestito da `layouts/partials/formular-senden.html` (contatto,
partecipare, sponsoring), da uno script in `experience-form.html` e da uno in
`layouts/partials/footer.html` (moduli con la classe `report-error`). Un nuovo modulo in un
nuovo punto è un intervento di sviluppo; completare poi l'informativa sulla privacy
(sezione moduli) e `scripts/verhalten-pruefen.mjs`.

---
## 14. Impostazioni in hugo.toml

Sotto `[params]`:

| Campo | Effetto |
| --- | --- |
| `ems_exam_date = '2027-07-09T08:00:00+02:00'` | obiettivo del conto alla rovescia sulla pagina iniziale (fuso orario obbligatorio). Passata la data, il conto alla rovescia scompare e la costruzione avvisa finché non si inserisce la data successiva. Il testo sopra il conto alla rovescia riprende la data da qui: se contiene `{datum}` (cartella Excel, pagina iniziale, «Conto alla rovescia»), viene inserita per esteso. La linea del tempo, le Q&A e la pagina «AMS» citano la data a parte – da adattare a mano. |
| `google_analytics_id` | Google Analytics; vuoto = disattivato |
| `google_site_verification` | conferma per la Google Search Console (sulla pagina iniziale); vuoto = nessuna |
| `social_instagram`, `social_discord`, `social_linkedin` | pulsanti nel piè di pagina; vuoto = nessun pulsante |
| `hinweis_fenster` | finestra alla prima visita (testo: `alpha_notice_…` in `i18n`); `false` = disattivata, `true` = appare una volta per browser |
| `newsletter_url` | interruttore della newsletter: vuoto = nascosta (nessun blocco nel piè di pagina, nessun pulsante nella pagina iniziale, pagine newsletter escluse da ricerca e sitemap); compilato (ad es. `'/newsletter-einschreiben/'`) = online. Vedi `docs/NEWSLETTER-BREVO.md` |

Google Analytics si carica **solo** se nel banner dei cookie è stato scelto «Accetta». Il
link «Impostazioni dei cookie» sotto «Informazioni legali» riapre il banner; «Rifiuta»
spegne subito Analytics e ne cancella i cookie (link visibile solo con `google_analytics_id`).
Testi del banner: `i18n`, prefisso `cookie_`.

### llms.txt per gli assistenti IA

`/llms.txt` e `/llms-full.txt` (e anche `/fr/…` e `/it/…`) descrivono il sito per gli
assistenti IA come ChatGPT, Claude o Perplexity (proposta di llmstxt.org, non uno standard
consolidato; non è confermato che i grandi fornitori leggano il file). Hugo li ricostruisce a
ogni pubblicazione, **niente da curare a mano**: `llms.txt` = breve descrizione e tutte le pagine
pubbliche con la descrizione della loro intestazione, `llms-full.txt` = il testo completo di
tutte le pagine pubbliche, più le domande frequenti e i dati delle università presi da `data/`.
Introduzione = testo d'apertura della pagina iniziale. Testi fissi: `i18n`, prefisso `llms_`.
Modelli: `layouts/index.llms.txt`, `layouts/index.llmsfull.txt`, scelta e ordine delle pagine
`layouts/partials/llms/seiten.html`; attivato in `hugo.toml` (`[outputs]`). Le pagine protette,
`noindex` e le pagine newsletter nascoste non ci sono, come nella sitemap.
`scripts/ausgabe-pruefen.py` verifica prima di ogni pubblicazione che tutti i link siano validi.
Utile davvero solo dopo il passaggio a nc-wiki.ch (si cerca `nc-wiki.ch/llms.txt`).

---

## 15. Testi fissi (i18n)

`i18n/de.yaml`, `fr.yaml`, `it.yaml` contengono tutti i testi che non appartengono a una
pagina: pulsanti, moduli, banner dei cookie, annunci, etichette. A sinistra la chiave, a
destra il testo; **i tre file hanno le stesse chiavi**. Modificare un testo sempre nei tre
file. Una nuova chiave ha effetto solo se viene usata in `layouts/`.

---

## 16. Design: colori, carattere, logo, elenco delle sezioni

### Colori

Tutto in `assets/css/style.css`, in alto come variabili. Ci sono **due palette**:
`:root{…}` (chiara) e `:root[data-theme="dark"]{…}` (scura) – modificare un colore sempre in
entrambe.

- `--color-signal` è il colore dei link e del marchio, `--color-btn-bg` lo sfondo dei
  pulsanti pieni. In modalità scura differiscono di proposito (link chiaro, ma contrasto
  sufficiente per il testo bianco dei pulsanti) – adattare entrambi.
- `--cta-from`/`--cta-to` e `--color-avatar-0…5` esistono solo in chiaro, perché ci sta
  sopra testo bianco – non renderli mai troppo chiari.
- Profondità: `--shadow-sm|md|lg`, `--glow-*`, `--band-*`, `--color-section-alt`. Le ombre
  sono più forti in modalità scura.
- Prima di ogni cambio di colore verificare il contrasto («WCAG contrast checker»): testo
  4.5 : 1, titoli grandi 3 : 1, in entrambe le modalità.

### Carattere

**Poppins** (titoli) e **Inter** (testo), serviti da `static/fonts/` (non caricati da
Google – protezione dei dati). Licenza: SIL Open Font License, il testo si trova in
`static/fonts/OFL.txt` e deve accompagnare i file. Sostituire: mettere lì il `.woff2` **e** adattare il blocco
`@font-face` e `--font-display`/`--font-body`, oltre alle tre righe `rel="preload"` in
`layouts/partials/head.html` (altrimenti la pagina salta al cambio di carattere).

### Logo e favicon

Logo: `static/images/logo.webp` (intestazione, hero, fascia del marchio; 28 KB, generato dal
file sorgente `logo.svg`, troppo pesante da mostrare con 214 KB). È disegnato scuro e
diventa bianco tramite filtro in modalità scura e nella fascia scura (`--logo-filter`,
`.brand-band-logo`). Un nuovo logo multicolore ha bisogno di una soluzione propria. Il
favicon (`static/favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`) non viene generato
automaticamente – con un nuovo logo rifarlo con uno strumento per immagini o favicon e
caricarlo con gli stessi nomi.

### Elenco delle sezioni («In questa pagina»)

Nasce automaticamente dai sottotitoli `##` (da due in su) e dai titoli che vengono dai
modelli (pagine Uniguide, Q&A, modalità simulazione, riquadro dei download). Hugo la riempie
già durante la costruzione (`layouts/partials/abschnitte.html`), così dopo il caricamento
non salta nulla; un nuovo titolo di modello ha bisogno di un `id` e va generato in anticipo
in `single.html`/`list.html` (vedi `vorlagen-html`). Da 1100 px a destra del testo,
sotto chiuso sopra il testo. Codice: `layouts/partials/seiten-uebersicht.html`, griglia
`.seite-raster`/`.mit-liste` in `single.html`/`list.html`, etichetta `auf_dieser_seite`. Non
tornare a: blocco tra titolo e testo, barra che appare solo scorrendo, fila orizzontale che
scorre. Lo script aspetta `DOMContentLoaded`, ricostruisce l'elenco da tutti i titoli, prende spazio dal margine (`--rand-ausbruch`) e ha bisogno di
`--sprung-abstand`/`--kopf-hoehe` perché le ancore non finiscano sotto l'intestazione.

---

## 17. Eliminare un'intera sezione

- Eliminare `_index.md` e tutte le pagine sotto, **in tutte e tre le lingue**. La voce di
  menu sparisce con esse.
- La costruzione resta rossa finché dei link puntano alla sezione – adattare quei punti.
- PDF e immagini sotto `assets/` o `static/` non vengono eliminati insieme.
- Alternativa nella cartella Excel: segnare titolo e tutti i testi con `!Eliminare!`.

---

## 18. Automazioni (GitHub Actions)

| Workflow | Quando | Cosa |
| --- | --- | --- |
| `hugo.yml` | ogni modifica a `main`, ogni pull request | costruire, spazi non separabili (`scripts/typografie.mjs`: FR prima di ! ? : ;, DE in «z. B.», date, CHF), ricerca (Pagefind), verificare i link interni (blocca), cifrare l'area membri, impostare i titoli dei PDF (`scripts/pdf-angaben.py`), verificare il sito finito (`scripts/ausgabe-pruefen.py`: indirizzi senza percorso del progetto, titolo/descrizione/h1/lingua, pagine protette cifrate e mai in chiaro; blocca), pubblicare (solo `main`) |
| `links-extern.yml` | una volta alla settimana, a mano (*Run workflow*) | verificare i link verso altri siti; rossa se uno è rotto (non modifica il sito) |
| `pruefstand.yml` | ogni notte, a mano (*Run workflow*) | costruire e percorrere il sito in un browser (`scripts/verhalten-pruefen.mjs`, `seiten-pruefen.mjs`, `antwortbogen-pruefen.mjs`, `konztest-pruefen.mjs`); rossa se qualcosa non fa ciò che deve (non modifica il sito) |
| `textmappen.yml` | ogni modifica a `main` | cartelle Excel recenti nella release «Textmappen» |
| `texte-einlesen.yml` | cartella caricata in `redaktion/` | leggere, costruire di prova, pull request con rapporto |
| `wortliste-einlesen.yml` | `ncwiki-wortliste*.xlsx` caricato in `redaktion/` | controllare, leggere, costruire di prova, pull request con rapporto; in caso di errore nessuna pull request, esecuzione rossa |
| `neue-saison.yml` | a mano (*Run workflow*) | cambio di stagione come pull request |

Una costruzione fallita non mette il sito offline; resta l'ultima versione buona. Versione
di Hugo: fissata in `hugo.yml` – aumentandola, testare anche in locale.

---

## 19. Verificare il sito

**Senza un proprio computer:** l'esecuzione «Prüfstand» costruisce il sito ogni notte e
lo percorre in un browser (modalità scura, scelta della lingua, ricerca, moduli, modalità
simulazione, strumenti di valutazione). Se è rossa, nel registro del passo rosso c'è una
riga con «FEHLT». Avviarla a mano: *Actions → Prüfstand → Run workflow*. «Externe Links
prüfen» verifica una volta alla settimana tutti i link verso altri siti; se è rossa,
indica il link morto e la pagina in cui si trova. Ciò che segue riguarda solo il lavoro
sul proprio computer.

La costruzione verifica da sé i link interni e il sito finito (`scripts/ausgabe-pruefen.py`,
vedi l'intestazione del file). In più ci sono script di verifica (in locale,
con il sito costruito sotto `public/`):

```bash
npm run build
npx http-server public -p 8099 -s &
BREITEN=1280,768,390 MODI=light,dark node scripts/seiten-pruefen.mjs  # layout, contrasto, immagini
python3 scripts/struktur-pruefen.py                                  # doppioni, pagine irraggiungibili, link morti
python3 scripts/ausgabe-pruefen.py public                            # indirizzi, titoli, h1, lingua (come la costruzione)
npx pagefind --site public && node scripts/verhalten-pruefen.mjs     # uso, moduli (Formhook intercettato)
node scripts/fakten-generator-pruefen.mjs                            # 150 set + PDF
node scripts/fakten-generator-sprachen-pruefen.mjs                    # set FR/IT + stampa
node scripts/figuren-generator-pruefen.mjs                           # 12 set + PDF
node scripts/raum-generator-pruefen.mjs                              # Oggetti nello spazio: frecce, soluzioni, stampa
python3 scripts/antwortbogen-testbilder.py /tmp/ab && node scripts/antwortbogen-pruefen.mjs /tmp/ab  # foto di fogli
python3 scripts/konztest-testbilder.py /tmp/kt && node scripts/konztest-pruefen.mjs /tmp/kt              # foto del test di concentrazione
ADRESSE=http://127.0.0.1:8123/fr node scripts/antwortbogen-pruefen.mjs /tmp/ab        # (fr/it: stesse verifiche)
python3 scripts/texte-mappe-pruefen.py                               # cartelle Excel
python3 scripts/wortliste-pruefen.py                                 # elenco di parole (Excel)
node scripts/editor-rundlauf.mjs                                     # editor web
```

Altra porta: `ADRESSE=http://127.0.0.1:8123` davanti. Atteso: esattamente 15 pagine
irraggiungibili (area membri, Alpha e le tre pagine «Iscrizione confermata»; se la
newsletter è nascosta, `newsletter_url` vuoto, si aggiungono le sei pagine
«Iscriviti»/«Disiscriviti», quindi 21). Provare una nuova verifica prima su un errore vero e
noto, e togliere i falsi allarmi – altrimenti presto nessuno la legge più.

---

## 20. Servizi terzi e accessi

| Servizio | Per cosa |
| --- | --- |
| GitHub Pages / Actions | hosting e automazione. Passaggio a `www.nc-wiki.ch`: preparato, passo per passo in `docs/DOMAIN-UMZUG.md` (in tedesco). |
| Dominio `nc-wiki.ch` | Registrato presso **Hostpoint**, DNS (nameserver) presso **Servertown** – modificare quindi le voci DNS (sito, Brevo, mail) presso Servertown, non nel pannello Hostpoint. Voci Brevo (DKIM, DMARC) da dicembre 2026; non eliminarle. |
| Formhook | moduli ([13](#13-moduli)) |
| Pages CMS | editor web ([4](#4-editor-web-pages-cms-nel-dettaglio)) |
| Pagefind | ricerca, gira tutta nel browser |
| Google Analytics | solo dopo consenso |
| Instagram, Discord | solo link |

**Gli accessi non vanno mai nel repository** – anche i file eliminati restano leggibili
nella cronologia. Vanno in un gestore di password comune dell'associazione, almeno:
owner/admin del repository, `MITGLIEDER_PASSWORT`, login Formhook (quale modulo per cosa,
filtri Gmail di inoltro), admin di Instagram/Discord,
registrar e accesso del dominio `nc-wiki.ch`, la casella `sponsoring@nc-wiki.ch`.

---

## 21. Dove finisce il «semplice compilare»?

**Da fare da sé:** tutto ciò che si descrive come «impostare il campo X del file Y sul
valore Z», dove Y è uno dei file citati qui.

**Chiedere aiuto** (qualcuno che conosce Hugo/il web o un assistente IA con accesso al
repository):

- nuovo tipo di pagina, sezione, modulo o elemento interattivo;
- modifiche sotto `layouts/`, `assets/css/` o `.github/workflows/`;
- nuovo carattere, nuovo favicon;
- tutto ciò che tocca più punti insieme (variabili di colore, `data/testablauf.yaml`,
  `data/subtests.yaml`).
