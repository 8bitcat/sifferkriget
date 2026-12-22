# Överlämning – Add & Conquer (uppdaterad 2026-12-17 av sifferkriget-1f, avslutad: väntar på Apple)

Uppdraget kom från Kontrolltornet: Carls 41 val i apprapporten 17 dec. Svara tornet vid varje milstolpe och börja varje svar
med «Nu: … · Nästa: …». Fråga inte Carl. Ta de rekommenderade valen och skriv dem i BESLUT.md.

## Omritningen (22 dec 2026)
- **1.2 bygge 13 är ute** (READY_FOR_SALE) och händelsen «Titanens rike öppnar» är publicerad. Texten under «Läget nu» är från 17 dec.
- **1.2.1** är omritningen av all grafik och går ut som självuppdatering från `main`. Detaljer i BESLUT.md. Före och efter: https://kingensdator.taildec823.ts.net/rapport/sifferkriget-omritning/
- Prov: starta `node tools/serve.mjs 8978`, sedan `bash tools/ui-efter.sh`, `node tools/omrit.mjs efter`, `node tools/ui-koll.mjs`, `node tools/fps.mjs`.
- **Läge 22 dec:** 1.2.1 är publicerad från `main` (paketets sha256 kontrollerad) och rapporterad till «Mapp för implementerade rapporter», som tar emot för App Store-läget. Inget pågår.
- **Nästa steg, i nästa appversion** (App Store visar fortfarande den gamla grafiken):
  1. Ta nya App Store-bilder i den nya grafiken (en + sv, 7 iPhone + 7 iPad) och ladda upp med `node app/tools/asc-app.mjs bilder --om`.
  2. Rita om appikonen i samma stil. Den kräver ett nytt bygge hemma (`ios-linux/bygg.sh`).
  3. Kolla den nya grafiken på en riktig iPhone, helst en äldre. Den är bara provad i Chromium och WebKit på datorn.
- **Nya självuppdateringar:** `node tools/slapp.mjs <version> "…"` på `main`. Skriptet pushar som 8bitcat utan att byta aktivt gh-konto.

## Läget nu
- **1.2 bygge 13 är INSKICKAD** 17 dec 02:37: inskick `290e8a20-581e-4163-8ec5-51be4f60a21e`, WAITING_FOR_REVIEW, AFTER_APPROVAL
  (släpps själv efter godkännande). I samma inskick: alla fem köpen (dubbla, myntsack, startpaket, titanpaket, uniformer).
  Game Center är kopplat till 1.2: 4 topplistor (hogsta_bana, dagens, marschen, bossrusning) och 12 prestationer. Appnamnet är oförändrat.
- **1.1.1 drogs tillbaka** (inskick 46847787 canceled), och versionen döptes om till 1.2 (App Store-läget, samma som Last Fire).
  Allt från rel/1.1.1 finns redan i bygge 13.
- **Händelsen «Titanens rike öppnar»** (6847530303) är inskickad för sig: `d109af15-c83e-4b46-8f95-40ccb92f9008`, WAITING_FOR_REVIEW.
  deepLink krävdes, och appen saknar URL-schema, så länken går till https://8bitcat.github.io/sifferkriget/. Tider: publicering
  20 dec 08:00, start 21 dec 08:00, slut 20 jan 08:00 UTC.
- **TestFlight:** bygge 13 (och 12) VALID och IN_BETA_TESTING, och Carl står som INSTALLED.
- **Inget pågår:** ingen vakt, inget bakgrundsjobb, inget i bygg- eller grafikkortskön. Gren `dev/100-banor`, allt committat
  (UPPDRAG.md är inte min och lämnas ospårad).

## Klart (Carls 41 val, detaljer per del i BESLUT.md, avsnittet «1.3 – Carls 41 rapportval»)
- UX u1–u6, spelmoment m1–m16, animationer a1–a9.
- Självuppdatering p1 (@capgo/capacitor-updater, finns från bygge 12).
- Mätning p2.
- App Store-bilder p3: ny första bild «×3», åtta platser, en+sv, uppladdade till 1.2.
- Startpaketserbjudande p4, köp där något saknas p5.
- Vinst > förlust p6: LOST_K 1.2, vinstbonus WIN_F 0.3 med golvet WIN_MIN 0.25. Boten: 56/66 försök på bana 1–30 mot 67/67 förut.
- Dubbla mynt p7: IAP 6848390094, 3,99 USD.
- Utbyggnaderna s1–s9: Dagens strid med delningsbild, daglig gåva, Ändlösa marschen, lägret, Titanens rike i spelet, förmåga,
  vapennivåer, bossrusning och matteläge.
- Alla texter och What's New på 15 språk.
- **Inte gjort:** p8 reklam/belöningsvideo (rapporten: «rekommenderas inte nu», kräver annonstjänst).

## Vad som väntar och på vad
- **Apple granskar 1.2 och händelsen.** Tornet / App Store-läget väcker sessionen när läget ändras, och senast **20 dec 08:47**.

## Nästa steg när du väcks
1. `node app/tools/asc-app.mjs koll` och `node app/tools/asc-event.mjs lage`.
2. **1.2 avvisad:** läs avslaget, rätta på dev/100-banor, bygg nästa bygge via byggkön (se «Bra att veta») och skicka om:
   `asc-app.mjs bygge` → `autoslapp` → `asc-gamecenter.mjs koppla 1.2` → `asc-app.mjs skicka --utan-handelse`.
3. **20 dec och 1.2 inte READY_FOR_SALE:** flytta publish/start/slut för `titan` i `app/tools/asc-event.mjs` (högst 31 dagar) och
   kör `node app/tools/asc-event.mjs skapa titan`.
4. **Händelsen avvisad för länken:**
   - Lägg till URL-schemat `sifferkriget` (CFBundleURLTypes i ios-linux/mall Info.plist) i nästa bygge.
   - Låt spelet öppna eventet vid `sifferkriget://titan` (Capacitor appUrlOpen eller URL-kollen vid start).
   - Sätt `lank: 'sifferkriget://titan'` i asc-event.mjs, `skapa titan` och `skicka titan`.
   - Förlagor: cafe-tycoon (`cafetycoon://julrusning`) och beacon-beat.
5. **1.2 ute:**
   - Säg till tornet (`node D:/GamesProjects/kontrolltorn/app/tools/klart.mjs --app 'Add & Conquer' --typ slappt --text '…'`).
   - JS-ändringar går sedan ut som självuppdatering: merga till main och kör `node tools/slapp.mjs <x.y.z>` (vägrar utanför main).
   - Starta PPO-testet av ikonen (rapportens p3), vilket inte kunde göras medan en version granskades.
   - Kolla i stats.8bitcat.io de nya händelserna: butik_oppnad, kop_*, erbjudande_*, forlust_*, lage_*, gava_*, lager_*, formaga_*.

## Öppna frågor
- Turkiska: Dubbla mynt heter «Çift Altın» i spelet medan andra paket säger «Jeton», så butiksraden i tr.md blandar orden. Liten sak.
- Namnen på bossrusning och titanuniformen på de 13 andra språken är maskinöversatta och inte granskade av någon som har språket som modersmål.
- AI-ljudet (gpu:53, job-000140) är pausat av tornet och inte med i 1.2. Det kan komma som självuppdatering när filerna finns
  (lägg dem i `audio/` + `js/ljudfiler.js` och kör `node tools/ljud-status0.mjs` först). Starta inte om jobbet själv.

## Bevis
- BESLUT.md, avsnittet «1.3 – Carls 41 rapportval» (alla val, siffror och inskicks-id).
- Prov: `node tools/serve.mjs 8977` och `node tools/prov13.mjs` (40 lägen, alla ok). Skärmbilderna i `shots/p13-*.png`.
- Botprov: `SEED=1 node tools/career.mjs 30`.
- Språk: `node tools/i18n-koll.mjs` → allt ok.
- Byggloggar: bygge 12 bygg:143 / job-000201, bygge 13 bygg:146 / job-000204 (jobb.mjs visa <jobb>).

## Bra att veta
- Bygget: `jobb.mjs ny --ko bygg …` och sedan
  `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/sifferkriget/ios-linux/bygg.sh sk <version>`.
  Efter VALID: `node tools/asc-testflight.mjs --bundle io.eightbitcat.sifferkriget` från `D:\GamesProjects\mobilfabriken\app`.
- IAP-granskningsbilder måste vara 1206×2622 (780×1688 underkändes).
- Game Center-topplistor som upprepas: `recurrenceDuration` i timmar (PT24H), en start i framtiden och `FREQ=DAILY;INTERVAL=7` för en vecka.
- En provserver på 8957/8961 krockar med andra spel. Använd 8977.
- Lägena låses upp från bana 4–11 (`LAS` i js/modes.js). Eventets fönster och test: `EVENT` i js/modes.js, `window.__eventTest = true`.
