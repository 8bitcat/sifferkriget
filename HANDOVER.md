# Överlämning – Crowd Runner (hette Add & Conquer), 22 dec 2026 (avslutad)

## Balansrundan (grenen `balans`, 23 dec 2026) – klar men inte släppt
- Innehåller rel/1.3, självuppdateringstillägget (ff4bf55) och balansen (BESLUT.md sist). Släpp den inte före Apples svar på 1.3.
- 1.2 och 1.3 saknar självuppdateringstillägget, så balansen når telefonerna först med nästa App Store-version (1.4).
- Efter godkännandet: slå ihop `rel/1.3` och `balans` med `main`, kör `node tools/slapp.mjs 1.4.0 "Shorter levels, more upgrades"` på `main` och bygg `ios-linux/bygg.sh sk 1.4`.

## Läget nu
- **App Store:** 1.2 bygge 13 är ute som «Add & Conquer». **1.3 «Crowd Runner: Math Gates War»** bygge 14 väntar på granskning sedan 22 dec 18:00 (inskick 04d2614b-b95c-4394-9525-464661b96e03). Den släpps automatiskt efter godkännande. Kolla läget med `node app/tools/asc-app.mjs status`.
- **Självuppdatering:** 1.2.2 från `main` (sanddyner täcker inte längre vägen). Den har kvar det gamla namnet.
- **Grenar:** `main` = det som ligger ute (1.2.x). `rel/1.3` = 1.3 med nytt namn, ny ikon och nya bilder.
- **Inget pågår:** ingen vakt, inget bakgrundsjobb och inget eget jobb i byggkön eller grafikkortskön. Provservern är stoppad.
- **Mappen står på grenen `rel/1.3`**, allt är committat och pushat.

## Klart
- Omritningen (1.2.1), sanddynsfelet (1.2.2) och 1.3 med namnbyte, appikon, startbild, 28 App Store-bilder och 12 medaljbilder. Tornet har fått KLAR.

## Vad som väntar och på vad
- **Apple:** granskningen av 1.3. Inget väntar på byggkön eller grafikkortet för 1.3.
- «Mapp för implementerade rapporter» väcker en session här när Apple har svarat. Gör då stegen nedan.

## När Apple har godkänt 1.3 (gör i den här ordningen)
1. `git checkout main && git merge rel/1.3`. Ta 1.3.0 i js/config.js vid konflikt.
2. Släpp nästa självuppdatering från `main` med `node tools/slapp.mjs 1.3.1 "…"`. Då byter även webben och de som har kvar 1.2 namn i spelet.
3. Driftsätt servern så att notiserna heter Crowd Runner: `bash tools/server-deploy.sh` (ändringen ligger i server/src/index.js).
4. Kolla att tornet och «Fler spel» visar det nya namnet.

**Före godkännandet:** slå inte ihop `rel/1.3` med `main`, eftersom namnet då byts i spelet men inte i butiken. Brådskande rättningar görs på `main` som 1.2.x och slås sedan ihop in i `rel/1.3`.

## Om Apple avslår
- Åtgärda på `rel/1.3`, bygg igen (kommandot nedan) och skicka in med `node app/tools/asc-app.mjs skicka --utan-handelse`.

## Kvar att göra
- Prova den nya grafiken på en riktig iPhone, helst en äldre. Den är bara provad i Chromium och WebKit på datorn.
- Händelsen «Titanens rike öppnar» (till 20 jan) har bilder i den gamla grafiken.
- AI-ljudet (gpu:53, job-000140) pausades av tornet 17 dec. När filerna finns: lägg dem i `audio/` + `js/ljudfiler.js` och kör `node tools/ljud-status0.mjs`.
- Turkiska: Dubbla mynt heter «Çift Altın», medan andra paket säger «Jeton».
- Namnen på bossrusning och titanuniformen på 13 språk är maskinöversatta och inte granskade.

## Öppna frågor
- Inga som stoppar något. Turkiskan och de ogranskade namnen ovan kan tas i en självuppdatering.

## Bevis
- BESLUT.md, avsnittet «1.3 – Crowd Runner»: val, prov, bygge och inskicks-id.
- Loggar (bara lokalt): `Saved/bygg13.log`, `Saved/koll13.txt`, `Saved/gc13.log`, `Saved/skicka13.log` och `Saved/t13/`.

## Prov
- `node tools/serve.mjs 8978`, sedan `bash tools/ui-efter.sh` (38 lägen), `node tools/omrit.mjs efter` (27 scener), `node tools/ui-koll.mjs` (405 rutor), `PORT=8978 node tools/dela-test.mjs`, `node tools/webkit-koll.mjs` och `node tools/fps.mjs`.
- Utan server: `node tools/i18n-koll.mjs`, `node tools/ljud-status0.mjs` och `SEED=1 node tools/career.mjs 30`.
- App Store-bilder: `node tools/skarmbilder.mjs` (DEV=iphone eller ipad för bara den ena). Ikon: `node app/tools/ikon.mjs`. Medaljer: `node app/tools/gamecenter-bilder.mjs`.

## Bra att veta
- Bygget: `jobb.mjs ny --ko bygg …` och sedan
  `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/sifferkriget/ios-linux/bygg.sh sk <version>`.
  Efter VALID: `node tools/asc-testflight.mjs --bundle io.eightbitcat.sifferkriget` från `D:\GamesProjects\mobilfabriken\app`.
- Före inskick: `node app/tools/asc-app.mjs fore` (Kina, bygge, bilder, automatiskt släpp).
- Efter ett namnbyte: kör `node app/tools/asc-app.mjs lagesrad` före bygget, annars jämför inskickskoll med det gamla butiksnamnet.
- `asc-app.mjs` och `asc-gamecenter.mjs` väntar själva när Apple svarar 429.
- `slapp.mjs` pushar som 8bitcat utan att byta aktivt gh-konto.
- IAP-granskningsbilder måste vara 1206×2622.
- Game Center-topplistor som upprepas: `recurrenceDuration` i timmar (PT24H), en start i framtiden och `FREQ=DAILY;INTERVAL=7` för en vecka.
- Lägena låses upp från bana 4–11 (`LAS` i js/modes.js). Eventets fönster och test: `EVENT` i js/modes.js, `window.__eventTest = true`.
- Portarna 8957, 8961 och 8977 används av andra spel.
- Före och efter omritningen: https://kingensdator.taildec823.ts.net/rapport/sifferkriget-omritning/
