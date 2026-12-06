# Kettinglab: instructies voor Claude Code

Lees eerst `DESIGN.md`. Daar staan de spelregels, de constanten, het levelformaat en de bekende eigenaardigheden van matter.js.

Kort:
- Het hele spel staat in `index.html`, zonder build-stap. matter.js 0.19.0 staat lokaal in `matter.min.js`.
- Kosten heten **credits** (`cr`). Gebruik nooit een euroteken of een andere echte valuta.
- Na elke wijziging aan levels of fysica:
  ```bash
  cd kettinglab && python3 -m http.server 8765 &
  node tools/verify.js
  ```
  Alle levels moeten `OK` zijn. Een nieuw of gewijzigd level krijgt een oplossing in `tools/solutions.json`, en `par` is gelijk aan de kosten van de goedkoopste bekende oplossing.
- Interfaceteksten zijn Nederlands.
- Werk `DESIGN.md` bij als regels, constanten of het levelformaat veranderen.
