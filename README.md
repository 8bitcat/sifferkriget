# Add & Conquer (Sifferkriget)

Ett litet trupp-spel för iPhone och webben, i App Store som **Add & Conquer** (repot och bundle-id heter sifferkriget).
Spela på webben: https://8bitcat.github.io/sifferkriget/

Du styr en blå trupp längs vägen:

- **Portarna** räknar om truppen: `+`, `−`, `×` och `÷`. Välj rätt sida. Talen sätts när raden syns, efter truppens
  storlek: ofta två dåliga (÷2 eller −140?) eller två bra (×2 eller +90?), så man måste räkna. Ibland tre portar i rad, och
  ibland flera rader tätt efter varandra.
- **Truppen skjuter själv.** Skott på en port gör den bättre, och en minusport kan skjutas om till plus.
- **Tunnor** står i vägen för de stora gula portarna. Skjut sönder dem innan ni kommer fram, annars krossas soldater.
- **Röda arméer** möter er på vägen, man mot man. **Horden** fyller hela vägen i flera vågor, utan filer att gömma sig i.
- **Vapenlådor** står på vägen. Truppen måste springa in i en och offra soldater (det röda talet) för vapnet. Skott på lådan sänker
  priset, men högst till en femtedel. Vapnen: kulspruta, hagelgevär,
  raketgevär (sprängverkan) eller laser (går igenom flera). Ett nytt vapen sparas och kan väljas som startvapen i menyn.
- **Varje försök är en ny slumpad bana** (`makeLevel(bana, seed)`), ungefär fyra gånger längre än i 1.0. Svårigheten beror
  bara på banans nummer.
- **100 banor** (och fler efter det): vanliga banor slutar med en stor röd armé före mållinjen. Var tionde bana har en **boss**,
  bana 25, 50 och 75 en **storboss** (Krigsherren, kallar in trupper) och bana 100 **megabossen** (Megaroboten, skjuter raketer).
  Alla nådda banor finns under 🗺️ i menyn.
- **Sex platser** i tur och ordning: Staden, Öknen, Djungeln, Snöfjället, Havsbron och Vulkanen (`js/themes.js`).

Mynten köper uppgraderingar i menyn: fler soldater vid start, mer skada och snabbare eld.

## Köra

```
node tools/serve.mjs        # http://localhost:8957
```

Inga byggsteg: three.js ligger i `vendor/`, modellerna i `models/` (byggda i Blender med `art/build_models.py`
via `python tools/run_blender.py art/build_models.py`).

## Matten avgör (0.7.0)

Spelet håller reda på en tänkt trupp som tagit den bästa porten i varje rad (`ideal` i game.js). Arméerna, horden,
slutstriden och vapenlådans pris får sin storlek 130 m innan de syns, mot den tänkta truppen (`size`, `K.FOE`). Den
som räknat fel möter alltså samma armé med färre soldater och får ingen hjälp tillbaka. Att skjuta på en port gör den
högst halva talet + 2 bättre, och en trupp över dubbla målet får bara ÷ mot −.

## Prov

```
node tools/bot-test.mjs     # en bot spelar banorna, utan grafik
node tools/shot.mjs "" 3 triple   # skärmbilder i shots/ (LAND=1 för liggande)
node tools/places.mjs             # alla sex platserna och vapnen
node tools/career.mjs             # en bot spelar hela karriären 1–100 med uppgraderingar (balansen); MISS=0.1 räknar fel på var tionde rad
node tools/matte.mjs 3,6,15 16    # avgör matten? vinstandel för en bot som räknar rätt mot botar som räknar fel
node tools/bosses.mjs             # skärmbilder av bossarna och bankartan
node tools/varv.mjs 6             # spelar bana 6 i Chromium, bilder av horden, minusraderna och lådan
```

## iPhone

`app/` är en Capacitor-app. Codemagic bygger den och skickar den till TestFlight (`codemagic.yaml`).
Ikonen och startbilden görs ur spelet med `node app/tools/ikon.mjs`.

App Store: texterna i `app/appstore-en.md` och `app/store/sprak/sv.md`, skärmbilderna med `node tools/skarmbilder.mjs`,
granskningsfilmen med `node tools/film.mjs`, och allt in i App Store Connect med `node app/tools/asc-app.mjs koll|info|version|bilder|granskning|film|pris|bygge|skicka`.
Texterna i spelet: `js/i18n.js` (engelska, svenska på svenska telefoner).
