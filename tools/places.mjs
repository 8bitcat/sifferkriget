// Skärmbilder av alla sex platserna (bana 1–6) och av vapnen: node tools/places.mjs   → shots/plats-<n>.png, shots/vapen-<id>.png
import { createRequire } from 'node:module';
const require = createRequire(new URL('./_npm/', import.meta.url));
const { chromium } = require('playwright');
const out = new URL('../shots/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5 });
const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto('http://localhost:8957/');
await p.waitForSelector('#menu:not([hidden])', { timeout: 60000 });
const only = process.argv[2];
if (!only || only === 'plats') for (let l = 1; l <= 6; l++) {
  await p.evaluate(l => { const { save } = window.__sk; save.level = l; document.getElementById('play').click(); }, l);
  // fram till vapenlådan
  await p.evaluate(() => { const g = window.__sk.G.game; const cr = g.objs.find(o => o.kind === 'crate'); g.n = 40; g.z = cr.z + 14; g.x = cr.x; for (const o of g.objs) if (o.z > cr.z + 2) o.used = o.dead = 1; window.__sk.G.target = cr.x; });
  await p.waitForTimeout(1600);
  await p.screenshot({ path: out + `plats-${l}.png` });
  await p.evaluate(() => { window.__sk.G.playing = false; });
}
if (!only || only === 'vapen') for (const w of ['kulspruta', 'hagel', 'raket', 'laser']) {
  await p.evaluate(w => { const { save, G } = window.__sk; save.level = 7; save.wpn = w; document.getElementById('play').click(); const g = G.game; const a = g.objs.find(o => o.kind === 'army'); g.n = 60; g.z = a.z + 16; g.x = (a.x0 + a.x1) / 2; for (const o of g.objs) if (o.z > a.z + 2) o.used = o.dead = 1; G.target = g.x; }, w);
  await p.waitForTimeout(1400);
  await p.screenshot({ path: out + `vapen-${w}.png` });
  await p.evaluate(() => { window.__sk.G.playing = false; });
}
await p.evaluate(() => { const { save } = window.__sk; save.level = 1; save.wpn = 'gevar'; save.weapons = ['gevar', 'kulspruta', 'hagel']; });
console.log('fel', JSON.stringify(errs));
await b.close();
