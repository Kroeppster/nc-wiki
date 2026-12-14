---
title: "Alpha – funzioni in prova"
geschuetzt: true
# Kein RSS-Feed (siehe content/it/mitglieder/_index.md).
outputs: ["html"]
---

Questa pagina **non fa parte del sito pubblico**. Qui si trovano le nuove
funzioni finché non sono approvate – per provarle, spingerle al limite
e valutarle prima che arrivino su una pagina vera.

È protetta dalla stessa password dell'area soci, non è collegata in nessun
menu, non compare nella mappa del sito e non viene trovata dalla ricerca. I
motori di ricerca ricevono inoltre un `noindex`.

*Ciò che si trova qui può sparire o cambiare in qualsiasi momento.*

## Generatore di esercizi (memorizzazione di figure e fatti)

Genera nuovi set per «Memorizzazione di figure» (18 figure) e «Memorizzazione
di fatti» (15 pazienti, 18 domande) – separatamente o entrambi insieme come il
giorno del test: prima memorizzare entrambi, poi la fase intermedia, poi
rispondere a entrambi. Con le caselle si sceglie che cosa esercitare; i tempi
si adattano al giorno del test.

Da valutare: **difficoltà e realismo.** Le figure sono abbastanza
distinguibili da poterle memorizzare in quattro minuti – e le serie si
distinguono abbastanza l'una dall'altra? Nomi, professioni, caratteristiche e
diagnosi suonano come in un vero fascicolo del test, e le domande sono chiare?
In italiano in particolare: concordanze («la paziente nervosa», «lo
psicologo», «l'avvocata») e formulazione delle domande sono corrette? E in
stampa: foglio delle risposte e soluzioni sembrano quelli del fascicolo del test?

```baustein
lern-generator
```

## Oggetti nello spazio (generatore)

Genera nuovi esercizi per «Oggetti nello spazio»: un cubo trasparente che
contiene un oggetto, a sinistra la posizione di partenza, a destra dopo due
movimenti, con cinque combinazioni di frecce di cui una sola è giusta. Le
immagini vengono create direttamente nel browser, ogni gruppo è nuovo. Oggetti
reali (martello, sedia, tazza, chiave, fungo, locomotiva, aereo, cactus,
chiave inglese), blocchi da costruzione, cubi con lettere e sfere di metallo,
oltre a forme libere (tubo, cristallo con punte, anelli intrecciati, molecola,
blocchi, schizzo) – in grigio come nel quaderno o in cromo, ottone, legno,
pietra e lacca colorata. Tre livelli: «facile» con forme ben riconoscibili e
risposte sbagliate semplici, «difficile» con risposte sbagliate vicine a
quella giusta. Sullo
schermo con cronometro e valutazione, stampato come una serie di esercizi con
foglio delle risposte e soluzioni.

Da valutare: **gli esercizi sono risolvibili e realistici?** Si vede l'oggetto
abbastanza bene per riconoscerne la posizione? Gli esercizi sono troppo facili
o troppo difficili rispetto alle nostre serie? La soluzione è sempre giusta – e
ci sono esercizi in cui due risposte sembrano uguali?

```baustein
raum-generator
```

## Valutare il foglio delle risposte

Chi ha risolto a casa su carta una simulazione del test fotografa il foglio delle
risposte e ottiene i punti per sottotest – senza confrontare a mano le 144
soluzioni. La lettura avviene
direttamente nel browser: la foto non lascia il
dispositivo. Funziona per le simulazioni del test dal 2022 al 2026, che hanno
tutte lo stesso foglio delle risposte – e per ogni altra simulazione con lo stesso
foglio: sotto «Chiave di correzione propria» scegliere il PDF delle soluzioni
(con il foglio delle risposte in cui le caselle giuste sono
annerite). «Fotocamera dal vivo» cerca i quattro angoli neri già
nell'inquadratura e scatta da sola appena il foglio è fermo nell'immagine;
«Scatta una foto» apre la fotocamera del telefono, «Scegli immagine o PDF» usa una foto o una scansione esistente.

Da valutare soprattutto: **funziona con vere foto del telefono** – storte,
all'ombra, con matita dura o morbida, con tratti cancellati (si segna come
richiesto in alto sul foglio: un tratto obliquo per casella)? I segni letti
sono giusti? Le righe incerte (in arancione) sono segnalate in modo
sensato e facili da correggere? La pagina legge correttamente un test di
concentrazione proprio? E: le indicazioni sono comprensibili
quando una foto non va bene?

```baustein
antwortbogen-auswertung
```

## Valutare il test di concentrazione

Lo stesso per il test di concentrazione: foto (o fotocamera dal vivo,
scansione, PDF) del foglio svolto, contata secondo la regola delle
istruzioni – segni giusti meno segni sbagliati meno segni bersaglio omessi
prima dell'ultimo segno marcato. Il foglio non ha angoli neri; è la griglia
dei 1600 segni stessa a servire da riferimento. Si possono scegliere tutti i test di concentrazione del
sito con foglio delle soluzioni (simulazioni del test 2022, 2023, 2026 e serie
di esercizi) – oppure uno proprio: caricare esercizio e soluzioni in PDF.

Da valutare: **funziona con vere foto e penne diverse?** I segni barrati,
cerchiati o appena toccati vengono riconosciuti bene? Un segno letto male si
corregge facilmente con un tocco?

```baustein
konztest-auswertung
```
