// Boten som spelar en bana (för career.mjs och matte.mjs). miss = andel rader portar där den räknar fel och tar den
// sämsta porten, som en människa som inte hinner räkna.
import { Game } from '../js/game.js';
import { applyOp } from '../js/level.js';
import { weaponById } from '../js/config.js';

export function play(level, start, up, { weapon = 'gevar', seed, miss = 0, mseed = 1, trace = false } = {}) {
  const g = new Game(level, start, { dmg: up.dmg, rate: up.rate, weapon, seed });
  let mr = (mseed * 2654435761 + seed) >>> 0;
  const mrnd = () => ((mr = (mr * 1664525 + 1013904223) >>> 0) / 4294967296);
  g.rows = 0; g.misses = 0;
  if (trace) g.emit = e => { if (!/Hit|count|melee|crush/.test(e.e) || (e.e === 'crush' && e.k > 3)) console.log('  ', Math.round(g.z), Math.round(g.x * 10) / 10, e.e, JSON.stringify(e), 'n', g.n); };
  for (let i = 0; i < 20 * 2400 && g.state !== 'won' && g.state !== 'lost'; i++) {
    let tx = 0;
    // en bättre vapenlåda: sikta på den (skotten sänker priset) och spring in om truppen har råd när den är framme
    const cr = g.objs.find(o => o.kind === 'crate' && !o.dead && !o.used && o.z < g.z && g.z - o.z < 40 && weaponById(o.weapon).tier > g.wpn.tier && g.n > o.hp * (g.z - o.z < 6 ? 1.6 : 0.8));
    const ahead = g.objs.filter(o => o.kind === 'gate' && !o.used && o.z < g.z && g.z - o.z < 30).sort((a, b) => b.z - a.z);
    if (cr) tx = cr.x;
    else if (ahead.length) {
      const z = ahead[0].z, row = ahead.filter(o => Math.abs(o.z - z) < 0.5);
      const bar = g.objs.find(o => o.kind === 'barrel' && !o.dead && o.z < g.z && g.z - o.z < 30 && g.objs.some(q => q.big && !q.used && Math.abs(q.z - o.z) < 14));
      const canBreak = bar && bar.hp < (4 + 0.16 * Math.min(g.n, 70)) * g.rate * g.dmg * g.wpn.rate * g.wpn.dmg * g.wpn.pellets * 0.7 * ((g.z - bar.z) / 7) * 0.9;
      const big = canBreak ? g.objs.find(o => o.big && !o.used && g.z - o.z < 30) : null;
      const cand = row.filter(o => !o.big).length ? row.filter(o => !o.big) : row;
      const key = Math.round(z * 10);
      if (cand.length > 1 && cand[0].rev && g.missRow !== key) { g.missRow = key; g.miss = miss > 0 && mrnd() < miss; g.rows++; g.misses += g.miss; }
      const val = o => applyOp(g.n, o.op, o.v);
      const pickd = big || cand.reduce((a, b) => (val(a) >= val(b)) !== !!(g.miss && cand.length > 1) ? a : b);
      tx = (pickd.x0 + pickd.x1) / 2;
    }
    // undvik vapenlådor man inte vill ha (eller inte har råd med)
    const bad = !cr && g.objs.find(o => o.kind === 'crate' && !o.used && o.z < g.z && g.z - o.z < 14);
    if (bad && Math.abs(tx - bad.x) < 1.8) tx = bad.x > 0 ? bad.x - 2.2 : bad.x + 2.2;
    g.steer(g.x + Math.max(-0.3, Math.min(0.3, tx - g.x)));
    const pre = g.n, fort = g.objs.find(o => o.fort && !o.near);
    g.step(0.05); g.maxN = Math.max(g.maxN || 0, g.n);
    if (fort && fort.near) g.atFort = pre;   // truppen när slutstriden börjar
  }
  return g;
}
