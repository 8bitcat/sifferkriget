// SIFFERKRIGET — allt som syns: vägen över staden, truppen, portarna, arméerna, tunnorna och bossen.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { C, WEAPONS, weaponById } from './config.js';
import { themeFor } from './themes.js';
import { skrivText } from './icons.js';

const MODELS = ['soldier_blue', 'soldier_red', 'barrel', 'gatepost', 'railing', 'tower_a', 'tower_b', 'tower_c', 'finish', 'boss', 'bigboss', 'megaboss',
  'gun_gevar', 'gun_kulspruta', 'gun_hagel', 'gun_raket', 'gun_laser', 'crate',
  'cactus_a', 'cactus_b', 'rock_desert', 'dune', 'mesa', 'rail_stone', 'pine_a', 'pine_b', 'rock_snow', 'mountain', 'rail_snow',
  'palm', 'bush', 'jtree_a', 'jtree_b', 'rock_moss', 'rail_wood', 'lava_rock', 'volcano', 'rail_basalt', 'island', 'lighthouse', 'boat', 'rail_bridge',
  // 1.2 värld 2: Kristallgrottan, Molnriket, Kristalljätten, Titanen och två nya vapen
  'crystal_a', 'crystal_b', 'stalagmite', 'rail_crystal', 'cloud', 'sky_island', 'airship', 'rail_gold', 'crystalboss', 'titan', 'gun_plasma', 'gun_blixt',
  // omritningen: stolpar längs vägen och småsaker på marken
  'post_lamp', 'post_skull', 'post_tiki', 'post_snow', 'post_fire', 'post_crystal', 'post_gold', 'mark_oken_a', 'mark_oken_b', 'mark_djungel_a', 'mark_djungel_b',
  'mark_vinter_a', 'mark_vinter_b', 'mark_vulkan_a', 'mark_kristall_a', 'mark_kristall_b'];
const lerp = (a, b, t) => a + (b - a) * t;
// stora tal kort: 54644 → 54.6K, 1250000 → 1.3M
const short = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'K' : String(n);
// Texturer som ritas här: ett rutnät av trianglar i lite olika ton, sömlöst åt båda hållen, i samma kantiga stil som modellerna.
const tri = (a, seed = 1) => () => { seed = (seed * 16807) % 2147483647; return a ? seed / 2147483647 : 0; };
const ton = (hex, k) => { const c = new THREE.Color(hex); c.convertLinearToSRGB(); return `rgb(${[c.r, c.g, c.b].map(v => Math.max(0, Math.min(255, Math.round(v * 255 * k)))).join(',')})`; };
function facett(cols, n = 8, px = 512, styrka = 0.07, extra = null) {
  const cv = document.createElement('canvas'); cv.width = cv.height = px; const x = cv.getContext('2d'), rnd = tri(1, 4711), s = px / n, J = [];
  for (let i = 0; i < n; i++) { J.push([]); for (let j = 0; j < n; j++) J[i].push([(rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.7]); }
  const Q = (i, j) => { const q = J[(i + n) % n][(j + n) % n]; return [(i + q[0]) * s, (j + q[1]) * s]; };
  const F = []; for (let i = 0; i < n; i++) { F.push([]); for (let j = 0; j < n; j++) F[i].push([0, 1].map(() => ton(cols[Math.floor(rnd() * cols.length)], 1 + (rnd() - 0.5) * 2 * styrka))); }
  for (let i = -1; i <= n; i++) for (let j = -1; j <= n; j++) {
    const a = Q(i, j), b = Q(i + 1, j), c = Q(i + 1, j + 1), d = Q(i, j + 1), f = F[(i + n) % n][(j + n) % n];
    [[a, b, c], [a, c, d]].forEach((T, k) => { x.fillStyle = x.strokeStyle = f[k]; x.lineWidth = 1; x.beginPath(); T.forEach((q, m) => m ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); x.fill(); x.stroke(); });
  }
  if (extra) extra(x, px, rnd);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
// lyster (alfa 0 i modellens färg) och en ljus kant mot himlen
const lysterMat = (o, kant) => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.78, metalness: 0, ...o });
  m.onBeforeCompile = sh => {
    sh.uniforms.kant = kant;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 kant;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float lys = 1.0 - step(0.5, vColor.a); totalEmissiveRadiance += diffuseColor.rgb * lys; diffuseColor.rgb *= 1.0 - lys * 0.75;')
      .replace('#include <opaque_fragment>', 'float kf = 1.0 - max(dot(normal, normalize(vViewPosition)), 0.0); outgoingLight += kant * kf * kf * kf * (1.0 - lys);\n#include <opaque_fragment>');
  };
  return m;
};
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
    this.kant = { value: new THREE.Color('#ffffff') };
    this.mat = lysterMat({}, this.kant);                                   // figurer, vapen och bossar
    this.matD = lysterMat({ side: THREE.DoubleSide }, this.kant);          // naturen: blad, tyg och segel syns från båda hållen
    this.matD.customProgramCacheKey = () => 'dubbel';
    this.himmel();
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
    // alfa 0,9 = huvudfärgen och 0,8 = den mörka (art/build_models.py). Ljusare kanter och inbakad skugga följer med till nya färgen
    const g = this.geo('soldier_blue').clone(), col = g.attributes.color = g.attributes.color.clone();
    const bas = [new THREE.Color('#2f7fe0'), new THREE.Color('#1f4f8f')], ny = [new THREE.Color(skin.main), new THREE.Color(skin.dark)];
    for (let i = 0; i < col.count; i++) {
      const a = col.getW(i), k = a > 0.85 && a < 0.95 ? 0 : a > 0.75 && a <= 0.85 ? 1 : -1; if (k < 0) continue;
      const B = bas[k], N = ny[k], r = col.getX(i), b = Math.max(1e-4, col.getZ(i)), q = r / b;
      const w = Math.max(0, Math.min(0.9, (q * B.b - B.r) / Math.max(1e-3, (1 - B.r) - q * (1 - B.b)))), m = b / (B.b + w * (1 - B.b));   // hur vit, hur skuggad
      const f = v => Math.min(1, m * (v + w * (1 - v)));
      col.setXYZ(i, f(N.r), f(N.g), f(N.b));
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
    m.traverse(o => { if (o.isMesh) { o.material = this.matD; o.castShadow = true; o.receiveShadow = true; } });
    return m;
  }

  // himlen: en kupol med tre toner, solsken och en horisont med berg, hus eller moln som följer kameran
  himmel() {
    const U = this.himU = { topp: { value: new THREE.Color() }, mitt: { value: new THREE.Color() }, bas: { value: new THREE.Color() }, sol: { value: new THREE.Color() } };
    const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 topp, mitt, bas, sol; varying vec3 v; void main(){ vec3 d = normalize(v); float h = d.y;
        vec3 c = h > 0.0 ? mix(mitt, topp, smoothstep(0.0, 0.55, h)) : mix(mitt, bas, smoothstep(0.0, -0.12, h));
        float s = max(dot(d, normalize(vec3(0.35, 0.22, -1.0))), 0.0); c += sol * (pow(s, 6.0) * 0.22 + pow(s, 90.0) * 0.5 + smoothstep(0.9985, 0.999, s) * 0.8);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
    const k = this.kupol = new THREE.Mesh(new THREE.SphereGeometry(330, 24, 14), m); k.frustumCulled = false; k.renderOrder = -2; this.scene.add(k);
    this.horisont = new THREE.Mesh(new THREE.CylinderGeometry(300, 300, 60, 40, 1, true), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, fog: false }));
    this.horisont.frustumCulled = false; this.horisont.renderOrder = -1; this.scene.add(this.horisont);
  }
  // horisontens silhuett: två lager kantiga former med ljus sida, i dimmans färg så att de smälter ihop med landskapet
  horisontTex(T) {
    this.horT ||= {}; if (this.horT[T.id]) return this.horT[T.id];
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 256; const x = cv.getContext('2d'), rnd = tri(1, 991 + T.id.length * 77), S = T.sil || {};
    const poly = (c, q) => { x.fillStyle = c; x.beginPath(); q.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.fill(); };
    for (const lag of [0, 1]) {
      const c = new THREE.Color(T.fog[0]).lerp(new THREE.Color(S.c || '#4a5a78'), lag ? 0.42 : 0.22), h = '#' + c.getHexString(), lj = '#' + c.clone().lerp(new THREE.Color(S.l || '#ffffff'), 0.3).getHexString(), bas = 236;
      for (let u = -40; u < 2048;) {
        const w = S.t === 'hus' ? 34 + rnd() * 50 : 110 + rnd() * 170, H = (S.h || 90) * (0.45 + rnd() * 0.55) * (lag ? 0.72 : 1);
        if (S.t === 'hus') { poly(h, [[u, bas], [u, bas - H], [u + w, bas - H], [u + w, bas]]); poly(lj, [[u, bas], [u, bas - H], [u + w * 0.35, bas - H], [u + w * 0.35, bas]]); u += w * 0.92; }
        else if (S.t === 'mesa') { poly(h, [[u, bas], [u + w * 0.18, bas - H], [u + w * 0.8, bas - H], [u + w, bas]]); poly(lj, [[u, bas], [u + w * 0.18, bas - H], [u + w * 0.42, bas - H], [u + w * 0.34, bas]]); u += w * (0.8 + rnd()); }
        else if (S.t === 'moln') { for (let k = 0; k < 4; k++) { const R = H * (0.3 + rnd() * 0.3), cx = u + w * k / 3.4; const P = Array.from({ length: 9 }, (_, i) => [cx + Math.cos(i / 9 * 6.283) * R * 1.5, bas - R * 0.5 + Math.sin(i / 9 * 6.283) * R]); poly(lj, P); poly(h, P.map(q => [q[0], Math.max(q[1], bas - R * 0.4)])); } u += w * 1.25; }
        else { const mx = u + w * (0.4 + rnd() * 0.2); poly(h, [[u - w * 0.3, bas], [mx, bas - H], [u + w * 1.3, bas]]); poly(lj, [[u - w * 0.3, bas], [mx, bas - H], [mx + w * 0.06, bas - H * 0.4], [mx - w * 0.12, bas]]); if (S.sno) poly(S.sno, [[mx, bas - H], [mx - w * 0.2, bas - H * 0.72], [mx - w * 0.04, bas - H * 0.78], [mx + w * 0.05, bas - H * 0.66], [mx + w * 0.22, bas - H * 0.76]]); u += w * 0.86; }
      }
    }
    const g = x.createLinearGradient(0, 190, 0, 256); const fc = new THREE.Color(T.fog[0]).getHexString(); g.addColorStop(0, `#${fc}00`); g.addColorStop(0.7, `#${fc}ff`); x.fillStyle = g; x.fillRect(0, 150, 2048, 106);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2; return this.horT[T.id] = t;
  }
  // många likadana saker: ett instansnät per 80 meter väg, så att bara det som syns ritas
  stro(W, mats, namn, skugga) {
    const G = {}; for (const m of mats) (G[Math.floor(m.elements[14] / 80)] ||= []).push(m);
    for (const k in G) { const I = new THREE.InstancedMesh(this.geo(namn), this.matD, G[k].length); G[k].forEach((m, i) => I.setMatrixAt(i, m)); I.castShadow = skugga; I.receiveShadow = true; I.computeBoundingSphere(); I.userData.stro = true; W.add(I); (this.strodda ||= []).push(I); }
  }
  tex(id, gor) { this.texar ||= {}; return this.texar[id] ||= gor(); }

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
    const U = this.himU; U.topp.value.set(T.himmel?.[0] || T.sky); U.mitt.value.set(T.fog[0]); U.bas.value.set(T.high ? T.fog[0] : T.ground || T.fog[0]).lerp(U.mitt.value, 0.6); U.sol.value.set(T.himmel?.[1] || '#fff0c8');
    this.horisont.material.map = this.horisontTex(T); this.horisont.material.needsUpdate = true;
    this.kant.value.set(T.himmel?.[2] || T.sky).multiplyScalar(0.55);
    // vägen: asfalt, kantlinjer, streckade filer
    const vt = this.tex('vag-' + T.id, () => facett(T.vag || [T.road], 9, 512, T.road && T.id === 'djungel' ? 0.09 : 0.05, (x, n, rnd) => {
      for (let i = 0; i < 260; i++) { x.fillStyle = rnd() > 0.5 ? 'rgba(255,245,225,.10)' : 'rgba(20,14,34,.14)'; const q = 2 + rnd() * 5; x.beginPath(); x.moveTo(rnd() * n, rnd() * n); const px = rnd() * n, py = rnd() * n; x.moveTo(px, py); x.lineTo(px + q, py + q * 0.4); x.lineTo(px + q * 0.3, py + q); x.fill(); }
      x.strokeStyle = T.spricka || 'rgba(20,14,34,.30)'; x.lineWidth = T.spricka ? 3.5 : 2; for (let i = 0; i < 5; i++) { let px = rnd() * n, py = 60 + rnd() * (n - 180); x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (rnd() - 0.5) * 60; py += rnd() * 30; x.lineTo(px, py); } x.stroke(); }
    })).clone(); vt.repeat.set(1, len / (C.ROAD_W + 0.6)); vt.needsUpdate = true; this.vagTex?.dispose(); this.vagTex = vt;
    const kantM = new THREE.MeshStandardMaterial({ color: T.kantsten || T.road, roughness: 0.95 });
    const road = new THREE.Mesh(new THREE.BoxGeometry(C.ROAD_W + 0.6, 1.2, len), kantM); road.position.set(0, -0.62, zc); W.add(road);
    const yta = new THREE.Mesh(new THREE.PlaneGeometry(C.ROAD_W + 0.6, len), new THREE.MeshStandardMaterial({ map: vt, roughness: 0.92 })); yta.rotation.x = -Math.PI / 2; yta.position.set(0, -0.005, zc); yta.receiveShadow = true; W.add(yta);
    // mörkare slitna spår och en mjuk skugga längs räcket
    const spar = new THREE.MeshBasicMaterial({ color: '#160e24', transparent: true, opacity: 0.10, depthWrite: false });
    for (const [x, w] of [[-C.ROAD_W / 2 + 0.05, 0.5], [C.ROAD_W / 2 - 0.05, 0.5], [-3.3, 1.3], [0, 1.3], [3.3, 1.3]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, len), spar); q.rotation.x = -Math.PI / 2; q.position.set(x, 0.002, zc); W.add(q); }
    const stripeMat = new THREE.MeshBasicMaterial({ color: T.edge });
    for (const x of [-C.ROAD_W / 2 + 0.15, C.ROAD_W / 2 - 0.15]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, len), stripeMat); s.position.set(x * 0.985, 0.01, zc); W.add(s); }
    const dashGeo = new THREE.BoxGeometry(0.14, 0.02, 2.2), dashMat = new THREE.MeshBasicMaterial({ color: T.dash });
    const dashes = new THREE.InstancedMesh(dashGeo, dashMat, Math.ceil(len / 6) * 2);
    let k = 0;
    for (let z = z0; z > z0 - len; z -= 6) for (const x of [-C.ROAD_W / 6, C.ROAD_W / 6]) { this.d.position.set(x, 0.01, z); this.d.rotation.set(0, 0, 0); this.d.scale.setScalar(1); this.d.updateMatrix(); dashes.setMatrixAt(k++, this.d.matrix); }
    dashes.count = k; W.add(dashes);
    // kanten: räcken, stenar, snövallar eller staket
    const rails = [];
    for (let z = z0; z > z0 - len; z -= 4) for (const s of [-1, 1]) {
      this.d.position.set(s * (C.ROAD_W / 2 + 0.25), 0, s < 0 ? z - 4 : z); this.d.rotation.set(0, s < 0 ? Math.PI : 0, 0); this.d.scale.setScalar(1); this.d.updateMatrix(); rails.push(this.d.matrix.clone());
    }
    this.stro(W, rails, T.rail, true);
    // stolpar utanför räcket: gatlyktor, facklor, pelare …
    if (T.stolpe) {
      const [namn, steg, ut, stor = 1] = T.stolpe, L = [];
      for (let z = z0 - 6, i = 0; z > z0 - len; z -= steg, i++) for (const s of [-1, 1]) {
        this.d.position.set(s * (C.ROAD_W / 2 + ut), T.high ? -0.3 : 0, z - (s > 0 ? steg / 2 : 0)); this.d.rotation.set(0, namn === 'post_lamp' || namn === 'post_snow' ? (s < 0 ? 0 : Math.PI) : s * -0.25, 0); this.d.scale.setScalar(stor); this.d.updateMatrix(); L.push(this.d.matrix.clone());
      }
      this.stro(W, L, namn, true);
    }
    if (T.high) {
      // vägen på pelare: över staden eller över havet
      const pillarMat = new THREE.MeshStandardMaterial({ color: T.high.pillar, roughness: 0.9 });
      const deep = T.high.water ? -T.high.waterY + 2 : 90;
      for (let z = z0 - 10; z > z0 - len; z -= 34) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(3.4, deep, 3.4), pillarMat); p.position.set(0, -deep / 2 - 1, z); W.add(p);
        const beam = new THREE.Mesh(new THREE.BoxGeometry(C.ROAD_W + 1.6, 1.6, 2.6), pillarMat); beam.position.set(0, -2, z); W.add(beam);
      }
      if (T.high.mist) {
        const fogMat = new THREE.MeshBasicMaterial({ color: T.high.mist, transparent: true, opacity: 0.42, depthWrite: false });
        for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(500, len + 300), fogMat); f.rotation.x = -Math.PI / 2; f.position.set(0, -26 - i * 14, zc); W.add(f); }
      }
      if (T.high.water) {
        this.water = new THREE.Mesh(new THREE.PlaneGeometry(700, len + 400, 1, 1), new THREE.MeshStandardMaterial({ map: this.tex('vatten', () => facett([T.high.water, '#3a9fd4', '#2780b8', '#46b0dc'], 12, 512, 0.08, (x, n, rnd) => {
          x.fillStyle = 'rgba(235,252,255,.55)'; for (let i = 0; i < 26; i++) { const px = rnd() * n, py = rnd() * n, w = 8 + rnd() * 20; x.beginPath(); x.moveTo(px, py); x.lineTo(px + w / 2, py - 3); x.lineTo(px + w, py); x.lineTo(px + w / 2, py + 2); x.fill(); } })), roughness: 0.42, metalness: 0.05 }));
        this.water.material.map.repeat.set(20, (len + 400) / 35);
        this.water.rotation.x = -Math.PI / 2; this.water.position.set(0, T.high.waterY, zc); this.water.receiveShadow = true; W.add(this.water);
      }
    } else {
      // marken på båda sidor
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, len + 400), new THREE.MeshStandardMaterial({ roughness: 1, map: this.tex('mark-' + T.id, () => facett(T.mark || [T.ground], 10, 512, 0.05)) }));
      ground.material.map.repeat.set(700 / 26, (len + 400) / 26);
      ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, zc); ground.receiveShadow = true; W.add(ground);
      if (T.lava) {
        // lavafloder som glöder vid sidan av vägen
        // en flod på varje sida, bruten i kantiga stycken: mörk skorpa, orange lava och ljus mitt
        const lager = [['#5a2a22', 1.5, 0.006], ['#ff6a14', 1, 0.012], ['#ffc23a', 0.42, 0.018]], rnd = tri(1, game.level * 13 + 5);
        for (const s of [-1, 1]) {
          const P = []; for (let z = z0 + 40, x = 13; z > z0 - len - 100; z -= 9) { x = Math.max(10, Math.min(24, x + (rnd() - 0.5) * 7)); P.push([s * x, z, 1.5 + rnd() * 1.7]); }
          for (const [c, k, y] of lager) { const v = [], ix = []; P.forEach(([x, z, w], i) => { v.push(x - w * k, y, z, x + w * k, y, z + (i % 2 ? 1.5 : -1.5)); if (i) { const a = i * 2; ix.push(a - 2, a - 1, a, a - 1, a + 1, a); } }); const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); G.setIndex(ix); W.add(new THREE.Mesh(G, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }))); }
        }
      }
    }
    // sakerna vid sidan av vägen: höghus, kaktusar, granar, palmer, öar …
    const rnd = (a => () => { a = (a * 16807) % 2147483647; return a / 2147483647; })(game.level * 31 + 7);
    for (const P of T.props) {
      const L = P.m.map(() => []);
      // breda saker (sanddyner, berg) hålls utanför vägen, hur mycket de än förstoras och vrids
      const rad = P.m.map(n => { const g = this.geo(n); g.boundingBox || g.computeBoundingBox(); const q = g.boundingBox; return Math.hypot(Math.max(-q.min.x, q.max.x), Math.max(-q.min.z, q.max.z)); });
      for (let z = z0 + 60; z > z0 - len - 100; z -= P.step) for (const s of [-1, 1]) {
        const i = Math.floor(rnd() * P.m.length), y = P.y ? P.y[0] + rnd() * (P.y[1] - P.y[0]) : 0;
        this.d.position.set(s * (P.x[0] + rnd() * (P.x[1] - P.x[0])), y, z + rnd() * P.step * 0.8); this.d.rotation.set(0, P.rakt ? Math.floor(rnd() * 4) * Math.PI / 2 : rnd() * 6.28, 0); this.d.scale.setScalar(P.s[0] + rnd() * (P.s[1] - P.s[0])); if (!T.high) this.d.position.x = s * Math.max(Math.abs(this.d.position.x), C.ROAD_W / 2 + 1 + rad[i] * this.d.scale.x); this.d.updateMatrix(); L[i].push(this.d.matrix.clone());
      }
      P.m.forEach((n, i) => { if (L[i].length) this.stro(W, L[i], n, !T.high && !P.platt); });
    }
    // snö eller glöd i luften
    this.fx = null;
    if (T.fx) {
      const n = 700, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 60; pos[i * 3 + 1] = Math.random() * 25; pos[i * 3 + 2] = -Math.random() * 70 + 15; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const snow = T.fx === 'snow', spark = T.fx === 'sparkle';
      this.fx = new THREE.Points(geo, new THREE.PointsMaterial({ color: snow ? '#ffffff' : spark ? '#c9a8ff' : '#ff9a3a', size: snow ? 0.22 : spark ? 0.14 : 0.16, transparent: true, opacity: snow ? 0.95 : 0.9, depthWrite: false, map: this.tex('flinga', () => { const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(16 + Math.cos(i / 6 * 6.283) * 14, 16 + Math.sin(i / 6 * 6.283) * 14); x.fill(); return new THREE.CanvasTexture(cv); }) }));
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
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, o.z0 - o.z1), new THREE.MeshStandardMaterial({ color: '#aeb7c4', roughness: 0.7 }));
        w.position.set(x, 0.45, (o.z0 + o.z1) / 2); w.castShadow = true; W.add(w);
        // ljus krona, gul reflexlist och en rundad front mot truppen
        const topp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, o.z0 - o.z1), new THREE.MeshStandardMaterial({ color: '#f1f4f8', roughness: 0.6 })); topp.position.set(x, 0.92, (o.z0 + o.z1) / 2); W.add(topp);
        const list = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, o.z0 - o.z1), new THREE.MeshBasicMaterial({ color: '#f7b52a' })); list.position.set(x, 0.5, (o.z0 + o.z1) / 2); W.add(list);
        const nos = this.clone('gatepost'); nos.scale.set(1.2, 0.55, 1.2); nos.position.set(x, 0, o.z0 + 0.1); W.add(nos);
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
    // skuggan kastas av en enkel figur (huvud, kropp, ben) med samma placering: samma skugga, en tiondel av trianglarna
    const del = (g, x, y, z) => g.toNonIndexed().translate(x, y, z).getAttribute('position').array;
    const bitar = [del(new THREE.OctahedronGeometry(0.27, 1), 0, 0.72, 0), del(new THREE.BoxGeometry(0.44, 0.3, 0.36), 0, 0.42, 0.06), del(new THREE.BoxGeometry(0.13, 0.34, 0.2), -0.11, 0.17, 0), del(new THREE.BoxGeometry(0.13, 0.34, 0.2), 0.11, 0.17, 0)];
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(bitar.flatMap(a => [...a])), 3));
    const sm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    for (const m of [...this.blueP, ...this.redP]) { m.castShadow = false; const k = new THREE.InstancedMesh(sg, sm, 1); k.instanceMatrix = m.instanceMatrix; Object.defineProperty(k, 'count', { get: () => m.count }); k.castShadow = true; k.frustumCulled = false; W.add(k); }
    // 1.3 (a2): soldater som faller bakåt och blir ett puff
    this.fallB = inst(bg, 80); this.fallR = inst(rg, 80);
    this.offs = [];                // varje blå soldats plats i formationen (följer målet mjukt)
    // skott och gnistor
    const skott = new THREE.OctahedronGeometry(0.72, 0);   // avlång diamant: spetsig fram och bak
    this.bul = new THREE.InstancedMesh(skott, new THREE.MeshBasicMaterial({ color: '#fff27a', fog: false }), 400); this.bul.frustumCulled = false; W.add(this.bul);
    // vapnen i soldaternas händer: ett nät per vapen, bara det som bärs syns
    this.guns = {};
    for (const w of WEAPONS) { const m = new THREE.InstancedMesh(this.geo('gun_' + w.id), this.mat, C.SHOW_MAX); m.count = 0; m.frustumCulled = false; m.castShadow = false; W.add(m); this.guns[w.id] = m; }
    this.curW = null;
    this.parts = []; this.partMesh = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.15, 0), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 500);
    this.partMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(500 * 3), 3); this.partMesh.frustumCulled = false; W.add(this.partMesh);
    this.camZ = 0; this.camX = 0;
  }

  // sifferskylt som ritas på en duk (ritas om när värdet ändras)
  panelTex(text, color, w = 512, h = 192) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d');
    // energipanel: mörk ram, fasetterat glas som är ljusare uppifrån vänster, pilar uppåt (bra) eller nedåt (dålig) och stora siffror
    const bra = color !== '#e0453a', C1 = new THREE.Color(color), css = (k, a = 1) => { const c = C1.clone().lerp(new THREE.Color(k > 0 ? '#ffffff' : '#1a0a30'), Math.abs(k)).convertLinearToSRGB(); return `rgba(${[c.r, c.g, c.b].map(v => Math.round(v * 255)).join(',')},${a})`; };
    const box = (m, r) => { x.beginPath(); x.moveTo(m + r, m); x.lineTo(w - m - r, m); x.lineTo(w - m, m + r); x.lineTo(w - m, h - m - r); x.lineTo(w - m - r, h - m); x.lineTo(m + r, h - m); x.lineTo(m, h - m - r); x.lineTo(m, m + r); x.closePath(); };
    x.fillStyle = css(-0.62); box(0, 26); x.fill(); x.fillStyle = css(0.72); box(7, 22); x.fill(); x.fillStyle = css(0); box(15, 17); x.fill(); x.save(); box(15, 17); x.clip();
    x.fillStyle = css(0.14); x.beginPath(); x.moveTo(0, 0); x.lineTo(w * 0.62, 0); x.lineTo(w * 0.3, h); x.lineTo(0, h); x.fill();
    x.fillStyle = css(0.3); x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, h * 0.16); x.lineTo(0, h * 0.34); x.fill(); x.fillStyle = css(-0.2); x.beginPath(); x.moveTo(w, h * 0.55); x.lineTo(w, h); x.lineTo(w * 0.4, h); x.fill();
    x.strokeStyle = css(0.5, 0.42); x.lineWidth = h * 0.075; for (const px of [0.1, 0.9]) for (const k of [0, 1]) { const cx = px * w, cy = h * (0.42 + k * 0.24), q = h * 0.13, s = bra ? -1 : 1; x.beginPath(); x.moveTo(cx - q, cy - s * q / 2); x.lineTo(cx, cy + s * q / 2); x.lineTo(cx + q, cy - s * q / 2); x.stroke(); }
    x.restore();
    let fs = Math.round(h * 0.66); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    do { x.font = `900 ${fs}px system-ui, -apple-system, sans-serif`; fs -= 6; } while (fs > 40 && x.measureText(text).width > w * 0.72);
    x.lineWidth = 20; x.strokeStyle = css(-0.66); x.strokeText(text, w / 2, h * 0.565); x.fillStyle = css(-0.66); x.fillText(text, w / 2, h * 0.6);
    x.fillStyle = '#fff'; x.fillText(text, w / 2, h * 0.545);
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
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    const grp = new THREE.Group(); grp.position.set((o.x0 + o.x1) / 2, 0, o.z);
    m.position.y = o.small ? 0.7 : 1.5; grp.add(m);
    // skenet från panelen på vägen
    this.skenGeo ||= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.skenM ||= {};
    const sm = this.skenM[col] ||= new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, map: this.tex('sken', () => { const cv = document.createElement('canvas'); cv.width = 8; cv.height = 64; const x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#000'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 8, 64); return new THREE.CanvasTexture(cv); }) });
    const sken = new THREE.Mesh(this.skenGeo, sm); sken.scale.set(w, 1, o.small ? 1.4 : 3); sken.position.y = 0.03; grp.add(sken);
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
    // en bricka med fasade hörn, ljus kant och mörk skugga under. Ikonerna i texten ritas av js/icons.js
    const form = (x0, y0, w, h, r) => { x.beginPath(); x.moveTo(x0 + r, y0); x.lineTo(x0 + w - r, y0); x.lineTo(x0 + w, y0 + r); x.lineTo(x0 + w, y0 + h - r); x.lineTo(x0 + w - r, y0 + h); x.lineTo(x0 + r, y0 + h); x.lineTo(x0, y0 + h - r); x.lineTo(x0, y0 + r); x.closePath(); };
    x.fillStyle = 'rgba(16,10,30,.55)'; form(12, 16, 232, 72, 18); x.fill(); x.fillStyle = 'rgba(255,248,230,.95)'; form(12, 10, 232, 72, 18); x.fill();
    x.fillStyle = '#2a3140'; form(17, 15, 222, 62, 15); x.fill(); x.fillStyle = bg; form(17, 15, 222, 62, 15); x.fill();
    x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.moveTo(32, 15); x.lineTo(224, 15); x.lineTo(239, 30); x.lineTo(17, 46); x.lineTo(17, 30); x.fill();
    x.textBaseline = 'middle'; x.fillStyle = '#fff'; skrivText(x, text, 128, 49, 50, 206);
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
    // det som ligger helt i dimman ritas inte
    if (this.strodda) { const z = this.cam.position.z, f = this.scene.fog.far + 10; this.strodda = this.strodda.filter(I => I.parent); for (const I of this.strodda) { const b = I.boundingSphere; I.visible = z - b.center.z - b.radius < f; } }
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
    this.kupol.position.copy(this.cam.position); this.horisont.position.set(this.cam.position.x, this.cam.position.y * 0.5 + (this.theme?.high ? -4 : 18), this.cam.position.z);
    this.sun.position.set(this.camX - 9, 22, this.camZ + 9); this.sun.target.position.set(this.camX, 0, this.camZ - 8);
    if (this.fx) {
      // snöflingor faller, glöd stiger; lagret följer truppen
      const P = this.fx.geometry.attributes.position, A = P.array, snow = this.fx.userData.snow;
      for (let i = 0; i < A.length; i += 3) {
        A[i + 1] += (snow ? -2.2 : this.theme.fx === 'sparkle' ? 0.7 : 1.6) * dt; A[i] += Math.sin(t + i) * (snow ? 0.6 : 0.3) * dt;
        if (A[i + 1] < 0) A[i + 1] += 25; if (A[i + 1] > 25) A[i + 1] -= 25;
      }
      P.needsUpdate = true; this.fx.position.set(this.camX, 0, this.camZ);
    }
    if (this.water) { this.water.position.y = this.theme.high.waterY + Math.sin(t * 0.8) * 0.08; const m = this.water.material.map; m.offset.set(Math.sin(t * 0.15) * 0.06, t * 0.012 % 1); }
    this.r.render(this.scene, this.cam);
  }

  project(x, y, z) {
    this.v.set(x, y, z).project(this.cam);
    return { x: (this.v.x * 0.5 + 0.5) * innerWidth, y: (-this.v.y * 0.5 + 0.5) * innerHeight };
  }
  resize() { this.r.setSize(innerWidth, innerHeight, false); this.cam.aspect = innerWidth / innerHeight; this.cam.updateProjectionMatrix(); }
}
