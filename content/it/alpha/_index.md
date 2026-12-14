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

## Oggetti nello spazio (generatore)

Genera nuovi esercizi per «Oggetti nello spazio»: un cubo trasparente che
contiene un oggetto, a sinistra la posizione di partenza, a destra dopo due
movimenti, con cinque combinazioni di frecce di cui una sola è giusta. Le
immagini vengono create direttamente nel browser, ogni gruppo è nuovo. Oggetti
reali (martello, sedia, tazza, chiave, fungo, locomotiva, aereo, cactus,
chiave inglese,
lampada da scrivania, annaffiatoio, pala), blocchi da costruzione, cubi con lettere e sfere di metallo,
oltre a forme libere (tubo, cristallo con punte, anelli intrecciati, molecola,
blocchi, schizzo) – tutto in scala di grigi come nel
quaderno, ma con superfici diverse: cromo, metallo opaco, legno, pietra, lacca. Tre livelli: «facile» con forme ben riconoscibili e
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

## Test di concentrazione (generatore)

Genera un nuovo test di concentrazione: 40 righe di 40 simboli, con una regola
che indica quali simboli segnare. I simboli sono famiglie nostre (bandiere,
colonne, bilance, scale, case), volutamente diverse da quelle del nostro strumento di
impaginazione. Sullo schermo con cronometro e valutazione come nel test (giuste
meno sbagliate meno tralasciate), stampato con istruzioni, pagina del test in
magenta e foglio delle soluzioni.

Da valutare: **i simboli sono abbastanza grandi e chiari, e le regole sono
univoche?** Il test è troppo facile o troppo difficile rispetto alle nostre
serie?

```baustein
konztest-generator
```
