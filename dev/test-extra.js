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
    const { states, locale } = card._rawHass;
    card.hass = { states: { ...states, 'sensor.altro': { state: '5', attributes: {} } }, locale };
    const other = n;
    card.hass = { states: { 'sensor.h': { state: '2', attributes: { unit_of_measurement: 'kW' } } }, locale };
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
  for (const [name, id, conferma, answer, want] of [
    ['interruttore', 'switch.t', false, true, { calls: 1, info: 0, asked: 0 }],
    ['serratura', 'lock.porta', false, true, { calls: 0, info: 1, asked: 0 }],
    ['conferma negata', 'switch.t', true, false, { calls: 0, info: 0, asked: 1 }],
    ['conferma data', 'light.l', true, true, { calls: 1, info: 0, asked: 1 }],
  ]) {
    const cfg = { entities: { casa_potenza: 'sensor.h', tettoia_prese: id }, conferma_prese: conferma };
    const { p } = await mount(b, cfg, { 'sensor.h': st('1'), [id]: st('off') });
    const r = await p.evaluate((answer) => {
      const card = window.card;
      const got = { calls: 0, info: 0, asked: 0 };
      window.confirm = () => (got.asked++, answer);
      card._hass.callService = () => got.calls++;
      card.addEventListener('hass-more-info', () => got.info++);
      card.shadowRoot.querySelector('[data-toggle="tettoia_prese"] circle').dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
      return got;
    }, answer);
    check(`presa, ${name}`, r, want);
    await p.close();
  }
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

module.exports = [skipUpdates, toggles, everyEntityInEditor];
