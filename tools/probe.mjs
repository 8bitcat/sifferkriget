// Visar för en bana: truppens storlek före varje armé, arméns storlek när den nås, och hur många som föll.
//   K=0.2 A=1.6 node tools/probe.mjs <bana> <s> <d> <r> [vapen]
import { Game } from '../js/game.js';
import { applyOp, tune } from '../js/level.js';
import { UPGRADES, weaponById } from '../js/config.js';
if (process.env.KNOB) tune(JSON.parse(process.env.KNOB));
const [L, s, d, r, w] = process.argv.slice(2);
const val = (id, l) => UPGRADES.find(u => u.id === id).val(+l);
const g = new Game(+L, val('start', s), { dmg: val('dmg', d), rate: val('rate', r), weapon: w || 'laser' });
const seen = {};
for (let i = 0; i < 12000 && g.state !== 'won' && g.state !== 'lost'; i++) {
  let tx = 0;
  const ahead = g.objs.filter(o => o.kind === 'gate' && !o.used && o.z < g.z && g.z - o.z < 30).sort((a, b) => b.z - a.z);
  if (ahead.length) { const z = ahead[0].z, row = ahead.filter(o => Math.abs(o.z - z) < 0.5); const big = g.objs.find(o => o.big && !o.used && g.z - o.z < 30); const c = row.filter(o => !o.big).length ? row.filter(o => !o.big) : row; const p = big || c.reduce((a, b) => applyOp(g.n, a.op, a.v) >= applyOp(g.n, b.op, b.v) ? a : b); tx = (p.x0 + p.x1) / 2; }
  const bad = g.objs.find(o => o.kind === 'crate' && !o.used && o.z < g.z && g.z - o.z < 14); if (bad && Math.abs(tx - bad.x) < 1.8) tx = bad.x > 0 ? bad.x - 2.2 : bad.x + 2.2;
  g.steer(g.x + Math.max(-0.3, Math.min(0.3, tx - g.x)));
  for (const o of g.objs) if (o.kind === 'army' && !seen[o.id] && g.z - o.z < 40 && o.z < g.z) seen[o.id] = { n: g.n, c0: o.count, z: Math.round(o.z) };
  for (const o of g.objs) if (o.kind === 'army' && seen[o.id] && !seen[o.id].done && g.melee && g.z - o.z < 3) { seen[o.id].cm = seen[o.id].cm ?? o.count; }
  for (const o of g.objs) if (o.kind === 'army' && seen[o.id] && !seen[o.id].done && (o.dead || o.count <= 0)) { seen[o.id].done = 1; seen[o.id].nAfter = g.n; }
  g.step(0.05);
}
for (const [id, v] of Object.entries(seen)) console.log(`armé ${id} z${v.z}: trupp ${v.n} mot ${v.c0} (vid kontakt ${v.cm ?? '-'}) → trupp efter ${v.nAfter ?? '-'}`);
console.log(g.state, 'kvar', g.n, 'S', g.lv.S.toFixed(2), 'boss', Math.round(g.boss.hp), '/', g.boss.mhp);
