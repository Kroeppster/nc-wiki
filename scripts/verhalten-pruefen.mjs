/*
 * ============================================================================
 * VERHALTENS-PRUEFSTAND: KLICKT DIE WEBSITE DURCH
 * ============================================================================
 * Der andere Pruefstand (seiten-pruefen.mjs) LAEDT Seiten und misst sie - er
 * klickt nichts. Dieser hier tut das Gegenteil: Er bedient die beweglichen
 * Teile und prueft nach, ob sie tun, was sie sollen.
 *
 *   ~/bin/hugo --minify && npx pagefind --site public
 *   (Server auf public/ starten, Port 8123, sonst ADRESSE=http://... davor)
 *   node scripts/verhalten-pruefen.mjs
 *
 * Der Suchindex muss vorhanden sein, sonst prueft der Suchtest gegen nichts -
 * "hugo" allein genuegt NICHT, pagefind gehoert dazu.
 *
 * GEPRUEFT WIRD:
 *   Dunkelmodus      Umschalter wirkt und die Wahl ueberlebt das Neuladen
 *   Sprachwahl       fuehrt auf die Entsprechung in der anderen Sprache
 *   Suche            liefert zu einem echten Begriff Treffer
 *   Erfahrungsberichte  Filter veraendert die Anzahl sichtbarer Karten
 *   Uniguide         Vergleich zweier Universitaeten erscheint
 *   Simulationsmodus Uhr zaehlt, Pause haelt an, Abbrechen schliesst
 *   Simulationsmodus Zeit folgt der Aufgabenzahl, Experte gibt sie frei
 *   Simulationsmodus Figuren/Fakten: nur Zeit, nie die Aufgabenzahl
 *   Formulare        leer wird nicht gesendet, ausgefuellt schon
 *
 * ZWEI FALLEN, die hier schon Zeit gekostet haben:
 *
 *  1. DIALOGE. "Abbrechen" im Simulationsmodus fragt per confirm() nach.
 *     Playwright VERWIRFT Dialoge automatisch, wenn kein Handler registriert
 *     ist - die Rueckfrage wird also mit "Nein" beantwortet, die Uebung laeuft
 *     weiter, und der Test meldet faelschlich einen Fehler. Jeder Kontext
 *     bekommt deshalb unten einen Dialog-Handler.
 *
 *  2. KNOEPFE NACH TEXT SUCHEN. Ein Durchlauf, der Knoepfe nach Textmuster
 *     anklickt, startet irgendwann versehentlich den Simulationsmodus; dessen
 *     Buehne faengt danach alle weiteren Klicks ab und der Lauf laeuft in
 *     einen Timeout. Deshalb nur echte Kennungen aus dem Markup verwenden
 *     (data-pm-start, #pm-los, .pm-c-aufgaben ...).
 *
 * Formhook und Brevo (sibforms.com, Newsletter) werden abgefangen und
 * beantwortet - es geht NIE eine echte Nachricht oder Anmeldung raus.
 * ============================================================================
 */
import pw from './playwright.mjs';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = pw;
const B = process.env.ADRESSE || 'http://127.0.0.1:8123';
const b = await chromium.launch();
let ok = 0, fail = 0;
const pruef = (name, bedingung, info='') => {
  if (bedingung) { ok++; console.log(`  OK    ${name}`); }
  else { fail++; console.log(`  FEHLT ${name}  ${info}`); }
};
async function neu(opts={}) {
  const ctx = await b.newContext({ viewport:{width:1280,height:900}, ...opts });
  await ctx.addInitScript(() => { try{ localStorage.setItem('alpha-notice-seen','1'); localStorage.setItem('cookie-consent','accepted'); }catch(e){} });
  const p = await ctx.newPage();
  const jsFehler = [];
  p.on('pageerror', e => { if(!/PagefindUI/.test(String(e.message))) jsFehler.push(String(e.message).slice(0,90)); });
  // Siehe Falle 1 im Kopf dieser Datei: ohne Handler verwirft Playwright
  // jede Rueckfrage, und "Abbrechen wirklich?" wird mit Nein beantwortet.
  p.on('dialog', d => d.accept());
  return { ctx, p, jsFehler, js: jsFehler };
}

// ============ 1) DUNKELMODUS-UMSCHALTER ============
console.log('\n=== Dunkelmodus-Umschalter ===');
{
  const { ctx, p, jsFehler } = await neu();
  await p.goto(B + '/', { waitUntil:'networkidle' });
  const vorher = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const knopf = await p.$('.theme-toggle, [class*=theme], button[aria-label*=Farb], button[aria-label*=Dark], button[aria-label*=Hell], button[aria-label*=dunk]');
  pruef('Umschalter vorhanden', !!knopf);
  if (knopf) {
    await knopf.click(); await p.waitForTimeout(400);
    const nachher = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
    pruef('Hintergrund aendert sich', vorher !== nachher, `${vorher} -> ${nachher}`);
    // ueberlebt Neuladen?
    await p.reload({ waitUntil:'networkidle' }); await p.waitForTimeout(300);
    const nachReload = await p.evaluate(() => getComputedStyle(document.body).backgroundColor);
    pruef('Wahl ueberlebt Neuladen', nachher === nachReload, `${nachher} -> ${nachReload}`);
  }
  pruef('keine JS-Fehler', jsFehler.length===0, jsFehler.join(' | '));
  await ctx.close();
}

// ============ 2) SPRACHWAHL ============
console.log('\n=== Sprachwahl ===');
{
  const { ctx, p, jsFehler } = await neu();
  await p.goto(B + '/ems/uniguide/', { waitUntil:'networkidle' });
  const t = await p.$('.lang-switch .submenu-toggle');
  if (t) { await t.click(); await p.waitForTimeout(300); }
  const links = await p.$$eval('.lang-switch a', as => as.map(a => a.getAttribute('href')));
  pruef('Sprachlinks vorhanden', links.length >= 2, JSON.stringify(links));
  const fr = links.find(h => h && h.includes('/fr/'));
  if (fr) {
    await p.goto(B + fr, { waitUntil:'networkidle' });
    const lang = await p.evaluate(() => document.documentElement.lang);
    pruef('Sprachwechsel fuehrt auf FR-Entsprechung', lang.startsWith('fr') && p_url_ok(p.url()), p.url());
  }
  function p_url_ok(u){ return u.includes('/fr/'); }
  pruef('keine JS-Fehler', jsFehler.length===0, jsFehler.join(' | '));
  await ctx.close();
}

// ============ 3) SUCHE ============
console.log('\n=== Suche ===');
{
  const { ctx, p, jsFehler } = await neu();
  await p.goto(B + '/', { waitUntil:'networkidle' });
  const sKnopf = await p.$('[class*=search], button[aria-label*=Such]');
  pruef('Such-Knopf vorhanden', !!sKnopf);
  if (sKnopf) {
    await sKnopf.click(); await p.waitForTimeout(800);
    const feld = await p.$('input[type=text][class*=pagefind], .pagefind-ui input, input[placeholder*=uch]');
    pruef('Suchfeld erscheint', !!feld);
    if (feld) {
      await feld.fill('Testsimulation');
      await p.waitForTimeout(2500);
      const treffer = await p.$$eval('.pagefind-ui__result, [class*=result]', e => e.length).catch(()=>0);
      pruef('Suche liefert Treffer', treffer > 0, `Treffer: ${treffer}`);
    }
  }
  pruef('keine JS-Fehler', jsFehler.length===0, jsFehler.join(' | '));
  await ctx.close();
}

// ============ 4) ERFAHRUNGSBERICHTE: FILTER ============
console.log('\n=== Erfahrungsberichte: Filter ===');
{
  const { ctx, p, jsFehler } = await neu();
  await p.goto(B + '/ems/erfahrungsberichte/', { waitUntil:'networkidle' });
  const alle = await p.$$eval('.card, li[class*=card]', e => e.filter(x=>x.offsetParent!==null).length);
  pruef('Berichte werden gezeigt', alle > 0, `${alle} sichtbar`);
  const knoepfe = await p.$$('.filter-btn, [class*=filter] button, button[data-jahr], [data-filter]');
  pruef('Filter-Knoepfe vorhanden', knoepfe.length > 0, `${knoepfe.length} Knoepfe`);
  if (knoepfe.length > 1) {
    await knoepfe[1].click(); await p.waitForTimeout(500);
    const nachher = await p.$$eval('.card, li[class*=card]', e => e.filter(x=>x.offsetParent!==null).length);
    pruef('Filter veraendert die Anzahl', nachher !== alle && nachher > 0, `${alle} -> ${nachher}`);
  }
  pruef('keine JS-Fehler', jsFehler.length===0, jsFehler.join(' | '));
  await ctx.close();
}

// ============ 5) UNIGUIDE: VERGLEICH ============
console.log('\n=== Uniguide: Vergleich ===');
{
  const { ctx, p, jsFehler } = await neu();
  await p.goto(B + '/ems/uniguide/', { waitUntil:'networkidle' });
  const boxen = await p.$$('input[type=checkbox]');
  pruef('Vergleichs-Kaestchen vorhanden', boxen.length >= 2, `${boxen.length}`);
  if (boxen.length >= 2) {
    await boxen[0].check(); await boxen[1].check();
    await p.waitForTimeout(600);
    const spalten = await p.$$eval('.compare-col, [class*=compare]', e => e.filter(x=>x.offsetParent!==null).length);
    pruef('Vergleichsansicht erscheint', spalten > 0, `${spalten} Elemente`);
    // Tastatur: Der Knopf «Vergleichen» verschwindet beim Oeffnen samt seiner
    // Leiste - der Fokus muss im Vergleich landen und beim Schliessen zurueck.
    await p.click('#compare-open'); await p.waitForTimeout(300);
    pruef('Vergleich offen: Fokus auf seiner Ueberschrift', await p.evaluate(() => document.activeElement && document.activeElement.id === 'compare-heading'));
    await p.click('#compare-close'); await p.waitForTimeout(300);
    pruef('Vergleich zu: Fokus zurueck auf «Vergleichen»', await p.evaluate(() => document.activeElement && document.activeElement.id === 'compare-open'));
  }
  pruef('keine JS-Fehler', jsFehler.length===0, jsFehler.join(' | '));
  await ctx.close();
}


console.log('\n=== Simulationsmodus: Uhr laeuft und laesst sich stoppen ===');
{
  const {ctx,p,js}=await neu();
  await p.goto(B+'/ems/testsimulationen/',{waitUntil:'networkidle'});
  await p.click('[data-pm-start="0"]');
  await p.waitForTimeout(500);
  const buehneAuf = await p.$eval('#pm-buehne', e=>!e.hidden).catch(()=>false);
  pruef('Bühne oeffnet sich', buehneAuf);
  // Anweisungsphase ueberspringen: "Los" druecken falls sichtbar
  const los = await p.$('#pm-los');
  if (los && await los.isVisible()) { await los.click(); await p.waitForTimeout(600); }
  const u1 = await p.$eval('.pm-uhr', e=>e.textContent.trim()).catch(()=>null);
  await p.waitForTimeout(2300);
  const u2 = await p.$eval('.pm-uhr', e=>e.textContent.trim()).catch(()=>null);
  pruef('Uhr zaehlt', u1&&u2&&u1!==u2, `${u1} -> ${u2}`);
  // Pause
  const pause=await p.$('#pm-pause');
  if(pause && await pause.isVisible()){
    await pause.click(); await p.waitForTimeout(200);
    const a=await p.$eval('.pm-uhr',e=>e.textContent.trim());
    await p.waitForTimeout(1600);
    const bb=await p.$eval('.pm-uhr',e=>e.textContent.trim());
    pruef('Pause haelt die Uhr an', a===bb, `${a} -> ${bb}`);
  }
  const stop=await p.$('#pm-stop');
  if(stop){ await stop.click(); await p.waitForTimeout(600); }
  const zu = await p.$eval('#pm-buehne', e=>e.hidden).catch(()=>true);
  pruef('Stopp schliesst die Bühne', zu);
  pruef('keine JS-Fehler', js.length===0, js.join(' | '));
  await ctx.close();
}

// Ohne «Anweisungen vorlesen» blieb beim Stopp ZWISCHEN zwei Untertests der
// Knopf «Starten» stehen - ein Klick darauf (oder Esc) schloss die ganze
// Simulation ohne Rueckfrage. Und: Ein Zeitgeber des abgebrochenen Laufs
// schaltete im naechsten Lauf einen Schritt weiter (Buehne blieb haengen).
// Die Uhr des Browsers wird hier vorgespult, sonst dauerte der Test eine Stunde.
console.log('\n=== Simulationsmodus: ohne Ton, ganze Simulation ===');
{
  const {ctx,p,js}=await neu();
  let rueckfragen = 0; p.on('dialog', () => rueckfragen++);
  await p.clock.install();
  await p.goto(B+'/ems/testsimulationen/',{waitUntil:'networkidle'});
  await p.uncheck('#pm-tts');
  await p.click('[data-pm-start="alle"]');
  const zustand = () => p.$eval('#pm-buehne', e => (e.className.match(/is-(anweisung|uhr|stopp)/)||[])[1] || '');
  // Hinweise («Weiter») und die erste Ansage («Starten») von Hand durchklicken
  for (let i = 0; i < 6 && await zustand() === 'anweisung'; i++) { await p.click('#pm-los'); await p.clock.runFor(100); }
  pruef('erster Untertest laeuft', await zustand() === 'uhr');
  for (let i = 0; i < 240 && await zustand() === 'uhr'; i++) await p.clock.fastForward(60000);
  pruef('Stopp nach dem ersten Untertest', await zustand() === 'stopp');
  pruef('beim Zwischen-Stopp kein Knopf «Starten»', !(await p.isVisible('#pm-los')));
  await p.keyboard.press('Escape'); await p.clock.runFor(300);
  pruef('Esc beim Zwischen-Stopp fragt nach', rueckfragen === 1, `Rueckfragen: ${rueckfragen}`);
  pruef('nach der Rueckfrage geschlossen', await p.$eval('#pm-buehne', e => e.hidden));
  // sofort ein neuer Lauf: der alte Zeitgeber («weiter nach dem Stopp») darf nichts mehr tun
  await p.click('[data-pm-start="0"]'); await p.clock.runFor(100);
  const titel = await p.$eval('#pm-titel', e => e.textContent);
  try { await p.clock.fastForward(21000); await p.clock.runFor(100); } catch (e) { js.push(String(e.message).split('\n')[0].slice(0,90)); }
  pruef('neuer Lauf bleibt bei seiner Ansage', await zustand() === 'anweisung' && await p.$eval('#pm-titel', e => e.textContent) === titel);
  await p.click('#pm-los'); await p.clock.runFor(300);
  pruef('neuer Lauf laesst sich starten', await zustand() === 'uhr');
  pruef('keine JS-Fehler', js.length===0, js.join(' | '));
  await ctx.close();
}

// Beim ersten Besuch liegt der Cookie-Hinweis unten am Rand - genau dort, wo
// die Leiste «Vergleichen» des Uniguides erscheint. Sie darf nicht darunter liegen.
console.log('\n=== Uniguide: Vergleichsleiste und Cookie-Hinweis ===');
{
  const ctx = await b.newContext({ viewport:{width:1280,height:900} });
  await ctx.addInitScript(() => { try{ localStorage.setItem('alpha-notice-seen','1'); }catch(e){} });
  const p = await ctx.newPage();
  await p.goto(B + '/ems/uniguide/', { waitUntil:'networkidle' });
  const boxen = await p.$$('.compare-box');
  await boxen[0].check(); await boxen[1].check(); await p.waitForTimeout(400);
  const lage = await p.evaluate(() => { const r = id => document.getElementById(id).getBoundingClientRect();
    const h = document.getElementById('cookieBanner'); return { hinweis: !h.classList.contains('hidden'), leisteUnten: r('compare-bar').bottom, hinweisOben: r('cookieBanner').top }; });
  pruef('Cookie-Hinweis ist da', lage.hinweis);
  pruef('Leiste liegt ueber dem Cookie-Hinweis', lage.leisteUnten <= lage.hinweisOben, JSON.stringify(lage));
  await ctx.close();
}

// Blaettern unter dem News-Archiv, Schlagwoerter, 404-Seite: je Sprache beschriftet
console.log('\n=== Blaettern, Schlagwoerter, Seite nicht gefunden ===');
{
  const { ctx, p, jsFehler } = await neu();
  for (const [sp, soll] of [['', 'Nächste Seite'], ['/fr', 'Page suivante'], ['/it', 'Pagina successiva']]) {
    await p.goto(B + sp + '/ueber-uns/archiv/news/', { waitUntil:'load' });
    const labels = await p.$$eval('.pagination [aria-label]', e => e.map(x => x.getAttribute('aria-label')));
    pruef(`Blaettern ${sp || '/de'}: in der Sprache der Seite beschriftet`, labels.includes(soll) && !labels.some(l => /^(First|Previous|Next|Last)$/.test(l)), labels.join(', '));
  }
  await p.click('.pagination a[rel=next]'); await p.waitForLoadState('load');
  pruef('Blaettern: «Naechste Seite» fuehrt auf Seite 2', /\/page\/2\//.test(p.url()) && (await p.$$('.card-grid .card')).length > 0, p.url());
  await p.goto(B + '/tags/', { waitUntil:'load' });
  const titel = await p.$$eval('.card h2', e => e.map(x => x.textContent.trim()));
  pruef('Schlagwoerter: Titel nicht in englischer Grossschreibung', titel.length > 0 && !titel.some(t => /\s(Der|Die|Das|Und|Im|Mit|Zur|Zum|Vor|Nach)\s/.test(t)), titel.filter(t => /\s(Der|Die|Das|Und|Im|Mit|Zur|Zum|Vor|Nach)\s/.test(t)).join(' | '));
  for (const sp of ['', '/fr', '/it']) {
    await p.goto(B + sp + '/404.html', { waitUntil:'load' });
    const links = await p.$$eval('.hero-actions a', e => e.map(x => x.getAttribute('href')));
    pruef(`404 ${sp || '/de'}: Links auf weitere Seiten`, links.length >= 4 && links.every(h => sp ? h.startsWith(sp + '/') : !/^\/(fr|it)\//.test(h)), links.join(' '));
  }
  pruef('keine JS-Fehler', jsFehler.length===0, jsFehler.join(' | '));
  await ctx.close();
}

// Links auf die alte WordPress-Website (Google, Lesezeichen, Schulseiten) muessen auf
// der passenden neuen Seite landen: data/alte-adressen.yaml.
console.log('\n=== Adressen der alten Website ===');
{
  // Jede Weiterleitungsseite im Bau fuehrt auf eine echte Seite (nicht auf eine weitere Weiterleitung)
  const istWeiter = h => h.length < 1500 && /http-equiv="?refresh/.test(h);
  const alle = [], kaputt = [];
  const suche = d => { for (const e of readdirSync(d, { withFileTypes:true })) {
    if (e.isDirectory()) { if (!/^(pagefind|downloads|images|audio)$/.test(e.name)) suche(join(d, e.name)); }
    else if (e.name === 'index.html') { const h = readFileSync(join(d, e.name), 'utf8'); if (istWeiter(h)) alle.push([join(d, e.name), h]); } } };
  const oeffentlich = process.env.PUBLIC || join(dirname(dirname(fileURLToPath(import.meta.url))), 'public');
  suche(oeffentlich);
  const basis = new URL(B).pathname.replace(/\/$/, '');
  for (const [datei, h] of alle) {
    const ziel = ((h.match(/url=([^"'>\s]+)/) || [])[1] || '').replace(/^https?:\/\/[^/]+/, '').slice(basis.length);
    let ok = false; try { ok = !istWeiter(readFileSync(join(oeffentlich, decodeURI(ziel), 'index.html'), 'utf8')); } catch {}
    if (!ok) kaputt.push(datei + ' -> ' + ziel);
  }
  pruef(`${alle.length} Weiterleitungen fuehren auf echte Seiten`, alle.length > 240 && !kaputt.length, kaputt.slice(0, 5).join(' | '));
  const { ctx, p, jsFehler } = await neu();
  for (const [alt, soll] of [['/muster-zuordnen-2/', '/ems/uebungsaufgaben/muster-zuordnen/'], ['/ubungsserien/', '/ems/uebungsaufgaben/'], ['/kursskript-2026/', '/ueber-uns/archiv/news/kursskript-2026-veroeffentlicht/'],
    ['/fr/exercices/', '/fr/ems/uebungsaufgaben/'], ['/it/testimonianze/', '/it/ems/erfahrungsberichte/'], ['/forums/topic/ems-2025-ams-2025/#post-8613', '/ems/erfahrungsberichte/'],
    ['/download/ut5_a1_fr/?wpdmdl=4424', '/fr/ems/uebungsaufgaben/konzentriertes-arbeiten/']]) {
    await p.goto(B + alt, { waitUntil:'load' }).catch(() => {}); await p.waitForURL(u => u.pathname === basis + soll, { timeout: 5000 }).catch(() => {});
    pruef(`alt ${alt} -> ${soll}`, new URL(p.url()).pathname === basis + soll && !!await p.$('h1'), p.url());
  }
  // Was nicht einzeln aufgefuehrt ist, faengt die Fehlerseite ab (GitHub Pages zeigt sie mit Status 404)
  const seite404 = readFileSync(join(oeffentlich, '404.html'), 'utf8');
  await ctx.route(/\/(forums\/reply|wp-content|fr\/tuteur|2024|gibt-es-nicht|fr\/gibt-es-nicht)/, r => r.fulfill({ status: 404, contentType: 'text/html; charset=utf-8', body: seite404 }));
  for (const [alt, soll] of [['/forums/reply/8613/', '/ems/erfahrungsberichte/'], ['/wp-content/uploads/2023/03/Datei.pdf', '/ems/uebungsaufgaben/'], ['/fr/tuteur%c2%b7rice/', '/fr/ueber-uns/archiv/news/tutorinnen-gesucht-2026/'],
    ['/2024/03/24/', '/ueber-uns/archiv/news/'], ['/fr/gibt-es-nicht/', '/fr/404.html'], ['/gibt-es-nicht/', '/gibt-es-nicht/']]) {
    await p.goto(B + alt, { waitUntil:'load' }).catch(() => {}); await p.waitForURL(u => u.pathname === basis + soll, { timeout: 5000 }).catch(() => {});
    pruef(`unbekannt ${alt} -> ${soll}`, new URL(p.url()).pathname === basis + soll && !!await p.$('h1'), p.url());
  }
  pruef('keine JS-Fehler', jsFehler.length===0, jsFehler.join(' | '));
  await ctx.close();
}

// Lern-Generator («Figuren & Fakten lernen»): Zeitzeile eines abgewaehlten Untertests,
// Doppelklick auf «Weiter», unsinnige Minuten.
console.log('\n=== Lern-Generator: Auswahl, Doppelklick, Minuten ===');
{
  const {ctx,p,js}=await neu();
  await p.goto(B+'/ems/uebungsaufgaben/figuren-fakten-lernen/',{waitUntil:'networkidle'});
  await p.uncheck('#lg-mit-figuren');
  pruef('abgewaehlt: Zeitzeile Figuren verborgen', !(await p.isVisible('#lg-zeile-figuren')));
  pruef('gewaehlt: Zeitzeile Fakten sichtbar', await p.isVisible('#lg-zeile-fakten'));
  await p.check('#lg-mit-figuren');
  await p.fill('#lg-figuren-lernen', '-5');
  // Figuren erzeugen rechnet Sekunden: Der Knopf muss sofort zeigen, dass
  // etwas passiert (gesperrt, anderer Text), nicht erst danach.
  const beschaeftigt = await p.evaluate(() => { const k = document.getElementById('lg-los'), vor = k.textContent; k.click();
    return k.disabled && k.textContent !== vor && k.getAttribute('aria-busy') === 'true'; });
  pruef('«Set erzeugen»: Knopf zeigt sofort, dass gerechnet wird', beschaeftigt);
  await p.waitForSelector('#lg-phase:not([hidden])', { timeout: 60000 });
  pruef('danach wieder frei und mit altem Text', await p.evaluate(() => { const k = document.getElementById('lg-los'); return !k.disabled && !k.hasAttribute('aria-busy'); }));
  // Negative Minuten gelten als 0 = Phase auslassen (November 2026: 0 ist
  // erlaubt, um eine Phase zu ueberspringen), und das Feld zeigt das an.
  pruef('negative Minuten: Feld zeigt 0', await p.inputValue('#lg-figuren-lernen') === '0', await p.inputValue('#lg-figuren-lernen'));
  const erste = await p.$eval('#lg-phase-titel', e => e.textContent);
  pruef('0 Minuten: Einpraegen Figuren ausgelassen', /Fakten|faits|fatti/i.test(erste), erste);
  for (let i = 0; i < 4; i++) await p.click('#lg-weiter');
  await p.click('#lg-nochmal');
  await p.fill('#lg-figuren-lernen', '4');
  await p.click('#lg-los'); await p.waitForSelector('#lg-phase:not([hidden])', { timeout: 60000 }); await p.waitForTimeout(700);
  const t1 = await p.$eval('#lg-phase-titel', e => e.textContent);
  const uhr = await p.$eval('#lg-uhr', e => e.textContent.trim());
  pruef('Phase laeuft mit Uhr', uhr !== '0:00', uhr);
  await p.dblclick('#lg-weiter'); await p.waitForTimeout(700);
  const t2 = await p.$eval('#lg-phase-titel', e => e.textContent);
  await p.click('#lg-weiter'); await p.waitForTimeout(300);
  const t3 = await p.$eval('#lg-phase-titel', e => e.textContent);
  pruef('Doppelklick geht genau einen Schritt weiter', t1 !== t2 && t2 !== t3 && /Fakten|faits|fatti/i.test(t2), `${t1} | ${t2} | ${t3}`);
  pruef('keine JS-Fehler', js.length===0, js.join(' | '));
  await ctx.close();
}

// Der Umschalter des Zeitstrahls wird erst vom Skript eingeblendet - ohne
// JavaScript duerfen keine Knoepfe ohne Wirkung dastehen.
console.log('\n=== Zeitstrahl: Umschalter ohne JavaScript ===');
{
  const ctx = await b.newContext({ javaScriptEnabled:false, viewport:{width:1280,height:900} });
  const p = await ctx.newPage();
  await p.goto(B+'/',{waitUntil:'load'});
  const da = await p.$('#weg-modus');
  pruef('Umschalter ohne JavaScript verborgen', !da || !(await da.isVisible()));
  // Ohne JavaScript steht der ganze Zeitplan da: alle Phasen offen, keine leere Zeile "Naechster Termin"
  const ohne = await p.evaluate(() => ({ phasen: [...document.querySelectorAll('.weg-f-mit .weg-phase-inhalt')].filter(e => e.offsetHeight > 0).length,
    naechster: document.getElementById('weg-naechster').offsetHeight }));
  pruef('ohne JavaScript: alle vier Phasen offen, kein leerer Kasten', ohne.phasen === 4 && ohne.naechster === 0, JSON.stringify(ohne));
  await ctx.close();
}

// Der Zeitplan kennt das heutige Datum (zum Pruefen: ?heute=JJJJ-MM-TT).
console.log('\n=== Zeitplan: heute, naechster Termin, Handy ===');
{
  const {ctx,p,js}=await neu();
  const lage = async (pfad, breite) => { await p.setViewportSize({ width: breite, height: 900 }); await p.goto(B+pfad,{waitUntil:'networkidle'});
    return p.evaluate(() => { const sichtbar = e => e.offsetHeight > 0; return {
      naechster: sichtbar(document.getElementById('weg-naechster')) ? document.getElementById('weg-naechster').innerText.replace(/\s+/g,' ') : '',
      phasen: [...document.querySelectorAll('.weg-phasen.weg-f-mit .weg-phase')].map(e => (e.classList.contains('ist-jetzt')?'J':e.classList.contains('ist-vorbei')?'v':'k') + (sichtbar(e.querySelector('.weg-phase-inhalt'))?'+':'-') + e.querySelectorAll('.weg-termine li').length).join(' '),
      heute: sichtbar(document.getElementById('weg-heute')), quer: document.documentElement.scrollWidth > innerWidth }; }); };
  let r = await lage('/?heute=2026-11-16', 1280);
  pruef('16. Nov.: naechster Termin ist die Voranmeldung, beginnt in 15 Tagen', /Voranmeldung.*beginnt in 15 Tagen/.test(r.naechster), r.naechster);
  pruef('breit: alle Phasen offen, erste laeuft, jeder Termin in seiner Phase (3 1 1 3), Heute-Marke', r.phasen === 'J+3 k+1 k+1 k+3' && r.heute, JSON.stringify(r));
  r = await lage('/?heute=2027-02-01', 1280);
  pruef('1. Feb.: die Frist der Voranmeldung endet in 14 Tagen', /Voranmeldung.*endet in 14 Tagen/.test(r.naechster), r.naechster);
  r = await lage('/?heute=2027-05-10', 390);
  pruef('Handy, 10. Mai: nur die laufende dritte Phase offen, nichts laeuft seitlich ueber', r.phasen === 'v-3 v-1 J+1 k-3' && !r.quer, JSON.stringify(r));
  await p.click('.weg-phasen.weg-f-mit .weg-phase:nth-child(4) .weg-phase-knopf');
  const auf = await p.evaluate(() => { const ph = document.querySelector('.weg-phasen.weg-f-mit .weg-phase:nth-child(4)');
    return ph.querySelector('.weg-phase-inhalt').offsetHeight > 0 && ph.querySelector('.weg-phase-knopf').getAttribute('aria-expanded') === 'true'; });
  pruef('Handy: Antippen klappt eine Phase auf', auf);
  r = await lage('/?heute=2028-01-01', 390);
  pruef('ausserhalb der Saison: alles offen, kein naechster Termin, keine Heute-Marke', r.phasen === 'v+3 v+1 v+1 v+3' && r.naechster === '' && !r.heute, JSON.stringify(r));
  await p.setViewportSize({ width: 1280, height: 900 }); await p.goto(B+'/?heute=2027-02-01',{waitUntil:'networkidle'});
  await p.click('#weg-modus [data-modus="ohne"]');
  const o = await p.evaluate(() => ({ n: document.getElementById('weg-naechster').innerText.replace(/\s+/g,' '), mit: document.querySelector('.weg-phasen.weg-f-mit').offsetHeight, ohne: document.querySelector('.weg-phasen.weg-f-ohne').offsetHeight }));
  pruef('«Ohne EMS»: eigene Phasen und eigener naechster Termin', o.mit === 0 && o.ohne > 0 && /endet in 14 Tagen/.test(o.n), JSON.stringify(o));
  for (const [l, wort] of [['/fr/', 'commence dans 15 jours'], ['/it/', 'inizia tra 15 giorni']]) {
    r = await lage(l + '?heute=2026-11-16', 1280);
    pruef('naechster Termin uebersetzt ' + l, r.naechster.includes(wort), r.naechster);
  }
  pruef('keine JS-Fehler', js.length===0, js.join(' | '));
  await ctx.close();
}

console.log('\n=== Simulationsmodus: Zeit folgt der Aufgabenzahl ===');
{
  const {ctx,p,js}=await neu();
  await p.goto(B+'/ems/testsimulationen/',{waitUntil:'networkidle'});
  const reihen = await p.$$('#pm-custom tr');
  pruef('Tabelle des individuellen Laufs vorhanden', reihen.length>0, `${reihen.length} Zeilen`);
  const a0 = await p.$('.pm-c-aufgaben');
  const z0 = await p.$('.pm-c-zeit');
  const vorher = z0 ? (await z0.textContent()||'').trim() : null;
  if (a0){
    await a0.fill('9'); await a0.dispatchEvent('input'); await p.waitForTimeout(400);
    const nachher = z0 ? (await z0.textContent()||'').trim() : null;
    pruef('Zeit wird automatisch neu gerechnet', vorher!==nachher, `${vorher} -> ${nachher}`);
  }
  const exp = await p.$('#pm-c-experte');
  pruef('Experten-Schalter vorhanden', !!exp);
  if (exp){
    const vorEing = await p.$$eval('.pm-c-zeit-eingabe', e=>e.filter(x=>x.offsetParent!==null).length);
    await exp.check(); await p.waitForTimeout(400);
    const nachEing = await p.$$eval('.pm-c-zeit-eingabe', e=>e.filter(x=>x.offsetParent!==null).length);
    pruef('Experte gibt die Zeitfelder frei', nachEing>vorEing, `${vorEing} -> ${nachEing} sichtbare Felder`);
  }
  pruef('keine JS-Fehler', js.length===0, js.join(' | '));
  await ctx.close();
}

console.log('\n=== Simulationsmodus: Figuren/Fakten nur Zeit, nicht Aufgabenzahl ===');
{
  const {ctx,p,js}=await neu();
  await p.goto(B+'/ems/testsimulationen/',{waitUntil:'networkidle'});
  await p.check('#pm-c-experte'); await p.waitForTimeout(400);
  const daten = await p.$$eval('#pm-custom tr', rs => rs.map(r => ({
    text: (r.textContent||'').replace(/\s+/g,' ').trim().slice(0,30),
    hatAufgaben: !!r.querySelector('.pm-c-aufgaben'),
    aufgabenGesperrt: (()=>{const a=r.querySelector('.pm-c-aufgaben');return a? a.disabled : null;})(),
    hatZeitfeld: !!r.querySelector('.pm-c-zeit-eingabe'),
  })));
  const feste = daten.filter(d => /Figuren|Fakten/i.test(d.text));
  pruef('Figuren/Fakten-Zeilen gefunden', feste.length>0, `${feste.length}`);
  feste.forEach(d=>{
    pruef(`"${d.text}": Aufgabenzahl nicht aenderbar`, d.aufgabenGesperrt===true || d.hatAufgaben===false,
          `hatFeld=${d.hatAufgaben} gesperrt=${d.aufgabenGesperrt}`);
    pruef(`"${d.text}": Zeit aenderbar`, d.hatZeitfeld===true);
  });
  pruef('keine JS-Fehler', js.length===0, js.join(' | '));
  await ctx.close();
}

console.log('\n=== Formulare: Pflichtfelder und Absenden ===');
// Roboter-Falle: Ist das versteckte Feld ausgefuellt, wird nichts gesendet
{
  const {ctx,p,js}=await neu();
  let gesendet=null;
  await p.route('**/formhook.app/**', r=>{ gesendet=r.request().postData(); r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'}); });
  await p.goto(B+'/kontakt/',{waitUntil:'networkidle'});
  await p.fill('#cf-name','Roboter'); await p.fill('#cf-email','bot@example.org'); await p.fill('#cf-message','Spam');
  await p.evaluate(()=>{ document.querySelector('form.contact-form input[name=_gotcha]').value='http://spam.example'; });
  await p.click('form.contact-form [type=submit]'); await p.waitForTimeout(800);
  pruef('Roboter-Falle: nichts gesendet, aber Danke angezeigt', gesendet===null && await p.isVisible('form.contact-form .form-success'));
  pruef('Roboter-Falle: keine JS-Fehler', js.length===0, js.join(' | '));
  await ctx.close();
}
for (const [name, url, sel, fuellen] of [
  ['Kontakt','/kontakt/','form.contact-form', async p=>{ await p.fill('#cf-name','Testperson'); await p.fill('#cf-email','test@example.org'); await p.fill('#cf-message','Testnachricht.'); }],
  ['Mitmachen','/ueber-uns/mitmachen/','form.mitmachen-form', async p=>{ await p.fill('#mf-name','Testperson'); await p.fill('#mf-email','test@example.org'); await p.fill('#mf-uni','Universität Bern, 2. Jahr'); await p.check('input[name=interesse_qualitaet]'); }],
  ['Fehlermeldung','/ems/uebungsaufgaben/','form.report-error-general', async p=>{ await p.fill('#ef-item','Muster zuordnen'); await p.fill('#ef-desc','Aufgabe 3 hat zwei richtige Antworten.'); }],
  ['Sponsoring','/unterstuetzer-innen/sponsoren/','form.sponsoring-form', async p=>{ await p.fill('#sf-firma','Testfirma AG'); await p.fill('#sf-name','Testperson'); await p.fill('#sf-email','test@example.org'); await p.fill('#sf-message','Testanfrage.'); }],
]) {
  const {ctx,p,js}=await neu();
  let gesendet=null, ziel=null, art=null;
  await p.route('**/formhook.app/**', r=>{ gesendet=r.request().postData(); ziel=r.request().url(); art=r.request().headers()['content-type']; r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'}); });
  await p.goto(B+url,{waitUntil:'networkidle'});
  const f=await p.$(sel);
  pruef(`${name}: Formular vorhanden`, !!f);
  if(f){
    const det = await p.$(`${sel} >> xpath=ancestor::details`);
    if (det) { await p.evaluate(s=>{const d=document.querySelector(s).closest('details'); if(d) d.open=true;}, sel); await p.waitForTimeout(300); }
    await p.click(`${sel} [type=submit]`).catch(()=>{});
    await p.waitForTimeout(400);
    pruef(`${name}: leer wird nicht gesendet`, gesendet===null);
    await fuellen(p);
    await p.click(`${sel} [type=submit]`); await p.waitForTimeout(1500);
    pruef(`${name}: ausgefuellt wird gesendet`, gesendet!==null, String(gesendet).slice(0,70));
    // jedes Formular an sein eigenes Formhook-Formular (data/formulare.yaml)
    const schluessel = { Kontakt: 'fh_aoq2', Mitmachen: 'fh_iAH4', Fehlermeldung: 'fh_F64S', Sponsoring: 'fh_JLtn' }[name];
    pruef(`${name}: geht an das richtige Formhook-Formular`, String(ziel).includes('/f/' + schluessel), ziel);
    // Formhook nimmt Formulardaten (urlencoded) oder JSON, multipart nur fuer Dateien
    pruef(`${name}: Sprache wird mitgeschickt`, /(^|&)sprache=de(&|$)/.test(String(gesendet)), String(gesendet).slice(0,120));
    pruef(`${name}: als normale Formulardaten gesendet`, /^application\/x-www-form-urlencoded/.test(String(art)), art);
  }
  pruef(`${name}: keine JS-Fehler`, js.length===0, js.join(' | '));
  await ctx.close();
}


console.log('\n=== Newsletter: Anmeldung an Brevo (je Sprache) ===');
for (const [lang, vorsatz] of [['de',''],['fr','/fr'],['it','/it']]) {
  const {ctx,p,js}=await neu();
  let gesendet=null, ziel=null;
  await p.route(/^https:\/\/[^/]*sibforms\.com\//, r=>{ gesendet=r.request().postData(); ziel=r.request().url(); r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><p>ok</p>'}); });
  await p.goto(B+vorsatz+'/newsletter-einschreiben/',{waitUntil:'networkidle'});
  const f=await p.$('form.newsletter-form');
  pruef(`Newsletter ${lang}: Formular vorhanden`, !!f);
  if(f){
    const action = await f.getAttribute('action');
    await p.click('form.newsletter-form [type=submit]').catch(()=>{});
    await p.waitForTimeout(400);
    pruef(`Newsletter ${lang}: leer wird nicht gesendet`, gesendet===null);
    await p.fill('#nl-email','test@example.org');
    await p.click('form.newsletter-form [type=submit]').catch(()=>{});
    await p.waitForTimeout(400);
    pruef(`Newsletter ${lang}: ohne Haekchen wird nicht gesendet`, gesendet===null);
    await p.check('form.newsletter-form input[name=OPT_IN]');
    await p.click('form.newsletter-form [type=submit]');
    await p.waitForSelector('form.newsletter-form .form-success:not([hidden])',{timeout:5000}).catch(()=>{});
    const felder = new URLSearchParams(gesendet||'');
    pruef(`Newsletter ${lang}: an das Brevo-Formular der Sprache gesendet`, ziel===action, String(ziel).slice(0,60));
    pruef(`Newsletter ${lang}: Felder EMAIL/OPT_IN/locale`, felder.get('EMAIL')==='test@example.org' && felder.get('OPT_IN')==='1' && felder.get('locale')===lang && felder.get('email_address_check')==='', String(gesendet).slice(0,90));
    pruef(`Newsletter ${lang}: Dankesmeldung sichtbar, Fehler nicht`, await p.isVisible('form.newsletter-form .form-success') && !(await p.isVisible('form.newsletter-form .form-error')));
    pruef(`Newsletter ${lang}: Seite bleibt dieselbe`, p.url().endsWith(vorsatz+'/newsletter-einschreiben/'), p.url());
  }
  pruef(`Newsletter ${lang}: keine JS-Fehler`, js.length===0, js.join(' | '));
  await ctx.close();
}
console.log('\n=== Newsletter: Abmeldung an Brevo (ein Formular fuer alle Sprachen) ===');
for (const [lang, vorsatz] of [['de',''],['fr','/fr'],['it','/it']]) {
  const {ctx,p,js}=await neu();
  let gesendet=null, ziel=null;
  await p.route(/^https:\/\/[^/]*sibforms\.com\//, r=>{ gesendet=r.request().postData(); ziel=r.request().url(); r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><p>ok</p>'}); });
  await p.goto(B+vorsatz+'/newsletter-abmelden/',{waitUntil:'networkidle'});
  const f=await p.$('form.newsletter-abmelden-form');
  pruef(`Abmelden ${lang}: Formular vorhanden`, !!f);
  if(f){
    const action = await f.getAttribute('action');
    await p.click('form.newsletter-abmelden-form [type=submit]').catch(()=>{});
    await p.waitForTimeout(400);
    pruef(`Abmelden ${lang}: leer wird nicht gesendet`, gesendet===null);
    await p.fill('#nl-ab-email','test@example.org');
    await p.click('form.newsletter-abmelden-form [type=submit]');
    await p.waitForSelector('form.newsletter-abmelden-form .form-success:not([hidden])',{timeout:5000}).catch(()=>{});
    const felder = new URLSearchParams(gesendet||'');
    pruef(`Abmelden ${lang}: an das Brevo-Abmeldeformular gesendet`, ziel===action && /sibforms\.com/.test(String(ziel)), String(ziel).slice(0,60));
    pruef(`Abmelden ${lang}: Feld EMAIL, Falle leer`, felder.get('EMAIL')==='test@example.org' && felder.get('email_address_check')==='', String(gesendet).slice(0,90));
    pruef(`Abmelden ${lang}: Meldung sichtbar`, await p.isVisible('form.newsletter-abmelden-form .form-success'));
  }
  pruef(`Abmelden ${lang}: keine JS-Fehler`, js.length===0, js.join(' | '));
  await ctx.close();
}
{
  const {ctx,p}=await neu();
  await p.route(/^https:\/\/[^/]*sibforms\.com\//, r=>r.abort());
  await p.goto(B+'/newsletter-einschreiben/',{waitUntil:'networkidle'});
  await p.fill('#nl-email','test@example.org');
  await p.check('form.newsletter-form input[name=OPT_IN]');
  await p.click('form.newsletter-form [type=submit]');
  await p.waitForSelector('form.newsletter-form .form-error:not([hidden])',{timeout:5000}).catch(()=>{});
  pruef('Newsletter: Brevo nicht erreichbar -> Fehlermeldung statt Dank', await p.isVisible('form.newsletter-form .form-error') && !(await p.isVisible('form.newsletter-form .form-success')));
  pruef('Newsletter: danach erneut absendbar', !(await p.isDisabled('form.newsletter-form [type=submit]')));
  await ctx.close();
}
{
  const {ctx,p}=await neu();
  await p.goto(B+'/newsletter-bestaetigt/',{waitUntil:'networkidle'});
  pruef('Newsletter: «Anmeldung bestaetigt» mit noindex', (await p.$$eval('meta[name=robots]', ms=>ms.map(m=>m.content))).some(c=>/noindex/.test(c)));
  pruef('Newsletter: «Anmeldung bestaetigt» nicht in der Suche', !(await p.$('main[data-pagefind-body]')));
  await ctx.close();
}


console.log(`\n==== ${ok} bestanden, ${fail} nicht ====`);
await b.close();
// Schlaegt eine Pruefung fehl, endet der Lauf mit Code 1 (fuer .github/workflows/pruefstand.yml)
process.exit(fail ? 1 : 0);
