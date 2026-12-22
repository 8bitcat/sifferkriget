// Avgör matten? Spelar samma banor med en bot som räknar rätt och botar som räknar fel på en del av raderna, med
// ungefär de uppgraderingar en spelare har på den banan. Visar hur ofta de vinner och hur stor truppen är vid
// slutstriden.   node tools/matte.mjs [banor, t.ex. 3,6,10,15,20] [försök per bana]
import { play } from './bot.mjs';
import { UPGRADES } from '../js/config.js';
import { tune } from '../js/level.js';
if (process.env.KNOB) tune(JSON.parse(process.env.KNOB));
const LV = (process.argv[2] || '3,6,10,15,20,30').split(',').map(Number), N = +(process.argv[3] || 16);
const MISS = (process.env.MISSES || '0,0.1,0.2').split(',').map(Number);
// uppgraderingar ungefär som i career.mjs (s ≈ d ≈ r)
const lvlUp = L => L <= 30 ? Math.round(L / 2.4) : Math.round(12.5 + (L - 30) / 3.2);
const wpnAt = L => L >= 8 ? 'laser' : L >= 5 ? 'raket' : L >= 2 ? 'kulspruta' : 'gevar';
const val = (id, l) => UPGRADES.find(u => u.id === id).val(l);
const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
for (const L of LV) {
  const u = lvlUp(L), out = [];
  for (const m of MISS) {
    let won = 0; const fort = [], end = [];
    for (let s = 1; s <= N; s++) {
      const g = play(L, val('start', u), { dmg: val('dmg', u), rate: val('rate', u) }, { weapon: wpnAt(L), seed: 7000 + L * 131 + s, miss: m, mseed: s });
      if (g.state === 'won') won++;
      if (g.atFort != null) fort.push(g.atFort);
      end.push(g.state === 'won' ? g.n : 0);
    }
    out.push(`fel ${String(Math.round(m * 100)).padStart(2)}%: vinner ${String(Math.round(won / N * 100)).padStart(3)}%  vid slutet ${String(med(fort)).padStart(5)}`);
  }
  console.log(`bana ${String(L).padStart(3)} (upp ${u}):  ` + out.join('   |   '));
}
