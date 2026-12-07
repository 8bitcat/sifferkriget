// Provkörning i Chromium (iPhone-storlek, stående) med skärmbilder i shots/. En enkel bot styr.
import { createRequire } from 'node:module';
const require = createRequire(new URL('./_npm/', import.meta.url));
const { chromium } = require('playwright');
const out = new URL(process.env.LAND ? '../shots/land-' : '../shots/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
const c = await b.newContext({ viewport: process.env.LAND ? { width: 844, height: 390 } : { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto('http://localhost:8957/' + (process.argv[2] ? '#' + process.argv[2] : ''));
await p.waitForSelector('#menu:not([hidden])', { timeout: 60000 });
await p.waitForTimeout(800);
await p.screenshot({ path: out + 's0-meny.png' });
const lvl = +(process.argv[3] || 0);
if (lvl) await p.evaluate(l => { window.__sk.save.level = l; }, lvl);
await p.click('#play');
// bot: styr mot bästa porten framför
await p.evaluate(() => {
  const { G } = window.__sk;
  setInterval(() => {
    const g = G.game; if (!g || !G.playing) return;
    const ahead = g.objs.filter(o => o.kind === 'gate' && !o.used && o.z < g.z && g.z - o.z < 28).sort((a, b) => b.z - a.z);
    if (!ahead.length) return;
    const row = ahead.filter(o => Math.abs(o.z - ahead[0].z) < 0.5);
    const val = o => o.op === '+' ? g.n + o.v : o.op === '-' ? g.n - o.v : o.op === 'x' ? g.n * o.v : g.n / o.v;
    const best = row.reduce((a, b) => val(a) >= val(b) ? a : b);
    G.target = (best.x0 + best.x1) / 2;
  }, 100);
});
if (process.argv[4] === 'boss') await p.evaluate(() => { const g = window.__sk.G.game; g.n = 60; g.z = g.boss.z + 26; for (const o of g.objs) o.dead = o.used = 1; });
if (process.argv[4] === 'triple') await p.evaluate(() => { const g = window.__sk.G.game; const l = g.objs.find(o => o.kind === 'lanes'); g.n = 30; g.z = l.z0 + 18; for (const o of g.objs) if (o.z > l.z0 + 2) o.used = o.dead = 1; });
const times = process.argv[4] ? [3, 7, 12] : [2, 6, 11, 17, 24];
let last = 0;
for (const t of times) { await p.waitForTimeout((t - last) * 1000); last = t; await p.screenshot({ path: out + `s${t}.png` }); }
const st = await p.evaluate(() => { const g = window.__sk.G.game; return { n: g.n, z: Math.round(g.z), state: g.state, fps: 0 }; });
console.log(JSON.stringify(st), 'fel', JSON.stringify(errs));
await b.close();
