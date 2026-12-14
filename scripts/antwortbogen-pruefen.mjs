/*
 * ============================================================================
 * PRUEFSTAND FUER «ANTWORTBOGEN AUSWERTEN» (Alpha-Seite)
 * ============================================================================
 *   ~/bin/hugo --minify && (Server auf public/, Port 8123)
 *   python3 scripts/antwortbogen-testbilder.py /tmp/ab     # braucht pymupdf pillow numpy
 *   node scripts/antwortbogen-pruefen.mjs /tmp/ab
 *
 * Laedt jedes Testbild in den Baustein auf der Seite Testsimulationen und vergleicht, was
 * gelesen wurde, mit den Kreuzen, die antwortbogen-testbilder.py gesetzt
 * hat: ein sauberer Scan und mehrere «Handyfotos» (schraeg, gedreht,
 * kopfueber, quer, Bleistift, Schatten, JPG). Dazu zwei Bilder, die einen
 * Fehler ergeben muessen (Bogen zu klein, gar kein Bogen).
 *
 * Gezaehlt wird streng: Eine falsch gelesene Zeile, die NICHT als unsicher
 * markiert ist, ist ein Fehler - die sieht niemand nach. Eine unsichere
 * Zeile ist erlaubt (sie steht orange da und laesst sich korrigieren), aber
 * mehr als eine Handvoll je Bogen waere laestig.
 * ============================================================================
 */
import pw from './playwright.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const { chromium } = pw;
const ADRESSE = (process.env.ADRESSE || 'http://127.0.0.1:8123') + '/ems/testsimulationen/';
const ORDNER = process.argv[2] || '/tmp/ab';
const erwartet = JSON.parse(readFileSync(join(ORDNER, 'erwartet.json'), 'utf8'));
const MAX_UNSICHER = 6;
const b = await chromium.launch();
let ok = 0, fail = 0;
const pruef = (n, c, i = '') => { if (c) { ok++; console.log('  OK    ' + n); } else { fail++; console.log('  FEHLT ' + n + '  ' + String(i).slice(0, 300)); } };
const ctx = await b.newContext({ viewport: { width: 1200, height: 1000 } });
await ctx.addInitScript(() => { try { localStorage.setItem('alpha-notice-seen', '1'); localStorage.setItem('cookie-consent', 'accepted'); } catch (e) {} });
const p = await ctx.newPage(); const js = [];
p.on('pageerror', e => { if (!/PagefindUI/.test(String(e.message))) js.push(String(e.message).slice(0, 120)); });
await p.goto(ADRESSE, { waitUntil: 'networkidle' });
pruef('Baustein vorhanden', !!(await p.$('#ab-wurzel')));
const jahre = await p.$$eval('#ab-testsim option', o => o.map(x => x.value));
pruef('Testsimulationen 2022 bis 2026 waehlbar', ['2026', '2025', '2024', '2023', '2022'].every(j => jahre.includes(j)), jahre.join(','));
await p.selectOption('#ab-testsim', '2026');
const loesung = await p.evaluate(() => JSON.parse(document.getElementById('ab-daten').textContent)
  .testsimulationen.filter(t => t.jahr === 2026)[0].loesungen.join(''));

for (const [name, e] of Object.entries(erwartet)) {
  if (name.startsWith('_')) continue;
  console.log('\n=== ' + name + ' ===');
  await p.evaluate(() => { document.getElementById('ab-status').textContent = ''; document.getElementById('ab-ergebnis').hidden = true; });
  const t0 = Date.now();
  await p.setInputFiles('#ab-datei', join(ORDNER, name));
  await p.waitForFunction(() => !document.getElementById('ab-ergebnis').hidden
    || document.getElementById('ab-status').classList.contains('ab-fehler'), null, { timeout: 60000 });
  const zeit = Date.now() - t0;
  const r = await p.evaluate(() => ({
    fehler: document.getElementById('ab-status').classList.contains('ab-fehler') ? document.getElementById('ab-status').textContent : null,
    antworten: [...document.querySelectorAll('#ab-zeilen select[data-nr]')].map(s => s.value || '.').join(''),
    unsicher: [...document.querySelectorAll('#ab-zeilen tr')].map(z => z.classList.contains('ab-unsicher')).filter(Boolean).length,
    unsicherNr: [...document.querySelectorAll('#ab-zeilen tr.ab-unsicher select')].map(s => +s.dataset.nr),
    summe: document.getElementById('ab-summe').textContent,
    meldungen: document.getElementById('ab-meldungen').textContent }));
  if (e.fehler) { pruef('Fehlermeldung statt Ergebnis', !!r.fehler, JSON.stringify(r).slice(0, 200)); console.log('        ' + r.fehler); continue; }
  pruef('gelesen (' + zeit + ' ms)', !r.fehler, r.fehler);
  if (r.fehler) continue;
  const falsch = [];
  for (let i = 0; i < 144; i++) if (r.antworten[i] !== e.antworten[i] && !r.unsicherNr.includes(i)) falsch.push((i + 1) + ':' + e.antworten[i] + '->' + r.antworten[i]);
  pruef('keine falsch gelesene Zeile ohne Markierung', falsch.length === 0, falsch.join(' '));
  // Mehrere Markierungen in einer Zeile stehen immer als unsicher da (so will es
  // das Tool: zum Nachsehen). Gezaehlt werden nur die uebrigen.
  // Ebenso Zeilen mit einem wegradierten Strich neben dem deutlichen: die
  // stehen zum Nachsehen da, gezaehlt wird der deutliche.
  const unnoetig = r.unsicherNr.filter(n => !(e.antworten[n] === '*' && r.antworten[n] === '*') && !(e.radiert || []).includes(n));
  pruef('hoechstens ' + MAX_UNSICHER + ' unnoetig unsichere Zeilen (' + unnoetig.length + ')', unnoetig.length <= MAX_UNSICHER,
    unnoetig.map(n => (n + 1) + ':' + e.antworten[n] + '/' + r.antworten[n]).join(' '));
  const soll = [...e.antworten].filter((a, i) => a === loesung[i]).length;
  const ist = +(r.summe.match(/\d+/) || [])[0];
  if (r.antworten === e.antworten) pruef('Punkte stimmen (' + soll + ')', ist === soll, r.summe);
  if (r.meldungen) console.log('        Hinweise: ' + r.meldungen);
}

// Korrigieren: eine Antwort von Hand aendern rechnet die Punkte neu
console.log('\n=== Korrigieren ===');
{
  await p.setInputFiles('#ab-datei', join(ORDNER, 'scan.png'));
  await p.waitForFunction(() => !document.getElementById('ab-ergebnis').hidden, null, { timeout: 60000 });
  const vorher = +(await p.textContent('#ab-summe')).match(/\d+/)[0];
  const nr = await p.evaluate(l => { const s = [...document.querySelectorAll('#ab-zeilen select[data-nr]')]
    .find(s => s.value !== l[+s.dataset.nr]); return s ? +s.dataset.nr : -1; }, loesung);
  await p.selectOption(`#ab-zeilen select[data-nr="${nr}"]`, loesung[nr]);
  const nachher = +(await p.textContent('#ab-summe')).match(/\d+/)[0];
  pruef('Antwort korrigiert -> ein Punkt mehr', nachher === vorher + 1, vorher + ' -> ' + nachher);
  // In einem aufgeklappten Block korrigieren (so wie von Hand): Der Block
  // bleibt offen und der Fokus auf dem Feld - frueher klappte er zu.
  const nr2 = await p.evaluate(l => { const s = [...document.querySelectorAll('#ab-zeilen select[data-nr]')]
    .find(s => s.value !== l[+s.dataset.nr]); if (!s) return -1; s.closest('details').open = true; return +s.dataset.nr; }, loesung);
  if (nr2 < 0) pruef('zweite falsche Antwort zum Korrigieren gefunden', false);
  else {
    await p.focus(`#ab-zeilen select[data-nr="${nr2}"]`);
    await p.selectOption(`#ab-zeilen select[data-nr="${nr2}"]`, loesung[nr2]);
    const danach = await p.evaluate(n => { const s = document.querySelector('#ab-zeilen select[data-nr="' + n + '"]');
      return { offen: s.closest('details').open, fokus: document.activeElement === s,
        ansage: document.getElementById('ab-ansage').textContent === document.getElementById('ab-summe').textContent }; }, nr2);
    pruef('Block bleibt offen, Fokus bleibt auf dem Feld', danach.offen && danach.fokus, JSON.stringify(danach));
    pruef('Ergebnis steht in der Ansage fuer Screenreader', danach.ansage);
  }
  // Unsichere Zeilen: je ein Bildausschnitt darunter, und der Knopf springt
  // von einer zur naechsten (hier ein Foto mit unsicheren Zeilen).
  await p.setInputFiles('#ab-datei', join(ORDNER, 'foto-radiert.jpg'));
  await p.waitForFunction(() => !document.getElementById('ab-ergebnis').hidden, null, { timeout: 60000 });
  const un = await p.evaluate(() => { const z = [...document.querySelectorAll('#ab-zeilen tr.ab-unsicher')];
    const c = [...document.querySelectorAll('#ab-zeilen canvas.ab-ausschnitt')];
    // der Ausschnitt zeigt wirklich Bild (nicht nur Weiss): dunkle Bildpunkte vorhanden
    const dunkel = c.length ? [...c[0].getContext('2d').getImageData(0, 0, c[0].width, c[0].height).data].filter((v, i) => i % 4 === 0 && v < 120).length : 0;
    return { zeilen: z.length, bilder: c.length, breite: c.length ? c[0].width : 0, dunkel, knopf: !document.getElementById('ab-unsicher').hidden }; });
  pruef('je unsichere Zeile ein Bildausschnitt (' + un.zeilen + ')', un.zeilen > 0 && un.bilder === un.zeilen && un.breite > 300 && un.dunkel > 50, JSON.stringify(un));
  if (un.zeilen > 1) {
    await p.click('#ab-naechste');
    const a = await p.evaluate(() => { const e = document.activeElement; return e && e.matches('tr.ab-unsicher select') ? [+e.dataset.nr, e.closest('details').open] : null; });
    await p.click('#ab-naechste');
    const b2 = await p.evaluate(() => { const e = document.activeElement; return e && e.matches('tr.ab-unsicher select') ? [+e.dataset.nr, e.closest('details').open] : null; });
    pruef('Knopf springt zur naechsten unsicheren Zeile und klappt ihren Block auf', !!a && !!b2 && a[1] && b2[1] && a[0] !== b2[0], JSON.stringify([a, b2]));
  }
}
// Eigener Loesungsschluessel (wie aus dem Tool): erst der Bogen, dann der
// Schluessel; Aufgaben ohne Loesung zaehlen nicht mit.
console.log('\n=== Eigener Loesungsschluessel ===');
{
  const sch = erwartet._schluessel, scan = erwartet['scan.png'].antworten;
  const mit = [...sch.loesungen].filter(l => l !== '.').length;
  const soll = [...scan].filter((a, i) => a === sch.loesungen[i]).length;
  await p.selectOption('#ab-testsim', 'eigen');
  pruef('Feld fuer den Schluessel erscheint', await p.isVisible('#ab-schluessel'));
  await p.setInputFiles('#ab-datei', join(ORDNER, 'scan.png'));
  await p.waitForFunction(() => /Lösungsschlüssel|grille de correction|chiave di correzione/i.test(document.getElementById('ab-status').textContent), null, { timeout: 60000 });
  pruef('ohne Schluessel: Bogen gelesen, Hinweis statt Ergebnis', await p.evaluate(() => document.getElementById('ab-ergebnis').hidden));
  for (const datei of sch.dateien) {
    await p.evaluate(() => { document.getElementById('ab-schluessel-status').textContent = ''; });
    await p.setInputFiles('#ab-schluessel-datei', join(ORDNER, datei));
    await p.waitForFunction(() => /\d/.test(document.getElementById('ab-schluessel-status').textContent)
      || document.getElementById('ab-schluessel-status').classList.contains('ab-fehler'), null, { timeout: 60000 });
    const st = await p.textContent('#ab-schluessel-status');
    pruef(datei + ': ' + mit + ' Aufgaben mit Loesung erkannt', st.includes(String(mit)) && !/nicht eindeutig|pas claires|non erano chiare/.test(st), st);
    const summe = await p.textContent('#ab-summe');
    pruef(datei + ': Punkte ' + soll + ' von ' + mit, summe.startsWith(soll + ' ') && new RegExp('\\b' + mit + '\\b').test(summe), summe);
  }
  const ohne = await p.$$eval('#ab-zeilen tr.ab-ohne', z => z.length);
  pruef('Aufgaben ohne Loesung als solche markiert (' + (144 - mit) + ')', ohne === 144 - mit, String(ohne));
  await p.setInputFiles('#ab-schluessel-datei', join(ORDNER, 'kein-bogen.png'));
  await p.waitForFunction(() => document.getElementById('ab-schluessel-status').classList.contains('ab-fehler'), null, { timeout: 60000 });
  pruef('kein Schluessel im Bild -> Meldung', true);
  await p.selectOption('#ab-testsim', '2026');
  pruef('zurueck auf 2026: Feld fuer den Schluessel weg', !(await p.isVisible('#ab-schluessel')));
}
// Eine Uebungsserie: nur die Spalte ihres Untertests zaehlt (Loesungen aus
// data/uebungsserien-loesungen.yaml, nur die der Seitensprache).
console.log('\n=== Uebungsserie (eine Spalte) ===');
{
  const scan = erwartet['scan.png'].antworten;
  const serien = await p.evaluate(() => { const s = document.getElementById('ab-serien'); return s ? JSON.parse(s.textContent) : []; });
  pruef('Serien in der Seite (' + serien.length + ')', serien.length > 50, String(serien.length));
  await p.selectOption('#ab-testsim', 'serie');
  pruef('Auswahl Untertest/Serie erscheint, Schluesselfeld nicht', await p.isVisible('#ab-serie') && !(await p.isVisible('#ab-schluessel')));
  const spalten = await p.$$eval('#ab-serie-untertest option', o => o.map(x => +x.value));
  pruef('alle acht Untertests waehlbar', spalten.length === 8, spalten.join(','));
  await p.setInputFiles('#ab-datei', join(ORDNER, 'scan.png'));
  await p.waitForFunction(() => !document.getElementById('ab-ergebnis').hidden, null, { timeout: 60000 });
  for (const k of [0, 7]) {
    await p.selectOption('#ab-serie-untertest', String(k));
    const i = +(await p.inputValue('#ab-serie-wahl'));
    const s = serien[i], soll = [...s.l].filter((x, n) => scan[k * 18 + n] === x).length;
    const r = await p.evaluate(() => ({ bloecke: document.querySelectorAll('#ab-zeilen details').length,
      summe: document.getElementById('ab-summe').textContent }));
    pruef('Spalte ' + k + ', Serie ' + s.n + ' (' + s.j + '): nur ein Block, ' + soll + ' von ' + s.l.length,
      s.k === k && r.bloecke === 1 && r.summe.startsWith(soll + ' ') && new RegExp('\\b' + s.l.length + '\\b').test(r.summe), JSON.stringify(r));
  }
  await p.selectOption('#ab-testsim', '2026');
  pruef('zurueck auf 2026: Serienauswahl weg', !(await p.isVisible('#ab-serie')));
}
// Live-Kamera: Chromium spielt ein Video als Kamera ab (erst leerer Tisch,
// dann der Bogen). Erwartet: zuerst der Hinweis auf die fehlenden Ecken,
// dann loest die Seite selbst aus und liest den Bogen richtig.
console.log('\n=== Live-Kamera ===');
if (erwartet._kamera) {
  const kb = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
    '--use-file-for-fake-video-capture=' + join(ORDNER, erwartet._kamera.datei)] });
  const kc = await kb.newContext({ viewport: { width: 420, height: 900 }, permissions: ['camera'] });
  await kc.addInitScript(() => { try { localStorage.setItem('alpha-notice-seen', '1'); localStorage.setItem('cookie-consent', 'accepted'); } catch (e) {} });
  const kp = await kc.newPage();
  kp.on('pageerror', e => { if (!/PagefindUI/.test(String(e.message))) js.push(String(e.message).slice(0, 120)); });
  await kp.goto(ADRESSE, { waitUntil: 'networkidle' });
  pruef('Knopf «Live-Kamera» sichtbar', await kp.isVisible('#ab-live'));
  await kp.selectOption('#ab-testsim', '2026');
  await kp.click('#ab-live');
  const hinweise = new Set();
  for (let i = 0; i < 150; i++) {
    await kp.waitForTimeout(100);
    const h = await kp.evaluate(() => { const e = document.querySelector('.bl-kamera-hinweis'); return e ? e.textContent : null; });
    if (h) hinweise.add(h);
    if (!(await kp.evaluate(() => document.getElementById('ab-ergebnis').hidden))) break;
  }
  const liste = [...hinweise].join(' | ');
  pruef('Sucher meldet erst fehlende Ecken, dann «ruhig halten»', /0 (von|des|dei) 4/.test(liste) && /ruhig|ne bouge plus|tieni fermo/.test(liste), liste);
  const gelesen = await kp.evaluate(() => [...document.querySelectorAll('#ab-zeilen select[data-nr]')].map(s => s.value || '.').join(''));
  const unsicherNr = await kp.evaluate(() => [...document.querySelectorAll('#ab-zeilen tr.ab-unsicher select')].map(s => +s.dataset.nr));
  const soll = erwartet._kamera.antworten;
  const falsch = [];
  for (let i = 0; i < 144; i++) if (gelesen[i] !== soll[i] && !unsicherNr.includes(i)) falsch.push((i + 1) + ':' + soll[i] + '->' + gelesen[i]);
  pruef('selbst ausgeloest und richtig gelesen', gelesen.length === 144 && falsch.length === 0, gelesen.length + ' ' + falsch.join(' '));
  pruef('Kamera danach wieder aus', await kp.evaluate(() => document.getElementById('ab-kamera-feld').hidden));
  await kb.close();
  // Immer nur ein Kamerastrom (bild-lesen.html, aktiveKamera): Ein
  // Doppelklick startete einen zweiten, der nach «Abbrechen» weiterlief.
  const db = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
    '--use-file-for-fake-video-capture=' + join(ORDNER, erwartet._kamera.datei)] });
  const dc = await db.newContext({ viewport: { width: 420, height: 900 }, permissions: ['camera'] });
  await dc.addInitScript(() => { try { localStorage.setItem('alpha-notice-seen', '1'); localStorage.setItem('cookie-consent', 'accepted'); } catch (e) {}
    window.__spuren = []; const o = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = c => o(c).then(s => { window.__spuren.push(...s.getTracks()); return s; }); });
  const dp = await dc.newPage();
  await dp.goto(ADRESSE, { waitUntil: 'networkidle' });
  const live = () => dp.evaluate(() => window.__spuren.filter(t => t.readyState === 'live').length);
  await dp.dblclick('#ab-live'); await dp.waitForTimeout(1500);
  const nachDoppel = await live();
  await dp.click('#kt-live'); await dp.waitForTimeout(1500);
  const nachWechsel = await live();
  await dp.click('#kt-kamera-feld .bl-kamera-knoepfe button >> nth=1'); await dp.waitForTimeout(800);
  pruef('Doppelklick und Werkzeugwechsel: immer nur eine Kamera, nach Abbrechen keine', nachDoppel === 1 && nachWechsel === 1 && await live() === 0,
    nachDoppel + ' / ' + nachWechsel + ' / ' + await live());
  await db.close();
}
// Mehrere Videobilder mitteln (bild-lesen.html, stapeln): erst wie genau die
// Ausrichtung eine bekannte Verschiebung und Drehung findet, dann ein
// verrauschtes, wackelndes Video - ein Bild allein reicht dort nicht.
console.log('\n=== Live-Kamera: mehrere Bilder mitteln ===');
{
  const fehler = await p.evaluate(async () => {
    const W = 1080, H = 1440, S = window.NCWikiBild.stapelTeile, raus = [];
    const quelle = document.createElement('canvas'); quelle.width = 900; quelle.height = 1270;
    const q = quelle.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 900, 1270);
    for (let i = 0; i < 400; i++) { q.fillStyle = 'hsl(' + (i * 37 % 360) + ',60%,' + (20 + i % 50) + '%)'; q.fillRect((i * 97) % 860, (i * 53) % 1230, 8 + i % 30, 6 + i % 20); }
    function bild(tx, ty, rot) {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      x.fillStyle = 'rgb(92,84,76)'; x.fillRect(0, 0, W, H); x.translate(W / 2 + tx, H / 2 + ty); x.rotate(rot * Math.PI / 180);
      x.drawImage(quelle, -450, -635); return x.getImageData(0, 0, W, H).data;
    }
    const ref = S.grauKlein(bild(0, 0, 0), W, H, 1), refK = S.grauKleinAus(ref, 4);
    for (const [tx, ty, rot] of [[2.5, -1.3, 0], [3.7, 2.2, 0.2], [-3.1, 1.6, -0.3]]) {
      const b = S.grauKlein(bild(tx, ty, rot), W, H, 1), m = S.ausrichtung(refK, S.grauKleinAus(b, 4), ref, b, 4);
      if (!m) { raus.push(99); continue; }
      const c = Math.cos(rot * Math.PI / 180), s = Math.sin(rot * Math.PI / 180); let f = 0;
      for (const [x, y] of [[100, 100], [980, 100], [100, 1340], [980, 1340], [540, 720]]) {
        const X = W / 2 + tx + c * (x - W / 2) - s * (y - H / 2), Y = H / 2 + ty + s * (x - W / 2) + c * (y - H / 2);
        f = Math.max(f, Math.hypot(m.u[0] * x + m.u[1] * y + m.u[2] - X, m.v[0] * x + m.v[1] * y + m.v[2] - Y));
      }
      raus.push(f);
    }
    return raus;
  });
  pruef('Ausrichtung auf weniger als 1 Bildpunkt genau', fehler.every(f => f < 1), fehler.map(f => f.toFixed(2)).join(' / '));
  if (erwartet._kamera_wackelt) {
    // Zweimal dasselbe Video: mit einem einzigen Bild und mit fuenf. Der
    // Bogen ist mit sehr hellem, feinem Bleistift markiert und das Video
    // stark verrauscht - ein Bild allein liest hier etliche Zeilen falsch.
    const lauf = async n => {
      const kb = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
        '--use-file-for-fake-video-capture=' + join(ORDNER, erwartet._kamera_wackelt.datei)] });
      const kc = await kb.newContext({ viewport: { width: 420, height: 900 }, permissions: ['camera'] });
      await kc.addInitScript(n => { try { localStorage.setItem('alpha-notice-seen', '1'); localStorage.setItem('cookie-consent', 'accepted'); } catch (e) {} window.NCWikiKameraStapel = n; }, n);
      const kp = await kc.newPage();
      kp.on('pageerror', e => { if (!/PagefindUI/.test(String(e.message))) js.push(String(e.message).slice(0, 120)); });
      await kp.goto(ADRESSE, { waitUntil: 'networkidle' });
      await kp.selectOption('#ab-testsim', '2026');
      await kp.click('#ab-live');
      for (let i = 0; i < 200; i++) { await kp.waitForTimeout(100); if (!(await kp.evaluate(() => document.getElementById('ab-ergebnis').hidden))) break; }
      const r = await kp.evaluate(() => ({ info: window.NCWikiKameraStapelInfo,
        g: [...document.querySelectorAll('#ab-zeilen select[data-nr]')].map(s => s.value || '.').join(''),
        u: [...document.querySelectorAll('#ab-zeilen tr.ab-unsicher select')].map(s => +s.dataset.nr) }));
      await kb.close();
      const soll = erwartet._kamera_wackelt.antworten, falsch = [];
      for (let i = 0; i < 144; i++) if (r.g[i] !== soll[i] && !r.u.includes(i)) falsch.push((i + 1) + ':' + soll[i] + '->' + r.g[i]);
      return { info: r.info, falsch, unsicher: r.u.filter(i => !(soll[i] === '*' && r.g[i] === '*')).length, gelesen: r.g.length === 144 };
    };
    const eins = await lauf(1), fuenf = await lauf(5);
    console.log('        ein Bild: ' + eins.falsch.length + ' falsch, ' + eins.unsicher + ' unsicher | gemittelt: '
      + fuenf.falsch.length + ' falsch, ' + fuenf.unsicher + ' unsicher ' + JSON.stringify(fuenf.info));
    pruef('mehrere Bilder ausgerichtet und gemittelt', fuenf.gelesen && fuenf.info && fuenf.info.genutzt >= 3, JSON.stringify(fuenf.info));
    // (falsch und unsicher zusammen weniger, still falsch hoechstens 2: Beide
    // Laeufe greifen zufaellige Bilder aus dem Video, und bei nur ein, zwei
    // falschen Zeilen schlug ein Vergleich je fuer sich oft zufaellig fehl -
    // Oktober 2026: 1 falsch, 17 unsicher gegen 2 und 5)
    pruef('gemittelt deutlich besser als ein Bild', fuenf.falsch.length <= 2
      && fuenf.falsch.length + fuenf.unsicher < eins.falsch.length + eins.unsicher, fuenf.falsch.join(' ') + ' / ' + eins.falsch.join(' '));
  }
}
pruef('keine JS-Fehler', js.length === 0, js.join(' | '));
// Fehlerfall: Eine Ausnahme mitten im Lesen (hier: die Leinwand laesst sich
// nicht anlegen) muss als Meldung enden - frueher blieb die Seite fuer immer
// bei «Der Bogen wird gelesen …» stehen.
console.log('\n=== Fehlerfall: Ausnahme beim Lesen ===');
{
  await p.evaluate(() => { document.getElementById('ab-status').textContent = ''; document.getElementById('ab-status').className = 'ab-status';
    window.__gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function(){ throw new Error('Probe: keine Leinwand'); }; });
  await p.setInputFiles('#ab-datei', join(ORDNER, 'scan.png'));
  const gemeldet = await p.waitForFunction(() => document.getElementById('ab-status').classList.contains('ab-fehler'), null, { timeout: 8000 }).then(() => true, () => false);
  pruef('Fehlermeldung statt Haenger', gemeldet, await p.evaluate(() => document.getElementById('ab-status').textContent));
  await p.evaluate(() => { HTMLCanvasElement.prototype.getContext = window.__gc; });
}
console.log(`\n==== ${ok} bestanden, ${fail} nicht ====`);
await b.close();
process.exit(fail ? 1 : 0);
