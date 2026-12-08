// Spelar hela karriären bana 1–100 som en spelare: köper uppgraderingar för mynten, försöker igen efter förlust,
// tar en vapenlåda när truppen har råd. Visar hur många försök varje bana tar.   node tools/career.mjs [sista bana]
import { Game } from '../js/game.js';
import { applyOp, tune } from '../js/level.js';
// knappar: KNOB='{"STR":1.2,"GROW":1.06}' (banorna), CK='{"COIN_G":1.08}' (mynten)
if (process.env.KNOB) tune(JSON.parse(process.env.KNOB));
if (process.env.CK) Object.assign(C, JSON.parse(process.env.CK));
import { C, UPGRADES, WEAPONS, weaponById, levelKind, upgradeCost } from '../js/config.js';
const LAST = +(process.argv[2] || 100);
const save = { coins: 0, up: { start: 0, dmg: 0, rate: 0 }, weapons: ['gevar'] };
const upVal = id => UPGRADES.find(u => u.id === id).val(save.up[id]);
const upCost = u => upgradeCost(u, save.up[u.id]);
function buy() {
  for (;;) { const u = UPGRADES.reduce((a, b) => upCost(a) <= upCost(b) ? a : b); if (save.coins < upCost(u)) return; save.coins -= upCost(u); save.up[u.id]++; }
}
// banorna slumpas varje försök; SEED ger en annan (men upprepbar) karriär
const SEED = +(process.env.SEED || 1);
function play(level, attempt) {
  const best = save.weapons.map(weaponById).reduce((a, b) => a.tier >= b.tier ? a : b);
  const g = new Game(level, upVal('start'), { dmg: upVal('dmg'), rate: upVal('rate'), weapon: best.id, seed: SEED * 100003 + level * 101 + attempt });
  if (+process.env.TRACE === level) g.emit = e => { if (!/Hit|count|melee|crush/.test(e.e) || (e.e === 'crush' && e.k > 3)) console.log('  ', Math.round(g.z), Math.round(g.x * 10) / 10, e.e, JSON.stringify(e), 'n', g.n); };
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
      const pickd = big || cand.reduce((a, b) => applyOp(g.n, a.op, a.v) >= applyOp(g.n, b.op, b.v) ? a : b);
      tx = (pickd.x0 + pickd.x1) / 2;
    }
    // undvik vapenlådor man inte vill ha (eller inte har råd med)
    const bad = !cr && g.objs.find(o => o.kind === 'crate' && !o.used && o.z < g.z && g.z - o.z < 14);
    if (bad && Math.abs(tx - bad.x) < 1.8) tx = bad.x > 0 ? bad.x - 2.2 : bad.x + 2.2;
    g.steer(g.x + Math.max(-0.3, Math.min(0.3, tx - g.x)));
    g.step(0.05); g.maxN = Math.max(g.maxN || 0, g.n);
  }
  return g;
}
let tot = 0, stuck = [], deaths = [];
const rows = [];
for (let L = 1; L <= LAST; L++) {
  let a = 0, g;
  do { buy(); g = play(L, a); a++; if (g.state === 'won') { save.coins += g.coins; if (!save.weapons.includes(g.wpn.id)) save.weapons.push(g.wpn.id); } else { save.coins += g.coins; deaths.push(L); } } while (g.state !== 'won' && a < 25);
  tot += a; if (g.state !== 'won') stuck.push(L);
  const k = levelKind(L);
  rows.push(`${String(L).padStart(3)} ${k.padEnd(6)} försök ${String(a).padStart(2)}${g.state === 'won' ? '' : ' FAST'}  kvar ${String(g.n).padStart(5)} max ${String(g.maxN).padStart(5)}  upp s${save.up.start} d${save.up.dmg} r${save.up.rate}  vapen ${g.wpn.id}${g.lv.bossHp ? '  boss ' + Math.max(0, Math.round(g.boss.hp / g.boss.mhp * 100)) + '% av ' + g.boss.mhp : ''}  mynt ${save.coins}`);
  if (g.state !== 'won') break;
}
if (!process.env.QUIET) console.log(rows.join('\n'));
console.log('död på:', deaths.join(' '));
console.log(`totalt ${tot} försök på ${rows.length} banor${stuck.length ? ', fast på ' + stuck.join(',') : ''}`);
