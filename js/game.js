// SIFFERKRIGET — reglerna för en bana. Ingen grafik, så den går att prova i node.
import { C, WEAPONS, weaponById, BOSSES } from './config.js';
import { makeLevel, applyOp, rowOps, mulberry32, K, MODE } from './level.js';

export class Game {
  // up = { dmg, rate } multiplikatorer från uppgraderingarna
  constructor(level, start, up, emit = () => {}) {
    this.level = level;
    this.emit = emit;
    this.lv = makeLevel(level, up.seed);   // utan seed: en ny slumpad bana varje försök
    this.objs = this.lv.objs;
    this.n = start;                  // antal soldater
    // den tänkta truppen: samma bana, men med bästa porten i varje rad. Fienderna räknas mot den, så den som räknat fel
    // möter samma armé med färre soldater (Carl 2026-12-08: «låt matten bestämma så att det blir svårt att komma vidare»)
    this.ideal = start;
    // balansrundan: varje rad portar tar bort en del av avståndet till den tänkta truppen, så att ett räknefel kostar soldater
    // och gör nästa strid svårare men inte längre fäller hela försöket (0 = som förut)
    this.forlat = MODE.gammal ? 0 : K.FORLAT;
    this.x = 0; this.z = 0;          // truppens mitt
    this.dmg = up.dmg || 1; this.rate = up.rate || 1;
    this.bullets = []; this.bid = 1; this.fireAcc = 0;
    this.coins = 0; this.t = 0;
    this.state = 'run';              // run → boss → won | lost
    this.kind = this.lv.kind;           // normal | boss | big | mega
    this.B = BOSSES[this.kind] || BOSSES.boss;
    this.boss = { z: this.lv.bossZ, hp: this.lv.bossHp, mhp: this.lv.bossHp, cd: 1.5, atk: 0, sumT: 3, rkT: 2.5 };
    this.oid = 100000;                 // id för trupper bossen kallar in
    this.lane = null;                // fil man är låst i (bland väggarna)
    this.wpn = weaponById(up.weapon);  // vapnet truppen bär
  }
  // hur stor del av vägen truppen kom (0–1), till mållinjen eller bossen
  progress() { const end = this.kind === 'normal' ? this.lv.finishZ : this.boss.z; return Math.max(0, Math.min(1, this.z / end)); }
  radius() { return 0.3 + 0.23 * Math.sqrt(Math.min(this.n, C.SHOW_MAX)); }

  // styrning: önskad x-position
  steer(x) {
    const r = Math.min(this.radius(), 2.2), H = C.ROAD_W / 2 - 0.3;
    let lo = -H + r * 0.6, hi = H - r * 0.6;
    if (this.lane) { lo = Math.max(lo, this.lane[0] + 0.45); hi = Math.min(hi, this.lane[1] - 0.45); }
    this.x = Math.max(lo, Math.min(hi, x));
  }

  step(dt) {
    if (this.state === 'won' || this.state === 'lost') return;
    this.t += dt;
    if (this.shield > 0) this.shield -= dt;   // 1.3 (s6): befälhavarens sköld
    const N0 = this.n;
    this.pz = this.z;                  // var truppen stod förra steget (lådorna räknas när linjen passeras)
    // framåt, tills bossen
    if (this.state === 'run') {
      this.z -= C.SPEED * dt * (this.melee ? 0.15 : 1);
      if (this.kind === 'normal') {
        // vanlig bana: över mållinjen = klar
        if (this.z <= this.lv.finishZ && this.n > 0) { this.state = 'won'; this.coins += this.winCoins(); this.emit({ e: 'won' }); return; }
      } else if (this.z <= this.boss.z + 13 + (this.B.scale - 2.3) * 4) { this.state = 'boss'; this.emit({ e: 'boss', kind: this.kind }); }
    }
    this.melee = false;
    // filväggar
    this.lane = null;
    for (const o of this.objs) if (o.kind === 'lanes' && this.z <= o.z0 && this.z >= o.z1) {
      const [a, b] = o.xs, H = C.ROAD_W / 2;
      if (!o.chosen) o.chosen = this.x < a ? [-H, a] : this.x > b ? [b, H] : [a, b];
      this.lane = o.chosen;
    }
    this.steer(this.x);

    // en rad portar får sina tal när den syns, efter truppens storlek just då
    for (const o of this.objs) if (o.rev === 0 && this.z - o.z < C.REVEAL) this.reveal(o.row);
    // arméer och vapenlådor får sin storlek strax innan de syns
    for (const o of this.objs) if ((o.cf || o.cp) && !o.sized && this.z - o.z < C.SIZE_AT) this.size(o);
    let rowD = 0;

    // portar och hinder framför truppen
    const r = this.radius();
    for (const o of this.objs) {
      if (o.dead) continue;
      if (o.kind === 'gate' && !o.used && this.z <= o.z) {
        if (this.x >= o.x0 && this.x <= o.x1) {
          const before = this.n;
          if (o.row) this.ideal = Math.max(...this.objs.filter(p => p.row === o.row).map(p => applyOp(this.ideal, p.op, Math.floor(p.v))));
          this.n = applyOp(this.n, o.op, Math.floor(o.v)); if (this.n < before) this.lastHit = 'gate';
          if (o.row && this.ideal > this.n) this.ideal -= (this.ideal - this.n) * this.forlat;
          if (o.row) rowD += this.n - before;
          o.used = 1;
          this.emit({ e: 'gate', id: o.id, d: this.n - before });
          // grannporten på samma rad gäller inte längre
          for (const p of this.objs) if (p.kind === 'gate' && p !== o && Math.abs(p.z - o.z) < 0.01) p.used = 1;
        } else if (this.z < o.z - 1) o.used = 1;
      }
      // vapenlådan: springer truppens mitt igenom den betalas priset med soldater, och vapnet blir truppens
      if (o.kind === 'crate' && !o.used && this.z <= o.z) {
        if (this.pz >= o.z && Math.abs(this.x - o.x) < 1.3) { o.used = 1; const k = Math.min(this.n, Math.ceil(o.hp)); this.n -= k; o.hp = 0; if (k) this.lastHit = 'crate'; this.emit({ e: 'crush', id: o.id, k }); if (this.n > 0) this.killBox(o); else o.dead = 1; }
        else o.used = 1;   // bara i ögonblicket truppen passerar lådans linje, som en port
      }
      if (o.kind === 'barrel' && Math.abs(o.z - this.z) < o.r + r * 0.6 && Math.abs(o.x - this.x) < o.r + r * 0.7) {
        const k = Math.min(this.n, C.BARREL_CRUSH * dt + (this.crushAcc || 0));
        const whole = Math.floor(k); this.crushAcc = k - whole;
        if (!(this.shield > 0)) this.n -= whole; o.hp -= whole; if (whole && !(this.shield > 0)) this.lastHit = 'barrel';
        this.z = Math.max(this.z, o.z + o.r + r * 0.6 - 0.05);   // tunnan stoppar truppen
        if (this.forlat) o.hp -= (o.mhp || o.hp) * dt / 6;        // balansrundan: högst 6 s, en stor trupp kunde fastna i flera minuter på de sena banorna
        if (whole) this.emit({ e: 'crush', id: o.id, k: whole });
        if (o.hp <= 0) this.killBox(o);
      }
      if (o.kind === 'army') {
        if (o.near === undefined) o.near = 0;
        const front = o.z;                         // armén går mot truppen när den är nära
        if (this.z - front < 45 && o.count > 0) {
          if (!o.near && o.horde === 1) this.emit({ e: 'horde' });   // hela vägen full: varna
          o.z += o.march * dt; o.near = 1;
        }
        if (o.z - o.depth > this.z + 25) { o.dead = 1; continue; }    // har gått förbi bakom truppen
        // mellan filväggarna möter truppen bara armén i sin egen fil
        const inLane = !this.lane || ((o.x0 + o.x1) / 2 > this.lane[0] && (o.x0 + o.x1) / 2 < this.lane[1]);
        const overlapX = inLane && this.x + r * 0.7 > o.x0 && this.x - r * 0.7 < o.x1;
        if (overlapX && this.z - r <= o.z + 0.4 && this.z + r >= o.z - o.depth && o.count > 0) {
          this.melee = true;
          // starkare röda soldater (senare banor) tar fler blå per man; skadeuppgraderingen och vapnet väger upp
          const m = Math.max(0.25, Math.min(6, (o.tough || 1) / (this.dmg * (1 + this.wpn.tier * 0.15))));
          // balansrundan: en jättearmé (över 600) möter truppen fortare, så att en strid tar högst 15 s i stället för över en minut.
          // Båda sidor förlorar lika många soldater som förut.
          o.m0 ??= o.count;
          const k = Math.min(o.count, Math.max(C.MELEE_RATE, this.forlat ? o.m0 / 15 : 0) * dt + (o.acc || 0));
          let whole = Math.floor(k); o.acc = k - whole;
          const lost = this.shield > 0 ? 0 : Math.min(this.n, Math.round(whole * m));
          if (lost >= this.n) whole = Math.min(whole, Math.ceil(this.n / m));
          this.n -= lost; o.count -= whole; if (lost) this.lastHit = o.summoned ? 'boss' : 'army';
          if (whole) this.emit({ e: 'melee', id: o.id, k: whole });
          o.depth = Math.min(o.depth, Math.max(1, o.count / ((o.x1 - o.x0) * 2.2)));
          if (o.count <= 0) { o.dead = 1; this.emit({ e: 'armyDead', id: o.id }); }
        }
      }
    }

    // bossen
    if (this.state === 'boss') {
      const b = this.boss;
      const d = b.z - (this.z - r);                // avstånd till truppens framkant (bossen står längre bort, mer negativt z)
      if (d < -C.BOSS_REACH) b.z += 0;            // (kan inte hända)
      const B = this.B, reach = C.BOSS_REACH * B.scale / 2.3;
      if (this.z - b.z > reach + r * 0.6) b.z += (B.walk + Math.min(40, this.level) * 0.05) * dt;   // går mot truppen
      b.cd -= dt;
      if (this.z - b.z <= reach + r * 0.7 && b.cd <= 0) {
        b.cd = 1.4; b.atk = 0.01;
        const k = this.shield > 0 ? 0 : Math.min(this.n, Math.round((3 + Math.floor(Math.min(this.level, 40) * 0.8) + Math.floor(this.n * 0.06)) * B.smash));
        this.n -= k; this.lastHit = 'boss';
        this.emit({ e: 'smash', k });
      }
      // storbossen och megabossen kallar in röda trupper framför sig
      if (B.summon && (b.sumT -= dt) <= 0) {
        b.sumT = B.summon;
        const count = Math.round(8 + this.level * 0.55 + this.ideal * 0.12), H = C.ROAD_W / 2;
        const o = { id: this.oid++, kind: 'army', tough: this.lv.S, x0: -H + 0.4, x1: H - 0.4, z: b.z + reach + 2.5, count, depth: Math.min(20, Math.max(2, count / 22)), march: 2.4, summoned: 1 };
        this.objs.push(o); this.emit({ e: 'summon', id: o.id });
      }
      // megabossen skjuter raketsalvor mot truppen
      if (B.rockets && (b.rkT -= dt) <= 0) {
        b.rkT = B.rockets;
        const k = this.shield > 0 ? 0 : Math.min(this.n, 3 + Math.floor(this.n * 0.05));
        this.n -= k; if (k) { this.lastHit = 'boss'; this.emit({ e: 'rockets', k }); }
      }
    }

    // skjuta
    if (this.n > 0) {
      const w = this.wpn;
      this.fireAcc += dt * (C.FIRE_BASE + C.FIRE_PER * Math.min(this.n, C.FIRE_CAP)) * this.rate * w.rate;
      while (this.fireAcc >= 1) {
        this.fireAcc -= 1;
        const a = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * r * 0.8;
        const x = this.x + Math.cos(a) * rr, z = this.z - r * 0.5 + Math.sin(a) * rr * 0.4;
        for (let k = 0; k < w.pellets; k++) {
          // hagel sprids jämnt i en solfjäder, de andra lite slumpvis
          const ang = w.pellets > 1 ? (k / (w.pellets - 1) - 0.5) * 2 * w.spread + (Math.random() - 0.5) * 0.05 : (Math.random() - 0.5) * 2 * w.spread;
          this.bullets.push({ id: this.bid++, x, z, vx: Math.sin(ang) * w.speed, vz: Math.cos(ang) * w.speed, d: 0, range: w.range,
            dmg: this.dmg * w.dmg, left: w.pierce, splash: w.splash, hits: w.pierce > 1 ? [] : null });
        }
      }
    }
    this.stepBullets(dt);

    // allt annat än raderna (strider, tunnor, lådor, +1-portarna) drabbar den tänkta truppen lika mycket
    this.ideal = Math.max(this.n, this.ideal + (this.n - N0 - rowD));
    if (this.n <= 0) { this.n = 0; this.state = 'lost'; this.coins += this.lostCoins(); this.emit({ e: 'lost' }); }
    else if (this.state === 'boss' && this.boss.hp <= 0) {
      this.state = 'won';
      this.coins += this.winCoins();
      this.emit({ e: 'won' });
    }
    if (this.n !== N0) this.emit({ e: 'count', n: this.n });
  }

  // mynt för en vunnen bana: mest efter banans nummer, lite efter hur många som kom fram, och extra för bossar
  // mynt när truppen faller: efter hur långt den kom, så att man alltid kan köpa något och komma längre nästa gång
  lostCoins() { const end = this.kind === 'normal' ? this.lv.finishZ : this.boss.z; return Math.round(this.levelCoins() * C.LOST_K * Math.max(0, Math.min(1, this.z / end))); }
  levelCoins() { return 15 + 12 * Math.pow(C.COIN_G, this.level - 1); }
  // 1.3 (p3): bonusen växer med hur många som kom fram (minst +25 %, 20 → +30 %, 100 → +78 %, högst +100 %), så att en vinst
  // alltid ger mer än en förlust (som ger högst 1,2 × banans mynt)
  winBonus() { return Math.round(this.levelCoins() * Math.min(C.WIN_K, Math.max(C.WIN_MIN, C.WIN_F * Math.log2(1 + this.n / 20)))); }
  winCoins() { return Math.round(this.levelCoins() * (1 + ({ boss: 0.6, big: 1.5, mega: 3, kristall: 1, titan: 4 }[this.kind] || 0)) + Math.sqrt(this.n) * 2) + this.winBonus(); }

  // 1.3 (s6): befälhavarens förmåga. granat = ett slag mot det närmaste framför truppen, skold = inga förluster i 4 s,
  // forstarkning = +20 % soldater (minst 10)
  ability(id) {
    if (this.state === 'won' || this.state === 'lost') return false;
    if (id === 'skold') { this.shield = 4; this.emit({ e: 'ability', id }); return true; }
    if (id === 'forstarkning') { const k = Math.max(10, Math.round(this.n * 0.2)); this.n = Math.min(C.MAX_ARMY, this.n + k); this.emit({ e: 'ability', id, k }); this.emit({ e: 'count', n: this.n }); return true; }
    // granaten: närmaste röda armé inom 35 framför tappar 30 % (minst 10), tunnor och lådor där tar skada, och bossen 6 %
    const ahead = o => !o.dead && !o.used && o.z < this.z + 2 && this.z - o.z < 35;
    const a = this.objs.filter(o => o.kind === 'army' && o.count > 0 && ahead(o)).sort((p, q) => q.z - p.z)[0];
    let z = this.z - 14;
    if (a) { const k = Math.min(a.count, Math.max(10, Math.ceil(a.count * 0.3))); a.count -= k; z = a.z; this.emit({ e: 'armyHit', x: (a.x0 + a.x1) / 2, z: a.z, k }); }
    for (const o of this.objs) if ((o.kind === 'barrel' || o.kind === 'crate') && ahead(o) && o.hp > 0) {
      o.hp -= (o.mhp || o.hp) * (o.kind === 'barrel' ? 0.7 : 0.35);
      if (o.kind === 'crate') o.hp = Math.max(o.min || 1, o.hp);   // lådan kostar alltid något
      if (o.kind === 'barrel' && o.hp <= 0) this.killBox(o); else this.emit({ e: 'barrelHit', id: o.id });
    }
    if (this.state === 'boss') { const d = this.boss.mhp * 0.06; this.boss.hp -= d; z = this.boss.z; this.emit({ e: 'bossHit', d }); }
    this.emit({ e: 'ability', id: 'granat', z });
    return true;
  }

  reveal(row) {
    const gs = this.objs.filter(o => o.kind === 'gate' && o.row === row);
    // truppen när raden nås: bästa valet i de rader före den som redan syns
    let n = this.n, id = this.ideal;
    const before = [...new Set(this.objs.filter(o => o.kind === 'gate' && o.rev === 1 && !o.used && o.row && o.z > gs[0].z).map(o => o.row))];
    for (const r of before.sort((a, b) => a - b)) {
      const rs = this.objs.filter(o => o.row === r);
      n = Math.max(...rs.map(o => applyOp(n, o.op, o.v))); id = Math.max(...rs.map(o => applyOp(id, o.op, o.v)));
    }
    const ops = rowOps(gs[0].sort, n, this.level, mulberry32(this.lv.seed * 31 + row * 7), id);
    gs.forEach((o, i) => { o.op = ops[i].op; o.v = ops[i].v; o.rev = 1; });
  }

  // den tänkta truppen när truppen når o: som nu, och sedan växer den som banan räknade med (est)
  size(o) {
    o.sized = 1;
    let next = null;
    for (const p of this.objs) if (p.est != null && p.z < this.z && (!next || p.z > next.z)) next = p;
    const grow = Math.max(0.6, Math.min(1.6, o.est / Math.max(1, next ? next.est : o.est)));   // högst ett par rader emellan
    const base = K.FOE * Math.max(this.lv.T * 0.7, this.ideal * grow);
    if (o.cf) {
      o.count = Math.min(3000, Math.max(o.cmin || 6, Math.round(o.cf * base)));
      o.depth = Math.min(o.depth, Math.max(2.5, o.count / 20));
    } else {
      const price = Math.round(o.cp * base);
      o.hp = o.mhp = price; o.min = Math.ceil(price * 0.2); o.armor = o.ak / price;
    }
  }

  killBox(o) {
    o.dead = 1;
    if (o.kind === 'crate') {
      // vapenlådan: ett bättre vapen byts in direkt, annars blir det mynt
      const w = weaponById(o.weapon), better = w.tier > this.wpn.tier;
      if (better) this.wpn = w; else this.coins += o.coins;
      this.emit({ e: 'crate', id: o.id, x: o.x, z: o.z, weapon: better ? w.id : null, coins: better ? 0 : o.coins });
      return;
    }
    this.coins += o.coins;
    this.emit({ e: 'barrel', id: o.id, x: o.x, z: o.z, coins: o.coins });
  }

  // raketens sprängning: allt i närheten tar skada
  blast(x, z, rad, dmg, skip) {
    this.emit({ e: 'boom', x, z, r: rad });
    for (const o of this.objs) {
      if (o.dead || o === skip) continue;
      if (o.kind === 'barrel' && Math.hypot(o.x - x, o.z - z) < rad + o.r) { o.hp -= dmg * 0.6; if (o.hp <= 0) this.killBox(o); }
      if (o.kind === 'army' && o.count > 0 && x > o.x0 - rad && x < o.x1 + rad && z < o.z + rad && z > o.z - o.depth - rad) this.hurtArmy(o, dmg * 0.8, x);
    }
    if (this.state !== 'run' && this.boss.hp > 0 && Math.abs(z - this.boss.z) < rad + 1.5 && Math.abs(x) < this.B.w + rad && skip !== this.boss) { this.boss.hp -= dmg * 0.5; this.emit({ e: 'bossHit', d: dmg * 0.5 }); }
  }
  hurtArmy(o, dmg, x) {
    o.hp = (o.hp || 0) + dmg / (o.tough || 1);   // skada samlas; senare banors soldater tål mer (tough)
    const k = Math.min(o.count, Math.floor(o.hp)); o.hp -= k; o.count -= k;
    o.depth = Math.min(o.depth, Math.max(1, o.count / ((o.x1 - o.x0) * 2.2)));
    this.emit({ e: 'armyHit', id: o.id, x, z: o.z, k });
    if (o.count <= 0) { o.dead = 1; this.emit({ e: 'armyDead', id: o.id }); }
  }

  stepBullets(dt) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i], z0 = b.z;
      b.z -= b.vz * dt; b.x += b.vx * dt; b.d += b.vz * dt;
      let hit = null;
      // första sak kulan passerar (laserns kulor går igenom flera)
      for (const o of this.objs) {
        if (o.dead || o.used || (b.hits && b.hits.includes(o.id))) continue;
        if (o.kind === 'gate' && !o.big && o.op !== 'x' && o.op !== '/' && z0 >= o.z && b.z <= o.z && b.x >= o.x0 && b.x <= o.x1) {
          // en träff gör porten bättre: −5 blir −4.5 … och till sist plus. Men högst med halva talet + 2, annars sköt
          // lasern upp en rad +1:or till +80 var och truppen växte till tusentals (då avgjorde inte matten något)
          const d = C.GATE_HIT * Math.min(2, Math.max(0.6, b.dmg / this.dmg));
          const s0 = o.s0 ?? (o.s0 = o.op === '-' ? -o.v : o.v), sv = o.op === '-' ? -o.v : o.v;
          const nv = Math.min(sv + d, s0 + Math.abs(s0) * 0.5 + 2);
          o.op = nv < 0 ? '-' : '+'; o.v = Math.abs(nv);
          hit = o; this.emit({ e: 'gateHit', id: o.id }); break;
        }
        // vapenlådan: skotten sänker priset, men bara ner till golvet (något måste offras)
        if (o.kind === 'crate' && Math.abs(b.x - o.x) < o.r && z0 >= o.z - o.r && b.z <= o.z + o.r) {
          o.hp = Math.max(o.min || 0, o.hp - b.dmg / (o.armor || 1)); hit = o; this.emit({ e: 'barrelHit', id: o.id });
          break;
        }
        if (o.kind === 'barrel' && Math.abs(b.x - o.x) < o.r && z0 >= o.z - o.r && b.z <= o.z + o.r) {
          o.hp -= b.dmg; hit = o; this.emit({ e: 'barrelHit', id: o.id });
          if (o.hp <= 0) this.killBox(o);
          break;
        }
        if (o.kind === 'army' && o.count > 0 && b.x >= o.x0 && b.x <= o.x1 && z0 >= o.z && b.z <= o.z) {
          this.hurtArmy(o, b.dmg, b.x); hit = o; break;
        }
      }
      if (!hit && this.state !== 'run' && this.boss.hp > 0 && z0 >= this.boss.z && b.z <= this.boss.z + 1 && Math.abs(b.x) < this.B.w && !(b.hits && b.hits.includes(-1))) {
        this.boss.hp -= b.dmg; hit = this.boss; this.emit({ e: 'bossHit', d: b.dmg });
      }
      if (hit && b.splash) this.blast(b.x, b.z, b.splash, b.dmg, hit);
      let gone = b.d > b.range;
      if (hit) { if (b.hits) b.hits.push(hit === this.boss ? -1 : hit.id); if (--b.left <= 0) gone = true; }
      if (gone) this.bullets.splice(i, 1);
    }
  }
}
