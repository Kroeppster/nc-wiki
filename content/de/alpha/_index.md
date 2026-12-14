---
title: "Alpha – Funktionen im Test"
geschuetzt: true
# Kein RSS-Feed (siehe content/de/mitglieder/_index.md).
outputs: ["html"]
---

Diese Seite ist **nicht Teil der öffentlichen Website**. Hier stehen neue
Funktionen, solange sie noch nicht freigegeben sind – zum Ausprobieren,
Kaputtmachen und Beurteilen, bevor sie auf eine echte Seite kommen.

Sie liegt hinter demselben Passwort wie der Mitgliederbereich, ist in keinem
Menü verlinkt, steht nicht in der Sitemap und wird von der Suche nicht
gefunden. Suchmaschinen bekommen zusätzlich ein `noindex`.

*Was hier steht, kann jederzeit verschwinden oder sich ändern.*

## Objekte im Raum (Generator)

Würfelt neue Aufgaben für «Objekte im Raum»: ein durchsichtiger Würfel mit einem
Objekt, links die Ausgangslage, rechts nach zwei Bewegungen, dazu fünf
Pfeilfolgen, genau eine richtig. Die Bilder entstehen direkt im Browser, jedes
Set ist neu. Echte Gegenstände (Hammer, Stuhl, Tasse, Schlüssel, Pilz, Lok,
Flugzeug, Kaktus, Schraubenschlüssel,
Schreibtischlampe, Giesskanne, Schaufel), Bauklötze, Buchstabenklötze und
Metallkugeln, dazu frei geformte Objekte (Schlauch, Kristall mit Stacheln,
verschlungene Ringe, Molekül, Klötze, Spritzer) – alles in Graustufen wie im
Heft, aber mit verschiedenen Oberflächen: Chrom, mattes Metall, Holz, Stein, Lack. Drei Stufen: «leicht» mit
auffälligen Formen und einfachen falschen Antworten, «schwer» mit falschen
Antworten, die nahe bei der richtigen liegen. Am Bildschirm mit Uhr und Auswertung, gedruckt wie eine
Übungsserie mit Antwortbogen und Lösungen.

Zu beurteilen: **Sind die Aufgaben lösbar und realistisch?** Sieht man das
Objekt gut genug, um die Lage zu erkennen? Sind die Aufgaben zu leicht oder zu
schwer im Vergleich zu unseren Serien? Stimmt die Lösung immer – und gibt es
Aufgaben, bei denen zwei Antworten gleich aussehen?

```baustein
raum-generator
```

## Konzentrationstest (Generator)

Würfelt einen neuen Konzentrationstest: 40 Zeilen zu 40 Zeichen, dazu eine Regel,
welche Zeichen zu markieren sind. Die Zeichen sind eigene Familien (Fahnen,
Säulen, Waagen, Treppen, Häuser), bewusst nicht die unseres Formatierungstools. Am
Bildschirm mit Uhr und Auswertung wie im Test (richtig minus falsch minus
ausgelassen), gedruckt mit Anleitung, Testseite in Magenta und Lösungsblatt.

Zu beurteilen: **Sind die Zeichen gross und deutlich genug, und sind die Regeln
eindeutig?** Ist der Test zu leicht oder zu schwer im Vergleich zu unseren
Serien?

```baustein
konztest-generator
```
