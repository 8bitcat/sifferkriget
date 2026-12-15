# Överlämning – Add & Conquer 1.2 (skriven 2026-12-15 av sifferkriget-82)

Uppdraget kommer från Kontrolltornet (appstore-oversikt-4e), enligt rekommenderat val. Svara tornet vid varje milstolpe och börja
varje svar med «Nu: … · Nästa: …». Fråga inte Carl. Ta de rekommenderade valen och skriv dem i BESLUT.md.

## Läget
- **1.1.1 bygge 9** är inskickad 15 dec (WAITING_FOR_REVIEW, AFTER_APPROVAL), gren `rel/1.1.1` i worktree
  `D:\GamesProjects\sifferkriget-111`. Den innehåller delningen (App Store-länken), Fler spel från appar.8bitcat.io och guiden.
- **1.2** (den här mappen, gren `dev/100-banor`) startar inte. Laddningen fastnar på 78 %, eftersom 12 modeller för värld 2
  saknas i `models/`. Koden för dem finns i `art/build_models.py` (`world2()`), men den har aldrig exporterats. Se BLOCKERAT.md.
- **Blender-jobbet står i grafikkortskön:** `gpu:43` (job-000112), `kor … --utan-heavy -- python -I tools/run_blender.py
  art/build_models.py`, loggen i sessionens scratchpad. Stängs fönstret dör väntandet: lägg in jobbet igen med `jobb.mjs ny --ko gpu`
  (om gpu:43 är borta) och `jobb.mjs kor gpu:<nr> --utan-heavy -- python -I tools/run_blender.py art/build_models.py`.
- **ASC för 1.2:** Game Center ✓ (topplistan och 12 prestationer med bilder). Köp ✗ (inga produkter). In-App Event ✗.

## Ordningen (tornet 15 dec)
1. ✅ 1.1.1: bygge, TestFlight och inskick.
2. **Blender** när gpu:43 får sin tur. Vakt var 5:e minut: står loggen still i 15 minuter, avbryt din egen process, skriv en rad och
   försök igen. Kontrollera efteråt att alla 12 GLB finns: crystal_a, crystal_b, stalagmite, rail_crystal, cloud, sky_island,
   airship, rail_gold, crystalboss, titan, gun_plasma och gun_blixt.
3. **Titta och provspela:** skärmbilder av modellerna och bana 101–130 med Playwright (`tools/shot.mjs`, botten i `tools/bot.mjs`).
   Använd en egen port, eftersom 8957 och 8961 används av andra spels servrar. Rätta i `art/build_models.py` om något ser fel ut.
4. **ASC, ett anrop i taget** (nyckeln har gett 429 i natt):
   - Köpen: `node app/tools/asc-iap.mjs allt`. Priserna är USD 1,99 / 2,99 / 2,99 / 0,99 (BESLUT.md E4). Spelets butik visar Apples
     `priceString`, så det här är butikens pris. Kommentaren om SEK i js/config.js är gammal.
   - Granskningsbilderna läses från `app/store/iap/butik-en.jpg`, och mappen finns inte än. Ta en skärmbild av butiken i 1.2 först.
   - Händelsen: `node app/tools/asc-event.mjs skapa`, sedan `bilder <id> <mapp>` (kort.jpg 1920×1080 och sida.jpg 1080×1920 ur 1.2).
   - Game Center: `asc-gamecenter.mjs koppla 1.2` när versionen finns.
5. **Merga `rel/1.1.1` till `dev/100-banor`.** Guiden, `#setMsg` och CSS-raderna kommer därifrån. Konflikter väntas i index.html
   (menyraden har 🏆 + 📤) och main.js (share finns redan, 874cc0e). Kör `tools/dela-test.mjs` efteråt.
   - Lägg till ett guidesteg för de nya knapparna (uppdrag, samling, butik).
   - Sätt `app/package.json` appVersion till 1.2 och VERSION i js/config.js.
   - What's New finns i app/appstore-en.md och app/store/sprak/sv.md.
6. **Bygg 1.2** via byggkön: `jobb.mjs ny --ko bygg …`, sedan
   `MSYS_NO_PATHCONV=1 node …/jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/sifferkriget/ios-linux/bygg.sh sk 1.2`.
   Utan MSYS_NO_PATHCONV skriver Git Bash om /mnt/d-sökvägen. Blir jobbet FAILED (t.ex. på 429) måste det läggas in på nytt.
   - Gör sedan `asc-testflight.mjs --bundle io.eightbitcat.sifferkriget`. Bygget ska stå IN_BETA_TESTING och Carl INSTALLED eller ACCEPTED.
7. **Skicka in 1.2 när 1.1.1 är godkänd.** Använd `asc-app.mjs nyversion --version 1.2`, `version`, `bygge` och `skicka`. Köpen ska
   med i samma reviewSubmission, som `inAppPurchaseVersion`.
   - Bocka av APPLE-FEL.md och grundreglerna först. Det här blir första versionen med köp.
   - Kolla att App Privacy stämmer med köpen.

## Bra att veta
- Prov av delning, Fler spel och guide: `NPM=D:/GamesProjects/sifferkriget/tools/_npm/ PORT=<port> node tools/dela-test.mjs [--en]`,
  med `node tools/serve.mjs <port>` igång.
- Spelare som redan har en sparning ser inte guiden automatiskt (`save.guide` sätts tyst).
