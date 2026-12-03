# PdC Flow Card

[🇮🇹 Italiano](#italiano) · [🇬🇧 English](#english)

![Esempio della card / Card example](images/esempio.png)

---

## Italiano

Card per la dashboard di Home Assistant che disegna in modo animato l'energia di casa, una pompa di calore (PdC) e l'acqua sanitaria.

- **Energia:** pannelli fotovoltaici con uno o due inverter, batteria di accumulo, rete elettrica e casa.
  - Ogni punto è collegato direttamente agli altri, per esempio batteria → casa.
  - Le linee compaiono solo quando ci passa energia. Piccoli triangoli scorrono nel verso del flusso: più potenza passa, più corrono (pochi watt sono lentissimi).
  - Nomi e valori sono dentro le icone.
  - Il traliccio si anima quando la casa preleva dalla rete.
  - Dalla casa escono le utenze elettriche che scegli tu. Se nessuna è accesa, il disegno usa tutta la larghezza.
  - La temperatura esterna è piccola, a sinistra del tetto della casa, sopra le linee che arrivano alla casa.
  - Rete, pompa di calore, pavimento e inizio dell'acqua sono allineati a sinistra; casa, bollitore, utenze e rubinetto a destra.
  - Ai lati dei pannelli ci sono l'ora dell'alba (a sinistra) e del tramonto (a destra), presi dal sole di Home Assistant.
  - Quando il fotovoltaico non produce, il pannello diventa più piccolo, gli inverter spariscono e al posto del sole compare la luna (di notte) o una nuvola (di giorno, con il brutto tempo).
- **Impianto:**
  - pompa di calore con potenza, modalità e un'icona della funzione attiva (riscaldamento, raffrescamento, acqua sanitaria). La scritta mostra sempre "Riscaldamento" o "Raffrescamento" quando la modalità è attiva (in grigio se la pompa è ferma), "Bollitore" quando la pompa scalda solo l'acqua sanitaria, altrimenti "Ferma";
  - le temperature di mandata e ritorno stanno sopra i tubi appena fuori dalla pompa di calore;
  - valvola a 3 vie, bollitore, accumulo e circolatore, con setpoint;
  - pavimento: una colonna a sinistra con le temperature di mandata e ritorno e, se le imposti, l'elenco delle stanze (fino a 10), ognuna con il suo sensore: pallino colorato (lampeggiante se la testina è aperta), nome e valore. Senza stanze resta il riquadro con la serpentina;
  - temperatura e umidità del locale caldaia, sotto l'accumulo.
- **Acqua sanitaria:**
  - la linea parte da un piccolo cerchio con la goccia, poi contatore (L/min, litri di oggi, totale e valvola aperta/chiusa, tutto dentro il contatore), puffer, autoclave e rubinetto, centrati sulla stessa linea; la pompa del ricircolo è sotto il bollitore;
  - il contatore riempie il puffer; dal puffer al rubinetto l'acqua scorre quando l'autoclave è in funzione;
  - sotto, in una seconda riga, la pompa sentina collegata al puffer, con stato ed energia consumata.

Ogni componente compare solo se la sua entità è impostata; una sezione senza entità sparisce.

Toccando un componente si apre la finestra di Home Assistant della sua entità: da lì si chiude lo stop, si accende il ricircolo o si blocca l'autoclave.

### Installazione con HACS

1. In HACS apri il menu **⋮** in alto a destra e scegli **Repository personalizzati**.
2. Incolla l'indirizzo di questo repository, scegli il tipo **Dashboard** e premi **Aggiungi**.
3. Cerca **PdC Flow Card** e premi **Scarica**.
4. Ricarica la pagina del browser (Ctrl+F5).

HACS aggiunge da solo la risorsa della dashboard.

### Installazione manuale

1. Copia `pdc-flow-card.js` in `/config/www/`.
2. In **Impostazioni → Plance → ⋮ → Risorse** aggiungi `/local/pdc-flow-card.js?v=1`, tipo **Modulo JavaScript**.
3. A ogni aggiornamento del file aumenta il numero dopo `?v=`.

### Configurazione

Aggiungi la card **PdC Flow Card** dall'editor visuale.
- L'editor è diviso in tre parti, come la card: **Energia**, **Pompa di calore e impianto** e **Acqua sanitaria**.
- In ogni parte c'è un gruppo per componente, con le sue entità, il nome e il colore.
- Lo YAML viene scritto nello stesso ordine.

Esempio in YAML:

```yaml
type: custom:pdc-flow-card
entities:
  # Energia
  temperatura_esterna: sensor.temperatura_esterna
  fv_potenza: sensor.fotovoltaico_potenza
  inverter_1_potenza: sensor.inverter_1_potenza
  inverter_2_potenza: sensor.inverter_2_potenza
  ups_batteria: sensor.ups_batteria
  fv_previsione: sensor.power_production_now   # previsione (per esempio Forecast.Solar)
  meteo: weather.casa
  batteria_livello: sensor.batteria_livello
  batteria_potenza: sensor.batteria_potenza
  rete_potenza: sensor.rete_potenza
  rete_stato: binary_sensor.rete_collegata
  casa_potenza: sensor.casa_consumo
  # Pompa di calore e impianto
  casa_temperatura: sensor.temperatura_casa
  acs_livello: sensor.livello_bollitore
  puffer_livello: sensor.livello_puffer
  allarme: alarm_control_panel.allarme
  cancello_stato: binary_sensor.cancello
  cancello_luce: switch.luce_cancello
  tettoia_prese: switch.prese_tettoia
  ingresso_prese: switch.prese_ingresso
  locale_temperatura: sensor.locale_temperatura
  locale_umidita: sensor.locale_umidita
  pdc_potenza: sensor.pdc_potenza
  riscaldamento: binary_sensor.pdc_riscaldamento
  raffrescamento: binary_sensor.pdc_raffrescamento
  acs_potenza: sensor.pdc_potenza_acs
  pdc_mandata: sensor.pdc_mandata
  pdc_ritorno: sensor.pdc_ritorno
  acs_temperatura: sensor.bollitore_temperatura
  acs_setpoint: climate.bollitore_setpoint
  accumulo_temperatura: sensor.accumulo_temperatura
  circolatore: binary_sensor.circolatore_pavimento
  # Acqua sanitaria
  acqua_valvola: switch.valvola_acqua
  acqua_portata: sensor.portata_acqua
  acqua_totale: sensor.contatore_acqua
  autoclave_velocita: sensor.autoclave_giri
  autoclave_pressione: sensor.autoclave_pressione
  autoclave_comando: select.autoclave_blocco
  ricircolo: switch.ricircolo
  sentina_potenza: sensor.pompa_sentina_potenza
  sentina_energia: sensor.pompa_sentina_energia
  sentina_stato: switch.pompa_sentina
```

#### Entità

| Chiave | Cosa serve |
|---|---|
| `fv_potenza` | potenza prodotta dal fotovoltaico (se manca, è la somma degli inverter; i valori negativi contano come 0) |
| `inverter_1_potenza`, `inverter_2_potenza` | potenza dei due inverter, disegnati sotto i pannelli |
| `ups_batteria` | carica (%) della batteria tampone (UPS) degli inverter: piccola icona "UPS" dentro il pannello, a sinistra, con la barra di carica; verde al 100%, rossa lampeggiante con la percentuale sotto il 100% (nome con `nomi: ups`, colore da carico con `colori: ups`) |
| `sole` | sole: ora di alba e tramonto, e scelta tra luna e nuvola quando il fotovoltaico non produce (vuoto = `sun.sun`) |
| `fv_previsione` | potenza prevista adesso (per esempio Forecast.Solar): con 0 W previsti compare la luna |
| `meteo` | entità meteo: con pioggia o neve compaiono gocce o fiocchi sotto la nuvola |
| `batteria_livello`, `batteria_potenza` | carica della batteria (%) e potenza (positiva = in scarica) |
| `rete_potenza` | potenza della rete (positiva = prelievo, negativa = immissione) |
| `rete_stato` | stato della rete (on = collegata); se la rete si stacca compare "staccata" |
| `casa_potenza` | consumo della casa (se manca, viene calcolato) |
| `temperatura_esterna` | temperatura esterna, piccola a sinistra del tetto della casa (senza la casa in alto a sinistra; senza la parte energia nel titolo dell'impianto) |
| `acs_livello`, `puffer_livello` | livello dell'acqua in % (0-100) di bollitore e puffer: l'acqua nel disegno sale e scende (senza `acs_livello` il bollitore si riempie in base alla temperatura) |
| `casa_temperatura` | temperatura della casa: piccola, dentro la casa sopra il consumo (al posto del nome della casa, che con la temperatura non compare) |
| `allarme` | allarme (`alarm_control_panel`): scudo al centro del tetto della casa, con l'icona dell'entità o quella di HA per lo stato; verde inserito, grigio disinserito, arancione in attesa, rosso lampeggiante scattato |
| `cancello_stato`, `cancello_luce` | cancello sotto la casa: aperto (arancione, `on`/`open`) o chiuso (grigio), con la lampada accesa o spenta (nome con `nomi: cancello`, colore fisso con `colori: cancello`) |
| `tettoia_prese`, `ingresso_prese` | prese di corrente della tettoia (a sinistra) e dell'ingresso (a destra), sotto il cancello e allineate al fondo della batteria: **toccando il pulsante si accende o spegne la presa**; giallo acceso, grigio spento (nomi con `nomi: tettoia` e `nomi: ingresso`, colore con `colori: prese`) |
| `locale_temperatura`, `locale_umidita` | temperatura e umidità del locale caldaia, sotto l'accumulo (nome con `nomi: locale`, colori con `temperature: locale`) |
| `pdc_potenza` | potenza della pompa di calore (anche una lista di sensori, che vengono sommati) |
| `riscaldamento`, `raffrescamento` | modalità attiva della pompa di calore |
| `acs_potenza` oppure `acs_attiva` | potenza del ciclo acqua calda, oppure un'entità on/off |
| `pdc_mandata`, `pdc_ritorno` | temperature di mandata e ritorno |
| `acs_temperatura`, `acs_setpoint` | temperatura e setpoint del bollitore |
| `accumulo_temperatura`, `accumulo_ingresso`, `accumulo_setpoint` | temperatura, ingresso e setpoint dell'accumulo |
| `circolatore` | circolatore del pavimento |
| `pavimento_mandata`, `pavimento_ritorno` | temperature del pavimento, sotto il titolo della colonna |
| `acqua_valvola` | valvola dell'acqua (on = aperta); con il contatore, lo stato compare dentro il contatore |
| `acqua_portata` | portata istantanea |
| `acqua_totale` oppure `acqua_oggi` | contatore totale (mostrato dentro il contatore; i litri di oggi vengono calcolati dalle statistiche) oppure litri del giorno |
| `autoclave_velocita`, `autoclave_pressione`, `autoclave_portata`, `autoclave_stato` | dati dell'autoclave |
| `autoclave_comando` | select (Abilita/Disabilita) o switch per bloccare l'autoclave |
| `ricircolo` | pompa di ricircolo |
| `sentina_potenza` | potenza della pompa sentina: è accesa quando assorbe corrente |
| `sentina_energia` | energia consumata dalla pompa sentina (senza la potenza, la pompa risulta accesa quando questo valore è appena salito) |
| `sentina_stato` | alimentazione della pompa sentina (off = "spenta", in rosso) |

I setpoint accettano un climate o un water_heater (attributo `temperature`) oppure un sensore.

#### Utenze elettriche

Dalla casa escono, in colonna, le utenze che aggiungi. Ogni utenza è una "pillola" con icona, nome e valore.

Nell'editor visuale c'è il gruppo **Aggiungi utenza elettrica**. In YAML:

```yaml
utenze:
  - entity: sensor.pompa_di_calore_potenza
    nome: Pompa di calore
    icona: mdi:heat-pump
  - entity: sensor.lavatrice_potenza
    nome: Lavatrice
    icona: mdi:washing-machine
    colore: teal
    nascondi_a_zero: true   # sparisce quando è spenta
  - entity: sensor.forno_temperatura
    nome: Forno
    icona: mdi:stove
    soglia: 65              # accesa sopra 65 (unità del sensore)
```

- Quando un'utenza è accesa:
  - una potenza (W o kW): appena è sopra 0;
  - un altro numero: sopra 0;
  - uno stato: quando non è "off" o "standby".
  - `soglia` cambia il limite.
- Senza `nome` si usa il nome dell'entità; senza `icona` si usa quella dell'entità.
- Si possono incollare anche le voci `individual` di power-flow-card-plus. Vengono riconosciute `name`, `icon`, `color`, `display_zero: false` e `display_zero_tolerance`.

#### Stanze (temperature nel pavimento)

Il riquadro del pavimento diventa una colonna a sinistra con l'elenco delle stanze, fino a 10. Ogni riga ha un pallino colorato dalla temperatura, il nome e il valore; toccandola si apre l'entità.

Nell'editor visuale ci sono i gruppi **Aggiungi stanza (temperatura nel pavimento)** e **Stanze (colori delle temperature)**. In YAML:

```yaml
stanze:
  - entity: sensor.temperatura_soggiorno
    nome: Soggiorno
  - entity: sensor.temperatura_camera
    nome: Camera
    aperto: binary_sensor.testina_camera   # facoltativo: testina aperta = il pallino lampeggia
temperature:
  stanze: { colora: true, min: 16, max: 26 }   # colora anche il valore (il pallino è sempre colorato)
```

- Senza `nome` si usa il nome dell'entità; i nomi più lunghi di 11 caratteri vengono accorciati con "…".
- `aperto` (facoltativo) è l'entità della testina del riscaldamento della stanza: `binary_sensor`, `switch`, `input_boolean`, `valve` o `climate`. Se è accesa (`on`, `open`, `opening`, `heat`, `heating`) l'acqua scorre e **il pallino lampeggia**; se è spenta, assente o non disponibile resta fisso. Con "riduci animazioni" attivo (e senza `animazioni_sempre: true`) non lampeggia ma ha un anello chiaro fisso.
- Il pallino segue la scala di colori da celeste a rosso (predefinita 16–26 °C); il valore si colora solo con `colora: true`. Con `colori: stanze` il colore diventa fisso.
- Senza stanze il pavimento resta il riquadro con la serpentina; senza pavimento (nessun circolatore, mandata, ritorno o stanza) il gruppo centrale si sposta a sinistra.

#### Opzioni

| Opzione | Effetto |
|---|---|
| `title` | titolo della card |
| `lingua` | `it` o `en`: lingua dei testi nella card (nomi predefiniti, stati come "aperta" / "open"). Se manca, segue la lingua di Home Assistant: italiano se è italiano, inglese in tutti gli altri casi |
| `nomi` | nomi dei componenti; `''` toglie la scritta |
| `colori` | colore di icone e disegni: nome del tema (`red`, `blue`…), `#hex` o `[r, g, b]` |
| `temperature` | per ogni temperatura `colora: true` e `min` / `max`: scala da celeste a rosso |
| `soglia_energia` | potenza in kW sopra cui rete e batteria si animano (predefinito 0: qualsiasi valore) |
| `fv_compatto` | `false` lascia il fotovoltaico grande anche quando non produce (predefinito: si rimpicciolisce) |
| `animazioni_sempre` | `true` fa muovere flussi, ventole e pompe anche quando il telefono o il PC ha attivo "riduci animazioni" (per esempio "Remove animations" su Android o "Reduce Motion" su iPhone, o certi risparmi energetici); di solito con quell'impostazione la card resta ferma (i triangoli dei flussi restano fermi ma indicano il verso) |
| `alba_tramonto` | `false` nasconde l'ora di alba e tramonto ai lati dei pannelli (le scritte si cambiano con `nomi: alba` e `nomi: tramonto`) |
| `batteria_inverti`, `rete_inverti` | `true` se il sensore usa il segno opposto |
| `batteria_colora` | `true` colora la batteria secondo la carica: rossa quando è scarica, verde brillante quando è carica |
| `batteria_min`, `batteria_max` | percentuale a cui la batteria è rossa e a cui è verde (predefinito 0 e 100) |
| `soglia_pdc`, `soglia_acs` | potenza in kW sopra cui la pompa o il ciclo acqua calda sono considerati accesi (predefinito 0,1) |
| `acqua_portata_unita` | unità della portata se il sensore la dichiara male (`L/h`, `L/min`, `m³/h`…) |
| `conferma_prese` | `true` chiede conferma (riquadro "Sì / No" dentro la card, funziona anche nell'app per telefono) prima di accendere o spegnere le prese di tettoia e ingresso. Il tocco comanda solo `switch`, `light` e `input_boolean`; per le altre entità apre il dettaglio |
| `acs_litri`, `puffer_litri` | capacità in litri di bollitore e puffer: con l'entità livello (`acs_livello`, `puffer_livello`) compare la quantità in litri; senza, non compare |
| `puffer` | `true` mostra il puffer anche senza autoclave |
| `acqua_separata` | `true` mostra rete e stop come icone a sé, prima del contatore (predefinito: dentro il contatore) |
| `demo` | `true` mostra dati di esempio finché non è impostata nessuna entità; è l'anteprima che compare nella scelta delle card |

Esempio:

```yaml
nomi:
  bollitore: Boiler ACS
  rete: ''
colori:
  bollitore: red
temperature:
  bollitore: { colora: true, min: 35, max: 60 }
batteria_colora: true
acqua_portata_unita: L/h
```

#### Verifica della versione

Nella console del browser (F12) compare `PDC-FLOW-CARD v<versione>`.

### Sostieni il progetto

La card è gratuita e la sviluppo nel tempo libero. Se ti è utile e vuoi ringraziarmi, puoi offrirmi un caffè:
☕ [buymeacoffee.com/powerklash](https://buymeacoffee.com/powerklash) (anche dal pulsante **Sponsor** in alto in questa pagina).
Una stella ⭐ al repository o una segnalazione di un problema aiutano altrettanto.

---

## English

A Home Assistant dashboard card that draws an animated view of the home's energy, a heat pump (PdC, *pompa di calore*) and the domestic water system.

> The configuration keys are in Italian (for example `batteria_potenza` = battery power). The tables below translate them.

- **Energy:** solar panels with one or two inverters, home battery, grid and house.
  - Every point is linked directly to the others, for example battery → house.
  - Lines appear only while energy flows through them. Small triangles move in the direction of the flow: the more power flows, the faster they move (a few watts are very slow).
  - Names and values are inside the icons.
  - The pylon is animated while the house draws power from the grid.
  - Electrical loads you choose branch out of the house. When none is on, the drawing uses the full width.
  - The outdoor temperature is small, to the left of the house roof, above the lines reaching the house.
  - Grid, heat pump, underfloor heating and the start of the water line are aligned on the left; house, hot water tank, loads and tap on the right.
  - Next to the panels are the sunrise time (left) and sunset time (right), taken from Home Assistant's sun entity.
  - When the solar panels produce nothing, the panel gets smaller, the inverters are hidden and the sun is replaced by the moon (at night) or a cloud (in the daytime, with bad weather).
- **Heating system:**
  - heat pump with power, mode and an icon of the active function (heating, cooling, hot water). The label always shows "Heating" or "Cooling" while that mode is on (in grey when the pump is idle), "Water heater" when the pump only heats domestic hot water, otherwise "Stopped";
  - the flow and return temperatures sit above the pipes just outside the heat pump;
  - 3-way valve, hot water tank, buffer tank and circulator, with setpoints;
  - underfloor heating: a column on the left with the flow and return temperatures and, if you set them, the list of rooms (up to 10), each with its own sensor: coloured dot (blinking when the actuator is open), name and value. Without rooms the box with the coil is shown;
  - temperature and humidity of the boiler room, below the buffer tank.
- **Domestic water:**
  - the line starts from a small circle with a water drop, then water meter (L/min, today's litres, total and shut-off valve open/closed, all inside the meter), break tank, booster pump and tap, centred on the same line; the recirculation pump sits below the hot water tank;
  - the meter fills the break tank; water flows from the tank to the tap only while the booster pump is running;
  - below, on a second row, the sump pump connected to the break tank, with its status and energy used.

Each component is shown only when its entity is set; a section with no entities disappears.

Tapping a component opens Home Assistant's dialog for its entity: from there you can close the valve, start the recirculation pump or lock the booster pump.

### Install with HACS

1. In HACS open the **⋮** menu (top right) and choose **Custom repositories**.
2. Paste this repository's URL, choose the **Dashboard** type and press **Add**.
3. Search for **PdC Flow Card** and press **Download**.
4. Reload the browser page (Ctrl+F5).

HACS adds the dashboard resource for you.

### Manual install

1. Copy `pdc-flow-card.js` to `/config/www/`.
2. In **Settings → Dashboards → ⋮ → Resources** add `/local/pdc-flow-card.js?v=1` as a **JavaScript module**.
3. Each time you replace the file, increase the number after `?v=`.

### Configuration

Add the **PdC Flow Card** from the visual editor.
- The editor is split into three parts, like the card: **Energia** (energy), **Pompa di calore e impianto** (heat pump and heating system) and **Acqua sanitaria** (domestic water).
- Each part has one group per component, with its entities, name and colour.
- The YAML is written in the same order.

See the YAML example in the Italian section above: the keys are the same.

#### Entities

| Key | Meaning |
|---|---|
| `fv_potenza` | solar power (if missing, the sum of the inverters; negative values count as 0) |
| `inverter_1_potenza`, `inverter_2_potenza` | power of the two inverters, drawn below the panels |
| `ups_batteria` | charge (%) of the inverters' backup battery (UPS): small "UPS" icon inside the panel, on the left, with a charge bar; green at 100%, blinking red with the percentage below 100% (label with `nomi: ups`, colour when charged with `colori: ups`) |
| `sole` | sun entity: sunrise and sunset times, and the choice between moon and cloud when the panels produce nothing (empty = `sun.sun`) |
| `fv_previsione` | forecast power right now (for example Forecast.Solar): with 0 W expected the moon is shown |
| `meteo` | weather entity: rain or snow adds drops or flakes below the cloud |
| `batteria_livello`, `batteria_potenza` | battery charge (%) and power (positive = discharging) |
| `rete_potenza` | grid power (positive = import, negative = export) |
| `rete_stato` | grid status (on = connected); "staccata" (disconnected) is shown when the grid is down |
| `casa_potenza` | house consumption (calculated if missing) |
| `temperatura_esterna` | outdoor temperature, small, left of the house roof (without the house, top-left; without the energy section, in the heating system title) |
| `acs_livello`, `puffer_livello` | water level in % (0-100) of the boiler and the break tank: the water in the drawing rises and falls (without `acs_livello` the boiler fills according to temperature) |
| `casa_temperatura` | house temperature: small, inside the house above the consumption (it takes the place of the house name, which is not shown when the temperature is set) |
| `allarme` | alarm (`alarm_control_panel`): shield in the middle of the house roof, with the entity's icon or HA's icon for the state; green armed, grey disarmed, orange pending, flashing red triggered |
| `cancello_stato`, `cancello_luce` | gate below the house: open (orange, `on`/`open`) or closed (grey), with the lamp on or off (label with `nomi: cancello`, fixed colour with `colori: cancello`) |
| `tettoia_prese`, `ingresso_prese` | power sockets of the canopy (left) and the entrance (right), below the gate and aligned with the bottom of the battery: **tapping the button turns the socket on or off**; yellow on, grey off (labels with `nomi: tettoia` and `nomi: ingresso`, colour with `colori: prese`) |
| `locale_temperatura`, `locale_umidita` | boiler room temperature and humidity, below the buffer tank (label with `nomi: locale`, colours with `temperature: locale`) |
| `pdc_potenza` | heat pump power (also a list of sensors, which are added up) |
| `riscaldamento`, `raffrescamento` | heating / cooling mode active |
| `acs_potenza` or `acs_attiva` | hot-water cycle power, or an on/off entity |
| `pdc_mandata`, `pdc_ritorno` | flow and return temperatures |
| `acs_temperatura`, `acs_setpoint` | hot water tank temperature and setpoint |
| `accumulo_temperatura`, `accumulo_ingresso`, `accumulo_setpoint` | buffer tank temperature, inlet and setpoint |
| `circolatore` | underfloor circulator |
| `pavimento_mandata`, `pavimento_ritorno` | underfloor flow and return temperatures, under the column title |
| `acqua_valvola` | water valve (on = open); with a meter, its state is shown inside the meter |
| `acqua_portata` | instant water flow |
| `acqua_totale` or `acqua_oggi` | total meter (shown inside the meter; today's litres come from statistics) or litres of the day |
| `autoclave_velocita`, `autoclave_pressione`, `autoclave_portata`, `autoclave_stato` | booster pump speed, pressure, flow and status |
| `autoclave_comando` | select (Abilita/Disabilita = enable/disable) or switch to lock the booster pump |
| `ricircolo` | recirculation pump |
| `sentina_potenza` | sump pump power: the pump is "on" while it draws current |
| `sentina_energia` | sump pump energy (without the power sensor, the pump counts as on right after this value rises) |
| `sentina_stato` | sump pump supply (off = "spenta", switched off, in red) |

Setpoints accept a climate or water_heater entity (`temperature` attribute) or a sensor.

#### Electrical loads (`utenze`)

Loads branch out of the house in a column. Each load is a "pill" with icon, name and value.

In the visual editor use **Aggiungi utenza elettrica** (add electrical load). Keys of each load:

| Key | Meaning |
|---|---|
| `entity` | the entity (power in W/kW, or any other sensor: state, percentage…) |
| `nome` | name (default: the entity's name) |
| `icona` | icon, e.g. `mdi:washing-machine` (default: the entity's icon) |
| `colore` | colour |
| `nascondi_a_zero` | `true` hides the load while it is off |
| `soglia` | "on" above this value, in the sensor's unit |

- When a load counts as "on":
  - power: as soon as it is above 0;
  - other numbers: above 0;
  - states: when not "off" or "standby".
- You can also paste the `individual` entries of power-flow-card-plus. The keys `name`, `icon`, `color`, `display_zero: false` and `display_zero_tolerance` are recognised.

#### Rooms (`stanze`, temperatures in the underfloor heating)

The underfloor box becomes a column on the left listing the rooms, up to 10. Each row has a dot coloured by the temperature, the name and the value; tap a row to open the entity.

In the visual editor use **Aggiungi stanza (temperatura nel pavimento)** (add room) and **Stanze (colori delle temperature)** (room colours). In YAML:

```yaml
stanze:
  - entity: sensor.living_room_temperature
    nome: Living room
  - entity: sensor.bedroom_temperature
    nome: Bedroom
    aperto: binary_sensor.bedroom_actuator   # optional: actuator open = the dot blinks
temperature:
  stanze: { colora: true, min: 16, max: 26 }   # also colours the value (the dot is always coloured)
```

- Without `nome` the entity's name is used; names longer than 11 characters are shortened with "…".
- `aperto` (optional) is the entity of the room's heating actuator: `binary_sensor`, `switch`, `input_boolean`, `valve` or `climate`. When it is on (`on`, `open`, `opening`, `heat`, `heating`) water is flowing and **the dot blinks**; when it is off, missing or unavailable the dot stays steady. With "reduce motion" on (and without `animazioni_sempre: true`) it does not blink but has a steady light ring.
- The dot follows the light blue to red scale (default 16–26 °C); the value is coloured only with `colora: true`. `colori: stanze` sets a fixed colour.
- Without rooms the underfloor heating stays the box with the coil; without underfloor heating (no circulator, flow, return or room) the central group moves left.

#### Options

| Option | Effect |
|---|---|
| `title` | card title |
| `lingua` | `it` or `en`: language of the texts drawn in the card (default names, states such as "aperta" / "open"). If missing, it follows the Home Assistant language: Italian if it is Italian, English otherwise |
| `nomi` | component names; `''` removes the label |
| `colori` | icon and drawing colours: theme colour name (`red`, `blue`…), `#hex` or `[r, g, b]` |
| `temperature` | per temperature `colora: true` and `min` / `max`: light blue to red scale |
| `soglia_energia` | kW above which grid and battery are animated (default 0: any value) |
| `fv_compatto` | `false` keeps the solar panel full size when it produces nothing (default: it shrinks) |
| `animazioni_sempre` | `true` keeps flows, fans and pumps moving even when the phone or PC has "reduce motion" turned on (for example "Remove animations" on Android, "Reduce Motion" on iPhone, or some battery savers); by default the card stays still with that setting (the flow triangles stay still but still show the direction) |
| `alba_tramonto` | `false` hides the sunrise and sunset times next to the panels (labels can be changed with `nomi: alba` and `nomi: tramonto`) |
| `batteria_inverti`, `rete_inverti` | `true` if the sensor uses the opposite sign |
| `batteria_colora` | `true` colours the battery by charge: red when empty, bright green when full |
| `batteria_min`, `batteria_max` | charge (%) at which the battery is red and green (default 0 and 100) |
| `soglia_pdc`, `soglia_acs` | kW above which the heat pump or the hot-water cycle count as running (default 0.1) |
| `acqua_portata_unita` | flow unit when the sensor declares a wrong one (`L/h`, `L/min`, `m³/h`…) |
| `conferma_prese` | `true` asks for confirmation (a "Yes / No" box inside the card, which also works in the phone app) before switching the canopy and entrance sockets. A tap only controls `switch`, `light` and `input_boolean`; for other entities it opens the details |
| `acs_litri`, `puffer_litri` | capacity in litres of the boiler and the break tank: with the level entity (`acs_livello`, `puffer_livello`) the quantity in litres is shown; without it, it is not |
| `puffer` | `true` shows the break tank even without a booster pump |
| `acqua_separata` | `true` shows mains and shut-off valve as separate icons before the meter (default: inside the meter) |
| `demo` | `true` shows sample data until an entity is set; it is the preview in the card picker |

#### Check the version

The browser console (F12) shows `PDC-FLOW-CARD v<version>`.

### Support the project

The card is free and I build it in my spare time. If you find it useful and want to say thanks, you can buy me a coffee:
☕ [buymeacoffee.com/powerklash](https://buymeacoffee.com/powerklash) (also from the **Sponsor** button at the top of this page).
A star ⭐ on the repository or a bug report helps just as much.
