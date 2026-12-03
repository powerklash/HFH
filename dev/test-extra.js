// prove di comportamento (usate da test.js)

const st = (state, attributes = {}) => ({ state, attributes });

// si ridisegna solo quando cambia un'entità usata dalla card
async function skipUpdates({ b, mount, check }) {
  const states = { 'sensor.h': st('1', { unit_of_measurement: 'kW' }) };
  const { p } = await mount(b, { entities: { casa_potenza: 'sensor.h' } }, states);
  const r = await p.evaluate(() => {
    const card = window.card;
    let n = 0;
    const update = card._update.bind(card);
    card._update = () => (n++, update());
    const { states, locale, language } = card._rawHass;
    card.hass = { states: { ...states, 'sensor.altro': { state: '5', attributes: {} } }, locale, language };
    const other = n;
    card.hass = { states: { 'sensor.h': { state: '2', attributes: { unit_of_measurement: 'kW' } } }, locale, language };
    const mine = n - other;
    card._seenAt -= 61000;
    card.hass = { ...card._rawHass };
    return { other, mine, late: n - other - mine, text: card.shadowRoot.getElementById('t-casa').textContent };
  });
  check('aggiornamenti', r, { other: 0, mine: 1, late: 1, text: '2,0 kW' });
  await p.close();
}

// prese: solo interruttori e luci, conferma facoltativa
async function toggles({ b, mount, check }) {
  // answer: null = nessuna risposta, 'yes' / 'no' = tocco sul pulsante del riquadro di conferma
  for (const [name, id, conferma, answer, want] of [
    ['interruttore', 'switch.t', false, null, { calls: 1, info: 0, box: false }],
    ['serratura', 'lock.porta', false, null, { calls: 0, info: 1, box: false }],
    ['conferma: riquadro aperto', 'switch.t', true, null, { calls: 0, info: 0, box: true, text: 'Accendere switch.t?' }],
    ['conferma negata', 'switch.t', true, 'no', { calls: 0, info: 0, box: false }],
    ['conferma data', 'light.l', true, 'yes', { calls: 1, info: 0, box: false }],
  ]) {
    const cfg = { entities: { casa_potenza: 'sensor.h', tettoia_prese: id }, conferma_prese: conferma };
    const { p } = await mount(b, cfg, { 'sensor.h': st('1'), [id]: st('off') });
    const r = await p.evaluate((answer) => {
      const card = window.card;
      const sr = card.shadowRoot;
      const got = { calls: 0, info: 0 };
      card._hass.callService = () => got.calls++;
      card.addEventListener('hass-more-info', () => got.info++);
      sr.querySelector('[data-toggle="tettoia_prese"] circle').dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
      const box = sr.getElementById('cf-box');
      const text = sr.getElementById('cf-q').textContent;
      if (answer) sr.getElementById('cf-' + answer).click();
      got.box = !box.classList.contains('hidden');
      if (got.box) got.text = text;
      return got;
    }, answer);
    check(`presa, ${name}`, r, want);
    await p.close();
  }
}

// lingua: forzata dalla configurazione o presa da Home Assistant; i nomi predefiniti seguono la lingua
async function language({ b, mount, check }) {
  for (const [name, cfg, lang, want] of [
    ['automatica, inglese', {}, 'en', { casa: 'Home', stop: 'closed', grid: 'import' }],
    ['automatica, italiano', {}, 'it', { casa: 'Casa', stop: 'chiusa', grid: 'prelievo' }],
    ['forzata italiano', { lingua: 'it' }, 'en', { casa: 'Casa', stop: 'chiusa', grid: 'prelievo' }],
    ['nome scelto resta', { nomi: { casa: 'Villa' } }, 'en', { casa: 'Villa', stop: 'closed', grid: 'import' }],
  ]) {
    const full = { entities: { casa_potenza: 'sensor.h', acqua_valvola: 'switch.v', acqua_portata: 'sensor.q', rete_potenza: 'sensor.g' }, ...cfg };
    const states = { 'sensor.h': st('1', { unit_of_measurement: 'kW' }), 'switch.v': st('off'), 'sensor.q': st('0', { unit_of_measurement: 'L/min' }), 'sensor.g': st('0.5', { unit_of_measurement: 'kW' }) };
    const { p } = await mount(b, full, states, lang);
    const r = await p.evaluate(() => {
      const sr = window.card.shadowRoot;
      const t = (id) => sr.getElementById(id).textContent;
      return { casa: t('n-casa'), stop: t('t-mvalve'), grid: t('t-grid-dir') };
    });
    check(`lingua, ${name}`, r, want);
    await p.close();
  }
}

// tastiera: Invio su un elemento apre il dettaglio dell'entità; il tabindex c'è solo sugli elementi che si possono toccare
async function keyboard({ b, mount, check }) {
  const { p } = await mount(b, { entities: { casa_potenza: 'sensor.h' } }, { 'sensor.h': st('1', { unit_of_measurement: 'kW' }) });
  const r = await p.evaluate(() => {
    const sr = window.card.shadowRoot;
    let info = null;
    window.card.addEventListener('hass-more-info', (e) => (info = e.detail.entityId));
    const g = sr.getElementById('g-casa');
    g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    return { tabindex: g.getAttribute('tabindex'), role: g.getAttribute('role'), info };
  });
  check('tastiera', r, { tabindex: '0', role: 'button', info: 'sensor.h' });
  await p.close();
}

// ogni nome, colore e scala di temperatura deve avere il suo campo nell'editor, altrimenti verrebbe perso al salvataggio
async function editorFields({ b, mount, check }) {
  const { p } = await mount(b, { entities: {} }, {});
  const r = await p.evaluate(() => {
    const fields = new Set(PDC_GROUPS.flatMap((g) => g[3]).concat(PDC_SECTIONS.flatMap((s) => s[3])));
    return {
      nomi: Object.keys(PDC_NOMI).filter((k) => !fields.has('nome_' + k)),
      colori: PDC_COLORI.filter((k) => !fields.has('colore_' + k)),
      temperature: PDC_TEMPS.filter((k) => !fields.has('tmin_' + k) || !fields.has('tmax_' + k) || !fields.has('tcolora_' + k)),
    };
  });
  check('campi mancanti nell’editor', r, { nomi: [], colori: [], temperature: [] });
  await p.close();
}

// ogni entità con un campo nell'editor deve stare in un gruppo, una volta sola
async function everyEntityInEditor({ b, mount, check }) {
  const { p } = await mount(b, { entities: {} }, {});
  const r = await p.evaluate(() => {
    const fields = PDC_GROUPS.flatMap((g) => g[3]);
    return PDC_ENTITY_KEYS.filter((k) => fields.filter((f) => f === k).length !== 1);
  });
  check('entità fuori dai gruppi dell’editor', r, []);
  await p.close();
}

// colori: solo colori veri (niente url() o altro CSS); sentina senza sensore di potenza: conta il momento del cambio,
// non un orologio del dispositivo che può essere sballato
async function colorsAndSump({ b, mount, check }) {
  for (const [name, color, want] of [['colore valido', '#12ab34', '#12ab34'], ['url bloccato', 'url(http://esempio.invalid/x)', ''], ['codice CSS bloccato', '#fff; background: blue', '']]) {
    const { p } = await mount(b, { entities: { casa_potenza: 'sensor.h' }, colori: { casa: color } }, { 'sensor.h': st('1', { unit_of_measurement: 'kW' }) });
    const r = await p.evaluate(() => {
      const v = window.card.shadowRoot.getElementById('g-casa').style.getPropertyValue('--c');
      return v === '#12ab34' || /url|;/.test(v) ? v : '';
    });
    check(`colori, ${name}`, r, want);
    await p.close();
  }
  const minutes = (m) => new Date(Date.now() + m * 60000).toISOString();
  for (const [name, changed, want] of [['cambiato da poco', minutes(-0.2), 'in funzione'], ['cambiato da tempo', minutes(-10), 'ferma'], ['orologio sballato', minutes(10), 'ferma']]) {
    const states = { 'sensor.e': { state: '1', attributes: { unit_of_measurement: 'kWh' }, last_changed: changed } };
    const { p } = await mount(b, { entities: { sentina_energia: 'sensor.e' } }, states);
    check(`sentina, ${name}`, await p.evaluate(() => window.card.shadowRoot.getElementById('t-sent').textContent), want);
    await p.close();
  }
}

// editor in inglese: ogni etichetta, titolo e voce di menu italiana ha la sua traduzione, e l'editor segue la lingua di Home Assistant
async function editorEnglish({ b, mount, check }) {
  const { p } = await mount(b, { entities: {} }, {});
  const r = await p.evaluate(() => {
    const labelled = Object.keys(PDC_LABELS);
    const optionLabels = Object.values(PDC_FIELD_SELECTORS).filter((s) => s.select).flatMap((s) => s.select.options.map((o) => o.label));
    const keep = ['Italiano', 'English', 'L/min', 'L/h', 'm³/h', 'gal/h'];
    const missing = {
      labels: labelled.filter((k) => !PDC_ED_EN.labels[k]),
      groups: PDC_GROUPS.map((g) => g[0]).filter((k) => !PDC_ED_EN.groups[k]),
      sections: PDC_SECTIONS.map((s) => s[0]).filter((k) => !PDC_ED_EN.sections[k]),
      options: optionLabels.filter((l) => !keep.includes(l) && !PDC_ED_EN.options[l]),
    };
    if (!customElements.get('ha-form')) customElements.define('ha-form', class extends HTMLElement {});
    const out = {};
    for (const lang of ['en', 'it']) {
      const ed = document.createElement('pdc-flow-card-editor');
      document.body.appendChild(ed);
      ed.setConfig({ type: 'custom:pdc-flow-card', entities: {} });
      ed.hass = { states: {}, language: lang };
      const f = ed.querySelector('ha-form');
      out[lang] = {
        sections: f.schema.filter((x) => x.type === 'expandable').map((x) => x.title),
        label: f.computeLabel({ name: 'fv_potenza' }),
        helper: f.computeHelper({ name: 'nome_casa' }),
        unit: f.schema.flatMap((s) => (s.schema || []).flatMap((g) => g.schema || [])).find((x) => x.name === 'acqua_portata_unita').selector.select.options[0].label,
      };
    }
    return { missing, out };
  });
  check('editor: traduzioni mancanti', r.missing, { labels: [], groups: [], sections: [], options: [] });
  check('editor in inglese', r.out.en, { sections: ['Energy', 'Heat pump and heating', 'Domestic water'], label: 'Power produced (total)', helper: 'Leave empty to show no text', unit: 'Automatic (from the sensor)' });
  check('editor in italiano', r.out.it, { sections: ['Energia', 'Pompa di calore e impianto', 'Acqua sanitaria'], label: 'Potenza prodotta (totale)', helper: 'Lascia vuoto per non mostrare nessuna scritta', unit: 'Automatica (dal sensore)' });
  await p.close();
}

// stanze nella colonna del pavimento: righe e valori, nomi, colore secondo la scala, altezza della colonna,
// al massimo 10, e il gruppo centrale che scorre a sinistra quando la colonna non c'è
async function rooms({ b, mount, check }) {
  const unit = { unit_of_measurement: '°C' };
  const room = (n, t, extra = {}) => ({ state: String(t), attributes: { ...unit, ...extra } });
  const states = { 'sensor.p': st('1', { unit_of_measurement: 'kW' }), 'sensor.a': room('a', 21.5), 'sensor.b': room('b', 19.6, { friendly_name: 'Camera' }), 'sensor.c': room('c', 'unavailable') };
  const cfg = { entities: { pdc_potenza: 'sensor.p', circolatore: 'binary_sensor.c' }, temperature: { stanze: { colora: true } },
    stanze: [{ entity: 'sensor.a', nome: 'Soggiorno' }, { entity: 'sensor.b' }, { entity: 'sensor.c', nome: 'Nome molto lungo davvero' }] };
  const read = () => {
    const sr = window.card.shadowRoot;
    const g = (id) => sr.getElementById(id);
    return {
      rows: [0, 1, 2].map((i) => `${g('s' + i + '-n').textContent}=${g('s' + i + '-v').textContent}`),
      shown: [0, 1, 2].map((i) => !g('s' + i).classList.contains('hidden')),
      coloured: [g('s0-d').style.fill !== '', g('s0-v').style.fill !== '', g('s2-d').style.fill !== ''],
      boxH: g('floor-box').getAttribute('height'),
      rowY: [0, 1, 2].map((i) => g('s' + i).getAttribute('transform')),
      mid: g('g-mid').getAttribute('transform'),
      serpentine: !g('f-floor').classList.contains('hidden'),
      column: !g('g-floor').classList.contains('hidden'),
    };
  };
  let { p } = await mount(b, cfg, states);
  check('stanze: righe', await p.evaluate(read), {
    rows: ['Soggiorno=21,5°', 'Camera=19,6°', 'Nome molto…=—'], shown: [true, true, true], coloured: [true, true, false],
    boxH: '202', rowY: ['translate(0 60)', 'translate(0 82)', 'translate(0 104)'], mid: null, serpentine: false, column: true,
  });
  await p.close();

  // senza stanze né pavimento: niente colonna, il gruppo centrale scorre a sinistra e la serpentina del bollitore parte dalla valvola
  ({ p } = await mount(b, { entities: { pdc_potenza: 'sensor.p', acs_temperatura: 'sensor.a' } }, states));
  check('stanze: senza colonna', await p.evaluate(() => {
    const sr = window.card.shadowRoot;
    return { mid: sr.getElementById('g-mid').getAttribute('transform'), column: !sr.getElementById('g-floor').classList.contains('hidden'),
      coil: sr.querySelector('#f-coil path').getAttribute('d').slice(0, 12), back: sr.querySelector('#f-r2a path').getAttribute('d') };
  }), { mid: 'translate(-132 0)', column: false, coil: 'M140 78 H392', back: 'M312 108 H168' });
  await p.close();

  // pavimento senza stanze: colonna con la serpentina
  ({ p } = await mount(b, { entities: { pdc_potenza: 'sensor.p', circolatore: 'binary_sensor.c' } }, states));
  check('stanze: solo pavimento', await p.evaluate(() => {
    const sr = window.card.shadowRoot;
    return { column: !sr.getElementById('g-floor').classList.contains('hidden'), serpentine: !sr.getElementById('f-floor').classList.contains('hidden'), mid: sr.getElementById('g-mid').getAttribute('transform') };
  }), { column: true, serpentine: true, mid: null });
  await p.close();

  // 12 stanze: ne restano 10; con le temperature del pavimento la colonna è alta 274 e la sezione acqua scende
  const many = Array.from({ length: 12 }, (_, i) => ({ entity: `sensor.r${i}`, nome: `S${i}` }));
  const st12 = Object.fromEntries(many.map((m, i) => [m.entity, room('x', 20 + i / 10)]));
  ({ p } = await mount(b, { entities: { pdc_potenza: 'sensor.p', pavimento_mandata: 'sensor.a', acqua_portata: 'sensor.p' }, stanze: many }, { ...states, ...st12 }));
  check('stanze: al massimo 10', await p.evaluate(() => {
    const sr = window.card.shadowRoot;
    return { n: sr.querySelectorAll('#g-stanze > g').length, boxH: sr.getElementById('floor-box').getAttribute('height'), divider: sr.getElementById('div-a').getAttribute('y1'),
      last: sr.getElementById('s9').getAttribute('transform') };
  }), { n: 10, boxH: '274', divider: '321', last: 'translate(0 280)' });
  await p.close();

  // testina aperta: il pallino lampeggia solo con l'entità "aperto" accesa (on / open / heating); assente o non disponibile = fermo
  const openCfg = { ...cfg, stanze: [{ entity: 'sensor.a', aperto: 'binary_sensor.t0' }, { entity: 'sensor.b', aperto: 'valve.t1' }, { entity: 'sensor.c', aperto: 'binary_sensor.t2' }, { entity: 'sensor.a', aperto: 'climate.t3' }, { entity: 'sensor.b' }] };
  const openSt = { ...states, 'binary_sensor.t0': st('on'), 'valve.t1': st('closed'), 'binary_sensor.t2': st('unavailable'), 'climate.t3': st('heating') };
  ({ p } = await mount(b, openCfg, openSt));
  check('stanze: testina aperta', await p.evaluate(() => {
    const sr = window.card.shadowRoot;
    const dot = (i) => sr.getElementById('s' + i + '-d');
    return { open: [0, 1, 2, 3, 4].map((i) => dot(i).classList.contains('open')), anim: getComputedStyle(dot(0)).animationName, still: getComputedStyle(dot(1)).animationName };
  }), { open: [true, false, false, true, false], anim: 'pdc-room', still: 'none' });
  // si aggiorna quando la testina si chiude (e si apre quella della stanza "valve")
  check('stanze: testina cambia', await p.evaluate(() => {
    const card = window.card;
    const { states, locale, language } = card._rawHass;
    card.hass = { states: { ...states, 'binary_sensor.t0': { state: 'off', attributes: {} }, 'valve.t1': { state: 'open', attributes: {} } }, locale, language };
    const sr = card.shadowRoot;
    return [0, 1, 2, 3, 4].map((i) => sr.getElementById('s' + i + '-d').classList.contains('open'));
  }), [false, true, false, true, false]);
  await p.close();

  // toccando una stanza si apre la sua entità
  ({ p } = await mount(b, cfg, states));
  check('stanze: tocco', await p.evaluate(() => {
    let id = null;
    window.card.addEventListener('hass-more-info', (e) => (id = e.detail.entityId));
    window.card.shadowRoot.getElementById('s1').dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    return id;
  }), 'sensor.b');
  await p.close();
}

// l'editor scrive e rilegge le stanze: righe vuote tolte, altre chiavi della stanza e ordine mantenuti
async function roomsEditor({ b, mount, check }) {
  const { p } = await mount(b, { entities: {} }, {});
  const r = await p.evaluate(() => {
    const orig = { type: 'custom:pdc-flow-card', entities: {}, stanze: [{ entity: 'sensor.a', nome: 'Soggiorno', aperto: 'binary_sensor.t0' }, { entity: 'sensor.b' }] };
    const form = PdcFlowCardEditor.toForm(orig);
    const out = PdcFlowCardEditor.fromForm({ ...form, r1_entity: '', r2_entity: 'sensor.c', r2_nome: 'Bagno', r2_aperto: 'switch.t2' }, orig);
    const cleared = PdcFlowCardEditor.fromForm({ ...form, r0_aperto: '' }, orig);
    const schema = pdcEditorSchema(orig);
    const names = JSON.stringify(schema).match(/"r\d+_\w+"/g);
    return { form: [form.r0_entity, form.r0_nome, form.r0_aperto, form.r1_entity], out: out.stanze, cleared: cleared.stanze[0], names,
      label: [pdcLabel({ name: 'r0_aperto' }, 'it'), pdcLabel({ name: 'r0_aperto' }, 'en')] };
  });
  check('editor: stanze', r, { form: ['sensor.a', 'Soggiorno', 'binary_sensor.t0', 'sensor.b'],
    out: [{ entity: 'sensor.a', nome: 'Soggiorno', aperto: 'binary_sensor.t0' }, { entity: 'sensor.c', nome: 'Bagno', aperto: 'switch.t2' }],
    cleared: { entity: 'sensor.a', nome: 'Soggiorno' },
    names: ['"r0_entity"', '"r0_nome"', '"r0_aperto"', '"r1_entity"', '"r1_nome"', '"r1_aperto"', '"r2_entity"'],
    label: ['Aperto (pallino lampeggiante)', 'Open (blinking dot)'] });
  await p.close();
}

module.exports = [skipUpdates, toggles, language, keyboard, editorFields, everyEntityInEditor, colorsAndSump, editorEnglish, rooms, roomsEditor];
