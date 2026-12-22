// Textkoll i alla 15 språk och tre skärmar: text som inte får plats, rutor utanför skärmen (med notch och hemlinje) och små knappar.
// node tools/ui-koll.mjs [--port 8978]   → listar fel, bilder i tools/out/koll/
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire(new URL('./_npm/', import.meta.url))('playwright');
const pi = process.argv.indexOf('--port'), PORT = pi > 0 ? process.argv[pi + 1] : '8978';
fs.mkdirSync('tools/out/koll', { recursive: true });
const SPR = ['sv', 'en', 'de', 'es', 'fr', 'it', 'nl', 'nb', 'da', 'fi', 'pl', 'pt', 'tr', 'id', 'cs'];
const MATT = { liten: [375, 667, { top: 20, bottom: 0, left: 0, right: 0 }], stor: [390, 844, { top: 47, bottom: 34, left: 0, right: 0 }], liggande: [844, 390, { top: 0, bottom: 21, left: 47, right: 47 }] };
const RUTOR = { menu: null, settings: '#setBtn', shop: '#shopBtn', collection: '#colBtn', missions: '#misBtn', modes: '#modesBtn', camp: '#campBtn', map: '#mapBtn', wsheet: '#wpns .wp.on' };
const idag = new Date(); const dag = `${idag.getFullYear()}-${String(idag.getMonth() + 1).padStart(2, '0')}-${String(idag.getDate()).padStart(2, '0')}`;
const SAVE = { level: 27, best: 31, coins: 21450, up: { start: 9, dmg: 6, rate: 5 }, weapons: ['gevar', 'kulspruta', 'hagel', 'raket', 'laser'], wpn: 'raket', guide: 1, crateHints: 4, seen: {}, notisAsked: true, tips: { gate: 1, lanes: 1, barrel: 3 }, guideLvl: 1, gava: { d: dag, n: 1 } };
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); const fel = new Set(); let n = 0;
const nyckel = (fs.readFileSync('js/main.js', 'utf8') + fs.readFileSync('tools/prov13.mjs', 'utf8')).match(/localStorage\.setItem\('([^']+)'/)?.[1];
async function kor(l) {
  const ctx = await b.newContext({ locale: l, viewport: { width: 375, height: 667 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }), p = await ctx.newPage();
  p.on('pageerror', e => fel.add(l + ' JS ' + e.message));
  await p.addInitScript(([k, s]) => localStorage.setItem(k, s), [nyckel, JSON.stringify(SAVE)]);
  const cdp = await ctx.newCDPSession(p);
  await p.goto(`http://127.0.0.1:${PORT}/`); await p.waitForFunction(() => window.__sk && !document.getElementById('menu').hidden, null, { timeout: 30000 }); await p.waitForTimeout(500);
  for (const [m, [w, h, ins]] of Object.entries(MATT)) {
    await p.setViewportSize({ width: w, height: h }); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: ins }).catch(e => fel.add('insets ' + e.message));
    for (const [id, knapp] of Object.entries(RUTOR)) {
      await p.evaluate(([id, kn]) => { document.getElementById('gift').hidden = true; for (const o of document.querySelectorAll('.overlay')) if (o.id !== 'menu') o.hidden = true; const me = document.getElementById('menu'); me.hidden = false; if (kn) document.querySelector(kn).click(); }, [id, knapp]); await p.waitForTimeout(90);
      const r = await p.evaluate(([id, w, h, ins]) => { const u = [], rot = document.getElementById(id); if (rot.hidden) return ['öppnades inte'];
        const c = rot.querySelector('.card'), cr = c.getBoundingClientRect();
        if (c.scrollHeight > c.clientHeight + 2 && h > 500) u.push('kortet rullar ' + (c.scrollHeight - c.clientHeight)); if (cr.top < ins.top - 1 || cr.bottom > h - ins.bottom + 1 || cr.left < ins.left - 1 || cr.right > w - ins.right + 1) u.push(`kortet utanför ${Math.round(cr.left)},${Math.round(cr.top)}–${Math.round(cr.right)},${Math.round(cr.bottom)}`);
        for (const e of rot.querySelectorAll('button,a,b,small,span,h1,h2,p,em')) { const q = e.getBoundingClientRect(); if (!q.width || !e.textContent.trim()) continue; const namn = (e.id || e.className || e.tagName) + ' «' + e.textContent.trim().slice(0, 26) + '»';
          const kn = e.closest('button,a,.prod,.mis,.bld,.md') || c, k = kn.getBoundingClientRect(); const tn = [...e.childNodes].filter(x => x.nodeType === 3 && x.data.trim()); if (!tn.length && !e.matches('button,a')) continue; const rg = document.createRange(); if (tn.length) { rg.setStartBefore(tn[0]); rg.setEndAfter(tn[tn.length - 1]); } else rg.selectNode(e); const t = rg.getBoundingClientRect();
          if (tn.length && !e.matches('.nb,.cnt,.bestb,.st,.x2,.nb *,.bestb *,.st *') && (t.left < k.left + 1 || t.right > k.right - 1 || t.bottom > k.bottom + 1 && kn !== c)) u.push('text utanför ' + namn);
          if (getComputedStyle(e).textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) u.push('avkortad ' + namn);
          if (e.matches('button,a') && (q.height < 43.5 || q.width < 36)) u.push(`liten ${Math.round(q.width)}×${Math.round(q.height)} ` + namn); }
        return u; }, [id, w, h, ins]);
      n++; r.forEach(x => fel.add(`${m} ${id} ${l}: ${x}`)); if (l === 'sv' || l === 'de') await p.screenshot({ path: `tools/out/koll/${m}-${id}-${l}.png` });
    } }
  await ctx.close();
}
const ko = [...SPR]; await Promise.all([1, 2, 3, 4, 5].map(async () => { while (ko.length) { const l = ko.shift(); await kor(l).catch(e => fel.add(l + ' ' + e.message.slice(0, 160))); } }));
await b.close(); console.log([...fel].join('\n')); console.log(`${n} rutor kontrollerade, ${fel.size} fel`);
