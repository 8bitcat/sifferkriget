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
