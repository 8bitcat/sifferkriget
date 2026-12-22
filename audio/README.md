# Ljudet i Add & Conquer

Allt ljud görs med vår lokala AI på Carls dator (grundregel 3). Inga ljud är köpta och inget kommer från molnet.

- **Effekterna** (`sfx/`, 15 filer) görs med Stable Audio Open: skott, tick, plus, plus_stor, minus, narstrid, duns,
  small, raket, krasch, boss, mynt, vapen, vinst och forlust.
- **Musiken** (`music/`) görs med ACE-Step, instrumental: `meny` (lugn, glad marsch) och `strid` (drivande slinga,
  90–120 s).
- Allt kodas som AAC m4a med toppen på -1 dBFS.

`js/ljudfiler.js` listar filerna som finns, och `js/audio.js` hämtar bara dem. För ett ljud som saknas spelas
syntljudet som förut, så spelet fungerar både före och efter att filerna är gjorda. Musiken spelas lågt, följer
ljudknappen och tystnar när appen går i bakgrunden.

## Så körs kedjan

Kedjan ligger i `D:\GamesProjects\ai-ljud\`: `ac_kedja.sh`, `gen_ac_musik.py`, `gen_ac_sfx.py` och `ac_valj.py`.

1. Ställ ett jobb i kön till grafikkortet: `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko gpu ...`.
2. Kör `ac_start.cmd <jobb>`, eller direkt:
   `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor <jobb> --utan-heavy -- bash /d/GamesProjects/ai-ljud/ac_kedja.sh`.
3. Kedjan gör musiken, sedan effekterna, och sist väljer `ac_valj.py auto` versioner och kodar dem hit.
   `ac_valj.py kontroll` mäter de färdiga filerna. Färdiga filer hoppas över, så en omkörning fortsätter där den slutade.
4. Committa `audio/` och `js/ljudfiler.js`.

`bash ac_kedja.sh --torr` visar vad som skulle göras utan att starta någon modell.

Filerna här packas med i appen (`app/build.mjs`). Den här README-filen packas inte med.
