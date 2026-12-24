/* Konztest-Generator (Alpha) - siehe layouts/partials/bausteine/konztest-generator.html.
   Laeuft beim Bauen durch Hugo (resources.ExecuteAsTemplate): i18n setzt
   die Texte je Sprache ein. */
(function(){
  var wurzel = document.getElementById('kg-wurzel');
  if (!wurzel) return;
  var H = window.EMSHeft;
  var T = {
    titel: {{ i18n "kg_titel" | jsonify | safeJS }},
    punkte: {{ i18n "kg_punkte" | jsonify | safeJS }},
    zaehlung: {{ i18n "kg_zaehlung" | jsonify | safeJS }},
    kasten1: {{ i18n "kg_kasten_1" | jsonify | safeJS }},
    kasten3: {{ i18n "kg_kasten_3" | jsonify | safeJS }},
    beispiel: {{ i18n "kg_beispiel" | jsonify | safeJS }},
    loesungen: {{ i18n "ems_loesungen" | jsonify | safeJS }},
    code: {{ i18n "kg_code" | jsonify | safeJS }},
    zeile: {{ i18n "kg_zeile" | jsonify | safeJS }},
    paar: {{ i18n "kg_paar_hinweis" | jsonify | safeJS }},
    umbruch: {{ i18n "kg_paar_umbruch" | jsonify | safeJS }},
    regeln: {
      fahne1: {{ i18n "kg_regel_fahne_1" | jsonify | safeJS }},
      fahne2: {{ i18n "kg_regel_fahne_2" | jsonify | safeJS }},
      fahne3: {{ i18n "kg_regel_fahne_3" | jsonify | safeJS }},
      saeule1: {{ i18n "kg_regel_saeule_1" | jsonify | safeJS }},
      saeule2: {{ i18n "kg_regel_saeule_2" | jsonify | safeJS }},
      saeule3: {{ i18n "kg_regel_saeule_3" | jsonify | safeJS }},
      waage1: {{ i18n "kg_regel_waage_1" | jsonify | safeJS }},
      waage2: {{ i18n "kg_regel_waage_2" | jsonify | safeJS }},
      treppe1: {{ i18n "kg_regel_treppe_1" | jsonify | safeJS }},
      treppe2: {{ i18n "kg_regel_treppe_2" | jsonify | safeJS }},
      treppe3: {{ i18n "kg_regel_treppe_3" | jsonify | safeJS }},
      haus1: {{ i18n "kg_regel_haus_1" | jsonify | safeJS }},
      haus2: {{ i18n "kg_regel_haus_2" | jsonify | safeJS }},
      haus3: {{ i18n "kg_regel_haus_3" | jsonify | safeJS }},
      fahne4: {{ i18n "kg_regel_fahne_4" | jsonify | safeJS }},
      fahne5: {{ i18n "kg_regel_fahne_5" | jsonify | safeJS }},
      saeule4: {{ i18n "kg_regel_saeule_4" | jsonify | safeJS }},
      saeule5: {{ i18n "kg_regel_saeule_5" | jsonify | safeJS }},
      waage3: {{ i18n "kg_regel_waage_3" | jsonify | safeJS }},
      treppe4: {{ i18n "kg_regel_treppe_4" | jsonify | safeJS }},
      treppe5: {{ i18n "kg_regel_treppe_5" | jsonify | safeJS }},
      haus4: {{ i18n "kg_regel_haus_4" | jsonify | safeJS }},
      haus5: {{ i18n "kg_regel_haus_5" | jsonify | safeJS }}
    }
  };
  function el(id){ return document.getElementById(id); }
  function zufall(start){
    var s = (start >>> 0) || 1;
    return function(){ s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  // --- Die Zeichen ------------------------------------------------------------
  // EIGENE FAMILIEN, BEWUSST ANDERE ALS IM FORMATIERUNGSTOOL (das hat Pfeile,
  // Wuerfel, b/d/p/q, Ziffern, Buchstaben, Dreiecke, Kreise, Halbkreise,
  // Viertel, Linien, Teile, Rahmen, Seiten, Diagonalen, Punkte, innen/aussen,
  // Spitzen/Kerben, Ecken, Uhren, Strichgruppen, Grundformen, Schraffur, halb
  // gefuellt). Hier: Fahnen, Saeulen, Waagen, Treppen, Haeuser. Jedes Zeichen ist eine
  // SVG-Zeichnung im Feld 100 x 100 (Farbe: currentColor) und hat
  // Eigenschaften, auf die allein die Regeln schauen. Jedes Zeichen ist EIN
  // zusammenhaengender Fleck (wichtig fuer das Kameratool).
  var S = 12;   // Strichstaerke (duenner zerfallen Mast und Balken im Foto)
  function linie(x1, y1, x2, y2, b){ return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="currentColor" stroke-width="' + (b || S) + '" stroke-linecap="square"/>'; }
  function flaeche(p){ return '<polygon points="' + p.join(' ') + '" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'; }
  function rechteck(x, y, w, h, voll){ return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (voll ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="' + (voll ? 2 : S) + '"/>'; }

  var FAMILIEN = {
    // Fahne am Mast: oben oder unten, nach links oder rechts, Dreieck oder Rechteck
    fahne: {
      zeichen: function(){
        var z = [];
        ['oben', 'unten'].forEach(function(hoehe){ ['links', 'rechts'].forEach(function(seite){ ['dreieck', 'rechteck'].forEach(function(form){
          // Mast und Fahne zusammen mittig (das Kameratool findet die Spalten
          // ueber die Mitte jedes Zeichens); die Fahne ueberlappt den Mast,
          // damit das Zeichen ein Fleck ist.
          var y0 = hoehe === 'oben' ? 8 : 54, s = seite === 'rechts' ? 1 : -1, x = 50 - 22 * s, w = 44 * s;
          var f = form === 'dreieck' ? flaeche([x + ',' + y0, (x + w) + ',' + (y0 + 19), x + ',' + (y0 + 38)])
            : flaeche([x + ',' + y0, (x + w) + ',' + y0, (x + w) + ',' + (y0 + 30), x + ',' + (y0 + 30)]);
          z.push({ e: { hoehe: hoehe, seite: seite, form: form }, svg: linie(x - s * S / 2, 6, x - s * S / 2, 94) + f });
        }); }); });
        return z;
      },
      regeln: [
        { id: 'fahne1', ziel: function(e){ return e.form === 'dreieck' && e.seite === 'rechts'; } },
        { id: 'fahne2', ziel: function(e){ return e.hoehe === 'oben' && e.seite === 'links'; } },
        { id: 'fahne3', ziel: function(e){ return e.form === 'rechteck' && e.hoehe === 'unten'; } },
        { id: 'fahne4', paar: function(e, n){ return e.seite === 'rechts' && n.seite === 'links'; } },
        { id: 'fahne5', paar: function(e, n){ return e.form === 'dreieck' && n.form === 'rechteck'; } }
      ]
    },
    // Drei Saeulen auf einem Sockel, je 1, 2 oder 3 hoch
    saeule: {
      zeichen: function(){
        var z = [];
        for (var a = 1; a <= 3; a++) for (var b = 1; b <= 3; b++) for (var c = 1; c <= 3; c++){
          var h = [a, b, c], svg = linie(6, 91, 94, 91, 10);
          h.forEach(function(n, i){ var hh = n * 26; svg += rechteck(12 + i * 28, 92 - hh, 20, hh, true); });
          z.push({ e: { h: h }, svg: svg });
        }
        return z;
      },
      regeln: [
        { id: 'saeule1', ziel: function(e){ return e.h[1] > e.h[0] && e.h[1] > e.h[2]; } },
        { id: 'saeule2', ziel: function(e){ return e.h[0] > e.h[2]; } },
        { id: 'saeule3', ziel: function(e){ var h = e.h; return (h[0] === h[1]) + (h[1] === h[2]) + (h[0] === h[2]) === 1; } },
        { id: 'saeule4', paar: function(e, n){ return e.h[1] === n.h[1]; } },
        { id: 'saeule5', paar: function(e, n){ return e.h[2] > n.h[0]; } }
      ]
    },
    // Waage: Balken geneigt (links unten, waagrecht, rechts unten), Gewichte
    // links und rechts (1-3 Kloetzchen uebereinander)
    waage: {
      zeichen: function(){
        var z = [];
        [-1, 0, 1].forEach(function(neig){ for (var l = 1; l <= 3; l++) for (var r = 1; r <= 3; r++){
          // neig -1: linke Seite unten, 1: rechte; Drehpunkt (50, 62), halbe Laenge 42
          var xl = 8, xr = 92, yl = 62 - neig * 12, yr = 62 + neig * 12;   // y nach unten
          var svg = flaeche(['50,62', '38,94', '62,94']) + linie(xl, yl, xr, yr, 10);
          // Gewichte mit sichtbarer Luecke, damit man sie zaehlen kann
          // (das unterste liegt auf dem Balken: Hoehe des Balkens unter seiner Mitte)
          var bl = yl + (yr - yl) * 8 / 84 - 3.5, br = yl + (yr - yl) * 76 / 84 - 3.5;
          for (var k = 0; k < l; k++) svg += rechteck(xl, bl - 10 - k * 14, 16, 10, true);
          for (k = 0; k < r; k++) svg += rechteck(xr - 16, br - 10 - k * 14, 16, 10, true);
          z.push({ e: { neig: neig, l: l, r: r }, svg: svg });
        } });
        return z;
      },
      regeln: [
        // richtig: die schwerere Seite ist unten, gleich schwer = waagrecht
        { id: 'waage1', ziel: function(e){ return e.neig === (e.l > e.r ? -1 : e.l < e.r ? 1 : 0); } },
        { id: 'waage2', ziel: function(e){ return e.neig !== (e.l > e.r ? -1 : e.l < e.r ? 1 : 0); } },
        { id: 'waage3', paar: function(e, n){ return e.neig === -1 && n.neig === 1; } }
      ]
    },
    // Treppe: 2, 3 oder 4 Stufen, steigt nach links oder rechts an, mit oder
    // ohne Kugel auf der obersten Stufe
    treppe: {
      zeichen: function(){
        var z = [];
        [2, 3, 4].forEach(function(n){ ['links', 'rechts'].forEach(function(seite){ [false, true].forEach(function(kugel){
          var b = 84 / n, h = (kugel ? 66 : 84) / n, p = [], top = 92;
          for (var i = 0; i < n; i++){ var x0 = 8 + i * b, y = 92 - (i + 1) * h; p.push(x0 + ',' + y, (x0 + b) + ',' + y); top = y; }
          p.push('92,92', '8,92');
          if (seite === 'links') p = p.map(function(q){ var a = q.split(','); return (100 - +a[0]) + ',' + a[1]; });
          var svg = flaeche(p);
          if (kugel){ var cx = seite === 'rechts' ? 92 - b / 2 : 8 + b / 2; svg += '<circle cx="' + cx + '" cy="' + (top - 9) + '" r="10" fill="currentColor"/>'; }
          z.push({ e: { n: n, seite: seite, kugel: kugel }, svg: svg });
        }); }); });
        return z;
      },
      regeln: [
        { id: 'treppe1', ziel: function(e){ return e.n === 3 && e.seite === 'rechts'; } },
        { id: 'treppe2', ziel: function(e){ return e.seite === 'links' && e.kugel; } },
        { id: 'treppe3', ziel: function(e){ return e.n > 2 && !e.kugel; } },
        { id: 'treppe4', paar: function(e, n){ return e.kugel && !n.kugel; } },
        { id: 'treppe5', paar: function(e, n){ return n.n === e.n + 1; } }
      ]
    }
    ,
    // Haus: Tuer links oder rechts, ein oder zwei Fenster, mit oder ohne
    // Kamin. Tuer und Fenster sind Loecher (evenodd); der Kamin sitzt auf dem
    // Dach und ragt nicht ueber den First, damit alle Haeuser gleich hoch sind.
    haus: {
      zeichen: function(){
        var z = [];
        ['links', 'rechts'].forEach(function(tuer){ [1, 2].forEach(function(fenster){ [false, true].forEach(function(kamin){
          function q(x, y, w, h){ return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + (-w) + 'z'; }
          var d = 'M8 46L50 8L92 46H84V92H16V46Z';
          if (kamin) d += 'M64 12H76V31.5L64 20.7Z';
          var tx = tuer === 'links' ? 24 : 60, fx = tuer === 'links' ? (fenster === 1 ? 59 : [46, 66]) : (fenster === 1 ? 27 : [20, 40]);
          d += q(tx, 64, 16, 22);
          [].concat(fx).forEach(function(x){ d += q(x, 52, 14, 15); });
          z.push({ e: { tuer: tuer, fenster: fenster, kamin: kamin }, svg: '<path d="' + d + '" fill="currentColor" fill-rule="evenodd"/>' });
        }); }); });
        return z;
      },
      regeln: [
        { id: 'haus1', ziel: function(e){ return e.kamin && e.tuer === 'rechts'; } },
        { id: 'haus2', ziel: function(e){ return e.fenster === 2 && !e.kamin; } },
        { id: 'haus3', ziel: function(e){ return e.fenster === 1 && e.tuer === 'links'; } },
        { id: 'haus4', paar: function(e, n){ return e.fenster === 1 && n.fenster === 2; } },
        { id: 'haus5', paar: function(e, n){ return e.kamin && n.tuer !== e.tuer; } }
      ]
    }
  };
  var NAMEN = Object.keys(FAMILIEN);

  // --- Ein Test: Familie, Regel, 40 Zeilen zu 40 Zeichen ------------------------
  // Zwei Arten von Regeln:
  //   ziel(e)     das Zeichen allein entscheidet («jede Treppe mit drei Stufen»)
  //   paar(e, n)  das Zeichen UND das naechste rechts daneben («jede Fahne nach
  //               rechts, wenn die naechste nach links zeigt»)
  // 17 der 23 echten Konztests (data/konztest.yaml), darunter alle drei
  // Testsimulationen, haben eine Regel mit dem naechsten Zeichen - gewuerfelt
  // wird sie darum in drei von vier Tests. Das letzte Zeichen einer Zeile ist
  // dann nie ein Ziel (auch das wie in den echten).
  //
  // GENAU 10 ZIELE JE ZEILE wie in unseren Serien und der Testsimulation 2026
  // (17 von 23; vorher schwankte es zwischen 1 und 21): zuerst die Plaetze der
  // Ziele, dann passende Zeichen. Der Code auf dem Blatt ergibt denselben Test.
  var SPALTEN = 40, ZIELE_JE_ZEILE = 10;
  function trifft(regel, a, b){ return regel.paar ? !!(b && regel.paar(a.e, b.e)) : regel.ziel(a.e); }
  // Eine Reihe mit Zielen genau an den Stellen plaetze[c] = true. null, wenn es
  // das bei dieser Regel nicht gibt (zwei Ziele nebeneinander, z. B.).
  function reihe(z, alle, regel, plaetze){
    var n = plaetze.length, zeile = [], c, s;
    if (regel.paar){
      // Von rechts her: Welche Zeichen sind an Stelle c noch moeglich?
      var geht = [];
      for (c = n - 1; c >= 0; c--){
        geht[c] = alle.filter(function(a){ return c === n - 1 ? !plaetze[c] : geht[c + 1].some(function(b){ return trifft(regel, a, b) === plaetze[c]; }); });
        if (!geht[c].length) return null;
      }
      for (c = 0; c < n; c++){
        var wahl = geht[c].filter(function(b){ return !c || trifft(regel, zeile[c - 1], b) === plaetze[c - 1]; });
        // nie dreimal dasselbe Zeichen hintereinander, wenn es anders geht
        var anders = wahl.filter(function(b){ return !(c >= 2 && zeile[c - 1] === b && zeile[c - 2] === b); });
        if (!anders.length) return null;
        zeile.push(anders[Math.floor(z() * anders.length)]);
      }
      return zeile;
    }
    // Die uebrigen sind oft «Beinahe-Ziele» (eine Eigenschaft anders), damit genau
    // hingeschaut werden muss
    var ziele = alle.filter(function(a){ return regel.ziel(a.e); }), andere = alle.filter(function(a){ return !regel.ziel(a.e); });
    function aehnlich(a, b){ var n = 0; for (var k in a.e) if (JSON.stringify(a.e[k]) !== JSON.stringify(b.e[k])) n++; return n === 1; }
    var nahe = andere.filter(function(a){ return ziele.some(function(t){ return aehnlich(a, t); }); });
    for (c = 0; c < n; c++){
      do {
        var aus = plaetze[c] ? ziele : (z() < 0.6 && nahe.length ? nahe : andere);
        s = aus[Math.floor(z() * aus.length)];
      } while (c >= 2 && zeile[c - 1] === s && zeile[c - 2] === s);
      zeile.push(s);
    }
    return zeile;
  }
  // Reihe mit «anzahl» Zielen an gewuerfelten Stellen (so lange wuerfeln, bis es aufgeht)
  function gewuerfelteReihe(z, alle, regel, laenge, anzahl){
    for (;;){
      var stellen = laenge - (regel.paar ? 1 : 0), p = [], c, j, h;
      for (c = 0; c < stellen; c++) p.push(c < anzahl);
      for (c = stellen - 1; c > 0; c--){ j = Math.floor(z() * (c + 1)); h = p[c]; p[c] = p[j]; p[j] = h; }
      while (p.length < laenge) p.push(false);
      var zeile = reihe(z, alle, regel, p);
      if (zeile) return { zeile: zeile, ziele: p };
    }
  }
  function erzeugen(code, familie, zeilen, art){
    // Familie und Art der Regel werden immer gezogen - so ergibt derselbe
    // Startwert denselben Test, ob sie gewaehlt oder gewuerfelt sind.
    var z = zufall(code), gewuerfelt = NAMEN[Math.floor(z() * NAMEN.length)], name = familie && FAMILIEN[familie] ? familie : gewuerfelt;
    var mitNaechstem = z() < 0.75; if (art) mitNaechstem = art === 'paar';
    var f = FAMILIEN[name], alle = f.zeichen(), regeln = f.regeln.filter(function(x){ return !!x.paar === mitNaechstem; });
    var regel = regeln[Math.floor(z() * regeln.length)], raster = [], ziele = [];
    alle.forEach(function(s, i){ s.id = i; });
    for (var r = 0; r < zeilen; r++){
      var x = gewuerfelteReihe(z, alle, regel, SPALTEN, ZIELE_JE_ZEILE);
      raster.push(x.zeile.map(function(s){ return s.id; })); ziele.push(x.ziele);
    }
    return { code: code, familie: name, regel: regel.id, paar: mitNaechstem, zeichen: alle, raster: raster, ziele: ziele };
  }
  function regelVon(t){ return FAMILIEN[t.familie].regeln.filter(function(x){ return x.id === t.regel; })[0]; }

  // Punkte wie im Test (und wie «Konztest auswerten»): richtig markiert minus
  // falsch markiert minus ausgelassene Ziele vor dem letzten markierten Zeichen.
  function zaehlen(t, markiert){
    var letzte = -1, n = 0, r = 0, f = 0, a = 0;
    t.raster.forEach(function(zeile){ zeile.forEach(function(id){ if (markiert[n]) letzte = n; n++; }); });
    n = 0;
    t.ziele.forEach(function(zeile){ zeile.forEach(function(ziel){
      if (markiert[n]){ if (ziel) r++; else f++; }
      else if (ziel && n < letzte) a++;
      n++;
    }); });
    return { richtig: r, falsch: f, ausgelassen: a, punkte: r - f - a, letzte: letzte };
  }

  // --- SVG-Bausteine ---------------------------------------------------------
  function defs(t, praefix){
    return '<defs>' + t.zeichen.map(function(s){ return '<symbol id="' + praefix + s.id + '" viewBox="0 0 100 100">' + s.svg + '</symbol>'; }).join('') + '</defs>';
  }
  function beispiel(t, praefix){
    // Eine Reihe mit zwoelf Zeichen, die drei Ziele durchgestrichen
    var x = gewuerfelteReihe(zufall(t.code ^ 0x5bd1e995), t.zeichen, regelVon(t), 12, 3);
    return '<svg class="kg-beispiel" viewBox="0 0 ' + (12 * 30) + ' 30" aria-hidden="true">' + defs(t, praefix)
      + x.zeile.map(function(s, i){ return '<use href="#' + praefix + s.id + '" x="' + (i * 30 + 4) + '" y="4" width="22" height="22"/>'
        + (x.ziele[i] ? '<line x1="' + (i * 30 + 3) + '" y1="28" x2="' + (i * 30 + 27) + '" y2="2" stroke="#000" stroke-width="2"/>' : ''); }).join('') + '</svg>';
  }

  // --- Am Bildschirm ---------------------------------------------------------
  var test = null, markiert = [], laufend = null, gezeichnet = 0, ergebnis = null;
  var ZELLE = 28, RAND = 30;
  // Wie viele Zeichen nebeneinander? Mit der Maus die ganze Zeile (40), auf die
  // Breite verkleinert (etwa so gross wie gedruckt). Auf dem Handy oder in einem
  // schmalen Fenster waere das zu klein zum Tippen: Dort wird jede Zeile
  // umbrochen (20 oder 10 nebeneinander) statt seitlich gescrollt. Gelesen und
  // gezaehlt wird gleich - die Reihenfolge der Zeichen aendert sich nicht.
  function jeReihe(){
    var breite = wurzel.clientWidth, maus = !window.matchMedia || window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (breite >= SPALTEN * ZELLE + RAND || (maus && breite >= 700)) return SPALTEN;
    return breite >= 580 ? 20 : 10;
  }
  function zeige(id){ ['kg-start', 'kg-phase', 'kg-ergebnis'].forEach(function(x){ el(x).hidden = x !== id; }); }
  function rasterSvg(mitLoesung){
    var t = test, je = jeReihe(), reihen = SPALTEN / je, block = reihen * ZELLE + (reihen > 1 ? 12 : 0);
    var w = je * ZELLE + RAND, h = t.raster.length * block + 4, n = 0, inhalt = '';
    gezeichnet = je;
    t.raster.forEach(function(zeile, r){
      inhalt += '<text x="0" y="' + (r * block + 20) + '" class="kg-zn">' + (r + 1) + '</text>';
      zeile.forEach(function(id, c){
        var x = RAND + (c % je) * ZELLE, y = r * block + Math.floor(c / je) * ZELLE + 2, klasse = '';
        if (mitLoesung){
          var ziel = t.ziele[r][c], m = markiert[n], erg = mitLoesung;
          klasse = m && ziel ? 'kg-ok' : m ? 'kg-falsch' : ziel && n < erg.letzte ? 'kg-aus' : ziel ? 'kg-ziel' : '';
        }
        inhalt += '<g class="kg-z' + (klasse ? ' ' + klasse : '') + '" data-n="' + n + '"><rect x="' + x + '" y="' + y + '" width="' + ZELLE + '" height="' + ZELLE + '" fill="transparent"/>'
          + '<use href="#kg-s' + id + '" x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (ZELLE - 6) + '" height="' + (ZELLE - 6) + '"/>'
          + (markiert[n] ? strich(x, y) : '') + '</g>';
        n++;
      });
    });
    return '<svg class="kg-raster" viewBox="0 0 ' + w + ' ' + h + '" style="max-width:' + Math.round(w * 1.25) + 'px" role="group" aria-label="' + T.titel + '">' + defs(t, 'kg-s') + inhalt + '</svg>';
  }
  function strich(x, y){ return '<line class="kg-strich" x1="' + (x + 2) + '" y1="' + (y + ZELLE - 2) + '" x2="' + (x + ZELLE - 2) + '" y2="' + (y + 2) + '"/>'; }
  function regelText(){ return T.regeln[test.regel]; }
  function hinweis(){ return test.paar ? T.paar + (gezeichnet && gezeichnet < SPALTEN ? ' ' + T.umbruch : '') : ''; }
  function minutenFeld(id, vorgabe){
    var f = el(id), roh = String(f.value).trim(), n = Math.round(+roh);
    if (roh === '' || !isFinite(n)) n = vorgabe;
    n = Math.max(+f.min || 0, n); if (f.max) n = Math.min(+f.max, n);
    f.value = n; return n;
  }
  function uhr(sekunden, fertig){
    clearInterval(laufend);
    var ende = Date.now() + sekunden * 1000, anzeige = el('kg-uhr');
    function zeig(){ var r = Math.max(0, Math.ceil((ende - Date.now()) / 1000)), m = Math.floor(r / 60), s = r % 60;
      anzeige.textContent = m + ':' + (s < 10 ? '0' : '') + s; if (r <= 0){ clearInterval(laufend); fertig(); } }
    zeig(); laufend = setInterval(zeig, 250);
  }
  // Der Code auf dem Blatt = Startwert * 10 + Ziffer fuer Familie (0-4) und Art
  // der Regel (+5 = mit dem naechsten Zeichen): Wer ihn wieder eingibt, bekommt
  // genau denselben Test (bei gleicher Zeilenzahl).
  function neuerTest(){
    var roh = String(el('kg-code-ein').value || '').replace(/\D/g, ''), fam = el('kg-familie').value, art = el('kg-art').value, start;
    if (roh.length >= 2 && +roh.slice(0, -1) > 0){ var d = +roh.slice(-1); start = +roh.slice(0, -1); fam = NAMEN[d % 5]; art = d >= 5 ? 'paar' : 'einzeln'; }
    else start = (window.NCWikiKonztestStart || (1 + Math.floor(Math.random() * 99999))) >>> 0;
    test = erzeugen(start, fam, minutenFeld('kg-zeilen', 40), art);
    test.code = start * 10 + NAMEN.indexOf(test.familie) + (test.paar ? 5 : 0);
    markiert = [];
    debug.test = test;
  }
  function starten(){
    neuerTest();
    el('kg-regel').textContent = regelText();
    el('kg-code-anzeige').textContent = T.code.replace('{code}', test.code);
    el('kg-beispiel-bild').innerHTML = beispiel(test, 'kg-b');
    el('kg-feld').innerHTML = rasterSvg(false);
    el('kg-hinweis').textContent = hinweis();
    stelle = 0;
    zeige('kg-phase');
    el('kg-phase-titel').focus({ preventScroll: true });
    var min = minutenFeld('kg-zeit', 8);
    if (min > 0) uhr(min * 60, auswerten); else el('kg-uhr').textContent = '';
  }
  function umschalten(g){
    var n = +g.getAttribute('data-n'), alt = g.querySelector('.kg-strich'); markiert[n] = !markiert[n];
    if (alt) alt.parentNode.removeChild(alt);
    else { var r = g.querySelector('rect'); g.insertAdjacentHTML('beforeend', strich(+r.getAttribute('x'), +r.getAttribute('y'))); }
  }
  el('kg-feld').addEventListener('click', function(e){
    var g = e.target.closest && e.target.closest('.kg-z'); if (!g) return;
    umschalten(g); stelle = +g.getAttribute('data-n');
  });
  // Tastatur: Pfeiltasten bewegen den Rahmen, Leertaste oder Enter markiert
  var stelle = 0;
  function rahmen(n){
    var feld = el('kg-feld'), alt = feld.querySelector('.kg-hier'), g = feld.querySelector('.kg-z[data-n="' + n + '"]');
    if (alt) alt.classList.remove('kg-hier');
    if (!g) return;
    stelle = n; g.classList.add('kg-hier');
    var o = g.getBoundingClientRect(); if (o.top < 180 || o.bottom > window.innerHeight - 20) window.scrollBy(0, o.top - window.innerHeight / 2);
  }
  el('kg-feld').addEventListener('focus', function(){ if (el('kg-feld').matches(':focus-visible')) rahmen(stelle); });
  el('kg-feld').addEventListener('blur', function(){ var g = el('kg-feld').querySelector('.kg-hier'); if (g) g.classList.remove('kg-hier'); });
  el('kg-feld').addEventListener('keydown', function(e){
    var schritt = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: gezeichnet, ArrowUp: -gezeichnet }[e.key], ende = test.raster.length * SPALTEN;
    if (schritt){ e.preventDefault(); if (stelle + schritt >= 0 && stelle + schritt < ende) rahmen(stelle + schritt); }
    else if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); rahmen(stelle); umschalten(el('kg-feld').querySelector('.kg-z[data-n="' + stelle + '"]')); }
  });
  // Handy gedreht oder Fenster verkleinert: neu umbrechen, Markierungen bleiben
  window.addEventListener('resize', function(){
    if (!test || jeReihe() === gezeichnet) return;
    if (!el('kg-phase').hidden){ el('kg-feld').innerHTML = rasterSvg(false); el('kg-hinweis').textContent = hinweis(); }
    else if (!el('kg-ergebnis').hidden) el('kg-loesung').innerHTML = rasterSvg(ergebnis);
  });
  function auswerten(){
    clearInterval(laufend);
    var erg = ergebnis = zaehlen(test, markiert);
    el('kg-punkte').textContent = T.punkte.replace('{n}', erg.punkte);
    el('kg-zaehlung').textContent = T.zaehlung.replace('{r}', erg.richtig).replace('{f}', erg.falsch).replace('{a}', erg.ausgelassen);
    el('kg-loesung').innerHTML = rasterSvg(erg);
    zeige('kg-ergebnis');
    el('kg-ergebnis-titel').focus({ preventScroll: true });
    debug.ergebnis = erg;
  }
  el('kg-los').addEventListener('click', starten);
  el('kg-fertig').addEventListener('click', auswerten);
  el('kg-nochmal').addEventListener('click', function(){ clearInterval(laufend); zeige('kg-start'); el('kg-los').focus({ preventScroll: true }); });

  // --- Drucken ---------------------------------------------------------------
  // Testseite im Raster der echten Konztests (data/konztest.yaml, Testsimulation
  // 2026): Spalten ab x = 40.61 pt alle 13.494 pt, Zeilen ab y = 188.11 pt alle
  // 15.231 pt, Zeichen in Blindfarbe (Magenta) - so liest das Kameratool das
  // Blatt wie einen echten Konztest. Das Loesungsblatt im selben Raster: die
  // zu markierenden Zeichen als schwarze Kaestchen.
  var X0 = 40.61, DX = 13.494, Y0 = 188.11, DY = 15.231, G = 9.2, MAGENTA = '#ec008c';
  function blatt(t, loesung){
    var inhalt = '';
    t.raster.forEach(function(zeile, r){ zeile.forEach(function(id, c){
      var x = X0 + c * DX, y = Y0 + r * DY;
      inhalt += loesung
        ? (t.ziele[r][c] ? '<rect x="' + (x - 3.6) + '" y="' + (y - 3.6) + '" width="7.2" height="7.2" fill="#000"/>' : '<rect x="' + (x - 3.6) + '" y="' + (y - 3.6) + '" width="7.2" height="7.2" fill="none" stroke="#000" stroke-width="0.5"/>')
        : '<use href="#kg-d' + id + '" x="' + (x - G / 2) + '" y="' + (y - G / 2) + '" width="' + G + '" height="' + G + '"/>';
    }); });
    return '<svg class="kg-blatt" viewBox="0 0 595.28 841" style="color:' + MAGENTA + '" aria-hidden="true">' + (loesung ? '' : defs(t, 'kg-d')) + inhalt + '</svg>';
  }
  // Ohne STOPP-Marke auf der Testseite: Sie laege auf der letzten Zeile.
  function drucken(){
    if (!test) neuerTest();
    var min = minutenFeld('kg-zeit', 8), t = test;
    var code = '<p class="kg-druck-code">' + T.code.replace('{code}', t.code) + '</p>';
    var regel = '<p><strong>' + regelText() + '</strong></p>' + (t.paar ? '<p>' + T.paar + '</p>' : '');
    var seiten = [
      { teil: 'A', nr: 1, marke: 'weiter',
        inhalt: H.kopf(T.titel, H.zeit('bearbeitung', min)) + H.kasten([T.kasten1.replace('{n}', t.raster.length), regel, T.kasten3])
          + '<p class="kg-druck-beispiel">' + T.beispiel + '</p>' + beispiel(t, 'kg-p') + code },
      { teil: 'A', nr: 2, inhalt: H.kopf(T.titel, H.zeit('bearbeitung', min)) + H.kasten([regel]) + code, frei: blatt(t, false) },
      { nr: 3, inhalt: H.kopf(T.loesungen, T.titel) + H.kasten([regel]) + code, frei: blatt(t, true) }
    ];
    H.drucken(seiten.map(H.seite));
  }
  el('kg-drucken').addEventListener('click', function(){ neuerTest(); drucken(); });
  el('kg-drucken-dieses').addEventListener('click', drucken);

  // Fuer scripts/konztest-generator-pruefen.mjs
  var debug = window.NCWikiKonztestGenDebug = { FAMILIEN: FAMILIEN, erzeugen: erzeugen, trifft: trifft, zaehlen: zaehlen, test: null, markiert: function(){ return markiert; } };
})();
