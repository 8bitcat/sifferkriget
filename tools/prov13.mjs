// Prov av rapportvalen i 1.3 (Carls val i apprapporten 17 dec): skärmbilder i iPhone-mått av varje läge.
//   node tools/prov13.mjs [läge …] [--en] [--port 8977]   → shots/p13-<läge>.png
// Kräver tools/serve.mjs på porten. Lägena står i LAGEN nedan. Utan läge körs alla.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const require = createRequire(new URL('./_npm/', import.meta.url));
const { chromium } = require('playwright');
const args = process.argv.slice(2), en = args.includes('--en');
const pi = args.indexOf('--port'), PORT = pi >= 0 ? args[pi + 1] : '8977';
const val = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--port');
const out = fileURLToPath(new URL('../shots/', import.meta.url)); fs.mkdirSync(out, { recursive: true });
const SPELARE = { level: 27, best: 31, coins: 1450, up: { start: 9, dmg: 6, rate: 5 }, weapons: ['gevar', 'kulspruta', 'hagel', 'raket', 'laser'], wpn: 'raket',
  guide: 1, crateHints: 4, seen: { mis: 1, col: 1 }, notisAsked: true, tips: { gate: 1, lanes: 1, barrel: 3 }, guideLvl: 1, gava: 'idag' };
const NY = null;

// varje läge: sparning (null = ny spelare) och vad som görs innan bilden tas
const LAGEN = {
  meny: { save: SPELARE },
  menyny: { save: NY, gor: async p => { await p.click('#gSkip').catch(() => {}); } },
  vapenpil: { save: SPELARE, gor: async p => { await p.click('#wpns .pil'); } },
  karta: { save: SPELARE, gor: async p => { await p.click('#mapBtn'); } },
  butik: { save: SPELARE, gor: async p => { await p.click('#shopBtn'); await p.waitForTimeout(300); } },
  samling: { save: { ...SPELARE, medals: ['first', 'boss1'] }, gor: async p => { await p.click('#colBtn'); await p.click('#tabSkin'); } },
  installningar: { save: SPELARE, gor: async p => { await p.click('#setBtn'); } },
  banan: { save: SPELARE, gor: async p => { await p.click('#play'); await spring(p, 2.5); } },
  paus: { save: SPELARE, gor: async p => { await p.click('#play'); await spring(p, 1.5); await p.click('#pauseBtn'); } },
  lada: { save: { ...SPELARE, crateHints: 0 }, gor: async p => { await p.click('#play'); await p.evaluate(() => { const { G } = window.__sk; const c = G.game.objs.find(o => o.kind === 'crate'); if (c) G.game.z = c.z + 45; }); await spring(p, 1.0); } },
  forlust: { save: SPELARE, gor: async p => { await p.click('#play'); await spring(p, 0.5); await p.evaluate(() => { const g = window.__sk.G.game; g.z = g.lv.finishZ * 0.9; g.n = 0; g.lastHit = 'army'; }); await spring(p, 2.0); } },
  vinst: { save: SPELARE, gor: async p => { await p.click('#play'); await spring(p, 0.5); await p.evaluate(() => { const g = window.__sk.G.game; g.n = 300; g.z = g.lv.finishZ + 2; for (const o of g.objs) if (o.kind === 'army') o.dead = 1; }); await spring(p, 4.5); } },
  jubel: { save: SPELARE, gor: async p => { await p.click('#play'); await spring(p, 0.5); await p.evaluate(() => { const g = window.__sk.G.game; g.n = 120; g.z = g.lv.finishZ + 2; for (const o of g.objs) if (o.kind === 'army') o.dead = 1; }); await spring(p, 1.4); } },
  bossfall: { save: { ...SPELARE, level: 30 }, gor: async p => { await p.click('#play'); await p.evaluate(() => { const g = window.__sk.G.game; g.n = 200; g.z = g.boss.z + 24; for (const o of g.objs) o.dead = o.used = 1; g.state = 'boss'; g.boss.hp = 1; }); await spring(p, 1.0); } },
  ben: { save: { ...SPELARE, up: { start: 0, dmg: 6, rate: 5 } }, gor: async p => { await p.click('#play'); await spring(p, 0.6); await p.evaluate(() => { window.__sk.gfx.camOverride = { pos: [2.6, 0.9, -2.2], look: [0, 0.45, 0] }; }); await spring(p, 0.4); } },
  erbjudande: { save: { ...SPELARE, level: 10, best: 10 }, gor: async p => { await p.click('#play'); await p.evaluate(() => { const g = window.__sk.G.game; g.n = 200; g.z = g.boss.z + 24; for (const o of g.objs) o.dead = o.used = 1; g.state = 'boss'; g.boss.hp = 0.5; }); await spring(p, 3.5); await p.click('#next'); await p.waitForTimeout(500); } },
  butikbild: { save: { ...SPELARE, level: 12, best: 12 }, gor: async p => { await p.click('#shopBtn'); await p.waitForTimeout(300); await p.evaluate(() => {
    const P = { startpaket: '$1.99', dubbla: '$3.99', titanpaket: '$2.99', uniformer: '$2.99', myntsack: '$0.99' };
    for (const b of document.querySelectorAll('#shopList button[data-k]')) { b.textContent = P[b.dataset.k]; b.disabled = false; }
    document.getElementById('shopMsg').textContent = ''; document.querySelector('[data-p="dubbla"]').classList.add('mark'); }); await p.waitForTimeout(500); } },
  notis: { save: { ...SPELARE, notisAsked: false, level: 1, best: 1 }, gor: async p => { await p.evaluate(() => { window.__notisTest = true; }); await p.click('#play'); await spring(p, 0.5); await p.evaluate(() => { const g = window.__sk.G.game; g.n = 20; g.z = g.lv.finishZ + 2; for (const o of g.objs) if (o.kind === 'army') o.dead = 1; }); await spring(p, 4.5); await p.click('#next'); await p.waitForTimeout(400); } },
  guidebana: { save: NY, gor: async p => { await p.click('#gSkip').catch(() => {}); await p.evaluate(() => { const s = window.__sk.save; delete s.guideLvl; }); await p.click('#play'); await spring(p, 3.0); } },
  guidebot: { save: NY, gor: async p => { await p.click('#gSkip').catch(() => {}); await p.click('#play');
    await p.evaluate(() => { const { G } = window.__sk; setInterval(() => { const o = G.lg?.tip; if (o) G.target = (o.x0 + o.x1) / 2; }, 50); });
    for (let i = 0; i < 60 && !(await p.evaluate(() => window.__sk.save.guideLvl)); i++) await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ klar: window.__sk.save.guideLvl, gate: window.__sk.save.tips.gate, z: Math.round(window.__sk.G.game.z) }));
    console.log('  guiden i banan:', JSON.stringify(r)); if (!r.klar) throw new Error('guiden blev inte klar'); } },
  tunna: { save: { ...SPELARE, tips: { gate: 1 } }, gor: async p => { await p.click('#play'); await p.evaluate(() => { const { G } = window.__sk; const c = G.game.objs.find(o => o.kind === 'lanes'); if (c) G.game.z = c.z0 + 34; }); await spring(p, 4.2); } },
  boss: { save: { ...SPELARE, level: 30 }, gor: async p => { await p.click('#play'); await p.evaluate(() => { const g = window.__sk.G.game; g.n = 200; g.z = g.boss.z + 30; for (const o of g.objs) o.dead = o.used = 1; }); await spring(p, 3.5); } },
  // 1.3 utbyggnaderna (s1–s9)
  lagen: { save: SPELARE, gor: async p => { await p.click('#modesBtn'); } },
  eventlista: { save: SPELARE, gor: async p => { await p.evaluate(() => { window.__eventTest = true; }); await p.click('#modesBtn'); } },
  lager: { save: SPELARE, gor: async p => { await p.evaluate(() => { const n = Date.now(); window.__sk.save.camp = { kasern: 2, skatt: 3, t: { kasern: n - 5 * 3600e3, skatt: n - 2 * 3600e3 } }; }); await p.click('#campBtn'); } },
  gava: { save: { ...SPELARE, gava: 'igar4' }, gor: async p => { await p.waitForTimeout(600); } },
  gavahamtad: { save: { ...SPELARE, gava: 'igar6' }, gor: async p => { await p.waitForTimeout(600); await p.click('#giftTake'); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ s: window.__sk.save.skins, g: window.__sk.save.gava })); if (!r.s.includes('veteran')) throw new Error('ingen Veteran dag 7: ' + JSON.stringify(r)); } },
  vapen: { save: { ...SPELARE, parts: 4 }, gor: async p => { await p.click('#wpns .wp.on'); } },
  dagens: { save: SPELARE, gor: async p => { await p.click('#modesBtn'); await p.click('#modeList .moderow:not(.ev)'); await spring(p, 2.5); } },
  dagensvinst: { save: SPELARE, gor: async p => { await p.click('#modesBtn'); await p.click('#modeList .moderow:not(.ev)'); await spring(p, 0.6);
    await p.evaluate(() => { const g = window.__sk.G.game; g.n = 412; for (const o of g.objs) o.used = o.dead = 1; g.z = g.lv.finishZ + 2; }); await spring(p, 3.6);
    if (await p.isHidden('#resShare')) throw new Error('ingen dela-knapp'); } },
  delbild: { save: SPELARE, gor: async p => { const b64 = await p.evaluate(async () => { const b = await window.__sk.delbild(412); const r = new FileReader(); return await new Promise(ok => { r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(b); }); });
    fs.writeFileSync(out + 'p13-delbild-bild.png', Buffer.from(b64, 'base64')); } },
  marschen: { save: SPELARE, gor: async p => { await p.click('#modesBtn'); await p.click('#modeList .moderow:nth-child(2 of :not(.ev))'); await spring(p, 0.6);
    await p.evaluate(() => { const g = window.__sk.G.game; g.n = 150; for (const o of g.objs) o.used = o.dead = 1; g.z = g.lv.finishZ + 2; }); await spring(p, 4.2);
    const r = await p.evaluate(() => ({ st: window.__sk.G.mode?.stage, n: window.__sk.G.game.n, m: window.__sk.G.mode?.meter })); console.log('  marschen:', JSON.stringify(r)); if (r.st !== 2) throw new Error('ingen etapp 2'); } },
  marschslut: { save: SPELARE, gor: async p => { await p.click('#modesBtn'); await p.click('#modeList .moderow:nth-child(2 of :not(.ev))'); await spring(p, 0.6);
    await p.evaluate(() => { const g = window.__sk.G.game; g.z = g.lv.finishZ * 0.6; g.n = 0; g.lastHit = 'army'; }); await spring(p, 2.4); } },
  rusning: { save: SPELARE, gor: async p => { await p.click('#modesBtn'); await p.click('#modeList .moderow:nth-child(3 of :not(.ev))'); await spring(p, 2.0);
    const r = await p.evaluate(() => ({ k: window.__sk.G.game.kind, l: window.__sk.G.game.level, list: window.__sk.G.mode.list })); console.log('  rusning:', JSON.stringify(r)); if (r.k === 'normal') throw new Error('ingen boss'); } },
  eventbana: { save: SPELARE, gor: async p => { await p.evaluate(() => { window.__eventTest = true; }); await p.click('#modesBtn'); await p.click('#modeList .moderow.ev'); await spring(p, 3.0);
    const x5 = await p.evaluate(() => window.__sk.G.game.objs.some(o => o.kind === 'gate' && o.op === 'x' && o.v === 5)); console.log('  ×5-port:', x5); } },
  formaga: { save: SPELARE, gor: async p => { await p.click('#play'); await spring(p, 1.5); await p.evaluate(() => { window.__sk.G.abilT = 99; }); await spring(p, 0.3); await p.click('#abil', { force: true }); await spring(p, 0.4); } },
  skold: { save: { ...SPELARE, abil: 'skold' }, gor: async p => { await p.click('#play'); await spring(p, 1.0); await p.evaluate(() => { window.__sk.G.abilT = 99; }); await spring(p, 0.2); await p.click('#abil', { force: true }); await spring(p, 0.5);
    const sh = await p.evaluate(() => window.__sk.G.game.shield); if (!(sh > 0)) throw new Error('ingen sköld'); } },
  matte: { save: { ...SPELARE, math: true, level: 12 }, gor: async p => { await p.click('#play'); await spring(p, 3.0); } },
};
// spela s sekunder (i spelets takt)
const spring = (p, s) => p.waitForTimeout(s * 1000);

const br = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
let fel = 0;
for (const namn of val.length ? val : Object.keys(LAGEN)) {
  const L = LAGEN[namn]; if (!L) { console.log('okänt läge', namn); fel++; continue; }
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: en ? 'en-US' : 'sv-SE' });
  const p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/stats|flerspel|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await p.route('https://stats.8bitcat.io/**', r => r.fulfill({ status: 204, body: '' }));
  await p.addInitScript(s => {
    if (!s) return;
    // gåvan: 'idag' = redan hämtad i dag (syns inte), 'igarN' = hämtad i går med en svit på N dagar
    const dag = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);
    if (s.gava === 'idag') s.gava = { dag, svit: 3, nad: false };
    else if (typeof s.gava === 'string') s.gava = { dag: dag - 1, svit: +s.gava.slice(4), nad: false };
    localStorage.setItem('sifferkriget', JSON.stringify(s));
  }, L.save);
  await p.goto(`http://localhost:${PORT}/`);
  await p.waitForSelector('#menu:not([hidden])', { timeout: 90000 });
  await p.waitForTimeout(700);
  try { if (L.gor) await L.gor(p); await p.waitForTimeout(250); }
  catch (e) { errs.push('läget: ' + e.message.split('\n')[0]); }
  await p.screenshot({ path: out + `p13-${namn}${en ? '-en' : ''}.png` });
  console.log(`${errs.length ? '✗' : '✓'} ${namn}${errs.length ? ': ' + errs.join(' | ') : ''}`);
  if (errs.length) fel++;
  await ctx.close();
}
await br.close();
console.log(fel ? `${fel} fel` : 'allt ok'); process.exit(fel ? 1 : 0);
