/*
 * PdC Flow Card – custom card per Home Assistant
 * Schema animato della pompa di calore (valvola 3 vie, bollitore, accumulo,
 * circolatore, pavimento) e dell'acqua sanitaria (rete, stop, contatore,
 * puffer, autoclave, ricircolo dal bollitore, rubinetto).
 *
 * Installazione: da HACS (repository personalizzato, tipo Dashboard), oppure
 *   copiare in /config/www/pdc-flow-card.js e aggiungere la risorsa
 *   /local/pdc-flow-card.js?v=N   (tipo: Modulo JavaScript)
 *
 * Si configura dall'editor visuale oppure in YAML:
 *   type: custom:pdc-flow-card
 *   entities:            # ogni componente compare solo se la sua entità è impostata
 *     (energia) fv_potenza, inverter_1_potenza, inverter_2_potenza, batteria_livello, batteria_potenza (+ = in scarica),
 *     rete_potenza (+ = prelievo), rete_stato (on = rete collegata), casa_potenza,
 *     temperatura_esterna (piccola, a sinistra del tetto della casa; senza la casa in alto a sinistra; senza energia nel titolo dell'impianto)
 *   utenze:              # facoltativo: utenze elettriche che escono dalla casa
 *     - entity: sensor.lavatrice_potenza
 *       nome: Lavatrice
 *       icona: mdi:washing-machine
 *       colore: teal              # facoltativo
 *       nascondi_a_zero: true     # facoltativo: la riga sparisce quando è spenta
 *       soglia: 5                 # facoltativo: accesa sopra questo valore (unità del sensore)
 *     ups_batteria (% della batteria tampone degli inverter: in alto a sinistra, rossa lampeggiante sotto il 100%),
 *     cancello_stato (on/open = aperto), cancello_luce (on = accesa): cancello sotto la casa,
 *     tettoia_prese, ingresso_prese (switch delle prese): tettoia e ingresso sotto il cancello,
 *       il pulsante accende e spegne la presa,
 *     (prese: solo switch, light o input_boolean; "conferma_prese: true" al primo livello chiede conferma),
 *     allarme (alarm_control_panel: scudo nel tetto della casa, icona e colore secondo lo stato),
 *     casa_temperatura (temperatura piccola nel tetto della casa, sopra lo scudo),
 *     locale_temperatura, locale_umidita (locale caldaia, tra pompa di calore e bollitore),
 *     pdc_potenza (anche lista), riscaldamento, raffrescamento,
 *     acs_potenza | acs_attiva, pdc_mandata, pdc_ritorno, acs_temperatura,
 *     accumulo_temperatura, accumulo_ingresso, circolatore, pavimento_mandata,
 *     pavimento_ritorno, acqua_valvola | acqua_stop, acqua_portata, acqua_totale | acqua_oggi,
 *     ricircolo, autoclave_velocita, autoclave_pressione, autoclave_portata, autoclave_stato
 *   nomi:                # facoltativo, chiavi in PDC_NOMI; '' = nessuna scritta
 *     bollitore: Boiler ACS
 *     rete: ''
 *   (acs_livello, puffer_livello: livello dell'acqua in % (0-100): il disegno del serbatoio si riempie in proporzione;
 *    acs_litri, puffer_litri: capacità in litri, al primo livello: se impostata compare la quantità in litri, altrimenti no),
 *   (acs_setpoint / accumulo_setpoint: climate, water_heater o sensore; numero piccolo nel serbatoio)
 *   colori:              # facoltativo: colore di icone e disegni (anche da fermi), chiavi in PDC_COLORI
 *     bollitore: red     # nome tema (red, blue…), #hex o [r, g, b]
 *   acqua_portata_unita: L/h   # facoltativo
 *   puffer: true               # facoltativo: puffer visibile anche senza autoclave
 *   temperature:               # facoltativo, per ogni temperatura (chiavi in PDC_TEMPS)
 *     bollitore: { colora: true, min: 35, max: 60 }   # nome, valore e icona da celeste (min) a rosso (max)
 *   (autoclave_comando: select Abilita/Disabilita o switch; toccando l'autoclave si apre il suo comando)
 *   (sentina_potenza, sentina_energia, sentina_stato: pompa sentina sotto il puffer, seconda riga)
 *   (sole: sun.sun, fv_previsione: potenza prevista adesso, meteo: weather; servono per luna e nuvola)
 *   fv_compatto: false         # facoltativo: senza produzione il fotovoltaico resta grande (predefinito: si rimpicciolisce)
 *   alba_tramonto: false       # facoltativo: nasconde l'ora di alba (a sinistra) e tramonto (a destra) dei pannelli
 *   acqua_separata: true       # facoltativo: rete e stop come icone a sé (predefinito: dentro il contatore, con il totale)
 *   lingua: it | en            # facoltativo: lingua dei testi nella card (senza: quella di Home Assistant, italiano o inglese)
 *   animazioni_sempre: true    # facoltativo: animazioni anche se il telefono/PC ha "riduci animazioni" attivo
 *   demo: true                 # facoltativo: dati di esempio finché non si imposta un'entità
 *   batteria_inverti / rete_inverti: true   # facoltativo: segno opposto della potenza
 *   batteria_colora: true      # facoltativo: batteria da rosso (scarica) a verde (carica); batteria_min / batteria_max in %
 *   soglia_energia: 0          # facoltativo: kW sopra cui rete e batteria si animano (0 = qualsiasi valore)
 *   stanze:                    # facoltativo: temperature delle stanze, elenco nella colonna del pavimento (fino a 10)
 *     - entity: sensor.temperatura_soggiorno
 *       nome: Soggiorno        # facoltativo (senza: il nome dell'entità)
 *       aperto: binary_sensor.testina_soggiorno   # facoltativo: testina del riscaldamento aperta (on/open/heating) = il pallino lampeggia
 *     (colore dei valori: temperature: stanze: { colora: true, min: 16, max: 26 }; colore fisso: colori: stanze)
 */

const PDC_VERSION = '0.39.0';

// Nomi predefiniti dei componenti (sezione "nomi:"), in italiano e in inglese
const PDC_NOMI_EN = {
  sezione_energia: 'Energy',
  fotovoltaico: 'Solar',
  alba: 'sunrise',
  tramonto: 'sunset',
  inverter_1: 'Inverter 1',
  inverter_2: 'Inverter 2',
  ups: 'Inverter UPS',
  batteria: 'Battery',
  rete_elettrica: 'Grid',
  casa: 'Home',
  sezione_impianto: 'Heating',
  sezione_acqua: 'Domestic water',
  esterno: 'outdoor',
  pompa_di_calore: 'Heat pump',
  mandata: 'supply',
  ritorno: 'return',
  valvola_3_vie: '3-way',
  ingresso_accumulo: 'inlet',
  accumulo: 'Buffer',
  circolatore: 'Pump',
  pavimento: 'Floor',
  bollitore: 'Boiler',
  rete: 'Mains',
  stop: 'Stop',
  contatore: 'Meter',
  puffer: 'Tank',
  autoclave: 'Booster',
  ricircolo: 'Recirc.',
  rubinetto: 'Water',
  sentina: 'Sump pump',
  locale: 'Boiler room',
  cancello: 'Gate',
  tettoia: 'Canopy',
  ingresso: 'Entrance',
  setpoint: 'setpoint',
};
const PDC_NOMI = {
  sezione_energia: 'Energia',
  fotovoltaico: 'Fotovoltaico',
  alba: 'alba',
  tramonto: 'tramonto',
  inverter_1: 'Inverter 1',
  inverter_2: 'Inverter 2',
  ups: 'UPS inverter',
  batteria: 'Batteria',
  rete_elettrica: 'Rete',
  casa: 'Casa',
  sezione_impianto: 'Impianto',
  sezione_acqua: 'Acqua sanitaria',
  esterno: 'esterno',
  pompa_di_calore: 'Pompa di calore',
  mandata: 'mandata',
  ritorno: 'ritorno',
  valvola_3_vie: '3 vie',
  ingresso_accumulo: 'ingresso',
  accumulo: 'Accumulo',
  circolatore: 'Circolatore',
  pavimento: 'Pavimento',
  bollitore: 'Bollitore',
  rete: 'Rete',
  stop: 'Stop',
  contatore: 'Contatore',
  puffer: 'Puffer',
  autoclave: 'Autoclave',
  ricircolo: 'Ricircolo',
  rubinetto: 'Acqua',
  sentina: 'Pompa sentina',
  locale: 'Locale caldaia',
  cancello: 'Cancello',
  tettoia: 'Tettoia',
  ingresso: 'Ingresso',
  setpoint: 'setpoint',
};
const PDC_NOMI_LANG = { it: PDC_NOMI, en: PDC_NOMI_EN };

// Testi scritti dalla card (stati, modalità, conferma), in italiano e in inglese
const PDC_TXT = {
  it: {
    empty: "Scegli le entità dall'editor della card",
    open: 'aperta', closed: 'chiusa',
    gateOpen: 'aperto', gateClosed: 'chiuso', gateOpening: 'apertura', gateClosing: 'chiusura',
    socket: (name, on) => `${name}: presa ${on ? 'accesa' : 'spenta'}`,
    gridDown: 'staccata', gridIn: 'prelievo', gridOut: 'immissione',
    heatPaused: 'Risc. in pausa', coolPaused: 'Raffr. in pausa', stopped: 'Ferma',
    hotWater: 'Acqua calda', boiler: 'Bollitore', cooling: 'Raffrescamento', heating: 'Riscaldamento',
    blocked: 'bloccata', standby: 'standby', running: 'in funzione',
    pumpOff: 'spenta', pumpStopped: 'ferma',
    today: (litres) => `oggi ${litres} L`,
    confirmOn: (name) => `Accendere ${name}?`, confirmOff: (name) => `Spegnere ${name}?`, yes: 'Sì', no: 'No',
  },
  en: {
    empty: 'Choose the entities in the card editor',
    open: 'open', closed: 'closed',
    gateOpen: 'open', gateClosed: 'closed', gateOpening: 'opening', gateClosing: 'closing',
    socket: (name, on) => `${name}: socket ${on ? 'on' : 'off'}`,
    gridDown: 'disconnected', gridIn: 'import', gridOut: 'export',
    heatPaused: 'Heating paused', coolPaused: 'Cooling paused', stopped: 'Stopped',
    hotWater: 'Hot water', boiler: 'Water heater', cooling: 'Cooling', heating: 'Heating',
    blocked: 'blocked', standby: 'standby', running: 'running',
    pumpOff: 'off', pumpStopped: 'stopped',
    today: (litres) => `today ${litres} L`,
    confirmOn: (name) => `Turn on ${name}?`, confirmOff: (name) => `Turn off ${name}?`, yes: 'Yes', no: 'No',
  },
};
// Lingua dei testi: "lingua: it" o "lingua: en", altrimenti quella di Home Assistant (italiano se è italiano, inglese negli altri casi)
function pdcLang(config, hass) {
  const forced = String((config && config.lingua) || 'auto').toLowerCase();
  if (PDC_TXT[forced]) return forced;
  const ha = String((hass && (hass.language || (hass.locale && hass.locale.language))) || 'it').toLowerCase();
  return ha.startsWith('it') ? 'it' : 'en';
}

// Componenti a cui si può dare un colore (sezione "colori:")
const PDC_COLORI = [
  'fotovoltaico', 'inverter', 'ups', 'batteria', 'rete_elettrica', 'casa', 'cancello', 'prese',
  'esterno', 'locale', 'pompa_di_calore', 'valvola_3_vie', 'mandata', 'ritorno', 'bollitore', 'accumulo',
  'ingresso_accumulo', 'circolatore', 'pavimento', 'stanze', 'rete', 'acqua_fredda', 'stop', 'contatore', 'puffer',
  'autoclave', 'ricircolo', 'rubinetto', 'sentina',
];

// UNA riga per entità, nell’ordine in cui l’editor le scrive nello YAML (energia, impianto, acqua).
// energia: sta nella parte energia; demo: [dominio, stato, unità] per l’esempio;
// sel e label: selettore ed etichetta nell’editor. Poi va aggiunta solo al suo gruppo (PDC_GROUPS) e al README.
const PDC_SENSOR = { entity: { domain: 'sensor' } };
const PDC_ANY = { entity: {} };
// Domini che il pulsante di una presa può accendere e spegnere
const PDC_TOGGLE_DOMAINS = ['switch', 'light', 'input_boolean'];
const PDC_CAMPI = {
  temperatura_esterna: { demo: ['sensor', 6.5, '°C'], sel: PDC_SENSOR, label: 'Sensore temperatura' },
  fv_potenza: { energia: true, demo: ['sensor', 3.2, 'kW'], sel: PDC_SENSOR, label: 'Potenza prodotta (totale)' },
  inverter_1_potenza: { energia: true, demo: ['sensor', 1.3, 'kW'], sel: PDC_SENSOR, label: 'Inverter 1: potenza' },
  inverter_2_potenza: { energia: true, demo: ['sensor', 1.9, 'kW'], sel: PDC_SENSOR, label: 'Inverter 2: potenza' },
  ups_batteria: { energia: true, demo: ['sensor', 100, '%'], sel: PDC_SENSOR, label: 'UPS degli inverter: carica batteria (%, rosso lampeggiante sotto il 100%)' },
  sole: { energia: true, sel: { entity: { domain: 'sun' } }, label: 'Sole (alba e tramonto)' },
  fv_previsione: { energia: true, sel: PDC_SENSOR, label: 'Previsione di produzione adesso' },
  meteo: { energia: true, sel: { entity: { domain: 'weather' } }, label: 'Meteo (pioggia o neve sotto la nuvola)' },
  batteria_livello: { energia: true, demo: ['sensor', 78, '%'], sel: PDC_SENSOR, label: 'Livello di carica (%)' },
  batteria_potenza: { energia: true, demo: ['sensor', -0.6, 'kW'], sel: PDC_SENSOR, label: 'Potenza (positiva = in scarica)' },
  rete_potenza: { energia: true, demo: ['sensor', 0.02, 'kW'], sel: PDC_SENSOR, label: 'Potenza (positiva = prelievo dalla rete)' },
  rete_stato: { energia: true, demo: ['binary_sensor', 'on'], sel: PDC_ANY, label: 'Stato della rete (on = collegata)' },
  casa_potenza: { energia: true, demo: ['sensor', 2.62, 'kW'], sel: PDC_SENSOR, label: 'Consumo della casa' },
  casa_temperatura: { energia: true, demo: ['sensor', 21.5, '°C'], sel: PDC_SENSOR, label: 'Temperatura della casa (piccola, nel tetto sopra lo scudo)' },
  allarme: { energia: true, demo: ['alarm_control_panel', 'armed_home'], sel: { entity: { domain: 'alarm_control_panel' } }, label: 'Allarme (scudo nel tetto della casa)' },
  cancello_stato: { energia: true, demo: ['binary_sensor', 'off'], sel: PDC_ANY, label: 'Cancello aperto/chiuso (on o open = aperto)' },
  cancello_luce: { energia: true, demo: ['switch', 'on'], sel: PDC_ANY, label: 'Luce del cancello (on = accesa)' },
  tettoia_prese: { energia: true, demo: ['switch', 'on'], sel: { entity: { domain: PDC_TOGGLE_DOMAINS } }, label: 'Presa tettoia (pulsante: accende/spegne)' },
  ingresso_prese: { energia: true, demo: ['switch', 'off'], sel: { entity: { domain: PDC_TOGGLE_DOMAINS } }, label: 'Presa ingresso (pulsante: accende/spegne)' },
  locale_temperatura: { demo: ['sensor', 19.5, '°C'], sel: PDC_SENSOR, label: 'Temperatura del locale' },
  locale_umidita: { demo: ['sensor', 55, '%'], sel: PDC_SENSOR, label: 'Umidità del locale' },
  pdc_potenza: { demo: ['sensor', 1.8, 'kW'], sel: { entity: { domain: 'sensor', multiple: true } }, label: 'Potenza (uno o più sensori, vengono sommati)' },
  riscaldamento: { demo: ['binary_sensor', 'on'], sel: PDC_ANY, label: 'Modalità riscaldamento' },
  raffrescamento: { demo: ['binary_sensor', 'off'], sel: PDC_ANY, label: 'Modalità raffrescamento' },
  acs_potenza: { demo: ['sensor', 0, 'kW'], sel: PDC_SENSOR, label: 'Potenza ciclo ACS (tank)' },
  acs_attiva: { sel: PDC_ANY, label: 'Oppure: ciclo ACS attivo (on/off)' },
  pdc_mandata: { demo: ['sensor', 36.5, '°C'], sel: PDC_SENSOR, label: 'Sensore temperatura' },
  pdc_ritorno: { demo: ['sensor', 31.2, '°C'], sel: PDC_SENSOR, label: 'Sensore temperatura' },
  acs_temperatura: { demo: ['sensor', 49.5, '°C'], sel: PDC_SENSOR, label: 'Sensore temperatura' },
  acs_setpoint: { demo: ['sensor', 52, '°C'], sel: { entity: { domain: ['climate', 'water_heater', 'sensor', 'number', 'input_number'] } }, label: 'Setpoint (numero piccolo nel serbatoio)' },
  accumulo_temperatura: { demo: ['sensor', 34, '°C'], sel: PDC_SENSOR, label: 'Sensore temperatura' },
  accumulo_setpoint: { demo: ['sensor', 35, '°C'], sel: { entity: { domain: ['climate', 'water_heater', 'sensor', 'number', 'input_number'] } }, label: 'Setpoint (numero piccolo nel serbatoio)' },
  accumulo_ingresso: { demo: ['sensor', 35.8, '°C'], sel: PDC_SENSOR, label: 'Sensore temperatura' },
  circolatore: { demo: ['binary_sensor', 'on'], sel: PDC_ANY, label: 'Stato circolatore' },
  pavimento_mandata: { demo: ['sensor', 33.5, '°C'], sel: PDC_SENSOR, label: 'Temperatura mandata' },
  pavimento_ritorno: { demo: ['sensor', 29, '°C'], sel: PDC_SENSOR, label: 'Temperatura ritorno' },
  acs_livello: { demo: ['sensor', 70, '%'], sel: PDC_SENSOR, label: 'Livello acqua in % (il disegno sale e scende)' },
  puffer_livello: { demo: ['sensor', 65, '%'], sel: PDC_SENSOR, label: 'Livello acqua del puffer in % (il disegno sale e scende)' },
  acqua_valvola: { demo: ['switch', 'on'], sel: PDC_ANY, label: 'Valvola (on = aperta)' },
  acqua_stop: { soloYaml: true },
  acqua_portata: { demo: ['sensor', 8.4, 'L/min'], sel: PDC_SENSOR, label: 'Portata' },
  acqua_totale: { demo: ['sensor', 412.37, 'm³'], sel: PDC_SENSOR, label: 'Contatore totale (m³ dentro il contatore; calcola anche i litri di oggi)' },
  acqua_oggi: { demo: ['sensor', 186, 'L'], sel: PDC_SENSOR, label: 'Oppure: litri di oggi' },
  autoclave_velocita: { demo: ['sensor', 3780, 'rpm'], sel: PDC_SENSOR, label: 'Velocità (giri/min)' },
  autoclave_pressione: { demo: ['sensor', 2.9, 'bar'], sel: PDC_SENSOR, label: 'Pressione' },
  autoclave_portata: { demo: ['sensor', 7.9, 'L/min'], sel: PDC_SENSOR, label: 'Portata' },
  autoclave_stato: { demo: ['sensor', 'In funzione'], sel: PDC_SENSOR, label: 'Stato' },
  autoclave_comando: { sel: { entity: { domain: ['select', 'switch', 'input_boolean'] } }, label: 'Blocco autoclave (si apre toccando l\'autoclave)' },
  ricircolo: { demo: ['switch', 'on'], sel: PDC_ANY, label: 'Pompa ricircolo' },
  sentina_potenza: { demo: ['sensor', 0, 'W'], sel: PDC_SENSOR, label: 'Potenza (accesa quando assorbe)' },
  sentina_energia: { demo: ['sensor', 0.42, 'kWh'], sel: PDC_SENSOR, label: 'Energia consumata' },
  sentina_stato: { sel: PDC_ANY, label: 'Alimentazione (off = spenta)' },
};
const PDC_ENTITY_ORDER = Object.keys(PDC_CAMPI);
// soloYaml: chiave accettata e ordinata, ma senza campo nell’editor
const PDC_ENTITY_KEYS = PDC_ENTITY_ORDER.filter((k) => !PDC_CAMPI[k].soloYaml);
const PDC_ENERGY_KEYS = PDC_ENTITY_KEYS.filter((k) => PDC_CAMPI[k].energia);
// i campi dell'editor che non sono entità si aggiungono a questi (più sotto)
const pdcDaCampi = (nome) => Object.fromEntries(PDC_ENTITY_KEYS.filter((k) => PDC_CAMPI[k][nome]).map((k) => [k, PDC_CAMPI[k][nome]]));
const PDC_MAIN_KEYS = PDC_ENTITY_KEYS.filter((k) => !PDC_ENERGY_KEYS.includes(k));

const PDC_CONFIG_ORDER = [
  'type', 'title', 'lingua', 'animazioni_sempre', 'demo', 'entities', 'utenze', 'stanze',
  'fv_compatto', 'alba_tramonto', 'soglia_energia', 'batteria_inverti', 'rete_inverti', 'batteria_colora', 'batteria_min', 'batteria_max',
  'acs_litri', 'puffer_litri', 'conferma_prese', 'soglia_pdc', 'soglia_acs', 'temperature',
  'acqua_portata_unita', 'acqua_separata', 'puffer',
  'nomi', 'colori',
];
function pdcOrderConfig(cfg) {
  const out = {};
  for (const k of PDC_CONFIG_ORDER) if (cfg[k] !== undefined) out[k] = cfg[k];
  for (const k of Object.keys(cfg)) if (!(k in out)) out[k] = cfg[k];
  return out;
}

// Esempio con dati finti ("demo: true" senza entità): anteprima nella scelta delle card
const PDC_DEMO = {
  ...pdcDaCampi('demo'),
  u_pdc: ['sensor', 1.8, 'kW'],
  u_autoclave: ['sensor', 450, 'W'],
  u_lavatrice: ['sensor', 0.12, 'kW'],
};
const PDC_DEMO_ENT = {};
const PDC_DEMO_STATES = {};
for (const [k, [dom, state, unit]] of Object.entries(PDC_DEMO)) {
  const id = `${dom}.pdc_esempio_${k}`;
  if (!k.startsWith('u_')) PDC_DEMO_ENT[k] = id;
  PDC_DEMO_STATES[id] = { entity_id: id, state: String(state), attributes: unit ? { unit_of_measurement: unit } : {} };
}
// Sole per l'esempio: ora di alba e tramonto ai lati dei pannelli
PDC_DEMO_STATES['sun.sun'] = { entity_id: 'sun.sun', state: 'above_horizon', attributes: { next_rising: '2026-06-21T05:34:00', next_setting: '2026-06-21T21:12:00' } };
const PDC_DEMO_UTENZE = [
  { entity: 'sensor.pdc_esempio_u_pdc', nome: 'Pompa di calore', icona: 'mdi:heat-pump' },
  { entity: 'sensor.pdc_esempio_u_autoclave', nome: 'Autoclave', icona: 'mdi:water-pump' },
  { entity: 'sensor.pdc_esempio_u_lavatrice', nome: 'Lavatrice', icona: 'mdi:washing-machine' },
];
// Stanze dell'esempio (colonna del pavimento)
const PDC_DEMO_STANZE = [['Soggiorno', 21.5, 'on'], ['Cucina', 20.8, 'off'], ['Camera', 19.6, 'on'], ['Bagno', 23.1, 'off']].map(([nome, t, open], i) => {
  const entity = `sensor.pdc_esempio_stanza_${i}`;
  const aperto = `binary_sensor.pdc_esempio_testina_${i}`;
  PDC_DEMO_STATES[entity] = { entity_id: entity, state: String(t), attributes: { unit_of_measurement: '°C' } };
  PDC_DEMO_STATES[aperto] = { entity_id: aperto, state: open, attributes: {} };
  return { entity, nome, aperto };
});

// Utenze elettriche: colori predefiniti, a rotazione
const PDC_U_COLORS = ['#b8b679', '#9670a5', '#a57099', '#79b8b6', '#c88686', '#8eb690', '#7dacd2', '#d6ad71'];
// Allarme: icone predefinite di Home Assistant per ogni stato (se l'entità non ha un'icona sua)
const PDC_ALARM_ICONS = {
  disarmed: 'mdi:shield-off', armed_away: 'mdi:shield-lock', armed_home: 'mdi:shield-home',
  armed_night: 'mdi:shield-moon', armed_vacation: 'mdi:shield-airplane', armed_custom_bypass: 'mdi:security',
  arming: 'mdi:shield-outline', pending: 'mdi:shield-outline', disarming: 'mdi:shield-outline', triggered: 'mdi:bell-ring',
};
const PDC_SHIELD = 'M12,1L3,5V11C3,16.55 6.84,21.74 12,23C17.16,21.74 21,16.55 21,11V5L12,1Z';
// Icona di riserva (mdi:flash) se l'icona di Home Assistant non si può caricare
const PDC_ICON_FALLBACK = 'M7,2V13H10V22L17,10H13L17,2H7Z';
const PDC_ICON_CACHE = new Map();

// Legge il disegno di un'icona mdi da <ha-icon> di Home Assistant (null se non disponibile)
function pdcLoadIcon(icon) {
  if (!icon) return Promise.resolve(null);
  if (PDC_ICON_CACHE.has(icon)) return PDC_ICON_CACHE.get(icon);
  const p = new Promise((resolve) => {
    const start = () => {
      const el = document.createElement('ha-icon');
      el.style.cssText = 'position:absolute;left:-9999px;top:0;width:24px;height:24px;visibility:hidden;pointer-events:none';
      el.icon = icon;
      document.body.appendChild(el);
      let n = 0;
      const tick = () => {
        const svgIcon = el.shadowRoot && el.shadowRoot.querySelector('ha-svg-icon');
        const path = el._path || (svgIcon && svgIcon.path);
        if (path || ++n > 40) {
          el.remove();
          resolve(path || null);
        } else setTimeout(tick, 75);
      };
      tick();
    };
    if (customElements.get('ha-icon')) start();
    else {
      const t = setTimeout(() => resolve(null), 3000);
      customElements.whenDefined('ha-icon').then(() => {
        clearTimeout(t);
        start();
      });
    }
  });
  PDC_ICON_CACHE.set(icon, p);
  // un fallimento (icona non ancora disponibile) non resta in cache: si riprova al prossimo uso
  p.then((path) => {
    if (!path) PDC_ICON_CACHE.delete(icon);
  });
  return p;
}

// Utenze dalla configurazione (accetta anche le chiavi di power-flow-card-plus)
function pdcUtenze(config) {
  const list = Array.isArray(config.utenze) ? config.utenze : [];
  return list
    .filter((u) => u && typeof u === 'object' && u.entity)
    .map((u) => ({
      entity: String(u.entity),
      nome: u.nome !== undefined ? u.nome : u.name,
      icona: u.icona || u.icon,
      colore: u.colore !== undefined ? u.colore : u.color,
      nascondi: u.nascondi_a_zero !== undefined ? !!u.nascondi_a_zero : u.display_zero === false,
      soglia: u.soglia !== undefined ? u.soglia : u.display_zero_tolerance,
      unita: u.unita || u.unit_of_measurement,
    }));
}

// Stanze nella colonna del pavimento: al massimo 10 (le altre si ignorano)
const PDC_MAX_STANZE = 10;
function pdcStanze(config) {
  const list = Array.isArray(config.stanze) ? config.stanze : [];
  return list
    .filter((s) => s && typeof s === 'object' && s.entity)
    .slice(0, PDC_MAX_STANZE)
    .map((s) => ({ entity: String(s.entity), nome: s.nome !== undefined ? s.nome : s.name, aperto: s.aperto ? String(s.aperto) : undefined }));
}

const PDC_COL = {
  heat: '#d4856c',
  acs: '#d67373',
  cool: '#6ca2cd',
  cold: '#72b3d0',
  open: '#7fac81',
  closed: '#cb7573',
  solar: '#ca974a',
  batt: '#ce7c98',
  gridIn: '#6f93ad',
  gridOut: '#a18dc3',
  home: '#71a6a1',
  island: '#d0a15d',
};

// Colori del tema di Home Assistant (con il valore predefinito come riserva)
const PDC_THEME = {
  primary: '#03a9f4', accent: '#ff9800', red: '#f44336', pink: '#e91e63', purple: '#926bc7',
  'deep-purple': '#6e41ab', indigo: '#3f51b5', blue: '#2196f3', 'light-blue': '#03a9f4',
  cyan: '#00bcd4', teal: '#009688', green: '#4caf50', 'light-green': '#8bc34a', lime: '#cddc39',
  yellow: '#ffeb3b', amber: '#ffc107', orange: '#ff9800', 'deep-orange': '#ff6f22',
  brown: '#795548', 'light-grey': '#bdbdbd', grey: '#9e9e9e', 'dark-grey': '#606060',
  'blue-grey': '#607d8b', black: '#000000', white: '#ffffff', disabled: '#bdbdbd',
};

function pdcCustomColor(v) {
  if (v === undefined || v === null || v === '') return null;
  if (Array.isArray(v) && v.length >= 3) return `rgb(${v[0]}, ${v[1]}, ${v[2]})`;
  const s = String(v).trim();
  if (['none', 'state', 'default', 'auto'].includes(s)) return null;
  if (Object.prototype.hasOwnProperty.call(PDC_THEME, s)) return `var(--${s}-color, ${PDC_THEME[s]})`;
  // solo colori veri (nome, #hex, rgb(), hsl(), var(--...)): niente url() o altro codice CSS
  if (typeof CSS !== 'undefined' && CSS.supports && !CSS.supports('color', s)) return null;
  if (/url\s*\(|[;{}]/i.test(s)) return null;
  return s;
}

// Temperature con scala colori propria (sezione "temperature:")
const PDC_TEMPS = ['esterno', 'locale', 'mandata', 'ritorno', 'ingresso_accumulo', 'bollitore', 'accumulo', 'pavimento', 'stanze'];
const PDC_TEMP_RANGE = { esterno: [-5, 35], locale: [10, 30], stanze: [16, 26] }; // le altre: 10–55 °C

// Colore in base alla temperatura: celeste (min) → viola → rosa → rosso (max)
// Colore della batteria in base alla carica: rosso (min) → arancio → giallo → verde brillante (max)
function pdcSocColor(soc, min = 0, max = 100) {
  if (soc === null || soc === undefined || isNaN(soc)) return null;
  const span = max > min ? max - min : 100;
  const k = Math.min(1, Math.max(0, (soc - min) / span));
  return `hsl(${Math.round(k * 125)}, 50%, ${Math.round(60 - k * 6)}%)`;
}

function pdcTempColor(t, min = 10, max = 55) {
  if (t === null || t === undefined || isNaN(t)) return null;
  const span = max > min ? max - min : 45;
  const k = Math.min(1, Math.max(0, (t - min) / span));
  const hue = Math.round(207 + k * 153) % 360;
  return `hsl(${hue}, 50%, 64%)`;
}

// I tubi passano sotto i componenti: se un componente sparisce, la linea resta continua
const PDC_FLOWS = {
  // impianto: a sinistra la colonna del pavimento (x 18-132); pompa di calore, valvola e accumulo sono nel gruppo "g-mid",
  // che scorre di 132 a sinistra se la colonna non c'è (coil e r2a escono dal gruppo: vedi PDC_COIL e PDC_R2A)
  s1: 'M230 78 H272',
  coil: 'M272 78 H392 A5 5 0 0 1 392 88 H326 A5 5 0 0 0 326 98 H392 A5 5 0 0 1 392 108 H312',
  r2a: 'M312 108 H300',
  r2b: 'M300 108 H278 A6 6 0 0 0 266 108 H230',
  s3: 'M272 78 V176',
  r3: 'M300 176 V108',
  fs: 'M228 198 H132',
  // serpentina nel pavimento (solo senza stanze)
  floor: 'M132 198 H36 A4.67 4.67 0 0 0 36 207.33 H114 A4.67 4.67 0 0 1 114 216.67 H36 A4.67 4.67 0 0 0 36 226 H132',
  fr: 'M132 226 H228',
  // acqua (riga principale a 450; sotto, la seconda riga con la pompa sentina)
  wa: 'M54 436 H202',
  wb: 'M202 436 H331',
  wout: 'M331 436 H348',
  ws: 'M202 478 V504 Q202 512 194 512 H162',
  whot: 'M358 170 V358',
};
// Serpentina nel bollitore e ritorno: partono dalla valvola, che si sposta di dx con il gruppo centrale
const PDC_COIL = (dx) => PDC_FLOWS.coil.replace('M272 78', `M${272 + dx} 78`);
const PDC_R2A = (dx) => `M312 108 H${300 + dx}`;
// Il pavimento: titolo, temperature e righe delle stanze (altezza della colonna e delle righe)
// (senza stanze il riquadro è basso e finisce a "bottom", dove passano i tubi del circuito)
const PDC_FLOOR = { x: 18, y: 36, w: 114, rowH: 22, minH: 202, hdrT: 46, hdr: 24, pad: 8, bottom: 238, noRooms: 190 };
// Linea della sentina quando il puffer non c'è: parte dalla linea dell'acqua
const PDC_WS_NOPUFFER = 'M202 436 V504 Q202 512 194 512 H162';

// Sezione energia: altezza minima e posizione delle utenze
const PDC_EH = 292;
// Fotovoltaico fermo: pannello piccolo, niente sole e inverter, tutto più in alto
// J = punto in cui la produzione si divide, Y = centro di rete e casa, B = centro della batteria,
// BT = polo della batteria, PB = fondo del pannello, dyB = spostamento della batteria, EH = altezza minima
const PDC_E_FULL = { J: 134, Y: 180, B: 249, BT: 214, PB: 74, dyB: 0, EH: PDC_EH };
const PDC_E_COMPACT = { J: 66, Y: 108, B: 177, BT: 142, PB: 61.5, dyB: -72, EH: 220 };
// Utenze: cerchio con icona e valore dentro, nome a destra
// le pillole finiscono a 404, come il bollitore
const PDC_U = { left: 288, w: 116, h: 34, icon: 305, text: 320, row: 40, bus: 180 };
// Posizioni (centri) di rete, fotovoltaico/batteria e casa: con le utenze a destra, oppure su tutta la larghezza
const PDC_E_LAYOUT = { utenze: { gx: 47, sx: 144, hx: 240 }, pieno: { gx: 47, sx: 210, hx: 374 } };
// Linee dell'energia: ogni punto è collegato direttamente agli altri
const PDC_E_FLOWS = ['e_fv', 'e_inv1a', 'e_inv1b', 'e_inv2a', 'e_inv2b', 'e_sg', 'e_sh', 'e_sb', 'e_gh', 'e_gb', 'e_bh'];
const pdcFlowE = (id) => `<g class="flow thin" id="f-${id}"><path class="pipe" d=""/><path class="dots" d=""/></g>`;
function pdcEnergyPaths({ gx, sx, hx }, E = PDC_E_FULL) {
  const bx = sx;
  const { J, Y, B, BT, PB } = E;
  return {
    e_fv: `M${sx} ${PB} V${J}`,
    e_inv1a: `M${sx - 30} 74 V88`,
    e_inv2a: `M${sx + 30} 74 V88`,
    e_inv1b: `M${sx - 30} 122 C${sx - 30} 130 ${sx - 12} 134 ${sx} 134`,
    e_inv2b: `M${sx + 30} 122 C${sx + 30} 130 ${sx + 12} 134 ${sx} 134`,
    e_sg: `M${sx - 6} ${J} C${sx - 6} ${Y - 18} ${gx + 58} ${Y - 12} ${gx + 26} ${Y - 12}`,
    e_sh: `M${sx + 6} ${J} C${sx + 6} ${Y - 18} ${hx - 58} ${Y - 12} ${hx - 26} ${Y - 12}`,
    e_sb: `M${sx} ${J} V${BT}`,
    e_gh: `M${gx + 26} ${Y} H${hx - 26}`,
    e_gb: `M${gx + 26} ${Y + 12} C${gx + 64} ${Y + 12} ${bx - 46} ${B} ${bx - 24} ${B}`,
    e_bh: `M${bx + 24} ${B} C${bx + 46} ${B} ${hx - 66} ${Y + 12} ${hx - 26} ${Y + 12}`,
  };
}

const pdcFlow = (id) =>
  `<g class="flow" id="f-${id}"><path class="pipe" d="${PDC_FLOWS[id]}"/><path class="dots" d="${PDC_FLOWS[id]}"/></g>`;

const PDC_BLADE = 'M63 90 C57 81 60 69 70 66 C75 76 72 85 63 90 Z';
const PDC_IMP = 'M259 422 C255.4 417.2 256.6 411.2 261.4 409.4 C264.4 414.2 263.2 419 259 422 Z';

const PDC_SVG_ENERGY = `
<svg id="sv-e" x="0" y="0" width="420" height="${PDC_EH}" viewBox="0 0 420 ${PDC_EH}">
  <defs>
    <clipPath id="cp-batt"><rect x="-24" y="218" width="48" height="62" rx="10"/></clipPath>
  </defs>
  <text x="18" y="24" class="sec" id="n-sezione_energia">ENERGIA</text>

  ${PDC_E_FLOWS.map(pdcFlowE).join('')}
  <g id="g-uflows"></g>
  <circle id="jn-s" class="jn" cx="0" cy="134" r="3"/>

  <!-- Fotovoltaico: pannello con il valore dentro; sole quando produce, altrimenti luna (notte) o nuvola (giorno) -->
  <g id="g-fv" class="clickable" data-key="fv_potenza|inverter_1_potenza|inverter_2_potenza">
    <g id="fv-sun">
      <circle class="sunc" cx="70" cy="24" r="7"/>
      <path class="rays" d="M70 11 V14 M70 34 V37 M57 24 H60 M80 24 H83 M60.8 14.8 L62.9 16.9 M77.1 31.1 L79.2 33.2 M60.8 33.2 L62.9 31.1 M77.1 16.9 L79.2 14.8"/>
    </g>
    <g id="fv-moon" class="hidden" transform="translate(60 28)">
      <path class="moon" d="M-1.3 -8.9 A9 9 0 1 0 8.4 3.2 A8 8 0 0 1 -1.3 -8.9 Z"/>
      <path class="star" d="M14 -10 v4 M12 -8 h4 M-12 -11 v3 M-13.5 -9.5 h3"/>
    </g>
    <g id="fv-cloud" class="hidden" transform="translate(62 26)">
      <path class="cloud" d="M-8 5 A5 5 0 0 1 -8.5 -4.5 A7 7 0 0 1 4.5 -6.5 A6.5 6.5 0 0 1 9 5 Z"/>
      <path class="rain hidden" id="fv-rain" d="M-4 9 l-1.5 4 M1.5 9 l-1.5 4 M7 9 l-1.5 4"/>
      <path class="snow hidden" id="fv-snow" d="M-4 11 h0.1 M1.5 13 h0.1 M7 11 h0.1"/>
    </g>
    <g id="fv-shape">
      <path class="panel" vector-effect="non-scaling-stroke" d="M-52 74 L-40 32 H52 L40 74 Z"/>
      <path class="pgrid" vector-effect="non-scaling-stroke" d="M-21.3 74 L-9.3 32 M9.3 74 L21.3 32 M-46 53 H46"/>
    </g>
    <text x="38" y="47" class="lbl e xs halo" id="n-fotovoltaico">Fotovoltaico</text>
    <text x="38" y="64" class="val e halo" id="t-fv">—</text>
    <!-- UPS degli inverter: piccola batteria dentro il pannello, a sinistra e centrata in altezza -->
    <g id="g-ups" class="clickable hidden" data-key="ups_batteria" transform="translate(-30 53)">
      <title id="ups-t">UPS inverter</title>
      <rect class="hit" x="-13" y="-9" width="26" height="18"/>
      <g id="ups-ico">
        <rect class="ubody" x="-11" y="-7" width="22" height="14" rx="2.5"/>
        <text x="0" y="1.2" class="utxt">UPS</text>
        <rect class="utrack" x="-7.5" y="3" width="15" height="1.8" rx="0.9"/>
        <rect class="ufill" id="ups-fill" x="-7.5" y="3" width="15" height="1.8" rx="0.9"/>
      </g>
      <text x="0" y="17" class="tv c xs halo hidden" id="t-ups">—</text>
    </g>
    <!-- Ora di alba (a sinistra) e tramonto (a destra) dei pannelli -->
    <g id="fv-times" class="hidden">
      <text x="-58" y="55" class="lbl xs e" id="n-alba">alba</text>
      <text x="-58" y="67" class="tv xs e" id="t-alba">—</text>
      <text x="58" y="55" class="lbl xs" id="n-tramonto">tramonto</text>
      <text x="58" y="67" class="tv xs" id="t-tramonto">—</text>
    </g>
  </g>

  <!-- Inverter: valore dentro -->
  <g id="g-inv1" class="clickable" data-key="inverter_1_potenza">
    <rect class="box" x="-26" y="88" width="52" height="34" rx="8"/>
    <text x="0" y="101" class="lbl c xs" id="n-inverter_1">Inverter 1</text>
    <text x="0" y="117" class="tv c" id="t-inv1">—</text>
  </g>
  <g id="g-inv2" class="clickable" data-key="inverter_2_potenza">
    <rect class="box" x="-26" y="88" width="52" height="34" rx="8"/>
    <text x="0" y="101" class="lbl c xs" id="n-inverter_2">Inverter 2</text>
    <text x="0" y="117" class="tv c" id="t-inv2">—</text>
  </g>

  <!-- Rete: traliccio senza riquadro; cavi e scintilla animati solo quando la casa preleva -->
  <g id="g-grid" class="clickable" data-key="rete_potenza|rete_stato">
    <rect class="hit" x="-46" y="-40" width="74" height="80"/>
    <path class="gwire" d="M-40 -16 Q-31 -11 -22 -22 M-40 -6 Q-29 -2 -18 -12"/>
    <path class="tower" d="M0 -34 L-25 36 M0 -34 L25 36 M-22 -26 H22 M-18 -16 H18 M-6.4 -16 L11.8 -2 M6.4 -16 L-11.8 -2 M-29 36 H29"/>
    <path class="ins" d="M-22 -26 v4 M22 -26 v4 M-18 -16 v4 M18 -16 v4"/>
    <path class="gspark" d="M29 -42 L24 -34 H28 L26 -27 L32 -36 H28 Z"/>
    <text x="0" y="8" class="lbl c xs halo" id="n-rete_elettrica">Rete</text>
    <text x="0" y="21" class="tv c halo" id="t-grid">—</text>
    <text x="0" y="31" class="lbl c xs halo" id="t-grid-dir"></text>
  </g>

  <!-- Casa: senza riquadro, valore dentro -->
  <g id="g-casa" class="clickable" data-key="casa_potenza">
    <rect class="hit" x="-32" y="-34" width="64" height="64"/>
    <path class="roof" d="M-30 -6 L0 -32 L30 -6 Z"/>
    <path class="ico2" d="M17 -17.3 V-28 H22 V-12.9 M-24 -6 V28 H24 V-6"/>
    <!-- Cancello sotto la casa: chiuso o aperto, lampione acceso o spento -->
    <g id="g-gate" class="clickable hidden" data-key="cancello_stato|cancello_luce">
      <rect class="hit" x="-30" y="31" width="60" height="36"/>
      <g id="gate-lamp">
        <path class="lrays" d="M-24 30 V27.5 M-29 33 H-31.5 M-19 33 H-16.5 M-27.6 29.6 L-29.3 27.9 M-20.4 29.6 L-18.7 27.9"/>
        <circle class="lamp" cx="-24" cy="34" r="2.6"/>
      </g>
      <path class="gpost" d="M-24 37 V56 M24 37 V56"/>
      <path class="gbars" id="gate-closed" d="M-24 41 H24 M-24 53 H24 M-16 41 V53 M-8 41 V53 M0 41 V53 M8 41 V53 M16 41 V53"/>
      <path class="gbars hidden" id="gate-open" d="M-24 41 L-13 45 V56 L-24 53 M-18.5 43 V54.5 M24 41 L13 45 V56 L24 53 M18.5 43 V54.5"/>
      <text x="0" y="65" class="lbl c xs" id="t-gate">Cancello</text>
    </g>
    <!-- Sotto il cancello: tettoia (sinistra) e ingresso (destra), il pulsante accende/spegne la presa.
         La base è allineata al fondo della batteria (y 100). -->
    <g id="tt1" class="hidden">
      <title id="tt1-t">Tettoia</title>
      <path class="troof" d="M-38 74 L-2 70.5"/>
      <path class="tpost" d="M-34 73.6 V100 M-6 70.9 V100"/>
      <g class="clickable tsw-g" data-toggle="tettoia_prese">
        <circle class="tsw" cx="-20" cy="88" r="7"/>
        <path class="tbolt" transform="translate(-20 88)" d="M1 -5 L-3.5 1 H-0.5 L-1 5 L3.5 -1 H0.5 Z"/>
      </g>
    </g>
    <g id="tt2" class="hidden">
      <title id="tt2-t">Ingresso</title>
      <path class="troof" d="M2 78.5 L19.5 70 L37 78.5"/>
      <rect class="tdoor" x="5.5" y="81" width="11" height="19" rx="1.5"/>
      <circle class="tknob" cx="14" cy="91" r="1"/>
      <g class="clickable tsw-g" data-toggle="ingresso_prese">
        <circle class="tsw" cx="28" cy="90" r="6.5"/>
        <path class="tbolt" transform="translate(28 90) scale(0.93)" d="M1 -5 L-3.5 1 H-0.5 L-1 5 L3.5 -1 H0.5 Z"/>
      </g>
    </g>
    <!-- Allarme: scudo al centro del tetto, icona dall'entità -->
    <g id="g-alarm" class="clickable hidden" data-key="allarme">
      <rect class="hit" x="-9" y="-26" width="18" height="18"/>
      <path class="aico" id="alarm-ico" transform="translate(-7 -24) scale(0.5833)" d="${PDC_SHIELD}"/>
    </g>
    <g id="g-casa-t" class="clickable hidden" data-key="casa_temperatura">
      <rect class="hit" x="-14" y="-2" width="28" height="12"/>
      <text x="0" y="6" class="lbl c xs" id="t-casa-t">—</text>
    </g>
    <text x="0" y="7" class="lbl c xs" id="n-casa">Casa</text>
    <text x="0" y="22" class="val c" id="t-casa">—</text>
    <!-- Temperatura esterna: piccola icona a sinistra del tetto, sopra le linee che arrivano alla casa -->
    <g id="g-ext-h" class="clickable hidden" data-key="temperatura_esterna">
      <g transform="translate(-44.6 -45) scale(0.65)">
        <path class="ico" d="M21.5 22.5 V11.5 a2.5 2.5 0 0 1 5 0 V22.5 a4.5 4.5 0 1 1 -5 0 Z"/>
        <circle class="ico-fill" cx="24" cy="26.5" r="2"/>
      </g>
      <text x="-34" y="-28" class="tv e" id="t-ext-h">—</text>
    </g>
  </g>

  <!-- Batteria (sotto): carica e potenza dentro -->
  <g id="g-batt" class="clickable" data-key="batteria_livello|batteria_potenza">
    <rect class="bterm" x="-9" y="214" width="18" height="4" rx="1.5"/>
    <rect class="tank" x="-24" y="218" width="48" height="62" rx="10"/>
    <rect id="fill-batt" class="fill" clip-path="url(#cp-batt)" x="-24" y="280" width="48" height="0"/>
    <rect class="tank-o" x="-24" y="218" width="48" height="62" rx="10"/>
    <path class="bbolt" id="b-bolt" d="M1.5 221.5 L-3 228.5 H0 L-1.5 234 L3 226.5 H0 Z"/>
    <text x="0" y="244" class="lbl c xs halo" id="n-batteria">Batteria</text>
    <text x="0" y="261" class="mval c halo" id="t-soc"></text>
    <text x="0" y="274" class="tv c xs halo" id="t-batt">—</text>
  </g>

  <g id="g-utenze"></g>

  <line class="div" id="div-e" x1="18" y1="${PDC_EH - 1}" x2="406" y2="${PDC_EH - 1}"/>
</svg>`;

const PDC_SVG = `
<svg class="root" viewBox="0 0 420 540" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schema energia, pompa di calore e acqua sanitaria">
${PDC_SVG_ENERGY}
<svg id="sv-m" x="0" y="0" width="420" height="540" viewBox="0 0 420 540">
  <defs>
    <clipPath id="cp-boiler"><rect x="312" y="36" width="92" height="134" rx="24"/></clipPath>
    <clipPath id="cp-accu"><rect x="228" y="176" width="88" height="68" rx="16"/></clipPath>
    <clipPath id="cp-puffer"><rect x="182" y="394" width="40" height="84" rx="16"/></clipPath>
  </defs>

  <!-- ===== SEZIONE IMPIANTO ===== -->
  <text x="18" y="24" class="sec" id="n-sezione_impianto">IMPIANTO</text>
  <g id="g-ext" class="clickable" data-key="temperatura_esterna" transform="translate(140 -3)">
    <path class="ico" d="M21.5 22.5 V11.5 a2.5 2.5 0 0 1 5 0 V22.5 a4.5 4.5 0 1 1 -5 0 Z"/>
    <circle class="ico-fill" cx="24" cy="26.5" r="2"/>
    <text x="34" y="27" class="val"><tspan id="t-ext">—</tspan><tspan class="lbl" dx="5" id="n-esterno">esterno</tspan></text>
  </g>
  <text x="210" y="96" class="lbl c" id="t-empty">Scegli le entità dall'editor della card</text>

  <line class="div" id="div-a" x1="18" y1="316" x2="406" y2="316"/>

  <!-- Bollitore (ridotto): la serpentina in alto, i testi in basso -->
  <g id="g-boiler" class="clickable" data-key="acs_temperatura|acs_livello">
    <rect class="tank" x="312" y="36" width="92" height="134" rx="24"/>
    <rect id="fill-boiler" class="fill" clip-path="url(#cp-boiler)" x="312" y="170" width="92" height="0"/>
    <rect class="tank-o" x="312" y="36" width="92" height="134" rx="24"/>
    <text x="358" y="140" class="big c" id="t-boiler">—</text>
    <text x="358" y="154" class="lbl c sm" id="n-bollitore">Bollitore</text>
    <text x="358" y="66" class="lbl c sm hidden" id="t-boil-l"></text>
  </g>
  <g id="g-boil-sp" class="clickable" data-key="acs_setpoint">
    <text x="358" y="166" class="lbl c xs"><tspan id="n-setpoint">setpoint</tspan><tspan dx="4" id="t-boil-sp">—</tspan></text>
  </g>

  <!-- Pavimento: colonna a sinistra con titolo, temperature e stanze (altezza e posizione in _updateLayout) -->
  <g id="g-col">
  <g id="g-floor" class="clickable" data-key="pavimento_mandata|pavimento_ritorno|circolatore">
    <rect id="floor-box" class="tank" x="18" y="36" width="114" height="202" rx="10"/>
    <rect id="floor-out" class="tank-o" x="18" y="36" width="114" height="202" rx="10"/>
    <path class="ico" stroke-linecap="round" d="M28 44 H38 A3 3 0 0 1 38 50 H28 A3 3 0 0 0 28 56 H38"/>
  </g>
  <text x="46" y="51" class="lbl sm" id="n-pavimento">Pavimento</text>
  <g id="g-ftemps" class="clickable" data-key="pavimento_mandata|pavimento_ritorno">
    <text x="28" y="65"><tspan id="t-fm" class="tv">—</tspan><tspan class="lbl"> / </tspan><tspan id="t-fr" class="tv">—</tspan></text>
    <text x="28" y="76" class="lbl xs" id="n-pav_mr">mandata / ritorno</text>
  </g>
  </g>
  ${pdcFlow('floor')}
  <g id="g-stanze"></g>

  <!-- Gruppo centrale: pompa di calore, valvola, accumulo e locale; senza la colonna del pavimento scorre a sinistra -->
  <g id="g-mid">
    <!-- Locale caldaia: nome, temperatura e umidità, sotto l'accumulo -->
    <g id="g-locale" class="clickable hidden" data-key="locale_temperatura|locale_umidita">
      <text x="272" y="276" class="lbl c xs" id="n-locale">Locale caldaia</text>
      <g id="lc-t">
        <g transform="translate(216.3 275.55) scale(0.55)">
          <path class="ico" d="M21.5 22.5 V11.5 a2.5 2.5 0 0 1 5 0 V22.5 a4.5 4.5 0 1 1 -5 0 Z"/>
          <circle class="ico-fill" cx="24" cy="26.5" r="2"/>
        </g>
        <text x="235" y="291" class="tv" id="t-loc-t">—</text>
      </g>
      <g id="lc-h">
        <path class="hdrop" d="M285 280 C287.6 283 289 285.2 289 287.6 A4 4 0 0 1 281 287.6 C281 285.2 282.4 283 285 280 Z"/>
        <text x="292" y="291" class="tv" id="t-loc-h">—</text>
      </g>
    </g>

    <!-- Accumulo -->
    <g id="g-accu" class="clickable" data-key="accumulo_temperatura">
      <rect class="tank" x="228" y="176" width="88" height="68" rx="16"/>
      <rect id="fill-accu" class="fill" clip-path="url(#cp-accu)" x="228" y="244" width="88" height="0"/>
      <rect class="tank-o" x="228" y="176" width="88" height="68" rx="16"/>
      <text x="272" y="206" class="big c" id="t-accu">—</text>
      <text x="272" y="220" class="lbl c sm" id="n-accumulo">Accumulo</text>
    </g>
    <g id="g-accu-sp" class="clickable" data-key="accumulo_setpoint">
      <text x="272" y="232" class="lbl c xs"><tspan id="n-setpoint2">setpoint</tspan><tspan dx="4" id="t-accu-sp">—</tspan></text>
    </g>

    <!-- Tubi -->
    ${pdcFlow('s1')}
    ${pdcFlow('r2b')}
    ${pdcFlow('s3')}
    ${pdcFlow('r3')}
    <circle id="jn" class="jn" cx="300" cy="108" r="3.2"/>

    <!-- Pompa di calore (ridotta) -->
    <!-- spostata di 10 a sinistra: sui tubi in uscita c'è posto per le temperature di mandata e ritorno -->
    <g id="g-pdc" class="clickable" data-key="pdc_potenza" transform="translate(-10 0)">
      <rect class="box" x="150" y="36" width="90" height="84" rx="12"/>
      <g transform="translate(172 80) scale(.6) translate(-63 -90)">
        <circle class="ring" cx="63" cy="90" r="28"/>
        <g class="fan">
          <path class="blade" d="${PDC_BLADE}"/>
          <path class="blade" d="${PDC_BLADE}" transform="rotate(120 63 90)"/>
          <path class="blade" d="${PDC_BLADE}" transform="rotate(240 63 90)"/>
        </g>
        <circle class="hub" cx="63" cy="90" r="4"/>
      </g>
      <!-- icona della funzione attiva: riscaldamento, raffrescamento, acqua sanitaria -->
      <path class="pmi" id="pm-heat" transform="translate(229 63)" d="M0.6 -7 C1.2 -4 4.4 -2.4 4.4 1.8 A4.4 4.6 0 0 1 -4.4 1.8 C-4.4 -1 -2.6 -2.2 -2.1 -4.4 C-1.3 -2.7 -0.6 -2.2 0 -2 C0.7 -3.8 0.4 -5.4 0.6 -7 Z"/>
      <path class="pms" id="pm-cool" transform="translate(229 63)" d="M0 -7 V7 M-6.1 -3.5 L6.1 3.5 M-6.1 3.5 L6.1 -3.5 M-2 -6 L0 -4 L2 -6 M-2 6 L0 4 L2 6 M-6.2 -1.2 L-3.5 -2 L-4.2 -4.6 M6.2 1.2 L3.5 2 L4.2 4.6 M-6.2 1.2 L-3.5 2 L-4.2 4.6 M6.2 -1.2 L3.5 -2 L4.2 -4.6"/>
      <path class="pmi" id="pm-acs" transform="translate(229 63)" d="M0 -7 C2.6 -3.4 4.6 -0.8 4.6 2.2 A4.6 4.6 0 0 1 -4.6 2.2 C-4.6 -0.8 -2.6 -3.4 0 -7 Z"/>
      <line class="leg" x1="162" y1="121" x2="162" y2="127"/>
      <line class="leg" x1="228" y1="121" x2="228" y2="127"/>
      <text x="195" y="51" class="lbl c sm" id="n-pompa_di_calore">Pompa di calore</text>
      <text x="214" y="84" class="val c" id="t-pdc-pow">—</text>
      <text x="195" y="111" class="lbl c xs" id="t-pdc-mode">—</text>
    </g>

    <!-- Valvola 3 vie -->
    <g id="g-v3v" class="clickable" data-key="acs_potenza|acs_attiva">
      <path id="v-in" class="vt" d="M261 72 V84 L272 78 Z"/>
      <path id="v-acs" class="vt" d="M283 72 V84 L272 78 Z"/>
      <path id="v-imp" class="vt" d="M266 89 H278 L272 78 Z"/>
    </g>
    <text x="284" y="97" class="lbl xs" id="n-valvola_3_vie">3 vie</text>

    <!-- Temperature di mandata e ritorno sopra i tubi appena fuori dalla pompa di calore -->
    <text x="245" y="74" class="c" id="g-mand-lbl"><tspan id="t-mand" class="tv" style="font-size: 10px">—</tspan></text>
    <text x="248" y="104" class="c" id="g-rit-lbl"><tspan id="t-rit" class="tv" style="font-size: 10px">—</tspan></text>
    <!-- Temperatura davanti all'accumulo -->
    <g id="g-accu-in" class="clickable" data-key="accumulo_ingresso">
      <text x="266" y="167" class="e"><tspan class="lbl xs" id="n-ingresso_accumulo">ingresso </tspan><tspan id="t-accu-in" class="tv">—</tspan></text>
    </g>
  </g>

  <!-- Tubi da e verso il bollitore (partono dalla valvola, che può spostarsi) -->
  ${pdcFlow('coil')}
  ${pdcFlow('r2a')}

  <!-- Circuito del pavimento: dall'accumulo alla colonna a sinistra -->
  ${pdcFlow('fs')}
  ${pdcFlow('fr')}
  <g id="g-pump" class="pump clickable" data-key="circolatore">
    <circle class="pring" cx="180" cy="198" r="9"/>
    <path class="ptri" d="M184 193 L174 198 L184 203 Z"/>
  </g>
  <text x="180" y="184" class="lbl c xs" id="n-circolatore">Circolatore</text>

  <!-- ===== SEZIONE ACQUA SANITARIA ===== -->
  <text x="18" y="340" class="sec" id="n-sezione_acqua">ACQUA SANITARIA</text>
  ${pdcFlow('whot')}
  <!-- Ricircolo: pompa sulla linea che scende dal bollitore, sotto il bollitore (parte impianto) -->
  <g id="g-rpump" class="pump clickable" data-key="ricircolo">
    <rect class="box" x="322" y="190" width="72" height="32" rx="10"/>
    <circle class="pring" cx="337" cy="206" r="9"/>
    <path class="ptri" d="M332.5 202 L337 210 L341.5 202 Z"/>
    <text x="351" y="210" class="lbl xs" id="n-ricircolo">Ricircolo</text>
  </g>

  <!-- Contenuto dell'acqua spostato 44 più in alto (stesse coordinate di prima) -->
  <svg id="sv-w" x="0" y="-44" width="420" height="600" viewBox="0 0 420 600">
  ${pdcFlow('wa')}
  ${pdcFlow('wb')}
  ${pdcFlow('wout')}
  ${pdcFlow('ws')}

  <!-- Inizio della linea (contatore unico): piccolo cerchio con la goccia -->
  <g id="g-src">
    <circle class="box" cx="29" cy="436" r="11"/>
    <path class="drop" d="M29 429.5 C31.8 432.8 33.5 435.2 33.5 437.9 A4.5 4.5 0 0 1 24.5 437.9 C24.5 435.2 26.2 432.8 29 429.5 Z"/>
  </g>

  <!-- Rete -->
  <g id="g-rete">
    <rect class="box" x="12" y="402" width="42" height="68" rx="10"/>
    <path class="drop" d="M33 412 C37.5 417.5 40.5 421.5 40.5 426 A7.5 7.5 0 0 1 25.5 426 C25.5 421.5 28.5 417.5 33 412 Z"/>
    <text x="33" y="460" class="lbl c xs" id="n-rete">Rete</text>
  </g>

  <!-- Stop acqua -->
  <g id="g-stop" class="clickable" data-key="acqua_valvola|acqua_stop">
    <rect class="box" x="60" y="402" width="42" height="68" rx="10"/>
    <path class="valve" d="M72 421 L90 433 V421 L72 433 Z"/>
    <path class="stem" d="M81 427 V415 M76.5 415 H85.5"/>
    <text x="81" y="450" class="lbl c xs" id="n-stop">Stop</text>
    <text x="81" y="462" class="tv c xs" id="t-stop">—</text>
  </g>

  <!-- Contatore: nome, portata, litri di oggi, totale e valvola dentro (posizioni in _layoutMeter) -->
  <g id="g-meter" class="clickable" data-key="acqua_portata|acqua_totale|acqua_oggi">
    <circle class="box" id="m-box" cx="141" cy="450" r="34"/>
    <circle class="mring" id="m-ring" cx="141" cy="450" r="31"/>
    <text x="141" y="436" class="lbl c xs halo" id="n-contatore">Contatore</text>
    <text x="141" y="455" class="c" id="m-lpm"><tspan class="mval" id="t-lpm">—</tspan><tspan class="lbl xs" id="m-unit" dx="3">L/min</tspan></text>
    <text x="141" y="475" class="lbl c xs halo" id="t-oggi"></text>
    <text x="141" y="486" class="lbl c xs halo hidden" id="t-mtot"></text>
    <!-- valvola comandata dal contatore: toccandola si apre la valvola -->
    <g id="m-valve" class="clickable hidden" data-key="acqua_valvola|acqua_stop">
      <path class="mvalve" id="m-vico" d="M-5 -3.5 L5 3.5 V-3.5 L-5 3.5 Z"/>
      <text x="0" y="0" class="tv xs" id="t-mvalve"></text>
    </g>
  </g>

  <!-- Puffer: nome dentro -->
  <g id="g-puffer" class="clickable" data-key="puffer_livello">
    <rect class="tank" x="182" y="394" width="40" height="84" rx="16"/>
    <rect id="fill-puffer" class="fill" clip-path="url(#cp-puffer)" x="182" y="414" width="40" height="64"/>
    <rect class="tank-o" x="182" y="394" width="40" height="84" rx="16"/>
    <text x="202" y="409" class="lbl c xs halo" id="n-puffer">Puffer</text>
    <text x="202" y="448" class="lbl c xs halo hidden" id="t-puffer-l"></text>
  </g>

  <!-- Autoclave: girante, nome, stato e pressione dentro -->
  <g id="g-auto" class="clickable" data-key="autoclave_comando|autoclave_velocita|autoclave_portata|autoclave_pressione|autoclave_stato">
    <rect class="box" x="230" y="402" width="58" height="68" rx="10"/>
    <g class="imp">
      <path class="blade" d="${PDC_IMP}"/>
      <path class="blade" d="${PDC_IMP}" transform="rotate(90 259 422)"/>
      <path class="blade" d="${PDC_IMP}" transform="rotate(180 259 422)"/>
      <path class="blade" d="${PDC_IMP}" transform="rotate(270 259 422)"/>
    </g>
    <circle class="hub" cx="259" cy="422" r="2.8"/>
    <text x="259" y="446" class="lbl c xs" id="n-autoclave">Autoclave</text>
    <text x="259" y="457" class="tv c xs" id="t-ac-rpm">—</text>
    <text x="259" y="467" class="lbl c xs" id="t-ac-bar"></text>
  </g>

  <!-- Rubinetto: unica uscita, calda o fredda non si può sapere -->
  <g id="g-tap">
    <rect class="box" x="348" y="402" width="56" height="68" rx="10"/>
    <g transform="translate(376 424) scale(1.3) translate(-384.5 -470)">
      <path class="ico2" d="M375 464 V474 M375 467 H389 A5 5 0 0 1 394 472 V474 M375 471 H388 A2 2 0 0 1 390 473 V474 M383 467 V462 M380 462 H386"/>
      <path class="drip" d="M392 478 C393.5 480 394 481 394 482 A2 2 0 0 1 390 482 C390 481 390.5 480 392 478 Z"/>
    </g>
    <text x="376" y="454" class="lbl c xs" id="n-rubinetto">Acqua</text>
    <text x="376" y="465" class="tv c xs" id="t-tap"></text>
  </g>

  <!-- Pompa sentina (seconda riga): linea dal puffer, nome, stato ed energia dentro -->
  <g id="g-sentina" class="pump clickable" data-key="sentina_potenza|sentina_energia|sentina_stato">
    <rect class="box" x="38" y="490" width="124" height="44" rx="10"/>
    <circle class="pring" cx="57" cy="512" r="9"/>
    <path class="ptri" d="M52.5 515 L57 507 L61.5 515 Z"/>
    <text x="73" y="504" class="lbl xs" id="n-sentina">Pompa sentina</text>
    <text x="73" y="517" class="tv xs" id="t-sent">—</text>
    <text x="73" y="528" class="lbl xs" id="t-sent-kwh"></text>
  </g>
  </svg>
</svg>
</svg>`;

const PDC_CSS = `
  :host {
    --pdc-bg: var(--ha-card-background, var(--card-background-color, #1c1c1c));
    --pdc-idle: var(--disabled-text-color, #6f7378);
  }
  ha-card { padding: 12px 10px 8px; overflow: hidden; }
  .wrap { width: 100%; position: relative; }
  svg.root { display: block; width: 100%; height: auto; font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, sans-serif)); }
  .clickable { cursor: pointer; }
  .clickable:focus { outline: none; }
  .clickable:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
  .hidden { display: none; }
  /* conferma delle prese: riquadro in basso nella card */
  .confirm { position: absolute; left: 4px; right: 4px; bottom: 4px; z-index: 2; display: flex; align-items: center; gap: 8px; padding: 8px 12px;
    border-radius: 12px; border: 1px solid var(--divider-color, #444); background: var(--card-background-color, var(--pdc-bg));
    box-shadow: 0 2px 10px rgba(0, 0, 0, .45); color: var(--primary-text-color); font: 14px/1.3 var(--ha-font-family-body, Roboto, sans-serif); }
  .confirm.hidden { display: none; }
  .confirm .q { flex: 1; }
  .confirm button { font: inherit; min-height: 36px; padding: 6px 16px; border-radius: 8px; border: 1px solid var(--divider-color, #555);
    background: transparent; color: var(--primary-text-color); cursor: pointer; }
  .confirm button.yes { background: var(--primary-color, #03a9f4); border-color: transparent; color: var(--text-primary-color, #fff); }
  /* card fuori dallo schermo: animazioni in pausa */
  :host([fuori-vista]) svg.root * { animation-play-state: paused !important; }

  .val  { fill: var(--primary-text-color); font-size: 13px; font-weight: 600; }
  .big  { fill: var(--primary-text-color); font-size: 19px; font-weight: 600; }
  .mval { fill: var(--primary-text-color); font-size: 15px; font-weight: 600; }
  .lbl  { fill: var(--secondary-text-color); font-size: 10.5px; font-weight: 400; }
  .sm   { font-size: 10px; }
  .xs   { font-size: 9.5px; }
  .sec  { fill: var(--secondary-text-color); font-size: 10px; font-weight: 600; letter-spacing: 1.4px; }
  .tv   { font-size: 11px; font-weight: 600; fill: var(--primary-text-color); }
  .sdot { fill: var(--pdc-idle); }
  .sdot.open { animation: pdc-room 1.2s ease-in-out infinite; }
  @keyframes pdc-room { 50% { opacity: .15; } }
  .c { text-anchor: middle; }
  .e { text-anchor: end; }

  .box    { fill: var(--pdc-bg); stroke: var(--c, var(--pdc-idle)); stroke-width: 1.4; transition: stroke .5s; }
  .ring   { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 0.98; opacity: .55; }
  .blade  { fill: var(--c, var(--pdc-idle)); fill-opacity: .28; stroke: var(--c, var(--pdc-idle)); stroke-width: 0.98; stroke-linejoin: round; }
  .hub    { fill: var(--c, var(--pdc-idle)); }
  .leg    { stroke: var(--c, var(--pdc-idle)); stroke-width: 1.75; stroke-linecap: round; }
  .fan    { transform-box: view-box; transform-origin: 63px 90px; }
  .run .fan { animation: pdc-spin 1s linear infinite; }
  .imp      { transform-box: view-box; transform-origin: 259px 422px; }
  .run .imp { animation: pdc-spin var(--spin, .6s) linear infinite; }
  #fill-puffer { fill: var(--c, var(--pdc-idle)); fill-opacity: .18; }
  .fill { transition: y .8s, height .8s; }

  .tank   { fill: var(--pdc-bg); }
  .tank-o { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.4; transition: stroke .5s; }
  .fill   { fill: var(--pdc-idle); fill-opacity: .22; }

  .vt      { fill: var(--pdc-bg); stroke: var(--c, var(--pdc-idle)); stroke-width: 1.12; stroke-linejoin: round; }
  .vt.open { fill: var(--c, var(--pdc-idle)); }

  .pring { fill: var(--pdc-bg); stroke: var(--c, var(--pdc-idle)); stroke-width: 1.4; }
  .ptri  { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.05; stroke-linejoin: round; }
  .run .ptri  { fill: var(--c); }
  .run .pring { animation: pdc-pulse 1.6s ease-in-out infinite; }

  .ico      { fill: none; stroke: var(--c, var(--secondary-text-color)); stroke-width: 0.98; }
  .ico-fill { fill: var(--c, var(--secondary-text-color)); }
  .hdrop    { fill: #72b3d0; fill-opacity: .35; stroke: #72b3d0; stroke-width: 0.84; stroke-linejoin: round; }
  .ico2     { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.12; stroke-linecap: round; stroke-linejoin: round; }
  .drop     { fill: var(--c, var(--pdc-idle)); fill-opacity: .35; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.05; }
  .drip     { fill: var(--c, var(--pdc-idle)); opacity: 0; transition: opacity .4s; }
  .run .drip { opacity: 1; }
  .valve    { fill: var(--c, var(--pdc-idle)); fill-opacity: 1; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.05; stroke-linejoin: round; }
  .stem     { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.12; stroke-linecap: round; }
  .mring    { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 0.7; stroke-dasharray: 2 3; opacity: .6; }
  .mvalve   { fill: var(--v, var(--pdc-idle)); stroke: var(--v, var(--pdc-idle)); stroke-width: 0.84; stroke-linejoin: round; }
  .div      { stroke: var(--divider-color, rgba(127,127,127,.25)); stroke-width: 1; }
  .jn       { fill: var(--c, var(--pdc-idle)); }
  .panel    { fill: var(--c, var(--pdc-idle)); fill-opacity: .18; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.12; stroke-linejoin: round; }
  .bolt     { fill: var(--c, var(--pdc-idle)); fill-opacity: .3; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.05; stroke-linejoin: round; }
  .bterm    { fill: var(--c, var(--pdc-idle)); }
  #fill-batt { fill-opacity: .4; }
  .ubox { fill: var(--pdc-bg); stroke: var(--c, var(--pdc-idle)); stroke-width: 1.4; transition: stroke .5s; }
  .pgrid { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 0.84; opacity: .8; }
  .sunc  { fill: var(--c, var(--pdc-idle)); fill-opacity: .35; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.05; transition: fill-opacity .5s; }
  .rays  { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.26; stroke-linecap: round; opacity: .35;
           transform-box: fill-box; transform-origin: center; transition: opacity .5s; }
  .thin .pipe { stroke-width: 0.98; }
  .halo { paint-order: stroke; stroke: var(--pdc-bg); stroke-width: 3px; stroke-linejoin: round; }
  .hit  { fill: transparent; stroke: none; }
  .gwire { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 0.91; stroke-linecap: round; stroke-dasharray: 3 4; opacity: .5; }
  .run .gwire { opacity: 1; animation: pdc-wire .7s linear infinite; }
  .gspark { fill: var(--c, var(--pdc-idle)); opacity: 0; }
  .run .gspark { animation: pdc-blink 1.1s ease-in-out infinite; }
  @keyframes pdc-wire  { to { stroke-dashoffset: -7; } }
  @keyframes pdc-blink { 0%, 100% { opacity: .15; } 50% { opacity: 1; } }
  .run .rays { opacity: 1; animation: pdc-spin 14s linear infinite; }
  .run .sunc { fill-opacity: .8; }
  .moon  { fill: var(--c, #b4b8d2); fill-opacity: .3; stroke: var(--c, #b4b8d2); stroke-width: 1.05; stroke-linejoin: round; }
  .star  { fill: none; stroke: var(--c, #b4b8d2); stroke-width: 0.77; stroke-linecap: round; opacity: .8; }
  .cloud { fill: var(--c, #96a1a7); fill-opacity: .22; stroke: var(--c, #96a1a7); stroke-width: 1.05; stroke-linejoin: round; }
  .rain  { fill: none; stroke: #72b3d0; stroke-width: 1.05; stroke-linecap: round; }
  .snow  { fill: none; stroke: #bfd7e8; stroke-width: 1.82; stroke-linecap: round; }
  .isym  { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.05; stroke-linecap: round; stroke-linejoin: round; }
  .tower { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.12; stroke-linecap: round; stroke-linejoin: round; }
  .ins   { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.82; stroke-linecap: round; }
  .roof  { fill: var(--c, var(--pdc-idle)); fill-opacity: .28; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.12; stroke-linejoin: round; }
  .win   { fill: var(--c, var(--pdc-idle)); fill-opacity: 0; stroke: var(--c, var(--pdc-idle)); stroke-width: 0.84; transition: fill-opacity .5s; }
  .run .win { fill-opacity: .7; }
  .pmi  { fill: var(--c, var(--pdc-idle)); }
  .pms  { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 0.98; stroke-linecap: round; stroke-linejoin: round; }
  .pmi.dim, .pms.dim { opacity: .4; }
  .bbolt { fill: var(--c, var(--pdc-idle)); fill-opacity: .9; opacity: 0; transition: opacity .4s; }
  .bbolt.on { opacity: 1; }
  .flow.thin { transition: opacity .4s; }
  .flow.thin:not(.on) { opacity: 0; }
  .uico { fill: var(--c, var(--pdc-idle)); }
  .aico { fill: var(--c, var(--pdc-idle)); }
  .gpost { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 2.1; stroke-linecap: round; }
  .gbars { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.12; stroke-linejoin: round; stroke-linecap: round; }
  .lamp  { fill: var(--l, none); stroke: var(--l, var(--pdc-idle)); stroke-width: 0.98; }
  .lrays { fill: none; stroke: var(--l, transparent); stroke-width: 0.91; stroke-linecap: round; opacity: 0; }
  #gate-lamp.on .lrays { opacity: 1; }
  #gate-lamp.on .lamp { filter: drop-shadow(0 0 3px #d6be72); }
  .troof { fill: none; stroke: var(--pdc-idle); stroke-width: 2.45; stroke-linecap: round; stroke-linejoin: round; }
  .tpost { fill: none; stroke: var(--pdc-idle); stroke-width: 1.68; stroke-linecap: round; }
  .tdoor { fill: none; stroke: var(--pdc-idle); stroke-width: 1.12; }
  .tknob { fill: var(--pdc-idle); }
  .tsw-g { cursor: pointer; }
  #g-ups { --u: #659d67; }
  .ubody { fill: var(--pdc-bg); stroke: var(--u); stroke-width: 0.98; }
  .ufill { fill: var(--u); }
  .utrack { fill: var(--u); opacity: .25; }
  .utxt { fill: var(--u); font-size: 6.5px; font-weight: 700; letter-spacing: .4px; text-anchor: middle; }
  #t-ups { fill: var(--u); }
  #g-ups.low #ups-ico, #g-ups.low #t-ups { animation: pdc-ublink 1s ease-in-out infinite; }
  @keyframes pdc-ublink { 50% { opacity: .2; } }
  .tsw   { fill: var(--s, transparent); fill-opacity: .25; stroke: var(--s, var(--pdc-idle)); stroke-width: 1.05; }
  .tbolt { fill: var(--s, var(--pdc-idle)); }
  #g-alarm.trig .aico { animation: pdc-trig 1s steps(2, start) infinite; }
  @keyframes pdc-trig { to { opacity: .2; } }

  .flow .pipe { fill: none; stroke: var(--c, var(--pdc-idle)); stroke-width: 1.54; stroke-linejoin: round; opacity: .3; transition: opacity .5s, stroke .5s; }
  .flow.on .pipe { opacity: .9; }
  /* .dots è solo il percorso (invisibile) che i triangolini seguono */
  .flow .dots { fill: none; stroke: none; }
  .flow .tri  { fill: var(--c, var(--pdc-idle)); opacity: 0; transition: opacity .4s; }
  .flow.on .tri { opacity: 1; }

  @keyframes pdc-spin  { to { transform: rotate(360deg); } }
  @keyframes pdc-pulse { 0%, 100% { stroke-width: 1.4; } 50% { stroke-width: 2.8; } }

  /* "Riduci animazioni" del sistema: animazioni ferme, salvo "animazioni_sempre: true" */
  @media (prefers-reduced-motion: reduce) {
    :host(:not([anim-sempre])) .run .fan,
    :host(:not([anim-sempre])) .run .imp,
    :host(:not([anim-sempre])) .run .pring,
    :host(:not([anim-sempre])) .run .rays,
    :host(:not([anim-sempre])) .run .gwire,
    :host(:not([anim-sempre])) .run .gspark,
    :host(:not([anim-sempre])) #g-ups.low #ups-ico,
    :host(:not([anim-sempre])) #g-ups.low #t-ups { animation: none; }
    /* testina aperta senza animazione: il pallino ha un anello */
    :host(:not([anim-sempre])) .sdot.open { animation: none; stroke: var(--primary-text-color, #e1e1e1); stroke-width: 1.12; }
  }
`;

class PdcFlowCard extends HTMLElement {
  setConfig(config) {
    if (!config || typeof config !== 'object') throw new Error('pdc-flow-card: configurazione non valida');
    this._config = { soglia_pdc: 0.1, soglia_acs: 0.1, soglia_energia: 0, ...config, entities: { ...(config.entities || {}) } };
    this.toggleAttribute('anim-sempre', config.animazioni_sempre === true);
    // Esempio: solo finché non c'è nessuna entità impostata
    this._demo = config.demo === true && !PDC_ENTITY_KEYS.some((k) => this._config.entities[k]) && !pdcUtenze(config).length && !pdcStanze(config).length;
    if (this._demo) {
      this._config.entities = { ...PDC_DEMO_ENT };
      this._config.utenze = PDC_DEMO_UTENZE;
      this._config.stanze = PDC_DEMO_STANZE;
    }
    // "gateway_stato_rete" (v0.14.0) = "rete_stato"
    if (this._config.entities.gateway_stato_rete && !this._config.entities.rete_stato) {
      this._config.entities.rete_stato = this._config.entities.gateway_stato_rete;
    }
    this._utenze = pdcUtenze(this._config);
    this._stanze = pdcStanze(this._config);
    // con una nuova configurazione i litri di oggi vanno ricalcolati
    this._oggi = this._oggiTs = undefined;
    const ids = Object.values(this._config.entities).flat().concat(this._utenze.map((u) => u.entity), this._stanze.map((s) => s.entity), this._stanze.map((s) => s.aperto), 'sun.sun');
    this._watch = [...new Set(ids.filter(Boolean))];
    this._built = false;
    if (this._rawHass) this.hass = this._rawHass;
  }

  set hass(hass) {
    this._rawHass = hass;
    this._hass = this._demo ? { ...hass, states: PDC_DEMO_STATES } : hass;
    this._render();
  }

  // Home Assistant chiama "set hass" a ogni cambio di qualsiasi entità: si ridisegna solo se è cambiato
  // qualcosa che la card usa (gli oggetti di stato vengono sostituiti, non modificati)
  _signature() {
    const h = this._hass;
    return [h.locale, h.language, h.config && h.config.time_zone, h.themes, ...this._watch.map((id) => h.states[id])];
  }

  getCardSize() {
    return Math.max(3, Math.round((this._vbH || 540) / 60));
  }

  // Dashboard a sezioni: tutta la larghezza (12 colonne), altezza secondo il disegno
  getGridOptions() {
    return { columns: 12, rows: 'auto', min_columns: 6 };
  }

  static getStubConfig() {
    return { demo: true, entities: {} };
  }

  static getConfigElement() {
    return document.createElement('pdc-flow-card-editor');
  }

  // ---------- rendering ----------
  _render() {
    if (!this._config || !this._hass) return;
    // cambiando la lingua i nomi predefiniti vanno riscritti: si ricostruisce il disegno
    const lang = pdcLang(this._config, this._hass);
    if (this._lang !== lang) {
      this._lang = lang;
      this._built = false;
    }
    if (!this._built) this._build();
    const sig = this._signature();
    const now = Date.now();
    // almeno una volta al minuto comunque: sentina, notte e litri di oggi dipendono anche dall'ora
    const same = this._seen && now - this._seenAt < 60000 && sig.length === this._seen.length && sig.every((v, i) => v === this._seen[i]);
    if (same) return;
    this._update();
    this._seen = sig;
    this._seenAt = now;
  }

  _build() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this._closeConfirm();
    this.shadowRoot.innerHTML =
      `<style>${PDC_CSS}</style><ha-card><div class="wrap" id="wrap">${PDC_SVG}` +
      '<div class="confirm hidden" id="cf-box" role="alertdialog" aria-labelledby="cf-q"><span class="q" id="cf-q"></span>' +
      '<button type="button" class="no" id="cf-no"></button><button type="button" class="yes" id="cf-yes"></button></div></div></ha-card>';
    // il titolo si imposta come proprietà, mai dentro il testo HTML
    if (this._config.title) this.shadowRoot.querySelector('ha-card').header = String(this._config.title);
    this._buildUtenze();
    this._buildStanze();
    this._els = {};
    this.shadowRoot.querySelectorAll('[id]').forEach((el) => (this._els[el.id] = el));
    this._svg = this.shadowRoot.querySelector('svg');
    // Il disegno è nuovo: vanno azzerate tutte le memorie di ciò che era già stato applicato a quello vecchio
    this._eH = this._vbH = this._mUp = this._wUp = this._wHdr = undefined;
    this._layKey = this._merge = this._ws = this._r2b = this._geo = undefined;
    this._dx = this._floorKey = undefined;
    this._extHdr = this._extW = this._alarmIcon = this._seen = undefined;
    this._svg.addEventListener('click', (ev) => this._click(ev));
    // tastiera: gli elementi che si toccano si raggiungono con Tab e si attivano con Invio o Spazio
    this._svg.querySelectorAll('[data-key],[data-entity],[data-toggle]').forEach((el) => {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
    });
    this._svg.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      ev.preventDefault();
      this._activate(ev.composedPath());
    });
    this._els['cf-yes'].addEventListener('click', () => {
      const yes = this._cfYes;
      this._closeConfirm();
      if (yes) yes();
    });
    this._els['cf-no'].addEventListener('click', () => this._closeConfirm());
    this._els['cf-box'].addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') this._closeConfirm();
    });
    this._observe();
    this._applyNames();
    this._built = true;
  }

  // Fuori dallo schermo le animazioni si fermano (attributo "fuori-vista" sull'host): meno lavoro e meno batteria
  _observe() {
    if (this._io) this._io.disconnect();
    if (typeof IntersectionObserver === 'undefined' || !this._els || !this._els.wrap) return;
    this._io = new IntersectionObserver((entries) => {
      const last = entries[entries.length - 1];
      this.toggleAttribute('fuori-vista', !last.isIntersecting);
    });
    this._io.observe(this._els.wrap);
  }

  connectedCallback() {
    if (this._built) this._observe();
  }

  disconnectedCallback() {
    this._closeConfirm();
    if (this._io) this._io.disconnect();
    this.removeAttribute('fuori-vista');
  }

  // Una riga per utenza: icona, nome, valore e i pallini dalla casa all'utenza
  _buildUtenze() {
    const U = PDC_U;
    const NS = 'http://www.w3.org/2000/svg';
    const rows = this.shadowRoot.getElementById('g-utenze');
    const flows = this.shadowRoot.getElementById('g-uflows');
    const mk = (tag, attrs, parent) => {
      const el = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      parent.appendChild(el);
      return el;
    };
    this._utenze.forEach((u, i) => {
      // linea dalla casa all'utenza: ognuna ha la sua, così ognuna ha la sua velocità
      const f = mk('g', { id: `f-u${i}`, class: 'flow thin' }, flows);
      mk('path', { class: 'pipe', d: '' }, f);
      mk('path', { class: 'dots', d: '' }, f);
      const g = mk('g', { id: `u${i}`, class: 'clickable', 'data-entity': u.entity }, rows);
      mk('rect', { class: 'ubox', x: U.left, y: -U.h / 2, width: U.w, height: U.h, rx: U.h / 2 }, g);
      const k = 0.65;
      const ico = mk('path', { id: `u${i}-ico`, class: 'uico', d: PDC_ICON_FALLBACK, transform: `translate(${U.icon - 12 * k} ${-12 * k}) scale(${k})` }, g);
      const n = mk('text', { id: `u${i}-n`, class: 'lbl xs', x: U.text, y: -2 }, g);
      mk('text', { id: `u${i}-v`, class: 'tv xs', x: U.text, y: 11 }, g);
      const st = this._hass && this._hass.states[u.entity];
      let name = u.nome !== undefined && u.nome !== null ? String(u.nome) : (st && st.attributes.friendly_name) || u.entity;
      if (name.length > 14) name = name.slice(0, 13) + '…';
      n.textContent = name;
      const icon = u.icona || (st && st.attributes.icon);
      if (icon) pdcLoadIcon(icon).then((d) => d && ico.setAttribute('d', d));
    });
  }

  // Una riga per stanza nella colonna del pavimento: pallino, nome e temperatura (posizione in _layoutFloor)
  _buildStanze() {
    const NS = 'http://www.w3.org/2000/svg';
    const host = this.shadowRoot.getElementById('g-stanze');
    const F = PDC_FLOOR;
    const mk = (tag, attrs, parent) => {
      const el = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      parent.appendChild(el);
      return el;
    };
    this._stanze.forEach((s, i) => {
      const g = mk('g', { id: `s${i}`, class: 'clickable hidden', 'data-entity': s.entity }, host);
      mk('rect', { class: 'hit', x: F.x + 2, y: 0, width: F.w - 4, height: F.rowH }, g);
      if (i) mk('line', { class: 'div', x1: F.x + 8, y1: 0, x2: F.x + F.w - 8, y2: 0 }, g);
      mk('circle', { id: `s${i}-d`, class: 'sdot', cx: F.x + 14, cy: F.rowH / 2, r: 3.5 }, g);
      const n = mk('text', { id: `s${i}-n`, class: 'lbl xs', x: F.x + 24, y: F.rowH / 2 + 3.5 }, g);
      mk('text', { id: `s${i}-v`, class: 'tv e', x: F.x + F.w - 8, y: F.rowH / 2 + 4 }, g);
      const st = this._hass && this._hass.states[s.entity];
      let name = s.nome !== undefined && s.nome !== null ? String(s.nome) : (st && st.attributes.friendly_name) || s.entity;
      if (name.length > 11) name = name.slice(0, 10) + '…';
      n.textContent = name;
    });
  }

  // Nomi personalizzati (sezione "nomi:")
  // Testi della lingua in uso
  get _t() {
    return PDC_TXT[this._lang] || PDC_TXT.it;
  }

  // Nome di un componente: quello scelto in "nomi:", altrimenti il predefinito della lingua (stringa vuota = nessuna scritta)
  _nome(k) {
    const custom = this._config.nomi && typeof this._config.nomi === 'object' ? this._config.nomi : {};
    const v = custom[k];
    return v === undefined || v === null ? (PDC_NOMI_LANG[this._lang] || PDC_NOMI)[k] : String(v);
  }

  _applyNames() {
    const custom = this._config.nomi && typeof this._config.nomi === 'object' ? this._config.nomi : {};
    for (const k of Object.keys(custom)) {
      if (!(k in PDC_NOMI)) console.warn(`pdc-flow-card: nome "${k}" non riconosciuto. Chiavi valide: ${Object.keys(PDC_NOMI).join(', ')}`);
    }
    // Chiave assente = nome predefinito; stringa vuota = nessuna scritta
    const n = {};
    for (const k of Object.keys(PDC_NOMI)) n[k] = this._nome(k);
    if (this._els['t-empty']) this._els['t-empty'].textContent = this._t.empty;
    for (const k of Object.keys(n)) {
      const el = this._els['n-' + k];
      if (!el) continue;
      let t = n[k];
      if (k.startsWith('sezione_')) t = t.toUpperCase();
      if (k === 'mandata' || k === 'ritorno' || k === 'ingresso_accumulo') t = t ? t + ' ' : '';
      el.textContent = t;
    }
    if (this._els['n-pav_mr']) this._els['n-pav_mr'].textContent = [n.mandata, n.ritorno].filter(Boolean).join(' / ');
    if (this._els['n-setpoint2']) this._els['n-setpoint2'].textContent = n.setpoint;
    for (const id of ['t-boil-sp', 't-accu-sp']) if (this._els[id]) this._els[id].setAttribute('dx', n.setpoint ? '4' : '0');
  }

  _click(ev) {
    this._activate(ev.composedPath());
  }

  // Tocco o tastiera (Invio, Spazio) su un elemento: path = elementi dal bersaglio verso la radice
  _activate(path) {
    if (this._demo) return;
    // pulsanti delle prese: accendono e spengono direttamente
    const tg = path.find((n) => n.getAttribute && n.getAttribute('data-toggle'));
    if (tg) {
      this._toggle(this._ids(tg.getAttribute('data-toggle'))[0]);
      return;
    }
    const node = path.find((n) => n.getAttribute && (n.getAttribute('data-key') || n.getAttribute('data-entity')));
    if (!node) return;
    let id = node.getAttribute('data-entity');
    if (!id) {
      const key = node.getAttribute('data-key').split('|').find((k) => this._ids(k).length);
      id = key ? this._ids(key)[0] : null;
    }
    if (id) this._moreInfo(id);
  }

  // Un tocco comanda solo interruttori e luci; per le altre entità si apre il dettaglio
  _toggle(id) {
    if (!id) return;
    if (!PDC_TOGGLE_DOMAINS.includes(String(id).split('.')[0])) {
      this._moreInfo(id);
      return;
    }
    if (!this._config.conferma_prese) {
      this._doToggle(id);
      return;
    }
    // la conferma è un riquadro dentro la card: window.confirm non è affidabile nelle app per telefono
    const st = this._hass && this._hass.states[id];
    const name = (st && st.attributes && st.attributes.friendly_name) || id;
    this._askConfirm((st && st.state === 'on' ? this._t.confirmOff : this._t.confirmOn)(name), () => this._doToggle(id));
  }

  _doToggle(id) {
    if (this._hass && typeof this._hass.callService === 'function') this._hass.callService('homeassistant', 'toggle', { entity_id: id });
  }

  // Riquadro "Sì / No" in basso nella card; si chiude da solo dopo 10 secondi
  _askConfirm(text, onYes) {
    const box = this._els['cf-box'];
    if (!box) return;
    this._els['cf-q'].textContent = text;
    this._els['cf-yes'].textContent = this._t.yes;
    this._els['cf-no'].textContent = this._t.no;
    this._cfYes = onYes;
    box.classList.remove('hidden');
    clearTimeout(this._cfTimer);
    this._cfTimer = setTimeout(() => this._closeConfirm(), 10000);
    this._els['cf-no'].focus();
  }

  _closeConfirm() {
    clearTimeout(this._cfTimer);
    this._cfYes = null;
    if (this._els && this._els['cf-box']) this._els['cf-box'].classList.add('hidden');
  }

  _moreInfo(id) {
    const e = new Event('hass-more-info', { bubbles: true, composed: true });
    e.detail = { entityId: id };
    this.dispatchEvent(e);
  }


  // Autoclave bloccata: dal comando (select/switch) o dallo stato della pompa
  _acBlocked() {
    const c = this._config;
    const s = this._st('autoclave_comando');
    if (s) {
      const dom = s.entity_id ? s.entity_id.split('.')[0] : String(this._ids('autoclave_comando')[0]).split('.')[0];
      const st = String(s.state);
      if (dom === 'select') {
        if (st === (c.autoclave_opzione_blocca || 'Disabilita')) return true;
        if (st === (c.autoclave_opzione_sblocca || 'Abilita')) return false;
      } else if (st === 'off') return true;
      else if (st === 'on') return false;
    }
    const ps = this._st('autoclave_stato');
    return !!(ps && /disab/i.test(String(ps.state)));
  }

  // ---------- lettura stati ----------
  _ids(key) {
    const v = this._config.entities[key];
    if (!v) return [];
    return [].concat(v).filter(Boolean);
  }

  _has(key) {
    return this._ids(key).length > 0;
  }

  _st(key) {
    const id = this._ids(key)[0];
    return id ? this._hass.states[id] : undefined;
  }

  _num(key) {
    const s = this._st(key);
    if (!s) return null;
    const v = parseFloat(s.state);
    return isNaN(v) ? null : v;
  }

  // Setpoint: da un climate/water_heater (attributo temperature) o da un sensore numerico
  _setpoint(key) {
    const s = this._st(key);
    if (!s) return null;
    const id = s.entity_id || this._ids(key)[0] || '';
    const dom = id.split('.')[0];
    let v = ['climate', 'water_heater'].includes(dom) ? s.attributes.temperature : s.state;
    v = parseFloat(v);
    return isNaN(v) ? null : v;
  }

  _on(key) {
    return this._isOn(this._st(key));
  }

  // true / false / null (assente o non disponibile) dallo stato di un'entità
  _isOn(s) {
    if (!s) return null;
    const st = String(s.state).toLowerCase();
    if (['unavailable', 'unknown', 'none', ''].includes(st)) return null;
    if (['on', 'open', 'opening', 'true', 'heat', 'heating', 'cool', 'cooling', 'active', 'running'].includes(st)) return true;
    const n = parseFloat(st);
    if (!isNaN(n)) return n > 0;
    return false;
  }

  _kw(key) {
    let tot = null;
    for (const id of this._ids(key)) {
      const s = this._hass.states[id];
      if (!s) continue;
      let v = parseFloat(s.state);
      if (isNaN(v)) continue;
      const u = String(s.attributes.unit_of_measurement || 'kW');
      if (u === 'W') v /= 1000;
      else if (u === 'MW') v *= 1000;
      else if (u !== 'kW') {
        // unità che non è una potenza: il valore si legge comunque come kW, ma si avvisa una volta sola
        if (!this._unitWarned) this._unitWarned = new Set();
        if (!this._unitWarned.has(id)) {
          this._unitWarned.add(id);
          console.warn(`pdc-flow-card: ${id} ha unità "${u}", non W, kW o MW: il valore è letto come kW`);
        }
      }
      tot = (tot || 0) + v;
    }
    return tot;
  }

  _lpm(key) {
    const s = this._st(key);
    if (!s) return null;
    let v = parseFloat(s.state);
    if (isNaN(v)) return null;
    const forced = this._config.acqua_portata_unita;
    const u = String((forced && forced !== 'auto' ? forced : null) || s.attributes.unit_of_measurement || 'L/min')
      .toLowerCase()
      .replace(/\s/g, '');
    if (u === 'l/h') v /= 60;
    else if (u === 'l/s') v *= 60;
    else if (u === 'gal/h') v = (v * 3.78541) / 60;
    else if (u === 'gal/min') v *= 3.78541;
    else if (u === 'm³/h' || u === 'm3/h') v = (v * 1000) / 60;
    else if (u === 'm³/min' || u === 'm3/min') v *= 1000;
    return Math.max(0, v);
  }

  // Temperatura esterna: in alto a sinistra della parte energia (dopo il titolo, se il titolo è visibile);
  // senza la parte energia resta nel titolo dell'impianto
  _placeExt(inEnergy) {
    const g = this._els['g-ext'];
    const host = this._els[inEnergy ? 'sv-e' : 'sv-m'];
    if (!g || !host) return;
    if (g.parentNode !== host) host.appendChild(g);
    let tr = 'translate(140 -3)';
    if (inEnergy) {
      const h = this._els['n-sezione_energia'];
      const txt = h ? h.textContent : '';
      if (this._extHdr !== txt || !this._extW) {
        let w = 0;
        try {
          w = txt ? h.getComputedTextLength() : 0;
        } catch (e) {
          w = 0;
        }
        if (txt && !w) w = txt.length * 7.6; // titolo non ancora disegnato: larghezza stimata
        this._extW = txt ? 18 + w + 12 : 18;
        this._extHdr = txt;
      }
      // l'icona del termometro inizia a x 19.5 nel gruppo
      tr = `translate(${(this._extW - 19.5).toFixed(1)} -3)`;
    }
    if (g.getAttribute('transform') !== tr) g.setAttribute('transform', tr);
  }

  // Contatore: piccolo (r 34, accanto a rete e stop) oppure più grande (r 42) con totale e valvola dentro
  _layoutMeter(merge) {
    const cx = merge ? 100 : 141;
    const cy = 436;
    const r = merge ? 45 : 34;
    const set = (id, attrs) => {
      const el = this._els[id];
      if (el) for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    };
    set('m-box', { cx, cy, r });
    set('m-ring', { cx, cy, r: r - 3 });
    // righe: nome, portata con unità, litri di oggi, totale, valvola
    const dy = merge ? { n: -25, v: -7, o: 7, t: 19 } : { n: -13, v: 5, o: 19, t: 31 };
    set('n-contatore', { x: cx, y: cy + dy.n });
    set('m-lpm', { x: cx, y: cy + dy.v });
    set('t-oggi', { x: cx, y: cy + dy.o });
    set('t-mtot', { x: cx, y: cy + dy.t });
    // valvola in basso: icona e "aperta/chiusa", centrate
    set('m-vico', { transform: `translate(${cx - 17} ${cy + 27.5})` });
    set('t-mvalve', { x: cx - 9, y: cy + 31 });
    // la linea dell'acqua entra dal bordo sinistro (senza icona della rete) oppure dall'icona della rete
    const wa = merge ? 'M29 436 H202' : PDC_FLOWS.wa;
    this._els['f-wa'].querySelectorAll('path').forEach((p) => p.setAttribute('d', wa));
  }

  // Ora (hh:mm) come nel profilo utente di HA: lingua, 12/24 ore e fuso del server se scelto
  _time(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    const loc = this._hass.locale || {};
    const o = { hour: '2-digit', minute: '2-digit' };
    if (loc.time_zone === 'server' && this._hass.config && this._hass.config.time_zone) o.timeZone = this._hass.config.time_zone;
    if (loc.time_format === '12') o.hour12 = true;
    else if (loc.time_format === '24') o.hour12 = false;
    try {
      return d.toLocaleTimeString(loc.language || this._hass.language || 'it', o);
    } catch (e) {
      return d.toTimeString().slice(0, 5);
    }
  }

  // Formato dei numeri come nel profilo utente di HA
  _numberLocale() {
    const loc = this._hass.locale || {};
    const lang = loc.language || this._hass.language || 'it';
    switch (loc.number_format) {
      case 'comma_decimal': return ['en-US', {}];
      case 'decimal_comma': return ['de', {}];
      case 'space_comma': return ['fr', {}];
      case 'system': return [undefined, {}];
      case 'none': return ['en-US', { useGrouping: false }];
      default: return [lang, {}];
    }
  }

  // ---------- helper grafici ----------
  _flow(id, on, color, dur, rev = false) {
    const g = this._els['f-' + id];
    if (!g) return;
    g.classList.toggle('on', !!on);
    g.classList.toggle('rev', !!rev);
    if (color) g.style.setProperty('--c', color);
    else g.style.removeProperty('--c');
    this._tris(g, on, Math.round(dur * 20) / 10, rev);
  }

  // Triangolini che scorrono lungo il percorso del flusso (uno ogni ~52 unità; un tratto di 52 dura "dur" secondi).
  // Con "riduci animazioni" (senza animazioni_sempre) restano fermi, ma indicano comunque la direzione.
  _tris(g, on, dur, rev) {
    const path = g.querySelector('.dots');
    if (!path) return;
    const d = path.getAttribute('d') || '';
    const anim = this.hasAttribute('anim-sempre') || !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const key = on && d ? [d, dur, rev ? 1 : 0, anim ? 1 : 0].join('|') : 'off';
    if (g._tk === key) return;
    let tg = g._tg;
    if (!tg) {
      tg = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.appendChild(tg);
      g._tg = tg;
    }
    if (key === 'off') {
      g._tk = key;
      return; // i triangoli restano dove sono e svaniscono (opacità) senza la classe "on"
    }
    let len = 0;
    try { len = path.getTotalLength(); } catch (e) { len = 0; }
    if (!(len > 0)) return; // riprova al prossimo aggiornamento
    g._tk = key;
    tg.textContent = '';
    const NS = 'http://www.w3.org/2000/svg';
    const n = Math.max(1, Math.round(len / 52));
    const step = len / n;
    const T = Math.max(0.2, dur * len / 52);
    const pts = g.classList.contains('thin') ? '2.6,0 -2.2,-2.3 -2.2,2.3' : '3.4,0 -2.8,-3 -2.8,3';
    for (let i = 0; i < n; i++) {
      const t = document.createElementNS(NS, 'polygon');
      t.setAttribute('class', 'tri');
      t.setAttribute('points', pts);
      if (anim) {
        const m = document.createElementNS(NS, 'animateMotion');
        m.setAttribute('path', d);
        m.setAttribute('dur', T.toFixed(2) + 's');
        m.setAttribute('begin', (-(i * T) / n).toFixed(2) + 's');
        m.setAttribute('repeatCount', 'indefinite');
        m.setAttribute('calcMode', 'linear');
        m.setAttribute('rotate', rev ? 'auto-reverse' : 'auto');
        if (rev) {
          m.setAttribute('keyPoints', '1;0');
          m.setAttribute('keyTimes', '0;1');
        }
        t.appendChild(m);
      } else {
        const at = (i + 0.5) * step;
        const p = path.getPointAtLength(at);
        const a = path.getPointAtLength(Math.max(0, at - 0.5));
        const b = path.getPointAtLength(Math.min(len, at + 0.5));
        const deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + (rev ? 180 : 0);
        t.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${deg.toFixed(1)})`);
      }
      tg.appendChild(t);
    }
  }

  _color(id, color) {
    const el = this._els[id];
    if (!el) return;
    if (color) el.style.setProperty('--c', color);
    else el.style.removeProperty('--c');
  }

  _text(id, txt, color) {
    const el = this._els[id];
    if (!el) return;
    el.textContent = txt;
    if (color !== undefined) el.style.fill = color || '';
  }

  // Posizione e altezza di un serbatoio, lette una volta dal suo contorno nel disegno ("fill-boiler" -> clipPath "cp-boiler")
  _tank(id) {
    if (!this._geo) this._geo = {};
    if (this._geo[id] === undefined) {
      const cp = this._els['cp-' + id.slice(5)];
      const r = cp && cp.firstElementChild;
      this._geo[id] = r ? { y0: Number(r.getAttribute('y')), h: Number(r.getAttribute('height')) } : null;
    }
    return this._geo[id];
  }

  // Riempie il serbatoio per una frazione k (0-1) della sua altezza
  _fillTo(id, k, color) {
    const el = this._els[id];
    const g = this._tank(id);
    if (!el || !g) return;
    const fh = g.h * k;
    el.setAttribute('y', (g.y0 + g.h - fh).toFixed(1));
    el.setAttribute('height', fh.toFixed(1));
    el.style.fill = color || '';
  }

  // Riempimento secondo la temperatura (10-60 °C)
  _fill(id, t, color) {
    this._fillTo(id, t === null ? 0 : Math.min(1, Math.max(0, (t - 10) / 50)), color);
  }

  // Livello in % (0-100): l'acqua sale e scende con una breve transizione
  _level(id, pct, color) {
    this._fillTo(id, pct === null || isNaN(pct) ? 0 : Math.min(1, Math.max(0, pct / 100)), color);
  }

  // Quantità in litri: solo con livello e capacità impostati
  _litri(id, key, cap, color) {
    const el = this._els[id];
    if (!el) return;
    const capN = Number(cap);
    const pct = this._has(key) ? this._num(key) : null;
    const show = capN > 0 && pct !== null && !isNaN(pct);
    el.classList.toggle('hidden', !show);
    if (!show) return;
    el.textContent = Math.round((Math.min(100, Math.max(0, pct)) / 100) * capN) + ' L';
    el.style.fill = color || '';
  }

  _show(id, visible) {
    const el = this._els[id];
    if (el) el.classList.toggle('hidden', !visible);
  }

  _vis(ids, visible) {
    ids.forEach((id) => this._show(id, visible));
  }

  // ---------- aggiornamento ----------
  _update() {
    // ogni parte riceve in "x" ciò che le serve dalle precedenti
    const x = this._updateLayout();
    this._updateEnergy(x);
    this._updateHeating(x);
    this._updateWater(x);
  }

  // Componenti presenti, valori comuni, colori e visibilità
  _updateLayout() {
    const c = this._config;
    const colori = c.colori && typeof c.colori === 'object' ? c.colori : {};
    const col = (k, fallback) => pdcCustomColor(colori[k]) || fallback;
    const [L, O] = this._numberLocale();
    const f1 = (v) => v.toLocaleString(L, { ...O, minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const f0 = (v) => Math.round(v).toLocaleString(L, { ...O, maximumFractionDigits: 0 });
    const f2 = (v) => v.toLocaleString(L, { ...O, minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const fT = (v) => (v === null ? '—' : f1(v) + '°');
    const has = (k) => this._has(k);

    // ---- Quali componenti ci sono ----
    const PDC = has('pdc_potenza');
    const BOIL = has('acs_temperatura');
    const ACCU = has('accumulo_temperatura');
    const PUMP = has('circolatore');
    const FTEMPS = has('pavimento_mandata') || has('pavimento_ritorno');
    const FLOOR = PUMP || FTEMPS;
    const ROOMS = this._stanze.length > 0;
    const COL = FLOOR || ROOMS; // colonna del pavimento a sinistra (titolo, temperature, stanze)
    const ACS_ENT = has('acs_potenza') || has('acs_attiva');
    const AC = has('autoclave_velocita') || has('autoclave_portata') || has('autoclave_stato') || has('autoclave_pressione');
    const PUFFER = AC || !!c.puffer;
    const METER = has('acqua_portata');
    const OGGI = has('acqua_totale') || has('acqua_oggi');
    const STOP = has('acqua_valvola') || has('acqua_stop');
    const RIC = has('ricircolo');
    const SENT = has('sentina_potenza') || has('sentina_energia') || has('sentina_stato');
    const WATER = STOP || METER || OGGI || RIC || PUFFER || SENT;
    const INV1 = has('inverter_1_potenza');
    const INV2 = has('inverter_2_potenza');
    const FV = has('fv_potenza') || INV1 || INV2;
    const BATT = has('batteria_potenza') || has('batteria_livello');
    const GRID = has('rete_potenza');
    const HOME = has('casa_potenza');
    const EN = FV || BATT || GRID || HOME || has('rete_stato') || this._utenze.length > 0;
    // la temperatura esterna sta nella parte energia; nell'impianto solo se la parte energia non c'è
    const ANY = PDC_MAIN_KEYS.some((k) => k !== 'temperatura_esterna' && has(k)) || ROOMS || (!EN && has('temperatura_esterna'));
    const MAIN = ANY || !EN;

    // ---- Valori ----
    const tExt = this._num('temperatura_esterna');
    const pKw = this._kw('pdc_potenza');
    const acsKw = this._kw('acs_potenza');
    const tMand = this._num('pdc_mandata');
    const tRit = this._num('pdc_ritorno');
    const tAcs = this._num('acs_temperatura');
    const tAccu = this._num('accumulo_temperatura');
    const tAccuIn = this._num('accumulo_ingresso');
    const tFm = this._num('pavimento_mandata');
    const tFr = this._num('pavimento_ritorno');
    const heat = this._on('riscaldamento') === true;
    const cool = this._on('raffrescamento') === true;
    let acs = this._on('acs_attiva');
    if (acs === null) acs = acsKw !== null ? acsKw > c.soglia_acs : false;
    const running = pKw !== null ? pKw > c.soglia_pdc : acs;
    const pumpOn = this._on('circolatore') === true;
    const recOn = this._on('ricircolo') === true;
    const lpm = this._lpm('acqua_portata');

    let stopState = null; // true = chiusa
    if (has('acqua_valvola')) {
      const s = this._st('acqua_valvola');
      const st = s ? String(s.state).toLowerCase() : 'unavailable';
      if (['on', 'open', 'opening'].includes(st)) stopState = false;
      else if (['off', 'closed', 'closing'].includes(st)) stopState = true;
    } else if (has('acqua_stop')) {
      const s = this._st('acqua_stop');
      const st = s ? String(s.state).toLowerCase() : 'unavailable';
      if (['closed', 'closing', 'on'].includes(st)) stopState = true;
      else if (['open', 'opening', 'off'].includes(st)) stopState = false;
      if (stopState !== null && c.acqua_stop_invertito) stopState = !stopState;
    }
    const meterFlow = lpm !== null && lpm > 0.05 && stopState !== true;

    const acRpm = this._num('autoclave_velocita');
    const acLpm = this._num('autoclave_portata');
    const acBar = this._num('autoclave_pressione');
    let acRun = acRpm !== null ? acRpm > 0 : null;
    if (acRun === null) {
      const so = this._st('autoclave_stato');
      acRun = so ? /funzione|running|^on$/i.test(String(so.state)) : false;
    }
    const houseLpm = Math.max(meterFlow ? lpm : 0, acLpm || 0);
    const flowing = houseLpm > 0.05 || acRun;
    // Con l'autoclave: il contatore riempie il puffer; dal puffer al rubinetto solo quando l'autoclave è in funzione
    const AUTO = has('autoclave_velocita') || has('autoclave_stato') || has('autoclave_portata');
    const outFlow = AUTO ? !!acRun || (acLpm || 0) > 0.05 : flowing;
    const outLpm = AUTO ? acLpm || (acRun ? 5 : 0) : houseLpm;

    // ---- Colori (personalizzati o automatici) ----
    const COLD = col('acqua_fredda', PDC_COL.cold);
    // Scala per temperatura: intervallo da "temperature:" (min = celeste, max = rosso)
    const tcfg = c.temperature && typeof c.temperature === 'object' ? c.temperature : {};
    const tc = (key, t) => {
      const o = tcfg[key] || {};
      const d = PDC_TEMP_RANGE[key] || [10, 55];
      const mn = o.min !== undefined && o.min !== '' && !isNaN(o.min) ? Number(o.min) : d[0];
      const mx = o.max !== undefined && o.max !== '' && !isNaN(o.max) ? Number(o.max) : d[1];
      return pdcTempColor(t, mn, mx);
    };
    const colora = (key) => !!(tcfg[key] && tcfg[key].colora);
    const cMand = col('mandata', tc('mandata', tMand));
    const cRit = col('ritorno', tc('ritorno', tRit));
    const cAcs = col('bollitore', tc('bollitore', tAcs));
    const cAccu = col('accumulo', tc('accumulo', tAccu));
    const cAccuIn = col('ingresso_accumulo', tc('ingresso_accumulo', tAccuIn) || cMand);
    const floorCol = pdcCustomColor(colori.pavimento);
    const cFm = floorCol || tc('pavimento', tFm) || cAccu;
    const cFr = floorCol || tc('pavimento', tFr) || cFm;
    // Colore fisso di icone e disegni: vale sempre, anche quando il componente è fermo
    const fixed = (k) => pdcCustomColor(colori[k]);
    // Nome, valore e icona colorati con la temperatura (se l'opzione è attiva)
    const paint = (id, color) => {
      const el = this._els[id];
      if (el) el.style.fill = color || '';
    };

    // ---- Visibilità: un componente compare solo se ha la sua entità ----
    const showS1 = PDC && (BOIL || ACCU);
    this._vis(['t-empty'], !ANY && !EN);
    this._vis(['sv-e'], EN);
    this._vis(['sv-m'], MAIN);
    this._vis(['div-e'], EN && MAIN);
    this._vis(['n-sezione_impianto'], ANY);
    const EXT = has('temperatura_esterna');
    const EXT_H = EXT && EN && (HOME || this._utenze.length > 0);
    this._vis(['g-ext'], EXT && !EXT_H);
    this._vis(['g-ext-h'], EXT_H);
    const LOC_T = has('locale_temperatura');
    const LOC_H = has('locale_umidita');
    this._vis(['g-locale'], MAIN && (LOC_T || LOC_H));
    this._vis(['lc-t'], LOC_T);
    this._vis(['lc-h'], LOC_H);
    this._placeExt(EN);
    this._vis(['g-pdc', 't-pdc-pow', 't-pdc-mode', 'n-pompa_di_calore'], PDC);
    this._vis(['f-s1', 'f-r2b'], showS1);
    this._vis(['f-coil', 'f-r2a'], PDC && BOIL);
    this._vis(['f-s3', 'f-r3'], PDC && ACCU);
    this._vis(['jn'], PDC && BOIL && ACCU);
    this._vis(['g-v3v', 'n-valvola_3_vie'], ACS_ENT && PDC && BOIL && ACCU);
    this._vis(['g-mand-lbl'], showS1 && has('pdc_mandata'));
    this._vis(['g-rit-lbl'], showS1 && has('pdc_ritorno'));
    this._vis(['g-accu-in'], PDC && ACCU && has('accumulo_ingresso'));
    this._vis(['g-boiler'], BOIL);
    this._vis(['g-accu'], ACCU);
    this._vis(['g-boil-sp'], BOIL && has('acs_setpoint'));
    this._vis(['g-accu-sp'], ACCU && has('accumulo_setpoint'));
    this._vis(['g-floor', 'n-pavimento'], COL);
    this._vis(['f-floor'], COL && !ROOMS); // senza stanze la colonna mostra una serpentina
    this._vis(['g-stanze'], ROOMS);
    this._stanze.forEach((_, i) => this._show(`s${i}`, true));
    this._vis(['g-pump', 'n-circolatore'], PUMP);
    this._vis(['f-fs', 'f-fr'], ACCU && FLOOR);
    this._vis(['g-ftemps'], FTEMPS);
    // Senza la colonna del pavimento il gruppo centrale (pompa di calore, valvola, accumulo, locale) scorre a sinistra
    const dx = COL ? 0 : -132;
    if (this._dx !== dx) {
      if (dx) this._els['g-mid'].setAttribute('transform', `translate(${dx} 0)`);
      else this._els['g-mid'].removeAttribute('transform');
      this._els['f-coil'].querySelectorAll('path').forEach((p) => p.setAttribute('d', PDC_COIL(dx)));
      this._els['f-r2a'].querySelectorAll('path').forEach((p) => p.setAttribute('d', PDC_R2A(dx)));
      this._dx = dx;
    }
    // Altezza della colonna: titolo (e temperature) più una riga per stanza; le righe scendono sotto l'intestazione
    const F = PDC_FLOOR;
    const hdr = FTEMPS ? F.hdrT : F.hdr;
    const nSt = this._stanze.length;
    // con le stanze la colonna parte dall'alto; senza, è un riquadro basso che arriva fino ai tubi (dove sta la serpentina)
    const floorTop = nSt ? F.y : F.noRooms - hdr;
    const floorBottom = nSt ? F.y + Math.max(F.minH, hdr + nSt * F.rowH + F.pad) : F.bottom;
    const floorH = floorBottom - floorTop;
    const floorKey = `${hdr}|${nSt}`;
    if (this._floorKey !== floorKey) {
      for (const id of ['floor-box', 'floor-out']) this._els[id].setAttribute('height', floorH);
      this._els['g-col'].setAttribute('transform', `translate(0 ${floorTop - F.y})`);
      this._stanze.forEach((_, i) => this._els[`s${i}`].setAttribute('transform', `translate(0 ${floorTop + hdr + i * F.rowH})`));
      this._floorKey = floorKey;
    }
    // Con il contatore: rete e stop stanno dentro il contatore (più grande), salvo "acqua_separata: true"
    const MERGE = c.acqua_separata !== true && (METER || OGGI);
    this._vis(['div-a', 'n-sezione_acqua', 'f-wa', 'f-wb', 'f-wout', 'g-tap', 'n-rubinetto'], WATER);
    this._vis(['g-rete', 'n-rete'], WATER && !MERGE);
    this._vis(['g-src'], WATER && MERGE);
    this._vis(['g-stop'], WATER && STOP && !MERGE);
    this._vis(['g-meter'], WATER && (METER || OGGI));
    this._vis(['m-valve'], MERGE && STOP);
    this._vis(['t-mtot'], MERGE && has('acqua_totale'));
    if (this._merge !== MERGE) {
      this._layoutMeter(MERGE);
      this._merge = MERGE;
    }
    this._vis(['g-puffer'], WATER && PUFFER);
    this._vis(['g-auto'], WATER && AC);
    this._vis(['f-whot', 'g-rpump', 'n-ricircolo'], WATER && BOIL && RIC);
    this._vis(['g-sentina', 'f-ws'], WATER && SENT);
    // la linea della sentina parte dal fondo del puffer, oppure dalla linea dell'acqua se il puffer non c'è
    const ws = PUFFER ? PDC_FLOWS.ws : PDC_WS_NOPUFFER;
    if (this._ws !== ws) {
      this._els['f-ws'].querySelectorAll('path').forEach((p) => p.setAttribute('d', ws));
      this._ws = ws;
    }
    // Il "salto" del ritorno sopra la linea dell'accumulo serve solo se l'accumulo c'è
    const r2b = PDC && ACCU ? PDC_FLOWS.r2b : 'M300 108 H230';
    if (this._r2b !== r2b) {
      this._els['f-r2b'].querySelectorAll('path').forEach((p) => p.setAttribute('d', r2b));
      this._r2b = r2b;
    }
    // La sezione dell'impianto finisce sotto il componente più basso (colonna del pavimento, locale caldaia, accumulo...):
    // l'acqua sale o scende di conseguenza (316 era la riga di divisione quando il pavimento arrivava a 305)
    const heatBottom = Math.max(
      120, PDC ? 127 : 0, BOIL ? (WATER && RIC ? 222 : 170) : 0, ACCU ? 244 : 0, COL ? floorBottom : 0,
      MAIN && (LOC_T || LOC_H) ? 295 : 0,
    );
    const wUp = 316 - (heatBottom + 11);
    // con il titolo "ACQUA SANITARIA" nascosto le icone dell'acqua salgono di altri 14
    const wHdr = this._els['n-sezione_acqua'].textContent ? 0 : 14;
    if (this._wUp !== wUp || this._wHdr !== wHdr) {
      this._els['div-a'].setAttribute('y1', 316 - wUp);
      this._els['div-a'].setAttribute('y2', 316 - wUp);
      this._els['n-sezione_acqua'].setAttribute('y', 340 - wUp);
      this._els['sv-w'].setAttribute('y', -44 - wUp - wHdr);
      // la linea dell'acqua calda scende dal bollitore fino all'ingresso del rubinetto
      this._els['f-whot'].querySelectorAll('path').forEach((pth) => pth.setAttribute('d', `M358 170 V${358 - wUp - wHdr}`));
      this._wUp = wUp;
      this._wHdr = wHdr;
    }
    // acqua: una riga (fino a 481) oppure due con la sentina (fino a 534)
    const hm = !ANY ? 190 : WATER ? (SENT ? 498 : 446) - wUp - wHdr : 316 - wUp + 2;

    return {
      c, colori, col, f1, f0, f2, fT, has, PDC, BOIL, ACCU, METER, SENT, INV1, INV2, FV, BATT, GRID, HOME, EN, MAIN, tExt, pKw,
      tMand, tRit, tAcs, tAccu, tAccuIn, tFm, tFr, heat, cool, acs, running, pumpOn, recOn, lpm, stopState, meterFlow, acRpm, acBar,
      acRun, outFlow, outLpm, COLD, tc, colora, cMand, cRit, cAcs, cAccu, cAccuIn, floorCol, cFm, cFr, fixed, paint, hm,
    };
  }

  // Sezione energia e altezze del disegno
  _updateEnergy(x) {
    const { c, colori, col, f1, f0, has, INV1, INV2, FV, BATT, GRID, HOME, EN, MAIN, fixed, paint, hm } = x;

    // ---- Energia ----
    // Velocità dei pallini: più potenza = più veloci (da 3,2 s a 0,3 s per tratto)
    // pochi watt = lentissimo (6 s per tratto), 1 kW ≈ 1,6 s, 5 kW ≈ 0,6 s
    const durE = (kw) => Math.min(6, Math.max(0.3, 1.6 * Math.pow(Math.max(Math.abs(kw || 0), 0.001), -0.6)));
    const sE = Number(c.soglia_energia) || 0;
    // la produzione non è mai negativa: di notte alcuni sistemi segnano pochi watt sotto zero
    const prod = (v) => (v === null ? null : Math.max(0, v));
    const pInv1 = prod(this._kw('inverter_1_potenza'));
    const pInv2 = prod(this._kw('inverter_2_potenza'));
    let pFv = prod(this._kw('fv_potenza'));
    if (pFv === null && (pInv1 !== null || pInv2 !== null)) pFv = (pInv1 || 0) + (pInv2 || 0);
    let pBat = this._kw('batteria_potenza');
    if (pBat !== null && c.batteria_inverti) pBat = -pBat;
    let pGrid = this._kw('rete_potenza');
    if (pGrid !== null && c.rete_inverti) pGrid = -pGrid;
    const soc = this._num('batteria_livello');
    const fmtP = (v) => (v === null ? '—' : Math.abs(v) < 1 ? f0(Math.abs(v) * 1000) + ' W' : f1(Math.abs(v)) + ' kW');
    // la soglia serve per rete e batteria, che oscillano; produzione e consumi si vedono da 10 W
    const fvOn = pFv !== null && pFv > 0.0005;
    const inv1On = pInv1 !== null && pInv1 > 0.0005;
    const inv2On = pInv2 !== null && pInv2 > 0.0005;
    const batDis = pBat !== null && pBat > sE;
    const batChg = pBat !== null && pBat < -sE;
    const gridIn = pGrid !== null && pGrid > sE;
    const gridOut = pGrid !== null && pGrid < -sE;
    // Casa: dal sensore, oppure dal bilancio di fotovoltaico, batteria e rete
    let pHome = this._kw('casa_potenza');
    if (pHome === null && (pFv !== null || pBat !== null || pGrid !== null)) pHome = Math.max(0, (pFv || 0) + (pBat || 0) + (pGrid || 0));
    const homeOn = pHome !== null && pHome > 0.0005;
    const gridState = this._on('rete_stato'); // true = rete collegata
    const gridDown = gridState === false;
    const cFv = col('fotovoltaico', PDC_COL.solar);
    const cInv = col('inverter', cFv);
    const num = (v, d) => (v !== undefined && v !== null && v !== '' && !isNaN(v) ? Number(v) : d);
    const cSoc = c.batteria_colora ? pdcSocColor(soc, num(c.batteria_min, 0), num(c.batteria_max, 100)) : null;
    const cBat = pdcCustomColor(colori.batteria) || cSoc || PDC_COL.batt;
    const cBatTxt = cSoc || cBat;
    const cGridIn = col('rete_elettrica', PDC_COL.gridIn);
    const cGridOut = col('rete_elettrica', PDC_COL.gridOut);
    const cHome = col('casa', PDC_COL.home);
    const HOUSE = HOME || this._utenze.length > 0;

    // Chi manda energia a chi (ogni coppia ha la sua linea, senza passare da un centro comune)
    const S = fvOn ? pFv : 0;
    const Gi = gridIn ? pGrid : 0;
    const Ge = gridOut ? -pGrid : 0;
    const Bd = batDis ? pBat : 0;
    const Bc = batChg ? -pBat : 0;
    const fSG = Math.min(S, Ge);              // fotovoltaico → rete
    const fBG = Math.max(0, Ge - fSG);        // batteria → rete
    const fSB = Math.min(S - fSG, Bc);        // fotovoltaico → batteria
    const fGB = Math.max(0, Bc - fSB);        // rete → batteria
    const fSH = Math.max(0, S - fSG - fSB);   // fotovoltaico → casa
    const fBH = Math.max(0, Bd - fBG);        // batteria → casa
    const fGH = Math.max(0, Gi - fGB);        // rete → casa

    // ---- Utenze (prima, perché decidono la disposizione) ----
    const U = PDC_U;
    const shown = [];
    const ustate = [];
    this._utenze.forEach((u, i) => {
      const st = this._hass.states[u.entity];
      const unit = String(u.unita || (st && st.attributes.unit_of_measurement) || '');
      const raw = st ? parseFloat(st.state) : NaN;
      const lim = u.soglia !== undefined && u.soglia !== null && u.soglia !== '' && !isNaN(u.soglia) ? Number(u.soglia) : null;
      let txt;
      let on;
      let kw = null;
      if (['W', 'kW', 'MW'].includes(unit) && !isNaN(raw)) {
        kw = unit === 'W' ? raw / 1000 : unit === 'MW' ? raw * 1000 : raw;
        txt = fmtP(kw);
        on = lim !== null ? raw > lim : kw > 0.0005;
      } else if (st && !isNaN(raw)) {
        txt = (Number.isInteger(raw) ? f0(raw) : f1(raw)) + (unit ? (['%', '°', '°C'].includes(unit) ? '' : ' ') + (unit === '°C' ? '°' : unit) : '');
        on = raw > (lim !== null ? lim : 0);
      } else if (st) {
        txt = typeof this._hass.formatEntityState === 'function' ? this._hass.formatEntityState(st) : String(st.state);
        const l = String(st.state).toLowerCase();
        on = !['unavailable', 'unknown', ''].includes(l) && !/(^|[._ ])(off|standby|idle|inactive|paused|none|spento|spenta)$/.test(l);
      } else {
        txt = '—';
        on = false;
      }
      // Stati tipo "Xxx.EnumType.PowerState.Off": resta solo l'ultima parte; testi lunghi accorciati
      if (/^[^\s]+\.[^\s]+$/.test(txt) && isNaN(parseFloat(txt))) txt = txt.split('.').pop();
      if (txt.length > 12) txt = txt.slice(0, 11) + '…';
      const cu = pdcCustomColor(u.colore) || PDC_U_COLORS[i % PDC_U_COLORS.length];
      const visible = !(u.nascondi && !on);
      this._show(`u${i}`, visible);
      this._show(`f-u${i}`, visible);
      this._color(`u${i}`, pdcCustomColor(u.colore) || (on ? cu : null));
      this._text(`u${i}-v`, txt, on ? cu : '');
      ustate[i] = { on, cu, kw };
      if (visible) shown.push(i);
    });
    const n = shown.length;

    // ---- Fotovoltaico fermo: più piccolo, senza sole e inverter; luna di notte, nuvola di giorno ----
    const COMPACT = c.fv_compatto !== false && !fvOn;
    const sunId = this._ids('sole')[0] || (this._hass.states['sun.sun'] ? 'sun.sun' : null);
    const sunSt = sunId ? this._hass.states[sunId] : null;
    let night = false;
    let wx = '';
    if (COMPACT && FV) {
      // notte: dal sole (alba/tramonto) oppure dalla previsione di produzione (0 W previsti = notte)
      const fc = this._kw('fv_previsione');
      const hr = new Date().getHours();
      if (sunSt && ['above_horizon', 'below_horizon'].includes(sunSt.state)) night = sunSt.state === 'below_horizon';
      else if (fc !== null) night = fc <= 0;
      else night = hr < 7 || hr >= 19;
      // con il sole sopra l'orizzonte ma 0 W previsti (alba, tramonto) è comunque buio per i pannelli
      if (!night && fc !== null && fc <= 0) night = true;
      const ms = this._st('meteo');
      wx = ms ? String(ms.state).toLowerCase() : '';
    }
    const rainy = ['rainy', 'pouring', 'lightning-rainy', 'hail'].includes(wx);
    const snowy = ['snowy', 'snowy-rainy'].includes(wx);
    this._vis(['fv-sun'], !COMPACT);
    this._vis(['fv-moon'], COMPACT && night);
    this._vis(['fv-cloud'], COMPACT && !night);
    this._vis(['fv-rain'], rainy);
    this._vis(['fv-snow'], snowy);
    // Ora di alba e tramonto (prossimi, dal sole), nel formato orario del profilo di HA
    const sa = sunSt && sunSt.attributes ? sunSt.attributes : {};
    const TIMES = FV && c.alba_tramonto !== false && !!(sa.next_rising || sa.next_setting);
    this._vis(['fv-times'], TIMES);
    if (TIMES) {
      this._text('t-alba', this._time(sa.next_rising));
      this._text('t-tramonto', this._time(sa.next_setting));
    }
    const E = COMPACT ? PDC_E_COMPACT : PDC_E_FULL;

    // ---- Disposizione: con utenze a destra, oppure su tutta la larghezza ----
    const lay = n ? PDC_E_LAYOUT.utenze : PDC_E_LAYOUT.pieno;
    const fvNoName = (c.nomi || {}).fotovoltaico === '';
    const layKey = (n ? 'u' : 'p') + (COMPACT ? 'c' : '') + (fvNoName ? 'n' : '');
    if (this._layKey !== layKey) {
      const P = pdcEnergyPaths(lay, E);
      for (const id of PDC_E_FLOWS) this._els['f-' + id].querySelectorAll('path').forEach((pth) => pth.setAttribute('d', P[id]));
      const tr = (id, x, y) => this._els[id].setAttribute('transform', `translate(${x} ${y})`);
      tr('g-fv', lay.sx, 0);
      tr('g-inv1', lay.sx - 30, 0);
      tr('g-inv2', lay.sx + 30, 0);
      tr('g-batt', lay.sx, E.dyB);
      tr('g-grid', lay.gx, E.Y);
      tr('g-casa', lay.hx, E.Y);
      this._els['jn-s'].setAttribute('cx', lay.sx);
      this._els['jn-s'].setAttribute('cy', E.J);
      // pannello piccolo: disegno ridotto, scritte alla dimensione normale
      if (COMPACT) this._els['fv-shape'].setAttribute('transform', 'translate(0 6) scale(0.75)');
      else this._els['fv-shape'].removeAttribute('transform');
      // nome e valore a destra dentro il pannello; senza nome il valore è centrato in altezza
      const vx = COMPACT ? 29 : 38;
      this._els['n-fotovoltaico'].setAttribute('x', vx);
      this._els['t-fv'].setAttribute('x', vx);
      this._els['n-fotovoltaico'].setAttribute('y', COMPACT ? 41 : 47);
      this._els['t-fv'].setAttribute('y', fvNoName ? (COMPACT ? 51.5 : 58.5) : COMPACT ? 56 : 64);
      // UPS a sinistra, al centro del pannello
      this._els['g-ups'].setAttribute('transform', COMPACT ? 'translate(-22 45.75)' : 'translate(-30 53)');
      // alba e tramonto più vicini al pannello piccolo
      const tx = COMPACT ? 46 : 58;
      const ty = COMPACT ? 52 : 55;
      for (const [id, x, y] of [['n-alba', -tx, ty], ['t-alba', -tx, ty + 12], ['n-tramonto', tx, ty], ['t-tramonto', tx, ty + 12]]) {
        this._els[id].setAttribute('x', x);
        this._els[id].setAttribute('y', y);
      }
      this._layKey = layKey;
    }

    this._vis(['g-fv'], FV);
    this._vis(['f-e_fv'], FV && !INV1 && !INV2);
    this._vis(['g-inv1', 'f-e_inv1a', 'f-e_inv1b'], INV1 && !COMPACT);
    this._vis(['g-inv2', 'f-e_inv2a', 'f-e_inv2b'], INV2 && !COMPACT);
    this._vis(['jn-s'], FV && (INV1 || INV2) && fvOn);
    // UPS degli inverter: verde carico, rosso lampeggiante sotto il 100%
    const UPS = has('ups_batteria');
    this._vis(['g-ups'], UPS);
    if (UPS) {
      const up = this._num('ups_batteria');
      const ok = up !== null && up >= 99.5;
      const low = up !== null && !ok;
      const g = this._els['g-ups'];
      g.classList.toggle('low', low);
      const cu = ok ? fixed('ups') || '#659d67' : low ? '#c16765' : '#aab3b7';
      g.style.setProperty('--u', cu);
      const lv = up === null ? 0 : Math.max(0, Math.min(100, up));
      this._els['ups-fill'].setAttribute('width', (15 * lv / 100).toFixed(2));
      const pct = up === null ? '—' : `${Math.round(up)}%`;
      this._text('t-ups', pct);
      // la percentuale compare solo quando non è carica
      this._vis(['t-ups'], !ok);
      this._els['ups-t'].textContent = `${this._nome('ups')}: ${pct}`;
    }
    this._vis(['g-batt'], BATT);
    this._vis(['g-grid'], GRID || has('rete_stato'));
    this._vis(['g-casa'], HOUSE);
    // Cancello sotto la casa e tettoia sotto il cancello
    const GATE = HOUSE && (has('cancello_stato') || has('cancello_luce'));
    const TT1 = HOUSE && has('tettoia_prese');
    const TT2 = HOUSE && has('ingresso_prese');
    const TETT = TT1 || TT2;
    this._vis(['g-gate'], GATE);
    this._vis(['tt1'], TT1);
    this._vis(['tt2'], TT2);
    if (GATE) {
      const gs = this._st('cancello_stato');
      const gv = gs ? String(gs.state).toLowerCase() : '';
      const open = ['on', 'open', 'opening', 'closing', 'unlocked', 'unlocking'].includes(gv);
      this._vis(['gate-closed'], !open);
      this._vis(['gate-open'], open);
      this._color('g-gate', fixed('cancello') || (open ? '#ca9048' : gs ? '#aab3b7' : null));
      const T = this._t;
      const gTxt = gs ? (open ? (gv === 'opening' ? T.gateOpening : gv === 'closing' ? T.gateClosing : T.gateOpen) : T.gateClosed) : '';
      this._text('t-gate', [this._nome('cancello'), gTxt].filter(Boolean).join(' '), open ? '#ca9048' : '');
      const lOn = this._on('cancello_luce') === true;
      this._els['gate-lamp'].classList.toggle('on', lOn);
      this._els['gate-lamp'].style.setProperty('--l', lOn ? '#d6be72' : 'var(--pdc-idle)');
      this._vis(['gate-lamp'], has('cancello_luce'));
    }
    if (TETT) {
      for (const [k, id, nk] of [['tettoia_prese', 'tt1', 'tettoia'], ['ingresso_prese', 'tt2', 'ingresso']]) {
        const on = this._on(k) === true;
        const g = this._els[id].querySelector('.tsw-g');
        if (on) g.style.setProperty('--s', fixed('prese') || '#d0b45e');
        else g.style.removeProperty('--s');
        this._els[id + '-t'].textContent = this._t.socket(this._nome(nk), on);
      }
    }

    // Allarme nel tetto: icona dell'entità (o quella di HA per lo stato) e colore dello stato
    const cTemp = this._num('casa_temperatura');
    this._vis(['g-casa-t'], HOUSE && has('casa_temperatura'));
    // la temperatura occupa il posto del nome della casa: insieme si sovrapporrebbero
    this._vis(['n-casa'], !(HOUSE && has('casa_temperatura')));
    this._color('g-casa-t', fixed('casa'));
    this._text('t-casa-t', cTemp === null ? '—' : f1(cTemp) + '°');
    const alSt = this._st('allarme');
    this._vis(['g-alarm'], HOUSE && !!alSt);
    if (alSt) {
      const st = String(alSt.state);
      const icon = alSt.attributes.icon || PDC_ALARM_ICONS[st] || 'mdi:shield-outline';
      if (this._alarmIcon !== icon) {
        this._alarmIcon = icon;
        pdcLoadIcon(icon).then((path) => {
          if (this._alarmIcon === icon) this._els['alarm-ico'].setAttribute('d', path || PDC_SHIELD);
        });
      }
      // verde inserito, grigio chiaro disinserito, arancione in attesa, rosso (lampeggiante) scattato
      const fb = st.startsWith('armed') ? '#659d67' : st === 'triggered' ? '#c16765' : ['arming', 'pending', 'disarming'].includes(st) ? '#ca9048' : '#aab3b7';
      const cA = pdcCustomColor((c.colori || {}).allarme) || fb;
      this._color('g-alarm', cA);
      this._els['g-alarm'].classList.toggle('trig', st === 'triggered');
    }
    this._vis(['f-e_sg'], FV && GRID);
    this._vis(['f-e_sh'], FV && HOUSE);
    this._vis(['f-e_sb'], FV && BATT);
    this._vis(['f-e_gh'], GRID && HOUSE);
    this._vis(['f-e_gb'], GRID && BATT);
    this._vis(['f-e_bh'], BATT && HOUSE);

    // Fotovoltaico e inverter
    this._color('g-fv', fixed('fotovoltaico') || (fvOn ? cFv : null));
    this._els['g-fv'].classList.toggle('run', fvOn);
    this._text('t-fv', fmtP(pFv), fvOn ? cFv : '');
    this._flow('e_fv', fvOn, fvOn ? cFv : null, durE(pFv));
    this._color('g-inv1', fixed('inverter') || (inv1On ? cInv : null));
    this._text('t-inv1', fmtP(pInv1), inv1On ? cInv : '');
    this._flow('e_inv1a', inv1On, inv1On ? cFv : null, durE(pInv1));
    this._flow('e_inv1b', inv1On, inv1On ? cInv : null, durE(pInv1));
    this._color('g-inv2', fixed('inverter') || (inv2On ? cInv : null));
    this._text('t-inv2', fmtP(pInv2), inv2On ? cInv : '');
    this._flow('e_inv2a', inv2On, inv2On ? cFv : null, durE(pInv2));
    this._flow('e_inv2b', inv2On, inv2On ? cInv : null, durE(pInv2));
    this._color('jn-s', fvOn ? cFv : null);

    // Linee dirette tra i punti: colorate e animate solo quando ci passa energia, grigie da ferme
    const link = (id, kw, color, rev = false) => this._flow(id, kw > 0.0005, kw > 0.0005 ? color : null, durE(kw), rev);
    link('e_sg', fSG, cGridOut);
    link('e_sh', fSH, cFv);
    link('e_sb', fSB, cFv);
    link('e_gh', fGH, cGridIn);
    if (fBG > 0.0005) link('e_gb', fBG, cGridOut, true);
    else link('e_gb', fGB, cGridIn);
    link('e_bh', fBH, cBat);

    // Batteria
    this._color('g-batt', cBat);
    this._fill('fill-batt', soc === null ? null : 10 + (soc / 100) * 50, cBat);
    this._text('t-soc', soc === null ? '' : f0(soc) + '%');
    paint('n-batteria', cSoc);
    this._els['b-bolt'].classList.toggle('on', batChg);
    this._text('t-batt', pBat === null ? '' : fmtP(pBat), batDis || batChg || cSoc ? cBatTxt : '');

    // Rete: animata solo quando la casa preleva
    const cGrid = gridDown ? PDC_COL.island : gridOut ? cGridOut : cGridIn;
    this._color('g-grid', gridDown ? PDC_COL.island : fixed('rete_elettrica') || (gridIn || gridOut ? cGrid : null));
    this._els['g-grid'].classList.toggle('run', gridIn && !gridDown);
    this._text('t-grid', fmtP(pGrid), gridIn || gridOut ? cGrid : '');
    this._text('t-grid-dir', gridDown ? this._t.gridDown : gridIn ? this._t.gridIn : gridOut ? this._t.gridOut : '', gridDown ? PDC_COL.island : '');

    // Casa
    this._color('g-casa', fixed('casa') || (homeOn ? cHome : null));
    this._text('t-casa', fmtP(pHome), homeOn ? cHome : '');

    // Utenze: una linea per utenza dalla casa
    const bus = E.Y;
    const y0 = Math.max(44, bus - ((n - 1) * U.row) / 2);
    const ys = shown.map((_, k) => Math.round(y0 + k * U.row));
    const from = lay.hx + 26;
    shown.forEach((i, k) => {
      const y = ys[k];
      const x1 = U.left;
      this._els[`u${i}`].setAttribute('transform', `translate(0 ${y})`);
      const d = `M${from} ${bus} C${from + 14} ${bus} ${x1 - 14} ${y} ${x1} ${y}`;
      const g = this._els[`f-u${i}`];
      if (g._d !== d) {
        g.querySelectorAll('path').forEach((pth) => pth.setAttribute('d', d));
        g._d = d;
      }
      const s = ustate[i];
      this._flow(`u${i}`, s.on, s.on ? s.cu : null, s.kw !== null ? durE(s.kw) : 1.6);
    });

    // Altezze: energia (cresce con le utenze) + impianto/acqua
    let eh = n ? Math.max(E.EH, ys[n - 1] + 30) : E.EH;
    // spazio per cancello e tettoia sotto la casa
    const gBottom = TETT ? 100 : GATE ? 67 : 0;
    if (gBottom) eh = Math.max(eh, E.Y + gBottom + 6);
    if (this._eH !== eh) {
      const sv = this._els['sv-e'];
      sv.setAttribute('height', eh);
      sv.setAttribute('viewBox', `0 0 420 ${eh}`);
      this._els['div-e'].setAttribute('y1', eh - 1);
      this._els['div-e'].setAttribute('y2', eh - 1);
      this._eH = eh;
    }
    // Titolo "IMPIANTO" nascosto e temperatura nella parte energia: l'impianto sale di 14
    const mUp = EN && MAIN && !this._els['n-sezione_impianto'].textContent ? 14 : 0;
    const h = (EN ? eh : 0) + (MAIN ? hm - mUp : 0);
    if (this._vbH !== h || this._mUp !== mUp) {
      this._svg.setAttribute('viewBox', `0 0 420 ${h}`);
      this._els['sv-m'].setAttribute('y', (EN ? eh : 0) - mUp);
      this._vbH = h;
      this._mUp = mUp;
    }
  }

  // Pompa di calore, locale, serbatoi dell’impianto e pavimento
  _updateHeating(x) {
    const {
      c, col, f1, f0, fT, has, PDC, BOIL, ACCU, tExt, pKw, tMand, tRit, tAcs, tAccu, tAccuIn, tFm, tFr, heat, cool, acs, running,
      pumpOn, tc, colora, cMand, cRit, cAcs, cAccu, cAccuIn, floorCol, cFm, cFr, fixed, paint,
    } = x;

    // ---- Pompa di calore ----
    // Scritta della modalità: riscaldamento o raffrescamento attivi si vedono sempre (anche in pausa o mentre scalda il bollitore);
    // "Bollitore" quando la pompa scalda solo l'acqua sanitaria; "Ferma" quando non fa niente
    let modeCol;
    if (!running) modeCol = null;
    else if (acs) modeCol = PDC_COL.acs;
    else if (cool) modeCol = PDC_COL.cool;
    else modeCol = PDC_COL.heat;
    let mode, modeTxtCol;
    if (heat) { mode = this._t.heating; modeTxtCol = PDC_COL.heat; }
    else if (cool) { mode = this._t.cooling; modeTxtCol = PDC_COL.cool; }
    else if (running && acs) { mode = this._t.boiler; modeTxtCol = PDC_COL.acs; }
    else if (running) { mode = this._t.heating; modeTxtCol = PDC_COL.heat; }
    else { mode = this._t.stopped; modeTxtCol = null; }
    const pdcColor = running ? col('pompa_di_calore', modeCol) : null;
    const modeColor = running && modeTxtCol ? fixed('pompa_di_calore') || modeTxtCol : '';
    const pdcIcon = fixed('pompa_di_calore') || pdcColor;

    const extTemp = tc('esterno', tExt);
    this._color('g-ext', fixed('esterno') || (colora('esterno') ? extTemp : null));
    this._text('t-ext', tExt === null ? '—' : f1(tExt) + ' °C', colora('esterno') ? extTemp : '');
    this._color('g-ext-h', fixed('esterno') || (colora('esterno') ? extTemp : null));
    this._text('t-ext-h', tExt === null ? '—' : f1(tExt) + ' °C', colora('esterno') ? extTemp : '');
    // Locale caldaia
    const tLoc = this._num('locale_temperatura');
    const hLoc = this._num('locale_umidita');
    const locTemp = tc('locale', tLoc);
    this._color('lc-t', fixed('locale') || (colora('locale') ? locTemp : null));
    this._text('t-loc-t', tLoc === null ? '—' : f1(tLoc) + ' °C', colora('locale') ? locTemp : '');
    this._text('t-loc-h', hLoc === null ? '—' : f0(hLoc) + ' %');
    paint('n-esterno', colora('esterno') ? extTemp : null);

    this._color('g-pdc', pdcIcon);
    this._els['g-pdc'].classList.toggle('run', running);
    this._text('t-pdc-pow', pKw === null ? '—' : pKw < 1 ? f0(pKw * 1000) + ' W' : f1(pKw) + ' kW');
    this._text('t-pdc-mode', mode, modeColor);
    const pm = running ? (acs ? 'acs' : cool ? 'cool' : 'heat') : heat ? 'heat' : cool ? 'cool' : null;
    for (const k of ['heat', 'cool', 'acs']) {
      this._show('pm-' + k, PDC && pm === k);
      this._els['pm-' + k].classList.toggle('dim', !running);
    }

    // Valvola 3 vie: con un solo ramo (solo bollitore o solo accumulo) il flusso va lì
    const toAcs = BOIL && (ACCU ? acs : true);
    const toImp = ACCU && (BOIL ? !acs : true);
    this._color('g-v3v', fixed('valvola_3_vie') || (running ? cMand || pdcColor : null));
    this._els['v-in'].classList.toggle('open', running);
    this._els['v-acs'].classList.toggle('open', toAcs);
    this._els['v-imp'].classList.toggle('open', toImp);

    this._text('t-mand', fT(tMand), cMand);
    this._text('t-rit', fT(tRit), cRit);
    this._text('t-accu-in', fT(tAccuIn), col('ingresso_accumulo', tc('ingresso_accumulo', tAccuIn)));
    paint('n-mandata', colora('mandata') ? cMand : null);
    paint('n-ritorno', colora('ritorno') ? cRit : null);
    paint('n-ingresso_accumulo', colora('ingresso_accumulo') ? col('ingresso_accumulo', tc('ingresso_accumulo', tAccuIn)) : null);

    // Bollitore e accumulo
    this._color('g-boiler', cAcs);
    const boilTxt = colora('bollitore') ? tc('bollitore', tAcs) : null;
    this._text('t-boiler', fT(tAcs), boilTxt || '');
    paint('n-bollitore', boilTxt);
    if (has('acs_livello')) this._level('fill-boiler', this._num('acs_livello'), cAcs);
    else this._fill('fill-boiler', tAcs, cAcs);
    this._litri('t-boil-l', 'acs_livello', c.acs_litri, cAcs);
    this._color('g-accu', cAccu);
    const accuTxt = colora('accumulo') ? tc('accumulo', tAccu) : null;
    this._text('t-accu', fT(tAccu), accuTxt || '');
    paint('n-accumulo', accuTxt);
    this._fill('fill-accu', tAccu, cAccu);
    const spB = this._setpoint('acs_setpoint');
    const spA = this._setpoint('accumulo_setpoint');
    this._text('t-boil-sp', spB === null ? '—' : f1(spB) + '°');
    this._text('t-accu-sp', spA === null ? '—' : f1(spA) + '°');

    // Flussi impianto
    const durP = Math.max(0.7, 2.6 - 0.35 * (pKw || 0));
    this._flow('s1', running, cMand, durP);
    this._flow('coil', running && toAcs, cMand, durP);
    this._flow('r2a', running && toAcs, cRit, durP);
    this._flow('r2b', running, cRit, durP);
    this._flow('s3', running && toImp, cAccuIn, durP);
    this._flow('r3', running && toImp, cRit, durP);
    this._color('jn', cRit);

    // Pavimento
    this._color('g-pump', fixed('circolatore') || (pumpOn ? cFm : null));
    this._els['g-pump'].classList.toggle('run', pumpOn);
    const floorOn = colora('pavimento');
    this._color('g-floor', floorCol || (pumpOn || floorOn ? cFm : null));
    const floorTxt = floorOn ? tc('pavimento', tFm) || cFm : null;
    paint('n-pavimento', floorTxt);
    paint('n-pav_mr', floorTxt);
    this._flow('fs', pumpOn, cFm, 1.8);
    this._flow('floor', pumpOn, cFm, 1.8);
    this._flow('fr', pumpOn, cFr, 1.8);
    this._text('t-fm', fT(tFm), floorCol || tc('pavimento', tFm));
    this._text('t-fr', fT(tFr), floorCol || tc('pavimento', tFr));

    // Stanze: il pallino ha sempre il colore della scala "stanze"; il valore solo con temperature: stanze: { colora: true }
    const roomFixed = fixed('stanze');
    this._stanze.forEach((s, i) => {
      const st = this._hass.states[s.entity];
      const v = st ? parseFloat(st.state) : NaN;
      const t = isNaN(v) ? null : v;
      const rc = roomFixed || (t === null ? null : tc('stanze', t));
      this._els[`s${i}-d`].style.fill = rc || '';
      this._text(`s${i}-v`, fT(t), colora('stanze') ? rc || '' : '');
      // testina aperta (l'acqua scorre nel circuito della stanza): il pallino lampeggia
      this._els[`s${i}-d`].classList.toggle('open', !!s.aperto && this._isOn(this._hass.states[s.aperto]) === true);
    });
  }

  // Acqua sanitaria
  _updateWater(x) {
    const {
      c, col, f1, f0, f2, has, METER, SENT, recOn, lpm, stopState, meterFlow, acRpm, acBar, acRun, outFlow, outLpm, COLD, cAcs,
      fixed,
    } = x;

    // ---- Acqua sanitaria ----
    const durM = meterFlow ? Math.max(0.5, 3.2 / (1 + lpm / 5)) : 2;
    const durW = outFlow ? Math.max(0.5, 3.2 / (1 + (outLpm || 5) / 5)) : 2;

    this._color('g-rete', fixed('rete') || COLD);
    this._color('g-src', fixed('rete') || COLD);
    const openCol = col('stop', PDC_COL.open);
    this._color('g-stop', stopState === null ? null : stopState ? PDC_COL.closed : openCol);
    this._text('t-stop', stopState === null ? '—' : stopState ? this._t.closed : this._t.open,
      stopState === null ? '' : stopState ? PDC_COL.closed : openCol);

    this._color('g-meter', fixed('contatore') || (meterFlow ? COLD : null));
    this._text('t-lpm', lpm === null ? '—' : f1(lpm));
    // Totale del contatore (m³ con due decimali, litri senza) e valvola comandata dal contatore
    const stTot = this._st('acqua_totale');
    const vTot = stTot ? parseFloat(stTot.state) : NaN;
    const uTot = stTot ? String(stTot.attributes.unit_of_measurement || 'm³') : '';
    this._text('t-mtot', isNaN(vTot) ? '' : (/^l$/i.test(uTot) ? f0(vTot) : f2(vTot)) + ' ' + uTot);
    const cValve = stopState === null ? null : stopState ? PDC_COL.closed : openCol;
    if (cValve) this._els['m-valve'].style.setProperty('--v', cValve);
    else this._els['m-valve'].style.removeProperty('--v');
    this._text('t-mvalve', stopState === null ? '—' : stopState ? this._t.closed : this._t.open, cValve || '');

    // Rete -> contatore -> puffer segue il contatore; se il contatore non c'è segue il flusso verso casa
    this._flow('wa', METER ? meterFlow : outFlow, COLD, METER ? durM : durW);
    this._flow('wb', outFlow, COLD, durW);
    this._flow('wout', outFlow, COLD, durW);
    this._color('jn-w', COLD);

    // Puffer e autoclave
    this._color('g-puffer', col('puffer', COLD));
    this._litri('t-puffer-l', 'puffer_livello', c.puffer_litri, null);
    if (has('puffer_livello')) this._level('fill-puffer', this._num('puffer_livello'), col('puffer', COLD));
    this._color('g-auto', fixed('autoclave') || (acRun ? COLD : null));
    this._els['g-auto'].classList.toggle('run', !!acRun);
    if (acRpm) {
      const spin = Math.max(0.25, Math.min(1.5, 2400 / acRpm)).toFixed(2) + 's';
      this._els['g-auto'].style.setProperty('--spin', spin);
    }
    const acBlocked = this._acBlocked();
    let acTxt;
    if (acBlocked) acTxt = this._t.blocked;
    else if (acRpm !== null) acTxt = acRun ? f0(acRpm) + ' rpm' : this._t.standby;
    else acTxt = acRun ? this._t.running : this._t.standby;
    this._text('t-ac-rpm', acTxt, acBlocked ? PDC_COL.closed : acRun ? col('autoclave', COLD) : '');
    this._text('t-ac-bar', acBar === null ? '' : f1(acBar) + ' bar');

    // Ricircolo: linea dal bollitore che si innesta sulla linea dell'acqua
    const cRic = col('ricircolo', cAcs);
    this._flow('whot', recOn, cRic, 1.8);
    this._color('g-rpump', fixed('ricircolo') || (recOn ? cRic : null));
    this._els['g-rpump'].classList.toggle('run', recOn);

    // Pompa sentina: accesa quando assorbe corrente; senza sensore di potenza, quando l'energia è appena salita
    if (SENT) {
      const cSent = col('sentina', COLD);
      const sKw = this._kw('sentina_potenza');
      const sOn = this._on('sentina_stato'); // false = senza alimentazione
      let sRun = false;
      if (sKw !== null) sRun = sKw > 0.005;
      else if (has('sentina_energia')) {
        const se = this._st('sentina_energia');
        sRun = !!(se && parseFloat(se.state) > 0 && this._recentChange(this._ids('sentina_energia')[0], se));
      } else if (sOn !== null) sRun = sOn;
      if (sOn === false) sRun = false;
      let sTxt;
      if (sOn === false) sTxt = this._t.pumpOff;
      else if (sRun) sTxt = sKw !== null ? (sKw < 1 ? f0(sKw * 1000) + ' W' : f1(sKw) + ' kW') : this._t.running;
      else sTxt = this._t.pumpStopped;
      this._color('g-sentina', fixed('sentina') || (sRun ? cSent : null));
      this._els['g-sentina'].classList.toggle('run', sRun);
      this._text('t-sent', sTxt, sOn === false ? PDC_COL.closed : sRun ? cSent : '');
      const se = this._st('sentina_energia');
      let kwh = se ? parseFloat(se.state) : NaN;
      if (!isNaN(kwh)) {
        const u = String(se.attributes.unit_of_measurement || 'kWh');
        if (u === 'Wh') kwh /= 1000;
        else if (u === 'MWh') kwh *= 1000;
      }
      this._text('t-sent-kwh', isNaN(kwh) ? '' : (kwh < 10 ? f2(kwh) : f1(kwh)) + ' kWh');
      this._flow('ws', sRun, cSent, 1.6);
    }

    // Rubinetto
    this._color('g-tap', fixed('rubinetto') || (outFlow ? COLD : null));
    // portata verso i rubinetti, dentro l'icona dell'acqua
    this._text('t-tap', outFlow && outLpm > 0.05 ? f1(outLpm) + ' L/min' : '', outFlow ? COLD : '');
    this._els['g-tap'].classList.toggle('run', outFlow);

    // Litri di oggi
    let litriOggi = null;
    const so = this._st('acqua_oggi');
    if (so && !isNaN(parseFloat(so.state))) {
      litriOggi = parseFloat(so.state) * this._toLitri(so.attributes.unit_of_measurement);
    } else if (has('acqua_totale')) {
      this._fetchOggi();
      if (this._oggi !== null && this._oggi !== undefined) {
        const st = this._st('acqua_totale');
        litriOggi = this._oggi * this._toLitri(st && st.attributes.unit_of_measurement);
      }
    }
    this._text('t-oggi', litriOggi === null ? '' : this._t.today(f0(litriOggi)));
  }

  // Valore cambiato negli ultimi 90 secondi, senza fidarsi dell'orologio del dispositivo: conta il momento in cui la card
  // ha visto cambiare il valore; per il primo stato letto si usa last_changed solo se l'orologio è plausibile (-5 / +90 s)
  _recentChange(id, s) {
    const now = Date.now();
    if (!this._changes) this._changes = new Map();
    const prev = this._changes.get(id);
    if (!prev || prev.state !== s.state) this._changes.set(id, { state: s.state, t: prev ? now : 0 });
    const seen = this._changes.get(id).t;
    if (seen && now - seen < 90000) return true;
    const age = s.last_changed ? now - new Date(s.last_changed).getTime() : Infinity;
    return age > -5000 && age < 90000;
  }

  _toLitri(unit) {
    const u = String(unit || 'L').toLowerCase().replace(/\s/g, '');
    if (u === 'm³' || u === 'm3') return 1000;
    if (u === 'gal') return 3.78541;
    if (u === 'ml') return 0.001;
    return 1;
  }

  // Variazione di oggi del contatore, dalle statistiche del recorder (sola lettura)
  _fetchOggi() {
    const id = this._ids('acqua_totale')[0];
    if (!id || typeof this._hass.callWS !== 'function') return;
    const now = Date.now();
    if (this._oggiTs && now - this._oggiTs < 5 * 60 * 1000) return;
    this._oggiTs = now;
    this._hass
      .callWS({
        type: 'recorder/statistic_during_period',
        statistic_id: id,
        calendar: { period: 'day' },
        types: ['change'],
      })
      .then((r) => {
        this._oggi = r && typeof r.change === 'number' ? r.change : null;
        this._update();
      })
      .catch(() => {
        this._oggi = null;
      });
  }
}

// ===================== EDITOR VISUALE =====================
// Un gruppo per componente: entità, nome e colore insieme.


const PDC_FIELD_SELECTORS = {
  ...pdcDaCampi('sel'),
  title: { text: {} },
  animazioni_sempre: { boolean: {} },
  lingua: {
    select: {
      mode: 'dropdown',
      options: [
        { value: 'auto', label: 'Automatica (come Home Assistant)' },
        { value: 'it', label: 'Italiano' },
        { value: 'en', label: 'English' },
      ],
    },
  },
  fv_compatto: { boolean: {} },
  alba_tramonto: { boolean: {} },
  batteria_inverti: { boolean: {} },
  batteria_colora: { boolean: {} },
  acs_litri: { number: { min: 0, max: 5000, step: 1, mode: 'box', unit_of_measurement: 'L' } },
  puffer_litri: { number: { min: 0, max: 5000, step: 1, mode: 'box', unit_of_measurement: 'L' } },
  batteria_min: { number: { min: 0, max: 100, step: 1, mode: 'box', unit_of_measurement: '%' } },
  batteria_max: { number: { min: 0, max: 100, step: 1, mode: 'box', unit_of_measurement: '%' } },
  rete_inverti: { boolean: {} },
  conferma_prese: { boolean: {} },
  soglia_energia: { number: { min: 0, max: 2, step: 0.01, mode: 'box', unit_of_measurement: 'kW' } },
  soglia_pdc: { number: { min: 0, max: 2, step: 0.05, mode: 'box', unit_of_measurement: 'kW' } },
  soglia_acs: { number: { min: 0, max: 2, step: 0.05, mode: 'box', unit_of_measurement: 'kW' } },
  acqua_portata_unita: {
    select: {
      mode: 'dropdown',
      options: [
        { value: 'auto', label: 'Automatica (dal sensore)' },
        { value: 'L/min', label: 'L/min' },
        { value: 'L/h', label: 'L/h' },
        { value: 'm³/h', label: 'm³/h' },
        { value: 'gal/h', label: 'gal/h' },
      ],
    },
  },
  puffer: { boolean: {} },
  acqua_separata: { boolean: {} },
};

// [chiave, titolo, icona, campi]; "nome_x" e "colore_x" si riferiscono alle sezioni nomi/colori
const PDC_GROUPS = [
  ['fotovoltaico', 'Fotovoltaico e inverter', 'mdi:solar-power', ['fv_potenza', 'inverter_1_potenza', 'inverter_2_potenza', 'fv_compatto', 'alba_tramonto', 'sole', 'fv_previsione', 'meteo', 'nome_fotovoltaico', 'nome_alba', 'nome_tramonto', 'nome_inverter_1', 'nome_inverter_2', 'colore_fotovoltaico', 'colore_inverter', 'ups_batteria', 'nome_ups', 'colore_ups']],
  ['batteria', 'Batteria di accumulo', 'mdi:home-battery', ['batteria_livello', 'batteria_potenza', 'batteria_inverti', 'batteria_colora', 'batteria_min', 'batteria_max', 'nome_batteria', 'colore_batteria']],
  ['rete_elettrica', 'Rete elettrica', 'mdi:transmission-tower', ['rete_potenza', 'rete_inverti', 'rete_stato', 'nome_rete_elettrica', 'colore_rete_elettrica']],
  ['casa', 'Casa', 'mdi:home-lightning-bolt', ['casa_potenza', 'casa_temperatura', 'allarme', 'nome_casa', 'colore_casa']],
  ['cancello', 'Cancello (sotto la casa)', 'mdi:gate', ['cancello_stato', 'cancello_luce', 'nome_cancello', 'colore_cancello']],
  ['prese', 'Prese tettoia e ingresso', 'mdi:power-socket-eu', ['tettoia_prese', 'ingresso_prese', 'conferma_prese', 'nome_tettoia', 'nome_ingresso', 'colore_prese']],
  ['esterno', 'Temperatura esterna', 'mdi:thermometer', ['temperatura_esterna', 'nome_esterno', 'colore_esterno', 'tcolora_esterno', 'tmin_esterno', 'tmax_esterno']],
  ['locale', 'Locale caldaia', 'mdi:home-thermometer', ['locale_temperatura', 'locale_umidita', 'nome_locale', 'colore_locale', 'tcolora_locale', 'tmin_locale', 'tmax_locale']],
  ['pompa_di_calore', 'Pompa di calore', 'mdi:heat-pump', ['pdc_potenza', 'riscaldamento', 'raffrescamento', 'soglia_pdc', 'nome_pompa_di_calore', 'colore_pompa_di_calore']],
  ['valvola_3_vie', 'Valvola 3 vie (ciclo ACS)', 'mdi:valve', ['acs_potenza', 'acs_attiva', 'soglia_acs', 'nome_valvola_3_vie', 'colore_valvola_3_vie']],
  ['mandata', 'Mandata', 'mdi:thermometer-chevron-up', ['pdc_mandata', 'nome_mandata', 'colore_mandata', 'tcolora_mandata', 'tmin_mandata', 'tmax_mandata']],
  ['ritorno', 'Ritorno', 'mdi:thermometer-chevron-down', ['pdc_ritorno', 'nome_ritorno', 'colore_ritorno', 'tcolora_ritorno', 'tmin_ritorno', 'tmax_ritorno']],
  ['bollitore', 'Bollitore', 'mdi:water-boiler', ['acs_temperatura', 'acs_setpoint', 'acs_livello', 'acs_litri', 'nome_bollitore', 'colore_bollitore', 'tcolora_bollitore', 'tmin_bollitore', 'tmax_bollitore']],
  ['accumulo', 'Accumulo', 'mdi:storage-tank', ['accumulo_temperatura', 'accumulo_setpoint', 'nome_accumulo', 'colore_accumulo', 'tcolora_accumulo', 'tmin_accumulo', 'tmax_accumulo']],
  ['ingresso_accumulo', 'Ingresso accumulo', 'mdi:import', ['accumulo_ingresso', 'nome_ingresso_accumulo', 'colore_ingresso_accumulo', 'tcolora_ingresso_accumulo', 'tmin_ingresso_accumulo', 'tmax_ingresso_accumulo']],
  ['circolatore', 'Circolatore pavimento', 'mdi:pump', ['circolatore', 'nome_circolatore', 'colore_circolatore']],
  ['pavimento', 'Pavimento', 'mdi:heating-coil', ['pavimento_mandata', 'pavimento_ritorno', 'nome_pavimento', 'colore_pavimento', 'tcolora_pavimento', 'tmin_pavimento', 'tmax_pavimento']],
  ['stanze', 'Stanze (colori delle temperature)', 'mdi:floor-plan', ['colore_stanze', 'tcolora_stanze', 'tmin_stanze', 'tmax_stanze']],
  ['rete', 'Rete e linee acqua', 'mdi:water', ['nome_rete', 'colore_rete', 'colore_acqua_fredda']],
  ['stop', 'Stop acqua', 'mdi:pipe-valve', ['acqua_valvola', 'nome_stop', 'colore_stop']],
  ['contatore', 'Contatore', 'mdi:counter', ['acqua_portata', 'acqua_portata_unita', 'acqua_totale', 'acqua_oggi', 'acqua_separata', 'nome_contatore', 'colore_contatore']],
  ['puffer', 'Puffer', 'mdi:storage-tank-outline', ['puffer', 'puffer_livello', 'puffer_litri', 'nome_puffer', 'colore_puffer']],
  ['autoclave', 'Autoclave', 'mdi:water-pump', ['autoclave_velocita', 'autoclave_pressione', 'autoclave_portata', 'autoclave_stato', 'autoclave_comando', 'nome_autoclave', 'colore_autoclave']],
  ['ricircolo', 'Ricircolo', 'mdi:reload', ['ricircolo', 'nome_ricircolo', 'colore_ricircolo']],
  ['rubinetto', 'Rubinetto', 'mdi:faucet', ['nome_rubinetto', 'colore_rubinetto']],
  ['sentina', 'Pompa sentina', 'mdi:water-pump', ['sentina_potenza', 'sentina_energia', 'sentina_stato', 'nome_sentina', 'colore_sentina']],
];

const PDC_OPT_KEYS = ['title', 'lingua', 'animazioni_sempre', 'acqua_portata_unita', 'puffer', 'acs_litri', 'puffer_litri', 'conferma_prese', 'soglia_pdc', 'soglia_acs', 'soglia_energia', 'batteria_inverti', 'rete_inverti', 'batteria_colora', 'batteria_min', 'batteria_max', 'fv_compatto', 'alba_tramonto', 'acqua_separata'];

const PDC_TNUM = { number: { min: -30, max: 100, step: 1, mode: 'box', unit_of_measurement: '°C' } };

function pdcSelectorFor(field, lang = 'it') {
  if (field.startsWith('tcolora_')) return { boolean: {} };
  if (field.startsWith('tmin_') || field.startsWith('tmax_')) return PDC_TNUM;
  if (field.startsWith('nome_')) return { text: {} };
  if (field.startsWith('colore_')) return { ui_color: { include_none: true } };
  const sel = PDC_FIELD_SELECTORS[field] || { text: {} };
  // le voci dei menu a tendina seguono la lingua dell'editor
  if (lang === 'en' && sel.select) {
    return { select: { ...sel.select, options: sel.select.options.map((o) => ({ ...o, label: PDC_ED_EN.options[o.label] || o.label })) } };
  }
  return sel;
}

const pdcGroup = ([key, title, icon, fields], lang = 'it') => ({
  type: 'expandable',
  name: 'g_' + key,
  flatten: true,
  title: lang === 'en' ? PDC_ED_EN.groups[key] || title : title,
  icon,
  schema: fields.map((f) => ({ name: f, selector: pdcSelectorFor(f, lang) })),
});

// Campi di ogni utenza ("u0_entity", "u0_nome"...); dopo l'ultima c'è un gruppo vuoto per aggiungerne una
const PDC_U_FIELDS = ['entity', 'nome', 'icona', 'colore', 'nascondi', 'soglia'];
const PDC_U_SELECTORS = {
  entity: { entity: {} },
  nome: { text: {} },
  icona: { icon: {} },
  colore: { ui_color: { include_none: true } },
  nascondi: { boolean: {} },
  soglia: { number: { mode: 'box', step: 'any' } },
};

// Campi di ogni stanza ("r0_entity", "r0_nome"); dopo l'ultima c'è un gruppo vuoto per aggiungerne una (al massimo PDC_MAX_STANZE)
const PDC_R_FIELDS = ['entity', 'nome', 'aperto'];
const PDC_R_SELECTORS = {
  entity: { entity: { domain: 'sensor' } },
  nome: { text: {} },
  aperto: { entity: { domain: ['binary_sensor', 'switch', 'input_boolean', 'valve', 'climate', 'sensor'] } },
};

// Le tre parti della card, nello stesso ordine del disegno: [chiave, titolo, icona, campi della sezione, gruppi]
const PDC_SECTIONS = [
  ['energia', 'Energia', 'mdi:lightning-bolt', ['nome_sezione_energia', 'soglia_energia'],
    ['esterno', 'fotovoltaico', 'batteria', 'rete_elettrica', 'casa', 'cancello', 'prese']],
  ['impianto', 'Pompa di calore e impianto', 'mdi:heat-pump', ['nome_sezione_impianto', 'nome_setpoint'],
    ['locale', 'pompa_di_calore', 'valvola_3_vie', 'mandata', 'ritorno', 'bollitore', 'accumulo', 'ingresso_accumulo', 'circolatore', 'pavimento', 'stanze']],
  ['acqua', 'Acqua sanitaria', 'mdi:water', ['nome_sezione_acqua'],
    ['rete', 'stop', 'contatore', 'puffer', 'autoclave', 'ricircolo', 'rubinetto', 'sentina']],
];

function pdcEditorSchema(config, lang = 'it') {
  const en = lang === 'en';
  const n = Array.isArray(config.utenze) ? config.utenze.length : 0;
  const nR = Math.min(PDC_MAX_STANZE, Array.isArray(config.stanze) ? config.stanze.length : 0);
  const byKey = Object.fromEntries(PDC_GROUPS.map((g) => [g[0], g]));
  const out = ['title', 'lingua', 'animazioni_sempre'].map((name) => ({ name, selector: pdcSelectorFor(name, lang) }));
  for (const [key, itTitle, icon, fields, groups] of PDC_SECTIONS) {
    const title = en ? PDC_ED_EN.sections[key] : itTitle;
    const schema = fields.map((f) => ({ name: f, selector: pdcSelectorFor(f, lang) }));
    for (const gk of groups) {
      // le stanze del pavimento: una riga ciascuna, prima dei loro colori
      if (gk === 'stanze') {
        for (let i = 0; i <= Math.min(nR, PDC_MAX_STANZE - 1); i++) {
          const add = i === nR;
          schema.push({
            type: 'expandable',
            name: 'g_r' + i,
            flatten: true,
            title: en ? (add ? 'Add room' : 'Room ' + (i + 1)) : add ? 'Aggiungi stanza (temperatura nel pavimento)' : 'Stanza ' + (i + 1),
            icon: add ? 'mdi:plus' : 'mdi:thermometer',
            schema: (add ? ['entity'] : PDC_R_FIELDS).map((f) => ({ name: `r${i}_${f}`, selector: PDC_R_SELECTORS[f] })),
          });
        }
      }
      schema.push(pdcGroup(byKey[gk], lang));
    }
    if (key === 'energia') {
      // utenze elettriche: escono dalla casa
      for (let i = 0; i <= n; i++) {
        const add = i === n;
        schema.push({
          type: 'expandable',
          name: 'g_u' + i,
          flatten: true,
          title: en ? (add ? 'Add electric load' : 'Electric load ' + (i + 1)) : add ? 'Aggiungi utenza elettrica' : 'Utenza ' + (i + 1),
          icon: add ? 'mdi:plus' : 'mdi:power-plug-outline',
          schema: (add ? ['entity'] : PDC_U_FIELDS).map((f) => ({ name: `u${i}_${f}`, selector: PDC_U_SELECTORS[f] })),
        });
      }
    }
    out.push({ type: 'expandable', name: 's_' + key, flatten: true, title, icon, schema });
  }
  return out;
}

const PDC_LABELS = {
  ...pdcDaCampi('label'),
  title: 'Titolo della card',
  lingua: 'Lingua dei testi nella card (nomi predefiniti, stati)',
  animazioni_sempre: 'Animazioni anche con "riduci animazioni" attivo sul telefono',
  colore_ups: 'Colore UPS carico',
  nome_fotovoltaico: 'Nome pannelli',
  nome_inverter_1: 'Nome inverter 1',
  nome_inverter_2: 'Nome inverter 2',
  colore_inverter: 'Colore inverter',
  fv_compatto: 'Più piccolo quando non produce (luna di notte, nuvola di giorno)',
  alba_tramonto: 'Ora di alba (a sinistra) e tramonto (a destra) dei pannelli',
  nome_alba: 'Scritta prima dell’ora di alba',
  nome_tramonto: 'Scritta prima dell’ora di tramonto',
  colore_sentina: 'Colore pompa e linea',
  batteria_inverti: 'Segno invertito (positiva = in carica)',
  batteria_colora: 'Colore secondo la carica (rosso scarica → verde carica)',
  acs_litri: 'Capacità del bollitore in litri',
  puffer_litri: 'Capacità del puffer in litri',
  batteria_min: 'Rosso fino a',
  batteria_max: 'Verde da',
  rete_inverti: 'Segno invertito (positiva = immissione)',
  soglia_energia: 'Rete e batteria animate sopra (0 = sempre)',
  colore_prese: 'Colore pulsanti accesi',
  conferma_prese: 'Chiedi conferma prima di accendere o spegnere',
  nome_sezione_energia: 'Nome della sezione',
  colore_rete_elettrica: 'Colore icona e linea',
  colore_fotovoltaico: 'Colore icona e linea',
  colore_batteria: 'Colore batteria e linea',
  colore_casa: 'Colore icona e linea',
  soglia_pdc: 'Accesa sopra',
  soglia_acs: 'Ciclo ACS sopra',
  acqua_portata_unita: 'Unità della portata',
  puffer: 'Mostra anche senza autoclave',
  acqua_separata: 'Rete e stop come icone separate (non dentro il contatore)',
  nome_sezione_impianto: 'Nome della sezione',
  nome_sezione_acqua: 'Nome della sezione',
  nome_setpoint: 'Scritta prima del setpoint',
  colore_acqua_fredda: 'Colore delle linee acqua',
  colore_mandata: 'Colore linea',
  colore_ritorno: 'Colore linea',
  colore_ingresso_accumulo: 'Colore linea',
  colore_bollitore: 'Colore serbatoio',
  colore_accumulo: 'Colore serbatoio',
  colore_puffer: 'Colore serbatoio',
  colore_pavimento: 'Colore disegno e linee',
  colore_stanze: 'Colore fisso di pallini e valori',
  colore_ricircolo: 'Colore pompa e linea',
};

// Editor in inglese (la lingua dell'editor è quella di Home Assistant; l'italiano è nelle tabelle sopra)
const PDC_ED_EN = {
  groups: {
    fotovoltaico: 'Solar and inverters', batteria: 'Storage battery', rete_elettrica: 'Electric grid', casa: 'Home',
    cancello: 'Gate (below the house)', prese: 'Canopy and entrance sockets', esterno: 'Outdoor temperature', locale: 'Boiler room',
    pompa_di_calore: 'Heat pump', valvola_3_vie: '3-way valve (hot water cycle)', mandata: 'Supply', ritorno: 'Return',
    bollitore: 'Boiler', accumulo: 'Buffer tank', ingresso_accumulo: 'Buffer tank inlet', circolatore: 'Floor pump', pavimento: 'Floor',
    stanze: 'Rooms (temperature colours)', rete: 'Mains and water lines', stop: 'Water stop', contatore: 'Meter', puffer: 'Break tank', autoclave: 'Booster pump',
    ricircolo: 'Recirculation', rubinetto: 'Tap', sentina: 'Sump pump',
  },
  sections: { energia: 'Energy', impianto: 'Heat pump and heating', acqua: 'Domestic water' },
  options: { 'Automatica (dal sensore)': 'Automatic (from the sensor)', 'Automatica (come Home Assistant)': 'Automatic (as Home Assistant)' },
  labels: {
    temperatura_esterna: 'Temperature sensor', fv_potenza: 'Power produced (total)', inverter_1_potenza: 'Inverter 1: power',
    inverter_2_potenza: 'Inverter 2: power', ups_batteria: 'Inverter UPS: battery charge (%, flashing red below 100%)',
    sole: 'Sun (sunrise and sunset)', fv_previsione: 'Production forecast now', meteo: 'Weather (rain or snow under the cloud)',
    batteria_livello: 'Charge level (%)', batteria_potenza: 'Power (positive = discharging)',
    rete_potenza: 'Power (positive = import from the grid)', rete_stato: 'Grid status (on = connected)',
    casa_potenza: 'House consumption', casa_temperatura: 'House temperature (small, in the roof above the shield)',
    allarme: 'Alarm (shield in the house roof)', cancello_stato: 'Gate open/closed (on or open = open)',
    cancello_luce: 'Gate light (on = lit)', tettoia_prese: 'Canopy socket (button: turns on/off)',
    ingresso_prese: 'Entrance socket (button: turns on/off)', locale_temperatura: 'Room temperature', locale_umidita: 'Room humidity',
    pdc_potenza: 'Power (one or more sensors, summed)', riscaldamento: 'Heating mode', raffrescamento: 'Cooling mode',
    acs_potenza: 'Hot water cycle power (tank)', acs_attiva: 'Or: hot water cycle active (on/off)',
    pdc_mandata: 'Temperature sensor', pdc_ritorno: 'Temperature sensor', acs_temperatura: 'Temperature sensor',
    acs_setpoint: 'Setpoint (small number in the tank)', accumulo_temperatura: 'Temperature sensor',
    accumulo_setpoint: 'Setpoint (small number in the tank)', accumulo_ingresso: 'Temperature sensor', circolatore: 'Pump status',
    pavimento_mandata: 'Supply temperature', pavimento_ritorno: 'Return temperature',
    acs_livello: 'Water level in % (the drawing rises and falls)', puffer_livello: 'Break tank water level in % (the drawing rises and falls)',
    acqua_valvola: 'Valve (on = open)', acqua_portata: 'Flow rate',
    acqua_totale: "Total meter (m³ inside the meter; also calculates today's litres)", acqua_oggi: 'Or: litres today',
    autoclave_velocita: 'Speed (rpm)', autoclave_pressione: 'Pressure', autoclave_portata: 'Flow rate', autoclave_stato: 'Status',
    autoclave_comando: 'Booster lock (opens when tapping the booster)', ricircolo: 'Recirculation pump',
    sentina_potenza: 'Power (on when drawing current)', sentina_energia: 'Energy used', sentina_stato: 'Power supply (off = off)',
    title: 'Card title', lingua: 'Language of the texts in the card (default names, states)',
    animazioni_sempre: 'Animations even with "reduce motion" on the phone', colore_ups: 'Charged UPS colour',
    nome_fotovoltaico: 'Panels name', nome_inverter_1: 'Inverter 1 name', nome_inverter_2: 'Inverter 2 name',
    colore_inverter: 'Inverter colour', fv_compatto: 'Smaller when not producing (moon at night, cloud by day)',
    alba_tramonto: 'Sunrise time (left) and sunset time (right) of the panels', nome_alba: 'Text before the sunrise time',
    nome_tramonto: 'Text before the sunset time', colore_sentina: 'Pump and line colour',
    batteria_inverti: 'Inverted sign (positive = charging)', batteria_colora: 'Colour by charge (red empty → green full)',
    acs_litri: 'Boiler capacity in litres', puffer_litri: 'Break tank capacity in litres', batteria_min: 'Red up to',
    batteria_max: 'Green from', rete_inverti: 'Inverted sign (positive = export)',
    soglia_energia: 'Grid and battery animated above (0 = always)', colore_prese: 'Colour of buttons when on',
    conferma_prese: 'Ask for confirmation before switching', nome_sezione_energia: 'Section name',
    colore_rete_elettrica: 'Icon and line colour', colore_fotovoltaico: 'Icon and line colour', colore_batteria: 'Battery and line colour',
    colore_casa: 'Icon and line colour', soglia_pdc: 'On above', soglia_acs: 'Hot water cycle above',
    acqua_portata_unita: 'Flow rate unit', puffer: 'Show even without a booster pump',
    acqua_separata: 'Mains and stop as separate icons (not inside the meter)', nome_sezione_impianto: 'Section name',
    nome_sezione_acqua: 'Section name', nome_setpoint: 'Text before the setpoint', colore_acqua_fredda: 'Colour of the water lines',
    colore_mandata: 'Line colour', colore_ritorno: 'Line colour', colore_ingresso_accumulo: 'Line colour',
    colore_bollitore: 'Tank colour', colore_accumulo: 'Tank colour', colore_puffer: 'Tank colour',
    colore_pavimento: 'Drawing and lines colour', colore_stanze: 'Fixed colour of dots and values', colore_ricircolo: 'Pump and line colour',
  },
  generic: {
    nome: 'Name', colore: 'Icon colour', tcolora: 'Colour name, value and icon with the temperature', tmin: 'Light blue up to', tmax: 'Red from',
    u: { entity: 'Entity', nome: 'Name', icona: 'Icon', colore: 'Colour', nascondi: 'Hide when off', soglia: 'On above' },
    r: { entity: 'Temperature sensor', nome: 'Name', aperto: 'Open (blinking dot)' },
  },
  help: {
    nome: 'Leave empty to show no text',
    colore: 'Always applies, even when stopped. None = automatic (temperature or state, grey when stopped)',
    default: 'Default: ',
    colore_rete_elettrica: 'None = blue when importing, purple when exporting',
    litri: 'With the level: shows the quantity in litres. Empty = quantity not shown',
    batteria_colora: 'Colours battery, line, percentage and name. A fixed colour, if chosen, applies to the drawing',
    rete_stato: 'If the grid goes down, "disconnected" is shown under the grid',
    u_soglia: "In the sensor's unit. Empty = power above 10 W, other values above 0",
    u_entity: 'Power (W or kW) or another sensor: state, percentage…',
    autoclave_comando: 'A select with Abilita / Disabilita options (enable / disable), or a switch (off = blocked)',
    sole: 'Empty = sun.sun',
    temperatura_esterna: 'Shown small to the left of the house roof (without the energy section: in the heating system title)',
    fv_previsione: 'For example Forecast.Solar: with 0 W expected it is night (moon), otherwise bad weather (cloud)',
    sentina_energia: 'Without the power sensor, the pump is considered on when this value has just increased',
    r_aperto: "The room's heating actuator: when it is open (on, open, heating) water flows and the dot blinks",
  },
};

// Etichetta di un campo dell'editor nella lingua indicata
function pdcLabel(sch, lang = 'it') {
  const n = sch.name;
  if (lang === 'en') {
    const E = PDC_ED_EN;
    if (E.labels[n]) return E.labels[n];
    const um = /^u\d+_(\w+)$/.exec(n);
    if (um) return E.generic.u[um[1]];
    const rm = /^r\d+_(\w+)$/.exec(n);
    if (rm) return E.generic.r[rm[1]];
    if (n.startsWith('nome_')) return E.generic.nome;
    if (n.startsWith('colore_')) return E.generic.colore;
    if (n.startsWith('tcolora_')) return E.generic.tcolora;
    if (n.startsWith('tmin_')) return E.generic.tmin;
    if (n.startsWith('tmax_')) return E.generic.tmax;
    return sch.title || n;
  }
  if (PDC_LABELS[n]) return PDC_LABELS[n];
  const um = /^u\d+_(\w+)$/.exec(n);
  if (um) return { entity: 'Entità', nome: 'Nome', icona: 'Icona', colore: 'Colore', nascondi: 'Nascondi quando è spenta', soglia: 'Accesa sopra' }[um[1]];
  const rm = /^r\d+_(\w+)$/.exec(n);
  if (rm) return { entity: 'Sensore di temperatura', nome: 'Nome', aperto: 'Aperto (pallino lampeggiante)' }[rm[1]];
  if (n.startsWith('nome_')) return 'Nome';
  if (n.startsWith('colore_')) return 'Colore icona';
  if (n.startsWith('tcolora_')) return 'Colora nome, valore e icona con la temperatura';
  if (n.startsWith('tmin_')) return 'Celeste fino a';
  if (n.startsWith('tmax_')) return 'Rosso da';
  return sch.title || n;
}

// Testo di aiuto sotto un campo dell'editor (undefined = nessuno)
function pdcHelper(sch, lang = 'it') {
  const n = sch.name;
  const en = lang === 'en';
  const H = PDC_ED_EN.help;
  if (n.startsWith('nome_')) return en ? H.nome : 'Lascia vuoto per non mostrare nessuna scritta';
  if (n === 'colore_rete_elettrica') return en ? H.colore_rete_elettrica : 'Nessuno = blu in prelievo, viola in immissione';
  if (n.startsWith('colore_')) return en ? H.colore : 'Vale sempre, anche da fermo. Nessuno = automatico (temperatura o stato, grigio da fermo)';
  if (n.startsWith('tmin_') || n.startsWith('tmax_')) {
    const d = PDC_TEMP_RANGE[n.slice(5)] || [10, 55];
    return (en ? H.default : 'Predefinito: ') + (n.startsWith('tmin_') ? d[0] : d[1]) + ' °C';
  }
  if (n === 'acs_litri' || n === 'puffer_litri') return en ? H.litri : 'Con il livello: mostra la quantità in litri. Vuoto = quantità non mostrata';
  if (n === 'batteria_min') return (en ? H.default : 'Predefinito: ') + '0 %';
  if (n === 'batteria_max') return (en ? H.default : 'Predefinito: ') + '100 %';
  if (n === 'batteria_colora') return en ? H.batteria_colora : 'Colora batteria, linea, percentuale e nome. Un colore fisso, se scelto, vale per il disegno';
  if (n === 'rete_stato') return en ? H.rete_stato : 'Se la rete si stacca, sotto la rete compare "staccata"';
  if (/^u\d+_soglia$/.test(n)) return en ? H.u_soglia : "Nell'unità del sensore. Vuoto = potenze sopra 10 W, altri valori sopra 0";
  if (/^u\d+_entity$/.test(n)) return en ? H.u_entity : 'Potenza (W o kW) oppure un altro sensore: stato, percentuale…';
  if (n === 'autoclave_comando') return en ? H.autoclave_comando : 'Un select con le opzioni Abilita / Disabilita, oppure uno switch (off = bloccata)';
  if (n === 'sole') return en ? H.sole : 'Vuoto = sun.sun';
  if (n === 'temperatura_esterna') return en ? H.temperatura_esterna : 'Compare piccola a sinistra del tetto della casa (senza la parte energia: nel titolo dell’impianto)';
  if (n === 'fv_previsione') return en ? H.fv_previsione : 'Per esempio Forecast.Solar: con 0 W previsti è notte (luna), altrimenti brutto tempo (nuvola)';
  if (n === 'sentina_energia') return en ? H.sentina_energia : 'Senza il sensore di potenza, la pompa risulta accesa quando questo valore è appena salito';
  if (/^r\d+_aperto$/.test(n)) return en ? H.r_aperto : 'Testina del riscaldamento della stanza: se è aperta (on, open, heating) l’acqua scorre e il pallino lampeggia';
  return undefined;
}

class PdcFlowCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
    else this._render();
  }

  connectedCallback() {
    this._load();
  }

  // ha-form viene caricato da HA solo quando serve: lo forziamo aprendo l'editor di una card standard
  async _load() {
    if (!customElements.get('ha-form') && window.loadCardHelpers) {
      try {
        const helpers = await window.loadCardHelpers();
        const card = await helpers.createCardElement({ type: 'entities', entities: [] });
        if (card && card.constructor.getConfigElement) await card.constructor.getConfigElement();
      } catch (e) {
        /* si riprova al prossimo render */
      }
    }
    this._render();
  }

  _render() {
    if (!this._config || !this._hass || !customElements.get('ha-form')) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      // la lingua dell'editor è quella di Home Assistant (non quella scelta per la card con "lingua:")
      this._form.computeLabel = (sch) => pdcLabel(sch, this._edLang);
      this._form.computeHelper = (sch) => pdcHelper(sch, this._edLang);
      this._form.addEventListener('value-changed', (ev) => {
        ev.stopPropagation();
        const cfg = PdcFlowCardEditor.fromForm(ev.detail.value, this._config, pdcLang(this._config, this._hass));
        this._config = cfg;
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: cfg }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.data = PdcFlowCardEditor.toForm(this._config, pdcLang(this._config, this._hass));
    // il numero di utenze e di stanze cambia i gruppi dell'editor
    const nU = (Array.isArray(this._config.utenze) ? this._config.utenze.length : 0) + '|' + Math.min(PDC_MAX_STANZE, Array.isArray(this._config.stanze) ? this._config.stanze.length : 0);
    const edLang = pdcLang({}, this._hass);
    if (this._schemaN !== nU || this._edLang !== edLang) {
      this._edLang = edLang;
      this._form.schema = pdcEditorSchema(this._config, edLang);
      this._schemaN = nU;
    }
  }

  // Dalla configurazione YAML ai campi piatti del form
  static toForm(config, lang = 'it') {
    const d = {};
    const ent = config.entities || {};
    for (const k of PDC_ENTITY_KEYS) if (ent[k] !== undefined) d[k] = ent[k];
    const nomi = config.nomi || {};
    const defaults = PDC_NOMI_LANG[lang] || PDC_NOMI;
    for (const k of Object.keys(PDC_NOMI)) d['nome_' + k] = nomi[k] !== undefined && nomi[k] !== null ? String(nomi[k]) : defaults[k];
    for (const [k, v] of Object.entries(config.colori || {})) d['colore_' + k] = v;
    for (const [k, o] of Object.entries(config.temperature || {})) {
      if (!o || typeof o !== 'object') continue;
      if (o.colora !== undefined) d['tcolora_' + k] = !!o.colora;
      if (o.min !== undefined) d['tmin_' + k] = o.min;
      if (o.max !== undefined) d['tmax_' + k] = o.max;
    }
    for (const k of PDC_OPT_KEYS) if (config[k] !== undefined) d[k] = config[k];
    if (!d.acqua_portata_unita) d.acqua_portata_unita = 'auto';
    if (!d.lingua) d.lingua = 'auto';
    d.fv_compatto = config.fv_compatto !== false;
    d.alba_tramonto = config.alba_tramonto !== false;
    if (!d.rete_stato && ent.gateway_stato_rete) d.rete_stato = ent.gateway_stato_rete;
    (Array.isArray(config.utenze) ? config.utenze : []).forEach((u, i) => {
      if (!u || typeof u !== 'object') return;
      const v = {
        entity: u.entity,
        nome: u.nome !== undefined ? u.nome : u.name,
        icona: u.icona || u.icon,
        colore: u.colore !== undefined ? u.colore : u.color,
        nascondi: u.nascondi_a_zero !== undefined ? !!u.nascondi_a_zero : u.display_zero === false ? true : undefined,
        soglia: u.soglia !== undefined ? u.soglia : u.display_zero_tolerance,
      };
      for (const [k, x] of Object.entries(v)) if (x !== undefined && x !== null) d[`u${i}_${k}`] = x;
    });
    (Array.isArray(config.stanze) ? config.stanze : []).slice(0, PDC_MAX_STANZE).forEach((s, i) => {
      if (!s || typeof s !== 'object') return;
      const nome = s.nome !== undefined ? s.nome : s.name;
      if (s.entity) d[`r${i}_entity`] = s.entity;
      if (nome !== undefined && nome !== null) d[`r${i}_nome`] = nome;
      if (s.aperto) d[`r${i}_aperto`] = s.aperto;
    });
    return d;
  }

  // Dai campi del form alla configurazione YAML (i campi vuoti vengono tolti)
  static fromForm(value, original, lang = 'it') {
    const empty = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
    const cfg = { ...original };
    const ent = { ...(original.entities || {}) };
    for (const k of PDC_ENTITY_KEYS) {
      if (empty(value[k])) delete ent[k];
      else ent[k] = value[k];
    }
    // Ordine nello YAML: energia, pompa di calore e impianto, acqua sanitaria (poi eventuali altre chiavi)
    const ordered = {};
    for (const k of PDC_ENTITY_ORDER) if (ent[k] !== undefined) ordered[k] = ent[k];
    for (const k of Object.keys(ent)) if (!(k in ordered)) ordered[k] = ent[k];
    cfg.entities = ordered;
    if (Object.keys(ent).length) delete cfg.demo;

    const nomi = {};
    const defaults = PDC_NOMI_LANG[lang] || PDC_NOMI;
    for (const k of Object.keys(PDC_NOMI)) {
      const v = value['nome_' + k];
      if (empty(v)) nomi[k] = '';
      else if (v !== defaults[k]) nomi[k] = v;
    }
    if (Object.keys(nomi).length) cfg.nomi = nomi;
    else delete cfg.nomi;

    const colori = {};
    for (const k of PDC_COLORI) {
      const v = value['colore_' + k];
      if (!empty(v) && v !== 'none') colori[k] = v;
    }
    if (Object.keys(colori).length) cfg.colori = colori;
    else delete cfg.colori;

    const temps = {};
    for (const k of PDC_TEMPS) {
      const o = {};
      if (value['tcolora_' + k] === true) o.colora = true;
      if (!empty(value['tmin_' + k])) o.min = Number(value['tmin_' + k]);
      if (!empty(value['tmax_' + k])) o.max = Number(value['tmax_' + k]);
      if (Object.keys(o).length) temps[k] = o;
    }
    if (Object.keys(temps).length) cfg.temperature = temps;
    else delete cfg.temperature;

    for (const k of PDC_OPT_KEYS) {
      if (empty(value[k])) delete cfg[k];
      else cfg[k] = value[k];
    }
    if (cfg.acqua_portata_unita === 'auto') delete cfg.acqua_portata_unita;
    if (cfg.lingua === 'auto') delete cfg.lingua;
    if (!cfg.puffer) delete cfg.puffer;
    if (!cfg.conferma_prese) delete cfg.conferma_prese;
    if (!cfg.acqua_separata) delete cfg.acqua_separata;
    if (!cfg.animazioni_sempre) delete cfg.animazioni_sempre;
    if (!cfg.batteria_inverti) delete cfg.batteria_inverti;
    if (!cfg.batteria_colora) delete cfg.batteria_colora;
    if (!cfg.rete_inverti) delete cfg.rete_inverti;
    if (cfg.fv_compatto !== false) delete cfg.fv_compatto;
    if (cfg.alba_tramonto !== false) delete cfg.alba_tramonto;
    delete cfg.pulsanti;
    delete cfg.entities.gateway_stato_rete;

    // Utenze: l'ordine resta quello dell'elenco; svuotando l'entità l'utenza viene tolta
    const old = Array.isArray(original.utenze) ? original.utenze : [];
    const utenze = [];
    for (let i = 0; i <= old.length; i++) {
      const e = value[`u${i}_entity`];
      if (empty(e)) continue;
      const u = { ...(old[i] && typeof old[i] === 'object' ? old[i] : {}) };
      for (const k of ['name', 'icon', 'color', 'display_zero', 'display_zero_tolerance', 'nascondi_a_zero', 'nome', 'icona', 'colore', 'soglia']) delete u[k];
      u.entity = e;
      const nome = value[`u${i}_nome`];
      if (!empty(nome)) u.nome = nome;
      if (!empty(value[`u${i}_icona`])) u.icona = value[`u${i}_icona`];
      const colore = value[`u${i}_colore`];
      if (!empty(colore) && colore !== 'none') u.colore = colore;
      if (value[`u${i}_nascondi`] === true) u.nascondi_a_zero = true;
      if (!empty(value[`u${i}_soglia`])) u.soglia = Number(value[`u${i}_soglia`]);
      utenze.push(u);
    }
    if (utenze.length) {
      cfg.utenze = utenze;
      delete cfg.demo;
    } else delete cfg.utenze;

    // Stanze: come le utenze (svuotando l'entità la stanza viene tolta), al massimo PDC_MAX_STANZE
    const oldR = Array.isArray(original.stanze) ? original.stanze : [];
    const stanze = [];
    for (let i = 0; i <= Math.min(oldR.length, PDC_MAX_STANZE - 1); i++) {
      const e = value[`r${i}_entity`];
      if (empty(e)) continue;
      const s = { ...(oldR[i] && typeof oldR[i] === 'object' ? oldR[i] : {}) };
      delete s.name;
      delete s.nome;
      delete s.aperto;
      s.entity = e;
      const nome = value[`r${i}_nome`];
      if (!empty(nome)) s.nome = nome;
      const aperto = value[`r${i}_aperto`];
      if (!empty(aperto)) s.aperto = aperto;
      stanze.push({ entity: s.entity, ...(s.nome !== undefined ? { nome: s.nome } : {}), ...(s.aperto !== undefined ? { aperto: s.aperto } : {}) });
    }
    if (stanze.length) {
      cfg.stanze = stanze;
      delete cfg.demo;
    } else delete cfg.stanze;
    return pdcOrderConfig(cfg);
  }
}

if (!customElements.get('pdc-flow-card-editor')) {
  customElements.define('pdc-flow-card-editor', PdcFlowCardEditor);
}

if (!customElements.get('pdc-flow-card')) {
  customElements.define('pdc-flow-card', PdcFlowCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: 'pdc-flow-card',
    name: 'PdC Flow Card',
    description: 'Schema animato pompa di calore e acqua sanitaria',
    preview: true,
  });
  console.info(`%c PDC-FLOW-CARD %c v${PDC_VERSION} `, 'background:#ff7043;color:#fff', 'background:#333;color:#fff');
}
