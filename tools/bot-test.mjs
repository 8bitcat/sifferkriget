// En enkel bot spelar banorna: väljer den bästa porten framför sig, i trippeln storfilen om tunnan går att skjuta sönder.
import { Game } from '../js/game.js';
import { applyOp } from '../js/level.js';
const up = { dmg: +(process.argv[3] || 1), rate: +(process.argv[4] || 1), weapon: process.env.WPN || 'gevar' };
for (let level = 1; level <= +(process.argv[2] || 12); level++) {
  const start = 3 + Math.floor(level / 3) * 2;
  const g = new Game(level, start, up);
  let maxN = 0;
  for (let i = 0; i < 20 * 400 && g.state !== 'won' && g.state !== 'lost'; i++) {
    // mål: närmaste ej använda port-rad inom 30 m
    const ahead = g.objs.filter(o => o.kind === 'gate' && !o.used && o.z < g.z && g.z - o.z < 30).sort((a, b) => b.z - a.z);
    let tx = 0;
    if (ahead.length) {
      const z = ahead[0].z, row = ahead.filter(o => Math.abs(o.z - z) < 0.5);
      // trippel: jämför storfilen (värd mest) mot +1-raden
      const bar = g.objs.find(o => o.kind === 'barrel' && !o.dead && o.z < g.z && g.z - o.z < 30 && o.coins === 8);
      const canBreak = bar && bar.hp < (4 + 0.16 * Math.min(g.n, 70)) * g.rate * g.dmg * ((g.z - bar.z) / 7) * 0.9;
      const big = canBreak ? g.objs.find(o => o.big && !o.used && g.z - o.z < 30) : null;
      const best = big ? big : (row.filter(o => !o.big).length ? row.filter(o => !o.big) : row).reduce((a, b) => applyOp(g.n, a.op, a.v) >= applyOp(g.n, b.op, b.v) ? a : b);
      tx = (best.x0 + best.x1) / 2;
    }
    const armyAhead = g.objs.find(o => o.kind === 'army' && !o.dead && o.z < g.z && g.z - o.z < 25 && o.x1 - o.x0 < 5);
    
    g.steer(g.x + Math.max(-0.3, Math.min(0.3, tx - g.x)));
    g.step(0.05);
    maxN = Math.max(maxN, g.n);
  }
  console.log(`bana ${level}: ${g.state.padEnd(4)} start ${start}, störst ${maxN}, kvar ${g.n}, bossliv ${Math.max(0, Math.round(g.boss.hp))}/${g.boss.mhp}, mynt ${g.coins}, tid ${Math.round(g.t)} s, längd ${Math.round(g.lv.length)} m, vapen ${g.wpn.id}`);
}
