# Kettinglab: ontwerpdocument

Dit document beschrijft het spel Kettinglab zo dat een ontwikkelaar of Claude Code het kan begrijpen, aanpassen en uitbreiden zonder eerst de hele code te lezen. Code en documentatie horen bij elkaar: werk dit document bij als je regels, constanten of het levelformaat verandert.

---

## 1. Concept in een paar zinnen

Kettinglab is een kettingreactie-puzzelspel in een laboratorium, voor de browser. Uit een pipet valt een monster (een bolletje stof). De speler plaatst onderdelen op het bord en drukt op Start. Daarna loopt een natuurkundige simulatie. Het level is gehaald als het monster in het doelglas belandt, in de juiste toestand.

Twee regels maken het spel anders dan een gewone kettingreactiepuzzel:

1. **Budget.** Elk onderdeel kost **credits**. Elk level heeft een maximaal budget en een `par`. Hoe goedkoper de oplossing, hoe meer sterren.
2. **Toestand.** Het monster is **ijs**, **vloeistof** of **gas**. Onderweg kan het van toestand veranderen, en elke toestand gedraagt zich anders.

Doelgroep: casual puzzelaars op telefoon, tablet en desktop. Een level duurt 1 tot 5 minuten.

> Valuta: het spel gebruikt **credits** (in de interface afgekort als `cr`). Gebruik nergens een euroteken of een andere echte valuta.

---

## 2. Spelregels

### 2.1 Spelverloop
1. **Bouwfase** (`mode = 'edit'`): de speler plaatst, verplaatst, draait en verwijdert onderdelen. Er draait geen fysica.
2. **Simulatiefase** (`mode = 'run'`): de speler drukt op Start (of de spatiebalk). Het monster valt uit de pipet.
3. **Afloop** (`mode = 'done'`): het level is gewonnen of mislukt. Er verschijnt een kaart met sterren of met de reden van mislukken. De geplaatste onderdelen blijven staan, zodat de speler kan bijsturen.

### 2.2 Winnen
Het level is gewonnen als het middelpunt van het monster **langer dan 12 frames** in het binnengebied van het doelglas is en de toestand klopt (`need` is `'any'` of gelijk aan de huidige toestand).

### 2.3 Mislukken
De simulatie stopt met een melding als:

| Situatie | Melding |
|---|---|
| Monster raakt een zuurbad | Opgelost in het zuurbad |
| Monster valt links, rechts of onder van het bord | Van het bord gevallen |
| Gas stijgt boven het bord uit (`y < -60`) | Gas ontsnapt naar het plafond |
| Monster ligt meer dan 100 frames bijna stil (snelheid < 0,09) | Ligt stil |
| Monster ligt meer dan 70 frames in het doelglas met de verkeerde toestand | Verkeerde toestand |
| Simulatie duurt langer dan 20 seconden (1200 frames) | Tijd op |

### 2.4 Sterren
- 3 sterren: kosten <= `par`
- 2 sterren: kosten <= `par + (budget - par) / 2`
- 1 ster: anders gewonnen

Een onderdeel plaatsen dat het budget overschrijdt, kan niet. De speler krijgt dan de melding "Budget op!".

### 2.5 Voortgang
Een level is speelbaar als het vorige level minstens 1 ster heeft (level 1 is altijd open). De sterren en de geluidsinstelling worden opgeslagen in `localStorage` onder de sleutel `kettinglab-v1`, als `{stars: {levelIndex: aantal}, sound: boolean}`.

---

## 3. Toestanden van het monster

Er zijn drie toestanden, in de volgorde `['ice', 'liquid', 'gas']` (koud naar warm).

| Toestand | Weergave | Dichtheid | Stuit (restitution) | Luchtweerstand | Roosters | Bijzonderheid |
|---|---|---|---|---|---|---|
| `ice` (ijs) | lichtblauw blokje | 0,003 | 0,05 | 0,003 | blijft erop liggen | glijdt snel, stuit nauwelijks |
| `liquid` (vloeistof) | blauwe druppel | 0,002 | 0,25 | 0,008 | valt erdoorheen | standaardtoestand |
| `gas` | wit-paars wolkje | 0,0008 | 0,5 | 0,04 | blijft eronder hangen | stijgt op met kracht `massa * 0.0017` omhoog (netto ongeveer 0,7 keer de zwaartekracht) |

Regels voor overgangen:
- Een **vriezer** schuift de toestand een stap naar koud (gas wordt vloeistof, vloeistof wordt ijs, ijs blijft ijs).
- Een **brander** schuift een stap naar warm (ijs wordt vloeistof, vloeistof wordt gas, gas blijft gas).
- Een zone werkt **bij binnenkomst**, niet zolang het monster erin blijft. Pas nadat het monster de zone ruim heeft verlaten (meer dan 52 px van het midden), kan dezelfde zone opnieuw werken. Een monster dat terugkaatst door dezelfde brander, wordt dus twee keer opgewarmd. Dat is bewust toegestaan en is de "slimme truc" van level 8.

Alle toestanden hebben wrijving 0 en oneindige traagheid (`inertia = Infinity`): het monster glijdt en rolt niet. Dat is een bewuste keuze, zie paragraaf 7.

---

## 4. Onderdelen

Alle maten zijn in wereldeenheden (zie paragraaf 6.1). `rot` is de stapgrootte van het draaien in graden. 0 betekent: kan niet draaien.

| Sleutel | Naam in spel | Kosten (credits) | Breedte x hoogte | rot | Werking |
|---|---|---|---|---|---|
| `plank` | Glasplaat | 10 | 140 x 12 | 15 | Vaste plaat waarover het monster glijdt |
| `bouncer` | Springkussen | 20 | 80 x 14 | 15 | Vaste plaat met stuit 1,08: kaatst het monster terug met iets extra energie |
| `fan` | Ventilator | 30 | 34 x 44 (behuizing) | 45 | Blaast in de kijkrichting. Windgebied: 250 lang, 52 breed. Kracht `massa * 0.0016`, aflopend naar de helft aan het eind. Gas krijgt 1,3 keer zoveel kracht. De behuizing is massief. |
| `freezer` | Vriezer | 25 | 64 x 64 | 0 | Zone zonder botsing: een stap kouder |
| `heater` | Brander | 25 | 64 x 64 | 0 | Zone zonder botsing: een stap warmer |

Bij hoek 0 wijst een ventilator naar rechts. Een positieve hoek draait met de klok mee (de y-as wijst omlaag), dus een plank met een positieve hoek loopt naar rechts omlaag.

---

## 5. Vaste levelelementen

| Element | Gedrag |
|---|---|
| Muur | Massief, grijs metaal |
| Rooster | Botst met ijs en gas, niet met vloeistof |
| Zuurbad | Raakt het monster het, dan mislukt het level |
| Bekerglas (`beaker`) | Doelglas met de opening boven |
| Vangglas (`collector`) | Doelglas aan het plafond met de opening onder, voor gas |
| Vast onderdeel | Elk onderdeel uit paragraaf 4, met een slotje. De speler kan het niet verplaatsen of verwijderen. |
| Pipet | Beginpunt van het monster. Het monster start 26 px onder het pipetpunt. |

Rond het bord zitten onzichtbare wanden: links, rechts en een vloer op `y = 500`. De bovenkant is open.

---

## 6. Technische opzet

### 6.1 Bestanden
```
kettinglab/
  index.html       Het hele spel: HTML, CSS en JavaScript in een bestand
  matter.min.js    Fysica-engine matter.js 0.19.0 (MIT), lokaal zodat het offline werkt
  DESIGN.md        Dit document
  CLAUDE.md        Korte werkinstructies voor Claude Code
  README.md        Uitleg voor spelers
  tools/
    verify.js      Controleert dat elk level met de referentie-oplossing wint, op of onder par
    solutions.json Referentie-oplossing per level (zelfde volgorde als LEVELS)
    trace.js       Toont de baan van het monster voor een opstelling
    grid.js        Zoekt alle winnende posities voor een extra onderdeel in een raster
```

Er is geen build-stap en geen package.json. Open `index.html` via een lokale webserver.

### 6.2 Coordinaten
- De wereld is **800 x 500** eenheden. Het canvas schaalt dat naar de beschikbare breedte (verhouding 8:5).
- De oorsprong is linksboven, de y-as wijst omlaag. Hoeken zijn in graden in de data en in radialen in matter.js.
- Bij plaatsen en slepen worden posities afgerond op een raster van 10 (`GRID`).
- De straal van het monster is 11 (`R`).

### 6.3 Opbouw van de code in `index.html`
Het script staat in een blok `{ ... }`, zodat er geen globale variabelen lekken. De onderdelen staan in deze volgorde:

| Onderdeel | Belangrijkste namen | Doel |
|---|---|---|
| Constanten | `W, H, R, GRID, STATES, PARTS, FAN_LEN, FAN_HALF` | Afmetingen en onderdelen |
| Levels | `LEVELS` | Alle leveldata (paragraaf 6.4) |
| Staat | `li, L, placed, fixedParts, sel, placing, drag, mode, sim` | Huidig level, geplaatste onderdelen, selectie, fase |
| Geometrie | `segRect, goalParts, local, hitPart, inZone` | Lijnstukken naar rechthoeken, doelglazen, aanklikken |
| Simulatie | `startSim, setState, stepSim, end` | Bouwt de matter.js-wereld, verwerkt een frame, bepaalt winst of verlies |
| Effecten | `burst, sfx` | Deeltjes en WebAudio-geluidjes |
| Tekenen | `drawBg, drawSeg, drawAcid, drawGoal, drawSample, drawDropper, drawPart, render` | Alles wordt elk frame op het canvas getekend |
| Lus | `resize, frame` | `requestAnimationFrame`-lus, schaalt het canvas mee |
| Interface | `buildTray, ui, loadLevel, toEdit, play, rotate, removeSel, showMenu` | Knoppen, onderdelenbalk, levelmenu |
| Testhaak | `window.__kl` | Simuleren zonder tekenen, voor de tools |

Belangrijk:
- `ctx` is een `let`. `buildTray` wisselt `ctx` tijdelijk naar het canvas van een knop, zodat `drawPart` ook de pictogrammen tekent. Laat tekenfuncties dus altijd de variabele `ctx` gebruiken.
- `allParts()` geeft vaste onderdelen plus geplaatste onderdelen. `fixedParts` wordt een keer per level gemaakt, omdat zones op objectidentiteit worden bijgehouden (`sim.zones` is een `Set`). Maak hier geen nieuwe objecten per frame, anders werken zones elk frame opnieuw.

### 6.4 Levelformaat
Een level is een object in de array `LEVELS`:

```js
{
  name: 'Smeltpunt',                       // titel
  hint: 'Tekst met <b>nadruk</b>.',        // korte uitleg onder het bord, HTML toegestaan
  drop: {x: 70, y: 40},                    // pipetpunt
  start: 'ice',                            // optioneel, begintoestand, standaard 'liquid'
  goal: {type: 'beaker', x: 588, y: 490, w: 110, h: 90, need: 'liquid'},
      // beaker: x = midden, y = onderkant; collector: x = midden, y = bovenkant
      // need: 'any' | 'ice' | 'liquid' | 'gas'
  walls:  [[x1, y1, x2, y2, dikte]],       // optioneel, lijnstukken, dikte standaard 14
  grates: [[x1, y1, x2, y2]],              // optioneel, roosters, dikte altijd 10
  acid:   [[x, y, breedte, hoogte]],       // optioneel, rechthoek, x/y = linksboven
  fixed:  [{type: 'heater', x: 400, y: 190, a: 0}], // optioneel, vaste onderdelen
  parts: ['freezer', 'heater'],            // onderdelen die de speler mag gebruiken
  budget: 60,                              // maximaal te besteden credits
  par: 50                                  // grens voor 3 sterren
}
```

Een geplaatst onderdeel is `{type, x, y, a}` met `a` in graden.

### 6.5 Simulatie
- Engine: `Engine.create({positionIterations: 10, velocityIterations: 8})`, zwaartekracht `y = 1`.
- Per beeldframe: **2 substappen** van `1000 / 120` ms. Voor elke substap worden de krachten opnieuw gezet (opwaartse kracht van gas en ventilatoren), omdat matter.js krachten na elke update wist.
- Na de substappen controleert `stepSim` de zones, het zuur, de randen, het doelglas, stilstand en de tijd.
- Botsingsgroepen: `CAT_DEF = 1` (alles), `CAT_GRATE = 2` (roosters), `CAT_BALL = 4` (monster). Bij vloeistof sluit het masker van het monster `CAT_GRATE` uit.

### 6.6 Bekende eigenaardigheden van matter.js (niet opnieuw uitzoeken)
1. `Body.setStatic` zet `restitution` op 0, ook als je het als optie meegeeft. Zet de stuit van het springkussen daarom **na** het maken: `bb.restitution = 1.08`.
2. Wrijving groter dan 0 laat het monster op schuine vlakken stoppen of kruipen, door de manier waarop matter.js statische wrijving berekent. Daarom hebben alle toestanden wrijving 0 en verschilt de remming alleen via de luchtweerstand.
3. Rollende cirkels worden in matter.js sterk afgeremd (de cirkel is een veelhoek). Daarom heeft het monster oneindige traagheid.
4. Statische lichamen hebben `frictionStatic: 0`.

### 6.7 Interface en besturing
- Onderdeel kiezen: tik op een knop in de onderdelenbalk. Daarna tik je op het bord om het te plaatsen. Het nieuwe onderdeel is direct geselecteerd.
- Slepen: druk op een geplaatst onderdeel en beweeg.
- Knoppen: draai links (Q), draai rechts (E of R), verwijderen (Delete of Backspace), alles weghalen, Start/Stop (spatiebalk). Escape annuleert het plaatsen.
- In de bouwfase is het windgebied van een ventilator zichtbaar als groene baan.
- De lay-out werkt vanaf 360 px breed. Onder 640 px staat de Start-knop over de volle breedte boven de onderdelenbalk.

### 6.8 Stijl
- Donker laboratorium: achtergrond `#0b1a20`, accent limoen `#b9f04a`, ijs cyaan `#62d8ff`, brander oranje `#ff8a3d`, zuur groen.
- Lettertypen: Fredoka (koppen) en Nunito (tekst) via Google Fonts, met system-ui als terugval.
- Alles wordt met canvas-paden getekend. Er zijn geen afbeeldingsbestanden.
- Teksten in de interface zijn Nederlands.

---

## 7. Bestaande levels

| # | Naam | Leert | Onderdelen | Budget | Par | Referentie-oplossing |
|---|---|---|---|---|---|---|
| 1 | Eerste druppel | Glasplaten plaatsen | plank | 40 | 20 | 2 glasplaten |
| 2 | Boing! | Springkussen | bouncer | 40 | 20 | 1 springkussen |
| 3 | Zuurbad | Ventilator, of goedkoper | fan, bouncer | 50 | 20 | 1 springkussen (ventilator kost 30) |
| 4 | IJskoud | Toestand, vaste brander | freezer, heater, plank | 40 | 25 | Vriezer na de brander |
| 5 | Het rooster | IJs blijft op een rooster | freezer, plank, fan | 40 | 25 | Vriezer onder de pipet |
| 6 | Smeltpunt | Smelten boven het doel | freezer, heater | 60 | 50 | Vriezer, daarna brander boven het glas |
| 7 | Opstijgen | Gas en vangglas | heater, fan, plank | 70 | 55 | Brander en schuine ventilator |
| 8 | Meesterproef | Alles combineren | freezer, heater, fan, plank | 80 | 50 | Vriezer en 1 brander die twee keer werkt (terugkaatsen) |

De precieze opstellingen staan in `tools/solutions.json`.

---

## 8. Werkwijze voor wijzigingen

### 8.1 Een level toevoegen of aanpassen
1. Voeg het object toe aan `LEVELS` in `index.html`.
2. Zoek een oplossing. Gebruik `tools/trace.js` om de baan te zien en `tools/grid.js` om winnende posities te vinden.
3. Zet de goedkoopste gevonden oplossing in `tools/solutions.json` (zelfde index als het level).
4. Zet `par` op de kosten van die oplossing en `budget` ruimer, meestal par plus 10 tot 30.
5. Controleer of de oplossing niet te precies is: met `grid.js` rond de oplossing moeten meerdere posities winnen (vuistregel: minstens 5 op een raster van 10 of 20). Anders wordt het level frustrerend. Maak dan het glas breder of verplaats het.
6. Draai `node tools/verify.js`. Alles moet `OK` zijn.
7. Werk de tabel in paragraaf 7 bij.

### 8.2 Testen
```bash
cd kettinglab
python3 -m http.server 8765 &        # lokale server
node tools/verify.js                 # alle levels oplosbaar op of onder par
node tools/trace.js 5 '[{"type":"freezer","x":70,"y":140}]' 10
      # baan als x,y,toestand (i/l/g) per 10 frames
node tools/grid.js 6 '[{"type":"heater","x":440,"y":330}]' fan 300,640,20 60,300,20 '0|-45|45'
      # alle winnende fan-posities: x van 300 t/m 640 stap 20, y van 60 t/m 300 stap 20, drie hoeken
```
De tools gebruiken Playwright (`require('playwright')`). Een andere URL zet je met de omgevingsvariabele `KL_URL`.

De testhaak in de pagina (alleen voor tools, niet voor spelers):
- `window.__kl.test(levelIndex, onderdelen)` geeft `{kind: 'win'|'fail'|'none', msg, cost}`.
- `window.__kl.trace(levelIndex, onderdelen, elkeN)` geeft `{r, pts: [[x, y, toestand]]}`.
- `window.__kl.load(i)` en `window.__kl.set(onderdelen)` zetten een level en opstelling klaar in het zichtbare spel.
- Met `?headless` in de URL zijn geluid en de afloopkaart uit.

### 8.3 Regels voor wijzigingen
- Houd het spel een enkel HTML-bestand zonder build-stap. Alleen matter.js staat apart.
- Een fysicaconstante wijzigen (zwaartekracht, dichtheid, ventilatorkracht, stuit) kan alle levels breken. Draai daarna altijd `tools/verify.js` en pas levels of oplossingen aan.
- Geen echte valuta in de interface. Kosten heten credits (`cr`).
- Werk dit document bij bij elke wijziging in regels, constanten of het levelformaat.

---

## 9. Ideeen voor later

Gesorteerd op verwachte waarde. Niet gebouwd.

1. **Meer levels** (doel: 20), met moeilijkere combinaties van toestanden.
2. **Nieuwe onderdelen:**
   - Magneet: trekt alleen ijs aan (ijs bevat "ijzerdeeltjes").
   - Lopende band: geeft het monster een vaste snelheid langs het oppervlak.
   - Splitser of trechter: leidt het monster een smalle opening in.
   - Condensor: een vriezer die alleen op gas werkt.
3. **Level-editor:** levels bouwen en delen als JSON of via een code in de URL (`#level=...`).
4. **Schaduwbaan:** in de bouwfase een stippellijn van de eerste seconde van de val.
5. **Meerdere monsters** per level, elk naar een eigen glas.
6. **Dagelijkse puzzel** met een vast budget en een ranglijst op laagste kosten.
