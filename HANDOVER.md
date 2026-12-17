# Överlämning – Add & Conquer 1.2 (uppdaterad 2026-12-17 av sifferkriget-1f, efter Carls 41 rapportval)

Uppdraget kommer från Kontrolltornet. Svara tornet vid varje milstolpe och börja varje svar med «Nu: … · Nästa: …».
Fråga inte Carl. Ta de rekommenderade valen och skriv dem i BESLUT.md.

## Rapportvalen 17 dec (Carls klick, 41 delar) – läget
- **INSKICKAT 17 dec 02:37:** 1.2 bygge 13 + fem köp (inskick 290e8a20-581e-4163-8ec5-51be4f60a21e, AFTER_APPROVAL) och händelsen
  Titanens rike för sig (d109af15). 1.1.1 är tillbakadragen och omdöpt till 1.2. Avsnittet «När 1.1.1 är godkänd» nedan gäller inte längre.
  Nästa: vänta på Apple. Vid avslag: läs det, rätta och skicka om. När 1.2 är ute kan självuppdateringar gå ut, och PPO-testet av ikonen kan startas.
  Är 1.2 inte ute 20 dec: flytta händelsens tider (`asc-event.mjs`) och kör `skapa titan` igen.
  **20 dec:** kör `node app/tools/asc-app.mjs koll`. Är 1.2 inte READY_FOR_SALE: flytta publish/start/slut för titan i `app/tools/asc-event.mjs`
  (högst 31 dagar) och kör `skapa titan` (App Store-läget 17 dec).
  **Får händelsen avslag för att länken inte öppnar appen:** lägg till URL-schemat `sifferkriget` (CFBundleURLTypes i
  ios-linux/mall Info.plist) i nästa bygge, låt spelet öppna eventet vid `sifferkriget://titan` (Capacitor App appUrlOpen eller
  window.location-kollen vid start), sätt `lank: 'sifferkriget://titan'` i asc-event.mjs och skicka in händelsen igen (App Store-läget 17 dec).
- **Klart och committat på dev/100-banor:** UX u1–u6, spelmoment m1–m16, animationer a1–a9, självuppdatering p1, mätning p2,
  App Store-bilder p3 (en+sv, 7 bilder, ny första bild «×3», åtta platser), erbjudande p4, köp där något saknas p5, vinst > förlust p6,
  Dubbla mynt p7 (IAP 6848390094, READY_TO_SUBMIT), utbyggnaderna s1–s9 och alla texter på 15 språk. p8 (reklam) görs inte. Se BESLUT.md.
- **Bygge 12** är VALID och står IN_BETA_TESTING (Carl INSTALLED). Det saknar s1–s9.
- **Bygge 13** (17 dec 01:24) är VALID och IN_BETA_TESTING, och Carl står som INSTALLED. Det har allt. **Det ska skickas in som 1.2.** Vid behov:
  `asc-testflight.mjs --bundle io.eightbitcat.sifferkriget` (från D:\GamesProjects\mobilfabriken\app).
- **Game Center:** tre nya topplistor: dagens (24 h från 18 dec 00 UTC), marschen och bossrusning (7 dygn från 21 dec). De kommer
  med inskicket via `asc-gamecenter.mjs koppla 1.2`.
- **Självuppdatering:** finns från bygge 12. Efter att 1.2 är ute går JS-ändringar ut med `node tools/slapp.mjs <x.y.z>`, och bara från main.
- **Inskicket 1.2:** stegen nedan, med tre tillägg: bygge **13**, `node app/tools/asc-app.mjs bilder --om` efter `version` (de nya
  skärmbilderna), och kontroll att `skicka` tar med alla fem köpen (även dubbla). Byt inte appnamnet (App Store-läget 16 dec).
- **Efter 1.2:** PPO-test av ikonen (p3, rapporten). Det kan inte startas medan en version granskas.

## Läget
- **Ljudet på iPhone (16 dec, LJUDFIX-16-DEC.md):** rättningen för status 0 från Capacitors filserver ligger i `js/audio.js`
  (f788ce2), och provet `node tools/ljud-status0.mjs` visar det (allt ok; med `--gammal` fallerar koden före rättningen som den ska).
  Ingen version som är ute eller hos Apple är drabbad: 1.1 och 1.1.1 (bygge 9) hämtar inga ljudfiler, bara syntljud, och
  bygge 11 (15 dec ~20:11, före rättningen) har en tom `js/ljudfiler.js`, så inget hämtas där heller. Därför blev det inget
  nytt bygge bara för rättningen. **Nästa bygge (12, med AI-ljudet från gpu:53) har rättningen automatiskt.** Bygg aldrig in
  AI-ljudfilerna på en commit före f788ce2. Bygge 11 är IN_BETA_TESTING med Carl INSTALLED (16 dec); den pausade raden
  bygg:117 (job-000163) är stängd. gpu:53 (job-000140) är PAUSAD av stoppvakten 16 dec 07:00. **Starta inte om den själv**
  (App Store-läget 16 dec: de pausade jobben släpps i tur och ordning).
- **Nästa steg:** 1) När tornet har släppt gpu:53 och filerna ligger i `audio/` och `js/ljudfiler.js`: committa
  (`feat(ljud): AI-ljud`), kör `node tools/ljud-status0.mjs`, bygg bygge 12 via byggkön och lyssna i TestFlight (musik +
  effekter). 2) När 1.1.1 är godkänd: inskicket av 1.2 enligt avsnittet nedan, med bygge 12 om det är VALID, annars 11.
- **1.1.1 bygge 9** är inskickad 15 dec (WAITING_FOR_REVIEW, AFTER_APPROVAL), gren `rel/1.1.1` (worktree `D:\GamesProjects\sifferkriget-111`).
- **1.2 bygge 10** (gren `dev/100-banor`, 1dd5658 + e318d7b) är VALID och ligger i TestFlight. Bygget står IN_BETA_TESTING och Carl som INSTALLED.
  - Den innehåller värld 2 (bana 101–130, de 12 modellerna 7d6933c) och rel/1.1.1 inslaget (delning, Fler spel).
  - Guiden följer grundregel 1c (4ba83e4): spelaren trycker på de riktiga knapparna, det finns ingen «Nästa» i steg 2–6 och resten är nedtonat.
  - Prov: `tools/dela-test.mjs` sv+en allt ok. Botprovet `tools/career.mjs 130` klarade alla 130 banor (BESLUT.md).
- **ASC:**
  - De fyra köpen står READY_TO_SUBMIT (USD 1,99/2,99/2,99/0,99, 174 länder, sv+en, granskningsbild `app/store/iap/butik-en.jpg`).
  - Händelsen «Titanens rike öppnar» (6847530303) är DRAFT med bilder och tiderna 21 dec–20 jan.
  - Game Center ✓.
- **«Bygg om och skicka in» (Carls klick 15 dec eftermiddag):** allt går in i 1.2, som får **bygge 11** (bygg:108, job-000152).
  Bygge 10 ska inte skickas in.
  - 15 språk (4b4b0fe): spelet (js/lang/) och App Store-texterna (app/store/sprak/), `node tools/i18n-koll.mjs` allt ok.
  - Servernotiser (7bc9298, 37400ca, 662fc5c, 0cb9d0d): addconquer.8bitcat.io, PUSH_NOTIFICATIONS på App ID:t, App Privacy och privacy.html
    klara. `LANSERING` i server/wrangler.toml är 2026-12-21. Flytta den om 1.2 inte är ute då, och kör `bash tools/server-deploy.sh`.
    En riktig push på telefonen är inte provad än. Prova den i TestFlight med bygge 11.
  - AI-ljud: **gpu:53 (job-000140) körs fristående** via `jobb.mjs kor gpu:53 --utan-heavy -- bash /d/GamesProjects/ai-ljud/ac_kedja.sh`
    (logg `ai-ljud/ut-ac-kedja.log`). Det väntar i grafikkortets kö. När det är klart ligger filerna i `audio/` och `js/ljudfiler.js`.
    Committa dem (`feat(ljud): AI-ljud`) och ta med dem i nästa bygge. Finns de före 1.2:s inskick: bygg om (bygge 12) och skicka in det.
    Dör jobbet för att fönstret stängs: `jobb.mjs ny --ko gpu …` och `ai-ljud/ac_start.cmd <jobb>`. Färdiga filer hoppas över.
  - Lokala notiser och betygsfrågan fanns redan. PPO görs när 1.2 är ute (inga framhävda köp utan PurchaseIntent, se APPLE-FEL.md C).
- **Kvar:** bygge 11 → TestFlight-kollen, sedan inskicket när 1.1.1 är godkänd. Apple tillåter ingen ny version medan 1.1.1 granskas.

## När 1.1.1 är godkänd (eller avvisad)
Ingen vakt kör (tornet 15 dec: att vänta på Apple räknas som klart). **Kontrolltornet väcker nästa session när 1.1.1 ändrar läge.**
Kontrollera först läget med `node app/tools/asc-app.mjs koll`.
1. Har 1.1.1 avvisats: läs avslaget, rätta i `rel/1.1.1` och skicka om. 1.2 väntar.
2. Är 1.1.1 godkänd: gå igenom `D:\GamesProjects\APPLE-FEL.md` (avsnitt C: Kina otillgänglig, inga framhävda köp, varje
   Game Center-språk med bild, iPad 13"-bilder finns för en-US och sv) och grundreglerna (första versionen med köp: «Återställ köp» finns i
   butiken och i ⚙️, och App Privacy ska stämma med köpen). Kör sedan ett anrop i taget:
   - `node app/tools/asc-app.mjs nyversion --version 1.2`
   - `node app/tools/asc-app.mjs version`, som skriver texterna med What's New ur app/appstore-en.md och app/store/sprak/sv.md
   - `node app/tools/asc-app.mjs bygge`, som kopplar senaste VALID-bygget (13 med rapportvalen). Kontrollera numret.
   - `node app/tools/asc-app.mjs autoslapp`, som sätter AFTER_APPROVAL
   - `node app/tools/asc-gamecenter.mjs koppla 1.2`
   - `node app/tools/asc-app.mjs skicka`. Den lägger appversionen, de fyra köpen (inAppPurchaseVersion) och händelsen (appEvent) i samma
     reviewSubmission. Den delen lades till 15 dec och är inte prövad mot Apple än. Vägrar Apple händelsen i samma inskick: skicka
     den direkt efter med `node app/tools/asc-event.mjs skicka titan`.
3. Är 1.2 inte ute 20 dec: flytta händelsens tider i `app/tools/asc-event.mjs` och kör `skapa titan` igen.
4. Säg till tornet med version, bygge och inskicks-id. Kör
   `node D:/GamesProjects/kontrolltorn/app/tools/klart.mjs --app 'Add & Conquer' --typ expandera --text '…'` och svara tornet KLAR.

## Bra att veta
- Prov av delning, Fler spel och guide: `PORT=<port> node tools/dela-test.mjs [--en]`, med `node tools/serve.mjs <port>` igång.
  Använd en egen port, eftersom 8957 och 8961 används av andra spels servrar.
- Bygget: `jobb.mjs ny --ko bygg …` och sedan
  `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/sifferkriget/ios-linux/bygg.sh sk <version>`.
  Med MSYS_NO_PATHCONV måste jobb.mjs anges som `D:/…`, eftersom `/d/…` inte hittas.
- «−0» på en port är ingen bugg. Skotten förbättrar minusportar i steg.
- Spelare som redan har en sparning ser inte guiden automatiskt (`save.guide` sätts tyst). Den öppnas från ⚙️ «Så spelar du».
