// Appikonen (1024×1024) och startbilden (2732×2732) ur spelet självt: den blå truppen rusar mot kameran ut ur en ×3-port.
//   node tools/serve.mjs 8978 &   node app/tools/ikon.mjs [port]
//   → app/bilder/{AppIcon,splash}.png och Assets.xcassets (AppIcon + de tre startbilderna), utan alfakanal
import { createRequire } from 'node:module';
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const HERE = path.dirname(fileURLToPath(import.meta.url)), PORT = process.argv[2] || 8978;
const { chromium } = createRequire(path.join(HERE, '../../tools/_npm/'))('playwright');
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
async function bild(size, dsf, fil, S) {
  const p = await (await b.newContext({ viewport: { width: size, height: size }, deviceScaleFactor: dsf })).newPage();
  await p.addInitScript(() => localStorage.setItem('sifferkriget', JSON.stringify({ level: 5, best: 5, guide: 1, guideLvl: 1, notisAsked: true, weapons: ['gevar'], wpn: 'gevar', tips: { gate: 1, lanes: 1, barrel: 3 }, gava: { dag: 99999, svit: 1 } })));
  await p.goto(`http://127.0.0.1:${PORT}/`); await p.waitForSelector('#menu:not([hidden])', { timeout: 60000 });
  await p.addStyleTag({ content: '#hud,.overlay{display:none!important}' });
  await p.evaluate(S => {
    const { G, gfx } = window.__sk, g = G.game; document.getElementById('play').click(); const q = G.game; G.playing = false;
    for (const o of q.objs) o.used = o.dead = 1; for (const k in gfx.gates) if (!gfx.gates[k].gone) gfx.gates[k].grp.visible = false;
    q.n = S.n; q.x = 0; q.z = -60;
    const gt = gfx.makeGate({ id: 'ikon', x0: -S.w / 2, x1: S.w / 2, z: q.z + S.gz, op: 'x', v: 3 }); gt.grp.rotation.y = Math.PI; gt.grp.scale.setScalar(S.gs); gt.mat.opacity = 1; if (S.ljus) {   // större ×3 än i spelet, så att det läses i 60 punkter
      const { t, x, cv } = gfx.panelTex(' ', gt.col), w = cv.width, h = cv.height; x.font = `900 ${Math.round(h * .9)}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
      x.lineWidth = 34; x.strokeStyle = x.fillStyle = '#17498f'; x.strokeText('×3', w / 2, h * .55); x.fillText('×3', w / 2, h * .59); x.fillStyle = '#fff'; x.fillText('×3', w / 2, h * .53); t.needsUpdate = true; gt.mat.map = t; } gt.grp.position.y = S.gy || 0;
    gfx.camOverride = S.cam; gfx.cam.fov = S.fov; gfx.cam.updateProjectionMatrix();
    for (const k in gfx.guns) gfx.guns[k].visible = false;   // Apples 2.3.8: ikonen ska passa alla åldrar, så inga vapen riktade mot den som tittar
    const s0 = gfx.sun || gfx.scene.children.find(c => c.isDirectionalLight); s0.intensity *= S.ljus || 1.25; window.__sol = setInterval(() => { s0.position.set(q.x - 9, 17, q.z - 13); s0.target.position.set(q.x, 0, q.z); }, 5);
  }, S);
  await p.waitForTimeout(1800);
  await p.screenshot({ path: path.join(HERE, '../bilder', fil) }); await p.close();
}
await bild(512, 2, 'AppIcon-raw.png', { n: 8, w: 4.1, gz: 1.5, gs: 0.8, gy: 0.62, ljus: 1.6, fov: 30, cam: { pos: [0.7, 1.6, -5.1], look: [0.05, 1.05, 0] } });
await bild(1366, 2, 'splash-raw.png', { n: 44, w: 6, gz: 4.4, gs: 1.25, fov: 40, cam: { pos: [2.4, 4.2, -11], look: [0, 1.6, 0] } });
await b.close();
execFileSync('python', ['-c', `
from PIL import Image; import sys
r=sys.argv[1]; a=r+'/ios/App/App/Assets.xcassets/'
i=Image.open(r+'/bilder/AppIcon-raw.png').convert('RGB'); assert i.size==(1024,1024); i.save(r+'/bilder/AppIcon.png'); i.save(a+'AppIcon.appiconset/AppIcon-512@2x.png')
s=Image.open(r+'/bilder/splash-raw.png').convert('RGB'); assert s.size==(2732,2732); s.save(r+'/bilder/splash.png')
for n in ('','-1','-2'): s.save(a+'Splash.imageset/splash-2732x2732'+n+'.png')
s.resize((1024,1024)).save(r+'/../tools/out/log/sp.png')`, path.join(HERE, '..')], { stdio: 'inherit' });
console.log('klart');
