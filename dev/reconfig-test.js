// una seconda setConfig ricrea il disegno: deve risultare identico alla prima volta
const { launch } = require('./browser');
const path = require('path');
(async () => {
  const b = await launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, 'test-page.html'));
  const r = await p.evaluate(async () => {
    const card = document.createElement('pdc-flow-card');
    document.getElementById('box').appendChild(card);
    const cfg = { type: 'custom:pdc-flow-card', demo: true, entities: {} };
    const hass = { states: {}, locale: { language: 'it' } };
    const snap = async () => {
      await new Promise((r) => setTimeout(r, 400)); // icone caricate in modo asincrono
      return card.shadowRoot.querySelector('.wrap').innerHTML;
    };
    card.setConfig(cfg);
    card.hass = hass;
    const a = await snap();
    card.setConfig({ ...cfg });
    const c = await snap();
    let i = 0;
    while (i < a.length && a[i] === c[i]) i++;
    return { uguali: a === c, prima: a.slice(i - 60, i + 60), dopo: c.slice(i - 60, i + 60) };
  });
  await b.close();
  if (r.uguali) console.log('seconda setConfig: ok');
  else {
    console.log('seconda setConfig: DIVERSA\nprima: ' + r.prima + '\ndopo:  ' + r.dopo);
    process.exitCode = 1;
  }
})();
