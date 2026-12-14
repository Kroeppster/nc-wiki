/*
 * ============================================================================
 * PRUEFSTAND FUER DEN FIGUREN-GENERATOR (Alpha-Seite)
 * ============================================================================
 *   ~/bin/hugo --minify && (Server auf public/, Port 8123)
 *   node scripts/figuren-generator-pruefen.mjs
 *
 * Prueft einen Durchlauf des Generators auf «Figuren & Fakten lernen» und danach - in vielen
 * Wiederholungen - die einzige Eigenschaft, die man nur MESSEN kann:
 * ob sich zwei Buchstaben derselben Figur beruehren.
 *
 * WARUM DIE WIEDERHOLUNGEN. Der Generator wuerfelt jedes Mal neu. Ein
 * Bildschirmfoto zeigt genau einen Wurf; eine Schwaeche, die jede fuenfte
 * Figur trifft, kann darauf fehlen. Genau das ist passiert: Im ersten Entwurf
 * sass der Buchstabe im SCHWERPUNKT seines Feldes, und bei einem duennen,
 * gebogenen Streifen liegt der fast auf der Kante - gemessen ueberlappten 47
 * von 216 Figuren, auf dem ersten Foto sah man drei. Seit der Abstandskarte
 * (der Buchstabe steht an der Stelle, die am tiefsten im Feld steckt) sind es
 * null; steigt die Zahl wieder, ist dort etwas kaputtgegangen.
 *
 * ZWEI FALLEN:
 *  1. window.print() blockiert den Lauf - wird durch einen Zaehler ersetzt.
 *  2. Fuer einen zweiten Durchgang die Seite NEU LADEN. Waehrend ein
 *     Durchlauf laeuft, ist das Startformular ausgeblendet, und das Skript
 *     wartet dann 30 Sekunden auf ein Feld, das niemand sehen kann.
 * ============================================================================
 */
import pw from './playwright.mjs';
const { chromium } = pw;
const ADRESSE = (process.env.ADRESSE || 'http://127.0.0.1:8123') + '/ems/uebungsaufgaben/figuren-fakten-lernen/';
const RUNDEN = Number(process.env.RUNDEN || 12);
const b = await chromium.launch();
let ok = 0, fail = 0;
const pruef = (n, c, i = '') => { if (c) { ok++; console.log('  OK    ' + n); } else { fail++; console.log('  FEHLT ' + n + '  ' + i); } };
const ctx = await b.newContext({ viewport: { width: 1200, height: 1000 } });
await ctx.addInitScript(() => { try { localStorage.setItem('alpha-notice-seen', '1'); localStorage.setItem('cookie-consent', 'accepted'); } catch (e) {} });
const p = await ctx.newPage(); const js = [];
p.on('pageerror', e => { if (!/PagefindUI/.test(String(e.message))) js.push(String(e.message).slice(0, 120)); });
await p.addInitScript(() => { window.__gedruckt = 0; window.print = function () { window.__gedruckt++; }; });
await p.goto(ADRESSE, { waitUntil: 'networkidle' });

console.log('=== Ein Durchlauf ===');
pruef('Alpha-Seite erreichbar', (await p.title()).length > 0);
pruef('Generator vorhanden', !!(await p.$('#lg-wurzel')));
// Seit Oktober 2026 im Lern-Generator: nur Figuren anhaken
await p.uncheck('#lg-mit-fakten');

// Die Vorgabezeiten kommen aus data/testablauf.yaml. Die Pause ist die ECHTE
// Luecke zwischen Einpraegen und Reproduktion (Fakten einpraegen 6 +
// Textverstaendnis 45 = 51), nicht eine bequeme kurze Pause.
const vor = await p.evaluate(() => ({
  l: +document.getElementById('lg-figuren-lernen').value,
  p: +document.getElementById('lg-pause').value,
  a: +document.getElementById('lg-figuren-abfrage').value }));
pruef('Vorgabe: Einpraegen 4 Min', vor.l === 4, String(vor.l));
pruef('Vorgabe: Abfrage 5 Min', vor.a === 5, String(vor.a));
pruef('Vorgabe: echte Pause (51 Min)', vor.p === 51, String(vor.p));

await p.fill('#lg-figuren-lernen', '1'); await p.fill('#lg-pause', '0'); await p.fill('#lg-figuren-abfrage', '9');
await p.click('#lg-los'); await p.waitForSelector('#lg-phase:not([hidden])', { timeout: 60000 }); await p.waitForTimeout(2500);
const lern = await p.evaluate(() => {
  // Nur das Raster - im Anleitungskasten darueber stehen zwei Beispielfiguren.
  const svgs = [...document.querySelectorAll('#lg-blatt .fig-raster .fig-svg')];
  return { anzahl: svgs.length,
    schwarzProFigur: svgs.map(s => [...s.querySelectorAll('path[fill="#000"]')].length),
    clipIds: new Set([...document.querySelectorAll('clipPath')].map(c => c.id)).size,
    clipGesamt: document.querySelectorAll('clipPath').length };
});
pruef('18 Figuren', lern.anzahl === 18, String(lern.anzahl));
pruef('je genau ein schwarzes Feld', lern.schwarzProFigur.every(n => n === 1), JSON.stringify([...new Set(lern.schwarzProFigur)]));
// Gleiche Clip-Kennung = der Clip der einen Figur greift auf die andere zu,
// und die Trennlinien ragen aus der Form heraus. Genau das war der erste Bug.
pruef('Clip-Kennungen eindeutig', lern.clipIds === lern.clipGesamt, `${lern.clipIds}/${lern.clipGesamt}`);
// Format wie im Testheft: Ueberschrift, Kasten mit Beispielfigur, STOPP.
const heft = await p.evaluate(() => {
  const b = document.getElementById('lg-blatt'), k = b.querySelector('.ems-kasten');
  const bsp = [...k.querySelectorAll('.fig-svg')];
  const schwarz = bsp[0] ? [...bsp[0].querySelectorAll('g > path[fill]')].findIndex(e => e.getAttribute('fill') === '#000') : -1;
  return { kopf: b.querySelector('.ems-kopf').textContent, beispiele: bsp.length, schwarz,
    buchstaben: bsp[1] ? [...bsp[1].querySelectorAll('text')].map(t => t.textContent).join('') : '',
    loesung: (k.textContent.match(/Lösung wäre dann \(([A-E])\)/) || [])[1], stopp: !!b.querySelector('.ems-marke-stopp') };
});
pruef('Ueberschrift wie im Heft', /Figuren lernen \(Einprägephase\)\s*Lernzeit: 1 Minute$/.test(heft.kopf), heft.kopf);
pruef('Anleitung mit Beispielfigur (schwarz) und abgefragter Fassung (A-E)', heft.beispiele === 2 && heft.schwarz >= 0 && heft.buchstaben === 'ABCDE', JSON.stringify(heft));
pruef('"Die Loesung waere dann (X)" nennt das schwarze Feld der Beispielfigur', heft.loesung === 'ABCDE'[heft.schwarz], JSON.stringify(heft));
pruef('STOPP am Ende', heft.stopp);

await p.click('#lg-weiter'); await p.waitForTimeout(800);
const ab = await p.evaluate(() => {
  const felder = [...document.querySelectorAll('#lg-blatt .fig-feld')];
  return { anzahl: felder.length, nummern: felder.map(f => f.querySelector('.fig-nr').textContent).join(' '),
    buchstabenProFigur: felder.map(f => [...f.querySelectorAll('text')].map(t => t.textContent).join('')),
    wahl: felder.map(f => f.querySelectorAll('input[type=radio]').length),
    schwarz: [...document.querySelectorAll('#lg-blatt path[fill="#000"]')].length };
});
pruef('18 Aufgaben', ab.anzahl === 18, String(ab.anzahl));
pruef('nummeriert 1) bis 18), zeilenweise', ab.nummern === Array.from({ length: 18 }, (_, i) => (i + 1) + ')').join(' '), ab.nummern);
pruef('jede Figur zeigt A-E', ab.buchstabenProFigur.every(s => s === 'ABCDE'), JSON.stringify([...new Set(ab.buchstabenProFigur)]).slice(0, 60));
pruef('je 5 Auswahlfelder', ab.wahl.every(n => n === 5), JSON.stringify([...new Set(ab.wahl)]));
// In der Abfrage darf nichts schwarz sein - sonst waere die Loesung zu sehen.
pruef('in der Abfrage ist NICHTS schwarz', ab.schwarz === 0, String(ab.schwarz));

await p.evaluate(() => { document.querySelectorAll('#lg-blatt input[type=radio][value="0"]').forEach(r => { r.checked = true; }); });
await p.click('#lg-weiter'); await p.waitForTimeout(700);
const erg = await p.evaluate(() => ({ text: document.getElementById('lg-punkte').textContent,
  richtig: document.querySelectorAll('#lg-loesungen .fg-ist-richtig').length,
  buchstaben: [...document.querySelectorAll('#lg-loesungen .fg-ist-richtig')].map(e => e.textContent.trim()[0]).join('') }));
pruef('Auswertung erscheint', /\d+\s*von\s*18/.test(erg.text), erg.text);
pruef('genau 18 Loesungen markiert', erg.richtig === 18, String(erg.richtig));

await p.click('#lg-drucken-ende'); await p.waitForTimeout(600);
const dr = await p.evaluate(() => { const d = document.getElementById('ems-druck');
  return { seiten: d.querySelectorAll('.ems-seite').length, svgs: d.querySelectorAll('.fig-svg').length,
    zellen: d.querySelectorAll('.ems-fl-figur').length, nummern: d.querySelectorAll('.ems-fl-nr').length,
    gross: d.querySelectorAll('.ems-seite-gross').length,
    leerSchwarz: d.querySelectorAll('.ems-seite:nth-child(5) rect[width="9.12"][fill="#000"]').length,
    loesungen: [...d.querySelectorAll('.ems-loesung b')].map(e => e.textContent).join(''),
    // Loesungsschluessel auf dem grossen Bogen (ems-heft.html: grosserBogen):
    // die schwarzen Kaestchen der Spalte «Figuren lernen» (91-108, unten links Mitte)
    schluessel: [...d.querySelectorAll('.ems-seite:nth-child(7) rect[width="9.12"][fill="#000"]')]
      .map(r => ({ x: +r.getAttribute('x'), y: +r.getAttribute('y') })).sort((a, b) => a.y - b.y)
      .map(r => (r.x > 174.48 && r.x < 298.32 && r.y > 500) ? 'ABCDE'[Math.round((r.x - 174.48 - 26.4) / 20.82)] : '?').join('') }; });
pruef('Druck: sieben Heftseiten (mit grossem Antwortbogen und Schluessel)', dr.seiten === 7, String(dr.seiten));
pruef('Druck: 38 Figuren (2 Beispiele + 18 + 18) auf festen Plaetzen', dr.svgs === 38 && dr.zellen === 36 && dr.nummern === 18, JSON.stringify(dr));
pruef('Druck: grosser Antwortbogen leer + Schluessel', dr.gross === 2 && dr.leerSchwarz === 0, JSON.stringify([dr.gross, dr.leerSchwarz]));
pruef('Druck: Loesungsblatt = Auswertung am Bildschirm', dr.loesungen === erg.buchstaben, dr.loesungen + ' / ' + erg.buchstaben);
pruef('Druck: Loesungsschluessel = Loesungsblatt', dr.schluessel === dr.loesungen, dr.schluessel + ' / ' + dr.loesungen);
await p.emulateMedia({ media: 'print' });
await p.pdf({ path: (process.env.ABLAGE || '/tmp') + '/figuren-set.pdf', preferCSSPageSize: true, printBackground: true });
await p.emulateMedia({ media: 'screen' });
{
  const { execSync } = await import('node:child_process');
  const info = JSON.parse(execSync('python3 -c "import pymupdf,json,sys;d=pymupdf.open(sys.argv[1]);print(json.dumps({\'masse\':[[round(s.rect.width),round(s.rect.height)] for s in d],\'texte\':[s.get_text() for s in d]}))" '
    + (process.env.ABLAGE || '/tmp') + '/figuren-set.pdf').toString());
  pruef('PDF: sieben A4-Seiten', info.masse.length === 7 && info.masse.every(m => m[0] === 595 && m[1] === 842), JSON.stringify(info.masse));
  pruef('PDF: Teil A Einpraegephase, Teil B Reproduktionsphase, Antwortbogen, Loesungen',
    /Testteil A/.test(info.texte[0]) && /Einprägephase/.test(info.texte[0]) && /STOPP/.test(info.texte[1])
    && /Testteil B/.test(info.texte[2]) && /Reproduktionsphase/.test(info.texte[2]) && /18\)/.test(info.texte[3])
    && /Cognome/.test(info.texte[4]) && /Figuren lernen/.test(info.texte[4]) && /Lösungen/.test(info.texte[5])
    && /Lösungsschlüssel/.test(info.texte[6]));
}
await p.evaluate(() => window.dispatchEvent(new Event('afterprint')));

// Schwierigkeitsstufen: «mittel» ist vorgewaehlt; die Stufe steht im Kopf
// (ausser bei «mittel»), und der Stil kommt ohne Notbehelf auf 18 Figuren -
// sonst faellt die Serie still auf gewoehnliche Figuren zurueck.
console.log('\n=== Schwierigkeitsstufen ===');
await p.reload({ waitUntil: 'networkidle' }); await p.uncheck('#lg-mit-fakten');
pruef('Vorgabe: Stufe mittel', await p.inputValue('#lg-figuren-stufe') === 'mittel');
for (const [stufe, wort] of [['leicht', 'leicht'], ['schwer', 'schwer']]) {
  await p.reload({ waitUntil: 'networkidle' }); await p.uncheck('#lg-mit-fakten');
  await p.selectOption('#lg-figuren-stufe', stufe);
  await p.click('#lg-los'); await p.waitForSelector('#lg-phase:not([hidden])', { timeout: 60000 });
  const s = await p.evaluate(() => ({ kopf: document.querySelector('#lg-blatt .ems-kopf').textContent, serie: window.NCWikiFigurenSerie }));
  pruef(`Stufe ${stufe}: steht im Kopf`, s.kopf.includes('(Einprägephase) (' + wort + ')'), s.kopf);
  pruef(`Stufe ${stufe}: Familie passt`, s.serie.stufe === stufe && (stufe === 'schwer') === (s.serie.familie === 'kiesel'), JSON.stringify(s.serie));
}
// 40 Serien je Stufe, mindestens 34 (85 %) ohne Notbehelf. Frueher 9 von 10:
// «leicht» schafft rund 97 % - mit nur 10 Serien schlug die Pruefung dann in
// etwa jeder 30. Nacht rein zufaellig fehl (Dezember 2026).
const voll = await p.evaluate(() => { const r = {};
  for (const st of ['leicht', 'mittel', 'schwer']) { window.NCWikiFiguren.stufeSetzen(st); let n = 0;
    for (let i = 0; i < 40; i++) { window.NCWikiFiguren.neu(); if (window.NCWikiFigurenSerie.voll === 18) n++; } r[st] = n; }
  window.NCWikiFiguren.stufeSetzen('mittel'); return r; });
pruef('jede Stufe: mindestens 34 von 40 Serien ohne Notbehelf', Object.values(voll).every(n => n >= 34), JSON.stringify(voll));

console.log(`\n=== Buchstaben-Abstaende ueber ${RUNDEN} Runden ===`);
let schlimmste = 0, faelle = 0, figuren = 0, abgeschnitten = 0, knappste = 99;
for (let runde = 0; runde < RUNDEN; runde++) {
  await p.reload({ waitUntil: 'networkidle' }); await p.uncheck('#lg-mit-fakten');
  await p.selectOption('#lg-figuren-stufe', ['mittel', 'leicht', 'schwer'][runde % 3]);
  await p.fill('#lg-figuren-lernen', '1'); await p.fill('#lg-pause', '0'); await p.fill('#lg-figuren-abfrage', '9');
  await p.click('#lg-los'); await p.waitForSelector('#lg-phase:not([hidden])', { timeout: 60000 }); await p.waitForTimeout(400);
  await p.click('#lg-weiter'); await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const raus = [];
    document.querySelectorAll('#lg-blatt .fig-feld svg').forEach(svg => {
      const t = [...svg.querySelectorAll('text')].map(e => e.getBoundingClientRect());
      let max = 0;
      for (let a = 0; a < t.length; a++) for (let d = a + 1; d < t.length; d++) {
        const ux = Math.min(t[a].right, t[d].right) - Math.max(t[a].left, t[d].left);
        const uy = Math.min(t[a].bottom, t[d].bottom) - Math.max(t[a].top, t[d].top);
        if (ux > 0 && uy > 0) max = Math.max(max, Math.min(ux, uy));
      }
      // Ragt der Umriss (samt halber Strichbreite) aus dem Ausschnitt, ist
      // die Figur am Bildschirm abgeschnitten (Rueckmeldung Oktober 2026).
      const umr = svg.querySelector(':scope > path');
      const b = umr.getBBox(), h = parseFloat(umr.getAttribute('stroke-width')) / 2;
      const v = svg.viewBox.baseVal;
      const luft = Math.min(b.x - h - v.x, b.y - h - v.y, v.x + v.width - (b.x + b.width + h), v.y + v.height - (b.y + b.height + h));
      raus.push([max, luft]);
    });
    return raus;
  });
  r.forEach(([v, luft]) => { figuren++; if (v > 0) { faelle++; schlimmste = Math.max(schlimmste, v); }
    knappste = Math.min(knappste, luft); if (luft < 0) abgeschnitten++; });
}
console.log(`    ${figuren} Figuren, ${faelle} mit sich beruehrenden Buchstaben, groesste Ueberlappung ${schlimmste.toFixed(1)} px`);
pruef('keine sich beruehrenden Buchstaben', faelle === 0, `${faelle}/${figuren}`);
pruef('keine Figur am Rand abgeschnitten', abgeschnitten === 0, `${abgeschnitten}/${figuren}, knappster Rand ${knappste.toFixed(1)}`);
pruef('keine JS-Fehler', js.length === 0, js.join(' | '));
console.log(`\n==== ${ok} bestanden, ${fail} nicht ====`);
await b.close();
process.exit(fail ? 1 : 0);
