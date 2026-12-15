// Prov av delningen och «Fler spel» (Carl 15 dec, Kontrolltornet «Dela + Fler spel»):
//  1. Fler spel läser listan från https://appar.8bitcat.io/flerspel (riktiga servern), utan Add & Conquer,
//     med Apples ikoner, och varje ruta länkar till apps.apple.com.
//  2. 📤 i menyn och «Tipsa en kompis» i ⚙️ delar https://apps.apple.com/app/id6844266864 via navigator.share,
//     och kopierar länken när delningsrutan saknas.
//  3. Utan nät visas reservlistan (js/more.js) med appens egna ikoner.
// Kräver att tools/serve.mjs kör (PORT, standard 8961).   node tools/dela-test.mjs [--en]   → shots/dela-*.png
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const require = createRequire(process.env.NPM || new URL('./_npm/', import.meta.url));
const { chromium } = require('playwright');
const en = process.argv.includes('--en');
const L = en ? 'en-' : 'sv-';
const out = fileURLToPath(new URL('../shots/', import.meta.url));
fs.mkdirSync(out, { recursive: true });
const RATT = 'https://apps.apple.com/app/id6844266864';
const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fel = 0;
const ok = (cond, text) => { console.log((cond ? '✓ ' : '✗ ') + text); if (!cond) fel++; };

async function oppna({ offline = false, utanShare = false } = {}) {
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: en ? 'en-US' : 'sv-SE' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.route('https://stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  if (offline) { await page.route('https://appar.8bitcat.io/**', (r) => r.abort()); await page.route('https://*.mzstatic.com/**', (r) => r.abort()); }
  await page.addInitScript((utan) => {
    window.__delat = [];
    if (utan) { try { delete Navigator.prototype.share; } catch { /* ok */ } navigator.share = undefined; }
    else navigator.share = async (d) => { window.__delat.push(d); };
    try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (s) => { window.__kopierat = s; } } }); } catch { /* ok */ }
  }, utanShare);
  await page.goto('http://localhost:' + (process.env.PORT || 8961) + '/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('#menu:not([hidden])', { timeout: 60000 });
  await page.waitForTimeout(500);
  if (await page.isVisible('#guide')) await page.click('#gSkip');
  return { ctx, page, errs };
}

// 0. Guiden (grundregel 1c): visas första gången, går vidare först när spelaren trycker på knappen den pekar på (ingen
//    «Nästa» där), allt annat är stoppat, uppgraderingen bjuds på, kan hoppas över och öppnas igen i ⚙️
{
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: en ? 'en-US' : 'sv-SE' });
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.route('https://stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await page.goto('http://localhost:' + (process.env.PORT || 8961) + '/');
  await page.waitForSelector('#menu:not([hidden])', { timeout: 60000 });
  await page.waitForTimeout(500);
  ok(await page.isVisible('#guide'), 'guiden visas första gången');
  const steg = () => page.evaluate(() => document.querySelector('#gStep').textContent.match(/\d+/)[0] | 0);
  const bild = async (i) => { await page.waitForTimeout(350); await page.screenshot({ path: out + `guide-${L}${i}.png` }); };
  await bild(1);
  ok(await page.isVisible('#gNext'), 'steg 1 förklarar och har «Nästa»');
  await page.locator('#shopBtn').dispatchEvent('click'); await page.waitForTimeout(150);
  ok(await page.isHidden('#shop') && (await steg()) === 1, 'ett tryck utanför (Butik) stoppas');
  await page.click('#gNext'); await page.waitForTimeout(150);
  ok((await steg()) === 2 && await page.isHidden('#gNext'), 'steg 2 pekar på uppgraderingarna, utan «Nästa»');
  await bild(2);
  await page.click('#play'); await page.waitForTimeout(150);
  ok((await steg()) === 2 && await page.isVisible('#menu'), 'SPELA går inte att trycka på i steg 2');
  const upFore = await page.evaluate(() => JSON.stringify(window.__sk.save.up));
  await page.click('#ups button:not([disabled])'); await page.waitForTimeout(200);
  ok((await steg()) === 3 && upFore !== await page.evaluate(() => JSON.stringify(window.__sk.save.up)), 'tryck på en uppgradering köper den (guiden bjuder) och går vidare');
  await bild(3);
  await page.click('#wpns .wp:not(.locked)'); await page.waitForTimeout(150);
  ok((await steg()) === 4, 'tryck på vapnet går vidare');
  await bild(4);
  await page.click('#misBtn'); await page.waitForTimeout(200);
  ok((await steg()) === 5 && await page.isVisible('#missions'), 'tryck på Dagens uppdrag öppnar dem och går vidare');
  await bild(5);
  await page.click('#misClose'); await page.waitForTimeout(200);
  ok((await steg()) === 6 && await page.isVisible('#menu'), 'Stäng tar tillbaka till menyn och sista steget');
  await bild(6);
  await page.click('#play'); await page.waitForTimeout(600);
  ok(!(await page.isVisible('#guide')) && await page.evaluate(() => window.__sk.G.playing), 'SPELA stänger guiden och startar banan');
  await page.reload(); await page.waitForSelector('#menu:not([hidden])', { timeout: 60000 }); await page.waitForTimeout(500);
  ok(!(await page.isVisible('#guide')), 'och visas inte igen vid nästa start');
  await page.click('#setBtn'); await page.click('#setGuide');
  ok(await page.isVisible('#guide'), '⚙️ «Så spelar du» öppnar guiden igen');
  await page.click('#gSkip');
  ok(!(await page.isVisible('#guide')), '«Hoppa över» stänger den');
  await page.locator('#shopBtn').dispatchEvent('click'); await page.waitForTimeout(150);
  ok(await page.isVisible('#shop'), 'efter guiden fungerar knapparna som vanligt');
  ok(!errs.length, 'inga fel i sidan' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await ctx.close();
}

// 1. Fler spel från servern
{
  const { ctx, page, errs } = await oppna();
  await page.screenshot({ path: out + `dela-${L}meny.png` });
  await page.click('#moreBtn');
  await page.waitForFunction(() => [...document.querySelectorAll('#moreGrid img')].some((i) => /mzstatic/.test(i.src)), null, { timeout: 15000 });
  await page.waitForTimeout(1500);
  const rutor = await page.$$eval('#moreGrid a', (as) => as.map((a) => ({ href: a.href, namn: a.textContent, ikon: a.querySelector('img').src })));
  ok(rutor.length >= 5, `Fler spel visar ${rutor.length} spel från servern`);
  ok(rutor.every((r) => r.href.startsWith('https://apps.apple.com/')), 'alla rutor länkar till apps.apple.com');
  ok(!rutor.some((r) => /id6844266864/.test(r.href) || /Add & Conquer/.test(r.namn)), 'Add & Conquer själv är inte med');
  ok(rutor.every((r) => /mzstatic\.com/.test(r.ikon)), 'ikonerna är Apples');
  console.log('  ' + rutor.map((r) => r.namn).join(' · '));
  await page.screenshot({ path: out + `dela-${L}flerspel.png` });
  // dela från menyn
  await page.click('#moreClose');
  await page.click('#shareBtn');
  await page.waitForTimeout(300);
  const d1 = await page.evaluate(() => window.__delat);
  ok(d1.length === 1 && d1[0].url === RATT, `📤 i menyn delar ${d1[0]?.url}`);
  ok(/Add & Conquer/.test(d1[0]?.text || ''), `texten: «${d1[0]?.text}»`);
  // dela från inställningarna
  await page.click('#setBtn');
  await page.click('#setShare');
  await page.waitForTimeout(300);
  const d2 = await page.evaluate(() => window.__delat);
  ok(d2.length === 2 && d2[1].url === RATT, `«Tipsa en kompis» i ⚙️ delar ${d2[1]?.url}`);
  await page.screenshot({ path: out + `dela-${L}installningar.png` });
  ok(!errs.length, 'inga fel i sidan' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await ctx.close();
}

// 2. Utan delningsruta: länken kopieras
{
  const { ctx, page, errs } = await oppna({ utanShare: true });
  await page.click('#setBtn');
  await page.click('#setShare');
  await page.waitForTimeout(300);
  const k = await page.evaluate(() => window.__kopierat);
  ok(k && k.endsWith(RATT), `utan delningsruta kopieras «${k}»`);
  ok(/kopierad|copied/i.test(await page.textContent('#setMsg')), 'och det står att länken är kopierad');
  ok(!errs.length, 'inga fel i sidan' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await ctx.close();
}

// 3. Utan nät: reservlistan med appens egna ikoner
{
  const { ctx, page, errs } = await oppna({ offline: true });
  await page.click('#moreBtn');
  await page.waitForTimeout(6500);
  const rutor = await page.$$eval('#moreGrid a', (as) => as.map((a) => ({ href: a.href, ikon: a.querySelector('img').getAttribute('src'), w: a.querySelector('img').naturalWidth })));
  ok(rutor.length >= 10, `offline visar reservlistan: ${rutor.length} spel`);
  ok(rutor.every((r) => r.ikon.startsWith('img/more/') && r.w > 0), 'med appens egna ikoner');
  ok(rutor.every((r) => r.href.startsWith('https://apps.apple.com/')), 'som länkar till apps.apple.com');
  await page.screenshot({ path: out + `dela-${L}offline.png` });
  ok(!errs.length, 'inga fel i sidan' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await ctx.close();
}

await br.close();
console.log(fel ? `\n${fel} fel` : '\nallt ok');
process.exit(fel ? 1 : 0);
