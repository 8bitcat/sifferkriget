// Prov: ljudladdningen i js/audio.js godtar svar med status 0 (Capacitors filserver på iPhone, LJUDFIX-16-DEC.md).
// Kopierar js/audio.js till en tillfällig mapp med en ljudfiler.js som listar filer, låtsas vara en webbläsare och
// låter fetch svara { ok: false, status: 0 } med riktiga byte. Alla filer ska laddas. Status 404 ska ge syntljudet.
// Med --gammal körs samma prov mot koden före rättningen (f788ce2~1), som ska misslyckas.
// Kör: node tools/ljud-status0.mjs [--gammal]
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execSync } from 'node:child_process';

const ROT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GAMMAL = process.argv.includes('--gammal');
const SFX = ['skott', 'plus', 'minus', 'tick', 'vinst'], MUSIK = ['meny', 'strid'];

async function prov(svar) {
  const dir = mkdtempSync(join(tmpdir(), 'ac-ljud-'));
  try {
    const kod = GAMMAL ? execSync('git show f788ce2~1:js/audio.js', { cwd: ROT, encoding: 'utf8' }) : readFileSync(join(ROT, 'js/audio.js'), 'utf8');
    writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
    writeFileSync(join(dir, 'ljudfiler.js'), `export const LJUDFILER = ${JSON.stringify({ sfx: SFX, music: MUSIK })};`);
    writeFileSync(join(dir, 'audio.js'), kod);

    const hamtade = [];
    const nod = () => ({ gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, setTargetAtTime() {} }, connect(x) { return x || this; } });
    class FakeAC {
      constructor() { this.state = 'running'; this.sampleRate = 8000; this.currentTime = 0; this.destination = {}; }
      createGain() { return nod(); }
      createBuffer(c, n) { return { duration: 1, getChannelData: () => new Float32Array(n) }; }
      createBufferSource() { return { ...nod(), start() {}, stop() {}, buffer: null, loop: false }; }
      decodeAudioData(ab, ok, fel) {   // som Safari: tom buffer går inte att avkoda
        const b = { duration: 1, length: 8, sampleRate: 8000, numberOfChannels: 1, getChannelData: () => new Float32Array([0, 0.5, -0.5, 0.2, 0.1, -0.1, 0.3, 0]) };
        return ab && ab.byteLength > 0 ? Promise.resolve(b).then(b => { ok?.(b); return b; })
          : Promise.reject(new Error('tom')).catch(e => { fel?.(e); throw e; });
      }
      resume() {} suspend() {}
    }
    globalThis.window = { AudioContext: FakeAC };
    globalThis.document = { baseURI: 'capacitor://localhost/index.html', hidden: false, addEventListener() {} };
    globalThis.fetch = async (url) => { hamtade.push(url); return svar(url); };

    const { sfx } = await import(pathToFileURL(join(dir, 'audio.js')).href + '?' + Math.random());
    sfx.music('meny');
    sfx.init();
    for (let i = 0; i < 50; i++) await new Promise(r => setTimeout(r, 10));
    const st = window.__acLjud.status();
    return { hamtade, ...st };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const byte = () => new Uint8Array([1, 2, 3, 4]).buffer;
let fel = 0;
const koll = (ok, text) => { console.log(`${ok ? '✓' : '✗'} ${text}`); if (!ok) fel++; };

// 1. iPhone: Capacitors filserver svarar status 0 och ok = false, fast filen kom
const a = await prov(() => ({ ok: false, status: 0, arrayBuffer: async () => byte() }));
const alla = SFX.length + 1;   // effekterna + menymusiken (striden laddas först när den behövs)
koll(a.hamtade.length >= alla, `status 0: ${a.hamtade.length} filer hämtade (minst ${alla})`);
koll(a.loaded.length >= alla && a.failed.length === 0, `status 0: ${a.loaded.length} laddade, ${a.failed.length} kastade`);
koll(a.loaded.includes('m_meny') && a.playing, 'status 0: menymusiken laddad och spelas');

// 2. webben: status 200
const b = await prov(() => ({ ok: true, status: 200, arrayBuffer: async () => byte() }));
koll(b.loaded.length >= alla && b.failed.length === 0, `status 200: ${b.loaded.length} laddade`);

// 3. filen saknas: 404 ger syntljudet, inget kastas
const c = await prov(() => ({ ok: false, status: 404, arrayBuffer: async () => byte() }));
koll(c.loaded.length === 0 && c.failed.length >= alla, `status 404: ${c.failed.length} till syntljudet`);

// 4. status 0 men tom fil: avkodningen vägrar, syntljudet tar över
const d = await prov(() => ({ ok: false, status: 0, arrayBuffer: async () => new ArrayBuffer(0) }));
koll(d.loaded.length === 0 && d.failed.length >= alla, `status 0 och tom fil: ${d.failed.length} till syntljudet`);

console.log(fel ? `FEL: ${fel} kontroller gick inte igenom${GAMMAL ? ' (väntat med --gammal)' : ''}` : 'allt ok');
process.exit(fel ? 1 : 0);
