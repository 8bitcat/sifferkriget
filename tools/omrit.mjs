// Före/efter-bilder av omritningen i 390×844:  node tools/omrit.mjs <fore|efter> [scen …] [--port 8977]
// → tools/out/omritning/<scen>-<fore|efter>.png. Delas upp på fyra flikar samtidigt.
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs';
const { chromium } = createRequire(new URL('./_npm/', import.meta.url))('playwright');
const a = process.argv.slice(2), tag = a[0], pi = a.indexOf('--port'), PORT = pi > 0 ? a[pi + 1] : '8978';
const val = a.slice(1).filter((x, i) => !x.startsWith('--') && a[i] !== '--port');
const out = fileURLToPath(new URL('./out/omritning/', import.meta.url)); fs.mkdirSync(out, { recursive: true });
const S = {};
for (const [n, l] of [['stad', 7], ['oken', 8], ['djungel', 9], ['vinter', 4], ['hav', 5], ['vulkan', 6], ['kristall', 101], ['moln', 102]]) S['plats-' + n] = { l, n: 60, z: 40, s: 1800 };
for (const [n, l] of [['boss', 10], ['storboss', 25], ['megaboss', 100], ['kristalljatten', 110], ['titanen', 130]]) S[n] = { l, n: 160, boss: 1, s: 1500 };
S.trupp = { l: 7, n: 26, z: 30, s: 900, cam: { pos: [2.6, 2.2, -4.2], look: [0, 0.5, 0] } };
S.roda = { l: 7, n: 60, army: 1, s: 700, cam: { pos: [0, 3.4, -4], look: [0, 0.4, -13] } };
S.portar = { l: 8, n: 30, gate: 1, s: 600 };
S.lada = { l: 9, n: 60, kind: 'crate', s: 500 }; S.tunna = { l: 9, n: 60, kind: 'barrel', s: 500 };
S.mal = { l: 7, n: 80, fin: 1, s: 300 }; S.malgang = { l: 7, n: 80, fin: 2, s: 1900 };
for (const w of ['gevar', 'kulspruta', 'hagel', 'raket', 'laser', 'plasma', 'blixt']) S['vapen-' + w] = { l: 7, n: 1, w, s: 700, z: 30, cam: { pos: [1.5, 1.2, -1.7], look: [0, 0.5, -0.1] } };
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
const ko = Object.entries(S).filter(([k]) => !val.length || val.some(v => k.startsWith(v))); let fel = 0;
async function arb() {
  const c = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'sv-SE' });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) errs.push(m.text()); });
  await p.route('https://stats.8bitcat.io/**', r => r.fulfill({ status: 204, body: '' }));
  await p.addInitScript(() => localStorage.setItem('sifferkriget', JSON.stringify({ level: 27, best: 131, coins: 1450, up: { start: 9, dmg: 6, rate: 5 }, weapons: ['gevar', 'kulspruta', 'hagel', 'raket', 'laser', 'plasma', 'blixt'], wpn: 'gevar', guide: 1, crateHints: 4, seen: { mis: 1, col: 1 }, notisAsked: true, tips: { gate: 1, lanes: 1, barrel: 3 }, guideLvl: 1, gava: { dag: Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5), svit: 3, nad: false } })));
  for (let j; (j = ko.shift());) {
    const [namn, s] = j; errs.length = 0;
    await p.goto(`http://localhost:${PORT}/`); await p.waitForSelector('#menu:not([hidden])', { timeout: 25000 });
    await p.evaluate(s => { const { save } = window.__sk; save.level = s.l; if (s.w) save.wpn = s.w; }, s);
    await p.click('#play'); await p.waitForTimeout(1000);
    await p.evaluate(s => { const { G } = window.__sk, g = G.game; g.n = s.n; const gfx = window.__sk.gfx || G.gfx;
      const o = s.gate ? g.objs.find(o => o.kind === 'gate' && o.z < g.z - 40) : s.army ? g.objs.find(o => o.kind === 'army' && o.z < g.z - 30) : s.kind ? g.objs.find(o => o.kind === s.kind) : null;
      if (s.z) g.z -= s.z; if (o) g.z = o.z + (s.army ? 17 : 15); if (s.boss) { for (const q of g.objs) q.dead = q.used = 1; g.z = g.boss.z + 24; }
      if (s.fin) { for (const q of g.objs) q.dead = q.used = 1; g.z = g.lv.finishZ + (s.fin === 2 ? 1 : 14); }
      if (s.cam && gfx) gfx.camOverride = s.cam; document.getElementById('banner').style.display = 'none'; }, s);
    await p.waitForTimeout(s.s); await p.screenshot({ path: `${out}${namn}-${tag}.png` });
    if (errs.length) fel++; console.log(errs.length ? '✗' : '✓', namn, errs.join(' | '));
  }
  await c.close();
}
await Promise.all([arb(), arb(), arb(), arb()]); await br.close(); process.exit(fel ? 1 : 0);
