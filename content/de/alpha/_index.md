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

## Lern-Generator (Figuren und Fakten lernen)

Würfelt neue Sets für «Figuren lernen» (18 Figuren) und «Fakten lernen»
(15 Patient\*innen, 18 Fragen) – einzeln oder beide zusammen wie am Testtag:
erst beide einprägen, dann die Ablenkung, dann beide abfragen. Per Häkchen
wählen, was geübt wird; die Zeiten passen sich dem Testtag an.

Zu beurteilen: **Schwierigkeit und Realismus.** Sind die Figuren
unterscheidbar genug, um sie sich in vier Minuten zu merken – und unterscheiden
sich die Serien genug voneinander? Klingen Namen, Berufe, Merkmale und
Diagnosen wie im echten Testheft, und sind die Fragen eindeutig? Und gedruckt:
Sehen Antwortbogen und Lösungen aus wie im Testheft?

```baustein
lern-generator
```

## Objekte im Raum (Generator)

Würfelt neue Aufgaben für «Objekte im Raum»: ein durchsichtiger Würfel mit einem
Objekt, links die Ausgangslage, rechts nach zwei Bewegungen, dazu fünf
Pfeilfolgen, genau eine richtig. Die Bilder entstehen direkt im Browser, jedes
Set ist neu. Echte Gegenstände (Hammer, Stuhl, Tasse, Schlüssel, Pilz, Lok,
Flugzeug, Kaktus, Schraubenschlüssel), Bauklötze, Buchstabenklötze und
Metallkugeln, dazu frei geformte Objekte (Schlauch, Kristall mit Stacheln,
verschlungene Ringe, Molekül, Klötze, Spritzer) – grau wie im Heft oder aus
Chrom, Messing, Holz, Stein und farbigem Lack. Drei Stufen: «leicht» mit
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

## Antwortbogen auswerten

Wer eine Testsimulation zu Hause auf Papier gelöst hat, fotografiert den
Antwortbogen und bekommt seine Punkte je Untertest – ohne die 144 Lösungen
von Hand abzugleichen. Gelesen wird
direkt im Browser: Das Foto verlässt das Gerät nicht. Geht für die
Testsimulationen 2022 bis 2026, alle haben denselben Antwortbogen – und für
jede andere Simulation mit demselben Bogen: unter «Eigener Lösungsschlüssel»
das Lösungs-PDF wählen (darin der Antwortbogen mit den richtigen
Kästchen schwarz). «Live-Kamera» sucht die vier schwarzen Ecken schon im
Sucher und löst selbst aus, sobald der Bogen ruhig im Bild liegt; «Foto
aufnehmen» öffnet die Kamera-App des Handys, «Bild oder PDF wählen» nimmt ein
vorhandenes Foto oder einen Scan.

Zu beurteilen ist vor allem, **ob es mit echten Handyfotos klappt**: schräg,
im Schatten, mit hartem und weichem Bleistift, mit radierten Strichen (markiert
wird wie oben auf dem Bogen verlangt: ein schräger Strich je Kästchen). Stimmen
die gelesenen Markierungen? Werden unsichere Zeilen (orange)
sinnvoll markiert, und lassen sie sich leicht korrigieren? Liest die Seite einen eigenen Konztest richtig ein? Und: Sind die
Hinweise verständlich, wenn ein Foto nicht taugt?

```baustein
antwortbogen-auswertung
```

## Konzentrationstest auswerten

Dasselbe für den Konzentrationstest: Foto (oder Live-Kamera, Scan, PDF) des
bearbeiteten Blatts, gezählt nach der Regel der Anleitung – richtig markiert
minus falsch markiert minus ausgelassene Zielzeichen vor dem letzten
markierten Zeichen. Der Bogen hat keine schwarzen Ecken; das Raster der 1600
Zeichen selbst dient als Marke. Zur Wahl
stehen alle Konztests der Webseite mit Lösungsblatt (Testsimulationen 2022,
2023, 2026 und die Übungsserien) – oder ein eigener: Aufgabe und Lösungsblatt
als PDF hochladen.

Zu beurteilen: **Klappt es mit echten Fotos und verschiedenen Stiften?**
Werden durchgestrichene, eingekreiste oder nur angetippte Zeichen richtig
erkannt? Lässt sich eine falsch gelesene Markierung leicht durch Tippen
korrigieren?

```baustein
konztest-auswertung
```
