/* ============================================================================
   OBJEKTE-IM-RAUM-GENERATOR (Alpha) - eingebunden von
   layouts/partials/bausteine/raum-generator.html, dort die Erklaerung.
   Laeuft beim Bauen durch Hugo (resources.ExecuteAsTemplate): i18n setzt
   die Texte der Sprache ein.
   ============================================================================ */
(function(){
  var wurzel = document.getElementById('rg-wurzel');
  if (!wurzel) return;
  var H = window.EMSHeft, BST = 'ABCDE';
  var T = {
    titel: {{ i18n "rg_titel" | jsonify | safeJS }},
    erzeugt: {{ i18n "rg_erzeugt" | jsonify | safeJS }},
    aufgabe: {{ i18n "rg_aufgabe" | jsonify | safeJS }},
    vorher: {{ i18n "rg_vorher" | jsonify | safeJS }},
    nachher: {{ i18n "rg_nachher" | jsonify | safeJS }},
    punkte: {{ i18n "fg_punkte_von" | jsonify | safeJS }},
    richtig: {{ i18n "rg_richtig" | jsonify | safeJS }},
    falsch: {{ i18n "rg_falsch" | jsonify | safeJS }},
    keineAntwort: {{ i18n "rg_keine_antwort" | jsonify | safeJS }},
    kasten1: {{ i18n "rg_kasten_1" | jsonify | safeJS }},
    kasten2: {{ i18n "rg_kasten_2" | jsonify | safeJS }},
    keinWebgl: {{ i18n "rg_kein_webgl" | jsonify | safeJS }},
    code: {{ i18n "kg_code" | jsonify | safeJS }}
  };
  function el(id){ return document.getElementById(id); }

  // --- Zufall mit Startwert (fuer die Pruefstaende reproduzierbar) -----------
  function zufall(start){
    var s = (start >>> 0) || 1;
    return function(){ s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  // --- Die vier Bewegungen als ganzzahlige 3x3-Matrizen (Zeilen) -------------
  // Welt: x nach rechts, y nach oben, z zum Betrachter. Wie in der Anleitung
  // des Testhefts (Buchstabenwuerfel, Testsimulation 2026 S. 20):
  //   →  nach rechts drehen: die linke Seite kommt nach vorne   (-x -> +z)
  //   ←  nach links drehen:  die rechte Seite kommt nach vorne  (+x -> +z)
  //   ↓  nach unten kippen:  die obere Seite kommt nach vorne   (+y -> +z)
  //   ↑  nach oben kippen:   die untere Seite kommt nach vorne  (-y -> +z)
  // Beide Bewegungen drehen um die festen Achsen des Betrachters, erst die
  // erste, dann die zweite - die Reihenfolge zaehlt.
  var BEWEGUNG = {
    '→': [[0,0,1],[0,1,0],[-1,0,0]],
    '←': [[0,0,-1],[0,1,0],[1,0,0]],
    '↓': [[1,0,0],[0,0,-1],[0,1,0]],
    '↑': [[1,0,0],[0,0,1],[0,-1,0]]
  };
  var PFEILE = ['→', '←', '↓', '↑'];
  var EINS = [[1,0,0],[0,1,0],[0,0,1]];
  function mal(a, b){ var r = [[0,0,0],[0,0,0],[0,0,0]];
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) for (var k = 0; k < 3; k++) r[i][j] += a[i][k] * b[k][j]; return r; }
  function gleich(a, b){ for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) if (Math.abs(a[i][j] - b[i][j]) > 1e-9) return false; return true; }
  function folge(paar){ return mal(BEWEGUNG[paar[1]], BEWEGUNG[paar[0]]); }
  var PAARE = [];
  PFEILE.forEach(function(a){ PFEILE.forEach(function(b){ PAARE.push([a, b]); }); });

  // --- Objekte wuerfeln ----------------------------------------------------------
  // Jedes Objekt besteht aus Grundformen, weich miteinander verschmolzen:
  //   kapseln  Stab von a nach b, Radius von r1 auf r2 (auch Stacheln, Schlauch)
  //   kugeln   Mittelpunkt c, Radius r
  //   kloetze  Quader: Mitte c, halbe Kanten h, Drehung m
  //   ringe    Ring: Mitte c, Drehung m, grosser Radius R, Dicke r
  //   weich    wie stark die Teile verschmelzen (Spritzer stark, Kristall kaum)
  // Sechs Bauarten, angelehnt an die Serien und die Anleitung im Testheft.
  // Danach so verkleinert, dass das Objekt in JEDER Lage im Wuerfel bleibt.
  //   zylinder Zylinder: Mitte c, Drehung m (Achse = lokales y), Radius r, halbe Hoehe h
  // Jedes Teil hat ein Material «mat» (siehe MATERIAL unten).
  var MAX_KAPSELN = 28, MAX_KUGELN = 14, MAX_KLOETZE = 8, MAX_RINGE = 4, MAX_ZYL = 8;
  // Materialien (Nummern wie im Shader), alles in Graustufen wie im Heft:
  // 0 Grau wie im Heft, 1 Chrom, 2 Holz, 3-6 Lack fast schwarz/dunkel/hell/weiss,
  // 7 Stein, 8 mattes Metall,
  // 9 Buchstabenklotz (Holz mit farbigen Buchstaben auf jeder Seite; nur Kloetze)
  var GRAU = 0, CHROM = 1, HOLZ = 2, STEIN = 7, MESSING = 8, BUCHSTABE = 9;
  // Buchstaben 5x7 (oben nach unten), nur solche, die gespiegelt anders aussehen
  var GLYPHEN = [
    ['11111','10000','10000','11110','10000','10000','10000'],   // F
    ['01110','10001','10000','10111','10001','10001','01111'],   // G
    ['00111','00010','00010','00010','00010','10010','01100'],   // J
    ['10001','10010','10100','11000','10100','10010','10001'],   // K
    ['10000','10000','10000','10000','10000','10000','11111'],   // L
    ['01110','10001','10001','10001','10101','10010','01101'],   // Q (kein N: gedreht waere es ein Z)
    ['11110','10001','10001','11110','10000','10000','10000'],   // P
    ['11110','10001','10001','11110','10100','10010','10001'],   // R
    ['01111','10000','10000','01110','00001','00001','11110'],   // S
    ['11111','00001','00010','00100','01000','10000','11111']    // Z
  ];
  function lack(z){ return 3 + Math.floor(z() * 4); }
  function drehung(ax, w){
    var l = Math.hypot(ax[0], ax[1], ax[2]) || 1, x = ax[0]/l, y = ax[1]/l, zz = ax[2]/l;
    var c = Math.cos(w), s = Math.sin(w), t = 1 - c;
    return [[t*x*x+c, t*x*y-s*zz, t*x*zz+s*y],[t*x*y+s*zz, t*y*y+c, t*y*zz-s*x],[t*x*zz-s*y, t*y*zz+s*x, t*zz*zz+c]];
  }
  var BAUARTEN = {
    schlauch: function(z, r, punkt, o){
      var stuetz = [], n = 6 + Math.floor(z() * 2), i;
      for (i = 0; i < n; i++) stuetz.push(punkt(0.86));
      var dicke = r(0.08, 0.15), bahn = [];
      function cr(p0, p1, p2, p3, t){ var t2 = t*t, t3 = t2*t; return [0,1,2].map(function(k){
        return 0.5 * ((2*p1[k]) + (-p0[k]+p2[k])*t + (2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2 + (-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3); }); }
      for (i = 0; i < n - 1; i++){
        var p0 = stuetz[Math.max(0, i-1)], p1 = stuetz[i], p2 = stuetz[i+1], p3 = stuetz[Math.min(n-1, i+2)];
        for (var s = 0; s < 3; s++) bahn.push(cr(p0, p1, p2, p3, s / 3));
      }
      bahn.push(stuetz[n-1]);
      var phase = r(0, 6);
      for (i = 0; i < bahn.length - 1 && o.kapseln.length < MAX_KAPSELN; i++){
        var d = dicke * (0.8 + 0.4 * Math.sin(i * 0.7 + phase)), d2 = dicke * (0.8 + 0.4 * Math.sin((i + 1) * 0.7 + phase));
        o.kapseln.push({ a: bahn[i], b: bahn[i+1], r1: d, r2: d2 });
      }
      var nk = 2 + Math.floor(z() * 3);
      for (i = 0; i < nk; i++){ var b = bahn[Math.floor(z() * bahn.length)];
        o.kugeln.push({ c: b.map(function(v){ return v + r(-0.15, 0.15); }), r: r(0.13, 0.3) }); }
      var nq = 1 + Math.floor(z() * 2);
      for (i = 0; i < nq; i++) o.kloetze.push({ c: bahn[Math.floor(z() * bahn.length)], h: [r(0.14, 0.34), r(0.08, 0.2), r(0.05, 0.16)], m: drehung(punkt(1), r(0, 3.14)) });
      o.weich = 0.04;
    },
    kristall: function(z, r, punkt, o){
      // Kern mit unterschiedlich langen Stacheln (wie das Beispiel im Testheft)
      var kern = punkt(0.12);
      o.kugeln.push({ c: kern, r: r(0.26, 0.38) });
      if (z() < 0.6) o.kugeln.push({ c: punkt(0.3), r: r(0.18, 0.28) });
      var n = 6 + Math.floor(z() * 5);
      for (var i = 0; i < n; i++){
        var d = punkt(1), l = Math.hypot(d[0], d[1], d[2]) || 1, len = r(0.45, 0.9);
        d = d.map(function(v){ return v / l; });
        o.kapseln.push({ a: kern, b: [kern[0]+d[0]*len, kern[1]+d[1]*len, kern[2]+d[2]*len], r1: r(0.09, 0.17), r2: r(0.008, 0.03) });
      }
      if (z() < 0.7) o.kloetze.push({ c: punkt(0.35), h: [r(0.12, 0.22), r(0.1, 0.2), r(0.08, 0.18)], m: drehung(punkt(1), r(0, 3.14)) });
      o.weich = 0.015;
    },
    ringe: function(z, r, punkt, o){
      // Zwei bis drei verschlungene Ringe; Kugeln und ein Stab machen das
      // Ganze unsymmetrisch (ein Ring allein saehe gedreht gleich aus)
      var n = 2 + Math.floor(z() * 2);
      for (var i = 0; i < n; i++) o.ringe.push({ c: punkt(0.2), m: drehung(punkt(1), r(0, 3.14)), R: r(0.38, 0.62), r: r(0.045, 0.09) });
      var nk = 2 + Math.floor(z() * 2);
      for (i = 0; i < nk; i++) o.kugeln.push({ c: punkt(0.6), r: r(0.1, 0.24) });
      var a = punkt(0.5), b = punkt(0.75);
      o.kapseln.push({ a: a, b: b, r1: r(0.05, 0.09), r2: r(0.03, 0.06) });
      o.weich = 0.02;
    },
    molekuel: function(z, r, punkt, o){
      // Verschieden grosse Kugeln an Staeben, als verzweigter Baum
      var atome = [{ c: [0, 0, 0], r: r(0.18, 0.28) }], n = 5 + Math.floor(z() * 4), dicke = r(0.035, 0.06);
      for (var i = 1; i < n; i++){
        var eltern = atome[Math.floor(z() * atome.length)], d = punkt(1), l = Math.hypot(d[0], d[1], d[2]) || 1, len = r(0.32, 0.52);
        var c = [eltern.c[0] + d[0]/l*len, eltern.c[1] + d[1]/l*len, eltern.c[2] + d[2]/l*len];
        atome.push({ c: c, r: r(0.08, 0.24) });
        o.kapseln.push({ a: eltern.c, b: c, r1: dicke, r2: dicke });
      }
      // um den Schwerpunkt zentrieren
      var m = [0, 1, 2].map(function(k){ return atome.reduce(function(s, a){ return s + a.c[k]; }, 0) / atome.length; });
      function mitte(p){ return [p[0]-m[0], p[1]-m[1], p[2]-m[2]]; }
      atome.forEach(function(a){ o.kugeln.push({ c: mitte(a.c), r: a.r }); });
      o.kapseln.forEach(function(k){ k.a = mitte(k.a); k.b = mitte(k.b); });
      o.weich = 0.025;
    },
    kloetze: function(z, r, punkt, o){
      // Quader und Wuerfel ineinander, Kugeln dazwischen
      var n = 3 + Math.floor(z() * 3);
      for (var i = 0; i < n; i++) o.kloetze.push({ c: punkt(0.45), h: [r(0.12, 0.36), r(0.1, 0.3), r(0.08, 0.26)], m: drehung(punkt(1), r(0, 3.14)) });
      var nk = 2 + Math.floor(z() * 3);
      for (i = 0; i < nk; i++){ var q = o.kloetze[Math.floor(z() * o.kloetze.length)], v = punkt(1), l = Math.hypot(v[0], v[1], v[2]) || 1, w = Math.max(q.h[0], q.h[1], q.h[2]);
        o.kugeln.push({ c: [q.c[0] + v[0]/l*w, q.c[1] + v[1]/l*w, q.c[2] + v[2]/l*w], r: r(0.1, 0.22) }); }
      o.weich = 0.015;
    },
    spritzer: function(z, r, punkt, o){
      // Weich verschmolzene Tropfen mit Auslaeufern, die in Troepfchen enden
      var n = 3 + Math.floor(z() * 3), kerne = [];
      for (var i = 0; i < n; i++){ var c = punkt(0.3); kerne.push(c); o.kugeln.push({ c: c, r: r(0.17, 0.32) }); }
      var na = 3 + Math.floor(z() * 4);
      for (i = 0; i < na && o.kugeln.length < MAX_KUGELN; i++){
        var a = kerne[Math.floor(z() * kerne.length)], d = punkt(1), l = Math.hypot(d[0], d[1], d[2]) || 1, len = r(0.35, 0.75);
        var b = [a[0] + d[0]/l*len, a[1] + d[1]/l*len, a[2] + d[2]/l*len];
        o.kapseln.push({ a: a, b: b, r1: r(0.08, 0.13), r2: r(0.02, 0.05) });
        o.kugeln.push({ c: b, r: r(0.04, 0.1) });
      }
      o.weich = 0.12;
    }
  };
  // --- Echte Gegenstaende: einmal aus Grundformen modelliert, dann je Aufgabe
  // leicht abgewandelt (Masse, Farben) und in eine zufaellige Lage gebracht.
  // Lokal: y nach oben, Masse etwa in [-1, 1]; verkleinert wird spaeter.
  // Nur Masse schwanken lassen (t.v), an denen kein anderes Teil ansetzt - sonst
  // klafft eine Luecke (der Pruefstand rechnet nach, dass alles zusammenhaengt).
  var Y_ACHSE = [[1,0,0],[0,1,0],[0,0,1]];
  var X_ACHSE = drehung([0,0,1], -Math.PI/2);   // lokales y -> x
  var Z_ACHSE = drehung([1,0,0], Math.PI/2);    // lokales y -> z
  var GEGENSTAENDE = {
    hammer: function(t){
      t.zyl([0,-0.2,0], Y_ACHSE, t.v(0.06), 0.6, HOLZ);
      t.box([0.02,0.45,0], [t.v(0.26), 0.09, 0.09], CHROM);
      t.zyl([0.3,0.45,0], X_ACHSE, 0.105, 0.05, CHROM);
      t.kap([-0.24,0.45,0], [-0.52,0.3,0], 0.075, 0.03, CHROM);
    },
    stuhl: function(t){
      var m = t.z() < 0.6 ? HOLZ : t.lack();
      t.box([0,0,0], [0.4,0.045,0.4], m);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(e){ t.zyl([e[0]*0.34,-0.38,e[1]*0.34], Y_ACHSE, 0.035, 0.34, m); });
      [-1,1].forEach(function(e){ t.zyl([e*0.34,0.38,-0.36], Y_ACHSE, 0.035, 0.36, m); });
      t.box([0,0.6,-0.36], [0.37,t.v(0.12),0.03], m);
    },
    tasse: function(t){
      var m = t.lack();
      t.zyl([0,0.02,0], Y_ACHSE, t.v(0.3), 0.34, m);
      t.ring([0.38,0.04,0], Z_ACHSE, 0.17, 0.045, m);
      t.zyl([0,-0.38,0], Y_ACHSE, 0.55, 0.03, t.z() < 0.5 ? STEIN : t.lack());
      if (t.z() < 0.6) t.box([-0.2,-0.33,0.36], [0.05,0.015,0.2], CHROM, drehung([0,1,0], 0.5));   // Loeffel
    },
    schluessel: function(t){
      var m = t.z() < 0.6 ? MESSING : CHROM;
      t.ring([0,0.55,0], Z_ACHSE, t.v(0.22), 0.085, m);
      t.zyl([0,-0.05,0], Y_ACHSE, 0.075, 0.45, m);
      t.box([0.12,-0.34,0], [0.09,0.05,0.05], m);
      t.box([0.1,-0.47,0], [0.07,0.035,0.05], m);
    },
    pilz: function(t){
      var hut = t.z() < 0.7 ? 3 : 5;
      t.zyl([0,-0.3,0], Y_ACHSE, 0.15, 0.35, STEIN);
      t.zyl([0.2,-0.67,0.06], Y_ACHSE, 0.46, 0.04, HOLZ);   // Boden, verbindet die beiden Pilze
      t.kug([0,0.08,0], t.v(0.34), hut); t.zyl([0,0.06,0], Y_ACHSE, 0.5, 0.06, hut);
      t.zyl([0.5,-0.45,0.15], Y_ACHSE, 0.08, 0.2, STEIN);
      t.kug([0.5,-0.24,0.15], 0.17, hut); t.zyl([0.5,-0.26,0.15], Y_ACHSE, 0.25, 0.035, hut);
    },
    lok: function(t){
      var a = t.lack(), b = t.lack();
      t.zyl([0.12,0.02,0], X_ACHSE, t.v(0.21), 0.42, a);
      t.box([-0.42,0.1,0], [0.16,0.3,0.24], b);
      t.zyl([0.36,0.34,0], Y_ACHSE, 0.07, 0.12, CHROM);
      t.box([0,-0.2,0], [0.56,0.05,0.2], GRAU);
      [-0.38,-0.04,0.3].forEach(function(x){ [-1,1].forEach(function(e){ t.zyl([x,-0.28,e*0.24], Z_ACHSE, 0.12, 0.03, CHROM); }); });
    },
    flugzeug: function(t){
      var a = t.lack(), b = t.lack();
      t.kap([-0.62,0,0], [0.6,0,0], 0.13, 0.09, a);
      t.box([0.1,0,0], [0.15,0.02,t.v(0.66)], b);
      t.box([-0.56,0,0], [0.07,0.015,0.26], b);
      t.box([-0.56,0.16,0], [0.07,0.15,0.015], b);
      t.kug([0.64,0,0], 0.06, CHROM);
      t.box([0.69,0,0], [0.015,0.26,0.035], CHROM, drehung([1,0,0], t.r(0, 1.5)));
    },
    kaktus: function(t){
      t.kap([0,-0.55,0], [0,0.5,0], 0.2, 0.18, 6);
      var h = t.r(-0.05, 0.15);
      t.kap([0,h,0], [0.36,h + 0.04,0], 0.11, 0.11, 6); t.kap([0.36,h + 0.04,0], [0.36,h + 0.38,0], 0.11, 0.1, 6);
      t.kap([0,-0.2,0], [-0.3,-0.17,0], 0.1, 0.1, 6); t.kap([-0.3,-0.17,0], [-0.3,0.08,0], 0.1, 0.09, 6);
      t.zyl([0,-0.72,0], Y_ACHSE, 0.3, 0.17, STEIN);
    },
    lampe: function(t){   // Schreibtischlampe: Fuss, zwei Arme, Schirm
      var m = t.z() < 0.5 ? CHROM : t.lack(), schirm = t.lack();
      t.zyl([0,-0.72,0], Y_ACHSE, 0.36, 0.05, m);
      t.kap([0,-0.68,0], [0.22,0.05,0], 0.045, 0.045, m);
      t.kug([0.22,0.05,0], 0.07, m);
      t.kap([0.22,0.05,0], [-0.28,t.v(0.5),0], 0.045, 0.045, m);
      t.kap([-0.28,0.5,0], [-0.5,0.22,0], 0.1, 0.26, schirm);
    },
    giesskanne: function(t){   // Koerper, Ausguss, Griff
      var m = t.lack();
      t.zyl([0,-0.15,0], Y_ACHSE, t.v(0.4), 0.42, m);
      t.kap([0.3,-0.3,0], [0.85,0.35,0], 0.09, 0.05, m);
      t.zyl([0.88,0.38,0], drehung([0,0,1], -0.7), 0.1, 0.04, m);
      t.ring([-0.42,0.02,0], Z_ACHSE, 0.24, 0.05, m);
    },
    schaufel: function(t){   // Stiel mit Griff, Blatt
      t.zyl([0,0.12,0], Y_ACHSE, t.v(0.055), 0.57, HOLZ);
      t.zyl([0,0.72,0], X_ACHSE, 0.05, 0.16, HOLZ);
      t.kap([0,-0.42,0], [0,-0.5,0], 0.08, 0.08, CHROM);
      t.box([0,-0.72,0.04], [0.26,0.22,0.025], CHROM, drehung([1,0,0], 0.25));
    },
    schraubenschluessel: function(t){
      var m = CHROM;
      t.box([0,0,0], [0.52,t.v(0.075),0.05], m);
      t.ring([0.62,0,0], Z_ACHSE, 0.15, 0.065, m);
      t.box([-0.62,0.12,0], [0.1,0.05,0.05], m); t.box([-0.62,-0.12,0], [0.1,0.05,0.05], m);
      t.box([-0.52,0,0], [0.05,0.17,0.05], m);
    }
  };
  BAUARTEN.gegenstand = function(z, r, punkt, o){
    var namen = Object.keys(GEGENSTAENDE), name = o.name || namen[Math.floor(z() * namen.length)];
    var t = { z: z, r: r, lack: function(){ return lack(z); }, v: function(x){ return x * r(0.88, 1.12); },
      zyl: function(c, m, rad, h, mat){ o.zylinder.push({ c: c, m: m, r: rad, h: h, mat: mat }); },
      box: function(c, h, mat, m){ o.kloetze.push({ c: c, h: h, m: m || Y_ACHSE, mat: mat }); },
      kug: function(c, rad, mat){ o.kugeln.push({ c: c, r: rad, mat: mat }); },
      kap: function(a, b, r1, r2, mat){ o.kapseln.push({ a: a, b: b, r1: r1, r2: r2, mat: mat }); },
      ring: function(c, m, R, rad, mat){ o.ringe.push({ c: c, m: m, R: R, r: rad, mat: mat }); } };
    GEGENSTAENDE[name](t);
    o.name = name; o.weich = 0.008;
  };
  // Bauklötze: Quader und Zylinder, Flaeche an Flaeche gestapelt (in Holz
  // natur oder bunt lackiert) - nicht mittig, damit nichts symmetrisch wird.
  BAUARTEN.bauwerk = function(z, r, punkt, o){
    var natur = z() < 0.5, teile = [{ c: [0,0,0], h: [r(0.26,0.4), r(0.09,0.16), r(0.18,0.3)], art: 'box' }];
    var n = 4 + Math.floor(z() * 5);
    for (var i = 0; i < n; i++){
      var e = teile[Math.floor(z() * teile.length)], k = Math.floor(z() * 3), sg = z() < 0.5 ? -1 : 1;
      if (k === 1) sg = z() < 0.75 ? 1 : -1;   // meist obendrauf
      var zylinder = z() < 0.3, h;
      if (zylinder){ var rad = r(0.07, 0.16), hh = r(0.08, 0.22); h = [rad, hh, rad]; if (k !== 1){ h = k === 0 ? [hh, rad, rad] : [rad, rad, hh]; } }
      else h = [r(0.07, 0.3), r(0.06, 0.18), r(0.07, 0.25)];
      var c = [0, 0, 0];
      for (var a = 0; a < 3; a++) c[a] = a === k ? e.c[a] + sg * (e.h[a] + h[a]) : e.c[a] + r(-0.6, 0.6) * Math.max(0, e.h[a] - h[a] * 0.5);
      teile.push({ c: c, h: h, art: zylinder ? 'zyl' : 'box', achse: k });
    }
    var m = [0,1,2].map(function(a){ return teile.reduce(function(s, t){ return s + t.c[a]; }, 0) / teile.length; });
    teile.forEach(function(t){
      var c = [t.c[0]-m[0], t.c[1]-m[1], t.c[2]-m[2]], mat = natur ? HOLZ : lack(z);
      if (t.art === 'zyl') o.zylinder.push({ c: c, m: t.achse === 0 ? X_ACHSE : t.achse === 2 ? Z_ACHSE : Y_ACHSE,
        r: t.achse === 0 ? t.h[1] : t.h[0], h: t.h[t.achse], mat: mat });
      else o.kloetze.push({ c: c, h: t.h, m: Y_ACHSE, mat: mat });
    });
    if (z() < 0.5){ var o2 = o.kloetze[o.kloetze.length - 1] || o.zylinder[0]; o.kugeln.push({ c: [o2.c[0], o2.c[1] + (o2.h.length ? o2.h[1] : o2.h) + 0.1, o2.c[2]], r: 0.1, mat: lack(z) }); }
    o.weich = 0.006;
  };
  // Metallkugeln: verschieden grosse Kugeln, die einander beruehren
  BAUARTEN.kugeln = function(z, r, punkt, o){
    var kugeln = [{ c: [0,0,0], r: r(0.24, 0.34) }], n = 6 + Math.floor(z() * 6);
    for (var i = 0; i < n; i++){
      var e = kugeln[Math.floor(z() * kugeln.length)], d = punkt(1), l = Math.hypot(d[0], d[1], d[2]) || 1, rad = r(0.07, 0.26);
      kugeln.push({ c: [0,1,2].map(function(a){ return e.c[a] + d[a] / l * (e.r + rad) * 0.97; }), r: rad });
    }
    var m = [0,1,2].map(function(a){ return kugeln.reduce(function(s, k){ return s + k.c[a]; }, 0) / kugeln.length; });
    var gold = z() < 0.35;
    kugeln.forEach(function(k, i){ o.kugeln.push({ c: [k.c[0]-m[0], k.c[1]-m[1], k.c[2]-m[2]], r: k.r, mat: gold && i % 3 === 0 ? MESSING : CHROM }); });
    if (z() < 0.5){ var a = o.kugeln[0].c, b = punkt(0.9); o.kapseln.push({ a: a, b: b, r1: 0.035, r2: 0.035, mat: z() < 0.5 ? HOLZ : CHROM }); }
    o.weich = 0.012;
  };
  // Buchstabenkloetze: gleich grosse Wuerfel, Seite an Seite (wie Kinderbauklötze)
  BAUARTEN.buchstaben = function(z, r, punkt, o){
    var n = 3 + Math.floor(z() * 4), zellen = [[0,0,0]], belegt = { '0,0,0': 1 }, schritte = 0;
    while (zellen.length < n && schritte++ < 200){
      var e = zellen[Math.floor(z() * zellen.length)].slice(), a = Math.floor(z() * 3);
      if (a === 1 && z() < 0.4) continue;   // lieber in die Breite als in die Hoehe
      e[a] += z() < 0.5 ? -1 : 1;
      if (e[1] < 0 || belegt[e.join()]) continue;
      belegt[e.join()] = 1; zellen.push(e);
    }
    var m = [0,1,2].map(function(a){ return zellen.reduce(function(s, c){ return s + c[a]; }, 0) / zellen.length; });
    var h = 0.2, start = Math.floor(z() * 10);
    zellen.forEach(function(c, i){
      o.kloetze.push({ c: [0,1,2].map(function(a){ return (c[a] - m[a]) * h * 2.02; }), h: [h, h, h], m: Y_ACHSE, mat: BUCHSTABE, b: (start + i * 3) % 10 });
    });
    o.weich = 0.004;
  };
  // --- Szenen mit mehreren Dingen ----------------------------------------------
  // In unseren Serien haben zwei von drei Wuerfeln mehrere getrennte Teile (gemessen
  // an 219 Bildern, Dezember 2026). Kleinteile lokal mit y als Laengsachse;
  // h und R beschreiben eine Kapsel, die das Teil ganz umhuellt - damit wird
  // geprueft, dass sich zwei Teile nie beruehren.
  var KLEIN = {
    pille:    { h: 0.12, R: 0.08,  b: { kapseln: 2 }, f: function(t){ t.kap([0,-0.12,0], [0,0,0], 0.08, 0.08, t.dunkel); t.kap([0,0,0], [0,0.12,0], 0.08, 0.08, t.hell); } },
    knochen:  { h: 0.17, R: 0.115, b: { kapseln: 1, kugeln: 4 }, f: function(t){ t.kap([0,-0.17,0], [0,0.17,0], 0.04, 0.04, 6);
      [-1,1].forEach(function(a){ [-1,1].forEach(function(e){ t.kug([e*0.05,a*0.18,0], 0.062, 6); }); }); } },
    birne:    { h: 0.1,  R: 0.14,  b: { kapseln: 1, kugeln: 1, zylinder: 1 }, f: function(t){ t.kug([0,0.09,0], 0.14, 6); t.kap([0,0.05,0], [0,-0.12,0], 0.115, 0.06, 6); t.zyl([0,-0.17,0], 0.055, 0.045, CHROM); } },
    schraube: { h: 0.13, R: 0.11,  b: { zylinder: 2 }, f: function(t){ t.zyl([0,-0.03,0], 0.04, 0.15, CHROM); t.zyl([0,0.15,0], 0.09, 0.03, CHROM); } },
    wuerfel:  { h: 0,    R: 0.18,  b: { kloetze: 1 }, f: function(t){ t.box([0,0,0], [0.09,0.09,0.09], t.dunkel); } },
    platte:   { h: 0.11, R: 0.11,  b: { kloetze: 1 }, f: function(t){ t.box([0,0,0], [0.075,0.15,0.025], t.hell); } },
    ring:     { h: 0,    R: 0.17,  b: { ringe: 1 }, f: function(t){ t.ring([0,0,0], 0.125, 0.04, t.dunkel); } },
    stab:     { h: 0.13, R: 0.07,  b: { zylinder: 1 }, f: function(t){ t.zyl([0,0,0], 0.06, 0.17, t.hell); } },
    spritze:  { h: 0.24, R: 0.075, b: { zylinder: 3, kapseln: 1 }, f: function(t){ t.zyl([0,0.02,0], 0.055, 0.13, 6); t.zyl([0,0.21,0], 0.02, 0.06, 4); t.zyl([0,0.275,0], 0.055, 0.012, 4); t.kap([0,-0.12,0], [0,-0.3,0], 0.014, 0.006, CHROM); } },
    kegel:    { h: 0.1,  R: 0.12,  b: { kapseln: 1 }, f: function(t){ t.kap([0,-0.1,0], [0,0.2,0], 0.12, 0.012, t.dunkel); } },
    kugel:    { h: 0,    R: 0.11,  b: { kugeln: 1 }, f: function(t){ t.kug([0,0,0], 0.11, t.dunkel); } }
  };
  var GRENZEN = { kapseln: MAX_KAPSELN, kugeln: MAX_KUGELN, kloetze: MAX_KLOETZE, ringe: MAX_RINGE, zylinder: MAX_ZYL };
  function mv(m, v){ return [0,1,2].map(function(i){ return m[i][0]*v[0] + m[i][1]*v[1] + m[i][2]*v[2]; }); }
  function transp(m){ return [[m[0][0], m[1][0], m[2][0]], [m[0][1], m[1][1], m[2][1]], [m[0][2], m[1][2], m[2][2]]]; }
  function mische(z, liste){ var l = liste.slice(); for (var i = l.length - 1; i > 0; i--){ var j = Math.floor(z() * (i + 1)), h = l[i]; l[i] = l[j]; l[j] = h; } return l; }
  // Kuerzester Abstand zweier Strecken p1-q1 und p2-q2
  function streckenAbstand(p1, q1, p2, q2){
    function dot(a, b){ return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }
    function sub(a, b){ return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
    function kl(x){ return Math.max(0, Math.min(1, x)); }
    var d1 = sub(q1, p1), d2 = sub(q2, p2), v = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, v), s, t;
    if (a < 1e-9 && e < 1e-9){ s = t = 0; }
    else if (a < 1e-9){ s = 0; t = kl(f / e); }
    else {
      var c = dot(d1, v);
      if (e < 1e-9){ t = 0; s = kl(-c / a); }
      else {
        var b = dot(d1, d2), n = a*e - b*b;
        s = n > 1e-9 ? kl((b*f - c*e) / n) : 0; t = (b*s + f) / e;
        if (t < 0){ t = 0; s = kl(-c / a); } else if (t > 1){ t = 1; s = kl((b - c) / a); }
      }
    }
    var x = [0,1,2].map(function(i){ return p1[i] + d1[i]*s - p2[i] - d2[i]*t; });
    return Math.sqrt(dot(x, x));
  }
  // Verstreut: mehrere Kleinteile frei im Wuerfel, auf die acht Ecken verteilt.
  // Wenige verschiedene Teile sind leicht zu verfolgen, viele gleiche schwer.
  BAUARTEN.verstreut = function(z, r, punkt, o, stufe){
    var RAND = 0.93, n = stufe.teile[0] + Math.floor(z() * (stufe.teile[1] - stufe.teile[0] + 1));
    for (var szene = 0; szene < 12; szene++){
      var s = { kapseln: [], kugeln: [], kloetze: [], ringe: [], zylinder: [] }, huellen = [];
      var arten = mische(z, Object.keys(KLEIN)).slice(0, stufe.sorten), ecken = mische(z, [0,1,2,3,4,5,6,7]), mass = 2.75 - 0.13 * n;
      for (var i = 0; i < n; i++){
        var art = KLEIN[arten[i % arten.length]], g = mass * r(0.85, 1.15), M, R, h, c, a, b, ok = false;
        if (Object.keys(art.b).some(function(k){ return s[k].length + art.b[k] > GRENZEN[k]; })) continue;
        for (var v = 0; v < 120 && !ok; v++){
          if (v % 30 === 29) g *= 0.88;   // kein Platz: etwas kleiner
          M = zufallsLage(z); R = art.R * g; h = art.h * g;
          var u = [M[0][1], M[1][1], M[2][1]];
          c = [0,1,2].map(function(k){
            var w = RAND - R - h * Math.abs(u[k]), seite = v >= 90 ? 0 : ((ecken[i % 8] >> k) & 1 ? 1 : -1);
            return seite ? seite * r(0.12, 1) * w : r(-1, 1) * w;
          });
          a = c.map(function(x, k){ return x - u[k] * h; }); b = c.map(function(x, k){ return x + u[k] * h; });
          ok = huellen.every(function(q){ return streckenAbstand(a, b, q.a, q.b) > R + q.R + 0.03; });
        }
        if (!ok) continue;
        huellen.push({ a: a, b: b, R: R });
        (function(c, M, g){
          function p(q){ var w = mv(M, q); return [c[0] + w[0]*g, c[1] + w[1]*g, c[2] + w[2]*g]; }
          art.f({ dunkel: 3 + Math.floor(z() * 2), hell: 5 + Math.floor(z() * 2),
            kap: function(a, b, r1, r2, mat){ s.kapseln.push({ a: p(a), b: p(b), r1: r1*g, r2: r2*g, mat: mat }); },
            kug: function(q, rad, mat){ s.kugeln.push({ c: p(q), r: rad*g, mat: mat }); },
            zyl: function(q, rad, hh, mat){ s.zylinder.push({ c: p(q), m: M, r: rad*g, h: hh*g, mat: mat }); },
            box: function(q, hh, mat){ s.kloetze.push({ c: p(q), h: hh.map(function(x){ return x*g; }), m: M, mat: mat }); },
            ring: function(q, gross, rad, mat){ s.ringe.push({ c: p(q), m: M, R: gross*g, r: rad*g, mat: mat }); } });
        })(c, M, g);
      }
      var aus = ausdehnung(s, EINS), breit = [0,1,2].every(function(k){ return aus.hi[k] - aus.lo[k] > 1.4; });
      if (huellen.length >= stufe.teile[0] && breit) break;   // sonst neue Szene
    }
    Object.keys(s).forEach(function(k){ o[k] = s[k]; });
    o.huellen = huellen; o.weich = 0.004; o.fest = true;   // die Teile sind schon zufaellig gedreht
  };
  // Gefaessbaum: ein Stamm teilt sich, die Aeste werden duenner (r^3 = r1^3 + r2^3)
  BAUARTEN.gefaessbaum = function(z, r, punkt, o){
    function norm(v){ var l = Math.hypot(v[0], v[1], v[2]) || 1; return v.map(function(x){ return x / l; }); }
    function kreuz(a, b){ return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
    function ast(p, d, rad, len, tiefe){
      if (o.kapseln.length >= MAX_KAPSELN - 1) return;
      var m = [0,1,2].map(function(i){ return p[i] + d[i]*len*0.55; }), d2 = norm([d[0] + r(-0.35,0.35), d[1] + r(-0.35,0.35), d[2] + r(-0.35,0.35)]);
      var e = [0,1,2].map(function(i){ return m[i] + d2[i]*len*0.5; }), re = rad * 0.86;
      o.kapseln.push({ a: p, b: m, r1: rad, r2: rad*0.93 }, { a: m, b: e, r1: rad*0.93, r2: re });
      if (!tiefe) return;
      var w = r(0.35, 0.65), q = norm(kreuz(d2, punkt(1)));
      [[1, w], [-1, 1 - w]].forEach(function(t){
        var weg = r(0.7, 1.1);
        ast(e, norm([0,1,2].map(function(i){ return d2[i] + t[0]*q[i]*weg; })), re * Math.pow(t[1], 1/3), len * r(0.7, 0.9), tiefe - 1);
      });
    }
    ast([0,-0.8,0], [0,1,0], 0.15, 0.62, 3);
    o.kugeln.push({ c: [0,-0.8,0], r: 0.2 });
    var mat = 3 + Math.floor(z() * 3);
    o.kapseln.concat(o.kugeln).forEach(function(k){ k.mat = mat; });
    o.weich = 0.03;
  };
  // Draehte: vier gebogene Draehte mit Knopf am einen Ende, die sich nicht beruehren
  BAUARTEN.draehte = function(z, r, punkt, o){
    var n = 4, stuecke = Math.floor(MAX_KAPSELN / n), alle = [];
    function P(a){ return [r(-a, a), r(-a, a), r(-a, a)]; }
    for (var i = 0; i < n; i++) for (var v = 0; v < 200; v++){
      var rad = r(0.035, 0.065), st = [P(0.86), P(0.7), P(0.7), P(0.86)], b = [], k, ok = true;
      for (k = 0; k <= stuecke; k++){ var t = k / stuecke, q = 1 - t;
        b.push([0,1,2].map(function(a){ return q*q*q*st[0][a] + 3.9*q*q*t*st[1][a] + 3.9*q*t*t*st[2][a] + t*t*t*st[3][a]; })); }
      if (b.some(function(p){ return p.some(function(x){ return Math.abs(x) > 0.9 - rad; }); }) || Math.hypot(st[0][0]-st[3][0], st[0][1]-st[3][1], st[0][2]-st[3][2]) < 0.9) continue;
      for (k = 0; k < stuecke && ok; k++) ok = alle.every(function(q){ return streckenAbstand(b[k], b[k+1], q.a, q.b) > rad + q.r + 0.03; });
      if (!ok) continue;
      for (k = 0; k < stuecke; k++){ alle.push({ a: b[k], b: b[k+1], r: rad }); o.kapseln.push({ a: b[k], b: b[k+1], r1: rad, r2: rad, mat: 3 + i % 4 }); }
      o.kugeln.push({ c: b[0], r: rad * 1.9, mat: 3 + i % 4 });
      break;
    }
    o.weich = 0.004; o.fest = true;
  };

  // --- Die drei Stufen -----------------------------------------------------------
  //   arten    welche Bauarten (mehrfach genannt = haeufiger)
  //   merkmal  frei geformte Objekte bekommen einen auffaelligen Klotz am Rand
  //   umkehr   so viele Antwortpaare wie «→ ↓» / «↓ →» stehen beide zur Wahl: Dann
  //            reicht es nicht, die zwei Bewegungen zu erkennen, auch die Reihenfolge zaehlt
  //   teile    Anzahl Kleinteile bei «verstreut», sorten: wie viele verschiedene
  //   lagen    aus so vielen Zufallslagen wird die uebersichtlichste genommen
  var STUFEN = {
    leicht: { arten: ['gegenstand', 'gegenstand', 'gegenstand', 'verstreut', 'verstreut', 'verstreut', 'bauwerk', 'buchstaben', 'gefaessbaum', 'kristall'], merkmal: true, umkehr: 0, teile: [4, 5], sorten: 5, lagen: 24 },
    mittel: { arten: ['gegenstand', 'gegenstand', 'gegenstand', 'verstreut', 'verstreut', 'verstreut', 'verstreut', 'verstreut', 'bauwerk', 'buchstaben', 'gefaessbaum', 'draehte', 'kugeln', 'schlauch', 'kristall', 'ringe', 'molekuel', 'kloetze', 'spritzer'], merkmal: false, umkehr: 1, teile: [5, 7], sorten: 4, lagen: 16 },
    schwer: { arten: ['gegenstand', 'verstreut', 'verstreut', 'verstreut', 'verstreut', 'verstreut', 'draehte', 'draehte', 'gefaessbaum', 'kugeln', 'ringe', 'molekuel', 'spritzer', 'kristall', 'schlauch'], merkmal: false, umkehr: 2, teile: [7, 9], sorten: 2, lagen: 8 }
  };
  function objekt(z, stufe, art, name){
    function r(a, b){ return a + (b - a) * z(); }
    function punkt(rad){ var p; do { p = [r(-1,1), r(-1,1), r(-1,1)]; } while (p[0]*p[0]+p[1]*p[1]+p[2]*p[2] > 1); return p.map(function(v){ return v * rad; }); }
    var o = { kapseln: [], kugeln: [], kloetze: [], ringe: [], zylinder: [], weich: 0.04 };
    art = art || stufe.arten[Math.floor(z() * stufe.arten.length)];
    o.name = name;
    BAUARTEN[art](z, r, punkt, o, stufe);
    o.art = art; if (art !== 'gegenstand') delete o.name;
    // Die frei geformten Bauarten bekommen ein Material: mal Grau wie im Heft,
    // mal Chrom, Messing, Lack oder Stein, mal gemischt (Kugeln anders als Staebe)
    var wahl = z(), haupt = wahl < 0.25 ? GRAU : wahl < 0.45 ? CHROM : wahl < 0.55 ? MESSING : wahl < 0.85 ? lack(z) : STEIN;
    var neben = z() < 0.4 ? (z() < 0.5 ? CHROM : lack(z)) : haupt;
    function setze(liste, mat){ liste.forEach(function(k){ if (k.mat === undefined) k.mat = mat; }); }
    setze(o.kapseln, haupt); setze(o.ringe, haupt); setze(o.zylinder, haupt); setze(o.kloetze, haupt); setze(o.kugeln, neben);
    // Alles andere ist schon auffaellig genug
    if (stufe.merkmal && ['kristall', 'kloetze', 'schlauch', 'ringe', 'molekuel', 'spritzer'].indexOf(art) >= 0){
      // Ein grosser Klotz am Rand: verraet die Lage auf einen Blick
      var d = punkt(1), l = Math.hypot(d[0], d[1], d[2]) || 1;
      o.kloetze.push({ c: d.map(function(v){ return v / l * 0.6; }), h: [r(0.2, 0.28), r(0.12, 0.18), r(0.07, 0.11)], m: drehung(punkt(1), r(0, 3.14)), mat: lack(z) });
    }
    o.kapseln = o.kapseln.slice(0, MAX_KAPSELN); o.kugeln = o.kugeln.slice(0, MAX_KUGELN);
    o.kloetze = o.kloetze.slice(0, MAX_KLOETZE); o.ringe = o.ringe.slice(0, MAX_RINGE); o.zylinder = o.zylinder.slice(0, MAX_ZYL);
    // Vorlaeufig in die Kugel mit Radius 0.92 (passt in jeder Lage). Den Wuerfel
    // ganz ausfuellen: einpassen(), sobald die Ausgangslage feststeht.
    function weit(p, rad){ return Math.hypot(p[0], p[1], p[2]) + rad; }
    var max = 0.3;
    o.kapseln.forEach(function(k){ max = Math.max(max, weit(k.a, k.r1), weit(k.b, k.r2)); });
    o.kugeln.forEach(function(k){ max = Math.max(max, weit(k.c, k.r)); });
    o.kloetze.forEach(function(k){ max = Math.max(max, weit(k.c, Math.hypot(k.h[0], k.h[1], k.h[2]) + 0.02)); });
    o.ringe.forEach(function(k){ max = Math.max(max, weit(k.c, k.R + k.r)); });
    o.zylinder.forEach(function(k){ max = Math.max(max, weit(k.c, Math.hypot(k.r, k.h) + 0.01)); });
    var f = Math.min(3, 0.92 / max);
    function sk(p){ return p.map(function(v){ return v * f; }); }
    o.kapseln.forEach(function(k){ k.a = sk(k.a); k.b = sk(k.b); k.r1 *= f; k.r2 *= f; });
    o.kugeln.forEach(function(k){ k.c = sk(k.c); k.r *= f; });
    o.kloetze.forEach(function(k){ k.c = sk(k.c); k.h = sk(k.h); });
    o.ringe.forEach(function(k){ k.c = sk(k.c); k.R *= f; k.r *= f; });
    o.zylinder.forEach(function(k){ k.c = sk(k.c); k.r *= f; k.h *= f; });
    return o;
  }
  // Dieselbe Abstandsfunktion wie im Shader, hier in JavaScript - fuer die
  // Pruefung, ob zwei Lagen eines Objekts gleich aussehen wuerden.
  function sdfJs(o, p){
    function smin(a, b, k){ var h = Math.max(0, Math.min(1, 0.5 + 0.5*(b-a)/k)); return b*(1-h) + a*h - k*h*(1-h); }
    function mv(m, v){ return [m[0][0]*v[0]+m[0][1]*v[1]+m[0][2]*v[2], m[1][0]*v[0]+m[1][1]*v[1]+m[1][2]*v[2], m[2][0]*v[0]+m[2][1]*v[1]+m[2][2]*v[2]]; }
    function mtv(m, v){ return [m[0][0]*v[0]+m[1][0]*v[1]+m[2][0]*v[2], m[0][1]*v[0]+m[1][1]*v[1]+m[2][1]*v[2], m[0][2]*v[0]+m[1][2]*v[1]+m[2][2]*v[2]]; }
    var d = 10, k = o.weich;
    o.kapseln.forEach(function(c){
      var pa = [p[0]-c.a[0], p[1]-c.a[1], p[2]-c.a[2]], ba = [c.b[0]-c.a[0], c.b[1]-c.a[1], c.b[2]-c.a[2]];
      var h = Math.max(0, Math.min(1, (pa[0]*ba[0]+pa[1]*ba[1]+pa[2]*ba[2]) / (ba[0]*ba[0]+ba[1]*ba[1]+ba[2]*ba[2] || 1)));
      d = smin(d, Math.hypot(pa[0]-ba[0]*h, pa[1]-ba[1]*h, pa[2]-ba[2]*h) - (c.r1 + (c.r2 - c.r1) * h), k); });
    o.kugeln.forEach(function(c){ d = smin(d, Math.hypot(p[0]-c.c[0], p[1]-c.c[1], p[2]-c.c[2]) - c.r, k); });
    o.kloetze.forEach(function(c){
      var q = mtv(c.m, [p[0]-c.c[0], p[1]-c.c[1], p[2]-c.c[2]]).map(function(v, i){ return Math.abs(v) - c.h[i]; });
      d = smin(d, Math.hypot(Math.max(q[0],0), Math.max(q[1],0), Math.max(q[2],0)) + Math.min(Math.max(q[0], q[1], q[2]), 0) - 0.02, k); });
    o.ringe.forEach(function(c){
      var q = mtv(c.m, [p[0]-c.c[0], p[1]-c.c[1], p[2]-c.c[2]]);
      d = smin(d, Math.hypot(Math.hypot(q[0], q[2]) - c.R, q[1]) - c.r, k); });
    (o.zylinder || []).forEach(function(c){
      var q = mtv(c.m, [p[0]-c.c[0], p[1]-c.c[1], p[2]-c.c[2]]), dx = Math.hypot(q[0], q[2]) - c.r, dy = Math.abs(q[1]) - c.h;
      d = smin(d, Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - 0.01, k); });
    return d;
  }
  // Wie verschieden sieht das Objekt aus, wenn es zusaetzlich um Q (im
  // Objekt) gedreht ist? Mittlere Abweichung der Abstandsfunktion an Punkten
  // nahe der Oberflaeche. Klein = praktisch gleich (symmetrisch).
  function unterschied(o, Q, proben){
    var s = 0, n = 0;
    proben.forEach(function(p){
      var a = sdfJs(o, p); if (Math.abs(a) > 0.12) return;
      var q = [Q[0][0]*p[0]+Q[0][1]*p[1]+Q[0][2]*p[2], Q[1][0]*p[0]+Q[1][1]*p[1]+Q[1][2]*p[2], Q[2][0]*p[0]+Q[2][1]*p[1]+Q[2][2]*p[2]];
      s += Math.abs(a - sdfJs(o, q)); n++;
    });
    return n ? s / n : 0;
  }
  // Zufaellige Ausgangslage (beliebige Drehung, nicht nur Vielfache von 90 Grad)
  function zufallsLage(z){
    var a = z() * 6.2832, b = Math.acos(2 * z() - 1), c = z() * 6.2832;
    function rz(t){ return [[Math.cos(t),-Math.sin(t),0],[Math.sin(t),Math.cos(t),0],[0,0,1]]; }
    function ry(t){ return [[Math.cos(t),0,Math.sin(t)],[0,1,0],[-Math.sin(t),0,Math.cos(t)]]; }
    return mal(rz(a), mal(ry(b), rz(c)));
  }
  // Exakte Ausdehnung je Achse in der Lage L, je Grundform gerechnet
  function ausdehnung(o, L){
    var lo = [9,9,9], hi = [-9,-9,-9];
    function dazu(c, e){ var q = mv(L, c); for (var i = 0; i < 3; i++){ lo[i] = Math.min(lo[i], q[i] - e[i]); hi[i] = Math.max(hi[i], q[i] + e[i]); } }
    function quer(m, i){ return Math.sqrt(Math.max(0, 1 - m[i][1] * m[i][1])); }   // Achse = lokales y
    (o.kapseln || []).forEach(function(k){ dazu(k.a, [k.r1,k.r1,k.r1]); dazu(k.b, [k.r2,k.r2,k.r2]); });
    (o.kugeln || []).forEach(function(k){ dazu(k.c, [k.r,k.r,k.r]); });
    (o.kloetze || []).forEach(function(k){ var M = mal(L, k.m); dazu(k.c, [0,1,2].map(function(i){ return Math.abs(M[i][0])*k.h[0] + Math.abs(M[i][1])*k.h[1] + Math.abs(M[i][2])*k.h[2] + 0.02; })); });
    (o.ringe || []).forEach(function(k){ var M = mal(L, k.m); dazu(k.c, [0,1,2].map(function(i){ return k.R*quer(M, i) + k.r; })); });
    (o.zylinder || []).forEach(function(k){ var M = mal(L, k.m); dazu(k.c, [0,1,2].map(function(i){ return k.h*Math.abs(M[i][1]) + k.r*quer(M, i) + 0.01; })); });
    return { lo: lo, hi: hi };
  }
  // Den Wuerfel ausfuellen: Mitte auf 0, groesste halbe Ausdehnung 0.92. Die
  // Bewegungen um 90 Grad vertauschen nur die Achsen - was in der Ausgangslage
  // passt, passt also nach jeder Antwort. (Vorher steckte das Objekt in einer
  // Kugel mit Radius 0.92 und fuellte nur 28 % der Wuerfelfront, unsere Serien 61 %.)
  var FUELLUNG = 0.92;
  function einpassen(o, L){
    var a = ausdehnung(o, L), m = mv(transp(L), [0,1,2].map(function(i){ return (a.lo[i] + a.hi[i]) / 2; }));
    var f = 2 * FUELLUNG / Math.max(a.hi[0]-a.lo[0], a.hi[1]-a.lo[1], a.hi[2]-a.lo[2]);
    function s(p){ return p.map(function(v, i){ return (v - m[i]) * f; }); }
    o.kapseln.forEach(function(k){ k.a = s(k.a); k.b = s(k.b); k.r1 *= f; k.r2 *= f; });
    o.kugeln.forEach(function(k){ k.c = s(k.c); k.r *= f; });
    o.kloetze.forEach(function(k){ k.c = s(k.c); k.h = k.h.map(function(v){ return v * f; }); });
    o.ringe.forEach(function(k){ k.c = s(k.c); k.R *= f; k.r *= f; });
    o.zylinder.forEach(function(k){ k.c = s(k.c); k.r *= f; k.h *= f; });
    o.weich *= f;
  }
  // Uebersichtliche Ausgangslage: Aus mehreren Zufallslagen die, in der man in
  // BEIDEN gezeigten Bildern am meisten vom Objekt sieht (Silhouette auf einem
  // Feld 12 x 12). Sonst liegt eine Schaufel auch einmal genau auf der Kante.
  function wolke(o){
    var P = [], n = 18;
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) for (var k = 0; k < n; k++){
      var p = [(i+0.5)/n*2-1, (j+0.5)/n*2-1, (k+0.5)/n*2-1]; if (sdfJs(o, p) < 0.035) P.push(p); }
    return P;
  }
  function silhouetten(P, L){
    var Q = P.map(function(p){ return mv(L, p); }), lo = [9,9,9], hi = [-9,-9,-9], N = 12;
    Q.forEach(function(q){ for (var i = 0; i < 3; i++){ lo[i] = Math.min(lo[i], q[i]); hi[i] = Math.max(hi[i], q[i]); } });
    var g = Math.max(hi[0]-lo[0], hi[1]-lo[1], hi[2]-lo[2]) + 0.11;
    return [0,1,2].map(function(ax){
      var u = (ax+1)%3, v = (ax+2)%3, belegt = {}, n = 0;
      Q.forEach(function(q){ var k = Math.floor(((q[u]-(lo[u]+hi[u])/2)/g + 0.5)*N)*N + Math.floor(((q[v]-(lo[v]+hi[v])/2)/g + 0.5)*N); if (!belegt[k]){ belegt[k] = 1; n++; } });
      return n / (N * N);
    });
  }
  function guteLage(z, o, bewegung, anzahl){
    if (o.fest) return EINS;
    // Welche Achse der Ausgangslage zeigt nach der Bewegung nach vorne?
    var P = wolke(o), beste = EINS, wert = -1, ax = [0,1,2].filter(function(i){ return Math.abs(bewegung[2][i]) > 0.5; })[0];
    for (var i = 0; i < anzahl; i++){ var L = zufallsLage(z), s = silhouetten(P, L), w = Math.min(s[2], s[ax]); if (w > wert){ wert = w; beste = L; } }
    return beste;
  }

  // --- Eine Aufgabe ------------------------------------------------------------
  // ZUERST FUENF ANTWORTEN, DANN AUSLOSEN, WELCHE STIMMT. Frueher kam zuerst die
  // richtige, die falschen wurden ihr nachgebaut (gleiche erste oder zweite
  // Bewegung) - wer nur die Antwort mit den meisten Gemeinsamkeiten ankreuzte,
  // traf ohne Bilder 60 % (Stufe schwer), in unseren Serien 24 %, bei blindem Raten 20 %.
  // Alle fuenf fuehren zu verschiedenen Lagen, keine hebt sich auf (→ ←):
  // hoechstens eine Doppelbewegung (→ → ergibt dasselbe wie ← ←), der Rest gemischt.
  var DOPPELT = PAARE.filter(function(p){ return p[0] === p[1]; });
  var GEMISCHT = PAARE.filter(function(p){ return (p[0] === '→' || p[0] === '←') !== (p[1] === '→' || p[1] === '←'); });
  function antwortenWuerfeln(z, umkehr){
    var liste = [], namen = {};
    function dazu(p){ var n = p[0] + p[1]; if (!namen[n] && liste.length < 5){ namen[n] = 1; liste.push(p); } }
    if (z() < 0.7) dazu(DOPPELT[Math.floor(z() * 4)]);
    var g = mische(z, GEMISCHT);
    for (var i = 0, paare = 0; i < g.length && paare < umkehr; i++) if (!namen[g[i][0] + g[i][1]]){ dazu(g[i]); dazu([g[i][1], g[i][0]]); paare++; }
    g.forEach(dazu);
    return mische(z, liste);
  }
  // Sieht das Objekt nach der Bewegung X genug anders aus als nach «ziel»?
  // Im Objekt gerechnet: Q = L^T * ziel^T * X * L (ein Ring sieht gedreht gleich aus)
  var GLEICH_SCHWELLE = 0.05;
  function andersAls(o, lage, ziel, X, proben){ return unterschied(o, mal(transp(lage), mal(transp(ziel), mal(X, lage))), proben); }
  // Jede Aufgabe hat ihren eigenen Zufall aus Startwert und Nummer: Rundet ein
  // anderer Browser einmal anders, bleiben alle uebrigen Aufgaben gleich - und die
  // Loesungen immer, denn sie werden vor dem Objekt gezogen.
  // Bauart und Gegenstand kommen aus einem gemischten Stapel je Set, damit sich
  // nichts haeuft (rein gewuerfelt standen drei Tassen in einem Set).
  function ausStapel(start, nr, karten){
    var z = zufall((Math.imul(start, 1597334677) ^ Math.imul(Math.floor(nr / karten.length) + 1, 3812015801) ^ karten.length) >>> 0);
    for (var i = 0; i < 8; i++) z();
    return mische(z, karten)[nr % karten.length];
  }
  function aufgabe(start, nr, stufe){
    var z = zufall((Math.imul(start, 2654435761) ^ Math.imul(nr + 1, 2246822519)) >>> 0), i, o, lage;
    for (i = 0; i < 8; i++) z();
    var optionen = antwortenWuerfeln(z, stufe.umkehr), richtig = Math.floor(z() * 5), ziel = folge(optionen[richtig]), proben = [];
    for (i = 0; i < 500; i++){ var p; do { p = [z()*2-1, z()*2-1, z()*2-1]; } while (p[0]*p[0]+p[1]*p[1]+p[2]*p[2] > 1.5); proben.push(p); }
    // Passt ein Objekt nicht (zu symmetrisch), kommt ein neues - die Antworten bleiben
    for (var versuch = 0; versuch < 60; versuch++){
      o = versuch < 20 ? objekt(z, stufe, ausStapel(start, nr, stufe.arten), ausStapel(start, nr, Object.keys(GEGENSTAENDE))) : objekt(z, stufe); lage = guteLage(z, o, ziel, stufe.lagen); einpassen(o, lage);
      if (andersAls(o, lage, ziel, EINS, proben) > GLEICH_SCHWELLE
        && optionen.every(function(p, k){ return k === richtig || andersAls(o, lage, ziel, folge(p), proben) > GLEICH_SCHWELLE; })) break;
    }
    return { optionen: optionen, loesung: BST[richtig], objekt: o, lage: lage, versuche: versuch + 1 };
  }

  // --- Zeichnen: Raymarching im WebGL-Shader, ohne Bibliothek -----------------
  // Das Objekt ist eine Abstandsfunktion (siehe oben, gleich wie sdfJs). Der
  // Glaswuerfel ([-1,1]^3) bleibt fest, gedreht wird nur der Inhalt: der Shader
  // bekommt die Matrix Welt -> Objekt. Grautoene wie im Heft.
  var VS = 'attribute vec2 p; varying vec2 uv; void main(){ uv = p; gl_Position = vec4(p, 0.0, 1.0); }';
  // Material: im w-Feld mitgegeben (Kapseln/Kugeln: mat*2 + Radius, alles
  // andere: mat + 10*Buchstabe). Die Szene liefert Abstand, Material und
  // welcher Klotz am naechsten ist (fuer die Buchstaben).
  function glyphGlsl(){ return 'vec2 glyphe(float i){' + GLYPHEN.map(function(g, i){ var a = 0, b = 0; g.forEach(function(zeile, r){ for (var c = 0; c < 5; c++) if (zeile[c] === '1'){ var k = r * 5 + c; if (k < 20) a += Math.pow(2, k); else b += Math.pow(2, k - 20); } }); return ' if (i < ' + (i + 0.5) + ') return vec2(' + a + '.0, ' + b + '.0);'; }).join('') + ' return vec2(0.0); }'; }
  var FS = [
    'precision highp float; varying vec2 uv;',
    'uniform vec4 kA[' + MAX_KAPSELN + ']; uniform vec4 kB[' + MAX_KAPSELN + ']; uniform int nK;',
    'uniform vec4 ku[' + MAX_KUGELN + ']; uniform int nKu;',
    'uniform vec4 qc[' + MAX_KLOETZE + ']; uniform vec3 qh[' + MAX_KLOETZE + ']; uniform mat3 qm[' + MAX_KLOETZE + ']; uniform int nQ;',
    'uniform vec4 rc[' + MAX_RINGE + ']; uniform vec2 rr[' + MAX_RINGE + ']; uniform mat3 rm[' + MAX_RINGE + ']; uniform int nR;',
    'uniform vec4 zc[' + MAX_ZYL + ']; uniform vec2 zr[' + MAX_ZYL + ']; uniform mat3 zm[' + MAX_ZYL + ']; uniform int nZ;',
    'uniform mat3 lage; uniform float weich; uniform vec3 klo; uniform vec3 khi;',
    'float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5*(b-a)/k, 0.0, 1.0); return mix(b, a, h) - k*h*(1.0-h); }',
    'float kapsel(vec3 p, vec3 a, vec3 b, float r1, float r2){ vec3 pa = p-a, ba = b-a; float h = clamp(dot(pa,ba)/dot(ba,ba), 0.0, 1.0); return length(pa - ba*h) - mix(r1, r2, h); }',
    'float klotz(vec3 p, vec3 h){ vec3 q = abs(p) - h; return length(max(q,0.0)) + min(max(q.x,max(q.y,q.z)),0.0) - 0.02; }',
    'float zyl(vec3 q, vec2 rh){ vec2 d = vec2(length(q.xz) - rh.x, abs(q.y) - rh.y); return min(max(d.x,d.y),0.0) + length(max(d,0.0)) - 0.01; }',
    'vec3 szene(vec3 w){ vec3 p = lage * w; float d = 10.0, best = 10.0, mat = 0.0, id = -1.0, e, m;',
    '  for (int i = 0; i < ' + MAX_KAPSELN + '; i++){ if (i >= nK) break; m = floor(kB[i].w*0.5); e = kapsel(p, kA[i].xyz, kB[i].xyz, kA[i].w, kB[i].w - 2.0*m); d = smin(d, e, weich); if (e < best){ best = e; mat = m; id = -1.0; } }',
    '  for (int i = 0; i < ' + MAX_KUGELN + '; i++){ if (i >= nKu) break; m = floor(ku[i].w*0.5); e = length(p - ku[i].xyz) - (ku[i].w - 2.0*m); d = smin(d, e, weich); if (e < best){ best = e; mat = m; id = -1.0; } }',
    '  for (int i = 0; i < ' + MAX_KLOETZE + '; i++){ if (i >= nQ) break; e = klotz(qm[i] * (p - qc[i].xyz), qh[i]); d = smin(d, e, weich); if (e < best){ best = e; mat = qc[i].w; id = float(i); } }',
    '  for (int i = 0; i < ' + MAX_RINGE + '; i++){ if (i >= nR) break; vec3 q = rm[i] * (p - rc[i].xyz); e = length(vec2(length(q.xz) - rr[i].x, q.y)) - rr[i].y; d = smin(d, e, weich); if (e < best){ best = e; mat = rc[i].w; id = -1.0; } }',
    '  for (int i = 0; i < ' + MAX_ZYL + '; i++){ if (i >= nZ) break; e = zyl(zm[i] * (p - zc[i].xyz), zr[i]); d = smin(d, e, weich); if (e < best){ best = e; mat = zc[i].w; id = -1.0; } }',
    '  return vec3(d, mat, id); }',
    'float sdf(vec3 w){ return szene(w).x; }',
    // Normale aus vier statt sechs Abstaenden (Tetraeder)
    'vec3 normale(vec3 p){ vec3 n = vec3(0.0); for (int i = 0; i < 4; i++){ vec3 e = i == 0 ? vec3(1.0,-1.0,-1.0) : i == 1 ? vec3(-1.0,-1.0,1.0) : i == 2 ? vec3(-1.0,1.0,-1.0) : vec3(1.0); n += e*sdf(p + e*0.0012); } return normalize(n); }',
    // Weicher Schatten: wie knapp geht der Strahl zum Licht am Objekt vorbei?
    'float schatten(vec3 p, vec3 l){ float s = 1.0, t = 0.03; for (int i = 0; i < 22; i++){ float h = sdf(p + l*t); s = min(s, 9.0*h/t); t += clamp(h, 0.025, 0.2); if (s < 0.02 || t > 2.4) break; } s = clamp(s, 0.0, 1.0); return s*s*(3.0-2.0*s); }',
    // Glas wie in unseren Serien (dort gemessen): Rueckwand fast weiss, Decke und
    // linke Seite dunkel, Boden und rechte Seite etwas heller, vorne klar
    'float flaeche(vec3 q){ vec3 a = abs(q); return a.z > max(a.x, a.y) ? (q.z > 0.0 ? 1.0 : 0.91) : a.y > a.x ? (q.y > 0.0 ? 0.62 : 0.72) : (q.x > 0.0 ? 0.72 : 0.64); }',
    'vec2 box(vec3 ro, vec3 rd){ vec3 m = 1.0/rd; vec3 n = m*ro; vec3 k = abs(m); vec3 t1 = -n - k; vec3 t2 = -n + k; return vec2(max(max(t1.x,t1.y),t1.z), min(min(t2.x,t2.y),t2.z)); }',
    'float kante(vec3 p){ vec3 a = abs(p); return min(min(length(vec2(a.x,a.y)-1.0), length(vec2(a.y,a.z)-1.0)), length(vec2(a.x,a.z)-1.0)); }',
    'float hash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }',
    'float rauschen(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);',
    '  return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),',
    '             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z); }',
    // Studio-Umgebung fuer Spiegelungen: helle Decke, zwei Lichtstreifen, dunkler Boden
    'vec3 umgebung(vec3 r){ float y = r.y; vec3 c = mix(vec3(0.18), vec3(0.55), smoothstep(-0.4, 0.2, y));',
    '  c = mix(c, vec3(0.95), smoothstep(0.35, 0.8, y));',
    '  c += vec3(0.9) * smoothstep(0.93, 0.99, abs(dot(normalize(r.xz + 0.0001), vec2(0.8, 0.6)))) * smoothstep(-0.1, 0.25, y) * (1.0 - smoothstep(0.5, 0.7, y));',
    '  return clamp(c, 0.0, 1.0); }',
    'vec3 lackfarbe(float m){ return vec3(m < 3.5 ? 0.26 : m < 4.5 ? 0.44 : m < 5.5 ? 0.62 : 0.86); }',
    glyphGlsl(),
    'float bit(vec2 g, float k){ float v = k < 20.0 ? g.x : g.y; float j = k < 20.0 ? k : k - 20.0; return mod(floor(v / exp2(j) + 0.001), 2.0); }',
    'vec3 holz(vec3 po){ float s = po.x*2.5 + 1.6*rauschen(po*vec3(3.0, 3.0, 0.6)); float w = fract(s*6.0 + 0.4*rauschen(po*12.0));',
    '  return mix(vec3(0.80), vec3(0.56), smoothstep(0.55, 0.95, w)) * (0.92 + 0.08*rauschen(po*40.0)); }',
    'void main(){',
    // Blick wie in den Serien und der Anleitung im Testheft: von links oben (je
    // 10 Grad), aus grosser Entfernung - man sieht die linke Seite und die Decke
    '  vec3 ro = vec3(-2.39, 2.40, 13.37); vec3 ziel = vec3(0.0);',
    '  vec3 f = normalize(ziel - ro), r = normalize(cross(f, vec3(0,1,0))), u = cross(r, f);',
    '  vec3 rd = normalize(f*10.6 + r*uv.x + u*uv.y);',
    '  vec3 col = vec3(1.0);',
    '  vec2 tb = box(ro, rd);',
    '  if (tb.x < tb.y && tb.y > 0.0){',
    '    vec3 hinten = ro + rd*tb.y; vec3 vorne = ro + rd*tb.x;',
    '    float glas = flaeche(vorne); vec3 innen = vec3(flaeche(hinten));',
    '    vec3 L = normalize(vec3(-0.45, 0.85, 0.5));',
    // Nur im Kasten um das Objekt suchen (schneller)
    '    vec3 mi = 0.5*(klo+khi), hb = 0.5*(khi-klo), im = 1.0/rd, nn = im*(ro-mi), kk = abs(im)*hb, a1 = -nn-kk, a2 = -nn+kk;',
    '    float ein = max(max(a1.x,a1.y),a1.z), raus = min(min(a2.x,a2.y),a2.z), t = max(tb.x, ein), hit = -1.0;',
    '    if (ein > raus) t = tb.y + 1.0; else tb.y = min(tb.y, raus);',
    '    for (int i = 0; i < 160; i++){ vec3 p = ro + rd*t; float d = sdf(p); if (d < 0.0008){ hit = t; break; } t += d*0.8; if (t > tb.y) break; }',
    '    if (hit > 0.0){',
    '      vec3 p = ro + rd*hit, n = normale(p), sz = szene(p); float m = sz.y;',
    '      float dif = max(dot(n, L), 0.0); if (dif > 0.0) dif *= mix(0.35, 1.0, schatten(p + n*0.01, L));',
    '      float ao = 0.0; for (int k = 1; k <= 4; k++){ float h = 0.03*float(k); ao += (h - sdf(p + n*h)); } ao = clamp(1.0 - 4.0*ao, 0.3, 1.0);',
    '      vec3 rf = reflect(rd, n); float spec = pow(max(dot(rf, L), 0.0), 40.0);',
    '      float fres = pow(1.0 - max(dot(-rd, n), 0.0), 3.0);',
    '      float env = smoothstep(-0.3, 0.9, rf.y);',
    '      vec3 po = lage * p;',
    '      float buch = floor(m / 10.0 + 0.01); m = m - 10.0*buch;',
    '      if (m < 0.5){',   // Grau wie im Heft
    '        innen = vec3(clamp(0.05 + 0.35*dif*ao + (0.15 + 0.6*env)*(0.55+0.45*fres)*ao + 0.8*spec, 0.0, 1.0));',
    '      } else if (m < 1.5 || (m > 7.5 && m < 8.5)){',   // Chrom, Messing
    '        vec3 tint = vec3(m < 1.5 ? 0.95 : 0.70);',
    '        vec3 sp = umgebung(rf) * mix(tint, vec3(1.0), fres*0.6);',
    '        innen = (0.06 + 0.88*sp) * mix(0.55, 1.0, ao) + vec3(1.2*pow(max(dot(rf, L), 0.0), 90.0));',
    '      } else if (m > 6.5 && m < 7.5){',   // Stein
    '        float g = 0.55 + 0.25*rauschen(po*9.0) + 0.12*rauschen(po*31.0) - 0.15*smoothstep(0.7, 0.9, rauschen(po*17.0));',
    '        vec3 b = vec3(0.76) * g;',
    '        innen = b * (0.30 + 0.70*dif) * ao + 0.06*env;',
    '      } else {',   // Holz, Lack, Buchstabenklotz
    '        vec3 b; float glanz;',
    '        if (m > 8.5){',
    '          int id = int(sz.z + 0.5); vec3 q = po; vec3 hh = vec3(1.0); mat3 mm = mat3(1.0);',
    '          for (int i = 0; i < ' + MAX_KLOETZE + '; i++){ if (i == id){ q = qm[i] * (po - qc[i].xyz); hh = qh[i]; } }',
    '          vec3 a = abs(q) / hh; vec2 fl; float seite;',
    '          if (a.x > a.y && a.x > a.z){ fl = vec2(-sign(q.x)*q.z, q.y) / hh.x; seite = q.x > 0.0 ? 0.0 : 1.0; }',
    '          else if (a.y > a.z){ fl = vec2(q.x, -sign(q.y)*q.z) / hh.y; seite = q.y > 0.0 ? 2.0 : 3.0; }',
    '          else { fl = vec2(sign(q.z)*q.x, q.y) / hh.z; seite = q.z > 0.0 ? 4.0 : 5.0; }',
    '          b = mix(holz(q * 0.5 + sz.z), vec3(0.88), 0.55);',
    '          float g = mod(buch + seite*7.0, 10.0), farbe = 3.0 + mod(buch + seite, 4.0);',
    '          vec2 zelle = floor((fl + vec2(0.6, 0.78)) / vec2(0.24, 0.2229));',
    '          float an = 0.0; if (zelle.x >= 0.0 && zelle.x < 5.0 && zelle.y >= 0.0 && zelle.y < 7.0) an = bit(glyphe(g), (6.0 - zelle.y)*5.0 + zelle.x);',
    '          float rand = step(0.84, max(abs(fl.x), abs(fl.y))) * step(max(abs(fl.x), abs(fl.y)), 0.93);',
    '          b = mix(b, vec3(farbe < 4.5 ? 0.12 : 0.30), max(an, rand)); glanz = 0.25;',
    '        } else if (m < 2.5){ b = holz(po); glanz = 0.2; }',
    '        else { b = lackfarbe(m); glanz = 1.0; }',
    '        innen = b * (0.38 + 0.62*dif) * ao + glanz*(0.6*spec + 0.25*fres*umgebung(rf)) + 0.05*env;',
    '      }',
    // Nur Grau wie im Heft - und nie so hell wie die Rueckwand (0.91): Eine helle
    // Metallflaeche waere sonst vom Glas nicht zu unterscheiden
    '      float grau = clamp(dot(innen, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);',
    '      innen = vec3(0.04 + 0.90*min(grau, 0.68) + 0.36*max(grau - 0.68, 0.0));',
    '    }',
    // Schatten und Spiegelung auf dem Boden: Loesungshilfe wie im Testheft
    '    if (hit < 0.0 && hinten.y < -0.999){ innen *= mix(0.80, 1.0, schatten(hinten, L));',
    '      vec3 rs = reflect(rd, vec3(0.0, 1.0, 0.0)); float ts = 0.02, hs = -1.0; for (int i = 0; i < 40; i++){ float d = sdf(hinten + rs*ts); if (d < 0.004){ hs = ts; break; } ts += d; if (ts > 2.2) break; }',
    '      if (hs > 0.0) innen *= mix(0.80, 1.0, smoothstep(0.0, 1.4, hs)); }',
    '    col = innen*glas;',
    '    col = mix(col, vec3(0.88), 0.85*smoothstep(0.022, 0.006, kante(vorne)));',
    '    col = mix(col, vec3(0.86), hit > 0.0 ? 0.0 : 0.5*smoothstep(0.02, 0.006, kante(hinten)));',
    '  }',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');
  // Das Bild ist 440 Punkte gross. Glatte Kanten gibt es, indem es doppelt so gross
  // gezeichnet und verkleinert wird («antialias» glaettet beim bildfuellenden
  // Viereck nichts). Das kostet Rechenzeit: Der Zeichner misst einmal klein und
  // waehlt danach 880, 640 oder 440 - auf einem schwachen Handy also ohne Glaettung.
  var BILD = 440, fein = 0;
  function zeichner(){
    var c = document.createElement('canvas'); c.width = c.height = BILD;
    var gl = c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false });
    if (!gl) return null;
    var klein = document.createElement('canvas'); klein.width = klein.height = BILD;
    var stift = klein.getContext('2d'); stift.imageSmoothingQuality = 'high';
    c.addEventListener('webglcontextlost', function(){ zeichne = null; });
    function sh(t, s){ var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var orte = {};
    function U(n){ return orte[n] || (orte[n] = gl.getUniformLocation(pr, n)); }
    function spalten(m){ return [m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]]; }
    function malen(o, welt){
      var ka = o.kapseln || [], ku = o.kugeln || [], kq = o.kloetze || [], kr = o.ringe || [], kz = o.zylinder || [];
      function mat(k){ return (k.mat || 0) + 10 * (k.b || 0); }
      gl.uniformMatrix3fv(U('lage'), false, spalten(transp(welt)));
      gl.uniform1f(U('weich'), o.weich || 0.04);
      var aus = ausdehnung(o, welt), luft = 0.03 + (o.weich || 0.04) / 4;
      gl.uniform3fv(U('klo'), aus.lo.map(function(v){ return v - luft; })); gl.uniform3fv(U('khi'), aus.hi.map(function(v){ return v + luft; }));
      gl.uniform1i(U('nK'), ka.length);
      ka.forEach(function(k, i){ gl.uniform4fv(U('kA[' + i + ']'), k.a.concat([k.r1])); gl.uniform4fv(U('kB[' + i + ']'), k.b.concat([2 * (k.mat || 0) + k.r2])); });
      gl.uniform1i(U('nKu'), ku.length);
      ku.forEach(function(k, i){ gl.uniform4fv(U('ku[' + i + ']'), k.c.concat([2 * (k.mat || 0) + k.r])); });
      gl.uniform1i(U('nQ'), kq.length);
      kq.forEach(function(k, i){ gl.uniform4fv(U('qc[' + i + ']'), k.c.concat([mat(k)])); gl.uniform3fv(U('qh[' + i + ']'), k.h);
        gl.uniformMatrix3fv(U('qm[' + i + ']'), false, spalten(transp(k.m))); });
      gl.uniform1i(U('nR'), kr.length);
      kr.forEach(function(k, i){ gl.uniform4fv(U('rc[' + i + ']'), k.c.concat([mat(k)])); gl.uniform2fv(U('rr[' + i + ']'), [k.R, k.r]);
        gl.uniformMatrix3fv(U('rm[' + i + ']'), false, spalten(transp(k.m))); });
      gl.uniform1i(U('nZ'), kz.length);
      kz.forEach(function(k, i){ gl.uniform4fv(U('zc[' + i + ']'), k.c.concat([mat(k)])); gl.uniform2fv(U('zr[' + i + ']'), [k.r, k.h]);
        gl.uniformMatrix3fv(U('zm[' + i + ']'), false, spalten(transp(k.m))); });
      gl.viewport(0, 0, c.width, c.height); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      stift.drawImage(c, 0, 0, BILD, BILD);
      stift.getImageData(0, 0, 1, 1);   // wartet, bis wirklich gezeichnet ist
      if (gl.isContextLost()) throw new Error('WebGL-Kontext verloren');
    }
    return function(o, welt){
      if (!fein){
        malen(o, welt);   // das erste Mal uebersetzt der Treiber noch den Shader
        var t0 = performance.now(); malen(o, welt); var ms = performance.now() - t0;
        fein = ms < 130 ? 2 * BILD : ms < 300 ? 640 : BILD;
      }
      if (c.width !== fein) c.width = c.height = fein;
      malen(o, welt);
      return klein.toDataURL('image/jpeg', 0.9);
    };
  }
  // Ein Bild; geht der Grafikkontext verloren (Handy im Hintergrund, Treiber
  // ueberlastet), neuer Zeichner und zweiter Versuch ohne Glaettung.
  function bild(o, welt){
    for (var versuch = 0; versuch < 3; versuch++){
      try { zeichne = zeichne || zeichner(); if (!zeichne) return null; return zeichne(o, welt); }
      catch (e){ zeichne = null; fein = BILD; }
    }
    return null;
  }

  // --- Ein Set erzeugen (Bilder in Haeppchen, damit die Seite nicht haengt) ----
  var set = [], code = 0, STUFENNAMEN = ['leicht', 'mittel', 'schwer'];
  function erzeugen(anzahl, start, melden, fertig){
    var name = el('rg-stufe').value, stufe = STUFEN[name] || STUFEN.mittel, liste = [];
    function schluss(ok){
      if (ok){ set = liste; code = start * 10 + STUFENNAMEN.indexOf(name) + 1; debug.set = set; debug.code = code; }
      else { el('rg-fehler').textContent = T.keinWebgl; el('rg-fehler').hidden = false; }
      fertig(ok);
    }
    (function naechste(){
      melden(liste.length, anzahl);
      if (liste.length >= anzahl) return schluss(true);
      var a;
      try {
        a = aufgabe(start, liste.length, stufe);
        a.vorher = bild(a.objekt, a.lage);
        a.nachher = a.vorher && bild(a.objekt, mal(folge(a.optionen[BST.indexOf(a.loesung)]), a.lage));
      } catch (e){ a = null; }
      if (!a || !a.nachher) return schluss(false);
      liste.push(a);
      setTimeout(naechste, 0);
    })();
  }
  function pfeile(p){ return p[0] + ' ' + p[1]; }

  // Fuer scripts/raum-generator-pruefen.mjs: Rechnung und Zeichner von aussen
  // pruefbar (Richtung der Pfeile an einer Testkugel, genau eine Loesung).
  var debug = window.NCWikiRaumDebug = { set: [], code: 0, folge: folge, gleich: gleich, mal: mal, BST: BST, BEWEGUNG: BEWEGUNG, STUFEN: STUFEN, BAUARTEN: BAUARTEN, objekt: objekt, sdfJs: sdfJs, unterschied: unterschied, transp: transp,
    aufgabe: function(start, nr, stufe){ return aufgabe(start, nr, STUFEN[stufe]); }, ausdehnung: ausdehnung, streckenAbstand: streckenAbstand, andersAls: andersAls, GEGENSTAENDE: GEGENSTAENDE, einpassen: einpassen,
    zeichne: bild };

  // --- Am Bildschirm ------------------------------------------------------------
  function zeige(id){ ['rg-start', 'rg-phase', 'rg-ergebnis'].forEach(function(x){ el(x).hidden = x !== id; }); }
  function aufgabenHtml(mitLoesung, antworten){
    return set.map(function(a, n){
      var gew = antworten ? antworten[n] : '';
      return '<div class="rg-aufgabe' + (mitLoesung ? (gew === a.loesung ? ' rg-ok' : ' rg-nein') : '') + '" data-nr="' + n + '">'
        + '<p class="rg-nr">' + (n + 1) + ')</p>'
        + '<img class="rg-bild" src="' + a.vorher + '" alt="' + T.aufgabe.replace('{n}', n + 1) + ', ' + T.vorher + '" width="220" height="220">'
        + '<fieldset class="rg-optionen"><legend class="visually-hidden">' + T.aufgabe.replace('{n}', n + 1) + '</legend>'
        + a.optionen.map(function(p, i){
            var b = BST[i], klasse = mitLoesung && b === a.loesung ? ' class="rg-loesung"' : '';
            return '<label' + klasse + '><input type="radio" name="rg-a' + n + '" value="' + b + '"' + (gew === b ? ' checked' : '')
              + (mitLoesung ? ' disabled' : '') + '> (' + b + ') ' + pfeile(p) + '</label>';
          }).join('')
        + (mitLoesung ? '<p class="rg-urteil">' + (gew === a.loesung ? T.richtig : gew ? T.falsch.replace('{x}', a.loesung) : T.keineAntwort.replace('{x}', a.loesung)) + '</p>' : '')
        + '</fieldset>'
        + '<img class="rg-bild" src="' + a.nachher + '" alt="' + T.aufgabe.replace('{n}', n + 1) + ', ' + T.nachher + '" width="220" height="220">'
        + '</div>';
    }).join('');
  }
  function codeText(){ return T.code.replace('{code}', code); }
  var laufend = null;
  function minutenFeld(id, vorgabe){
    var f = el(id), roh = String(f.value).trim(), n = Math.round(+roh);
    if (roh === '' || !isFinite(n)) n = vorgabe;
    n = Math.max(+f.min || 0, n); if (f.max) n = Math.min(+f.max, n);
    f.value = n; return n;
  }
  function uhr(sekunden, fertig){
    clearInterval(laufend);
    var ende = Date.now() + sekunden * 1000, anzeige = el('rg-uhr');
    function zeig(){ var r = Math.max(0, Math.ceil((ende - Date.now()) / 1000)), m = Math.floor(r / 60), s = r % 60;
      anzeige.textContent = m + ':' + (s < 10 ? '0' : '') + s; if (r <= 0){ clearInterval(laufend); fertig(); } }
    zeig(); laufend = setInterval(zeig, 250);
  }
  function antworten(){ return set.map(function(a, n){ var x = wurzel.querySelector('input[name="rg-a' + n + '"]:checked'); return x ? x.value : ''; }); }
  function auswerten(){
    clearInterval(laufend);
    var gew = antworten(), r = 0;
    gew.forEach(function(g, n){ if (g === set[n].loesung) r++; });
    el('rg-punkte').textContent = T.punkte.replace('{n}', r).replace('{von}', set.length);
    el('rg-loesungen').innerHTML = aufgabenHtml(true, gew);
    zeige('rg-ergebnis');
    el('rg-ergebnis-titel').focus({ preventScroll: true });
  }
  // Waehrend gezeichnet wird, sind beide Knoepfe gesperrt: Zwei Laeufe zugleich
  // mischten Bilder und Loesungen verschiedener Sets.
  function startknopf(knopf, nachher){
    var beide = [el('rg-los'), el('rg-drucken')], text = knopf.textContent;
    if (knopf.disabled) return;
    beide.forEach(function(k){ k.disabled = true; });
    knopf.setAttribute('aria-busy', 'true'); el('rg-fehler').hidden = true;
    var anzahl = minutenFeld('rg-anzahl', 18);
    // Der Code auf dem Blatt = Startwert * 10 + Stufe (1-3): Wer ihn eingibt,
    // bekommt dieselben Aufgaben wieder.
    var roh = String(el('rg-code-ein').value || '').replace(/\D/g, ''), alt = STUFENNAMEN[+roh.slice(-1) - 1], start;
    if (roh.length >= 2 && alt){ start = +roh.slice(0, -1) >>> 0; el('rg-stufe').value = alt; }
    else start = (window.NCWikiRaumStart || 1 + Math.floor(Math.random() * 99999)) >>> 0;
    function melden(n, von){ knopf.textContent = T.erzeugt.replace('{n}', n).replace('{von}', von); }
    melden(0, anzahl);
    setTimeout(function(){
      erzeugen(anzahl, start, melden, function(ok){
        beide.forEach(function(k){ k.disabled = false; });
        knopf.textContent = text; knopf.removeAttribute('aria-busy');
        if (ok) nachher();
      });
    }, 30);
  }
  el('rg-los').addEventListener('click', function(){
    startknopf(this, function(){
      el('rg-aufgaben').innerHTML = aufgabenHtml(false);
      el('rg-code-anzeige').textContent = codeText();
      zeige('rg-phase');
      el('rg-phase-titel').focus({ preventScroll: true });
      var min = minutenFeld('rg-zeit', 10);
      if (min > 0) uhr(min * 60, auswerten); else el('rg-uhr').textContent = '';
    });
  });
  el('rg-fertig').addEventListener('click', auswerten);
  el('rg-nochmal').addEventListener('click', function(){ clearInterval(laufend); zeige('rg-start'); el('rg-los').focus({ preventScroll: true }); });

  // --- Drucken: Testheft wie die Serien (drei Aufgaben je Seite) ---------------
  function drucken(){
    var min = minutenFeld('rg-zeit', 10), seiten = [], nr = 0;
    var kopf = H.kopf(T.titel, H.zeit('bearbeitung', min)) + H.kasten([T.kasten1, T.kasten2]);
    var zettel = '<p class="kg-druck-code">' + codeText() + '</p>';
    for (var i = 0; i < set.length; i += 3){
      var teil = set.slice(i, i + 3).map(function(a, k){
        var n = i + k;
        return '<div class="rg-druck-aufgabe"><p class="rg-nr">' + (n + 1) + ')</p><img src="' + a.vorher + '" alt="">'
          + '<div class="rg-druck-optionen">' + a.optionen.map(function(p, j){ return '(' + BST[j] + ') : ' + pfeile(p); }).join('<br>') + '</div>'
          + '<img src="' + a.nachher + '" alt=""></div>';
      }).join('');
      seiten.push({ teil: 'A', nr: ++nr, inhalt: (i === 0 ? kopf : '') + teil + (i === 0 ? zettel : ''), marke: i + 3 >= set.length ? 'stopp' : 'weiter' });
    }
    seiten = seiten.map(H.seite);
    // Antwortbogen und Schluessel im grossen, offiziellen Format: Spalte 3
    // «Objekte im Raum» (37-54). Mehr als 18 Aufgaben passen nicht in eine
    // Spalte - dann der kleine Bogen wie bisher.
    var gruppe = [{ titel: T.titel, spalte: 2, anzahl: set.length, loesungen: set.map(function(a){ return a.loesung; }) }];
    var gross = H.grosserBogen(gruppe, false);
    if (gross) seiten.push(gross);
    else seiten.push(H.seite({ nr: ++nr, inhalt: H.antwortbogen(T.titel, gruppe) }));
    seiten.push(H.seite({ nr: ++nr, inhalt: H.loesungsblatt(T.titel, gruppe, !!gross) + zettel }));
    if (gross) seiten.push(H.grosserBogen(gruppe, true));
    H.drucken(seiten);
  }
  el('rg-drucken').addEventListener('click', function(){ startknopf(this, drucken); });
  el('rg-drucken-dieses').addEventListener('click', drucken);
})();
