// App Store-skärmbilder med rubrik: iPhone 6,3" (1206×2622) och iPad 13" (2064×2752) → app/store/skarmbilder/<en|sv>/
//   node tools/serve.mjs 8977 &   PORT=8977 node tools/skarmbilder.mjs [en|sv|alla]   (utan språk: alla)
// Ritas med grafikkortet (Chromium headless, ANGLE D3D11).
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(new URL('./_npm/', import.meta.url));
const { chromium } = require('playwright');
const ROOT = new URL('../app/store/skarmbilder/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const RUB = {
  en: ['Multiply your army ×3', 'Pick the right gates', 'Grow a huge army', 'Sacrifice troops for weapons', 'Rockets, lasers & more', 'Beat the boss', 'Eight places to conquer'],
  sv: ['Gångra din armé ×3', 'Välj rätt portar', 'Bygg en jättearmé', 'Offra soldater för vapen', 'Raketer, laser och mer', 'Besegra bossen', 'Åtta platser att erövra'],
};
// varje bild: bana, vapen, och hur spelet ställs upp (körs i sidan)
const SCENER = [
  { level: 9, wpn: 'laser', setup: 'giant', n: 420 },   // 1.3 (rapportens p8): jättearmé framför en ×3-port
  { level: 1, wpn: 'gevar', setup: 'triple', n: 34 },
  { level: 7, wpn: 'kulspruta', setup: 'gate', n: 160 },
  { level: 8, wpn: 'hagel', setup: 'crate', n: 70 },
  { level: 8, wpn: 'raket', setup: 'army', n: 120 },
  { level: 10, wpn: 'laser', setup: 'boss', n: 45 },
  { level: 104, wpn: 'laser', setup: 'army', n: 140 },
];
const langs = (process.argv[2] && process.argv[2] !== 'alla') ? [process.argv[2]] : ['en', 'sv'];
const b = await chromium.launch({ channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
for (const lang of langs) {
  const out = ROOT + lang + '/'; fs.mkdirSync(out, { recursive: true });
  for (const [dev, vp, dsf] of [['iphone', { width: 402, height: 874 }, 3], ['ipad', { width: 1032, height: 1376 }, 2]].filter(d => !process.env.DEV || d[0] === process.env.DEV)) {
    for (let i = 0; i < SCENER.length; i++) {
      const S = SCENER[i];
      const c = await b.newContext({ viewport: vp, deviceScaleFactor: dsf, locale: lang === 'sv' ? 'sv-SE' : 'en-US', hasTouch: true });
      const p = await c.newPage();
      // banorna slumpas vid varje start: försök igen tills banan har det scenen behöver (filväggar, låda …)
      for (let f = 1; ; f++) {
      await p.goto(`http://localhost:${process.env.PORT || 8977}/`); await p.waitForSelector('#menu:not([hidden])', { timeout: 60000 });
      await p.evaluate(S => { const { save } = window.__sk; save.level = S.level; save.best = Math.max(save.best || 1, S.level); save.guideLvl = 1; save.gava = { dag: Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5), svit: 1 }; document.querySelector('#gift').hidden = true; save.notisAsked = 1; save.tips = { crate: 9, lane: 9, barrel: 9, gate: 9 }; save.wpn = S.wpn; save.crateHints = 9; save.weapons = ['gevar', 'kulspruta', 'hagel', 'raket', 'laser']; save.coins = 240; }, S);
      if (await p.isVisible('#guide')) await p.click('#gSkip');
      await p.evaluate(() => { document.querySelector('#gift').hidden = true; document.querySelector('#menu').hidden = false; document.querySelector('#play').click(); });
      const ok = await p.evaluate(S => { try {
        const { G } = window.__sk, g = G.game;
        g.n = S.n;
        const clear = z => { for (const o of g.objs) if (o.z > z) o.used = o.dead = 1; };
        if (S.setup === 'triple') { const l = g.objs.find(o => o.kind === 'lanes'); const col = g.objs.find(o => o.small); g.z = l.z0 + 9; g.x = (col.x0 + col.x1) / 2; clear(l.z0 + 2); }
        if (S.setup === 'giant') { const gt = g.objs.filter(o => o.kind === 'gate' && !o.small && !o.big).sort((a, b) => b.z - a.z)[1]; const pair = g.objs.filter(o => o.kind === 'gate' && Math.abs(o.z - gt.z) < 0.01).sort((a, b) => a.x0 - b.x0); if (pair.length !== 2) return false; pair[0].op = 'x'; pair[0].v = 3; if (pair[1]) { pair[1].op = '+'; pair[1].v = 50; } g.z = gt.z + 20; g.x = (pair[0].x0 + pair[0].x1) / 2; clear(gt.z + 2); }
        if (S.setup === 'gate') { const gt = g.objs.filter(o => o.kind === 'gate' && !o.small && !o.big).sort((a, b) => b.z - a.z)[2]; const pair = g.objs.filter(o => o.kind === 'gate' && Math.abs(o.z - gt.z) < 0.01); if (pair.length !== 2) return false; pair[0].op = 'x'; pair[0].v = 3; pair[1].op = '-'; pair[1].v = 25; g.z = gt.z + 17; g.x = (pair[0].x0 + pair[0].x1) / 2; clear(gt.z + 2); }
        if (S.setup === 'crate') { const cr = g.objs.find(o => o.kind === 'crate'); cr.weapon = 'raket'; g.z = cr.z + 15; g.x = cr.x * 0.7; clear(cr.z + 2); }
        if (S.setup === 'army') { const a = g.objs.find(o => o.kind === 'army' && o.x1 - o.x0 > 6) || g.objs.find(o => o.kind === 'army'); a.count = Math.max(a.count, S.wpn === 'raket' ? 600 : 260); if (S.wpn === 'raket') { a.depth = 13; a.tough = 1; } g.z = a.z + 22; g.x = 0; clear(a.z + 2); }
        if (S.setup === 'boss') { g.z = g.boss.z + 20; g.x = 0; for (const o of g.objs) o.used = o.dead = 1; }
        G.target = g.x; window.__sk.hold = g.x; return true;
      } catch { return false; } }, S);
      if (ok) break;
      if (f >= 25) throw new Error(`bana ${S.level} fick aldrig ${S.setup}`);
      }
      // vapenlådan: rätt vapen på lådan syns först när banan byggs om – bygg om grafiken
      if (['crate', 'gate', 'giant'].includes(S.setup)) await p.evaluate(() => { const { G, gfx } = window.__sk; gfx.build(G.game); });
      await p.waitForTimeout(S.setup === 'boss' ? 2600 : S.setup === 'army' || S.setup === 'giant' ? 1500 : 1100);
      await p.evaluate(([t, dev]) => {
        window.__sk.G.playing = false;
        document.querySelector('#banner').style.display = 'none';
        for (const q of ['.top', '#wpnBox', '#bossBox', '#pauseBtn', '#tip', '#tipHand', '#vignette']) document.querySelector(q).style.visibility = 'hidden';
        const d = document.createElement('div');
        d.textContent = t;
        Object.assign(d.style, { position: 'fixed', left: '0', right: '0', top: '0', padding: dev === 'ipad' ? '46px 30px 80px' : '58px 20px 70px', textAlign: 'center', font: `900 ${dev === 'ipad' ? 58 : 38}px system-ui,-apple-system,sans-serif`, color: '#fff', textShadow: '0 3px 0 rgba(0,0,0,.35)', background: 'linear-gradient(rgba(16,30,56,.85), rgba(16,30,56,0))', zIndex: 50, letterSpacing: '.5px' });
        document.body.appendChild(d);
      }, [RUB[lang][i], dev]);
      await p.waitForTimeout(150);
      await p.screenshot({ path: out + `${dev}-${i + 1}.png` });
      await c.close();
    }
  }
  console.log('✓', lang);
}
await b.close();
