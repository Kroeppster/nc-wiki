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
    keinWebgl: {{ i18n "rg_kein_webgl" | jsonify | safeJS }}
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
  var MAX_KAPSELN = 28, MAX_KUGELN = 10, MAX_KLOETZE = 6, MAX_RINGE = 4;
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
  // Welche Bauarten je Stufe; «leicht» bekommt dazu ein auffaelliges Merkmal
  var STUFEN = {
    leicht: { arten: ['schlauch', 'kloetze', 'kristall'], merkmal: true, nahe: 0, aufheben: 1 },
    mittel: { arten: ['schlauch', 'kristall', 'ringe', 'molekuel', 'kloetze', 'spritzer'], merkmal: false, nahe: 2, aufheben: 1 },
    schwer: { arten: ['ringe', 'molekuel', 'spritzer', 'kristall', 'schlauch'], merkmal: false, nahe: 4, aufheben: 0 }
  };
  function objekt(z, stufe){
    function r(a, b){ return a + (b - a) * z(); }
    function punkt(rad){ var p; do { p = [r(-1,1), r(-1,1), r(-1,1)]; } while (p[0]*p[0]+p[1]*p[1]+p[2]*p[2] > 1); return p.map(function(v){ return v * rad; }); }
    var o = { kapseln: [], kugeln: [], kloetze: [], ringe: [], weich: 0.04 };
    var art = stufe.arten[Math.floor(z() * stufe.arten.length)];
    BAUARTEN[art](z, r, punkt, o);
    o.art = art;
    if (stufe.merkmal){
      // Ein grosser Klotz am Rand: verraet die Lage auf einen Blick
      var d = punkt(1), l = Math.hypot(d[0], d[1], d[2]) || 1;
      o.kloetze.push({ c: d.map(function(v){ return v / l * 0.6; }), h: [r(0.2, 0.28), r(0.12, 0.18), r(0.07, 0.11)], m: drehung(punkt(1), r(0, 3.14)) });
    }
    o.kapseln = o.kapseln.slice(0, MAX_KAPSELN); o.kugeln = o.kugeln.slice(0, MAX_KUGELN);
    o.kloetze = o.kloetze.slice(0, MAX_KLOETZE); o.ringe = o.ringe.slice(0, MAX_RINGE);
    // Groesste Ausdehnung vom Mittelpunkt -> in die Kugel mit Radius 0.92
    function weit(p, rad){ return Math.hypot(p[0], p[1], p[2]) + rad; }
    var max = 0.3;
    o.kapseln.forEach(function(k){ max = Math.max(max, weit(k.a, k.r1), weit(k.b, k.r2)); });
    o.kugeln.forEach(function(k){ max = Math.max(max, weit(k.c, k.r)); });
    o.kloetze.forEach(function(k){ max = Math.max(max, weit(k.c, Math.hypot(k.h[0], k.h[1], k.h[2]) + 0.02)); });
    o.ringe.forEach(function(k){ max = Math.max(max, weit(k.c, k.R + k.r)); });
    var f = Math.min(1.15, 0.92 / max);
    function sk(p){ return p.map(function(v){ return v * f; }); }
    o.kapseln.forEach(function(k){ k.a = sk(k.a); k.b = sk(k.b); k.r1 *= f; k.r2 *= f; });
    o.kugeln.forEach(function(k){ k.c = sk(k.c); k.r *= f; });
    o.kloetze.forEach(function(k){ k.c = sk(k.c); k.h = sk(k.h); });
    o.ringe.forEach(function(k){ k.c = sk(k.c); k.R *= f; k.r *= f; });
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
  function transp(m){ return [[m[0][0], m[1][0], m[2][0]], [m[0][1], m[1][1], m[2][1]], [m[0][2], m[1][2], m[2][2]]]; }

  // --- Eine Aufgabe: richtige Folge und vier falsche ---------------------------
  // Richtig ist eine Folge, die nicht wieder zur Ausgangslage fuehrt (→ ← z. B.).
  // Falsch ist jede Folge, die zu einer ANDEREN Lage fuehrt - und, nachgerechnet
  // am Objekt selbst, auch ANDERS AUSSIEHT (ein Ring sieht gedreht gleich aus).
  // So gibt es immer genau eine richtige Antwort. Je nach Stufe liegen die
  // falschen nahe bei der richtigen (gleiche Pfeile umgekehrt, gleiche erste
  // oder zweite Bewegung) und heben sich hoechstens einmal (oder nie) auf.
  var GLEICH_SCHWELLE = 0.035;
  function aufgabe(z, stufe){
    function wahl(liste){ return liste[Math.floor(z() * liste.length)]; }
    var proben = [];
    for (var i = 0; i < 500; i++){ var p; do { p = [z()*2-1, z()*2-1, z()*2-1]; } while (p[0]*p[0]+p[1]*p[1]+p[2]*p[2] > 1); proben.push(p); }
    for (var versuch = 0; versuch < 12; versuch++){
      var o = objekt(z, stufe), lage = zufallsLage(z), richtig;
      do { richtig = wahl(PAARE); } while (gleich(folge(richtig), EINS));
      var ziel = folge(richtig), name = function(p){ return p[0] + p[1]; };
      // Sieht das Objekt in Lage X genug anders aus als in der richtigen?
      // Im Objekt gerechnet: Q = L^T * ziel^T * X * L
      var sichtbar = function(X){ return unterschied(o, mal(transp(lage), mal(transp(ziel), mal(X, lage))), proben) > GLEICH_SCHWELLE; };
      if (!sichtbar(EINS)) continue;   // nachher saehe aus wie vorher
      var falsch = PAARE.filter(function(p){ return !gleich(folge(p), ziel) && sichtbar(folge(p)); });
      var nahe = falsch.filter(function(p){ return p[0] === richtig[1] && p[1] === richtig[0] || p[0] === richtig[0] || p[1] === richtig[1]; });
      var gewaehlt = [], namen = {}, aufheben = 0;
      var dazu = function(p){
        var null_ = gleich(folge(p), EINS);
        if (namen[name(p)] || gewaehlt.length >= 4 || (null_ && aufheben >= stufe.aufheben)) return;
        namen[name(p)] = 1; gewaehlt.push(p); if (null_) aufheben++;
      };
      for (i = 0; i < stufe.nahe && nahe.length; i++) dazu(nahe.splice(Math.floor(z() * nahe.length), 1)[0]);
      var rest = falsch.slice();
      while (gewaehlt.length < 4 && rest.length) dazu(rest.splice(Math.floor(z() * rest.length), 1)[0]);
      if (gewaehlt.length < 4) continue;
      var pos = Math.floor(z() * 5), optionen = gewaehlt.slice();
      optionen.splice(pos, 0, richtig);
      return { optionen: optionen, loesung: BST[pos], objekt: o, lage: lage };
    }
    return aufgabe(z, STUFEN.mittel);
  }

  // --- Zeichnen: Raymarching im WebGL-Shader, ohne Bibliothek -----------------
  // Das Objekt ist eine Abstandsfunktion (siehe oben, gleich wie sdfJs). Der
  // Glaswuerfel ([-1,1]^3) bleibt fest, gedreht wird nur der Inhalt: der Shader
  // bekommt die Matrix Welt -> Objekt. Grautoene wie im Heft.
  var VS = 'attribute vec2 p; varying vec2 uv; void main(){ uv = p; gl_Position = vec4(p, 0.0, 1.0); }';
  var FS = [
    'precision highp float; varying vec2 uv;',
    'uniform vec4 kA[' + MAX_KAPSELN + ']; uniform vec4 kB[' + MAX_KAPSELN + ']; uniform int nK;',
    'uniform vec4 ku[' + MAX_KUGELN + ']; uniform int nKu;',
    'uniform vec3 qc[' + MAX_KLOETZE + ']; uniform vec3 qh[' + MAX_KLOETZE + ']; uniform mat3 qm[' + MAX_KLOETZE + ']; uniform int nQ;',
    'uniform vec3 rc[' + MAX_RINGE + ']; uniform vec2 rr[' + MAX_RINGE + ']; uniform mat3 rm[' + MAX_RINGE + ']; uniform int nR;',
    'uniform mat3 lage; uniform float weich;',
    'float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5*(b-a)/k, 0.0, 1.0); return mix(b, a, h) - k*h*(1.0-h); }',
    'float kapsel(vec3 p, vec3 a, vec3 b, float r1, float r2){ vec3 pa = p-a, ba = b-a; float h = clamp(dot(pa,ba)/dot(ba,ba), 0.0, 1.0); return length(pa - ba*h) - mix(r1, r2, h); }',
    'float klotz(vec3 p, vec3 h){ vec3 q = abs(p) - h; return length(max(q,0.0)) + min(max(q.x,max(q.y,q.z)),0.0) - 0.02; }',
    'float sdf(vec3 w){ vec3 p = lage * w; float d = 10.0;',
    '  for (int i = 0; i < ' + MAX_KAPSELN + '; i++){ if (i >= nK) break; d = smin(d, kapsel(p, kA[i].xyz, kB[i].xyz, kA[i].w, kB[i].w), weich); }',
    '  for (int i = 0; i < ' + MAX_KUGELN + '; i++){ if (i >= nKu) break; d = smin(d, length(p - ku[i].xyz) - ku[i].w, weich); }',
    '  for (int i = 0; i < ' + MAX_KLOETZE + '; i++){ if (i >= nQ) break; d = smin(d, klotz(qm[i] * (p - qc[i]), qh[i]), weich); }',
    '  for (int i = 0; i < ' + MAX_RINGE + '; i++){ if (i >= nR) break; vec3 q = rm[i] * (p - rc[i]); d = smin(d, length(vec2(length(q.xz) - rr[i].x, q.y)) - rr[i].y, weich); }',
    '  return d; }',
    'vec3 normale(vec3 p){ vec2 e = vec2(0.0015, 0.0); return normalize(vec3(sdf(p+e.xyy)-sdf(p-e.xyy), sdf(p+e.yxy)-sdf(p-e.yxy), sdf(p+e.yyx)-sdf(p-e.yyx))); }',
    'vec2 box(vec3 ro, vec3 rd){ vec3 m = 1.0/rd; vec3 n = m*ro; vec3 k = abs(m); vec3 t1 = -n - k; vec3 t2 = -n + k; return vec2(max(max(t1.x,t1.y),t1.z), min(min(t2.x,t2.y),t2.z)); }',
    'float kante(vec3 p){ vec3 a = abs(p); return min(min(length(vec2(a.x,a.y)-1.0), length(vec2(a.y,a.z)-1.0)), length(vec2(a.x,a.z)-1.0)); }',
    'void main(){',
    '  vec3 ro = vec3(1.7, 1.45, 5.9); vec3 ziel = vec3(0.0, -0.05, 0.0);',
    '  vec3 f = normalize(ziel - ro), r = normalize(cross(f, vec3(0,1,0))), u = cross(r, f);',
    '  vec3 rd = normalize(f*3.55 + r*uv.x + u*uv.y);',
    '  vec3 col = vec3(0.97 - 0.03*(1.0-uv.y));',
    '  vec2 tb = box(ro, rd);',
    '  if (tb.x < tb.y && tb.y > 0.0){',
    '    vec3 hinten = ro + rd*tb.y; vec3 vorne = ro + rd*tb.x;',
    '    vec3 innen = vec3(0.86 - 0.10*step(0.999, -hinten.y) - 0.04*step(0.999, -hinten.z));',
    '    float t = max(tb.x, 0.0); float hit = -1.0;',
    '    for (int i = 0; i < 160; i++){ vec3 p = ro + rd*t; float d = sdf(p); if (d < 0.0008){ hit = t; break; } t += d*0.8; if (t > tb.y) break; }',
    '    if (hit > 0.0){',
    '      vec3 p = ro + rd*hit, n = normale(p);',
    '      vec3 L = normalize(vec3(-0.5, 0.8, 0.6));',
    '      float dif = max(dot(n, L), 0.0);',
    '      float ao = 0.0; for (int k = 1; k <= 4; k++){ float h = 0.03*float(k); ao += (h - sdf(p + n*h)); } ao = clamp(1.0 - 4.0*ao, 0.3, 1.0);',
    '      vec3 rf = reflect(rd, n); float spec = pow(max(dot(rf, L), 0.0), 40.0);',
    '      float fres = pow(1.0 - max(dot(-rd, n), 0.0), 3.0);',
    '      float env = smoothstep(-0.3, 0.9, rf.y);',
    '      float g = 0.05 + 0.35*dif*ao + (0.15 + 0.6*env)*(0.55+0.45*fres)*ao + 0.8*spec;',
    '      innen = vec3(clamp(g, 0.0, 1.0));',
    '    }',
    '    col = mix(innen, vec3(0.78), 0.18);',
    '    col = mix(col, vec3(0.45), smoothstep(0.022, 0.0, kante(vorne)));',
    '    col = mix(col, vec3(0.62), smoothstep(0.018, 0.0, kante(hinten))*0.7);',
    '  }',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');
  var zeichne = null;
  function zeichner(gr){
    var c = document.createElement('canvas'); c.width = c.height = gr;
    var gl = c.getContext('webgl', { preserveDrawingBuffer: true, antialias: true });
    if (!gl) return null;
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
    return function(o, welt){
      var ka = o.kapseln || [], ku = o.kugeln || [], kq = o.kloetze || [], kr = o.ringe || [];
      gl.uniformMatrix3fv(U('lage'), false, spalten(transp(welt)));
      gl.uniform1f(U('weich'), o.weich || 0.04);
      gl.uniform1i(U('nK'), ka.length);
      ka.forEach(function(k, i){ gl.uniform4fv(U('kA[' + i + ']'), k.a.concat([k.r1])); gl.uniform4fv(U('kB[' + i + ']'), k.b.concat([k.r2])); });
      gl.uniform1i(U('nKu'), ku.length);
      ku.forEach(function(k, i){ gl.uniform4fv(U('ku[' + i + ']'), k.c.concat([k.r])); });
      gl.uniform1i(U('nQ'), kq.length);
      kq.forEach(function(k, i){ gl.uniform3fv(U('qc[' + i + ']'), k.c); gl.uniform3fv(U('qh[' + i + ']'), k.h);
        gl.uniformMatrix3fv(U('qm[' + i + ']'), false, spalten(transp(k.m))); });
      gl.uniform1i(U('nR'), kr.length);
      kr.forEach(function(k, i){ gl.uniform3fv(U('rc[' + i + ']'), k.c); gl.uniform2fv(U('rr[' + i + ']'), [k.R, k.r]);
        gl.uniformMatrix3fv(U('rm[' + i + ']'), false, spalten(transp(k.m))); });
      gl.viewport(0, 0, gr, gr); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return c.toDataURL('image/jpeg', 0.9);
    };
  }

  // --- Ein Set erzeugen (Bilder in Haeppchen, damit die Seite nicht haengt) ----
  var set = [];
  function erzeugen(anzahl, start, fertig){
    try { zeichne = zeichne || zeichner(440); } catch (e) { zeichne = null; }
    if (!zeichne){ el('rg-fehler').textContent = T.keinWebgl; el('rg-fehler').hidden = false; fertig(false); return; }
    var z = zufall(start), liste = [], i = 0;
    var stufe = STUFEN[el('rg-stufe').value] || STUFEN.mittel;
    for (var k = 0; k < anzahl; k++) liste.push(aufgabe(z, stufe));
    (function naechste(){
      if (i >= liste.length){ set = liste; debug.set = set; fertig(true); return; }
      var a = liste[i];
      a.vorher = zeichne(a.objekt, a.lage);
      a.nachher = zeichne(a.objekt, mal(folge(a.optionen[BST.indexOf(a.loesung)]), a.lage));
      i++;
      el('rg-los').textContent = T.erzeugt.replace('{n}', i).replace('{von}', liste.length);
      setTimeout(naechste, 0);
    })();
  }
  function pfeile(p){ return p[0] + ' ' + p[1]; }

  // Fuer scripts/raum-generator-pruefen.mjs: Rechnung und Zeichner von aussen
  // pruefbar (Richtung der Pfeile an einer Testkugel, genau eine Loesung).
  var debug = window.NCWikiRaumDebug = { set: [], folge: folge, gleich: gleich, mal: mal, BST: BST, BEWEGUNG: BEWEGUNG, STUFEN: STUFEN, objekt: objekt, unterschied: unterschied, transp: transp,
    zeichne: function(o, welt){ zeichne = zeichne || zeichner(440); return zeichne(o, welt); } };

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
  function startknopf(knopf, nachher){
    if (knopf.disabled) return;
    var text = knopf.textContent;
    knopf.disabled = true; knopf.setAttribute('aria-busy', 'true'); el('rg-fehler').hidden = true;
    var anzahl = minutenFeld('rg-anzahl', 18);
    var start = (window.NCWikiRaumStart || Math.floor(Math.random() * 4294967295)) >>> 0;
    setTimeout(function(){
      erzeugen(anzahl, start, function(ok){
        knopf.disabled = false; knopf.textContent = text; knopf.removeAttribute('aria-busy');
        if (ok) nachher();
      });
    }, 30);
  }
  el('rg-los').addEventListener('click', function(){
    startknopf(this, function(){
      el('rg-aufgaben').innerHTML = aufgabenHtml(false);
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
    for (var i = 0; i < set.length; i += 3){
      var teil = set.slice(i, i + 3).map(function(a, k){
        var n = i + k;
        return '<div class="rg-druck-aufgabe"><p class="rg-nr">' + (n + 1) + ')</p><img src="' + a.vorher + '" alt="">'
          + '<div class="rg-druck-optionen">' + a.optionen.map(function(p, j){ return '(' + BST[j] + ') : ' + pfeile(p); }).join('<br>') + '</div>'
          + '<img src="' + a.nachher + '" alt=""></div>';
      }).join('');
      seiten.push({ teil: 'A', nr: ++nr, inhalt: (i === 0 ? kopf : '') + teil, marke: i + 3 >= set.length ? 'stopp' : 'weiter' });
    }
    seiten = seiten.map(H.seite);
    // Antwortbogen und Schluessel im grossen, offiziellen Format: Spalte 3
    // «Objekte im Raum» (37-54). Mehr als 18 Aufgaben passen nicht in eine
    // Spalte - dann der kleine Bogen wie bisher.
    var gruppe = [{ titel: T.titel, spalte: 2, anzahl: set.length, loesungen: set.map(function(a){ return a.loesung; }) }];
    var gross = H.grosserBogen(gruppe, false);
    if (gross) seiten.push(gross);
    else seiten.push(H.seite({ nr: ++nr, inhalt: H.antwortbogen(T.titel, gruppe) }));
    seiten.push(H.seite({ nr: ++nr, inhalt: H.loesungsblatt(T.titel, gruppe, !!gross) }));
    if (gross) seiten.push(H.grosserBogen(gruppe, true));
    H.drucken(seiten);
  }
  el('rg-drucken').addEventListener('click', function(){ startknopf(this, drucken); });
  el('rg-drucken-dieses').addEventListener('click', drucken);
})();
