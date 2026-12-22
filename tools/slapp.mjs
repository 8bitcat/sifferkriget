// Släpp en ny spelversion till webben OCH till iPhone-appen (självuppdatering, inget nytt App Store-bygge):
//   node tools/slapp.mjs 1.3.1 "Vad som är nytt"
// 1. VERSION i js/config.js.
// 2. app/paket.mjs: spelpaketet app-paket/addconquer-<version>.zip (det som ligger i appen).
// 3. version.json: {version, title, zip, sha256} – appen (js/appupdate.js) hämtar paketet och byter vid nästa start.
// 4. commit, tagg v<version>, push → GitHub Pages publicerar spelet och paketet (~1 min). Pages bygger från main,
//    så kör släppet på main (merga först in det som ska ut).
// Ett nytt App Store-bygge (hemma, ios-linux/bygg.sh) behövs bara när något i app/ (Capacitor, tillägg, Info.plist) ändrats.
// Provkör först: node tools/prov13.mjs och node tools/i18n-koll.mjs. Släpp aldrig före första bygget med självuppdateringen (1.3).
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [V, title = ''] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(V || '')) { console.log('använd: node tools/slapp.mjs 1.3.1 "Vad som är nytt"'); process.exit(1); }
const cfgF = path.join(ROOT, 'js', 'config.js');
fs.writeFileSync(cfgF, fs.readFileSync(cfgF, 'utf8').replace(/export const VERSION = '[^']*';/, `export const VERSION = '${V}';`));
const ut = execFileSync(process.execPath, [path.join(ROOT, 'app', 'paket.mjs')], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
process.stdout.write(ut);
const { zip, sha256 } = JSON.parse(ut.trim().split('\n').pop());
fs.writeFileSync(path.join(ROOT, 'version.json'), JSON.stringify({ version: V, title, zip, sha256 }, null, 2) + '\n');
const gren = execFileSync('git', ['branch', '--show-current'], { cwd: ROOT, encoding: 'utf8' }).trim();
if (gren !== 'main') { console.log(`släppet måste köras på main (GitHub Pages), inte ${gren}`); process.exit(1); }
const git = (...a) => execFileSync('git', a, { cwd: ROOT, stdio: 'inherit' });
git('add', '-A');
git('commit', '-q', '-m', `chore(release): ${V}${title ? ' – ' + title : ''}\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`);
git('tag', `v${V}`);
// repot tillhör 8bitcat: pusha med det kontots gh-inloggning, utan att byta aktivt konto (andra sessioner använder det)
const KONTO = '!f(){ echo username=8bitcat; echo "password=$(gh auth token -u 8bitcat)"; }; f';
git('-c', 'credential.helper=', '-c', `credential.helper=${KONTO}`, 'push', '-q', 'origin', 'main', `v${V}`);
console.log(`✓ ${V} släppt: webben om ~1 min, appen vid nästa start (+ en omstart)`);
