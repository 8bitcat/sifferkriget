// SIFFERKRIGET — allt som syns: vägen över staden, truppen, portarna, arméerna, tunnorna och bossen.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { C, WEAPONS, weaponById } from './config.js';
import { themeFor } from './themes.js';

const MODELS = ['soldier_blue', 'soldier_red', 'barrel', 'gatepost', 'railing', 'tower_a', 'tower_b', 'tower_c', 'finish', 'boss', 'bigboss', 'megaboss',
  'gun_gevar', 'gun_kulspruta', 'gun_hagel', 'gun_raket', 'gun_laser', 'crate',
  'cactus_a', 'cactus_b', 'rock_desert', 'dune', 'mesa', 'rail_stone', 'pine_a', 'pine_b', 'rock_snow', 'mountain', 'rail_snow',
  'palm', 'bush', 'jtree_a', 'jtree_b', 'rock_moss', 'rail_wood', 'lava_rock', 'volcano', 'rail_basalt', 'island', 'lighthouse', 'boat', 'rail_bridge',
  // 1.2 värld 2: Kristallgrottan, Molnriket, Kristalljätten, Titanen och två nya vapen
  'crystal_a', 'crystal_b', 'stalagmite', 'rail_crystal', 'cloud', 'sky_island', 'airship', 'rail_gold', 'crystalboss', 'titan', 'gun_plasma', 'gun_blixt'];
const lerp = (a, b, t) => a + (b - a) * t;
// stora tal kort: 54644 → 54.6K, 1250000 → 1.3M
const short = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'K' : String(n);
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
    this.hemi = new THREE.HemisphereLight('#eaf2ff', '#59657a', 1.25); this.scene.add(this.hemi);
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
  // 1.2 uniformer: soldatens blå delar färgas om (jacka → main, byxor och hjälmkant → dark), ljusare delar som märket följer med
  setSkin(skin) { this.skin = skin; }
  skinGeo(skin) {
    if (!skin || skin.id === 'bla') return this.geo('soldier_blue');
    this.skins = this.skins || {};
    if (this.skins[skin.id]) return this.skins[skin.id];
    const g = this.geo('soldier_blue').clone(), col = g.attributes.color;
    const M0 = new THREE.Color('#2f7fe0'), D0 = new THREE.Color('#1f4f8f'), M = new THREE.Color(skin.main), D = new THREE.Color(skin.dark), W = new THREE.Color('#ffffff'), c = new THREE.Color();
    if (col) for (let i = 0; i < col.count; i++) {
      const r = col.getX(i), gg = col.getY(i), b = col.getZ(i);
      if (!(b > r * 1.6 && b > gg * 1.15)) continue;              // bara de blå delarna (inte hud, kängor eller vapen)
      const t = (b - D0.b) / (M0.b - D0.b);
      if (t <= 1) c.copy(D).lerp(M, Math.max(0, t)); else c.copy(M).lerp(W, Math.min(1, (t - 1) * 0.9));
      col.setXYZ(i, c.r, c.g, c.b);
    }
    if (col) col.needsUpdate = true;
    return this.skins[skin.id] = g;
  }
  // 1.3 (a1): springcykel. Benen (under höften, y < 0,34) vrids runt höften: ph = −1, 0 eller 1 (vänster ben fram, rakt, höger fram)
  poseGeo(base, ph) {
    this.poses ||= {};
    const key = base.uuid + ':' + ph;
    if (this.poses[key]) return this.poses[key];
    if (!ph) return this.poses[key] = base;
    const g = base.clone(), P = g.attributes.position, HIP = 0.34, A = 0.55;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      if (y >= HIP || Math.abs(x) < 0.01 || Math.abs(x) > 0.21 || z > 0.2) continue;
      const ang = -(x < 0 ? 1 : -1) * ph * A, dy = y - HIP, c = Math.cos(ang), sn = Math.sin(ang);
      P.setY(i, HIP + dy * c - z * sn); P.setZ(i, dy * sn + z * c);
    }
    P.needsUpdate = true;
    return this.poses[key] = g;
  }
  geo(name) { let g = null; this.models[name].traverse(o => { if (o.isMesh && !g) g = o.geometry; }); return g; }
  clone(name) {
    const m = this.models[name].clone(true);
    m.traverse(o => { if (o.isMesh) { o.material = this.mat; o.castShadow = true; o.receiveShadow = true; } });
    return m;
  }

  // ---------------------------------------------------------------- en ny bana
  build(game) {
    if (this.world) {
      this.scene.remove(this.world);
      // skyltarnas dukar tar mycket minne i telefonen: släpp dem från förra banan
      this.world.traverse(o => { const m = o.material; if (m && m.map && m.map.isCanvasTexture) { m.map.dispose(); m.dispose(); } });
    }
    if (this.fx) { this.scene.remove(this.fx); this.fx = null; }
    this.water = null; this.arrows = [];
    const W = this.world = new THREE.Group();
    this.scene.add(W);
    this.g = game;
    const len = game.lv.length + 140, z0 = 30, zc = z0 - len / 2;
    const T = this.theme = themeFor(game.level);
    // himmel, dimma och ljus efter platsen
    this.scene.background = new THREE.Color(T.sky);
    this.scene.fog = new THREE.Fog(T.fog[0], T.fog[1], T.fog[2]);
    this.hemi.color.set(T.hemi[0]); this.hemi.groundColor.set(T.hemi[1]); this.hemi.intensity = T.hemi[2];
    this.sun.color.set(T.sun[0]); this.sun.intensity = T.sun[1];
    // vägen: asfalt, kantlinjer, streckade filer
    const road = new THREE.Mesh(new THREE.BoxGeometry(C.ROAD_W + 0.6, 1.2, len), new THREE.MeshStandardMaterial({ color: T.road, roughness: 0.95 }));
    road.position.set(0, -0.6, zc); road.receiveShadow = true; W.add(road);
    const stripeMat = new THREE.MeshBasicMaterial({ color: T.edge });
    for (const x of [-C.ROAD_W / 2 + 0.15, C.ROAD_W / 2 - 0.15]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, len), stripeMat); s.position.set(x, 0.01, zc); W.add(s); }
    const dashGeo = new THREE.BoxGeometry(0.14, 0.02, 2.2), dashMat = new THREE.MeshBasicMaterial({ color: T.dash });
    const dashes = new THREE.InstancedMesh(dashGeo, dashMat, Math.ceil(len / 6) * 2);
    let k = 0;
    for (let z = z0; z > z0 - len; z -= 6) for (const x of [-C.ROAD_W / 6, C.ROAD_W / 6]) { this.d.position.set(x, 0.01, z); this.d.rotation.set(0, 0, 0); this.d.scale.setScalar(1); this.d.updateMatrix(); dashes.setMatrixAt(k++, this.d.matrix); }
    dashes.count = k; W.add(dashes);
    // kanten: räcken, stenar, snövallar eller staket
    const rails = new THREE.InstancedMesh(this.geo(T.rail), this.mat, Math.ceil(len / 4) * 2); k = 0;
    for (let z = z0; z > z0 - len; z -= 4) for (const s of [-1, 1]) {
      this.d.position.set(s * (C.ROAD_W / 2 + 0.25), 0, z); this.d.rotation.set(0, s < 0 ? Math.PI : 0, 0); this.d.scale.setScalar(1); this.d.updateMatrix();
      if (s < 0) { this.d.position.z -= 4; this.d.updateMatrix(); }
      rails.setMatrixAt(k++, this.d.matrix);
    }
    rails.count = k; rails.castShadow = true; W.add(rails);
    if (T.high) {
      // vägen på pelare: över staden eller över havet
      const pillarMat = new THREE.MeshStandardMaterial({ color: T.high.pillar, roughness: 0.9 });
      const deep = T.high.water ? -T.high.waterY + 2 : 90;
      for (let z = z0 - 10; z > z0 - len; z -= 34) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(3.4, deep, 3.4), pillarMat); p.position.set(0, -deep / 2 - 1, z); W.add(p);
        const beam = new THREE.Mesh(new THREE.BoxGeometry(C.ROAD_W + 1, 1.6, 2), pillarMat); beam.position.set(0, -2, z); W.add(beam);
      }
      if (T.high.mist) {
        const fogMat = new THREE.MeshBasicMaterial({ color: T.high.mist, transparent: true, opacity: 0.42, depthWrite: false });
        for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(500, len + 300), fogMat); f.rotation.x = -Math.PI / 2; f.position.set(0, -26 - i * 14, zc); W.add(f); }
      }
      if (T.high.water) {
        this.water = new THREE.Mesh(new THREE.PlaneGeometry(700, len + 400, 1, 1), new THREE.MeshStandardMaterial({ color: T.high.water, roughness: 0.35, metalness: 0.1 }));
        this.water.rotation.x = -Math.PI / 2; this.water.position.set(0, T.high.waterY, zc); this.water.receiveShadow = true; W.add(this.water);
      }
    } else {
      // marken på båda sidor
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, len + 400), new THREE.MeshStandardMaterial({ color: T.ground, roughness: 1 }));
      ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, zc); ground.receiveShadow = true; W.add(ground);
      if (T.lava) {
        // lavafloder som glöder vid sidan av vägen
        const lavaMat = new THREE.MeshBasicMaterial({ color: T.lava });
        for (const s of [-1, 1]) for (let z = z0; z > z0 - len - 100; z -= 26) {
          const f = new THREE.Mesh(new THREE.PlaneGeometry(2.2 + Math.random() * 2, 18), lavaMat);
          f.rotation.set(-Math.PI / 2, 0, (Math.random() - 0.5) * 0.8); f.position.set(s * (14 + Math.random() * 30), 0.01, z); W.add(f);
        }
      }
    }
    // sakerna vid sidan av vägen: höghus, kaktusar, granar, palmer, öar …
    const rnd = (a => () => { a = (a * 16807) % 2147483647; return a / 2147483647; })(game.level * 31 + 7);
    for (const P of T.props) {
      const meshes = P.m.map(n => { const m = new THREE.InstancedMesh(this.geo(n), this.mat, Math.ceil((len + 160) / P.step) * 2 + 2); m.count = 0; m.castShadow = !T.high; m.receiveShadow = true; W.add(m); return m; });
      const cap = meshes[0].instanceMatrix.count;
      for (let z = z0 + 60; z > z0 - len - 100; z -= P.step) for (const s of [-1, 1]) {
        const m = meshes[Math.floor(rnd() * meshes.length)];
        const y = P.y ? P.y[0] + rnd() * (P.y[1] - P.y[0]) : 0;
        this.d.position.set(s * (P.x[0] + rnd() * (P.x[1] - P.x[0])), y, z + rnd() * P.step * 0.8); this.d.rotation.set(0, rnd() * 6.28, 0); this.d.scale.setScalar(P.s[0] + rnd() * (P.s[1] - P.s[0])); this.d.updateMatrix();
        if (m.count < cap) m.setMatrixAt(m.count++, this.d.matrix);
      }
    }
    // snö eller glöd i luften
    this.fx = null;
    if (T.fx) {
      const n = 700, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 60; pos[i * 3 + 1] = Math.random() * 25; pos[i * 3 + 2] = -Math.random() * 70 + 15; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const snow = T.fx === 'snow', spark = T.fx === 'sparkle';
      this.fx = new THREE.Points(geo, new THREE.PointsMaterial({ color: snow ? '#ffffff' : spark ? '#c9a8ff' : '#ff9a3a', size: snow ? 0.22 : spark ? 0.14 : 0.16, transparent: true, opacity: snow ? 0.9 : 0.85, depthWrite: false }));
      this.fx.userData = { snow }; this.fx.frustumCulled = false; this.scene.add(this.fx);
    }

    // portar, tunnor, väggar mellan filer. Portarna och arméskyltarna görs först när truppen närmar sig (banorna är långa)
    this.gates = {}; this.barrels = {}; this.armyLbl = {};
    for (const o of game.objs) {
      if (o.kind === 'barrel') {
        const m = this.clone('barrel'); m.position.set(o.x, 0, o.z); W.add(m);
        const lbl = this.label(); lbl.position.set(o.x, 3.0, o.z); W.add(lbl);
        this.barrels[o.id] = { m, lbl, shake: 0, shown: -1 };
      }
      if (o.kind === 'crate') {
        // vapenlådan med vapnet svävande ovanför
        const m = this.clone('crate'); m.position.set(o.x, 0, o.z); m.rotation.y = 0.15; W.add(m);
        const gun = this.clone('gun_' + o.weapon), box = new THREE.Box3().setFromObject(gun), c = box.getCenter(new THREE.Vector3());
        gun.position.sub(c); gun.rotation.set(0, 0, 0);
        const spin = new THREE.Group(); spin.add(gun); spin.scale.setScalar(3.2); spin.position.set(o.x, 2.3, o.z); W.add(spin);
        const lbl = this.label(); lbl.position.set(o.x, 3.8, o.z); W.add(lbl);
        this.barrels[o.id] = { m, lbl, spin, icon: weaponById(o.weapon).icon, shake: 0, shown: -1 };
      }
      if (o.kind === 'lanes') for (const x of o.xs) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, o.z0 - o.z1), new THREE.MeshStandardMaterial({ color: '#c9ced6', roughness: 0.7 }));
        w.position.set(x, 0.45, (o.z0 + o.z1) / 2); w.castShadow = true; W.add(w);
      }
    }
    // målet och bossen
    // vanliga banor slutar vid mållinjen, bossbanorna har bossen bakom (boss, storboss eller megaboss)
    const normal = game.kind === 'normal';
    const fin = this.clone('finish'); fin.position.set(0, 0, normal ? game.lv.finishZ : game.boss.z - 9); W.add(fin);
    this.boss = this.clone(game.B.model); this.boss.scale.setScalar(game.B.scale); this.boss.position.set(0, 0, game.boss.z);
    this.bossParts = {}; this.boss.traverse(o => { if (o.name.startsWith('arm')) this.bossParts[o.name.slice(0, 4)] = o; });
    this.boss.visible = !normal; this.bossDead = normal; this.smashT = undefined; this.smashed = false;
    this.dieT = 0; this.winT = -1; this.introT = 1; this.slowmo = 1; this.prevShow = 0; this.falls = [];
    W.add(this.boss);

    // soldaterna
    // 1.3 (a1): tre lägen för benen, ett nät per läge (vänster fram, rakt, höger fram)
    const inst = (geo, n) => { const m = new THREE.InstancedMesh(geo, this.mat, n); m.castShadow = true; m.frustumCulled = false; m.count = 0; W.add(m); return m; };
    const bg = this.skinGeo(this.skin), rg = this.geo('soldier_red');
    this.blueP = [-1, 0, 1].map(ph => inst(this.poseGeo(bg, ph), C.SHOW_MAX));
    this.redP = [-1, 0, 1].map(ph => inst(this.poseGeo(rg, ph), 1600));
    // 1.3 (a2): soldater som faller bakåt och blir ett puff
    this.fallB = inst(bg, 80); this.fallR = inst(rg, 80);
    this.offs = [];                // varje blå soldats plats i formationen (följer målet mjukt)
    // skott och gnistor
    this.bul = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#fff27a', fog: false }), 400); this.bul.frustumCulled = false; W.add(this.bul);
    // vapnen i soldaternas händer: ett nät per vapen, bara det som bärs syns
    this.guns = {};
    for (const w of WEAPONS) { const m = new THREE.InstancedMesh(this.geo('gun_' + w.id), this.mat, C.SHOW_MAX); m.count = 0; m.frustumCulled = false; m.castShadow = true; W.add(m); this.guns[w.id] = m; }
    this.curW = null;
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
    // en rad som just fått sina tal växer upp ur vägen
    const grow = o.rev === 1 && o.z < this.g.z - 30 ? 0 : 1;
    grp.scale.setScalar(Math.max(0.01, grow));
    return this.gates[o.id] = { grp, m, mat, text, col, fade: 1, pulse: 0, grow };
  }
  dropGate(G) { this.world.remove(G.grp); G.mat.map.dispose(); G.mat.dispose(); G.m.geometry.dispose(); G.gone = true; }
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
    let fs = 52; x.font = `900 ${fs}px system-ui, sans-serif`;
    while (fs > 30 && x.measureText(text).width > 200) { fs -= 4; x.font = `900 ${fs}px system-ui, sans-serif`; }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(text, 128, 50);
    t.needsUpdate = true;
  }

  // ---------------------------------------------------------------- händelser
  // gk = hur mycket tyngdkraften drar (konfetti och mynt svävar längre)
  burst(x, y, z, color, n = 8, sp = 4, gk = 1) {
    const c = new THREE.Color(color), life = gk < 1 ? 1.6 : 0.9;
    for (let i = 0; i < n && this.parts.length < 500; i++)
      this.parts.push({ x, y, z, vx: (Math.random() - 0.5) * sp, vy: Math.random() * sp * 0.9 + 1, vz: (Math.random() - 0.5) * sp, t: 0, life: life * (0.55 + Math.random() * 0.45), c, gk });
  }
  // 1.3 (a2): en soldat som faller (blå bakåt mot kameran, röd bakåt bort från den) och blir ett puff
  fall(x, z, red) { if (this.falls.length < 80) this.falls.push({ x, z, red, t: 0, ry: (Math.random() - 0.5) * 0.6 }); }
  frameFalls(dt) {
    const cnt = [0, 0];
    for (let i = this.falls.length - 1; i >= 0; i--) {
      const f = this.falls[i]; f.t += dt;
      if (f.t > 0.42) { this.burst(f.x, 0.4, f.z, f.red ? '#b8a8a0' : '#c8d2de', 4, 2.5); this.falls.splice(i, 1); continue; }
      const k = Math.min(1, f.t / 0.32), a = k * k * 1.45;
      this.d.position.set(f.x, Math.sin(k * Math.PI) * 0.15, f.z); this.d.rotation.set(f.red ? -a : a, (f.red ? 0 : Math.PI) + f.ry, 0); this.d.scale.setScalar(1); this.d.updateMatrix();
      const M = f.red ? this.fallR : this.fallB; M.setMatrixAt(cnt[f.red ? 1 : 0]++, this.d.matrix);
    }
    this.fallB.count = cnt[0]; this.fallR.count = cnt[1]; this.fallB.instanceMatrix.needsUpdate = true; this.fallR.instanceMatrix.needsUpdate = true;
  }
  intro() { this.introT = 0; }
  gatePulse(id) { const g = this.gates[id]; if (g) g.pulse = 1; }
  // 1.3 (m8): porten blinkar när skotten första gången gjort den bättre
  gateFlash(id) { const g = this.gates[id]; if (g) g.flash = 1.4; }
  // 1.3 (m9): gula pilar vid filernas ingång första gången truppen möter filväggarna
  laneArrows(o) {
    const H = C.ROAD_W / 2, [a, b] = o.xs;
    for (const x of [(-H + a) / 2, (a + b) / 2, (b + H) / 2]) {
      const sp = this.label(); this.setLabel(sp, '⬇', 'rgba(232,179,31,.95)'); sp.scale.set(2.4, 0.9, 1);
      sp.position.set(x, 2.2, o.z0 + 1); this.world.add(sp); (this.arrows ||= []).push({ sp, z: o.z0, x });
    }
  }
  barrelHit(id) { const b = this.barrels[id]; if (b) b.shake = 0.15; }
  barrelDead(id) {
    const b = this.barrels[id]; if (!b) return;
    const p = b.m.position;
    this.burst(p.x, 1.2, p.z, '#ff9a2e', 30, 10); this.burst(p.x, 1.2, p.z, '#3a4a5c', 20, 8);
    b.m.visible = false; b.lbl.visible = false;
    if (b.spin) { this.burst(p.x, 2.3, p.z, '#ffe066', 30, 9); b.spin.visible = false; }
  }
  boom(x, z, r) { this.burst(x, 0.8, z, '#ff7a1a', 18, 3 + r * 3); this.burst(x, 0.8, z, '#ffd24a', 10, 2 + r * 2); this.burst(x, 0.6, z, '#4a4a4f', 8, 3); this.shake = Math.max(this.shake || 0, 0.12); }
  smash() { this.smashT = 0; }
  // megabossens raketsalva: smällar i och runt truppen
  rockets(x, z, r) { for (let i = 0; i < 4; i++) this.boom(x + (Math.random() - 0.5) * (r * 2 + 2), z + (Math.random() - 0.5) * (r + 2), 1.6); this.shake = 0.4; }

  // ---------------------------------------------------------------- varje bild
  frame(dt, g) {
    dt *= this.slowmo || 1;   // 1.3 (a8): förlusten i halv fart
    this.time += dt;
    const t = this.time, r = g.radius();
    // gröna/röda portar: text, puls, försvinner när de passerats
    for (const o of g.objs) {
      if (o.kind === 'gate') {
        let G = this.gates[o.id];
        if (!G) { if (o.used || o.rev === 0 || o.z < g.z - 240) continue; G = this.makeGate(o); }
        if (G.gone) continue;
        const text = this.gateText(o), col = this.gateColor(o);
        if (text !== G.text || col !== G.col) { G.mat.map.dispose(); G.mat.map = this.panelTex(text, col).t; G.text = text; G.col = col; }
        if (G.pulse > 0) { G.pulse = Math.max(0, G.pulse - dt * 6); }
        G.m.scale.setScalar(1 + G.pulse * 0.06 + (G.flash > 0 ? Math.abs(Math.sin(t * 12)) * 0.16 : 0));
        if (G.flash > 0) { G.flash = Math.max(0, G.flash - dt); G.mat.opacity = G.flash > 0 && Math.sin(t * 24) > 0 ? 0.55 : 0.93; }
        if (G.grow < 1 && !o.used) { G.grow = Math.min(1, G.grow + dt * 2.5); const k = 1 - Math.pow(1 - G.grow, 3); G.grp.scale.set(1, Math.max(0.01, k), 1); }
        if (o.used) { G.fade = Math.max(0, G.fade - dt * 4); G.grp.scale.setScalar(Math.max(0.01, G.fade)); if (G.fade <= 0) this.dropGate(G); }
      } else if (o.kind === 'barrel' || o.kind === 'crate') {
        const B = this.barrels[o.id];
        if (o.dead) continue;
        const hp = Math.max(0, Math.ceil(o.hp));
        if (hp !== B.shown) { this.setLabel(B.lbl, B.icon ? `${B.icon} −${short(hp)}` : short(hp), B.icon ? 'rgba(170,40,30,.9)' : undefined); B.shown = hp; }
        if (B.spin) { B.spin.rotation.y = t * 1.6; B.spin.position.y = 2.3 + Math.sin(t * 2.5) * 0.15; }
        B.shake = Math.max(0, B.shake - dt);
        B.m.position.x = o.x + (B.shake > 0 ? Math.sin(t * 80) * 0.06 : 0);
      }
    }
    // pilarna vid filernas ingång gungar och försvinner när truppen är förbi
    if (this.arrows) for (let i = this.arrows.length - 1; i >= 0; i--) {
      const A = this.arrows[i]; A.sp.position.y = 2.2 + Math.abs(Math.sin(t * 5)) * 0.35;
      if (g.z < A.z - 4) { this.world.remove(A.sp); A.sp.material.map.dispose(); A.sp.material.dispose(); this.arrows.splice(i, 1); }
    }
    // röda arméer: fyll rektangeln bakifrån, framkanten där armén står
    let ri = 0; const rc = [0, 0, 0];
    for (const o of g.objs) {
      if (o.kind !== 'army' || o.dead || o.count <= 0 || o.z > g.z + 30 || o.z < g.z - 110) continue;
      const cols = Math.max(1, Math.floor((o.x1 - o.x0) / 0.55)), sx = (o.x1 - o.x0) / cols;
      const show = Math.min(o.count, 700);
      for (let i = 0; i < show && ri < 1600; i++) {
        const row = Math.floor(i / cols), col = i % cols;
        const x = o.x0 + sx * (col + 0.5) + ((row % 2) ? sx * 0.25 : -sx * 0.25);
        const z = o.z - row * 0.5 - (show < cols ? 0 : 0);
        const march = o.march && o.near, ph = march ? [-1, 0, 1, 0][(Math.floor(t * 9 + i * 1.7) % 4 + 4) % 4] : 0;
        const bob = march ? Math.abs(Math.sin(t * 9 * Math.PI / 2 + i * 1.7)) * 0.05 : Math.abs(Math.sin(t * 3 + i * 1.7)) * 0.02;
        this.d.position.set(x, bob, z); this.d.rotation.set(0, Math.sin(i * 3.1) * 0.15, 0); this.d.scale.setScalar(1); this.d.updateMatrix();
        const M = this.redP[ph + 1]; M.setMatrixAt(rc[ph + 1]++, this.d.matrix); ri++;
      }
    }
    this.redP.forEach((M, k) => { M.count = rc[k]; M.instanceMatrix.needsUpdate = true; });
    // röd skylt med arméns storlek ovanför framkanten
    for (const o of g.objs) {
      if (o.kind !== 'army') continue;
      let A = this.armyLbl[o.id];
      const vis = !o.dead && o.count > 0 && o.z < g.z + 2 && o.z > g.z - 110;
      if (!A) { if (!vis) continue; const lbl = this.label(); this.world.add(lbl); A = this.armyLbl[o.id] = { lbl, shown: -1 }; }
      A.lbl.visible = vis;
      // 1.3 (a2): röda soldater som faller i framkanten när armén krymper
      const cnt = Math.max(0, Math.ceil(o.count));
      if (A.prevN != null && cnt < A.prevN && o.z > g.z - 60) for (let k = 0; k < Math.min(A.prevN - cnt, 6); k++) this.fall(o.x0 + Math.random() * (o.x1 - o.x0), o.z - Math.random() * 0.6, true);
      A.prevN = cnt;
      if (!vis) continue;
      // 1.3 (a6): en sköld med «×3» när en röd soldat tar flera blå, så att förlusten går att förstå
      const n = Math.ceil(o.count), m = Math.max(0.25, Math.min(6, (o.tough || 1) / (g.dmg * (1 + g.wpn.tier * 0.15)))), mm = m >= 1.5 ? Math.round(m) : 0;
      const key = n * 10 + mm;
      if (key !== A.shown) { this.setLabel(A.lbl, (mm ? `🛡×${mm} ` : '') + short(n), '#d8402f'); A.shown = key; }
      A.lbl.position.set((o.x0 + o.x1) / 2, 2.4, o.z + 0.5);
    }

    // blå truppen: solrosmönster runt mitten
    const show = Math.min(g.n, C.SHOW_MAX), spread = 0.43;
    while (this.offs.length < show) { const i = this.offs.length; this.offs.push({ x: 0, z: 0, i, ph: Math.random() * 6 }); }
    // 1.3 (a2): de som försvann ur formationen (de yttersta) faller bakåt
    if (show < this.prevShow) for (let i = show; i < Math.min(this.prevShow, show + 14); i++) { const o = this.offs[i]; this.fall(g.x + o.x, g.z + o.z, false); }
    this.prevShow = show;
    const won = g.state === 'won', bc = [0, 0, 0], M4 = this.m4 || (this.m4 = new THREE.Matrix4()), mats = this.bmats || (this.bmats = []);
    for (let i = 0; i < show; i++) {
      const o = this.offs[i], rr = spread * Math.sqrt(i + 0.3), a = i * GOLDEN;
      o.x = lerp(o.x, Math.cos(a) * rr, Math.min(1, dt * 6)); o.z = lerp(o.z, Math.sin(a) * rr * 0.75, Math.min(1, dt * 6));
      const run = g.state === 'run' || g.state === 'boss' && !g.melee;
      // springcykel: vänster fram, rakt, höger fram, rakt (a1). Vid målgången hoppar de (a5)
      const ph = run ? [-1, 0, 1, 0][(Math.floor(t * 10 + o.ph * 2) % 4 + 4) % 4] : 0;
      const y = won ? Math.abs(Math.sin(t * 8 + o.ph)) * 0.55 : run ? Math.abs(Math.sin((t * 10 + o.ph * 2) * Math.PI / 2)) * 0.05 : 0;
      this.d.position.set(g.x + o.x, y, g.z + o.z); this.d.rotation.set(0, Math.PI + (won ? Math.sin(t * 5 + o.ph) * 0.4 : 0), 0); this.d.scale.setScalar(1); this.d.updateMatrix();
      this.blueP[ph + 1].setMatrixAt(bc[ph + 1]++, this.d.matrix);
      (mats[i] ||= new THREE.Matrix4()).copy(this.d.matrix);
    }
    this.blueP.forEach((M, k) => { M.count = bc[k]; M.instanceMatrix.needsUpdate = true; });
    this.frameFalls(dt);
    // vapnet följer varje soldat
    if (g.wpn !== this.curW) {
      for (const id in this.guns) this.guns[id].count = 0;
      this.curW = g.wpn; this.bul.material.color.set(g.wpn.bullet.col);
    }
    const gm = this.guns[g.wpn.id];
    for (let i = 0; i < show; i++) gm.setMatrixAt(i, mats[i]);
    gm.count = show; gm.instanceMatrix.needsUpdate = true;

    // skott
    let bi = 0;
    const bs = g.wpn.bullet;
    if (g.state !== 'won') for (const b of g.bullets) { if (bi >= 400) break; this.d.position.set(b.x, 0.62, b.z); this.d.rotation.set(0, Math.atan2(-b.vx, b.vz), 0); this.d.scale.set(bs.w, bs.w, bs.l); this.d.updateMatrix(); this.bul.setMatrixAt(bi++, this.d.matrix); }
    this.bul.count = bi; this.bul.instanceMatrix.needsUpdate = true;

    // bossen
    const B = g.boss;
    this.boss.position.z = lerp(this.boss.position.z, B.z, Math.min(1, dt * 8));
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
    // 1.3 (a4): bossen vacklar, faller bakåt och blir damm och mynt i stället för att försvinna på en bildruta
    if (B.hp <= 0 && !this.bossDead) {
      this.dieT += dt; const k = this.dieT;
      if (k < 0.5) { this.boss.rotation.z = Math.sin(k * 28) * 0.1; this.boss.rotation.x = 0; }
      else { const f = Math.min(1, (k - 0.5) / 0.45); this.boss.rotation.z = 0; this.boss.rotation.x = -f * f * 1.5; }
      if (k >= 0.95) {
        this.bossDead = true; this.boss.visible = false; this.shake = 0.45;
        this.burst(0, 0.6, B.z - 2, '#c9b48a', 70, 10); this.burst(0, 1.5, B.z - 2, '#8a7a5a', 30, 8); this.burst(0, 2, B.z - 2, '#ffd84a', 60, 13, 0.35);
      }
    }

    // gnistor och bitar
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i]; p.t += dt;
      if (p.t > p.life) { this.parts.splice(i, 1); continue; }
      p.vy -= 18 * (p.gk ?? 1) * dt; p.x += p.vx * dt; p.y = Math.max(0.05, p.y + p.vy * dt); p.z += p.vz * dt;
    }
    this.parts.forEach((p, i) => { const s = 1 - p.t / p.life; this.d.position.set(p.x, p.y, p.z); this.d.rotation.set(p.t * 9, p.t * 7, 0); this.d.scale.setScalar((0.4 + s) * (p.gk < 0.3 ? 0.45 : 1)); this.d.updateMatrix(); this.partMesh.setMatrixAt(i, this.d.matrix); this.partMesh.setColorAt(i, p.c); });
    this.partMesh.count = this.parts.length; this.partMesh.instanceMatrix.needsUpdate = true; if (this.partMesh.instanceColor) this.partMesh.instanceColor.needsUpdate = true;

    // kameran: bakom och ovanför, drar sig bakåt när truppen växer och vid bossen
    const asp = this.cam.aspect, far = (asp < 0.7 ? 1.25 : asp > 1.3 ? 0.74 : 1) * (1 + Math.min(0.45, r * 0.06)) * (g.state === 'boss' ? 1.15 : 1);
    this.camZ = lerp(this.camZ, g.z, Math.min(1, dt * 8)); this.camX = lerp(this.camX, g.x * 0.35, Math.min(1, dt * 4));
    this.shake = Math.max(0, (this.shake || 0) - dt);
    const sh = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const land = asp > 1.3;   // liggande: lägre kamera som ser längre fram
    let cy = (land ? 7.6 : 9.5) * far, cz = this.camZ + (land ? 7.5 : 9) * far, cx = this.camX + sh, lx = this.camX * 0.6, ly = 0, lz = this.camZ - (land ? 17 : 11);
    // 1.3 (a9): kort åkning från menyns höjd ner bakom truppen när SPELA trycks
    if (this.introT < 1) { this.introT = Math.min(1, this.introT + dt / 0.9); const e = 1 - Math.pow(1 - this.introT, 3); cy += (1 - e) * 9; cz += (1 - e) * 7; lz -= (1 - e) * 14; }
    // 1.3 (a5): målgång – kameran svänger fram framför truppen, och konfetti regnar
    if (g.state === 'won') {
      this.winT = this.winT < 0 ? 0 : this.winT + dt;
      const e = g.kind === 'normal' ? Math.min(1, this.winT / 1.3) : 0, s2 = e * e * (3 - 2 * e);   // på bossbanor står bossen framför: ingen sväng
      const R = Math.min(6, r);   // längre bort ju större truppen är
      cx = lerp(cx, g.x + 2.5 + R * 0.5, s2); cy = lerp(cy, 3.6 + R * 1.1, s2); cz = lerp(cz, g.z - 6.5 - R * 1.9, s2); lx = lerp(lx, g.x, s2); ly = lerp(ly, 0.8, s2); lz = lerp(lz, g.z, s2);
      if (this.winT < 1.6 && Math.random() < 0.7) { const cols = ['#ff5a4a', '#ffd84a', '#4aa3ff', '#4cc46a', '#c86bff', '#ffffff']; this.burst(g.x + (Math.random() - 0.5) * 8, 2.5 + Math.random() * 2.5, g.z - 1 - Math.random() * 5, cols[Math.floor(Math.random() * cols.length)], 4, 3, 0.18); }
    }
    this.cam.position.set(cx, cy, cz);
    this.cam.lookAt(lx, ly, lz);
    if (this.camOverride) { const o = this.camOverride; this.cam.position.set(g.x + o.pos[0], o.pos[1], g.z + o.pos[2]); this.cam.lookAt(g.x + o.look[0], o.look[1], g.z + o.look[2]); }
    this.sun.position.set(this.camX + 8, 24, this.camZ + 6); this.sun.target.position.set(this.camX, 0, this.camZ - 8);
    if (this.fx) {
      // snöflingor faller, glöd stiger; lagret följer truppen
      const P = this.fx.geometry.attributes.position, A = P.array, snow = this.fx.userData.snow;
      for (let i = 0; i < A.length; i += 3) {
        A[i + 1] += (snow ? -2.2 : this.theme.fx === 'sparkle' ? 0.7 : 1.6) * dt; A[i] += Math.sin(t + i) * (snow ? 0.6 : 0.3) * dt;
        if (A[i + 1] < 0) A[i + 1] += 25; if (A[i + 1] > 25) A[i + 1] -= 25;
      }
      P.needsUpdate = true; this.fx.position.set(this.camX, 0, this.camZ);
    }
    if (this.water) this.water.position.y = this.theme.high.waterY + Math.sin(t * 0.8) * 0.08;
    this.r.render(this.scene, this.cam);
  }

  project(x, y, z) {
    this.v.set(x, y, z).project(this.cam);
    return { x: (this.v.x * 0.5 + 0.5) * innerWidth, y: (-this.v.y * 0.5 + 0.5) * innerHeight };
  }
  resize() { this.r.setSize(innerWidth, innerHeight, false); this.cam.aspect = innerWidth / innerHeight; this.cam.updateProjectionMatrix(); }
}
