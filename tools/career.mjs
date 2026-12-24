// Spelar hela karriären bana 1–100 som en spelare: köper uppgraderingar för mynten, försöker igen efter förlust,
// tar en vapenlåda när truppen har råd. Visar hur många försök varje bana tar.   node tools/career.mjs [sista bana]
import { play as bot } from './bot.mjs';
import { tune } from '../js/level.js';
// knappar: KNOB='{"STR":1.2,"GROW":1.06}' (banorna), CK='{"COIN_G":1.08}' (mynten)
if (process.env.KNOB) tune(JSON.parse(process.env.KNOB));
if (process.env.CK) Object.assign(C, JSON.parse(process.env.CK));
import { C, UPGRADES, WEAPONS, weaponById, levelKind, upgradeCost, upgradeStep } from '../js/config.js';
const LAST = +(process.argv[2] || 100);
const save = { coins: 0, up: { start: 0, dmg: 0, rate: 0 }, weapons: ['gevar'] };
const upVal = id => UPGRADES.find(u => u.id === id).val(save.up[id]);
const upCost = u => upgradeCost(u, save.up[u.id]);
function buy() {
  for (;;) { const u = UPGRADES.reduce((a, b) => upCost(a) <= upCost(b) ? a : b); if (save.coins < upCost(u)) return; save.coins -= upCost(u); save.up[u.id] += upgradeStep(save.up[u.id]); }
}
// banorna slumpas varje försök; SEED ger en annan (men upprepbar) karriär
const SEED = +(process.env.SEED || 1);
// MISS=0.2: boten räknar fel på var femte rad portar (tar den sämsta), som en människa som inte hinner räkna
const MISS = +(process.env.MISS || 0);
function play(level, attempt) {
  const best = save.weapons.map(weaponById).reduce((a, b) => a.tier >= b.tier ? a : b);
  return bot(level, upVal('start'), { dmg: upVal('dmg'), rate: upVal('rate') }, { weapon: best.id, seed: SEED * 100003 + level * 101 + attempt, miss: MISS, mseed: SEED * 7 + attempt, trace: +process.env.TRACE === level });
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
