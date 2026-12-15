// Add & Conquer: kollar App ID:t och slår på push (PUSH_NOTIFICATIONS) via App Store Connect API
// (kopia av toy-tycoon/tools/formagor.mjs). Ett anrop i taget; respekterar D:\GamesProjects\_lock\asc-paus.json.
//   node tools/formagor.mjs
import fs from 'fs';
import crypto from 'crypto';
const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53';
const p8 = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const jwt = () => { const now = Math.floor(Date.now() / 1000); const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' }); return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key: p8, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`; };
const PAUS = 'D:/GamesProjects/_lock/asc-paus.json';
async function vantaPaus() {
  try { const p = JSON.parse(fs.readFileSync(PAUS, 'utf8')); const v = (+p.till || 0) - Date.now(); if (v > 0) { console.log(`ASC-paus (${p.av || '?'}) – väntar ${Math.ceil(v / 1000)} s`); await new Promise((r) => setTimeout(r, v)); } } catch { /* ingen paus */ }
}
async function asc(method, p, body, forsok = 0) {
  await vantaPaus();
  const r = await fetch('https://api.appstoreconnect.apple.com' + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 429 && forsok < 5) { const v = 60 + 30 * forsok; console.log(`ASC 429 – väntar ${v} s`); await new Promise((res) => setTimeout(res, v * 1000)); return asc(method, p, body, forsok + 1); }
  const t = await r.text(); if (!r.ok) throw new Error(`${method} ${p} → ${r.status}: ${t.slice(0, 3000)}`); return t ? JSON.parse(t) : null;
}
const APPAR = [
  { id: 'io.eightbitcat.sifferkriget', namn: 'Add & Conquer', formagor: ['PUSH_NOTIFICATIONS'] },
];
for (const a of APPAR) {
  const bid = (await asc('GET', `/v1/bundleIds?filter[identifier]=${a.id}`)).data.find((d) => d.attributes.identifier === a.id);
  if (!bid) { console.log(`✗ App ID ${a.id} finns inte`); continue; }
  console.log(`✓ App ID ${a.id}`);
  const har = (await asc('GET', `/v1/bundleIds/${bid.id}/bundleIdCapabilities`)).data.map((x) => x.attributes.capabilityType);
  for (const typ of a.formagor) {
    if (har.includes(typ)) { console.log(`  ✓ ${typ}`); continue; }
    try { await asc('POST', '/v1/bundleIdCapabilities', { data: { type: 'bundleIdCapabilities', attributes: { capabilityType: typ }, relationships: { bundleId: { data: { type: 'bundleIds', id: bid.id } } } } }); console.log(`  + ${typ}`); }
    catch (e) { console.log(`  ✗ ${typ}: ${e.message}`); }
  }
  console.log('  förmågor nu:', (await asc('GET', `/v1/bundleIds/${bid.id}/bundleIdCapabilities`)).data.map((x) => x.attributes.capabilityType).join(', '));
  // App ID:ts förmågor ändrade → App Store-profilerna för appen (asc-xtool.mjs skapar en ny om ingen är ACTIVE)
  const prof = (await asc('GET', `/v1/bundleIds/${bid.id}/profiles?limit=50`)).data;
  for (const p of prof) console.log(`  profil ${p.attributes.name}: ${p.attributes.profileType} ${p.attributes.profileState}`);
}
