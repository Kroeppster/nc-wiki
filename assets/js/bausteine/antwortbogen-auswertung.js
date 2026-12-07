/* Skript des Bausteins «antwortbogen-auswertung» - eingebunden und erklaert in
   layouts/partials/bausteine/antwortbogen-auswertung.html. Diese Datei laeuft beim Bauen durch
   Hugo (resources.ExecuteAsTemplate): Die Ausdruecke in doppelten geschweiften
   Klammern setzen die Texte der jeweiligen Sprache (i18n/) und Adressen ein. */
(function(){
  var el = function(id){ return document.getElementById(id); };
  var D = JSON.parse(el('ab-daten').textContent);
  var SPRACHE = {{ .Site.Language.Lang | jsonify | safeJS }};
  var T = {
    liest: {{ i18n "ab_liest" | jsonify | safeJS }},
    fehlerBild: {{ i18n "ab_fehler_bild" | jsonify | safeJS }},
    messenger: {{ i18n "bl_messenger" | jsonify | safeJS }},
    fehlerKlein: {{ i18n "ab_fehler_klein" | jsonify | safeJS }},
    fehlerKein: {{ i18n "ab_fehler_kein" | jsonify | safeJS }},
    fehlerFlach: {{ i18n "ab_fehler_flach" | jsonify | safeJS }},
    fehlerUnscharf: {{ i18n "ab_fehler_unscharf" | jsonify | safeJS }},
    drei: {{ i18n "ab_hinweis_drei" | jsonify | safeJS }},
    keine: {{ i18n "ab_hinweis_keine" | jsonify | safeJS }},
    verzerrt: {{ i18n "ab_hinweis_verzerrt" | jsonify | safeJS }},
    zeilen: {{ i18n "ab_hinweis_zeilen" | jsonify | safeJS }},
    versetzt: {{ i18n "ab_hinweis_versetzt" | jsonify | safeJS }},
    blass: {{ i18n "ab_hinweis_blass" | jsonify | safeJS }},
    rauschen: {{ i18n "ab_hinweis_rauschen" | jsonify | safeJS }},
    summe: {{ i18n "ab_ergebnis" | jsonify | safeJS }},
    untertest: {{ i18n "ab_untertest" | jsonify | safeJS }},
    serieName: {{ i18n "ab_serie_name" | jsonify | safeJS }},
    punkte: {{ i18n "ab_punkte" | jsonify | safeJS }},
    total: {{ i18n "ab_total" | jsonify | safeJS }},
    nr: {{ i18n "ab_nr" | jsonify | safeJS }},
    deine: {{ i18n "ab_deine" | jsonify | safeJS }},
    loesung: {{ i18n "ab_loesung" | jsonify | safeJS }},
    ergebnis: {{ i18n "ab_spalte_ergebnis" | jsonify | safeJS }},
    leer: {{ i18n "ab_leer" | jsonify | safeJS }},
    mehrfach: {{ i18n "ab_mehrfach" | jsonify | safeJS }},
    pruefen: {{ i18n "ab_pruefen" | jsonify | safeJS }},
    unsicher: {{ i18n "ab_unsicher" | jsonify | safeJS }},
    ausschnitt: {{ i18n "ab_ausschnitt" | jsonify | safeJS }},
    pdfLaedt: {{ i18n "ab_pdf_laedt" | jsonify | safeJS }},
    fehlerPdf: {{ i18n "ab_fehler_pdf" | jsonify | safeJS }},
    schluesselFehlt: {{ i18n "ab_schluessel_fehlt" | jsonify | safeJS }},
    schluesselKein: {{ i18n "ab_schluessel_kein" | jsonify | safeJS }},
    schluesselOk: {{ i18n "ab_schluessel_ok" | jsonify | safeJS }},
    schluesselUnsicher: {{ i18n "ab_schluessel_unsicher" | jsonify | safeJS }},
    ohneLoesung: {{ i18n "ab_ohne_loesung" | jsonify | safeJS }},
    kameraEcken: {{ i18n "ab_kamera_ecken" | jsonify | safeJS }},
    kameraKein: {{ i18n "ab_kamera_kein" | jsonify | safeJS }},
    kameraPasst: {{ i18n "ab_kamera_passt" | jsonify | safeJS }}
  };
  // --- Der Bogen (pt, A4), wie ems.typ ihn setzt ---------------------------
  var A4 = [595.2756, 841.8898];
  // Linke obere Ecke des weissen Felds der Passermarken; der schwarze Kern
  // (12.5 pt) sitzt 3.6 pt weiter innen.
  var PASSER = { ol: [25.2, 23.5], or: [548.4, 21.6], ul: [21.4, 795.1], ur: [548.4, 795.1] };
  var PASSER_RAND = 3.6, PASSER_KERN = 12.5;
  var BLOCK_X = [50.88, 174.48, 298.32, 421.92], ZEILE_Y = [241.44, 537.36];
  var ZEILE = 13.48, FELD_B = 9.12, FELD_H = 6.24, FELD_X = 26.4, SPALTE = 20.82;
  var KOPF_Y = 36, BLOECKE = 8, ZEILEN = 18, BST = 'ABCDE';
  // Die Ecken im Uhrzeigersinn: liegt ein Bogen gedreht, rueckt jede
  // Passermarke um dieselbe Zahl Ecken weiter.
  var KREIS = ['ol', 'or', 'ur', 'ul'];
  var MARKEN = {};
  KREIS.forEach(function(e){ MARKEN[e] = [PASSER[e][0] + PASSER_RAND + PASSER_KERN / 2, PASSER[e][1] + PASSER_RAND + PASSER_KERN / 2]; });
  var EINZUG = 1.5;        // pt - so weit innerhalb des Kaestchenrands wird gemessen
  // Markiert wird am EMS mit BLEISTIFT und EINEM schraegen Strich durchs
  // Kaestchen (siehe «Bitte nur so markieren» oben auf dem Bogen), nicht mit
  // einem Kreuz. Bis Oktober 2026 war das Lesen auf Kreuze abgestimmt und
  // zaehlte je Bildpunkt nur Tinte ja/nein - ein feiner Bleistiftstrich fiel
  // im Foto so oft ganz heraus. Jetzt: abgestufte Dunkelheit (Bild.grau),
  // Werte als Anteil des Kaestchen-Innern (ein satter Strich gibt 0.1-0.6,
  // leere Kaestchen im Foto bis etwa 0.02).
  var MARKIERT = 0.022;    // ab hier ist ein Kaestchen markiert ...
  var UNSICHER = 0.010;    // ... ab hier bitte ansehen
  var VOLL = 0.30;         // sind alle fuenf so voll, ist die Zeile ungueltig
  var BLASS = 0.13;        // typischer Strich schwaecher (oder kaum einer da): Hinweis, leere Zeilen ansehen
  var SCHLUESSEL = [0.30, 0.10];  // Loesungsschluessel: Kaestchen ganz schwarz
  // Helligkeitsunterschied (Anteil des Papiers daneben), ab dem der Kopfkasten
  // erkannt ist. Im Tool fest 60 Stufen - im Videobild der Live-Kamera ist die
  // feine Linie aber verwaschen, im Schatten oder bei wenig Licht auch das
  // Papier dunkel: dort kamen nur 20 bis 40 Stufen heraus, und der Sucher
  // meldete endlos «kein Antwortbogen» (Kamera-Labor Oktober 2026).
  var MIN_INHALT = 0.12;
  var PASSUNG_KLAR = 0.6;  // so klar muessen die Kaestchen passen, wenn der Kopfkasten blass ist (ausrichten)
  var GEDRUCKT = 0.25;     // Anteil Rahmen, ab dem eine Zeile als gedruckt gilt
  var PASSUNG_MIN = 0.7;   // so viel Rahmen muss genau auf den Kanten liegen
  var PASSUNG_LINIE = 0.84; // ... oder so viel mit dem Linientest (erkannt())
  var ECKE_NAH = 15;       // pt - so nah muss im Sucher eine nicht passende vierte Marke bei ihrer Ecke liegen
  // Das Gemeinsame (Bild, Abbildung, Laden, PDF, Kamera): bausteine/bild-lesen.html
  var B = window.NCWikiBild, Bild = B.Bild, abbildung = B.abbildung, bildAus = B.bildAus,
      quellen = B.quellen, istPdf = B.istPdf, laden = B.laden, pdfOeffnen = B.pdfOeffnen;
  // --- Passermarken --------------------------------------------------------------
  // Die schwarzen Quadrate in den vier Ecken. Gesucht wird zuerst im
  // aeusseren Fuenftel; findet sich da nichts, weil der Bogen auf dem Foto
  // nur einen Teil fuellt, weiter innen und mit kleineren Marken.
  function passermarken(bild){
    var aus = {};
    [[0.2, 0.6], [0.5, 0.3]].some(function(s){
      var neu = passermarkenSuchen(bild, s[0], s[1]);
      if (Object.keys(neu).length > Object.keys(aus).length) aus = neu;
      return Object.keys(aus).length === 4;
    });
    return aus;
  }
  function passermarkenSuchen(bild, anteil, kleinste){
    var w = bild.w, h = bild.h;
    var px = Math.min(Math.max(w, h) / A4[1], Math.min(w, h) / A4[0]);   // px je pt, geschaetzt
    var g = Math.max(1, Math.round(px * kleinste / 0.6));                 // ein Rasterpunkt ~ 1 pt
    var kern = PASSER_KERN * px / g;
    var rw = Math.floor(Math.trunc(w * anteil) / g), rh = Math.floor(Math.trunc(h * anteil) / g);
    var ecken = { ol: [0, 0], or: [w - rw * g, 0], ul: [0, h - rh * g], ur: [w - rw * g, h - rh * g] };
    var aus = {};
    Object.keys(ecken).forEach(function(name){
      var x0 = ecken[name][0], y0 = ecken[name][1];
      var dunkel = new Uint8Array(rw * rh), gesehen = new Uint8Array(rw * rh), i, j;
      for (j = 0; j < rh; j++) for (i = 0; i < rw; i++) dunkel[j * rw + i] = bild.dunkel(x0 + i * g, y0 + j * g) ? 1 : 0;
      var beste = null;
      for (j = 0; j < rh; j++) for (i = 0; i < rw; i++){
        if (!dunkel[j * rw + i] || gesehen[j * rw + i]) continue;
        var stapel = [i, j], n = 0, sx = 0, sy = 0, x1 = i, x2 = i, y1 = j, y2 = j;
        gesehen[j * rw + i] = 1;
        while (stapel.length){
          var b = stapel.pop(), a = stapel.pop();
          n++; sx += a; sy += b;
          if (a < x1) x1 = a; if (a > x2) x2 = a; if (b < y1) y1 = b; if (b > y2) y2 = b;
          [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]].forEach(function(q){
            var c = q[0], d = q[1];
            if (c >= 0 && c < rw && d >= 0 && d < rh && dunkel[d * rw + c] && !gesehen[d * rw + c]){
              gesehen[d * rw + c] = 1; stapel.push(c, d);
            }
          });
        }
        var bw = x2 - x1 + 1, bh = y2 - y1 + 1;
        if (!(kleinste * kern <= bw && bw <= 1.6 * kern && kleinste * kern <= bh && bh <= 1.6 * kern)) continue;
        // (ein gedrehtes Quadrat fuellt sein Rechteck nicht: bei 25 Grad nur
        // noch 56 %, bei 45 Grad 50 % - bis Oktober 2026 waren 70 % verlangt,
        // und ein schraeg gehaltener Bogen wurde nicht erkannt)
        if (Math.abs(bw - bh) > 0.35 * Math.max(bw, bh) || n < 0.5 * bw * bh) continue;
        var cx = x0 + (sx / n + 0.5) * g, cy = y0 + (sy / n + 0.5) * g;
        if (!weissUmrandet(bild, cx, cy, bw * g, bh * g)) continue;
        var ex = name[1] === 'l' ? 0 : w, ey = name[0] === 'o' ? 0 : h;
        var abstand = (cx - ex) * (cx - ex) + (cy - ey) * (cy - ey);
        if (!beste || abstand < beste[0]) beste = [abstand, cx, cy, bw * g, bh * g];
      }
      if (beste) aus[name] = verfeinern(bild, beste[1], beste[2], beste[3], beste[4]);
    });
    return aus;
  }
  // Eine Passermarke ist ein schwarzes Quadrat auf weissem Papier. Ein
  // dunkles Stueck Tisch neben dem Blatt kann quadratisch aussehen, hat aber
  // keinen hellen Rand.
  function weissUmrandet(bild, cx, cy, bw, bh){
    var innen = 0, a, b, t, hell = 0, alle = 0;
    for (a = -1; a <= 1; a++) for (b = -1; b <= 1; b++) innen += bild.hell(cx + bw * a / 6, cy + bh * b / 6);
    innen /= 9;
    // am Papier dort gemessen, wo es dunkler ist als im Mittel: Unter einer
    // Lampe am Abend war das Papier in der Ecke nur ein Drittel so hell wie
    // in der Mitte, die echte Marke galt nicht als weiss umrandet, und ein
    // dunkles Quadrat im Kopf wurde zur Ecke (Kamera-Labor Oktober 2026)
    var papier = Math.min(bild.papier, bild.papierBei(cx, cy));
    for (t = -4; t <= 4; t++){
      [[t / 4, -1], [t / 4, 1], [-1, t / 4], [1, t / 4]].forEach(function(q){
        alle++;
        if (bild.hell(cx + q[0] * bw * 0.72, cy + q[1] * bh * 0.72) > innen + 0.3 * papier) hell++;
      });
    }
    return hell >= 0.85 * alle;
  }
  // Schwerpunkt der dunklen Punkte in voller Aufloesung.
  function verfeinern(bild, cx, cy, bw, bh){
    var sx = 0, sy = 0, n = 0;
    for (var y = Math.trunc(cy - bh); y <= Math.trunc(cy + bh); y++)
      for (var x = Math.trunc(cx - bw); x <= Math.trunc(cx + bw); x++)
        if (bild.dunkel(x, y)){ sx += x; sy += y; n++; }
    return n ? [sx / n + 0.5, sy / n + 0.5] : [cx, cy];
  }
  // Wie deutlich die Oberkante des Kopfkastens dort liegt, wo sie laut
  // Abbildung liegen muss - so wird ein verkehrt herum liegender Bogen
  // erkannt, denn die vier Passermarken sehen gleich aus.
  function inhalt(bild, abb){
    var dunkel = 0, hell = 0, n = 0;
    for (var x = 70; x <= 530; x += 10){
      var m = 255;
      for (var d = -3; d <= 3; d++){ var p = abb(x, KOPF_Y + d / 2); m = Math.min(m, bild.hell(p[0], p[1])); }
      var q = abb(x, KOPF_Y - 7);
      dunkel += m; hell += bild.hell(q[0], q[1]); n++;
    }
    return (hell - dunkel) / Math.max(hell, 1);
  }
  function ausrichten(bild, ohneGroesse){
    var marken = passermarken(bild), hinweise = [], kandidaten = [], k, anzahl = Object.keys(marken).length;
    // Mit vier Marken auch je drei: Verdeckt ein Finger eine Ecke, kann
    // ein anderes dunkles Quadrat als vierte Marke durchgehen - dann passen
    // die gedruckten Kaestchen nicht, mit den drei richtigen schon.
    for (k = 0; k < 4; k++){
      var paare = [];
      KREIS.forEach(function(e, i){ var m = marken[KREIS[(i + k) % 4]]; if (m) paare.push([MARKEN[e], m]); });
      if (paare.length < 3) continue;
      var gruppen = [paare];
      if (paare.length === 4) for (var ohne = 0; ohne < 4; ohne++) gruppen.push(paare.filter(function(q, j){ return j !== ohne; }));
      gruppen.forEach(function(g){
        try { var abb = abbildung(g); if (!abb.gespiegelt()){ abb.drei = g.length === 3; abb.paare = g; kandidaten.push(abb); } } catch (e) {}
      });
    }
    if (!kandidaten.length){
      // Ohne Passermarken: das Bild zeigt hoffentlich das ganze Blatt.
      hinweise.push(T.keine);
      var ecken = { ol: [0, 0], or: [A4[0], 0], ur: A4, ul: [0, A4[1]] };
      var bildEcken = { ol: [0, 0], or: [bild.w, 0], ur: [bild.w, bild.h], ul: [0, bild.h] };
      for (k = 0; k < 4; k++)
        kandidaten.push(abbildung(KREIS.map(function(e, i){ return [ecken[e], bildEcken[KREIS[(i + k) % 4]]]; })));
    } else if (anzahl === 3) hinweise.push(T.drei);
    var beste = null;
    kandidaten.forEach(function(a){ a.inhalt = inhalt(bild, a); if (!beste || a.inhalt > beste[0]) beste = [a.inhalt, a]; });
    // Es gelten die Lagen mit erkanntem Kopfkasten - und die, bei denen er
    // nur blass ist, die gedruckten Kaestchen aber klar auf den erwarteten
    // liegen: Im verkleinerten Sucherbild eines schraeg gehaltenen Bogens
    // ist die feine Kopflinie oft zu blass (0.09), die richtige Lage mit
    // vier Ecken fiel weg, und eine um 90 Grad gedrehte mit drei gewann -
    // der Sucher loeste nie aus (Kamera-Labor Oktober 2026; Passung dort
    // 0.82, aller anderen Lagen hoechstens 0.33).
    var gueltig = kandidaten.filter(function(a){
      if (a.inhalt >= MIN_INHALT) return true;
      if (a.inhalt < MIN_INHALT / 2) return false;
      a.passung = passung(bild, a);
      return a.passung >= PASSUNG_KLAR;
    });
    // Vier Ecken gefunden, aber keine Lage gilt: Ist das Blatt an einer
    // Ecke aufgebogen (gelochte Boegen aus dem Ordner), passt die Lage aus
    // vier Ecken nicht, die aus den drei anderen erst mit gesuchter vierter
    // Ecke - und der Kopfkasten liegt knapp unter der Grenze (Oktober 2026,
    // Foto eines echten Bogens mit Glanz: 0.116, die Ecke oben links 5 pt
    // daneben). Dann gilt eine solche Lage, wenn die Kaestchen mit der
    // gesuchten Ecke nach der Feinausrichtung so gut passen, wie es
    // bogenLesen ohnehin verlangt (mit dem Linientest dort 0.91; vor der
    // Feinausrichtung erst 0.58).
    if (!gueltig.length && anzahl === 4) kandidaten.forEach(function(a){
      if (!a.drei || a.inhalt < MIN_INHALT / 2) return;
      a.vierte = vierteEcke(bild, a);
      if (!erkannt(bild, feinAusrichten(bild, a.vierte))) return;
      a.passung = passung(bild, a.vierte);
      gueltig.push(a);
    });
    // Darunter die, bei der die Kaestchen am besten auf den gedruckten
    // liegen (vier Marken bei Gleichstand).
    if (gueltig.length){
      var passt = null;
      gueltig.forEach(function(a){
        var q = (a.passung !== undefined ? a.passung : passung(bild, a)) - (a.drei ? 0.03 : 0);
        if (!passt || q > passt[0]) passt = [q, a];
      });
      beste = [Math.max(beste[0], MIN_INHALT), passt[1]];
      if (passt[1].drei && anzahl === 4) hinweise.push(T.drei);
    }
    if (beste[0] < MIN_INHALT){
      var breite = beste[1].massstab()[0] * A4[0] / bild.vergroessert;
      if (anzahl >= 3 && breite < 600) return { fehler: T.fehlerKlein.replace('{n}', Math.round(breite)) };
      return { fehler: T.fehlerKein };
    }
    if (beste[1].drei) beste[1] = beste[1].vierte || vierteEcke(bild, beste[1]);
    var s = beste[1].massstab();
    // Sind alle vier Marken da, aber nur drei passen: wie weit (pt) liegt die
    // am schlechtesten passende von der Ecke, die die anderen und die
    // Kaestchen erwarten? Fuer livePruefen.
    if (beste[1].drei && anzahl === 4) beste[1].eckeAbstand = Math.max.apply(null, KREIS.map(function(e){
      return Math.min.apply(null, KREIS.map(function(f){
        var q = beste[1](MARKEN[f][0], MARKEN[f][1]);
        return Math.hypot(q[0] - marken[e][0], q[1] - marken[e][1]);
      }));
    })) / s[0];
    // Anders als im Tool auch dann, wenn der Kopfkasten noch zu erkennen
    // war: Ein Handyfoto aus zwei Metern zeigt ihn, aber die Kaestchen sind
    // dann wenige Bildpunkte gross, und gelesen wuerde Unsinn.
    var breite = s[0] * A4[0] / bild.vergroessert;
    if (!ohneGroesse && breite < 600) return { fehler: T.fehlerKlein.replace('{n}', Math.round(breite)) };
    if (Math.abs(s[0] / s[1] - 1) > 0.06) hinweise.push(T.verzerrt.replace('{n}', Math.round(Math.abs(s[0] / s[1] - 1) * 100)));
    return { abb: beste[1], hinweise: hinweise, marken: anzahl };
  }
  // --- Kaestchen lesen ---------------------------------------------------------
  function feldEcke(block, zeile, spalte){
    return [BLOCK_X[block % 4] + FELD_X + spalte * SPALTE, ZEILE_Y[Math.floor(block / 4)] + zeile * ZEILE];
  }
  // Wie deutlich ein Kaestchen markiert ist (0 bis 1): die mittlere
  // Dunkelheit im Innern. Was nur einen schmalen Teil der Breite belegt
  // (Staub, Kratzer), zaehlt weniger - ein schraeger Strich geht ueber die
  // ganze Breite.
  function fuellung(bild, abb, x0, y0){
    var n = 0, t = 0, spalten = 0, belegt = 0;
    for (var x = x0 + EINZUG; x <= x0 + FELD_B - EINZUG + 1e-6; x += 0.4){
      var spitze = 0;
      for (var y = y0 + EINZUG; y <= y0 + FELD_H - EINZUG + 1e-6; y += 0.4){
        var p = abb(x, y), g = bild.grau(p[0], p[1], 0.92, 0.3); n++; t += g; if (g > spitze) spitze = g;
      }
      spalten++; if (spitze > 0.05) belegt++;
    }
    var anteil = t / n, breite = belegt / spalten;
    return breite >= 0.4 ? anteil : anteil * breite / 0.4;
  }
  // Liegt bei (x, y) (pt des Bogens) eine feine gedruckte Linie? Blass
  // gedruckte Kaestchenraender sind auf dem Foto weder kraeftig Magenta noch
  // deutlich dunkler als das Papier - aber dunkler als das Papier gleich
  // daneben, auf beiden Seiten. (Oktober 2026, Fotos echter Boegen aus
  // Testsimulationen mit 2000 Bildpunkten: rahmen() traf nur 54 bis 59 %
  // der Raender, die Boegen wurden abgelehnt, auch mit der Live-Kamera; mit
  // dem Linientest 87 bis 98 %, eine halbe Zeile oder Spalte daneben trifft
  // er allein um 30 %.)
  // quer: 0 fuer eine waagrechte Linie (verglichen mit darueber und
  // darunter), 1 fuer eine senkrechte.
  // Erst ab LINIE_AB Bildpunkten je pt: Darunter ist der feine Rand kaum
  // eine Linie, und die so zusaetzlich angenommenen Fotos (im Kamera-Labor
  // Messenger-Bilder mit 1.04 bis 1.31) wurden mit 21 still falschen Zeilen
  // gelesen - frueher abgelehnt. Die echten Fotos: 1.64 bis 1.82.
  var LINIE = 0.08;   // so viel dunkler als beide Seiten (Anteil des Papiers)
  var LINIE_AB = 1.45;
  function linie(bild, abb, x, y, quer){
    if (abb.linieOk === undefined) abb.linieOk = abb.massstab()[0] / bild.vergroessert >= LINIE_AB;
    if (!abb.linieOk) return false;
    function hell(t){ var p = quer ? abb(x + t, y) : abb(x, y + t); return bild.hell(p[0], p[1]); }
    var p = abb(x, y), mitte = Math.min(hell(-0.4), hell(0), hell(0.4));
    return Math.min(hell(-1.6), hell(1.6)) - mitte >= LINIE * bild.papierBei(p[0], p[1]);
  }
  function rand(bild, abb, x, y, quer){
    var p = abb(x, y);
    return bild.rahmen(p[0], p[1]) || linie(bild, abb, x, y, quer);
  }
  function zeileGedruckt(bild, abb, block, zeile){
    var n = 0, t = 0;
    for (var s = 0; s < 5; s++){
      var e = feldEcke(block, zeile, s);
      [0.8, 2.5, 4.5, 6.5, 8.3].forEach(function(dx){
        [e[1], e[1] + FELD_H].forEach(function(y){
          n++;
          if ([-0.7, 0, 0.7].some(function(d){ var p = abb(e[0] + dx, y + d); return bild.rahmen(p[0], p[1]); })
            || linie(bild, abb, e[0] + dx, y, 0)) t++;
        });
      });
    }
    return t / n;
  }
  // Wie gut die gedruckten Kaestchen dort liegen, wo die Abbildung sie
  // erwartet: Mittel ueber drei Zeilen je Block.
  function passung(bild, abb){
    var summe = 0, n = 0;
    for (var k = 0; k < BLOECKE; k++) [0, 9, 17].forEach(function(i){ summe += zeileGedruckt(bild, abb, k, i); n++; });
    return summe / n;
  }
  // Feinausrichtung je Block: Ist das Blatt gewellt oder die Abbildung
  // ungenau, liegen die Kaestchen sonst bis zu einigen pt daneben. Gesucht
  // wird die Verschiebung, bei der am meisten gedruckter Rahmen genau auf
  // den Kanten der Kaestchen liegt - je fuer die obere und die untere
  // Haelfte des Blocks, dazwischen gleitend.
  // (mitLinie: auch der Linientest, nur fuer die Entscheidung, ob der Bogen
  // erkannt ist - die Suche nach der besten Lage bleibt bei rahmen(): Mit
  // dem Linientest verschob sie sich um Bruchteile eines pt, und auf einem
  // Laborbild fiel ein Strich knapp neben dem Kaestchen still als leer.)
  var FEIN_OBEN = [0, 1, 2, 4, 6, 8], FEIN_UNTEN = [9, 11, 13, 15, 16, 17];
  function rahmenTreffer(bild, abb, k, zeilen, dx, dy, mitLinie){
    var t = 0;
    function treffer(x, y, quer){
      if (mitLinie) return rand(bild, abb, x, y, quer);
      var p = abb(x, y); return bild.rahmen(p[0], p[1]);
    }
    zeilen.forEach(function(i){
      for (var sp = 0; sp < 5; sp++){
        var e = feldEcke(k, i, sp), x = e[0] + dx, y = e[1] + dy;
        [1.5, 4.5, 7.5].forEach(function(a){
          if (treffer(x + a, y, 0)) t++;
          if (treffer(x + a, y + FELD_H, 0)) t++;
        });
        [1.5, 3.1, 4.7].forEach(function(b){
          if (treffer(x, y + b, 1)) t++;
          if (treffer(x + FELD_B, y + b, 1)) t++;
        });
      }
    });
    return t / (zeilen.length * 5 * 12);
  }
  // grob im Raster von 1 pt um mitte, dann fein um den besten Punkt
  function versatzSuchen(bild, abb, k, zeilen, mitte, weit){
    var beste = null;
    [[1, mitte, weit], [0.25, null, 1]].forEach(function(stufe){
      var m = stufe[1] || [beste[1], beste[2]], w = stufe[2];
      for (var dy = -w; dy <= w + 1e-9; dy += stufe[0]) for (var dx = -w; dx <= w + 1e-9; dx += stufe[0]){
        var x = m[0] + dx, y = m[1] + dy;
        var q = rahmenTreffer(bild, abb, k, zeilen, x, y) - 0.002 * (Math.abs(x) + Math.abs(y));
        if (!beste || q > beste[0]) beste = [q, x, y];
      }
    });
    return [beste[1], beste[2]];
  }
  // Mit drei Ecken ist die Abbildung nur affin; ein schraeg fotografierter
  // Bogen braucht aber die perspektivische. Gesucht wird darum die vierte
  // Ecke im Bild so, dass die gedruckten Kaestchen ueber den ganzen Bogen am
  // besten passen (das bindet alle Bloecke zusammen - anders als je Block
  // kann so nichts um eine Zeile oder Spalte verrutschen).
  function passungScharf(bild, abb, mitLinie){
    var t = 0;
    for (var k = 0; k < BLOECKE; k++) t += rahmenTreffer(bild, abb, k, [0, 9, 17], 0, 0, mitLinie);
    return t / BLOECKE;
  }
  // Ist der Bogen erkannt (Abbildung nach der Feinausrichtung)? Mit dem
  // Linientest trifft die Passung auf jedem Foto mehr, darum dort eine
  // hoehere Grenze: Ein Laborbild mit hochgebogener Ecke, ein Block um eine
  // Spalte verrutscht, kam mit 0.72 durch (5 Zeilen still falsch, mit
  // rahmen() allein 0.62); echte Fotos mit blassen Raendern 0.87 bis 0.98.
  function erkannt(bild, abb){
    return passungScharf(bild, abb) >= PASSUNG_MIN || passungScharf(bild, abb, true) >= PASSUNG_LINIE;
  }
  function vierteEcke(bild, abb){
    var da = abb.paare.map(function(q){ return q[0]; });
    var fehlt = KREIS.map(function(e){ return MARKEN[e]; }).filter(function(m){ return da.indexOf(m) < 0; })[0];
    var p0 = abb(fehlt[0], fehlt[1]), pt = abb.massstab()[0], beste = [passungScharf(bild, abb), abb, 0, 0];
    [[2, 30, 0, 0], [0.5, 2, null, null]].forEach(function(stufe){
      var mu = stufe[2] === null ? beste[2] : 0, mv = stufe[3] === null ? beste[3] : 0;
      for (var dv = -stufe[1]; dv <= stufe[1] + 1e-9; dv += stufe[0]) for (var du = -stufe[1]; du <= stufe[1] + 1e-9; du += stufe[0]){
        var u = mu + du, v = mv + dv, neu;
        try { neu = abbildung(abb.paare.concat([[fehlt, [p0[0] + u * pt, p0[1] + v * pt]]])); } catch (e) { continue; }
        if (neu.gespiegelt()) continue;
        var q = passungScharf(bild, neu);
        if (q > beste[0]) beste = [q, neu, u, v];
      }
    });
    beste[1].drei = true;
    return beste[1];
  }
  function blockBei(x, y){
    if (y < ZEILE_Y[0] - 12) return -1;
    var z = y < ZEILE_Y[1] - 12 ? 0 : 1, sp = 0;
    for (var c = 1; c < 4; c++) if (x >= BLOCK_X[c] - 6) sp = c;
    return z * 4 + sp;
  }
  // (start: je Block ein anderer Ausgangspunkt der Suche, siehe feinMitStreifen)
  function feinAusrichten(bild, abb, start){
    var versatz = [];
    for (var k = 0; k < BLOECKE; k++){
      // Erst der ganze Block, dann jede Haelfte fuer sich - nur wenige pt,
      // sonst passt der um eine Zeile oder Spalte verrutschte Block ebenso.
      var ganz = versatzSuchen(bild, abb, k, FEIN_OBEN.concat(FEIN_UNTEN), (start && start[k]) || [0, 0], 3);
      versatz.push([versatzSuchen(bild, abb, k, FEIN_OBEN, ganz, 3), versatzSuchen(bild, abb, k, FEIN_UNTEN, ganz, 3)]);
    }
    var fein = function(x, y){
      var k = blockBei(x, y);
      if (k < 0) return abb(x, y);
      var v = versatz[k], t = ((y - ZEILE_Y[Math.floor(k / 4)]) / ZEILE - 4) / 9;
      t = Math.min(Math.max(t, -0.5), 1.5);
      return abb(x + v[0][0] + t * (v[1][0] - v[0][0]), y + v[0][1] + t * (v[1][1] - v[0][1]));
    };
    fein.massstab = abb.massstab; fein.gespiegelt = abb.gespiegelt; fein.versatz = versatz;
    return fein;
  }
  // Liegt ein Block um eine ganze Zeile daneben, merkt das keine der
  // Kontrollen oben: Die Kaestchen aller Zeilen sehen gleich aus. Der Bogen
  // hat aber ein Merkmal, das eine Zeile von der naechsten unterscheidet -
  // jede zweite Zeile ist rosa hinterlegt (die erste, dritte ... jedes
  // Blocks). Gemessen wird in den Luecken zwischen den Kaestchen (dort steht
  // nie ein Strich), je Paar benachbarter Zeilen: wie viel rosa und wie viel
  // dunkler die hinterlegte ist. Zurueck: 1 = Muster wie erwartet, -1 =
  // umgekehrt (Block um eine Zeile versetzt), 0 = nicht zu erkennen (Ausdruck
  // ohne Hinterlegung).
  // Kamera-Labor November 2026, 992 Bloecke auf 124 Bildern: bei allen 990
  // richtig liegenden rosa mindestens 0.049 (Median 0.24) und jedes einzelne
  // Zeilenpaar richtig herum; bei den zwei versetzten -0.23, jedes Paar
  // verkehrt. Ohne Farbe bleibt das Hell-Dunkel (-0.13 gegen +0.12).
  var STREIFEN_KLAR = 0.03, STREIFEN_EINIG = 0.8;
  function streifen(bild, abb, k){
    function zeile(i){
      var hell = [], rosa = [];
      for (var s = 0; s < 4; s++){
        var e = feldEcke(k, i, s);
        [1.5, 3, 4.5, 6, 7.5, 9, 10.5].forEach(function(t){
          [1, FELD_H / 2, FELD_H - 1].forEach(function(dy){
            var q = abb(e[0] + FELD_B + t, e[1] + dy), x = Math.round(q[0]), y = Math.round(q[1]);
            if (x < 0 || y < 0 || x >= bild.w || y >= bild.h) return;
            var j = (y * bild.w + x) * 4, r = bild.rgba[j], g = bild.rgba[j + 1], b = bild.rgba[j + 2];
            hell.push((299 * r + 587 * g + 114 * b) / 1000);
            rosa.push(((r + b) / 2 - g) / Math.max(1, (r + g + b) / 3));
          });
        });
      }
      if (hell.length < 20) return null;
      // (hell: das 80. Perzentil - die Buchstaben A bis E in den Luecken zaehlen so nicht)
      hell.sort(function(a, b){ return a - b; });
      return [hell[Math.floor(hell.length * 0.8)], median(rosa)];
    }
    var z = [], dh = [], dr = [];
    for (var i = 0; i < ZEILEN; i++) z.push(zeile(i));
    // jedes Paar benachbarter Zeilen: hinterlegte minus nicht hinterlegte
    for (i = 0; i + 1 < ZEILEN; i++){
      var a = z[i % 2 ? i + 1 : i], b = z[i % 2 ? i : i + 1];
      if (!a || !b) continue;
      dh.push((a[0] - b[0]) / Math.max(1, (a[0] + b[0]) / 2)); dr.push(a[1] - b[1]);
    }
    if (dr.length < 8) return 0;
    function urteil(d, richtig){
      var m = median(d);
      if (Math.abs(m) < STREIFEN_KLAR) return 0;
      var einig = d.filter(function(v){ return v * m > 0; }).length / d.length;
      return einig < STREIFEN_EINIG ? 0 : (m * richtig > 0 ? 1 : -1);
    }
    return urteil(dr, 1) || urteil(dh, -1);
  }
  // Feinausrichtung mit dieser Kontrolle. Ein versetzter Block wird um eine
  // Zeile zurueckgeschoben - in die Richtung, die gegenueber der Grundlage
  // die kleinere Korrektur braucht (ein Block rastet eine Zeile daneben ein,
  // wenn die Grundlage etwa eine halbe Zeile danebenliegt: Schatten ueber
  // einer Eckmarke, der Bogen dazu geneigt) - und neu ausgerichtet. Stimmt
  // das Muster danach, gilt die neue Lage. Sonst, und wenn das Muster nicht
  // zu erkennen ist und der Block eine ungewoehnlich grosse Korrektur
  // brauchte (auf richtig liegenden Bloecken hoechstens 5 pt hoch und 5.5 pt
  // quer; eine halbe Zeile sind 6.7), ist der Block «verdaechtig»: alle
  // seine Zeilen zum Nachsehen.
  var FEIN_WEIT_Y = 5.5, FEIN_WEIT_X = 7;
  function feinMitStreifen(bild, abb){
    var fein = feinAusrichten(bild, abb), urteil = [], start = null, k;
    function mittel(v, j){ return (v[0][j] + v[1][j]) / 2; }
    for (k = 0; k < BLOECKE; k++){
      urteil.push(streifen(bild, fein, k));
      if (urteil[k] < 0){
        var vy = mittel(fein.versatz[k], 1);
        start = start || {};
        start[k] = [mittel(fein.versatz[k], 0), vy + (vy < 0 ? ZEILE : -ZEILE)];
      }
    }
    if (start){
      fein = feinAusrichten(bild, abb, start);
      for (k in start) urteil[k] = streifen(bild, fein, +k) > 0 ? 1 : -1;
    }
    fein.verdacht = [];
    for (k = 0; k < BLOECKE; k++){
      var v = fein.versatz[k];
      var weit = Math.max(Math.abs(v[0][1]), Math.abs(v[1][1])) >= FEIN_WEIT_Y || Math.max(Math.abs(v[0][0]), Math.abs(v[1][0])) >= FEIN_WEIT_X;
      // (ein zurueckgeschobener Block hat zwangslaeufig eine grosse Korrektur: Er gilt, wenn das Muster stimmt)
      if (urteil[k] < 0 || (urteil[k] === 0 && weit)) fein.verdacht.push(k);
    }
    fein.streifen = urteil; fein.verschoben = start ? Object.keys(start).map(Number) : [];
    return fein;
  }
  // Zuletzt je Kaestchen: Im Videobild des Handys (der Bogen gut 900 px
  // breit) ist ein Kaestchen nur etwa 14 x 10 Bildpunkte gross und der Rand
  // unscharf. Liegt das Messfeld (fuellung) dann einen halben pt daneben -
  // auf dem gewoelbten Blatt, wo sich der Massstab schon innerhalb einer
  // Zeile aendert, kommt das vor -, zaehlt der Rand als Strich, und ein
  // leeres Kaestchen gilt als markiert (Kamera-Labor Oktober 2026). Darum
  // werden hier die beiden waagrechten und die beiden senkrechten Randlinien
  // jedes Kaestchens im Helligkeitsprofil gesucht (hoechstens 1 pt weit) und
  // ueber die fuenf Kaestchen der Zeile als Gerade geglaettet - ein Strich
  // im Kaestchen oder ein ausgemaltes Kaestchen zieht so nichts weg.
  var KAESTCHEN_SUCHE = 1;   // pt
  // Die Randlinie (1.07 pt) ist nach aussen gezeichnet: ihre Mitte liegt
  // 0.38 pt ausserhalb des Kaestchens aus feldEcke (gemessen am PDF)
  var LINIE_AUSSEN = 0.38;
  // Helligkeit zwischen den Bildpunkten (bild.hell: Bildpunkt i deckt i bis i + 1)
  function hellGlatt(bild, x, y){
    x -= 0.5; y -= 0.5;
    var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    if (ix < 0 || iy < 0 || ix >= bild.w - 1 || iy >= bild.h - 1) return bild.hell(x, y);
    var o = iy * bild.w + ix, l = bild.lum;
    return (1 - fy) * ((1 - fx) * l[o] + fx * l[o + 1]) + fy * ((1 - fx) * l[o + bild.w] + fx * l[o + bild.w + 1]);
  }
  function linienVersatz(bild, abb, e, senkrecht){
    // senkrecht: die linke und rechte Linie (Versatz in x), sonst oben/unten
    var quer = senkrecht ? [1.5, 2.5, 3.7, 4.7] : [2, 3, 4, 5.1, 6.1, 7.1], abstand = (senkrecht ? FELD_B : FELD_H) + LINIE_AUSSEN;
    var werte = [];
    for (var d = -KAESTCHEN_SUCHE; d <= KAESTCHEN_SUCHE + 1e-9; d += 0.25){
      var s = 0;
      quer.forEach(function(q){
        [-LINIE_AUSSEN, abstand].forEach(function(a){
          var p = senkrecht ? abb(e[0] + a + d, e[1] + q) : abb(e[0] + q, e[1] + a + d);
          s += Math.max(0, 1 - hellGlatt(bild, p[0], p[1]) / bild.papierBei(p[0], p[1]));
        });
      });
      werte.push(s / (2 * quer.length));
    }
    var best = 0;
    for (var i = 1; i < werte.length; i++) if (werte[i] > werte[best]) best = i;
    var mittel = werte.reduce(function(a, b){ return a + b; }, 0) / werte.length;
    var fein = best > 0 && best < werte.length - 1 ? feinMinimum(-werte[best - 1], -werte[best], -werte[best + 1]) : 0;
    // Gewicht: wie deutlich die Linien aus dem Profil herausragen
    return [-KAESTCHEN_SUCHE + 0.25 * (best + fein), Math.max(0, werte[best] - mittel)];
  }
  function feinMinimum(l, m, r){ var n = l - 2 * m + r; return n > 1e-9 ? Math.max(-0.5, Math.min(0.5, 0.5 * (l - r) / n)) : 0; }
  // Gerade v = a + b * s durch die Werte der fuenf Kaestchen (gewichtet),
  // der am weitesten abweichende einmal weg
  function zeileGlaetten(werte){
    function gerade(liste){
      var sw = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
      liste.forEach(function(q){ sw += q[2]; sx += q[2] * q[0]; sy += q[2] * q[1]; sxx += q[2] * q[0] * q[0]; sxy += q[2] * q[0] * q[1]; });
      if (sw <= 1e-9) return [0, 0];
      var n = sw * sxx - sx * sx, b = Math.abs(n) > 1e-9 ? (sw * sxy - sx * sy) / n : 0;
      b = Math.max(-0.25, Math.min(0.25, b));
      return [(sy - b * sx) / sw, b];
    }
    var liste = werte.map(function(v, s){ return [s, v[0], v[1]]; }).filter(function(q){ return q[2] > 0.02; });
    if (liste.length < 2) return [0, 0, 0, 0, 0];
    var g = gerade(liste);
    if (liste.length >= 4){
      var schlecht = liste.map(function(q){ return Math.abs(q[1] - g[0] - g[1] * q[0]); });
      var m = schlecht.indexOf(Math.max.apply(null, schlecht));
      if (schlecht[m] > 0.3){ liste.splice(m, 1); g = gerade(liste); }
    }
    return [0, 1, 2, 3, 4].map(function(s){ return Math.max(-KAESTCHEN_SUCHE, Math.min(KAESTCHEN_SUCHE, g[0] + g[1] * s)); });
  }
  function kaestchenVersatz(bild, abb, k, i){
    var xs = [], ys = [];
    for (var s = 0; s < 5; s++){
      var e = feldEcke(k, i, s);
      xs.push(linienVersatz(bild, abb, e, true));
      ys.push(linienVersatz(bild, abb, e, false));
    }
    var dx = zeileGlaetten(xs), dy = zeileGlaetten(ys);
    return [0, 1, 2, 3, 4].map(function(s){ return [dx[s], dy[s]]; });
  }
  function median(a){ a = a.slice().sort(function(x, y){ return x - y; }); return a[Math.floor(a.length / 2)]; }
  // Liegt eine harte Licht-Schatten-Kante durch ein Kaestchen (das Papier
  // an seinen Ecken mehr als ein Viertel verschieden hell), gilt die
  // beschattete Haelfte leicht als Strich: Kamera-Labor Oktober 2026, Lampe
  // nah ueber dem Handy, Halbschatten etwa 8 mm - auf 15 Bildern mit vielen
  // leeren Zeilen 71 leere Zeilen still als Strich gelesen (Werte 0.2 bis
  // 0.4 wie ein satter Strich).
  function lichtKante(bild, abb, k, i, s){
    var e = feldEcke(k, i, s), lo = 1e9, hi = 0;
    [[-1, -1], [FELD_B + 1, -1], [-1, FELD_H + 1], [FELD_B + 1, FELD_H + 1]].forEach(function(d){
      var p = abb(e[0] + d[0], e[1] + d[1]), pf = bild.papierFein(p[0], p[1], bild.papierBei(p[0], p[1]));
      lo = Math.min(lo, pf); hi = Math.max(hi, pf);
    });
    return hi > 1.25 * lo;
  }
  // Fuellung der fuenf Kaestchen -> [antwort, unsicher]. antwort ist ein
  // Buchstabe, '' fuer leer oder '*' fuer mehrere Markierungen.
  function zeileLesen(werte, markiert, unsicher, typisch){
    var grund = Math.min.apply(null, werte);
    if (grund >= VOLL) return ['*', true];
    var reihe = [0, 1, 2, 3, 4].sort(function(a, b){ return werte[b] - werte[a] || a - b; });
    var erstes = werte[reihe[0]], zweites = werte[reihe[1]];
    // Schwach, aber als einziges deutlich: im unscharfen Bild ist auch ein
    // satter Strich blass. Gelesen wird der Buchstabe, zum Nachsehen.
    // Ebenso ein Strich in einem Block, dessen Schwellen eine Stoerung (Rand
    // eines harten Schattens) hochgetrieben hat: so kraeftig wie die Striche
    // sonst auf dem Bogen (mindestens ein Fuenftel) und allein in der Zeile.
    if (erstes < markiert){
      var allein = zweites < 0.25 * erstes && (erstes >= unsicher || (typisch && erstes >= 0.2 * typisch));
      // (nicht eindeutig leer, wenn das staerkste Kaestchen ein Fuenftel
      // eines typischen Strichs erreicht: bitte ansehen)
      // (und: ein einzelner Wert, der allein in der Zeile steht, schon ab 15 %
      // eines typischen Strichs - in einem Block, dessen Schwellen ein
      // Schatten hochgetrieben hat, galt ein blasser echter Strich (0.061 bei
      // typisch 0.35) sonst still als leer. November 2026, 144 Bilder: die
      // letzte still falsche Zeile weg, 7 Zeilen mehr zum Nachsehen, auf
      // Bildern ohne Schatten keine.)
      return allein ? [BST[reihe[0]], true] : ['', erstes >= unsicher || (typisch > 0 && erstes >= 0.2 * typisch)
        || (typisch > 0 && zweites < 0.25 * erstes && erstes >= 0.15 * typisch)];
    }
    // Knapp ueber der Schwelle (unter dem 2.5fachen) und viel schwaecher als
    // die Striche sonst auf dem Bogen (unter zwei Fuenfteln): ein Fleck im
    // verrauschten Bild oder ein zaghafter Strich - bitte ansehen. Kamera-
    // Labor Oktober 2026: Abendlicht, ein Rauschfleck von 0.14 in einer
    // leeren Zeile galt bei typisch 0.46 still als Strich; ueber 130 Bilder
    // 9 solche Zeilen, dafuer 10 Zeilen mehr zum Nachsehen (nur «unter zwei
    // Fuenfteln» waeren es 49 gewesen). Grenze danach vom Doppelten auf das
    // 2.5fache: ein Farbfleck im Kamerabild (0.102 bei Schwelle 0.049) in
    // einer leeren Zeile; ueber 145 Bilder 6 Zeilen mehr zum Nachsehen.
    if (typisch > 0 && erstes < 0.4 * typisch && erstes < 2.5 * markiert) return [BST[reihe[0]], true];
    // Ein Hauch neben einem kraeftigen Strich (Rest des Rands, Papierstaub)
    // ist kein Zweifel - erst ab einem Zwanzigstel des Strichs
    if (zweites < Math.max(unsicher, 0.06 * erstes)) return [BST[reihe[0]], false];
    if (zweites >= markiert && zweites >= 0.5 * erstes) return ['*', true];
    // Neben einem deutlichen Strich etwas Schwaches: radiert, ein Fleck oder
    // ein zaghafter zweiter Strich. Gezaehlt wird das deutliche.
    return [BST[reihe[0]], true];
  }
  // Wie unscharf das Bild ist: Breite des Uebergangs von Schwarz zu Papier
  // (10 bis 90 %) an den Kanten der Passermarken, in pt des Bogens und in
  // Bildpunkten (Median aus 48 Schnitten).
  function kantenBreite(bild, abb){
    var px = abb.massstab()[0], breiten = [];
    function hell(x, y){
      var x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
      return (1 - fy) * ((1 - fx) * bild.hell(x0, y0) + fx * bild.hell(x0 + 1, y0))
        + fy * ((1 - fx) * bild.hell(x0, y0 + 1) + fx * bild.hell(x0 + 1, y0 + 1));
    }
    KREIS.forEach(function(e){
      var x0 = PASSER[e][0] + PASSER_RAND, y0 = PASSER[e][1] + PASSER_RAND;
      // je Kante drei Schnitte, von 3 pt im Schwarzen bis 3 pt ins Weisse
      [[x0, 0, -1], [x0 + PASSER_KERN, 0, 1], [y0, 1, -1], [y0 + PASSER_KERN, 1, 1]].forEach(function(k){
        [0.3, 0.5, 0.7].forEach(function(f){
          var prof = [], quer = (k[1] ? x0 : y0) + f * PASSER_KERN;
          for (var s = -3; s <= 3.001; s += 0.05){
            var u = k[0] + k[2] * s, q = k[1] ? abb(quer, u) : abb(u, quer);
            prof.push(hell(q[0], q[1]));
          }
          var dunkel = Math.min.apply(null, prof.slice(0, 20)), papier = Math.max.apply(null, prof.slice(-20)), sp = papier - dunkel;
          if (sp < 30) return;
          var a = -1, b = -1;
          for (var i = 0; i < prof.length; i++){
            if (a < 0 && prof[i] > dunkel + 0.1 * sp) a = i;
            if (b < 0 && prof[i] > dunkel + 0.9 * sp) b = i;
          }
          if (a >= 0 && b >= 0) breiten.push((b - a) * 0.05);
        });
      });
    });
    if (!breiten.length) return null;
    breiten.sort(function(p, q){ return p - q; });
    var m = breiten[Math.floor(breiten.length / 2)];
    return { pt: m, px: m * px };
  }
  // Liegt eine Passermarke samt weissem Feld nach der Abbildung nicht ganz
  // im Bild, ist der Bogen abgeschnitten, und als vierte Ecke galt etwas
  // anderes.
  function eckeAbgeschnitten(bild, abb){
    var g = PASSER_KERN + 2 * PASSER_RAND;
    return KREIS.some(function(e){
      return [[0, 0], [g, 0], [0, g], [g, g]].some(function(d){
        var p = abb(PASSER[e][0] + d[0], PASSER[e][1] + d[1]);
        return p[0] < 0 || p[1] < 0 || p[0] >= bild.w || p[1] >= bild.h;
      });
    });
  }
  // Die Meldung, wenn die Kaestchen nicht zu treffen sind (abb: die
  // Abbildung aus den Passermarken, vor der Feinausrichtung).
  function warumNicht(bild, abb, marken){
    // Knapp ueber der Mindestgroesse sind die Kaestchenraender oft schon
    // zu fein, um sie zu treffen (720p-Kamera, Kamera-Labor Oktober 2026:
    // «kein Antwortbogen erkannt», obwohl alle vier Ecken gefunden waren) -
    // dann hilft «naeher heran».
    var breite = abb.massstab()[0] * A4[0] / bild.vergroessert;
    if (breite < 750) return T.fehlerKlein.replace('{n}', Math.round(breite));
    // Eine Ecke abgeschnitten (Kamera-Labor: Bogen gedreht, eine Ecke am
    // Bildrand - gemeldet war «die vier Ecken sind gefunden ... Glanz?»)
    if (marken < 4 || eckeAbgeschnitten(bild, abb)) return T.fehlerKein;
    // Unscharf oder verwackelt (Kamera-Labor Oktober 2026: scharfe Fotos
    // 1.0 bis 1.6 pt und hoechstens 2.5 Bildpunkte, unscharfe, auf denen
    // die Kaestchen nicht mehr zu treffen waren, ab 1.85 pt und 2.9
    // Bildpunkten - beides noetig, weil auf einem kleinen Bogen auch ein
    // scharfer Uebergang mehrere pt breit ist)
    var k = kantenBreite(bild, abb);
    if (k && k.pt > 1.7 && k.px > 2.6) return T.fehlerUnscharf;
    // Sonst sind die Kaestchen nicht ueberall zu sehen: Glanz, harter
    // Schatten oder der Bogen liegt nicht flach (Kamera-Labor: einmal
    // gefaltet und 11 mm gewoelbt - die Kaestchen bis 8 pt neben der
    // Stelle; ein Glanzfleck ueber zwei Bloecken). «Sind alle vier Ecken zu
    // sehen?» fuehrte da in die Irre.
    return T.fehlerFlach;
  }
  // schwellen: fuer den Loesungsschluessel (Kaestchen ganz schwarz) feste,
  // unempfindliche Schwellen - sonst die aus dem Foto bestimmten.
  function bogenLesen(bild, schwellen){
    var r = ausrichten(bild);
    if (r.fehler) return r;
    var grob = r.abb;
    r.abb = feinMitStreifen(bild, r.abb);
    // Liegen die gedruckten Kaestchen auch danach nicht deutlich auf den
    // erwarteten (stark gewellt, verzerrt, falsche Ecke), waeren die Markierungen
    // geraten - lieber neu fotografieren lassen.
    if (!erkannt(bild, r.abb)) return { fehler: warumNicht(bild, grob, r.marken) };
    var antworten = [], unsicher = [], fehlend = 0, werte = [], gedruckt = [], kante = [];
    for (var k = 0; k < BLOECKE; k++){
      for (var i = 0; i < ZEILEN; i++){
        // Wo die gedruckten Kaestchen nicht zu sehen sind (verdeckt, Falte,
        // Bogen verrutscht), ist auch eine gelesene Markierung nicht sicher.
        var da = zeileGedruckt(bild, r.abb, k, i) >= GEDRUCKT;
        if (!da) fehlend++;
        var v = kaestchenVersatz(bild, r.abb, k, i);
        var w = [0, 1, 2, 3, 4].map(function(s){
          var e = feldEcke(k, i, s);
          return fuellung(bild, function(x, y){ return r.abb(x + v[s][0], y + v[s][1]); }, e[0], e[1]);
        });
        werte.push(w); gedruckt.push(da);
        kante.push([0, 1, 2, 3, 4].map(function(s){ return lichtKante(bild, r.abb, k, i, s); }));
      }
    }
    // Grundrauschen des Fotos (Schatten, Koernung): mindestens drei Viertel
    // der Kaestchen sind leer. Ist es hoch, liegen die Schwellen hoeher. Je
    // Block (90 Kaestchen) statt fuer den ganzen Bogen: Eine Stoerung an einer
    // Stelle (harter Schatten, Glanz) hob sonst die Schwellen ueberall, und
    // jeder normale Strich galt als leer (Kamera-Labor Oktober 2026).
    // (Alle Kaestchen, auch die Striche: Ohne das staerkste jeder Zeile lag
    // die Schaetzung beim 75. statt etwa beim 90. Perzentil des Rauschens -
    // die Zweifelschwelle so tief, dass gewoehnliches Rauschen neben einem
    // Strich die Zeile orange machte, und Flecken galten still als Strich.
    // Kamera-Labor Oktober 2026, 113 feste Bilder: 22 statt 13 still falsch,
    // 1210 statt 782 unnoetig orange Zeilen. Ebenso wieder weg: Zeilen mit
    // einer harten Schattenkante zum Nachsehen - auf denselben Bildern und in
    // Live-Laeufen durch harten Schatten kein stiller Fehler weniger, nur
    // mehr orange Zeilen.)
    var schw = [], rauschenJe = [];
    for (k = 0; k < BLOECKE; k++){
      var block = [].concat.apply([], werte.slice(k * ZEILEN, (k + 1) * ZEILEN));
      block.sort(function(a, b){ return a - b; });
      // Sind mehr als ein Viertel der Kaestchen deutlich markiert (der Block
      // ganz beantwortet und einige Zeilen doppelt), traf das Quantil einen
      // Strich: Schwelle 0.84 statt 0.02, der ganze Block orange, und die
      // doppelt markierten Zeilen galten als leer (Kamera-Labor Oktober
      // 2026). Dann hoechstens das staerkste der uebrigen Kaestchen.
      var deutlich = Math.max(5 * block[Math.floor(block.length / 2)], 0.06), striche = 0;
      block.forEach(function(v){ if (v >= deutlich) striche++; });
      var rauschen = block[Math.max(0, Math.min(Math.floor(block.length * 0.75), block.length - striche - 1))];
      schw.push([Math.max(MARKIERT, 0.012 + 3 * rauschen), Math.max(UNSICHER, 2 * rauschen)]);
      rauschenJe.push(rauschen);
    }
    // Ist das ganze Bild stark verrauscht oder unscharf (wenig Licht, bewegt -
    // im Kamera-Labor bei 0.06 bis 0.3, brauchbare Fotos hoechstens 0.012),
    // sind viele Zeilen orange: dann sagen, woran es liegt
    if (!schwellen && median(rauschenJe) > 0.05) r.hinweise.push(T.rauschen);
    // Und wie kraeftig ein Strich auf diesem Bogen typisch ist (Median der
    // deutlichen Zeilen): Auf einem sauberen, gemittelten Kamerabild liegt
    // das Rauschen fast bei null - dann waere schon ein Hauch Rand ein Zweifel.
    var staerkste = werte.map(function(w){ return Math.max.apply(null, w); })
      .filter(function(v, z){ return v >= schw[Math.floor(z / ZEILEN)][0]; }).sort(function(a, b){ return a - b; });
    var typisch = staerkste.length >= 10 ? staerkste[Math.floor(staerkste.length / 2)] : 0;
    schw = schw.map(function(s){ return [Math.max(s[0], 0.12 * typisch), Math.max(s[1], 0.05 * typisch)]; });
    // Sehr blasse Striche (harter Bleistift, wenig Druck - im Videobild der
    // Live-Kamera): Ein Teil davon ist vom Papier nicht zu unterscheiden und
    // wurde still als leer gelesen (Kamera-Labor Oktober 2026: typische
    // Strichstaerke dort 0.06 bis 0.08, bei brauchbaren Fotos ab 0.2). Dann
    // sind die leeren Zeilen zum Nachsehen markiert (und die mit einem
    // schwaecheren Strich als dem halben typischen), mit einem Hinweis.
    // Weniger als 10 deutliche Zeilen: «typisch» ist nicht zu bestimmen. Sind
    // die wenigen gefundenen Striche aber kraeftig (Median ab BLASS), ist der
    // Bogen nicht blass, sondern nur fast leer - dann nicht jede leere Zeile
    // zum Nachsehen markieren. November 2026, Bilder alt gegen neu
    // (bilder.mjs): 24 Fotos/Scans mit 0-12 Kreuzen 2938 -> 988 orange Zeilen,
    // 23 Kamera-Labor-Bilder unveraendert, 10 Handyvideos fast leerer Boegen
    // 1020 -> 885; still falsch ueberall gleich (keine neuen).
    var wenige = staerkste.length > 0 && staerkste.length < 10 ? staerkste[Math.floor(staerkste.length / 2)] : 0;
    var blass = !schwellen && (staerkste.length >= 10 ? typisch < BLASS : wenige < BLASS);
    if (schwellen) schw = schw.map(function(){ return schwellen; });
    werte.forEach(function(w, z){
      var a = zeileLesen(w, schw[Math.floor(z / ZEILEN)][0], schw[Math.floor(z / ZEILEN)][1], schwellen ? 0 : typisch);
      // (nur, wenn gerade das als Strich gelesene Kaestchen auf der Kante
      // liegt: Jede Zeile mit einer Kante irgendwo zum Nachsehen - so bis
      // Oktober 2026 eine Zeit lang - machte vor allem richtig gelesene
      // Zeilen orange)
      var marke = a[0] && a[0] !== '*' ? BST.indexOf(a[0]) : -1;
      // Zwei Ergaenzungen dazu (November 2026). Eine schraege Schattenkante
      // wird oft am Nachbarkaestchen oder in der Nachbarzeile erkannt,
      // waehrend der Schatten schon auf dem gelesenen Kaestchen liegt
      // (Kamera-Labor, harter Schatten auf fast leerem Bogen: leere Zeile mit
      // 0.31 still als «D» gelesen, Kante bei C). Zum Nachsehen deshalb auch:
      //  1. die Kante liegt auf dem Kaestchen links oder rechts vom gelesenen;
      //  2. in der Zeile darueber oder darunter liegt eine Kante auf derselben
      //     oder einer benachbarten Spalte.
      // Gemessen: siehe die Zahlen im Commit (drei Bildsaetze, der dritte erst
      // nach dem Festlegen der Regel gerendert). Eine Grenze fuer die
      // Strichstaerke (nur schwache Striche) liess auf den frischen Bildern
      // einzelne Zeilen durch; jede Kante irgendwo in der Zeile kostete
      // deutlich mehr orange Zeilen und fand weniger.
      var i18 = z % ZEILEN, nebenKante = false;
      if (marke >= 0){
        var nah = function(y){ return !!(kante[y][marke - 1] || kante[y][marke] || kante[y][marke + 1]); };
        nebenKante = !!(kante[z][marke - 1] || kante[z][marke + 1])
          || (i18 > 0 && nah(z - 1)) || (i18 < ZEILEN - 1 && nah(z + 1));
      }
      antworten.push(a[0]); unsicher.push(a[1] || !gedruckt[z] || (marke >= 0 && kante[z][marke]) || nebenKante
        || r.abb.verdacht.indexOf(Math.floor(z / ZEILEN)) >= 0
        || (blass && (a[0] === '' || Math.max.apply(null, w) < 0.5 * typisch)));
    });
    if (blass) r.hinweise.push(T.blass);
    // Fehlt ein Viertel, lag der Bogen falsch - lieber neu fotografieren.
    if (fehlend > 0.25 * BLOECKE * ZEILEN) return { fehler: warumNicht(bild, grob, r.marken) };
    if (fehlend) r.hinweise.push(T.zeilen);
    if (r.abb.verdacht.length) r.hinweise.push(T.versetzt);
    r.antworten = antworten; r.unsicher = unsicher;
    r.werte = werte; r.schwellen = schw; r.typisch = typisch; r.gedruckt = gedruckt; r.kante = kante;   // fuer die Pruefskripte
    return r;
  }
  // Die erste Seite, auf der ein Bogen zu lesen ist. Fehlt er ueberall,
  // die Meldung der ersten Seite.
  function ersterBogen(liste, pruefen, schwellen){
    var erster = null;
    for (var i = 0; i < liste.length; i++){
      var bild = bildAus(liste[i]), r = bogenLesen(bild, schwellen);
      r.bild = bild;
      if (!r.fehler && (!pruefen || pruefen(r))) return r;
      // (lieber die Meldung eines Bilds, auf dem der Bogen gefunden wurde:
      // Beim Ausloesen der Live-Kamera ist das Foto manchmal schon daneben,
      // das Videobild davor aber zeigt den Bogen - dessen Meldung hilft)
      var f = r.fehler ? r : { fehler: T.schluesselKein };
      if (!erster || (erster.fehler === T.fehlerKein && f.fehler !== T.fehlerKein)) erster = f;
    }
    return erster || { fehler: T.fehlerBild };
  }
  // --- Eigener Loesungsschluessel --------------------------------------------------
  // Der Antwortbogen mit den richtigen Kaestchen schwarz (ems.typ:
  // antwortbogen mit loesungen). Gelesen wie ein ausgefuellter Bogen; eine
  // Zeile ohne Kaestchen (die Aufgabe hat im Tool keine Loesung, oder der
  // Block ist kuerzer) zaehlt spaeter nicht mit. Eine unklare Zeile auch
  // nicht - lieber eine Aufgabe weniger als eine falsche Loesung.
  var schluessel = null;
  function schluesselAus(r){
    var nr = [];
    var l = r.antworten.map(function(a, n){
      if (r.unsicher[n] && a !== ''){ nr.push(n + 1); return ''; }
      return a === '*' ? '' : a;
    });
    return { loesungen: l, unklar: nr };
  }
  // --- Auswerten und zeigen ---------------------------------------------------------
  var stand = null;
  function eigen(){ return el('ab-testsim').value === 'eigen'; }
  // --- Eine Uebungsserie: nur die Spalte ihres Untertests ------------------------
  // SERIEN: je Serie k (Spalte 0-7), j (Jahr), n (Nummer), l (Buchstaben) -
  // nur die der Seitensprache, aus data/uebungsserien-loesungen.yaml.
  var SERIEN = (function(){ var s = el('ab-serien'); try { return s ? JSON.parse(s.textContent) : []; } catch (e) { return []; } })();
  function serieModus(){ return el('ab-testsim').value === 'serie'; }
  function serienFuellen(){
    var u = el('ab-serie-untertest');
    if (!u) return;
    u.innerHTML = D.bloecke.map(function(b, k){
      return SERIEN.some(function(s){ return s.k === k; }) ? '<option value="' + k + '">' + name(b) + '</option>' : '';
    }).join('');
    serienWahl();
  }
  function serienWahl(){
    var k = +el('ab-serie-untertest').value;
    el('ab-serie-wahl').innerHTML = SERIEN.map(function(s, i){ return { s: s, i: i }; })
      .filter(function(x){ return x.s.k === k; })
      .sort(function(a, b){ return b.s.j - a.s.j || a.s.n - b.s.n; })
      .map(function(x){ return '<option value="' + x.i + '">' + T.serieName.replace('{n}', x.s.n).replace('{jahr}', x.s.j) + '</option>'; }).join('');
  }
  function serieLoesungen(){
    var s = SERIEN[+el('ab-serie-wahl').value];
    if (!s) return null;
    var l = [];
    for (var n = 0; n < BLOECKE * ZEILEN; n++) l.push('');
    s.l.split('').forEach(function(x, i){ if (i < ZEILEN) l[s.k * ZEILEN + i] = x; });
    return l;
  }
  function loesungen(){
    if (eigen()) return schluessel;
    if (serieModus()) return serieLoesungen();
    var jahr = +el('ab-testsim').value;
    var t = D.testsimulationen.filter(function(x){ return x.jahr === jahr; })[0];
    return t.loesungen.join('').split('');
  }
  function name(b){ return b[SPRACHE] || b.de; }
  function zeigen(){
    var l = loesungen();
    if (!stand) return;
    if (!l){
      el('ab-ergebnis').hidden = true;
      el('ab-status').textContent = T.schluesselFehlt;
      el('ab-status').className = 'ab-status';
      return;
    }
    el('ab-status').textContent = '';
    el('ab-ergebnis').hidden = false;
    var richtig = 0, von = 0, zeilen = '', tabelle = '';
    D.bloecke.forEach(function(b, k){
      var r = 0, m = 0, h = '';
      for (var i = 0; i < ZEILEN; i++){
        var n = k * ZEILEN + i, a = stand.antworten[n], mit = !!l[n], ok = mit && a === l[n];
        if (mit) m++;
        if (ok) r++;
        var wahl = ['', 'A', 'B', 'C', 'D', 'E', '*'].map(function(o){
          return '<option value="' + o + '"' + (o === a ? ' selected' : '') + '>' + (o === '' ? T.leer : o === '*' ? T.mehrfach : o) + '</option>';
        }).join('');
        h += '<tr class="' + (!mit ? 'ab-ohne' : ok ? 'ab-richtig' : 'ab-falsch') + (stand.unsicher[n] ? ' ab-unsicher' : '') + '">'
          + '<td>' + (n + 1) + '</td><td><select data-nr="' + n + '" aria-label="' + T.deine + ' ' + (n + 1) + '">' + wahl + '</select></td>'
          + '<td>' + (mit ? l[n] : '–') + '</td><td>' + (!mit ? T.ohneLoesung : ok ? '✓' : '✗')
          + (stand.unsicher[n] ? ' <span class="ab-pruefen">' + T.pruefen + '</span>' : '') + '</td></tr>';
        // Unter einer unsicheren Zeile gleich das Stueck Foto dazu: Sonst muss
        // man zwischen Liste und Bild hin- und herscrollen und die Zeile im
        // Bild erst suchen.
        if (stand.unsicher[n]) h += '<tr class="ab-ausschnitt-zeile"><td colspan="4"><canvas class="ab-ausschnitt" data-nr="' + n
          + '" role="img" aria-label="' + T.ausschnitt.replace('{n}', n + 1) + '"></canvas></td></tr>';
      }
      richtig += r; von += m;
      if (!m) return;   // ein Block ohne jede Loesung (eigener Schluessel) faellt weg
      tabelle += '<tr><td>' + name(b) + '</td><td>' + r + ' / ' + m + '</td></tr>';
      zeilen += '<details class="ab-block"' + (stand.unsicher.slice(k * ZEILEN, (k + 1) * ZEILEN).some(Boolean) ? ' open' : '') + '><summary>'
        + name(b) + ' <span>' + r + ' / ' + m + '</span></summary><table><thead><tr><th>' + T.nr + '</th><th>' + T.deine
        + '</th><th>' + T.loesung + '</th><th><span class="visually-hidden">' + T.ergebnis + '</span></th></tr></thead><tbody>' + h + '</tbody></table></details>';
    });
    el('ab-summe').textContent = T.summe.replace('{n}', richtig).replace('{von}', von);
    // Das Ergebnis auch ansagen: Die Statuszeile wird geleert, ein
    // Screenreader hoerte nach «wird gelesen …» sonst nichts mehr.
    el('ab-ansage').textContent = el('ab-summe').textContent;
    el('ab-punkte').innerHTML = '<thead><tr><th>' + T.untertest + '</th><th>' + T.punkte + '</th></tr></thead><tbody>' + tabelle
      + '<tr class="ab-total"><td>' + T.total + '</td><td>' + richtig + ' / ' + von + '</td></tr></tbody>';
    el('ab-zeilen').innerHTML = zeilen;
    Array.prototype.forEach.call(el('ab-zeilen').querySelectorAll('canvas.ab-ausschnitt'), function(c){ ausschnitt(c, +c.getAttribute('data-nr')); });
    var offen = stand.unsicher.filter(Boolean).length;
    el('ab-unsicher').hidden = !offen;
    el('ab-unsicher-text').textContent = T.unsicher.replace('{n}', offen);
    el('ab-meldungen').innerHTML = stand.hinweise.map(function(h){ return '<li>' + h + '</li>'; }).join('');
    zeichnen(l);
  }
  // Eine Zeile des Bogens als gerader Ausschnitt aus dem Foto: Nummer,
  // Buchstaben und die fuenf Kaestchen, entzerrt ueber die Abbildung (das Foto
  // selbst ist gedreht und schraeg), 3 Bildpunkte je pt.
  function ausschnitt(c, n){
    var k = Math.floor(n / ZEILEN), i = n % ZEILEN, e0 = feldEcke(k, i, 0), e4 = feldEcke(k, i, 4), M = 3;
    var x0 = e0[0] - 26, x1 = e4[0] + FELD_B + 5, y0 = e0[1] - 4, y1 = e0[1] + FELD_H + 4;
    var w = Math.round((x1 - x0) * M), h = Math.round((y1 - y0) * M), b = stand.bild;
    c.width = w; c.height = h;
    var ctx = c.getContext('2d'), aus = ctx.createImageData(w, h), d = aus.data;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++){
      var p = stand.abb(x0 + (x + 0.5) / M, y0 + (y + 0.5) / M), px = Math.round(p[0]), py = Math.round(p[1]), o = (y * w + x) * 4;
      if (px < 0 || py < 0 || px >= b.w || py >= b.h){ d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = 255; continue; }
      var q = (py * b.w + px) * 4;
      d[o] = b.rgba[q]; d[o + 1] = b.rgba[q + 1]; d[o + 2] = b.rgba[q + 2]; d[o + 3] = 255;
    }
    ctx.putImageData(aus, 0, 0);
  }
  // Zur naechsten unsicheren Zeile: ihren Block aufklappen, hinrollen, das
  // Auswahlfeld in den Fokus. Weiter von der zuletzt angesprungenen oder
  // bedienten Zeile aus (der Klick auf den Knopf nimmt den Fokus weg, darum
  // gemerkt), nach der letzten wieder die erste.
  var zuletztNr = -1;
  function naechsteUnsichere(){
    var felder = Array.prototype.slice.call(el('ab-zeilen').querySelectorAll('tr.ab-unsicher select[data-nr]'));
    if (!felder.length) return;
    var ziel = felder.filter(function(f){ return +f.getAttribute('data-nr') > zuletztNr; })[0] || felder[0];
    zuletztNr = +ziel.getAttribute('data-nr');
    var block = ziel.closest('details'); if (block) block.open = true;
    var ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ziel.closest('tr').scrollIntoView({ block: 'center', behavior: ruhig ? 'auto' : 'smooth' });
    ziel.focus({ preventScroll: true });
  }
  // Das Bild mit dem, was gelesen wurde: gruen richtig, rot falsch, blau
  // die Loesung, orange um eine Zeile, die bitte angesehen werden soll.
  function zeichnen(l){
    // Scan-Ansicht (gerade, weisses Papier) oder das Foto selbst
    var sc = !el('ab-original').checked && stand.scan;
    var abb = sc ? function(x, y){ return [(x - sc.x0) * sc.k, (y - sc.y0) * sc.k]; } : stand.abb;
    var c = el('ab-bild'), q = sc ? sc.leinwand : stand.bild.leinwand, s = Math.min(1, 1100 / q.width);
    c.width = Math.round(q.width * s); c.height = Math.round(q.height * s);
    var ctx = c.getContext('2d');
    ctx.drawImage(q, 0, 0, c.width, c.height);
    function viereck(x, y, b, h, farbe, breite, fuellen){
      ctx.beginPath();
      [[x, y], [x + b, y], [x + b, y + h], [x, y + h]].forEach(function(p, i){
        var u = abb(p[0], p[1]); ctx[i ? 'lineTo' : 'moveTo'](u[0] * s, u[1] * s); });
      ctx.closePath();
      if (fuellen){ ctx.fillStyle = farbe; ctx.fill(); }
      ctx.strokeStyle = farbe; ctx.lineWidth = breite; ctx.stroke();
    }
    for (var n = 0; n < stand.antworten.length; n++){
      var k = Math.floor(n / ZEILEN), i = n % ZEILEN, a = stand.antworten[n];
      if (!l[n]) continue;
      for (var sp = 0; sp < 5; sp++){
        var e = feldEcke(k, i, sp), b = BST[sp];
        if (b === a) viereck(e[0] - 1, e[1] - 1, FELD_B + 2, FELD_H + 2, b === l[n] ? 'rgba(19,115,51,.45)' : 'rgba(197,34,31,.45)', 2, true);
        if (b === l[n] && a !== l[n]) viereck(e[0] - 1.5, e[1] - 1.5, FELD_B + 3, FELD_H + 3, '#1a56db', 2.5, false);
      }
      if (stand.unsicher[n]){
        var e0 = feldEcke(k, i, 0);
        viereck(e0[0] - 22, e0[1] - 3, 5 * SPALTE + 22, FELD_H + 6, '#e8710a', 3, false);
      }
    }
  }
  function melden(id, text, fehler){
    el(id).textContent = text;
    el(id).className = 'ab-status' + (fehler ? ' ab-fehler' : '');
  }
  // Erst die Meldung zeigen lassen, dann rechnen (das dauert einen Moment)
  // (Wirft f, muss das als Fehler ankommen: Ohne try bliebe das Versprechen
  // fuer immer offen und die Seite bei «wird gelesen …» stehen.)
  function spaeter(f){ return new Promise(function(ok, nein){ setTimeout(function(){ try { ok(f()); } catch (e) { nein(e); } }, 30); }); }
  function unerwartet(e){ try { console.error(e); } catch (e2) {} return typeof e === 'string' ? e : T.fehlerBild; }
  function bogenWaehlen(datei){
    if (!datei) return;
    el('ab-ergebnis').hidden = true;
    el('ab-ansage').textContent = '';
    melden('ab-status', istPdf(datei) ? T.pdfLaedt : T.liest);
    return quellen(datei).then(function(liste){ return bogenAus(liste, B.messengerFoto(datei)); }, function(fehler){ melden('ab-status', typeof fehler === 'string' ? fehler : T.fehlerBild, true); });
  }
  function bogenAus(liste, hochgeladen){
    melden('ab-status', T.liest);
    return spaeter(function(){ return ersterBogen(liste); }).then(function(r){
      if (r.fehler){ melden('ab-status', r.fehler + (hochgeladen ? B.kleinesFoto(liste[0], T.messenger) : ''), true); return; }
      stand = { bild: r.bild, abb: r.abb, antworten: r.antworten, unsicher: r.unsicher, hinweise: r.hinweise };
      try { stand.scan = B.scan(r.bild, r.abb, [0, 0, A4[0], A4[1]], 1100); } catch (e) { stand.scan = null; }
      zeigen();
      if (!el('ab-ergebnis').hidden) el('ab-ergebnis').scrollIntoView({ block: 'start', behavior: 'smooth' });
    }).then(null, function(e){ melden('ab-status', unerwartet(e), true); });
  }
  // Ein Loesungs-PDF mit Liste («27 D», wie die offiziellen und die des Tools):
  // die Loesungen aus dem Text, wie scripts/antwortbogen-loesungen.py. Nur wenn
  // jede gefundene Nummer genau einen Buchstaben hat - sonst lieber das Bild.
  function textSchluessel(datei){
    return pdfOeffnen(datei).then(function(pdf){
      var zu = function(){ try { pdf.destroy(); } catch (e) {} };   // sonst bleibt die Datei im Speicher
      var texte = [], kette = Promise.resolve();
      for (var i = 1; i <= Math.min(pdf.numPages, 12); i++) (function(i){
        kette = kette.then(function(){ return pdf.getPage(i); }).then(function(s){ return s.getTextContent(); })
          .then(function(t){ texte.push(t.items.map(function(x){ return x.str + (x.hasEOL ? '\n' : ' '); }).join('')); });
      })(i);
      return kette.then(function(){
        var text = texte.join('\n').replace(/\u200b/g, ' '), je = {}, m;
        var re = /(^|[^\d.])(\d{1,3})\s+([A-E])(?![A-Za-z])/g;
        while ((m = re.exec(text))){
          var nr = +m[2];
          if (nr >= 1 && nr <= 200) (je[nr] = je[nr] || []).push(m[3]);
          re.lastIndex = m.index + m[0].length - 1;
        }
        var nummern = Object.keys(je).map(Number);
        if (nummern.length < 18 || nummern.some(function(n){ return je[n].length !== 1; })) return null;
        var l = [];
        for (var n = 1; n <= Math.max.apply(null, nummern); n++) l.push(je[n] ? je[n][0] : '');
        return l;
      }).then(function(l){ zu(); return l; }, function(f){ zu(); throw f; });
    }).then(null, function(){ return null; });
  }
  function schluesselWaehlen(datei){
    if (!datei) return;
    schluessel = null;
    melden('ab-schluessel-status', istPdf(datei) ? T.pdfLaedt : T.liest);
    var ausText = istPdf(datei) ? textSchluessel(datei) : Promise.resolve(null);
    var ausListe = function(l){
      schluessel = l;
      melden('ab-schluessel-status', T.schluesselOk.replace('{n}', l.filter(Boolean).length));
      zeigen();
    };
    return ausText.then(function(l){
      // Eine Liste über den ganzen Bogen (1-144) gilt direkt. Eine kürzere
      // ist meist die Tabelle einer einzelnen Serie («1 B … 18 D»): deren
      // Nummern sind nicht die des Bogens (Diagramme stehen dort in 127-144).
      // Dann zuerst der Bogen dahinter mit der schwarzen Spalte, die Liste
      // nur, wenn das PDF keinen Bogen hat.
      if (l && l.length >= BLOECKE * ZEILEN) return ausListe(l);
      return schluesselAusBild(datei, l ? function(){ ausListe(l); } : null);
    });
  }
  function schluesselAusBild(datei, sonst){
    return quellen(datei).then(function(liste){
      // Ein Schluessel hat in den meisten Zeilen genau ein schwarzes Kaestchen;
      // eine Tabellenseite davor hat gar keinen Bogen.
      return spaeter(function(){ return ersterBogen(liste, function(r){
        return r.antworten.filter(function(a){ return /^[A-E]$/.test(a); }).length >= 18; }, SCHLUESSEL); });
    }).then(function(r){
      if (r.fehler && sonst) return sonst();
      if (r.fehler){ melden('ab-schluessel-status', r.fehler === T.fehlerKein ? T.schluesselKein : r.fehler, true); zeigen(); return; }
      var k = schluesselAus(r);
      schluessel = k.loesungen;
      var n = schluessel.filter(Boolean).length;
      melden('ab-schluessel-status', T.schluesselOk.replace('{n}', n)
        + (k.unklar.length ? ' ' + T.schluesselUnsicher.replace('{n}', k.unklar.length).replace('{liste}', k.unklar.join(', ')) : ''));
      zeigen();
    }, function(fehler){
      if (sonst) return sonst();
      melden('ab-schluessel-status', typeof fehler === 'string' ? fehler : T.fehlerBild, true);
    });
  }
  el('ab-zeilen').addEventListener('change', function(ev){
    var w = ev.target;
    if (!w.matches('select[data-nr]')) return;
    var n = +w.getAttribute('data-nr');
    zuletztNr = n;
    stand.antworten[n] = w.value;
    // Wer die Antwort selbst gesetzt hat, hat sie angesehen: nicht mehr «bitte pruefen»
    stand.unsicher[n] = false;
    // zeigen() baut die Liste neu: Welche Bloecke offen waren und wo der
    // Fokus stand, bleibt - sonst klappte der Block zu, und die Tastatur
    // landete am Seitenanfang.
    var offen = Array.prototype.map.call(el('ab-zeilen').querySelectorAll('details'), function(d){ return d.open; });
    zeigen();
    Array.prototype.forEach.call(el('ab-zeilen').querySelectorAll('details'), function(d, i){ if (i < offen.length) d.open = offen[i]; });
    var feld = el('ab-zeilen').querySelector('select[data-nr="' + n + '"]');
    if (feld) feld.focus({ preventScroll: true });
  });
  el('ab-original').addEventListener('change', function(){ if (stand) zeigen(); });
  el('ab-naechste').addEventListener('click', naechsteUnsichere);
  el('ab-gross').addEventListener('change', function(){ el('ab-bild-rahmen').classList.toggle('ist-gross', this.checked); });
  function felderZeigen(){
    el('ab-schluessel').hidden = !eigen();
    if (el('ab-serie')) el('ab-serie').hidden = !serieModus();
  }
  el('ab-testsim').addEventListener('change', function(){
    felderZeigen();
    if (stand) zeigen();
  });
  if (el('ab-serie')){
    serienFuellen();
    el('ab-serie-untertest').addEventListener('change', function(){ serienWahl(); if (stand) zeigen(); });
    el('ab-serie-wahl').addEventListener('change', function(){ if (stand) zeigen(); });
  }
  // Auch beim Laden: Stellt der Browser nach dem Neuladen die Auswahl
  // «eigener Schluessel» wieder her, blieb das Feld dafuer sonst verborgen.
  felderZeigen();
  ['ab-kamera', 'ab-datei'].forEach(function(id){
    el(id).addEventListener('change', function(){ bogenWaehlen(this.files && this.files[0]); this.value = ''; });
  });
  el('ab-schluessel-datei').addEventListener('change', function(){ schluesselWaehlen(this.files && this.files[0]); this.value = ''; });
  // --- Live-Kamera ------------------------------------------------------------------
  // Im Sucher: die gefundenen Passermarken als Kreise, gruen, sobald alle vier
  // da sind und der Kopfkasten an der richtigen Stelle liegt. Ausgeloest
  // wird erst, wenn der Bogen in voller Aufloesung breit genug ist (700 px:
  // etwas mehr als die 600, die das Lesen mindestens braucht; liefert die
  // Kamera nur 720p, genuegen 620).
  function livePruefen(bild){
    var m = passermarken(bild), punkte = KREIS.filter(function(e){ return m[e]; }).map(function(e){ return m[e]; });
    if (punkte.length < 4) return { ok: false, punkte: punkte, hinweis: T.kameraEcken.replace('{n}', punkte.length) };
    var r = ausrichten(bild, true);
    if (r.fehler) return { ok: false, punkte: punkte, hinweis: T.kameraKein };
    // Passt es nur mit drei der vier Marken, war die vierte etwas anderes
    // (ein satt markiertes Kaestchen) und die echte liegt ausserhalb des
    // Bildes: erst ausloesen, wenn alle vier zu sehen sind (Kamera-Labor
    // Oktober 2026: Bogen schraeg gehalten, Ecke abgeschnitten - der Sucher
    // loeste aus, das Lesen scheiterte)
    // (Sind alle vier gefunden, passen aber nur drei zusammen, ist entweder
    // eine Ecke abgeschnitten und etwas anderes galt als Marke - oder der
    // Bogen liegt nicht flach: Gewoelbt und geknickt zeigte der Sucher sonst
    // «3 von 4 Ecken im Bild», obwohl alle vier zu sehen waren.)
    // Ausser die vierte liegt nah bei ihrer Ecke: Bei gelochten Boegen aus
    // dem Ordner ist eine Ecke oft leicht aufgebogen (Oktober 2026, Fotos
    // echter Boegen: 6 bis 10 pt daneben) - der Sucher loeste nie aus. Ein
    // Kaestchen, das als Marke durchgeht, liegt weit weg (Kamera-Labor: 35
    // bis 130 pt in allen Faellen mit nur drei passenden Ecken).
    if (r.abb.drei && !(r.abb.eckeAbstand <= ECKE_NAH)) return { ok: false, punkte: punkte, hinweis: T.kameraPasst };
    return { ok: true, punkte: punkte, umriss: punkte, breite: r.abb.massstab()[0] * A4[0] };
  }
  if (B.kameraMoeglich()) el('ab-live').hidden = false;
  el('ab-live').addEventListener('click', function(){
    el('ab-ergebnis').hidden = true;
    melden('ab-status', '');
    B.kamera({ feld: el('ab-kamera-feld'), pruefen: livePruefen, minBreite: 700, minLesbar: 620,
      fertig: function(quelle, ersatz){ bogenAus([quelle].concat(ersatz || [])); },
      fehler: function(text){ melden('ab-status', text, true); } });
  });
  // Fuer die Pruefung (scripts/antwortbogen-pruefen.mjs): dieselben Schritte
  // ohne Oberflaeche.
  window.NCWikiAntwortbogen = { bildAus: bildAus, bogenLesen: bogenLesen, laden: laden,
    intern: { streifen: streifen, feinMitStreifen: feinMitStreifen, ausrichten: ausrichten, inhalt: inhalt, feinAusrichten: feinAusrichten, kaestchenVersatz: kaestchenVersatz, linienVersatz: linienVersatz, passungScharf: passungScharf, kantenBreite: kantenBreite, eckeAbgeschnitten: eckeAbgeschnitten, passermarken: passermarken, fuellung: fuellung, feldEcke: feldEcke, zeileGedruckt: zeileGedruckt, passung: passung, rahmenTreffer: rahmenTreffer, vierteEcke: vierteEcke, livePruefen: livePruefen } };
})();
