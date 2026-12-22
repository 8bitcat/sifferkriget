# Överlämning – Add & Conquer (22 dec 2026, avslutad)

## Läget nu
- **App Store:** 1.2 bygge 13 är ute (READY_FOR_SALE) och händelsen «Titanens rike öppnar» är publicerad (till 20 jan 08:00 UTC). Ingen version granskas.
- **Självuppdatering:** 1.2.1 (all grafik omritad) är publicerad från `main` via GitHub Pages, och paketets sha256 är kontrollerad.
- **Inget pågår:** ingen vakt, inget bakgrundsjobb och inget eget jobb i byggkön eller grafikkortskön. Provservern är stoppad.
- **Gren:** `main`, allt committat och pushat. `UPPDRAG.md` är inte min och ligger i `.gitignore`.

## Klart
- Omritningen: 70 modeller, åtta platser, egna ikoner och hela gränssnittet. Tornet har fått KLAR (`framsteg.mjs --id omritning`).
- Carls 41 rapportval, som gick ut i 1.2. Undantag: p8 reklam/belöningsvideo görs inte.

## Vad som väntar och på vad
- Ingenting väntar på Apple, byggkön eller grafikkortet för omritningen.
- AI-ljudet (gpu:53, job-000140) var pausat av tornet 17 dec. Läget är inte kollat sedan dess. Starta inte om jobbet själv.

## Nästa steg (nästa appversion)
1. Nya App Store-bilder i den nya grafiken (en + sv, 7 iPhone + 7 iPad): `node app/tools/asc-app.mjs bilder --om`.
2. Rita om appikonen i samma stil. Den kräver ett nytt bygge hemma.
3. Prova den nya grafiken på en riktig iPhone, helst en äldre. Den är bara provad i Chromium och WebKit på datorn.
4. Från överlämningen 17 dec, inte kollat om det är gjort: PPO-testet av ikonen, och de nya händelserna i stats.8bitcat.io (butik_oppnad, kop_*, erbjudande_*, forlust_*, lage_*, gava_*, lager_*, formaga_*).

Rena JS-, CSS- och modelländringar går ut med `node tools/slapp.mjs <version> "…"` på `main`. Skriptet pushar som 8bitcat utan att byta aktivt gh-konto.

## Öppna frågor
- Turkiska: Dubbla mynt heter «Çift Altın», medan andra paket säger «Jeton».
- Namnen på bossrusning och titanuniformen på de 13 andra språken är maskinöversatta och inte granskade.
- När AI-ljudet finns: lägg filerna i `audio/` + `js/ljudfiler.js` och kör `node tools/ljud-status0.mjs` före släpp.

## Bevis
- Före och efter: https://kingensdator.taildec823.ts.net/rapport/sifferkriget-omritning/
- BESLUT.md: «Omritningen 22 dec 2026» och «1.3 – Carls 41 rapportval» (val, siffror, inskicks-id).
- Prov: `node tools/serve.mjs 8978`, sedan `bash tools/ui-efter.sh` (38 lägen), `node tools/omrit.mjs efter` (27 scener), `node tools/ui-koll.mjs` (405 rutor), `PORT=8978 node tools/dela-test.mjs`, `node tools/webkit-koll.mjs` och `node tools/fps.mjs`.
- Utan server: `node tools/i18n-koll.mjs`, `node tools/ljud-status0.mjs` och `SEED=1 node tools/career.mjs 30`.
- Bilder och loggar: `tools/out/` (bara lokalt).

## Bra att veta
- Bygget: `jobb.mjs ny --ko bygg …` och sedan
  `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/sifferkriget/ios-linux/bygg.sh sk <version>`.
  Efter VALID: `node tools/asc-testflight.mjs --bundle io.eightbitcat.sifferkriget` från `D:\GamesProjects\mobilfabriken\app`.
- IAP-granskningsbilder måste vara 1206×2622 (780×1688 underkändes).
- Game Center-topplistor som upprepas: `recurrenceDuration` i timmar (PT24H), en start i framtiden och `FREQ=DAILY;INTERVAL=7` för en vecka.
- Provservern: använd port 8978. 8957, 8961 och 8977 används av andra spel.
- Lägena låses upp från bana 4–11 (`LAS` i js/modes.js). Eventets fönster och test: `EVENT` i js/modes.js, `window.__eventTest = true`.
