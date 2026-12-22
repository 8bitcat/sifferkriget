// Safari-motorn mot det färdiga paketet: node tools/webkit-koll.mjs [adress] → tools/out/koll/wk-*.png
import { createRequire } from 'node:module'; import fs from 'node:fs'; import os from 'node:os';
const { webkit } = createRequire(new URL('./_npm/', import.meta.url))('playwright');
const url = process.argv[2] || 'http://127.0.0.1:8978/app/www/'; fs.mkdirSync('tools/out/koll', { recursive: true });
const m = os.homedir() + '/AppData/Local/ms-playwright/', senast = fs.readdirSync(m).filter(x => /^webkit-/.test(x)).sort().pop();
const b = await webkit.launch({ executablePath: m + senast + '/Playwright.exe' });
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'sv-SE' }), p = await c.newPage();
p.on('pageerror', e => console.log('FEL', e.message)); p.on('response', r => r.status() >= 400 && console.log(r.status(), r.url())); p.on('console', x => x.type() === 'error' && console.log('KONSOL', x.text().slice(0, 200)));
await p.addInitScript(() => localStorage.setItem('sifferkriget', JSON.stringify({ level: 27, best: 31, coins: 1450, up: { start: 9, dmg: 6, rate: 5 }, weapons: ['gevar', 'raket'], wpn: 'raket', guide: 1, notisAsked: true, tips: { gate: 1, lanes: 1, barrel: 3 }, guideLvl: 1, gava: { dag: 99999, svit: 1 } })));
await p.goto(url); await p.waitForSelector('#menu:not([hidden])', { timeout: 45000 }); await p.waitForTimeout(800);
const s = n => p.screenshot({ path: `tools/out/koll/wk-${n}.png`, timeout: 20000 });
await s('meny'); await p.evaluate(() => document.querySelector('#shopBtn').click()); await p.waitForTimeout(300); await s('butik');
await p.evaluate(() => { document.querySelector('#shopClose').click(); document.querySelector('#play').click(); }); await p.waitForTimeout(2500); await s('banan');
await b.close(); console.log('klart i', senast);
