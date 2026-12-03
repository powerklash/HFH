# Changelog

## v0.39.0
### Modifiche
- **Colori più tenui e linee più sottili**: i colori predefiniti hanno circa metà saturazione e tutte le linee del disegno sono più sottili (circa -30%). I colori scelti in `colori:` non cambiano.
- **Triangolini al posto dei pallini**: nei flussi scorrono piccoli triangoli che puntano nel verso del flusso. Con "riduci animazioni" attivo (e senza `animazioni_sempre: true`) restano fermi ma indicano comunque la direzione.
- **Temperature di mandata e ritorno sui tubi**: stanno sopra i tubi appena fuori dalla pompa di calore, senza etichetta, invece che sotto la pompa.
- **Scritta della modalità**: con il riscaldamento attivo mostra sempre "Riscaldamento" (anche in pausa, in grigio, o mentre la pompa scalda il bollitore); lo stesso per "Raffrescamento". Quando la pompa scalda solo l'acqua sanitaria mostra "Bollitore" (prima "Acqua calda"); quando non fa nulla, "Ferma".

*English* — Changed: softer colours and thinner lines (default colours at about half saturation, all lines about 30% thinner; colours set in `colori:` are unchanged). Small triangles instead of dots move along the flows, pointing in the flow direction; with "reduce motion" on (and without `animazioni_sempre: true`) they stay still but still show the direction. The heat pump flow and return temperatures sit above the pipes just outside the heat pump, without labels, instead of below it. Mode label: while heating is on it always shows "Heating" (also when paused, in grey, or while the pump heats the hot water tank), the same for "Cooling"; when the pump only heats domestic hot water it shows "Water heater" (was "Hot water"); when idle, "Stopped".

## v0.38.0
### Novità
- **Testina aperta nelle stanze** (`aperto:` in ogni voce di `stanze:`): un'entità (`binary_sensor`, `switch`, `input_boolean`, `valve` o `climate`) che dice se la testina del riscaldamento della stanza è aperta. Se è accesa (`on`, `open`, `opening`, `heat`, `heating`) l'acqua scorre e il pallino della stanza **lampeggia**; altrimenti resta fisso. Disponibile anche nell'editor visuale, in ogni "Stanza N" (campo "Aperto (pallino lampeggiante)").
### Modifiche
- Con "riduci animazioni" attivo (e senza `animazioni_sempre: true`) il pallino non lampeggia ma ha un anello chiaro fisso.

*English* — New: open actuator per room (`aperto:` in each `stanze:` entry): an entity (`binary_sensor`, `switch`, `input_boolean`, `valve` or `climate`) telling whether the room's heating actuator is open; when on (`on`, `open`, `opening`, `heat`, `heating`) water is flowing and the room's dot **blinks**, otherwise it stays steady; also in the visual editor ("Open (blinking dot)" in each "Room N"). Changed: with "reduce motion" on (and without `animazioni_sempre: true`) the dot does not blink but has a steady light ring.

## v0.37.0
### Novità
- **Temperature delle stanze nel pavimento** (`stanze:`, fino a 10): il pavimento diventa una colonna a sinistra con l'elenco delle stanze, ognuna da un sensore di temperatura (`entity`, `nome`). Ogni riga ha un pallino colorato dalla temperatura, il nome e il valore; toccandola si apre l'entità. Colori con `temperature: stanze: { colora: true, min, max }` (scala predefinita 16–26 °C) e `colori: stanze`. Nell'editor visuale: gruppi "Stanza N" / "Aggiungi stanza" e "Stanze (colori delle temperature)".
### Modifiche
- **Impianto ridisegnato**: pompa di calore e bollitore sono più compatti; le temperature di mandata e ritorno della pompa stanno sotto di essa; il locale caldaia è sotto l'accumulo.
- Le temperature di mandata e ritorno del pavimento stanno sotto il titolo della colonna. Senza stanze il pavimento resta un riquadro basso con la serpentina; senza pavimento il gruppo centrale si sposta a sinistra.
- L'altezza della sezione impianto si adatta a ciò che è mostrato (fino a circa 5 px in più con 10 stanze e le temperature del pavimento). I nomi delle stanze lunghi più di 11 caratteri vengono accorciati con "…".

*English* — New: room temperatures in the underfloor heating (`stanze:`, up to 10): the underfloor heating becomes a left column listing the rooms, each from a temperature sensor (`entity`, `nome`), with a coloured dot, name and value; tap a row to open the entity; colours with `temperature: stanze: { colora: true, min, max }` (default scale 16–26 °C) and `colori: stanze`; in the visual editor: "Stanza N" / "Aggiungi stanza" and "Stanze" colour groups. Changed: heating section redrawn: heat pump and hot water tank are more compact, the heat pump flow/return temperatures are below it, the boiler room sits below the buffer tank; underfloor flow/return temperatures are under the column title; without rooms the underfloor heating stays a short box with the coil, without it the central group moves left; the section height adapts to what is shown (up to about 5 px more with 10 rooms and floor temperatures); room names longer than 11 characters are shortened with "…".

## v0.36.0
### Novità
- **Lingua** (`lingua: it` o `en`): nomi predefiniti e testi della card (stati, modalità, conferme) in italiano o in inglese. Senza l'opzione la card segue la lingua di Home Assistant: italiano se è italiano, inglese negli altri casi. **Attenzione:** con Home Assistant in inglese i testi diventano inglesi; per mantenere l'italiano aggiungere `lingua: it`.
- **Editor visuale in inglese**: etichette, titoli dei gruppi, testi di aiuto e voci dei menu seguono la lingua di Home Assistant (italiano o inglese).
- **Conferma delle prese in un riquadro "Sì / No" dentro la card** (con `conferma_prese: true`): sostituisce la finestra del browser, che non è affidabile nelle app per telefono.
- **Tastiera**: gli elementi che si toccano si raggiungono con Tab e si attivano con Invio o Spazio.
- **Dashboard a sezioni**: la card occupa tutta la larghezza (`getGridOptions`).
### Modifiche
- Fuori dallo schermo le animazioni si fermano (meno lavoro e meno batteria).
- Con `casa_temperatura` impostata il nome della casa non compare più: si sovrapponeva alla temperatura.
- La pompa sentina, senza sensore di potenza, non dipende più dall'orologio del dispositivo.
- Un colore non valido in `colori:` (per esempio con `url(...)`) viene ignorato; un sensore di potenza con un'unità diversa da W, kW o MW produce un avviso in console (il valore resta letto come kW).
- Le icone che non si caricano al primo tentativo vengono richieste di nuovo; i litri di oggi si ricalcolano quando cambia la configurazione; il titolo della card non passa più dal testo HTML.
- Strumenti di sviluppo: ESLint e 58 verifiche nel browser (`npm test`), controllo che il CHANGELOG coincida con la versione, azioni GitHub fissate per commit e Dependabot.

*English* — New: `lingua: it|en` (card texts and default names in Italian or English; by default it follows the Home Assistant language, so with an English Home Assistant the texts become English: add `lingua: it` to keep Italian); the visual editor (labels, group titles, help texts, dropdown entries) follows the Home Assistant language; socket confirmation is now a "Yes / No" box inside the card (the browser dialog is unreliable in phone apps); keyboard access (Tab, Enter, Space); full width in sections dashboards. Changed: animations pause when the card is off screen; with `casa_temperatura` set the house name is hidden (they overlapped); the sump pump no longer depends on the device clock; invalid colours are ignored and non-power units log a warning; failed icons are retried; "today" litres reset with the configuration; the title no longer goes through HTML. Development: ESLint and 58 browser checks, CHANGELOG/version check, pinned GitHub Actions and Dependabot.

## v0.35.0
### Novità
- **Conferma per le prese** (`conferma_prese: true`, al primo livello): chiede conferma prima di accendere o spegnere. Disponibile anche nell'editor.
### Modifiche
- I pulsanti delle prese comandano solo `switch`, `light` e `input_boolean`; per le altre entità si apre il dettaglio.
- La card si ridisegna solo quando cambia un'entità che usa (e al massimo dopo 60 secondi al primo evento successivo).
- Riordino interno del codice e verifiche automatiche (`npm test`, GitHub Actions).
### Correzioni
- Quando la configurazione veniva riapplicata (per esempio nell'anteprima dell'editor) sparivano le linee dell'energia e alcuni elementi finivano fuori posto.

*English* — New: `conferma_prese: true` asks for confirmation before switching the sockets. Changed: socket buttons only control `switch`, `light` and `input_boolean`; the card redraws only when an entity it uses changes; internal cleanup and automated tests. Fixed: energy lines disappearing and elements misplaced when the configuration was applied again (e.g. editor preview).

## v0.34.0
### Novità
- **Livello dell'acqua di bollitore e puffer** (`acs_livello`, `puffer_livello`, sensori in %): l'acqua nel disegno sale e scende in base alla percentuale. Senza `acs_livello` il bollitore si riempie in base alla temperatura, come prima. Toccando il serbatoio si apre l'entità.
- **Quantità in litri** (`acs_litri`, `puffer_litri`, al primo livello): con la capacità impostata compare la quantità (livello per capacità) dentro il serbatoio; senza capacità non compare. Disponibili anche nell'editor.

*English* — New: water level of the boiler and the break tank (`acs_livello`, `puffer_livello`, in %): the water in the drawing rises and falls; optional capacity in litres (`acs_litri`, `puffer_litri`) shows the quantity in litres, hidden if not set.

## v0.33.0
### Novità
- **Temperatura della casa** (`casa_temperatura`, sensore): temperatura piccola dentro la casa, sopra il consumo. Toccandola si apre l'entità. Colore con `colori: casa`. Disponibile anche nell'editor, nel gruppo Casa.

*English* — New: house temperature (`casa_temperatura`), small, inside the house above the consumption; tap to open the entity; colour with `colori: casa`; also in the visual editor (Casa group).

## v0.32.0
### Novità
- **UPS degli inverter** (`ups_batteria`, sensore in %): piccola icona "UPS" con barra di carica dentro il pannello fotovoltaico, a sinistra. Verde al 100%; sotto il 100% diventa rossa, lampeggia e mostra la percentuale. Toccandola si apre l'entità. Nome con `nomi: ups`, colore da carico con `colori: ups`.
- **Opzione `animazioni_sempre: true`**: flussi, ventole e pompe si muovono anche quando il telefono o il PC ha attivo "riduci animazioni". Senza l'opzione, con quell'impostazione la card resta ferma. Disponibile anche nell'editor, sotto il titolo.
### Modifiche
- Il valore dei kW prodotti è ora a destra dentro il pannello; con il nome del fotovoltaico nascosto è centrato in altezza.
### Correzioni
- Due animazioni avevano lo stesso nome: la scintilla della rete lampeggiava in modo sbagliato.

*English* — New: inverter UPS (`ups_batteria`) inside the PV panel, green at 100%, blinking red with the percentage below; `animazioni_sempre: true` keeps animations running with "reduce motion" turned on. Changed: PV value on the right inside the panel. Fixed: duplicate animation name.

## v0.31.0
- **Cancello** sotto la casa (`cancello_stato`, `cancello_luce`): aperto arancione / chiuso grigio, lampada accesa o spenta.
- **Tettoia e ingresso** sotto il cancello (`tettoia_prese`, `ingresso_prese`): il pulsante accende e spegne direttamente la presa.

*English* — Gate below the house with open/closed state and light; canopy and entrance socket buttons that toggle the switch directly.

## v0.30.0
- **Allarme** (`allarme`): scudo nel tetto della casa con l'icona dello stato; verde inserito, grigio disinserito, arancione in attesa, rosso lampeggiante scattato.

*English* — Alarm shield in the house roof, coloured by state.

## v0.29.0
- **Locale caldaia**: temperatura e umidità (`locale_temperatura`, `locale_umidita`) tra pompa di calore e bollitore.

*English* — Boiler room temperature and humidity.

## v0.28.0
- Allineamenti: bordi sinistro e destro comuni alle tre sezioni, bollitore allineato alla pompa di calore, pillole delle utenze allineate al bollitore; temperatura esterna piccola accanto al tetto della casa.

*English* — Alignment pass across the three sections; small outdoor temperature next to the house roof.

## v0.27.0
- Goccia iniziale prima del contatore; contatore centrato sulla pompa sentina; ricircolo spostato nella sezione impianto.

*English* — Water source drop, meter centred over the sump pump, recirculation moved to the heating section.

## v0.26.0
- Contatore unico con portata, consumo di oggi, totale (`acqua_totale`) e valvola; opzione `acqua_separata`.

*English* — Merged water meter with flow, today, total and valve; `acqua_separata` option.

## v0.25.0
- Ora di alba e tramonto ai lati dei pannelli (opzione `alba_tramonto`).

*English* — Sunrise and sunset times next to the panels.

## v0.24.0
- Pompa sentina (`sentina_potenza`, `sentina_energia`, `sentina_stato`); fotovoltaico compatto quando non produce, con luna di notte o nuvola col meteo (`fv_compatto`, `fv_previsione`, `meteo`).

*English* — Sump pump; compact PV with moon or weather cloud when not producing.
