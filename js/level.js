// SIFFERKRIGET — banorna. Samma bana ur samma nummer. Vägen går mot -z.
import { C, WEAPONS, levelKind, BOSSES } from './config.js';

export function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export const applyOp = (n, op, v) => Math.max(0, Math.min(C.MAX_ARMY, Math.floor(
  op === '+' ? n + v : op === '-' ? n - v : op === 'x' ? n * v : n / v)));

// start = soldater vid start. Ger { objs, length, bossHp }
export function makeLevel(level, start) {
  const rnd = mulberry32(level * 7919 + 13);
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = a => a[Math.floor(rnd() * a.length)];
  const objs = [];
  const H = C.ROAD_W / 2, L3 = C.ROAD_W / 3 - H;   // lanes: [-5,-1.67] [-1.67,1.67] [1.67,5]
  let z = -26, est = start, id = 1;
  const add = o => { o.id = id++; objs.push(o); return o; };
  const hard = Math.min(1, (level - 1) / 12), cap = 40 + level * 22;
  const late = Math.max(0, Math.min(1, (level - 12) / 88));   // bana 12–100: allt växer lite till
  const fireAt = n => C.FIRE_BASE + C.FIRE_PER * Math.min(n, C.FIRE_CAP);

  const goodGate = () => rnd() < 0.6 ? { op: '+', v: ri(4, 8 + level * 2) } : { op: 'x', v: rnd() < 0.92 ? 2 : 3 };
  const badGate = () => rnd() < 0.7 ? { op: '-', v: ri(4, 8 + level * 3) } : { op: '/', v: 2 };

  let pairs = 0;
  function gatePair() {
    // de första portarna: ett plus mot ett minus, så att man förstår idén direkt
    const first = pairs++ < 2 && level <= 3;
    const a = first ? { op: '+', v: ri(5, 9) } : goodGate(), b = first ? { op: '-', v: ri(2, 4) } : rnd() < 0.35 + hard * 0.4 ? badGate() : goodGate();
    const flip = rnd() < 0.5;
    const L = flip ? a : b, R = flip ? b : a;
    add({ kind: 'gate', x0: -H, x1: 0, z, ...L });
    add({ kind: 'gate', x0: 0, x1: H, z, ...R });
    const hi = Math.max(applyOp(est, L.op, L.v), applyOp(est, R.op, R.v)), lo = Math.min(applyOp(est, L.op, L.v), applyOp(est, R.op, R.v));
    est = Math.min(cap, Math.round(hi * 0.8 + lo * 0.2));
    z -= 30;
  }
  // reklamfilmens bild: en rad +1-portar i ena kanten, en röd armé i mitten och en tunna som spärrar storportarna
  function triple() {
    const side = rnd() < 0.5 ? -1 : 1;
    const colX = side < 0 ? [-H, L3] : [-L3, H], bigX = side < 0 ? [-L3, H] : [-H, L3];
    // en lång rad +1:or tätt efter varandra (reklamfilmens kännetecken)
    const n = ri(16, 22), small = level >= 4 && rnd() < 0.5 ? 2 : 1, len = Math.max(34, 8 + n * 2.3);
    for (let i = 0; i < n; i++) add({ kind: 'gate', x0: colX[0], x1: colX[1], z: z - 3 - i * 2.3, op: '+', v: small, small: 1 });
    const army = Math.max(8, Math.round(est * (0.7 + hard * 0.5 + late * 1.2) + level * 4));
    add({ kind: 'army', x0: L3, x1: -L3, z: z - 4, count: army, depth: Math.max(4, army / 9), march: 1.2 });
    const bx = (bigX[0] + bigX[1]) / 2;
    add({ kind: 'barrel', x: bx, z: z - 3, r: 1.1, hp: Math.round(fireAt(est) * (3.2 + hard * 1.4 + late * 2)), mhp: 0, coins: 8 + Math.round(level * 0.5) });
    const bigN = ri(3, 5), bigV = Math.round(8 + level * 5 + rnd() * 10);
    for (let i = 0; i < bigN; i++) add({ kind: 'gate', x0: bigX[0], x1: bigX[1], z: z - 9 - i * 3.4, op: '+', v: bigV, big: 1 });
    add({ kind: 'lanes', z0: z + 1, z1: z - len, xs: [L3, -L3] });   // väggar mellan filerna
    est = Math.min(cap, est + Math.max(n * small, bigN * bigV * 0.6));
    z -= len + 16;
  }
  function army() {
    const count = Math.max(6, Math.round(est * (0.35 + hard * 0.35 + late * 0.9 + rnd() * 0.15)));
    add({ kind: 'army', x0: -H + 0.4, x1: H - 0.4, z, count, depth: Math.max(2.5, count / 22), march: 1.4 });
    est = Math.max(3, est - count);
    z -= 26 + count / 22;
  }
  function barrels() {
    const n = ri(1, 3);
    const xs = [-3.2, 0, 3.2].sort(() => rnd() - 0.5).slice(0, n);
    for (const x of xs) add({ kind: 'barrel', x, z: z - rnd() * 6, r: 1.1, hp: Math.round(fireAt(est) * (1.2 + hard + late)), coins: 4 + Math.round(level * 0.3) });
    z -= 24;
  }

  // vapenlådan: truppen måste springa in i den och offra soldater (hp = priset). Har man redan ett bättre vapen blir det mynt.
  function crate() {
    const can = WEAPONS.filter(w => w.tier > 0 && w.from <= level);
    const w = rnd() < 0.6 ? can[can.length - 1] : pick(can);
    const x = pick([-3.2, 3.2]);
    const price = Math.round(est * (0.4 + hard * 0.15) + 8 + level * 1.5);
    add({ kind: 'crate', x, z: z - 4, r: 1.0, hp: price, weapon: w.id, coins: 15 + level * 2 });
    z -= 24;
  }

  // slutstriden på en vanlig bana: en bred röd armé strax före mållinjen
  function fortress() {
    const count = Math.max(10, Math.round(est * (0.45 + hard * 0.3 + late * 1.0)));
    add({ kind: 'army', x0: -H + 0.4, x1: H - 0.4, z, count, depth: Math.max(3, count / 20), march: 1.2, fort: 1 });
    z -= 18 + count / 20;
  }

  const kind = levelKind(level);
  const plan = [gatePair, crate, gatePair, triple];
  const pool = [gatePair, gatePair, army, barrels, triple, army, crate];
  const segs = 5 + Math.min(6, Math.floor(level / 3));
  for (let i = 4; i < segs; i++) plan.push(pick(pool));
  plan.push(gatePair, kind === 'normal' ? fortress : army);
  for (const f of plan) f();

  for (const o of objs) if (o.kind === 'barrel' || o.kind === 'crate') o.mhp = o.hp;
  const fire = (C.FIRE_BASE + C.FIRE_PER * Math.min(est, C.FIRE_CAP));
  const B = BOSSES[kind] || BOSSES.boss;
  const bossHp = kind === 'normal' ? 0 : Math.round((fire * (7 + level * 0.8) + level * 15) * (1 + late * 3) * B.hp);
  return { objs, kind, length: -z + 10, finishZ: z - 4, bossZ: z - 22 - (B.scale - 2.3) * 4, bossHp, est };
}
