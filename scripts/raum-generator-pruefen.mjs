/*
 * ============================================================================
 * PRUEFUNG: OBJEKTE-IM-RAUM-GENERATOR (Alpha-Seite)
 * ============================================================================
 *   ~/bin/hugo --minify && (Server auf public/, Port 8123)
 *   node scripts/raum-generator-pruefen.mjs        (ADRESSE=... fuer einen anderen Server)
 *
 * Prueft, was man den Bildern nicht ansieht:
 *   1. RICHTUNG DER PFEILE: Eine Testkugel vorne im Wuerfel muss nach →
 *      rechts im Bild liegen, nach ← links, nach ↓ unten, nach ↑ oben (die
 *      Vorderseite wandert in diese Richtung - wie im Buchstabenwuerfel der
 *      Anleitung im Testheft). Gemessen am Schwerpunkt der dunklen Bildpunkte.
 *   2. AUFGABEN NACHGERECHNET (ohne Bilder, je Stufe 300): genau eine Loesung,
 *      alle fuenf Antworten fuehren zu verschiedenen Lagen, keine hebt sich
 *      auf; jede falsche sieht am Objekt sichtbar anders aus (keine
 *      Symmetrie-Doppeldeutigkeit); das Objekt fuellt den Wuerfel und bleibt
 *      nach jeder Antwort darin; verstreute Teile beruehren sich nie; alle
 *      Bauarten und Gegenstaende kommen vor, jeder Gegenstand ist ein Stueck.
 *   3. KEIN VERRAT: Wer nur die Antworten liest und die mit den meisten
 *      Gemeinsamkeiten ankreuzt, trifft nicht oefter als beim Raten (20 %).
 *   4. BILDER: ohne Farbe, Papier weiss, Objekte gross genug.
 *   5. BEDIENUNG in DE/FR/IT: Set erzeugen, Bilder da, Antworten waehlen,
 *      Auswertung zaehlt richtig, Druck baut Heft + Antwortbogen + Loesungen.
 *   6. FEHLERFAELLE: Starten und Drucken zugleich, Code erneut eingeben,
 *      verlorener Grafikkontext, Browser ohne WebGL.
 *   7. Keine JavaScript-Fehler.
 * Die Teile laufen gleichzeitig (jeder in eigenem Browserfenster).
 * ============================================================================
 */
import pw from './playwright.mjs';
const { chromium } = pw;
const B = process.env.ADRESSE || 'http://127.0.0.1:8123';
const b = await chromium.launch();
let ok = 0, fail = 0;
const pruef = (n, c, i = '') => { if (c) { ok++; console.log('  OK    ' + n); } else { fail++; console.log('  FEHLT ' + n + '  ' + String(i).slice(0, 300)); } };

async function neu(){
  const ctx = await b.newContext({ viewport: { width: 1200, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('cookie-consent', 'accepted'); } catch (e) {} });
  const p = await ctx.newPage();
  const js = [];
  p.on('pageerror', e => js.push(String(e.message).slice(0, 120)));
  return { ctx, p, js };
}

console.log('\n=== Richtung der Pfeile (Testkugel vorne im Wuerfel) ===');
{
  const { ctx, p, js } = await neu();
  await p.goto(B + '/alpha/', { waitUntil: 'networkidle' });
  const r = await p.evaluate(async () => {
    const D = window.NCWikiRaumDebug;
    const kugel = { kapseln: [], kugeln: [{ c: [0, 0, 0.6], r: 0.25 }], kloetze: [] };
    const EINS = [[1,0,0],[0,1,0],[0,0,1]];
    async function schwerpunkt(url){
      const img = new Image(); img.src = url; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data; let sx = 0, sy = 0, n = 0;
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++){
        const i = (y * c.width + x) * 4; // Kugel: dunkler als das dunkelste Glas (ab 90)
        if (d[i] < 90){ sx += x; sy += y; n++; } }
      return n ? [sx / n / c.width, sy / n / c.height, n] : [NaN, NaN, 0];
    }
    const aus = { start: await schwerpunkt(D.zeichne(kugel, EINS)) };
    for (const k of ['→', '←', '↓', '↑']) aus[k] = await schwerpunkt(D.zeichne(kugel, D.BEWEGUNG[k]));
    return aus;
  });
  const [x0, y0] = r.start;
  pruef('Testkugel sichtbar', r.start[2] > 50, JSON.stringify(r.start));
  pruef('→ : Vorderseite wandert nach rechts', r['→'][0] > x0 + 0.08, JSON.stringify(r));
  pruef('← : Vorderseite wandert nach links', r['←'][0] < x0 - 0.08, JSON.stringify(r));
  pruef('↓ : Vorderseite wandert nach unten', r['↓'][1] > y0 + 0.08, JSON.stringify(r));
  pruef('↑ : Vorderseite wandert nach oben', r['↑'][1] < y0 - 0.08, JSON.stringify(r));
  pruef('keine JS-Fehler', js.length === 0, js.join(' | '));
  await ctx.close();
}

console.log('\n=== Aufgaben nachgerechnet, je Stufe 300 ===');
{
  const arten = {}, dinge = {}, zaehler = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  const teil = async stufe => {
    const { ctx, p, js } = await neu();
    await p.goto(B + '/alpha/', { waitUntil: 'networkidle' });
    const r = await p.evaluate(stufe => {
      const D = window.NCWikiRaumDebug, EINS = [[1,0,0],[0,1,0],[0,0,1]], f = [], arten = {}, dinge = {}, loes = [];
      const proben = []; let z = 12345, geraten = 0, versuche = 0, fuell = [], teile = []; const imSet = new Set();
      const zz = () => { z ^= z << 13; z ^= z >>> 17; z ^= z << 5; return ((z >>> 0) % 100000) / 100000; };
      for (let i = 0; i < 700; i++) proben.push([zz()*2-1, zz()*2-1, zz()*2-1]);
      for (let k = 0; k < 300; k++){
        const start = 1 + (k / 18 | 0) * 7919, a = D.aufgabe(start, k % 18, stufe), ri = D.BST.indexOf(a.loesung), lagen = a.optionen.map(D.folge), wo = `${start}/${k % 18 + 1} ${a.objekt.art}`;
        arten[a.objekt.art] = (arten[a.objekt.art] || 0) + 1; if (a.objekt.name) dinge[a.objekt.name] = 1;
        loes.push(a.loesung); versuche = Math.max(versuche, a.versuche);
        if (a.optionen.length !== 5 || new Set(a.optionen.map(o => o.join(''))).size !== 5) f.push(wo + ': nicht fuenf verschiedene Antworten');
        for (let i = 0; i < 5; i++){
          if (D.gleich(lagen[i], EINS)) f.push(wo + ': Antwort hebt sich auf');
          for (let j = 0; j < i; j++) if (D.gleich(lagen[i], lagen[j])) f.push(wo + ': zwei Antworten mit gleicher Lage');
          if (i !== ri && D.andersAls(a.objekt, a.lage, lagen[ri], lagen[i], proben) < 0.035) f.push(wo + ': ' + a.optionen[i].join('') + ' sieht gleich aus wie die Loesung');
          const e = D.ausdehnung(a.objekt, D.mal(lagen[i], a.lage));
          if (Math.max(...e.hi, ...e.lo.map(v => -v)) > 0.94) f.push(wo + ': ragt aus dem Wuerfel');
        }
        if (D.andersAls(a.objekt, a.lage, lagen[ri], EINS, proben) < 0.035) f.push(wo + ': nachher fast wie vorher');
        const e = D.ausdehnung(a.objekt, a.lage); fuell.push(Math.max(...[0,1,2].map(i => e.hi[i] - e.lo[i])) / 2);
        // im selben Set kein Gegenstand doppelt (unter den ersten zwoelf Aufgaben)
        if (k % 18 === 0) imSet.clear(); if (a.objekt.name && k % 18 < 12){ if (imSet.has(a.objekt.name)) f.push(wo + ': ' + a.objekt.name + ' doppelt'); imSet.add(a.objekt.name); }
        const h = a.objekt.huellen;
        if (h){ teile.push(h.length); for (let i = 0; i < h.length; i++) for (let j = 0; j < i; j++) if (D.streckenAbstand(h[i].a, h[i].b, h[j].a, h[j].b) < h[i].R + h[j].R) f.push(wo + ': Teile beruehren sich'); }
        // Raten nach Gemeinsamkeiten: Punkte je Antwort = gleiche erste + gleiche zweite Bewegung bei den anderen
        const pkt = a.optionen.map((o, i) => a.optionen.reduce((s, q, j) => s + (i !== j ? (o[0] === q[0]) + (o[1] === q[1]) : 0), 0)), top = Math.max(...pkt);
        if (pkt[ri] === top) geraten += 1 / pkt.filter(x => x === top).length;
      }
      return { f, arten, dinge, loes, geraten: geraten / 300, versuche, fuell: Math.min(...fuell), teile: teile.length ? [Math.min(...teile), Math.max(...teile)] : null,
        gleich: JSON.stringify(D.aufgabe(4711, 7, stufe)) === JSON.stringify(D.aufgabe(4711, 7, stufe)) };
    }, stufe);
    await ctx.close(); return { stufe, js, ...r };
  };
  for (const r of await Promise.all(['leicht', 'mittel', 'schwer'].map(teil))){
    pruef(`${r.stufe}: 300 Aufgaben, je genau eine Loesung, keine gleich aussehende Antwort, nichts ragt heraus`, r.f.length === 0, r.f.length + ': ' + r.f.slice(0, 4).join(' | '));
    pruef(`${r.stufe}: ohne Bilder nur Rateglueck (${(100 * r.geraten).toFixed(0)} %)`, r.geraten < 0.28, r.geraten);
    pruef(`${r.stufe}: Objekte fuellen den Wuerfel, verstreut ${r.teile && r.teile.join(' bis ')} Teile, gleicher Startwert = gleiche Aufgabe`, r.fuell > 0.89 && r.teile && r.teile[0] >= 4 && r.gleich && r.versuche < 60, JSON.stringify([r.fuell, r.teile, r.gleich, r.versuche]));
    pruef(`${r.stufe}: keine JS-Fehler`, r.js.length === 0, r.js.join(' | '));
    for (const [k, n] of Object.entries(r.arten)) arten[k] = (arten[k] || 0) + n;
    Object.assign(dinge, r.dinge); r.loes.forEach(l => zaehler[l]++);
  }
  const { ctx, p } = await neu(); await p.goto(B + '/alpha/', { waitUntil: 'load' });
  const alle = await p.evaluate(() => { const D = window.NCWikiRaumDebug; return { arten: Object.keys(D.BAUARTEN), dinge: Object.keys(D.GEGENSTAENDE) }; });
  // Jeder Gegenstand ist ein Stueck: auf einem Gitter von einem Punkt aus fuellen
  const lose = await p.evaluate(() => { const D = window.NCWikiRaumDebug, N = 44, f = [], je = {};
    const stufe = { ...D.STUFEN.mittel, arten: ['gegenstand'] };
    for (let k = 1; k < 400 && Object.values(je).filter(n => n >= 4).length < Object.keys(D.GEGENSTAENDE).length; k++){
      let z = k * 7919; const zz = () => { z ^= z << 13; z ^= z >>> 17; z ^= z << 5; return (z >>> 0) / 4294967296; };
      const o = D.objekt(zz, stufe); if ((je[o.name] || 0) >= 4) continue; je[o.name] = (je[o.name] || 0) + 1;
      const voll = new Uint8Array(N*N*N); let ganz = 0, erst = -1;
      for (let i = 0; i < voll.length; i++) if (D.sdfJs(o, [(i % N + 0.5) / N * 2 - 1, ((i / N | 0) % N + 0.5) / N * 2 - 1, ((i / N / N | 0) + 0.5) / N * 2 - 1]) < 0.012){ voll[i] = 1; ganz++; erst = i; }
      const stapel = [erst]; let da = 0; voll[erst] = 2;
      while (stapel.length){ const i = stapel.pop(), x = i % N, y = (i / N | 0) % N, w = i / N / N | 0; da++;
        for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) for (let dz = -1; dz < 2; dz++){ const a = x+dx, b = y+dy, c = w+dz; if (a < 0 || b < 0 || c < 0 || a >= N || b >= N || c >= N) continue; const j = a + b*N + c*N*N; if (voll[j] === 1){ voll[j] = 2; stapel.push(j); } } }
      if (da < ganz * 0.995) f.push(o.name + ' ' + Math.round(100 * da / ganz) + ' %');
    } return { f, je }; });
  pruef('jeder Gegenstand haengt zusammen (je 4 Abwandlungen)', lose.f.length === 0 && Object.keys(lose.je).length === alle.dinge.length, lose.f.join(' | ') + JSON.stringify(lose.je));
  await ctx.close();
  pruef(`alle ${alle.arten.length} Bauarten und ${alle.dinge.length} Gegenstaende kommen vor`, alle.arten.every(a => arten[a]) && alle.dinge.every(a => dinge[a]), JSON.stringify(arten));
  pruef('Loesungen ungefaehr gleich auf A-E verteilt (je 15-25 %)', Object.values(zaehler).every(n => n / 900 > 0.15 && n / 900 < 0.25), JSON.stringify(zaehler));
}

console.log('\n=== Fehlerfaelle ===');
{
  const faelle = [async () => {
    // Starten und sofort drucken: nur ein Lauf, Knoepfe danach wie vorher
    const { ctx, p, js } = await neu();
    await p.goto(B + '/alpha/', { waitUntil: 'networkidle' });
    await p.fill('#rg-anzahl', '3'); await p.fill('#rg-zeit', '0');
    const texte = () => p.$$eval('#rg-los, #rg-drucken', k => k.map(x => x.textContent + x.disabled).join('|'));
    const vorher = await texte();
    await p.evaluate(() => { window.print = () => { window.__gedruckt = 1; }; window.NCWikiRaumStart = 77; document.getElementById('rg-los').click(); document.getElementById('rg-drucken').click(); });
    await p.waitForSelector('#rg-phase:not([hidden])', { timeout: 120000 }); await p.waitForTimeout(300);
    const passt = await p.evaluate(() => { const s = window.NCWikiRaumDebug.set, b = [...document.querySelectorAll('#rg-aufgaben .rg-bild')].map(i => i.src); return !window.__gedruckt && s.length === 3 && s.every((a, n) => b[2*n] === a.vorher && b[2*n+1] === a.nachher); });
    pruef('Starten und Drucken zugleich: ein Lauf, Bilder gehoeren zum ausgewerteten Set', passt);
    // Bilder: ohne Farbe, Papier weiss, Objekt gross genug (dunkle oder veraenderte Punkte gegen den leeren Wuerfel)
    const bild = await p.evaluate(async () => {
      const D = window.NCWikiRaumDebug, lies = async src => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
      const leer = await lies(D.zeichne({ kugeln: [{ c: [0,0,0], r: 0.001 }] }, [[1,0,0],[0,1,0],[0,0,1]])); let bunt = 0, ecke = 255; const anteil = [];
      const wuerfel = (() => { let n = 0; for (let i = 0; i < leer.length; i += 4) if (leer[i] < 250) n++; return n; })();
      for (const a of D.set) for (const src of [a.vorher, a.nachher]){ const d = await lies(src); let n = 0; ecke = Math.min(ecke, d[0], d[d.length - 4]);
        for (let i = 0; i < d.length; i += 4){ bunt = Math.max(bunt, Math.abs(d[i]-d[i+1]), Math.abs(d[i+1]-d[i+2])); if (Math.abs(d[i] - leer[i]) > 12) n++; } anteil.push(n / wuerfel); }
      return { bunt, ecke, wuerfel: wuerfel / (leer.length / 4), klein: Math.min(...anteil) };
    });
    pruef('Bilder nur in Grau, Papier weiss, Wuerfel gross im Bild, Objekt gut sichtbar', bild.bunt <= 10 && bild.ecke >= 250 && bild.wuerfel > 0.6 && bild.klein > 0.1, JSON.stringify(bild));
    // Code erneut eingeben: dasselbe Set, auch mit anderer Stufe im Feld
    const eins = await p.evaluate(() => ({ code: window.NCWikiRaumDebug.code, set: JSON.stringify(window.NCWikiRaumDebug.set.map(a => [a.optionen, a.loesung, a.objekt])) }));
    await p.click('#rg-fertig'); await p.click('#rg-nochmal');
    pruef('Knoepfe danach wieder frei und beschriftet wie vorher', await texte() === vorher, await texte());
    await p.selectOption('#rg-stufe', 'schwer'); await p.fill('#rg-code-ein', String(eins.code)); await p.evaluate(() => { window.NCWikiRaumStart = 5; });
    await p.click('#rg-los'); await p.waitForSelector('#rg-phase:not([hidden])', { timeout: 120000 });
    const zwei = await p.evaluate(() => ({ code: window.NCWikiRaumDebug.code, set: JSON.stringify(window.NCWikiRaumDebug.set.map(a => [a.optionen, a.loesung, a.objekt])) }));
    pruef('Code erneut eingegeben: dieselben Aufgaben', eins.code === zwei.code && eins.set === zwei.set && (await p.textContent('#rg-code-anzeige')).includes(String(eins.code)), eins.code + ' / ' + zwei.code);
    pruef('keine JS-Fehler', js.length === 0, js.join(' | '));
    await ctx.close();
  }, async () => {
    // Grafikkontext geht verloren: neuer Zeichner, Bild nicht schwarz
    const { ctx, p, js } = await neu();
    await p.addInitScript(() => { const alt = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(art, o){ const g = alt.call(this, art, o); if (art === 'webgl' && g) (window.__gl = window.__gl || []).push(g); return g; }; });
    await p.goto(B + '/alpha/', { waitUntil: 'networkidle' });
    const r = await p.evaluate(async () => {
      const D = window.NCWikiRaumDebug, k = { kugeln: [{ c: [0,0,0], r: 0.5 }] }, E = [[1,0,0],[0,1,0],[0,0,1]];
      const eins = D.zeichne(k, E); window.__gl[0].getExtension('WEBGL_lose_context').loseContext();
      const zwei = D.zeichne(k, E); const i = new Image(); i.src = zwei || ''; await i.decode().catch(() => {});
      const c = document.createElement('canvas'); c.width = c.height = 440; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
      return { da: !!eins && !!zwei, ecke: g.getImageData(2, 2, 1, 1).data[0], zeichner: window.__gl.length };
    });
    pruef('Grafikkontext verloren: neuer Zeichner, Bild ist wieder da', r.da && r.ecke > 250 && r.zeichner === 2, JSON.stringify(r));
    pruef('keine JS-Fehler', js.length === 0, js.join(' | '));
    await ctx.close();
  }, async () => {
    const { ctx, p, js } = await neu();
    await p.addInitScript(() => { const alt = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(art, o){ return /webgl/.test(art) ? null : alt.call(this, art, o); }; });
    await p.goto(B + '/alpha/', { waitUntil: 'networkidle' });
    await p.click('#rg-los'); await p.waitForSelector('#rg-fehler:not([hidden])', { timeout: 20000 });
    pruef('Ohne WebGL: Meldung, Knoepfe wieder frei', /WebGL/.test(await p.textContent('#rg-fehler')) && await p.$$eval('#rg-los, #rg-drucken', k => k.every(x => !x.disabled)));
    pruef('keine JS-Fehler', js.length === 0, js.join(' | '));
    await ctx.close();
  }];
  await Promise.all(faelle.map(f => f()));
}

console.log('\n=== Bedienung, Auswertung und Druck (DE/FR/IT) ===');
await Promise.all([['de', ''], ['fr', '/fr'], ['it', '/it']].map(async ([lang, vorsatz]) => {
  const { ctx, p, js } = await neu();
  await p.goto(B + vorsatz + '/alpha/', { waitUntil: 'networkidle' });
  await p.evaluate(() => { window.NCWikiRaumStart = 4242; });
  await p.click('#rg-los');
  await p.waitForSelector('#rg-phase:not([hidden])', { timeout: 120000 });
  const n = await p.$$eval('#rg-aufgaben .rg-aufgabe', e => e.length);
  pruef(`${lang}: 18 Aufgaben mit je 2 Bildern und 5 Antworten`, n === 18
    && await p.$$eval('#rg-aufgaben .rg-bild', e => e.length) === 36
    && await p.$$eval('#rg-aufgaben input[type=radio]', e => e.length) === 90);
  pruef(`${lang}: Uhr laeuft (10 Minuten)`, /^(10:00|9:5\d)$/.test((await p.textContent('#rg-uhr')).trim()), await p.textContent('#rg-uhr'));
  // die ersten 10 richtig, die naechsten 5 falsch, 3 leer
  const loes = await p.evaluate(() => window.NCWikiRaumDebug.set.map(a => a.loesung));
  for (let i = 0; i < 15; i++){
    const w = i < 10 ? loes[i] : 'ABCDE'.replace(loes[i], '')[0];
    await p.check(`#rg-aufgaben input[name="rg-a${i}"][value="${w}"]`);
  }
  await p.click('#rg-fertig');
  const punkte = await p.textContent('#rg-punkte');
  pruef(`${lang}: Auswertung 10 von 18`, /10\D+18/.test(punkte), punkte);
  pruef(`${lang}: richtig/falsch markiert`, await p.$$eval('#rg-loesungen .rg-ok', e => e.length) === 10
    && await p.$$eval('#rg-loesungen .rg-nein', e => e.length) === 8);
  await p.evaluate(() => { window.print = () => { window.__gedruckt = (window.__gedruckt || 0) + 1; }; });
  await p.click('#rg-drucken-dieses');
  await p.waitForFunction(() => window.__gedruckt, null, { timeout: 10000 }).catch(() => {});
  const seiten = await p.$$eval('#ems-druck .ems-seite', e => e.length);
  pruef(`${lang}: Druck: 6 Heftseiten + grosser Antwortbogen + Loesungen + Schluessel`, seiten === 9
    && await p.$$eval('#ems-druck .ems-seite-gross', e => e.length) === 2, seiten);
  pruef(`${lang}: Druck: 36 Bilder im Heft`, await p.$$eval('#ems-druck .rg-druck-aufgabe img', e => e.length) === 36);
  const deutsch = lang !== 'de' && /Aufgabe|Ausgangslage|Bewegungen|Richtig/.test(await p.textContent('#rg-wurzel'));
  pruef(`${lang}: keine deutschen Reste`, !deutsch);
  pruef(`${lang}: keine JS-Fehler`, js.length === 0, js.join(' | '));
  await ctx.close();
}));

console.log(`\n==== ${ok} bestanden, ${fail} nicht ====`);
await b.close();
process.exit(fail ? 1 : 0);
