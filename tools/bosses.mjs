// Skärmbilder av bossarna (bana 10, 25, 100), mållinjen på en vanlig bana och bankartan.   node tools/bosses.mjs
import { createRequire } from 'node:module';
const require = createRequire(new URL('./_npm/', import.meta.url));
const { chromium } = require('playwright');
const out = new URL('../shots/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
const errs = [];
const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto('http://localhost:8957/');
await p.waitForSelector('#menu:not([hidden])', { timeout: 60000 });
await p.evaluate(() => { const s = window.__sk.save; s.best = 37; s.level = 25; });
await p.click('#play'); await p.waitForTimeout(300);
await p.evaluate(() => { window.__sk.G.playing = false; });
await p.evaluate(() => { document.getElementById('menu').hidden = false; document.getElementById('result').hidden = true; });
await p.click('#mapBtn'); await p.waitForTimeout(400); await p.screenshot({ path: out + 'b-karta.png' });
await p.click('#mapClose');
for (const [lvl, n] of [[9, 0], [10, 300], [25, 900], [100, 2500]]) {
  await p.evaluate(l => { window.__sk.save.level = l; }, lvl);
  await p.click('#play'); await p.waitForTimeout(500);
  await p.evaluate(n => { const g = window.__sk.G.game; g.n = n || 40; g.z = n ? g.boss.z + 30 : g.lv.finishZ + 14; for (const o of g.objs) o.dead = o.used = 1; }, n);
  for (const s of [2.5, 6]) { await p.waitForTimeout(s === 2.5 ? 2500 : 3500); await p.screenshot({ path: out + `b-${lvl}-${s}.png` }); }
  const st = await p.evaluate(() => { const g = window.__sk.G.game; return { kind: g.kind, n: Math.round(g.n), state: g.state, hp: Math.round(g.boss.hp), objs: g.objs.filter(o => o.summoned).length }; });
  console.log(lvl, JSON.stringify(st));
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const G = window.__sk.G; G.playing = false; document.getElementById('result').hidden = true; document.getElementById('menu').hidden = false; });
}
console.log('fel', JSON.stringify(errs));
await b.close();
