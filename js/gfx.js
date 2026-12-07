// SIFFERKRIGET — allt som syns: vägen över staden, truppen, portarna, arméerna, tunnorna och bossen.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { C } from './config.js';

const MODELS = ['soldier_blue', 'soldier_red', 'barrel', 'gatepost', 'railing', 'tower_a', 'tower_b', 'tower_c', 'finish', 'boss'];
const lerp = (a, b, t) => a + (b - a) * t;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export class Gfx {
  constructor(canvas) {
    this.mobile = matchMedia('(pointer:coarse)').matches;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, this.mobile ? 2 : 1.5));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#a8bdd6');
    this.scene.fog = new THREE.Fog('#b3c4da', 55, 190);
    this.cam = new THREE.PerspectiveCamera(52, 1, 0.5, 400);
    this.scene.add(new THREE.HemisphereLight('#eaf2ff', '#59657a', 1.25));
    const sun = this.sun = new THREE.DirectionalLight('#fff4e0', 2.3);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 20, bottom: -20, near: 1, far: 80 });
    sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04;
    this.scene.add(sun, sun.target);
    this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85, metalness: 0 });
    this.models = {};
    this.time = 0;
    this.d = new THREE.Object3D();
    this.v = new THREE.Vector3();
  }

  async load(progress) {
    const loader = new GLTFLoader();
    let n = 0;
    await Promise.all(MODELS.map(async name => {
      this.models[name] = (await loader.loadAsync(`models/${name}.glb`)).scene;
      progress(++n / MODELS.length);
    }));
  }
  geo(name) { let g = null; this.models[name].traverse(o => { if (o.isMesh && !g) g = o.geometry; }); return g; }
  clone(name) {
    const m = this.models[name].clone(true);
    m.traverse(o => { if (o.isMesh) { o.material = this.mat; o.castShadow = true; o.receiveShadow = true; } });
    return m;
  }

  // ---------------------------------------------------------------- en ny bana
  build(game) {
    if (this.world) this.scene.remove(this.world);
    const W = this.world = new THREE.Group();
    this.scene.add(W);
    this.g = game;
    const len = game.lv.length + 140, z0 = 30, zc = z0 - len / 2;
    // vägen: asfalt, gula kantlinjer, streckade filer
    const road = new THREE.Mesh(new THREE.BoxGeometry(C.ROAD_W + 0.6, 1.2, len), new THREE.MeshStandardMaterial({ color: '#55585e', roughness: 0.95 }));
    road.position.set(0, -0.6, zc); road.receiveShadow = true; W.add(road);
    const stripeMat = new THREE.MeshBasicMaterial({ color: '#e8b21c' });
    for (const x of [-C.ROAD_W / 2 + 0.15, C.ROAD_W / 2 - 0.15]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, len), stripeMat); s.position.set(x, 0.01, zc); W.add(s); }
    const dashGeo = new THREE.BoxGeometry(0.14, 0.02, 2.2), dashMat = new THREE.MeshBasicMaterial({ color: '#c9ccd2' });
    const dashes = new THREE.InstancedMesh(dashGeo, dashMat, Math.ceil(len / 6) * 2);
    let k = 0;
    for (let z = z0; z > z0 - len; z -= 6) for (const x of [-C.ROAD_W / 6, C.ROAD_W / 6]) { this.d.position.set(x, 0.01, z); this.d.rotation.set(0, 0, 0); this.d.scale.setScalar(1); this.d.updateMatrix(); dashes.setMatrixAt(k++, this.d.matrix); }
    dashes.count = k; W.add(dashes);
    // räcken längs kanterna och pelare ner i dimman
    const rails = new THREE.InstancedMesh(this.geo('railing'), this.mat, Math.ceil(len / 4) * 2); k = 0;
    for (let z = z0; z > z0 - len; z -= 4) for (const s of [-1, 1]) {
      this.d.position.set(s * (C.ROAD_W / 2 + 0.25), 0, z); this.d.rotation.set(0, s < 0 ? Math.PI : 0, 0); this.d.scale.setScalar(1); this.d.updateMatrix();
      if (s < 0) { this.d.position.z -= 4; this.d.updateMatrix(); }
      rails.setMatrixAt(k++, this.d.matrix);
    }
    rails.count = k; rails.castShadow = true; W.add(rails);
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#6c7686', roughness: 0.9 });
    for (let z = z0 - 10; z > z0 - len; z -= 34) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(3.4, 90, 3.4), pillarMat); p.position.set(0, -46, z); W.add(p);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(C.ROAD_W + 1, 1.6, 2), pillarMat); beam.position.set(0, -2, z); W.add(beam);
    }
    // staden långt där nere
    const rnd = (a => () => { a = (a * 16807) % 2147483647; return a / 2147483647; })(game.level * 31 + 7);
    const kinds = ['tower_a', 'tower_b', 'tower_c'];
    const per = Math.ceil(len / 10) * 2;
    const towers = kinds.map(n => { const m = new THREE.InstancedMesh(this.geo(n), this.mat, per); m.count = 0; W.add(m); return m; });
    for (let z = z0 + 40; z > z0 - len - 60; z -= 9) for (const s of [-1, 1]) {
      const m = towers[Math.floor(rnd() * 3)];
      this.d.position.set(s * (16 + rnd() * 70), -95 + rnd() * 30, z + rnd() * 6); this.d.rotation.set(0, rnd() * 3, 0); this.d.scale.setScalar(0.8 + rnd() * 0.6); this.d.updateMatrix();
      if (m.count < per) m.setMatrixAt(m.count++, this.d.matrix);
    }
    // dimbankar mellan vägen och staden
    const fogMat = new THREE.MeshBasicMaterial({ color: '#dfe7f1', transparent: true, opacity: 0.42, depthWrite: false });
    for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(500, len + 300), fogMat); f.rotation.x = -Math.PI / 2; f.position.set(0, -26 - i * 14, zc); W.add(f); }

    // portar, tunnor, väggar mellan filer
    this.gates = {}; this.barrels = {}; this.armyLbl = {};
    for (const o of game.objs) {
      if (o.kind === 'army') { const lbl = this.label(); lbl.visible = false; W.add(lbl); this.armyLbl[o.id] = { lbl, shown: -1 }; }
      if (o.kind === 'gate') this.makeGate(o);
      if (o.kind === 'barrel') {
        const m = this.clone('barrel'); m.position.set(o.x, 0, o.z); W.add(m);
        const lbl = this.label(); lbl.position.set(o.x, 3.0, o.z); W.add(lbl);
        this.barrels[o.id] = { m, lbl, shake: 0, shown: -1 };
      }
      if (o.kind === 'lanes') for (const x of o.xs) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, o.z0 - o.z1), new THREE.MeshStandardMaterial({ color: '#c9ced6', roughness: 0.7 }));
        w.position.set(x, 0.45, (o.z0 + o.z1) / 2); w.castShadow = true; W.add(w);
      }
    }
    // målet och bossen
    const fin = this.clone('finish'); fin.position.set(0, 0, game.boss.z - 9); W.add(fin);
    this.boss = this.clone('boss'); this.boss.scale.setScalar(2.3); this.boss.position.set(0, 0, game.boss.z);
    this.bossParts = {}; this.boss.traverse(o => { if (o.name.startsWith('arm')) this.bossParts[o.name.slice(0, 4)] = o; });
    W.add(this.boss);

    // soldaterna
    this.blue = new THREE.InstancedMesh(this.geo('soldier_blue'), this.mat, C.SHOW_MAX); this.blue.castShadow = true; this.blue.frustumCulled = false; W.add(this.blue);
    this.red = new THREE.InstancedMesh(this.geo('soldier_red'), this.mat, 1600); this.red.castShadow = true; this.red.frustumCulled = false; W.add(this.red);
    this.offs = [];                // varje blå soldats plats i formationen (följer målet mjukt)
    // skott och gnistor
    this.bul = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.13, 1.2), new THREE.MeshBasicMaterial({ color: '#fff27a', fog: false }), 260); this.bul.frustumCulled = false; W.add(this.bul);
    this.parts = []; this.partMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 500);
    this.partMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(500 * 3), 3); this.partMesh.frustumCulled = false; W.add(this.partMesh);
    this.camZ = 0; this.camX = 0;
  }

  // sifferskylt som ritas på en duk (ritas om när värdet ändras)
  panelTex(text, color, w = 512, h = 192) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d');
    x.fillStyle = color; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(0, 0, w, h * 0.38);
    x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
    x.font = `900 ${Math.round(h * 0.62)}px system-ui, -apple-system, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 12; x.strokeStyle = 'rgba(0,0,0,.35)'; x.strokeText(text, w / 2, h * 0.55);
    x.fillStyle = '#fff'; x.fillText(text, w / 2, h * 0.55);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return { t, cv, x };
  }
  gateText(o) { const v = Math.floor(o.v); return o.op === 'x' ? `×${v}` : o.op === '/' ? `÷${v}` : (o.op === '+' ? '+' : '−') + v; }
  gateColor(o) { return o.big ? '#e8b31f' : (o.op === '+' || o.op === 'x') ? '#2a86ee' : '#e0453a'; }
  makeGate(o) {
    const w = o.x1 - o.x0 - 0.3, h = o.small ? 1.1 : 1.7;
    const text = this.gateText(o), col = this.gateColor(o);
    const { t } = this.panelTex(text, col);
    const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.93 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), mat);
    const grp = new THREE.Group(); grp.position.set((o.x0 + o.x1) / 2, 0, o.z);
    m.position.y = o.small ? 0.7 : 1.5; grp.add(m);
    if (!o.small) for (const s of [-1, 1]) { const p = this.clone('gatepost'); p.position.x = s * (w / 2 + 0.05); p.scale.setScalar(0.95); grp.add(p); }
    this.world.add(grp);
    this.gates[o.id] = { grp, m, mat, text, col, fade: 1, pulse: 0 };
  }
  label() {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96;
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false }));
    sp.scale.set(2.6, 0.98, 1); sp.userData = { cv, t };
    return sp;
  }
  setLabel(sp, text, bg = 'rgba(20,24,32,.78)') {
    const { cv, t } = sp.userData, x = cv.getContext('2d');
    x.clearRect(0, 0, 256, 96);
    x.fillStyle = bg; x.beginPath(); x.roundRect(18, 14, 220, 68, 30); x.fill();
    x.font = '900 52px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(text, 128, 50);
    t.needsUpdate = true;
  }

  // ---------------------------------------------------------------- händelser
  burst(x, y, z, color, n = 8, sp = 4) {
    const c = new THREE.Color(color);
    for (let i = 0; i < n && this.parts.length < 500; i++)
      this.parts.push({ x, y, z, vx: (Math.random() - 0.5) * sp, vy: Math.random() * sp * 0.9 + 1, vz: (Math.random() - 0.5) * sp, t: 0, life: 0.5 + Math.random() * 0.4, c });
  }
  gatePulse(id) { const g = this.gates[id]; if (g) g.pulse = 1; }
  barrelHit(id) { const b = this.barrels[id]; if (b) b.shake = 0.15; }
  barrelDead(id) {
    const b = this.barrels[id]; if (!b) return;
    const p = b.m.position;
    this.burst(p.x, 1.2, p.z, '#ff9a2e', 30, 10); this.burst(p.x, 1.2, p.z, '#3a4a5c', 20, 8);
    b.m.visible = false; b.lbl.visible = false;
  }
  smash() { this.smashT = 0; }

  // ---------------------------------------------------------------- varje bild
  frame(dt, g) {
    this.time += dt;
    const t = this.time, r = g.radius();
    // gröna/röda portar: text, puls, försvinner när de passerats
    for (const o of g.objs) {
      if (o.kind === 'gate') {
        const G = this.gates[o.id];
        const text = this.gateText(o), col = this.gateColor(o);
        if (text !== G.text || col !== G.col) { G.mat.map.dispose(); G.mat.map = this.panelTex(text, col).t; G.text = text; G.col = col; }
        if (G.pulse > 0) { G.pulse = Math.max(0, G.pulse - dt * 6); }
        G.m.scale.setScalar(1 + G.pulse * 0.06);
        if (o.used) { G.fade = Math.max(0, G.fade - dt * 4); G.grp.scale.setScalar(Math.max(0.01, G.fade)); G.grp.visible = G.fade > 0; }
      } else if (o.kind === 'barrel') {
        const B = this.barrels[o.id];
        if (o.dead) continue;
        const hp = Math.max(0, Math.ceil(o.hp));
        if (hp !== B.shown) { this.setLabel(B.lbl, String(hp)); B.shown = hp; }
        B.shake = Math.max(0, B.shake - dt);
        B.m.position.x = o.x + (B.shake > 0 ? Math.sin(t * 80) * 0.06 : 0);
      }
    }
    // röda arméer: fyll rektangeln bakifrån, framkanten där armén står
    let ri = 0;
    for (const o of g.objs) {
      if (o.kind !== 'army' || o.dead || o.count <= 0 || o.z > g.z + 30 || o.z < g.z - 110) continue;
      const cols = Math.max(1, Math.floor((o.x1 - o.x0) / 0.55)), sx = (o.x1 - o.x0) / cols;
      const show = Math.min(o.count, 700);
      for (let i = 0; i < show && ri < 1600; i++) {
        const row = Math.floor(i / cols), col = i % cols;
        const x = o.x0 + sx * (col + 0.5) + ((row % 2) ? sx * 0.25 : -sx * 0.25);
        const z = o.z - row * 0.5 - (show < cols ? 0 : 0);
        const bob = Math.abs(Math.sin(t * 9 + i * 1.7)) * 0.06;
        this.d.position.set(x, bob, z); this.d.rotation.set(0, Math.sin(i * 3.1) * 0.15, 0); this.d.scale.setScalar(1); this.d.updateMatrix();
        this.red.setMatrixAt(ri++, this.d.matrix);
      }
    }
    this.red.count = ri; this.red.instanceMatrix.needsUpdate = true;
    // röd skylt med arméns storlek ovanför framkanten
    for (const o of g.objs) {
      if (o.kind !== 'army') continue;
      const A = this.armyLbl[o.id];
      A.lbl.visible = !o.dead && o.count > 0 && o.z < g.z + 2 && o.z > g.z - 110;
      if (!A.lbl.visible) continue;
      const n = Math.ceil(o.count);
      if (n !== A.shown) { this.setLabel(A.lbl, String(n), '#d8402f'); A.shown = n; }
      A.lbl.position.set((o.x0 + o.x1) / 2, 2.4, o.z + 0.5);
    }

    // blå truppen: solrosmönster runt mitten
    const show = Math.min(g.n, C.SHOW_MAX), spread = 0.43;
    while (this.offs.length < show) { const i = this.offs.length; this.offs.push({ x: 0, z: 0, i, ph: Math.random() * 6 }); }
    for (let i = 0; i < show; i++) {
      const o = this.offs[i], rr = spread * Math.sqrt(i + 0.3), a = i * GOLDEN;
      o.x = lerp(o.x, Math.cos(a) * rr, Math.min(1, dt * 6)); o.z = lerp(o.z, Math.sin(a) * rr * 0.75, Math.min(1, dt * 6));
      const run = g.state === 'run' ? 1 : 0.3;
      const bob = Math.abs(Math.sin(t * 13 + o.ph)) * 0.09 * run;
      this.d.position.set(g.x + o.x, bob, g.z + o.z); this.d.rotation.set(0, Math.PI + Math.sin(t * 13 + o.ph) * 0.08 * run, 0); this.d.scale.setScalar(1); this.d.updateMatrix();
      this.blue.setMatrixAt(i, this.d.matrix);
    }
    this.blue.count = show; this.blue.instanceMatrix.needsUpdate = true;

    // skott
    let bi = 0;
    for (const b of g.bullets) { if (bi >= 260) break; this.d.position.set(b.x, 0.62, b.z); this.d.rotation.set(0, 0, 0); this.d.scale.setScalar(1); this.d.updateMatrix(); this.bul.setMatrixAt(bi++, this.d.matrix); }
    this.bul.count = bi; this.bul.instanceMatrix.needsUpdate = true;

    // bossen
    const B = g.boss;
    this.boss.position.z = lerp(this.boss.position.z, B.z, Math.min(1, dt * 8));
    this.boss.visible = B.hp > 0;
    const walk = g.state === 'boss' ? Math.sin(t * 5) : 0;
    this.boss.rotation.z = walk * 0.04;
    if (this.smashT !== undefined) {
      this.smashT += dt / 0.6;
      const k = this.smashT < 0.45 ? this.smashT / 0.45 : Math.max(0, 1 - (this.smashT - 0.45) / 0.3);
      if (this.bossParts.armR) this.bossParts.armR.rotation.x = -2.4 * k;
      if (this.bossParts.armL) this.bossParts.armL.rotation.x = -0.8 * k;
      if (this.smashT > 0.45 && !this.smashed) { this.smashed = true; this.burst(0, 0.3, B.z + 3, '#c9b48a', 24, 9); this.shake = 0.35; }
      if (this.smashT >= 1) { this.smashT = undefined; this.smashed = false; }
    } else if (this.bossParts.armR) { this.bossParts.armR.rotation.x = walk * 0.3; this.bossParts.armL.rotation.x = -walk * 0.3; }
    if (B.hp <= 0 && !this.bossDead) { this.bossDead = true; this.burst(0, 3, B.z, '#c23b2e', 60, 12); this.burst(0, 3, B.z, '#ffd84a', 40, 14); }

    // gnistor och bitar
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i]; p.t += dt;
      if (p.t > p.life) { this.parts.splice(i, 1); continue; }
      p.vy -= 18 * dt; p.x += p.vx * dt; p.y = Math.max(0.05, p.y + p.vy * dt); p.z += p.vz * dt;
    }
    this.parts.forEach((p, i) => { const s = 1 - p.t / p.life; this.d.position.set(p.x, p.y, p.z); this.d.rotation.set(p.t * 9, p.t * 7, 0); this.d.scale.setScalar(0.4 + s); this.d.updateMatrix(); this.partMesh.setMatrixAt(i, this.d.matrix); this.partMesh.setColorAt(i, p.c); });
    this.partMesh.count = this.parts.length; this.partMesh.instanceMatrix.needsUpdate = true; if (this.partMesh.instanceColor) this.partMesh.instanceColor.needsUpdate = true;

    // kameran: bakom och ovanför, drar sig bakåt när truppen växer och vid bossen
    const asp = this.cam.aspect, far = (asp < 0.7 ? 1.25 : asp > 1.3 ? 0.74 : 1) * (1 + Math.min(0.45, r * 0.06)) * (g.state === 'boss' ? 1.15 : 1);
    this.camZ = lerp(this.camZ, g.z, Math.min(1, dt * 8)); this.camX = lerp(this.camX, g.x * 0.35, Math.min(1, dt * 4));
    this.shake = Math.max(0, (this.shake || 0) - dt);
    const sh = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const land = asp > 1.3;   // liggande: lägre kamera som ser längre fram
    this.cam.position.set(this.camX + sh, (land ? 7.6 : 9.5) * far, this.camZ + (land ? 7.5 : 9) * far);
    this.cam.lookAt(this.camX * 0.6, 0, this.camZ - (land ? 17 : 11));
    if (this.camOverride) { const o = this.camOverride; this.cam.position.set(g.x + o.pos[0], o.pos[1], g.z + o.pos[2]); this.cam.lookAt(g.x + o.look[0], o.look[1], g.z + o.look[2]); }
    this.sun.position.set(this.camX + 8, 24, this.camZ + 6); this.sun.target.position.set(this.camX, 0, this.camZ - 8);
    this.r.render(this.scene, this.cam);
  }

  project(x, y, z) {
    this.v.set(x, y, z).project(this.cam);
    return { x: (this.v.x * 0.5 + 0.5) * innerWidth, y: (-this.v.y * 0.5 + 0.5) * innerHeight };
  }
  resize() { this.r.setSize(innerWidth, innerHeight, false); this.cam.aspect = innerWidth / innerHeight; this.cam.updateProjectionMatrix(); }
}
