# Blockerat – Add & Conquer 1.2 (2026-12-15, session sifferkriget-82)

## Vad som står still
1.2-expansionen (dev/100-banor, dae4445 + 7aeed43 + 874cc0e + 8d9ee2e) startar inte. Laddningen stannar på 78 %:
`fetch models/crystal_a.glb → 404`. `js/gfx.js` laddar 12 modeller som inte finns i `models/`:

| Modell | Vad den är | Funktion i art/build_models.py |
|---|---|---|
| crystal_a, crystal_b | kristaller, Kristallgrottan | `crystal()` |
| stalagmite | droppsten, Kristallgrottan | `stalagmite()` |
| rail_crystal | räcke, Kristallgrottan | `crystal_rail()` |
| cloud | moln, Molnriket | `cloud()` |
| sky_island | svävande ö, Molnriket | `sky_island()` |
| airship | luftskepp, Molnriket | `airship()` |
| rail_gold | räcke, Molnriket | `gold_rail()` |
| crystalboss | Kristalljätten (boss 110, 120) | `crystalboss()` |
| titan | Titanen (slutboss 130) | `titan()` |
| gun_plasma, gun_blixt | Plasmakanon, Blixtkastare | `world2_guns()` |

## Varför
Rättelse av mellanbeskedet till tornet: Blender-skriptet klarar dem. Koden för alla 12 finns redan i
`art/build_models.py` (`world2()`, anropad från `main()`), men skriptet har aldrig körts färdigt.
- `Saved/Blender/build_models.log` skapades 14 dec 15:08 och är tom.
- `art/sifferkriget_models.blend` är från 8 dec, och ingen ny GLB skrevs.
- Troligen väntade körningen på `_lock/heavy.lock` (run_blender.py tar det) när sessionen stängdes.

## Vad jag behöver / föreslår
**Rekommenderat:** kör `python -I tools/run_blender.py art/build_models.py`. Det tar heavy.lock, men körningen tar några
minuter på CPU. Därefter:
1. Titta på modellerna i spelet (bana 101–130 med Playwright, skärmbilder) och rätta i skriptet om något ser fel ut.
2. Kontrollera ASC för 1.2: köpen (`app/tools/asc-iap.mjs`), Game Center (`asc-gamecenter.mjs`) och In-App Event
   (`asc-event.mjs`). Det är inte bekräftat att något av dem är skapat.
3. Merga `rel/1.1.1` till dev/100-banor (guiden + delningen, med i 1.1.1), sätt version 1.2 och bygg via byggkön.

Alternativ, om det inte ska vänta på heavy.lock: ta 1.2 utan värld 2 (dölj banorna 101–130 och de två nya vapnen,
behåll uppdrag, medaljer, uniformer, butik och Game Center). Det är sämre, för E1–E3 är själva expansionen.

## Gjort under tiden
1.1.1 (rel/1.1.1, 764301d) på 1.1-koden: delning med App Store-länk, Fler spel från appar.8bitcat.io och guide vid
första start. Bygge 9 står i byggkön.
