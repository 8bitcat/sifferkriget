// Gör appikonen (1024×1024) och startbilden ur spelet självt: den blå truppen på väg in i en blå ×3-port.
//   node tools/serve.mjs &   sedan   node app/tools/ikon.mjs      → app/bilder/AppIcon-raw.png, app/bilder/splash-raw.png
import { createRequire } from 'node:module';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(HERE, '../../tools/_npm/'));
const { chromium } = require('playwright');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function bild(size, fil, cam) {
  const p = await (await b.newContext({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })).newPage();
  await p.goto('http://localhost:8957/');
  await p.waitForSelector('#menu:not([hidden])', { timeout: 60000 });
  await p.addStyleTag({ content: '#hud,#menu{display:none!important}' });
  await p.evaluate((cam) => {
    const { G, gfx } = window.__sk;
    const g = G.game;
    const pair = g.objs.filter(o => o.kind === 'gate').sort((a, b) => b.z - a.z).slice(0, 2);
    pair[0].op = 'x'; pair[0].v = 3; delete pair[0].big;
    pair[1].op = '+'; pair[1].v = 50; pair[1].big = 1;
    g.n = 90; g.x = (pair[0].x0 + pair[0].x1) / 2; g.z = pair[0].z + 5.5; g.state = 'run';
    gfx.camOverride = cam;
  }, cam);
  await p.waitForTimeout(2500);
  await p.screenshot({ path: path.join(HERE, '../bilder', fil) });
  await p.close();
}
await bild(1024, 'AppIcon-raw.png', { pos: [-0.2, 4.4, 5.0], look: [1.4, 1.3, -6] });
await bild(1366, 'splash-raw.png', { pos: [0, 9, 10], look: [1.5, 0, -10] });
await b.close();
console.log('klart');
