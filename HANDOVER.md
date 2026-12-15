# Överlämning – Add & Conquer 1.2 (uppdaterad 2026-12-15 10:40 av sifferkriget-82)

Uppdraget kommer från Kontrolltornet (appstore-oversikt-4e), enligt rekommenderat val. Svara tornet vid varje milstolpe och börja
varje svar med «Nu: … · Nästa: …». Fråga inte Carl. Ta de rekommenderade valen och skriv dem i BESLUT.md.

## Läget
- **1.1.1 bygge 9** är inskickad 15 dec (WAITING_FOR_REVIEW, AFTER_APPROVAL), gren `rel/1.1.1` (worktree `D:\GamesProjects\sifferkriget-111`).
- **1.2 bygge 10** (gren `dev/100-banor`, 1dd5658 + e318d7b) är VALID och ligger i TestFlight. Bygget står IN_BETA_TESTING och Carl som INSTALLED.
  - Den innehåller värld 2 (bana 101–130, de 12 modellerna 7d6933c) och rel/1.1.1 inslaget (delning, Fler spel).
  - Guiden följer grundregel 1c (4ba83e4): spelaren trycker på de riktiga knapparna, det finns ingen «Nästa» i steg 2–6 och resten är nedtonat.
  - Prov: `tools/dela-test.mjs` sv+en allt ok. Botprovet `tools/career.mjs 130` klarade alla 130 banor (BESLUT.md).
- **ASC:**
  - De fyra köpen står READY_TO_SUBMIT (USD 1,99/2,99/2,99/0,99, 174 länder, sv+en, granskningsbild `app/store/iap/butik-en.jpg`).
  - Händelsen «Titanens rike öppnar» (6847530303) är DRAFT med bilder och tiderna 21 dec–20 jan.
  - Game Center ✓.
- **Kvar:** bara inskicket av 1.2. Apple tillåter ingen ny version medan 1.1.1 väntar på granskning.

## När 1.1.1 är godkänd (eller avvisad)
Ingen vakt kör (tornet 15 dec: att vänta på Apple räknas som klart). **Kontrolltornet väcker nästa session när 1.1.1 ändrar läge.**
Kontrollera först läget med `node app/tools/asc-app.mjs koll`.
1. Har 1.1.1 avvisats: läs avslaget, rätta i `rel/1.1.1` och skicka om. 1.2 väntar.
2. Är 1.1.1 godkänd: gå igenom `D:\GamesProjects\APPLE-FEL.md` och grundreglerna (första versionen med köp: «Återställ köp» finns i
   butiken och i ⚙️, och App Privacy ska stämma med köpen). Kör sedan ett anrop i taget:
   - `node app/tools/asc-app.mjs nyversion --version 1.2`
   - `node app/tools/asc-app.mjs version`, som skriver texterna med What's New ur app/appstore-en.md och app/store/sprak/sv.md
   - `node app/tools/asc-app.mjs bygge`, som kopplar bygge 10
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
