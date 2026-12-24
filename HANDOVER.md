# Överlämning – Crowd Runner (hette Add & Conquer), 24 dec 2026 (avslutad)

## Läget nu
- **App Store:** 1.3 är ute sedan 24 dec. **1.4 bygge 15 väntar på granskning** sedan 24 dec 05:30 (inskick d1a01085-9adb-4893-a796-ce69d5fda8a2). Den släpps automatiskt. Kolla med `node app/tools/asc-app.mjs status`.
- **Webben:** 1.4.0 från `main`.
- **Självuppdatering:** 1.4 är den första appversionen där den fungerar. 1.2 och 1.3 saknar tillägget och hämtar ingenting (1.2.1 och 1.2.2 nådde bara webben).
- **Grenar:** `main` innehåller allt: rel/1.3, sjalvupp, balans och kopkollen. Mappen står på `main`.
- **Servern** är driftsatt med notisrubriken Crowd Runner.
- **Inget pågår:** ingen vakt, inget bakgrundsjobb och inget eget jobb i kön. Provservern är stoppad.

## Klart
- 1.4 med självuppdatering i appen, balans, köpskydd och ny statistik: byggd, kontrollerad, i TestFlight och inskickad. Tornet har fått KLAR.

## Vad som väntar och på vad
- Inget väntar på byggkön eller grafikkortet för 1.4.
- **Apple:** granskningen av 1.4. Tornet väcker en session här när läget ändras. Släpp ingen självuppdatering under tiden. Nya ändringar byggs som bygge 16 av 1.4 till TestFlight, utan att bygget i granskningen byts.

## När Apple har godkänt 1.4
1. Släpp nästa rättning som självuppdatering från `main`: `node tools/slapp.mjs 1.4.1 "…"`. Kolla på en iPhone med 1.4 att versionen byts efter två starter. Det är aldrig provat på riktigt.
2. Titta på `kop_fel_rader` i `stats.8bitcat.io/r` dagen efter släppet.
3. Finns inget att rätta: inget att göra.

## Om Apple avslår
- Rätta på `main`, bygg igen (kommandot nedan) och skicka in med `node app/tools/asc-app.mjs skicka --utan-handelse`.

## Kvar att göra
- Inget riktigt provköp i TestFlight är gjort. Köpen är bara provade i en låtsad butik (5 av 5).
- Prova grafiken på en riktig iPhone, helst en äldre.
- Händelsen «Titanens rike öppnar» (till 20 jan) har bilder i den gamla grafiken.
- AI-ljudet (gpu:53, job-000140) pausades av tornet 17 dec. När filerna finns: lägg dem i `audio/` + `js/ljudfiler.js` och kör `node tools/ljud-status0.mjs`.
- Turkiska: Dubbla mynt heter «Çift Altın», medan andra paket säger «Jeton».
- Namnen på bossrusning och titanuniformen på 13 språk är maskinöversatta och inte granskade.

## Öppna frågor
- Inga som stoppar något.

## Bevis
- BESLUT.md, avsnitten «1.3 – Crowd Runner», «Balansrundan» och «1.4».
- Loggar (bara lokalt): `Saved/bygg14.log`, `Saved/skicka14.log` och `Saved/t14/`.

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
