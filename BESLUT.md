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
