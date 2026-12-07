# Add & Conquer (Sifferkriget)

Ett litet trupp-spel för iPhone och webben, i App Store som **Add & Conquer** (repot och bundle-id heter sifferkriget).
Spela på webben: https://8bitcat.github.io/sifferkriget/

Du styr en blå trupp längs vägen:

- **Portarna** räknar om truppen: `+`, `−`, `×` och `÷`. Välj rätt sida.
- **Truppen skjuter själv.** Skott på en port gör den bättre, och en minusport kan skjutas om till plus.
- **Tunnor** står i vägen för de stora gula portarna. Skjut sönder dem innan ni kommer fram, annars krossas soldater.
- **Röda arméer** möter er på vägen, man mot man.
- **Vapenlådor** står på vägen. Truppen måste springa in i en och offra soldater (det röda talet) för vapnet: kulspruta, hagelgevär,
  raketgevär (sprängverkan) eller laser (går igenom flera). Ett nytt vapen sparas och kan väljas som startvapen i menyn.
- **Bossen** väntar i slutet av varje bana.
- **Sex platser** i tur och ordning: Staden, Öknen, Djungeln, Snöfjället, Havsbron och Vulkanen (`js/themes.js`).

Mynten köper uppgraderingar i menyn: fler soldater vid start, mer skada och snabbare eld.

## Köra

```
node tools/serve.mjs        # http://localhost:8957
```

Inga byggsteg: three.js ligger i `vendor/`, modellerna i `models/` (byggda i Blender med `art/build_models.py`
via `python tools/run_blender.py art/build_models.py`).

## Prov

```
node tools/bot-test.mjs     # en bot spelar banorna, utan grafik
node tools/shot.mjs "" 3 triple   # skärmbilder i shots/ (LAND=1 för liggande)
node tools/places.mjs             # alla sex platserna och vapnen
```

## iPhone

`app/` är en Capacitor-app. Codemagic bygger den och skickar den till TestFlight (`codemagic.yaml`).
Ikonen och startbilden görs ur spelet med `node app/tools/ikon.mjs`.

App Store: texterna i `app/appstore-en.md` och `app/store/sprak/sv.md`, skärmbilderna med `node tools/skarmbilder.mjs`,
granskningsfilmen med `node tools/film.mjs`, och allt in i App Store Connect med `node app/tools/asc-app.mjs koll|info|version|bilder|granskning|film|pris|bygge|skicka`.
Texterna i spelet: `js/i18n.js` (engelska, svenska på svenska telefoner).
