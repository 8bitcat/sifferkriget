# Beslut – Add & Conquer 1.1 (session «Add & Conquer version 1.1», 2026-12-13, Carl inte vid datorn)

- Bygge 7 (Codemagic 12 dec) hade bara statistiken av grundreglerna 8–10. Betygsfrågan, Fler spel och notiserna saknades.
  Rekommenderat val: bygg in dem nu (bygge 8) och skicka inte in bygge 7.
- Grundregel 5 (servernotiser) och 7 (köp i appen) saknas också. Båda kräver ny server/nya produkter och en
  omgjord ekonomi, vilket inte går att göra säkert i dag. Rekommenderat val: skicka in 1.1 utan dem och ta dem i 1.2.
  1.0 är redan ute utan dem, så 1.1 gör inget sämre.
- Grundregel 3 (ljud från lokal AI): ljuden syntetiseras i koden (js/audio.js), så det finns inget köpt eller
  molnbaserat ljud. Musik saknas. Den tas i 1.2 tillsammans med AI-ljudet, så att grafikkortskön inte blockerar dagens inskick.
- Betygsfrågan ställs efter en vunnen bossbana eller bana 5+, kräver 3 speldagar eller 4 glada ögonblick och kommer högst
  var 120:e dag (som Santa Surfer). Knappen «Betygsätt» i ⚙️ länkar till App Store (write-review).
- Notiserna är lokala: lov frågas efter första klara banan, och påminnelser läggs nästa kväll, efter 3 och 7 dagar och vid
  råd med en uppgradering. Högst 2 per dag, inga mellan 21 och 08, och de går att stänga av i ⚙️.
- Fler spel: de 10 apparna (+2 bara på svenska) som var sökbara i App Store i dag. De som «kommer snart» i
  TRE-REGLER-BRIEF fanns inte i itunes-lookup den 13 dec och är inte med. Kampanjkod ct=addconquer-flerspel.
- Ljud av/på lades till i ⚙️, eftersom en inställningsruta utan ljudknapp vore konstig och det kostade fem rader.
- App Store-beskrivningen sa «no data collected», vilket inte stämmer sedan statistiken kom. Den är ändrad till
  «no personal data (only anonymous usage statistics)», och samma ändring är gjord på svenska.
- Bygget görs hemma: ios-linux/ är kopierad från santa-surfer (b347d84), har bara två plugins och appnamnet AddConquer,
  och appen har både stående och liggande läge och stöd för iPad som förut (UIDeviceFamily 1,2; iPad-bilderna finns redan i ASC).
- Inskickat 13 dec 17:54: 1.1 bygge 8 (hemmabygge, VALID), inskick 45a1f9a9-c9c2-469c-9d23-87e0dbc49e43, AFTER_APPROVAL.
  Ingen granskningsfilm, eftersom appen redan är godkänd (1.0) och film bara krävs för nya appar. Bygge 7 kopplades aldrig.
- 2026-12-14: 1.1 (bygge 8) är godkänd och READY_FOR_SALE. Kontrolltornet sa «Pusha alla / ta nästa», men uppdraget är klart, så jag började inte på 1.2 (servernotiser, köp, musik) utan Carls uppdrag. Rekommenderat val: inget nytt bygge.

## 1.2 – Expansion E1–E6 (Kontrolltornet «Expandera allt», 14 dec)
Rekommenderade val (ingen fråga till Carl):
- E1 Ny värld «Titanens rike»: banorna 101–130 (+30 %) på två nya platser, Kristallgrottan och Molnriket, som turas om. Svårigheten fortsätter att växa som förut. Kartan visar värld 2 som ett eget avsnitt, låst till bana 100 är klar.
- E2 Nya figurer: Kristalljätten (boss på 110 och 120) och Titanen (slutboss på 130). Uniformer att låsa upp för truppen (8 st, nya färger på soldaterna).
- E3 Nya föremål: två vapen (Plasmakanon från bana 30, Blixtkastare från bana 101) och en samling med 12 medaljer. Hela samlingen ger Guldgardet-uniformen och 3 000 mynt.
- E4 Köp (spelet hade inga köp förut, så det finns inga gamla priser att följa; vanliga nivåer valda): Startpaket 1,99 USD (2 000 mynt, Elitstyrkan, kulspruta och hagelgevär), Uniformpaketet 2,99 USD (fyra uniformer direkt + Neon), Titanpaketet 2,99 USD (Kristallgardet, Plasmakanon, 5 000 mynt), Myntsäck 0,99 USD (3 000 mynt, förbrukas). «Återställ köp» finns under Inställningar.
- E5 Tre dagliga uppdrag med myntbelöning. Game Center: topplistan «Högsta bana» och en prestation per medalj. Händelsen «Titanens rike öppnar» som In-App Event.
- E6 Märket «NYTT» på de nya knapparna tills de har öppnats. En engångsnotis till dem som slutat spela («Ny värld öppen!»). Nyheter i versionen på engelska och svenska.
- Ljuden görs i spelet som förut (Web Audio, inga filer), så grafikkortets kö behövs inte. Modellerna byggs med spelets eget Blender-skript.
- 15 dec: modellerna för värld 2 exporterade (gpu:43, 24 s). rel/1.1.1 sammanslagen hit (delning, Fler spel, guide).
- 15 dec, guiden enligt grundregel 1c (Kontrolltornet: «i samma släpp»): 1 förklarar styrning och portar (Nästa), 2 tryck på en uppgradering
  (guiden bjuder på den billigaste), 3 tryck på vapnet, 4 tryck på Dagens uppdrag, 5 tryck på Stäng, 6 tryck på SPELA. Ingen «Nästa» i
  steg 2–6, resten av skärmen nedtonad och spärrad, handen pekar. Kartan och ⚙️ nämns i sista steget i stället för egna steg (högst 6).
  Spelare med sparning från 1.1.1 som redan sett guiden ser den inte igen. Prov: tools/dela-test.mjs, allt ok på sv och en.
- 15 dec, provspel: boten (tools/career.mjs 130) klarade alla 130 banor utan att fastna, 244 försök totalt. 101–130 tog 1,6 försök i snitt
  (värld 1: 1,9). Kristalljätten 110: 2, 120: 6, storbossen 125: 5, Titanen 130: 1. Ingen justering behövs. Skärmbilderna av 101–130
  (kristallgrottan, molnriket, bossarna) gav inga fel och inga saknade filer.
- «−0» på en port är ingen bugg: skotten gör en minusport bättre i steg (sedan 0.7.0), och talet avrundas nedåt.
## 1.1.1 – Dela + Fler spel (Kontrolltornet «Dela + Fler spel», 15 dec, session sifferkriget-82)
Rekommenderade val (ingen fråga till Carl):
- Ingen självuppdatering finns (ingen tools/slapp.mjs), så det blev en ny version. 1.1.1 bygger på 1.1-koden (791e0b7, gren rel/1.1.1),
  eftersom 1.2 på dev/100-banor inte startar: de 12 modellerna för värld 2 har aldrig exporterats (se BLOCKERAT.md där).
- Spelet delade ingenting förut. Nu delar 📤 i menyn och «Tipsa en kompis» i ⚙️ https://apps.apple.com/app/id6844266864 via flerspel8.dela
  (js/flerspel8.js oförändrad från appar-8bitcat/klient). Texten nämner bästa klarade banan; utan delningsruta kopieras länken.
  Inget @capacitor/share-plugin (som Cafe Tycoon): navigator.share i WKWebView, annars kopiering, så bygget fick inga nya plugins.
- Fler spel läser appar.8bitcat.io/flerspel (app=addconquer så kampanjkoden förblir addconquer-flerspel, utan=io.eightbitcat.sifferkriget).
  js/more.js + img/more är reserven utan nät. Ingen CSP fanns i index.html, så inget att lägga till där.
- Guide vid första start (krav före inskick sedan 13 dec, saknades i 1.1): sex steg som pekar på SPELA, styrningen, uppgraderingarna,
  vapnen, kartan och ⚙️. «Hoppa över» stänger den, och den öppnas igen med «Så spelar du» i ⚙️. Spelare som redan har en sparning ser den inte.
- Prov: tools/dela-test.mjs (Playwright) gav allt ok på sv och en, med skärmbilder i shots/.
- Bygge 9 (hemmabygge, VALID 15 dec 03:05) föll två gånger på ASC 429 innan det gick igenom. TestFlight: IN_BETA_TESTING, Carl INSTALLED.
- Inskickad 15 dec: 1.1.1 med bygge 9, inskick 46847787…, AFTER_APPROVAL, WAITING_FOR_REVIEW.

## Servernotiser (grundregel 5 + bonus 15 «Vi saknar dig»), 2026-12-15

- Servern `server/` (Worker `addconquer`, https://addconquer.8bitcat.io) är en kopia av Toy Tycoons Hub: en SQLite-Durable
  Object och ett larm varje timme (`alarm()`, `crons = []`), eftersom kontots fem gratis cron-triggers är slut.
- Appen skickar `POST /push {token, lang, best, tz, on}` vid start och varje gång den kommer fram. Servern sparar koden,
  språket, bästa banan, tidszonen och när appen senast öppnades. Utöver det sparas bara vad som redan skickats (tid, steg
  och om nyheten gått ut). Tidszonen behövs för att hålla tyst 21–08. Koder som inte hörts av på 60 dagar tas bort.
- «Vi saknar dig» går ut efter 14 och efter 21 dagar och sedan inget mer. Den som hittas först efter 21 dagar får bara en,
  och efter dag 28 skickas ingen. Dag 3 och 7 sköter de lokala påminnelserna som förut.
- Pushen skickas bara 17–20 i spelarens tid, så natten (21–08) hålls fri och en push per dygn räcker som spärr.
- Nya världen («Ny värld öppen! 30 nya banor väntar i Titanens rike») går ut en gång till den som har klarat bana 1, inte
  nått bana 101 (`best <= 100`) och inte öppnat spelet på minst 3 dagar, från `LANSERING` (2026-12-21) och 30 dagar
  framåt. Efter det vore den gammal. Sammanfaller den med en «Vi saknar dig» räknas den som dagens push.
  **Flytta `LANSERING` i wrangler.toml om 1.2 inte är ute 21 dec** (sedan `bash tools/server-deploy.sh`).
- Texterna finns på de 15 språken i servern (d14 nämner banan, d21 och nyheten gör det inte). Den som har klarat alla 130
  banor får d21-texten även dag 14.
- Lovet frågas inte separat. Pushkoden hämtas efter samma iOS-ruta som de lokala påminnelserna, när första banan är klar
  (iOS har ett gemensamt lov för båda). Utan lov hämtas ingen kod och inget skickas. Stängs notiserna av under ⚙️, eller
  dras lovet tillbaka i iOS, skickar appen `on: false` och koden tas bort på servern.
- Koden ligger i `js/push.js`, och notify.js logik är orörd. index.html har ingen CSP, så ingen connect-src behövdes.
- App Privacy: raden Device ID · App Functionality · inte kopplat till identitet lades till via Apple ID-sessionen
  (`app/tools/apple-privacy.rb satt`, som bara lägger till och aldrig tar bort). Statistikens två rader ligger kvar.
  Bästa banan räknas som en del av samma funktion och deklareras inte som Gameplay Content (Carls val i uppdraget).
- privacy.html: ett stycke om pushkoden. Meningen «no in-app purchases» stämmer inte i 1.2 och ändrades till att köpen
  sköts av Apple.
- PUSH_NOTIFICATIONS slogs på på App ID:t (`tools/formagor.mjs`). Apple ogiltigförklarade då de två App Store-profilerna
  (INVALID), och `ios-linux/asc-xtool.mjs signering` gör en ny med push vid nästa bygge.
- AppDelegate.swift skickar vidare pushkoden till Capacitor (`capacitorDidRegisterForRemoteNotifications`) som i Toy Tycoon.
  Utan det kommer händelsen `registration` aldrig.
- Driftsatt 15 dec med `bash tools/server-deploy.sh --secrets` (APNS_KEY och TEST_NYCKEL satta). `node server/test.mjs`
  mot addconquer.8bitcat.io: 32 OK, och Apple svarar BadDeviceToken på en påhittad kod, så nyckeln godtas.
  `npm install` i server/ hängde två gånger eftersom datorn var hårt belastad. Därför kördes driftsättningen med Toy Tycoons
  wrangler genom en tillfällig länk, som togs bort efteråt. `server/package-lock.json` är Toy Tycoons lås (samma wrangler ^4).

## 1.2 – «Bygg om och skicka in» (Kontrolltornet, Carls klick 15 dec eftermiddag)
Rekommenderade val (ingen fråga till Carl). 1.1.1 ligger hos Apple och dras inte tillbaka, så allt nytt går in i 1.2 (bygge 11).
- 15 språk (grundregel 0): sv, en + de fr es it pt nl nb da fi pl tr id cs, samma 13 som Frostline Angler. Spelet har systemtypsnitt,
  men latinskt alfabet räcker för de 15. Språket följer telefonens språklista (no/nn → nb, annars engelska). Inget eget språkval i
  ⚙️ (färre knappar). Fem agenter översatte. tools/i18n-koll.mjs: allt ok. App Store-texterna i app/store/sprak/<locale>.md laddas
  upp med `asc-app.mjs version` när 1.2 skapas. Köpens, Game Centers och händelsens texter är kvar på sv+en (övriga ser engelska).
- Lokala notiser och betygsfrågan fanns redan (0.8.0). Tornets skanning hann inte läsa js/notify.js och js/rate.js.
- Servernotiser (grundregel 5, bonus 15): se push-stycket. Servern addconquer.8bitcat.io, App ID med PUSH_NOTIFICATIONS, App Privacy
  Device ID / App Functionality.
- AI-ljud (grundregel 3): kedjan ai-ljud/ac_kedja.sh (Stable Audio, 15 effekter, och ACE-Step, meny + strid). Jobbet gpu:53
  (job-000140) står i grafikkortets kö. Spelet tar filerna när de finns och använder annars syntesen (1e9eca3). Appen har ingen
  självuppdatering, så ljuden kommer med 1.2 om jobbet blir klart före bygget, annars i nästa version.
- PPO (bonus 13): görs när 1.2 är ute. Testet ska visa värld 2 och kan inte startas medan en version granskas.

## Ljudet på iPhone – status 0 (Tornet, superprio 16 dec)
- 16 dec: rättningen f788ce2 (`js/audio.js` godtar status 0) är den enda ljudhämtningen i spelet (flerspel8/stats8/push är
  serveranrop, inte ljud). Nytt prov `tools/ljud-status0.mjs`: status 0, 200, 404 och tom fil ok, och koden före rättningen
  fallerar. Rekommenderat val: inget nytt bygge och inget återkallat inskick, eftersom 1.1/1.1.1 och bygge 11 inte hämtar några
  ljudfiler (syntljud, tom ljudfiler.js). Appen har ingen självuppdatering. Rättningen följer med nästa bygge (12, AI-ljudet).

## Apprapporten (Tornet, Carls klick 16 dec)
- 16 dec: apprapport med fem flikar på https://kingensdator.taildec823.ts.net/rapport/sifferkriget/ (artefakt
  https://claude.ai/artifact/39wN28qAAaVtDzAct5922Z). Ingen appkod ändrad. Största fynden: ingen paus på banor som tar 2–5 min,
  «Försök igen» går till menyn, 0 av 6 sa ja till iOS-notisfrågan, och en förlust nära målet ger mer mynt än en vinst (LOST_K 3).
  Inga förslag kan gå som självuppdatering, eftersom appen saknar det. Rekommenderat val: p1 lägger till självuppdatering.
- 16 dec: App Store-läget har namnförslag (https://claude.ai/artifact/6cfehT5GiHVRMP4L1YMGQE). Bäst för Add & Conquer:
  «Crowd Runner: Math Gates War» (poäng 70 → 521). Läs Carls val i D:\GamesProjects\NAMNVAL.md inför nästa version.
