// SIFFERKRIGET — reglerna för en bana. Ingen grafik, så den går att prova i node.
import { C } from './config.js';
import { makeLevel, applyOp } from './level.js';

export class Game {
  // up = { dmg, rate } multiplikatorer från uppgraderingarna
  constructor(level, start, up, emit = () => {}) {
    this.level = level;
    this.emit = emit;
    this.lv = makeLevel(level, start);
    this.objs = this.lv.objs;
    this.n = start;                  // antal soldater
    this.x = 0; this.z = 0;          // truppens mitt
    this.dmg = up.dmg || 1; this.rate = up.rate || 1;
    this.bullets = []; this.bid = 1; this.fireAcc = 0;
    this.coins = 0; this.t = 0;
    this.state = 'run';              // run → boss → won | lost
    this.boss = { z: this.lv.bossZ, hp: this.lv.bossHp, mhp: this.lv.bossHp, cd: 1.5, atk: 0 };
    this.lane = null;                // fil man är låst i (bland väggarna)
  }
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
    const N0 = this.n;
    // framåt, tills bossen
    if (this.state === 'run') {
      this.z -= C.SPEED * dt * (this.melee ? 0.15 : 1);
      if (this.z <= this.boss.z + 13) { this.state = 'boss'; this.emit({ e: 'boss' }); }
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

    // portar och hinder framför truppen
    const r = this.radius();
    for (const o of this.objs) {
      if (o.dead) continue;
      if (o.kind === 'gate' && !o.used && this.z <= o.z) {
        if (this.x >= o.x0 && this.x <= o.x1) {
          const before = this.n;
          this.n = applyOp(this.n, o.op, Math.floor(o.v));
          o.used = 1;
          this.emit({ e: 'gate', id: o.id, d: this.n - before });
          // grannporten på samma rad gäller inte längre
          for (const p of this.objs) if (p.kind === 'gate' && p !== o && Math.abs(p.z - o.z) < 0.01) p.used = 1;
        } else if (this.z < o.z - 1) o.used = 1;
      }
      if (o.kind === 'barrel' && Math.abs(o.z - this.z) < o.r + r * 0.6 && Math.abs(o.x - this.x) < o.r + r * 0.7) {
        const k = Math.min(this.n, C.BARREL_CRUSH * dt + (this.crushAcc || 0));
        const whole = Math.floor(k); this.crushAcc = k - whole;
        this.n -= whole; o.hp -= whole;
        this.z = Math.max(this.z, o.z + o.r + r * 0.6 - 0.05);   // tunnan stoppar truppen
        if (whole) this.emit({ e: 'crush', id: o.id, k: whole });
        if (o.hp <= 0) this.killBarrel(o);
      }
      if (o.kind === 'army') {
        if (o.near === undefined) o.near = 0;
        const front = o.z;                         // armén går mot truppen när den är nära
        if (this.z - front < 45 && o.count > 0) { o.z += o.march * dt; o.near = 1; }
        if (o.z - o.depth > this.z + 25) { o.dead = 1; continue; }    // har gått förbi bakom truppen
        const overlapX = this.x + r * 0.7 > o.x0 && this.x - r * 0.7 < o.x1;
        if (overlapX && this.z - r <= o.z + 0.4 && this.z + r >= o.z - o.depth && o.count > 0) {
          this.melee = true;
          const k = Math.min(this.n, o.count, C.MELEE_RATE * dt + (o.acc || 0));
          const whole = Math.floor(k); o.acc = k - whole;
          this.n -= whole; o.count -= whole;
          if (whole) this.emit({ e: 'melee', id: o.id, k: whole });
          o.depth = Math.max(1, o.count / ((o.x1 - o.x0) * 2.2));
          if (o.count <= 0) { o.dead = 1; this.emit({ e: 'armyDead', id: o.id }); }
        }
      }
    }

    // bossen
    if (this.state === 'boss') {
      const b = this.boss;
      const d = b.z - (this.z - r);                // avstånd till truppens framkant (bossen står längre bort, mer negativt z)
      if (d < -C.BOSS_REACH) b.z += 0;            // (kan inte hända)
      if (this.z - b.z > C.BOSS_REACH + r * 0.6) b.z += (1.2 + this.level * 0.05) * dt;   // går mot truppen
      b.cd -= dt;
      if (this.z - b.z <= C.BOSS_REACH + r * 0.7 && b.cd <= 0) {
        b.cd = 1.4; b.atk = 0.01;
        const k = Math.min(this.n, 3 + Math.floor(this.level * 0.8) + Math.floor(this.n * 0.06));
        this.n -= k;
        this.emit({ e: 'smash', k });
      }
    }

    // skjuta
    if (this.n > 0) {
      this.fireAcc += dt * (C.FIRE_BASE + C.FIRE_PER * Math.min(this.n, C.FIRE_CAP)) * this.rate;
      while (this.fireAcc >= 1) {
        this.fireAcc -= 1;
        const a = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * r * 0.8;
        this.bullets.push({ id: this.bid++, x: this.x + Math.cos(a) * rr, z: this.z - r * 0.5 + Math.sin(a) * rr * 0.4, d: 0 });
      }
    }
    this.stepBullets(dt);

    if (this.n <= 0) { this.n = 0; this.state = 'lost'; this.emit({ e: 'lost' }); }
    else if (this.state === 'boss' && this.boss.hp <= 0) {
      this.state = 'won';
      this.coins += this.n + 10 + this.level * 5;
      this.emit({ e: 'won' });
    }
    if (this.n !== N0) this.emit({ e: 'count', n: this.n });
  }

  killBarrel(o) {
    o.dead = 1; this.coins += o.coins;
    this.emit({ e: 'barrel', id: o.id, x: o.x, z: o.z, coins: o.coins });
  }

  stepBullets(dt) {
    const step = C.BULLET_SPEED * dt;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i], z0 = b.z;
      b.z -= step; b.d += step;
      let hit = null;
      // första sak skottet passerar
      for (const o of this.objs) {
        if (o.dead || o.used) continue;
        if (o.kind === 'gate' && !o.big && o.op !== 'x' && o.op !== '/' && z0 >= o.z && b.z <= o.z && b.x >= o.x0 && b.x <= o.x1) {
          // en träff gör porten bättre: −5 blir −4.5 … och till sist plus
          if (o.op === '-') { o.v -= C.GATE_HIT; if (o.v <= 0) { o.op = '+'; o.v = -o.v; } }
          else o.v += C.GATE_HIT;
          hit = o; this.emit({ e: 'gateHit', id: o.id }); break;
        }
        if (o.kind === 'barrel' && Math.abs(b.x - o.x) < o.r && z0 >= o.z - o.r && b.z <= o.z + o.r) {
          o.hp -= this.dmg; hit = o; this.emit({ e: 'barrelHit', id: o.id });
          if (o.hp <= 0) this.killBarrel(o);
          break;
        }
        if (o.kind === 'army' && o.count > 0 && b.x >= o.x0 && b.x <= o.x1 && z0 >= o.z && b.z <= o.z) {
          o.hp = (o.hp || 0) + this.dmg;          // skada samlas: en röd soldat per helt skott
          const k = Math.min(o.count, Math.floor(o.hp)); o.hp -= k; o.count -= k;
          o.depth = Math.max(1, o.count / ((o.x1 - o.x0) * 2.2));
          hit = o; this.emit({ e: 'armyHit', id: o.id, x: b.x, z: o.z, k });
          if (o.count <= 0) { o.dead = 1; this.emit({ e: 'armyDead', id: o.id }); }
          break;
        }
      }
      if (!hit && this.state !== 'run' && this.boss.hp > 0 && z0 >= this.boss.z && b.z <= this.boss.z + 1 && Math.abs(b.x) < 2.6) {
        this.boss.hp -= this.dmg; hit = this.boss; this.emit({ e: 'bossHit' });
      }
      if (hit || b.d > C.BULLET_RANGE) this.bullets.splice(i, 1);
    }
  }
}
