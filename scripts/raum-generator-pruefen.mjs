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
 *   2. GENAU EINE LOESUNG je Aufgabe: Nur die richtige Pfeilfolge fuehrt zur
 *      Lage rechts, keine der vier anderen; nie zurueck zur Ausgangslage.
 *      Ueber 20 Sets (360 Aufgaben), dazu die Verteilung der Loesungen A-E.
 *   3. BEDIENUNG in DE/FR/IT: Set erzeugen, Bilder da, Antworten waehlen,
 *      Auswertung zaehlt richtig, Druck baut Heft + Antwortbogen + Loesungen.
 *   4. STUFEN UND BAUARTEN: leicht/mittel/schwer erzeugen je ein Set; alle
 *      alle zehn Bauarten kommen vor, Bilder ohne Farbe, «schwer» nie eine Antwort, die sich
 *      aufhebt; jede falsche Antwort sieht am Objekt nachgerechnet sichtbar
 *      anders aus als die richtige (keine Symmetrie-Doppeldeutigkeit).
 *   5. Keine JavaScript-Fehler.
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
        const i = (y * c.width + x) * 4; // Kugel: deutlich anders als Glas/Hintergrund (0.7-0.97)
        if (d[i] < 120){ sx += x; sy += y; n++; } }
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

console.log('\n=== Genau eine Loesung je Aufgabe (20 Sets) ===');
{
  const { ctx, p, js } = await neu();
  await p.goto(B + '/alpha/', { waitUntil: 'networkidle' });
  await p.fill('#rg-zeit', '0');
  const zaehler = { A: 0, B: 0, C: 0, D: 0, E: 0 }; let aufgaben = 0, fehler = [];
  for (let s = 1; s <= 20; s++){
    await p.evaluate(n => { window.NCWikiRaumStart = n; }, s * 7919);
    await p.click('#rg-los');
    await p.waitForSelector('#rg-phase:not([hidden])', { timeout: 120000 });
    const r = await p.evaluate(() => {
      const D = window.NCWikiRaumDebug, EINS = [[1,0,0],[0,1,0],[0,0,1]], f = [];
      D.set.forEach((a, n) => {
        const ziel = D.folge(a.optionen[D.BST.indexOf(a.loesung)]);
        const treffer = a.optionen.filter(o => D.gleich(D.folge(o), ziel)).length;
        const namen = new Set(a.optionen.map(o => o.join('')));
        if (treffer !== 1) f.push(`Aufgabe ${n + 1}: ${treffer} passende Antworten`);
        if (D.gleich(ziel, EINS)) f.push(`Aufgabe ${n + 1}: Loesung fuehrt zur Ausgangslage`);
        if (namen.size !== 5) f.push(`Aufgabe ${n + 1}: doppelte Antwort`);
        if (a.optionen.filter(o => D.gleich(D.folge(o), EINS)).length > 1) f.push(`Aufgabe ${n + 1}: mehr als eine Antwort, die sich aufhebt`);
        if (!/^data:image\/jpeg/.test(a.vorher) || !/^data:image\/jpeg/.test(a.nachher) || a.vorher === a.nachher) f.push(`Aufgabe ${n + 1}: Bilder fehlen oder gleich`);
      });
      return { loesungen: D.set.map(a => a.loesung), f };
    });
    r.loesungen.forEach(l => zaehler[l]++); aufgaben += r.loesungen.length; fehler = fehler.concat(r.f);
    await p.click('#rg-fertig'); await p.click('#rg-nochmal');
  }
  pruef(`${aufgaben} Aufgaben: je genau eine richtige Antwort, Bilder da`, aufgaben === 360 && fehler.length === 0, fehler.slice(0, 5).join(' | '));
  const anteile = Object.values(zaehler).map(n => n / aufgaben);
  pruef('Loesungen ungefaehr gleich auf A-E verteilt (je 12-28 %)', anteile.every(a => a > 0.12 && a < 0.28), JSON.stringify(zaehler));
  pruef('keine JS-Fehler', js.length === 0, js.join(' | '));
  await ctx.close();
}

console.log('\n=== Stufen, Bauarten, keine gleich aussehenden Antworten ===');
{
  const { ctx, p, js } = await neu();
  await p.goto(B + '/alpha/', { waitUntil: 'networkidle' });
  await p.fill('#rg-zeit', '0');
  const arten = {};
  for (const stufe of ['leicht', 'mittel', 'schwer']){
    const fehler = [];
    for (let s = 1; s <= 4; s++){
      await p.selectOption('#rg-stufe', stufe);
      await p.evaluate(n => { window.NCWikiRaumStart = n; }, s * 104729 + stufe.length);
      await p.click('#rg-los');
      await p.waitForSelector('#rg-phase:not([hidden])', { timeout: 120000 });
      const r = await p.evaluate(stufe => {
        const D = window.NCWikiRaumDebug, EINS = [[1,0,0],[0,1,0],[0,0,1]], f = [], arten = [];
        const proben = []; let z = 12345;
        const zz = () => { z ^= z << 13; z ^= z >>> 17; z ^= z << 5; return ((z >>> 0) % 100000) / 100000; };
        for (let i = 0; i < 1500; i++){ const q = [zz()*2-1, zz()*2-1, zz()*2-1]; if (q[0]*q[0]+q[1]*q[1]+q[2]*q[2] <= 1) proben.push(q); }
        D.set.forEach((a, n) => {
          arten.push(a.objekt.art);
          const ziel = D.folge(a.optionen[D.BST.indexOf(a.loesung)]), L = a.lage, T = D.transp;
          const abst = X => D.unterschied(a.objekt, D.mal(T(L), D.mal(T(ziel), D.mal(X, L))), proben);
          if (abst(EINS) < 0.025) f.push(`${n + 1}: nachher fast wie vorher`);
          a.optionen.forEach(o => { if (!D.gleich(D.folge(o), ziel) && abst(D.folge(o)) < 0.025) f.push(`${n + 1}: ${o.join('')} sieht gleich aus wie die Loesung`); });
          if (stufe === 'schwer' && a.optionen.some(o => D.gleich(D.folge(o), EINS))) f.push(`${n + 1}: schwer mit Antwort, die sich aufhebt`);
          if (a.optionen.filter(o => D.gleich(D.folge(o), ziel)).length !== 1) f.push(`${n + 1}: nicht genau eine Loesung`);
        });
        return { f, arten };
      }, stufe);
      r.arten.forEach(a => { arten[a] = (arten[a] || 0) + 1; });
      fehler.push(...r.f);
      await p.click('#rg-fertig'); await p.click('#rg-nochmal');
    }
    pruef(`${stufe}: 72 Aufgaben, je genau eine Loesung, keine gleich aussehende Antwort`, fehler.length === 0, fehler.slice(0, 5).join(' | '));
  }
  // Keine Farben: wie im Testheft nur Graustufen (Dezember 2026). Die Bilder des
  // letzten Sets Pixel fuer Pixel: R, G und B duerfen kaum voneinander abweichen.
  const bunt = await p.evaluate(async () => {
    let max = 0;
    for (const a of window.NCWikiRaumDebug.set) for (const src of [a.vorher, a.nachher]){
      const img = new Image(); img.src = src; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      for (let i = 0; i < d.length; i += 4) max = Math.max(max, Math.abs(d[i]-d[i+1]), Math.abs(d[i+1]-d[i+2]), Math.abs(d[i]-d[i+2]));
    }
    return max;
  });
  pruef('Bilder ohne Farbe (nur Graustufen wie im Heft)', bunt <= 10, 'groesste Farbabweichung ' + bunt);
  pruef('alle zehn Bauarten kommen vor', ['gegenstand', 'bauwerk', 'buchstaben', 'kugeln', 'schlauch', 'kristall', 'ringe', 'molekuel', 'kloetze', 'spritzer'].every(a => arten[a] > 0), JSON.stringify(arten));
  pruef('keine JS-Fehler', js.length === 0, js.join(' | '));
  await ctx.close();
}

console.log('\n=== Bedienung, Auswertung und Druck (DE/FR/IT) ===');
for (const [lang, vorsatz] of [['de', ''], ['fr', '/fr'], ['it', '/it']]){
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
}

console.log(`\n==== ${ok} bestanden, ${fail} nicht ====`);
await b.close();
process.exit(fail ? 1 : 0);
