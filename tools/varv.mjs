// Spelar en hel bana i Chromium (liggande, GPU) och tar skärmbilder när något händer: horden, en minus-rad,
// vapenlådan, armé, slutet. Visar fel i sidan.   node tools/varv.mjs <bana>
import { createRequire } from 'node:module';
const require = createRequire(new URL('./_npm/', import.meta.url));
const { chromium } = require('playwright');
const out = new URL('../shots/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const L = +(process.argv[2] || 6), U = +(process.argv[3] ?? 4);
const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
const errs = [];
const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto('http://localhost:8957/');
await p.waitForSelector('#menu:not([hidden])', { timeout: 60000 });
await p.evaluate(([l, u]) => { const s = window.__sk.save; s.level = l; s.best = Math.max(s.best, l); s.up = { start: u, dmg: u, rate: u }; s.crateHints = 0; }, [L, U]);
await p.click('#play');
// boten: bästa porten, skjut på bättre lådor och spring in om truppen har råd
await p.evaluate(() => {
  const { G } = window.__sk;
  window.__shots = [];
  setInterval(() => {
    const g = G.game; if (!g || !G.playing) return;
    const val = o => o.op === '+' ? g.n + o.v : o.op === '-' ? g.n - o.v : o.op === 'x' ? g.n * o.v : g.n / o.v;
    const cr = g.objs.find(o => o.kind === 'crate' && !o.dead && !o.used && o.z < g.z && g.z - o.z < 40 && g.n > o.hp * 1.4);
    const ahead = g.objs.filter(o => o.kind === 'gate' && !o.used && o.rev !== 0 && o.z < g.z && g.z - o.z < 28).sort((a, b) => b.z - a.z);
    if (cr) G.target = cr.x;
    else if (ahead.length) { const row = ahead.filter(o => Math.abs(o.z - ahead[0].z) < 0.5); const best = row.reduce((a, b) => val(a) >= val(b) ? a : b); G.target = (best.x0 + best.x1) / 2; }
    // vad som syns just nu
    const near = o => o.z < g.z && g.z - o.z < 22;
    const want = (k, f) => { if (!window.__shots.includes(k) && g.objs.some(o => near(o) && f(o))) window.__shots.push(k); };
    want('horde', o => o.horde === 1 && o.count > 0);
    want('minus', o => o.kind === 'gate' && o.sort === 'minus' && !o.used);
    want('tre', o => o.kind === 'gate' && o.sort === 'tre' && !o.used);
    want('ganger', o => o.kind === 'gate' && o.sort === 'ganger' && !o.used);
    want('lada', o => o.kind === 'crate' && !o.dead);
    want('filer', o => o.kind === 'lanes');
  }, 100);
});
const taken = new Set();
const t0 = Date.now();
for (;;) {
  await p.waitForTimeout(250);
  const st = await p.evaluate(() => ({ s: window.__shots, state: window.__sk.G.game.state, n: window.__sk.G.game.n, z: Math.round(window.__sk.G.game.z), end: Math.round(window.__sk.G.game.lv.finishZ) }));
  for (const k of st.s) if (!taken.has(k)) { taken.add(k); await p.screenshot({ path: out + `v${L}-${k}.png` }); console.log('bild', k, 'z', st.z, 'n', st.n); }
  if (st.state === 'won' || st.state === 'lost' || Date.now() - t0 > 400000) { console.log('slut', st.state, 'n', st.n, 'z', st.z, '/', st.end, Math.round((Date.now() - t0) / 1000) + ' s'); break; }
}
await p.waitForTimeout(1500); await p.screenshot({ path: out + `v${L}-slut.png` });
console.log(errs.length ? 'FEL:\n' + errs.join('\n') : 'inga fel i sidan');
await b.close();
