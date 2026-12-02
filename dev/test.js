// verifiche automatiche: termina con errore se qualcosa non torna (node test.js)
const { launch, PAGE } = require('./browser');
const { scen } = require('./scenarios');
let failed = 0;
let done = 0;
const check = (name, got, want) => {
  done++;
  if (JSON.stringify(got) === JSON.stringify(want)) return;
  failed++;
  console.log(`ERRORE ${name}: atteso ${JSON.stringify(want)}, trovato ${JSON.stringify(got)}`);
};

// per ogni scenario: testi, elementi visibili / nascosti, flussi accesi / spenti
const EXPECT = {
  notte_u: { text: { 't-fv': '0 W', 't-casa-t': '21,5°', 't-boil-l': '90 L', 't-puffer-l': '680 L' }, show: ['fv-moon', 'g-casa-t', 'g-alarm'], hide: ['fv-sun', 'g-inv1'], on: ['e_gh'], off: ['e_sh', 'wa'] },
  giorno_u: { text: { 't-fv': '2,2 kW', 't-boil-l': '210 L', 't-puffer-l': '280 L' }, show: ['fv-sun', 'g-inv1', 'gate-open'], hide: ['fv-moon', 'gate-closed'], on: ['e_sh', 's1', 'wa'], off: [] },
  chiusa: { text: { 't-mvalve': 'chiusa' }, show: ['g-meter'], hide: ['t-boil-l', 't-puffer-l', 'g-rete'], on: ['wout'], off: ['wa'] },
  separata: { text: {}, show: ['g-rete', 'g-stop'], hide: ['g-src', 'm-valve'], on: [], off: [] },
  pioggia: { text: { 't-sent': '380 W' }, show: ['fv-rain', 'fv-cloud'], hide: ['fv-snow'], on: ['ws'], off: [] },
};

async function mount(b, cfg, st, lang = 'it') {
  const p = await b.newPage({ timezoneId: 'Europe/Rome' });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(PAGE);
  await p.evaluate(({ cfg, st, lang }) => {
    const card = document.createElement('pdc-flow-card');
    card.setConfig({ type: 'custom:pdc-flow-card', ...cfg });
    document.getElementById('box').appendChild(card);
    card.hass = { states: st, language: lang, locale: { language: lang } };
    window.card = card;
  }, { cfg, st, lang });
  return { p, errors };
}

(async () => {
  const b = await launch();
  for (const [name, sc] of Object.entries(scen)) {
    const { p, errors } = await mount(b, sc.cfg, sc.st);
    const e = EXPECT[name];
    if (e) {
      const r = await p.evaluate((e) => {
        const $ = (id) => window.card.shadowRoot.getElementById(id);
        const hidden = (id) => !!$(id).closest('.hidden');
        return {
          text: Object.fromEntries(Object.keys(e.text).map((id) => [id, $(id).textContent])),
          show: e.show.filter((id) => !hidden(id)),
          hide: e.hide.filter(hidden),
          on: e.on.filter((id) => $('f-' + id).classList.contains('on')),
          off: e.off.filter((id) => !$('f-' + id).classList.contains('on')),
        };
      }, e);
      for (const k of Object.keys(e)) check(`${name}.${k}`, r[k], e[k]);
    }
    check(`${name}: errori in pagina`, errors, []);
    await p.close();
  }
  for (const t of module.exports.extra) await t({ b, mount, check });
  await b.close();
  console.log(failed ? `prove: ${failed} ERRORI su ${done}` : `prove: ok (${done} verifiche)`);
  process.exitCode = failed ? 1 : 0;
})();
module.exports = { extra: require('./test-extra') };
