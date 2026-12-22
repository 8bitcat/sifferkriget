// Prestanda: tid per bild, trianglar och ritanrop på tunga lägen. node tools/fps.mjs [port] [rot-url]
import { createRequire } from 'node:module'; const { chromium } = createRequire(new URL('./_npm/', import.meta.url))('playwright');
const PORT = process.argv[2] || 8978;
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-frame-rate-limit', '--disable-gpu-vsync'] });
for (const lv of [3, 9, 30, 100, 105]) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
  await p.addInitScript(l => localStorage.setItem('sifferkriget', JSON.stringify({ level: l, best: l, coins: 0, up: { start: 9, dmg: 6, rate: 5 }, weapons: ['gevar'], wpn: 'gevar', guide: 1, notisAsked: true, guideLvl: 1, tips: { gate: 1, lanes: 1, barrel: 3 }, gava: { dag: 99999, svit: 1 } })), lv);
  await p.goto(`http://127.0.0.1:${PORT}/`); await p.waitForFunction(() => window.__sk && !document.getElementById('menu').hidden, null, { timeout: 30000 });
  await p.evaluate(() => { document.getElementById('gift').hidden = true; document.getElementById('menu').hidden = false; document.getElementById('play').click(); });
  await p.evaluate(() => { const g = window.__sk.G.game; g.n = 400; setInterval(() => { g.n = 400; }, 50); });
  const r = await p.evaluate(() => new Promise(k => { const t = []; let s = performance.now(); const gi = window.__sk.gfx.renderer.info; let tri = 0, dc = 0; const f = () => { const n = performance.now(); t.push(n - s); s = n; tri = Math.max(tri, gi.render.triangles); dc = Math.max(dc, gi.render.calls); t.length < 400 ? requestAnimationFrame(f) : (t.sort((a, b) => a - b), k({ median: +t[200].toFixed(2), p95: +t[380].toFixed(2), tri, dc })); }; requestAnimationFrame(f); }));
  console.log('bana', lv, JSON.stringify(r)); await p.close();
}
await b.close();
