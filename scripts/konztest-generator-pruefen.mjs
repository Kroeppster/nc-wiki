/**
 * Prueft den Konztest-Generator (layouts/partials/bausteine/konztest-generator.html,
 * assets/js/bausteine/konztest-generator.js) auf der Alpha-Seite:
 *   1. ZEICHEN UND REGELN: in jeder Familie keine zwei gleichen Zeichnungen;
 *      jede Regel hat Ziele und Nicht-Ziele; in einem erzeugten Test ist
 *      jede Zeile 40 Zeichen, davon genau 10 Ziele, nie dreimal dasselbe
 *      Zeichen hintereinander.
 *   2. CODE: derselbe Code ergibt denselben Test, ein anderer einen anderen.
 *      Jedes Ziel wird aus der Regel nachgerechnet (auch die Regeln mit dem
 *      naechsten Zeichen); jede Regel kommt vor.
 *   3. ZAEHLUNG wie im Test: richtig - falsch - ausgelassen vor der letzten
 *      Markierung (an einem gebauten Beispiel nachgerechnet).
 *   4. BEDIENUNG in DE/FR/IT: starten, Zeichen antippen (und wieder weg),
 *      auswerten; Druck mit Anleitung, Testseite (alle Zeichen in Magenta im
 *      Raster der echten Konztests) und Loesungsblatt; keine JS-Fehler.
 *   5. KAMERATOOL: das gedruckte PDF jeder Familie als eigenen Konztest in
 *      «Konztest auswerten» hochladen - Raster und alle Ziele werden gelesen.
 *
 *   6. BREITE: Computer 40 Zeichen je Reihe, Tablet 20, Handy 10 - nirgends
 *      seitlich scrollen; gedreht bleiben die Markierungen und die Zaehlung.
 *
 * Aufruf (Seite gebaut, Server auf 8123):  node scripts/konztest-generator-pruefen.mjs
 */
import pw from './playwright.mjs';
const B = process.env.ADRESSE || 'http://127.0.0.1:8123';
let ok = 0, nicht = 0;
function pruef(name, bed, info){ if (bed) { ok++; console.log('  OK    ' + name); } else { nicht++; console.log('  NICHT ' + name + (info ? '  -> ' + info : '')); } }
const browser = await pw.chromium.launch();
async function neu(opt = {}){
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opt });
  await ctx.addInitScript(() => { try { localStorage.setItem('alpha-notice-seen', '1'); localStorage.setItem('cookie-consent', 'accepted'); } catch (e) {} });
  const p = await ctx.newPage(), js = [];
  p.on('pageerror', e => js.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/googletagmanager|ERR_|Failed to load resource/.test(m.text())) js.push(m.text()); });
  return { ctx, p, js };
}

console.log('\n=== Zeichen, Regeln, Code, Zaehlung ===');
{
  const { ctx, p, js } = await neu();
  await p.goto(B + '/alpha/', { waitUntil: 'networkidle' });
  const r = await p.evaluate(() => {
    const D = window.NCWikiKonztestGenDebug, f = [];
    for (const [name, fam] of Object.entries(D.FAMILIEN)){
      const z = fam.zeichen(), svgs = new Set(z.map(s => s.svg));
      if (svgs.size !== z.length) f.push(name + ': gleiche Zeichnungen');
      fam.regeln.forEach(rg => { if (!rg.ziel) return; const n = z.filter(s => rg.ziel(s.e)).length; if (!n || n === z.length) f.push(name + '/' + rg.id + ': ' + n + ' Ziele von ' + z.length); });
      if (!fam.regeln.some(rg => rg.paar) || !fam.regeln.some(rg => rg.ziel)) f.push(name + ': eine Art Regel fehlt');
    }
    const anteile = [], benutzt = {}; let paare = 0;
    for (let code = 1; code <= 40; code++){
      for (const fam of Object.keys(D.FAMILIEN)){
        const t = D.erzeugen(code * 7919, fam, 40);
        if (t.raster.length !== 40 || t.raster.some(zl => zl.length !== 40)) f.push(fam + ' ' + code + ': Raster nicht 40 x 40');
        let n = 0, zi = 0; t.ziele.forEach(zl => zl.forEach(v => { n++; if (v) zi++; }));
        // Ziele unabhaengig aus der Regel nachgerechnet, Zeichen fuer Zeichen
        const rg = D.FAMILIEN[t.familie].regeln.find(x => x.id === t.regel); benutzt[t.regel] = 1; paare += t.paar ? 1 : 0;
        t.raster.forEach((zl, r) => zl.forEach((id, c) => { const e = t.zeichen[id].e, soll = rg.paar ? c < 39 && rg.paar(e, t.zeichen[zl[c + 1]].e) : rg.ziel(e); if (!!soll !== t.ziele[r][c]) f.push(t.regel + ' ' + code + ': Ziel falsch ' + r + '/' + c); }));
        anteile.push(zi / n);
        if (t.ziele.some(zl => zl.filter(v => v).length !== 10)) f.push(fam + ' ' + code + ': nicht 10 Ziele je Zeile');
        if (t.raster.some(zl => zl.some((id, c) => c > 1 && zl[c - 1] === id && zl[c - 2] === id))) f.push(fam + ' ' + code + ': dreimal dasselbe Zeichen');
      }
    }
    const a = D.erzeugen(4711, '', 40), b = D.erzeugen(4711, '', 40), c = D.erzeugen(4712, '', 40);
    // Zaehlung: Ziele der ersten zwei Zeilen markieren, dazu ein falsches, und
    // ein Ziel davor auslassen
    const t = D.erzeugen(99, 'saeule', 40), m = []; let n = 0, ziele = [], andere = [];
    t.ziele.slice(0, 2).forEach(zl => zl.forEach(v => { (v ? ziele : andere).push(n); n++; }));
    ziele.forEach(i => { m[i] = true; }); m[andere[0]] = true; m[ziele[0]] = false;
    const e = D.zaehlen(t, m);
    return { f, paare: paare / anteile.length, fehlt: Object.values(D.FAMILIEN).flatMap(x => x.regeln.map(y => y.id)).filter(x => !benutzt[x]), min: Math.min(...anteile), max: Math.max(...anteile), gleich: JSON.stringify(a.raster) === JSON.stringify(b.raster) && a.regel === b.regel,
      anders: JSON.stringify(a.raster) !== JSON.stringify(c.raster), e, erwartet: { richtig: ziele.length - 1, falsch: 1, ausgelassen: 1 } };
  });
  pruef('keine gleichen Zeichnungen, jede Regel mit Zielen und Nicht-Zielen', r.f.length === 0, r.f.join(' | '));
  pruef('200 Tests: Raster 40 x 40, je Zeile genau 10 Ziele, nie dreimal dasselbe Zeichen', r.f.length === 0 && r.min === 0.25 && r.max === 0.25, r.min + ' - ' + r.max);
  pruef('jede Regel kommt vor, etwa drei von vier Tests mit dem naechsten Zeichen', r.fehlt.length === 0 && r.paare > 0.6 && r.paare < 0.9, r.fehlt.join(' ') + ' ' + r.paare);
  pruef('gleicher Code = gleicher Test, anderer Code = anderer Test', r.gleich && r.anders);
  pruef('Zaehlung: richtig - falsch - ausgelassen', r.e.richtig === r.erwartet.richtig && r.e.falsch === 1 && r.e.ausgelassen === 1
    && r.e.punkte === r.erwartet.richtig - 2, JSON.stringify(r.e) + ' erwartet ' + JSON.stringify(r.erwartet));
  pruef('keine JS-Fehler', js.length === 0, js.join(' | '));
  await ctx.close();
}

console.log('\n=== Bedienung und Druck (DE/FR/IT) ===');
for (const [lang, vorsatz, wort] of [['de', '', 'Markieren Sie'], ['fr', '/fr', 'Marquez'], ['it', '/it', 'Segni']]){
  const { ctx, p, js } = await neu();
  await p.goto(B + vorsatz + '/alpha/', { waitUntil: 'networkidle' });
  await p.evaluate(() => { window.NCWikiKonztestStart = 2024; });
  await p.fill('#kg-zeit', '0');
  await p.click('#kg-los');
  await p.waitForSelector('#kg-phase:not([hidden])');
  const regel = await p.textContent('#kg-regel');
  // Beide Arten Regeln: Hinweis zum naechsten Zeichen nur, wo er hingehoert
  pruef(`${lang}: Hinweis zum naechsten Zeichen nur bei solchen Regeln`, (await p.textContent('#kg-hinweis') !== '') === await p.evaluate(() => window.NCWikiKonztestGenDebug.test.paar));
  pruef(`${lang}: Regel in der Sprache`, regel.startsWith(wort), regel);
  pruef(`${lang}: 1600 Zeichen am Bildschirm`, await p.locator('#kg-feld .kg-z').count() === 1600);
  // die ersten drei Ziele antippen, eines wieder weg
  const ziele = await p.evaluate(() => { const t = window.NCWikiKonztestGenDebug.test, z = []; let n = 0;
    t.ziele.forEach(zl => zl.forEach(v => { if (v && z.length < 3) z.push(n); n++; })); return z; });
  for (const n of ziele) await p.click(`#kg-feld .kg-z[data-n="${n}"]`);
  await p.click(`#kg-feld .kg-z[data-n="${ziele[2]}"]`);
  pruef(`${lang}: Antippen markiert, nochmals tippen nimmt zurueck`, await p.locator('#kg-feld .kg-strich').count() === 2);
  await p.click('#kg-fertig');
  const punkte = await p.textContent('#kg-punkte');
  pruef(`${lang}: Auswertung 2 Punkte`, /^2\b/.test(punkte.trim()), punkte);
  pruef(`${lang}: Ergebnis farbig markiert`, await p.locator('#kg-loesung .kg-ok').count() === 2);
  // Druck
  await p.evaluate(() => { window.print = () => {}; });
  await p.click('#kg-drucken-dieses');
  const d = await p.evaluate(() => {
    const s = [...document.querySelectorAll('#ems-druck .ems-seite')];
    const blatt = s[1] && s[1].querySelector('.kg-blatt'), loes = s[2] && s[2].querySelector('.kg-blatt');
    return { seiten: s.length, zeichen: blatt ? blatt.querySelectorAll('use').length : 0, farbe: blatt ? blatt.style.color : '',
      kaestchen: loes ? loes.querySelectorAll('rect').length : 0, schwarz: loes ? loes.querySelectorAll('rect[fill="#000"]').length : 0,
      ziele: (() => { const t = window.NCWikiKonztestGenDebug.test; let n = 0; t.ziele.forEach(zl => zl.forEach(v => { if (v) n++; })); return n; })(),
      text: s.map(x => x.textContent).join(' ') };
  });
  pruef(`${lang}: Druck: Anleitung, Testseite, Loesungsblatt`, d.seiten === 3, d.seiten);
  pruef(`${lang}: Testseite 1600 Zeichen in Magenta`, d.zeichen === 1600 && /236, 0, 140|ec008c/i.test(d.farbe), d.zeichen + ' ' + d.farbe);
  pruef(`${lang}: Loesungsblatt 1600 Kaestchen, Ziele schwarz`, d.kaestchen === 1600 && d.schwarz === d.ziele, d.kaestchen + ' / ' + d.schwarz + ' von ' + d.ziele);
  if (lang !== 'de') pruef(`${lang}: keine deutschen Reste im Druck`, !/Markieren|Arbeiten Sie|Zeichen|Lösungen|Bearbeitungszeit/.test(d.text), d.text.slice(0, 200));
  // Code wieder eingeben: genau derselbe Test (auch die Familie)
  if (lang === 'de'){
    const vorher = await p.evaluate(() => { const t = window.NCWikiKonztestGenDebug.test; return { code: t.code, raster: JSON.stringify(t.raster), regel: t.regel }; });
    await p.click('#kg-nochmal');
    await p.selectOption('#kg-familie', '');
    await p.evaluate(() => { window.NCWikiKonztestStart = 0; });
    await p.fill('#kg-code-ein', String(vorher.code));
    await p.click('#kg-los'); await p.waitForSelector('#kg-phase:not([hidden])');
    const nachher = await p.evaluate(() => { const t = window.NCWikiKonztestGenDebug.test; return { code: t.code, raster: JSON.stringify(t.raster), regel: t.regel }; });
    pruef('Code wieder eingegeben: derselbe Test', nachher.code === vorher.code && nachher.raster === vorher.raster && nachher.regel === vorher.regel, vorher.code + ' / ' + nachher.code);
  }
  pruef(`${lang}: keine JS-Fehler`, js.length === 0, js.join(' | '));
  await ctx.close();
}
console.log('\n=== Breite: Computer, Tablet, Handy ===');
{
  const messen = p => p.evaluate(() => { const f = document.getElementById('kg-feld'), z = [...f.querySelectorAll('.kg-z')], o = z[0].getBoundingClientRect().top;
    return { reihe: z.filter(g => Math.abs(g.getBoundingClientRect().top - o) < 2).length, px: z[0].querySelector('rect').getBoundingClientRect().width,
      scrollt: f.scrollWidth > f.clientWidth + 1 || document.documentElement.scrollWidth > innerWidth + 1, striche: f.querySelectorAll('.kg-strich').length }; });
  const finger = { isMobile: true, hasTouch: true };
  for (const [name, opt, reihe, min] of [['Computer', {}, 40, 18], ['Tablet', { ...finger, viewport: { width: 820, height: 1180 } }, 20, 27], ['Handy', { ...finger, viewport: { width: 390, height: 844 } }, 10, 25]]){
    const { ctx, p, js } = await neu(opt);
    await p.goto(B + '/alpha/', { waitUntil: 'networkidle' });
    await p.evaluate(() => { window.NCWikiKonztestStart = 2024; });
    await p.fill('#kg-zeit', '0'); await p.click('#kg-los'); await p.waitForSelector('#kg-phase:not([hidden])');
    let m = await messen(p);
    pruef(`${name}: ${reihe} Zeichen je Reihe, gross genug, kein seitliches Scrollen`, m.reihe === reihe && !m.scrollt && m.px >= min, JSON.stringify(m));
    if (name === 'Computer'){
      // Tastatur: drei nach rechts, eine Zeile runter, markieren
      await p.focus('#kg-feld'); await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab');
      for (const t of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowDown', ' ']) await p.keyboard.press(t);
      pruef('Tastatur: Pfeile und Leertaste markieren das Zeichen', await p.locator('#kg-feld .kg-z[data-n="43"].kg-hier .kg-strich').count() === 1 && await p.locator('#kg-feld .kg-strich').count() === 1);
    }
    if (name === 'Handy'){
      const ziele = await p.evaluate(() => { const t = window.NCWikiKonztestGenDebug.test, z = []; let n = 0;
        t.ziele.forEach(zl => zl.forEach(v => { if (v && z.length < 12) z.push(n); n++; })); return z; });
      for (const n of ziele) await p.locator(`#kg-feld .kg-z[data-n="${n}"]`).tap();
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(300);
      m = await messen(p);
      pruef('Handy gedreht: neu umbrochen, 12 Markierungen bleiben', m.reihe === 20 && m.striche === 12 && !m.scrollt, JSON.stringify(m));
      await p.click('#kg-fertig');
      pruef('Handy: 12 Ziele in Folge = 12 Punkte', /^12\b/.test((await p.textContent('#kg-punkte')).trim()), await p.textContent('#kg-punkte'));
    }
    pruef(`${name}: keine JS-Fehler`, js.length === 0, js.join(' | '));
    await ctx.close();
  }
}
console.log('\n=== Gedrucktes PDF in «Konztest auswerten» (eigener Konztest) ===');
// Je Familie: Druck als PDF, auf «Testsimulationen» als eigenen Konztest
// hochladen - das Kameratool muss Raster und alle Ziele genau so lesen.
{
  const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path');
  const ordner = fs.mkdtempSync(path.join(os.tmpdir(), 'kg-'));
  await Promise.all(['fahne', 'saeule', 'waage', 'treppe', 'haus'].map(async (fam, i) => {
    const a = await neu();
    await a.p.goto(B + '/alpha/', { waitUntil: 'networkidle' });
    await a.p.selectOption('#kg-familie', fam); await a.p.selectOption('#kg-art', i % 2 ? 'einzeln' : 'paar');
    await a.p.evaluate(() => { window.NCWikiKonztestStart = 777; window.print = () => {}; });
    await a.p.click('#kg-drucken');
    const ziele = await a.p.evaluate(() => { const t = window.NCWikiKonztestGenDebug.test; return t.ziele.map(zl => zl.map(v => v ? 1 : 0).join('')).join(''); });
    await a.p.emulateMedia({ media: 'print' });
    const pdf = path.join(ordner, fam + '.pdf');
    await a.p.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
    await a.ctx.close();
    const e = await neu();
    await e.p.goto(B + '/ems/testsimulationen/', { waitUntil: 'networkidle' });
    await e.p.selectOption('#kt-testsim', 'eigen');
    await e.p.setInputFiles('#kt-eigen-datei', [pdf]);
    await e.p.waitForFunction(() => { const s = document.getElementById('kt-eigen-status'); return /\(/.test(s.textContent) && !/…/.test(s.textContent) || s.classList.contains('ab-fehler'); }, null, { timeout: 300000 });
    const k = await e.p.evaluate(() => JSON.parse(localStorage.getItem('ncwiki-kt-eigen') || 'null'));
    const anders = k ? [...ziele].filter((v, i) => k.ziele.join('')[i] !== v).length : -1;
    pruef(`${fam}: gelesen, alle 1600 Ziele gleich`, anders === 0, k ? anders + ' anders' : await e.p.textContent('#kt-eigen-status'));
    await e.ctx.close();
  }));
  fs.rmSync(ordner, { recursive: true, force: true });
}
await browser.close();
console.log(`\n==== ${ok} bestanden, ${nicht} nicht ====`);
process.exit(nicht ? 1 : 0);
