const { launch } = require('./browser');
const path = require('path');
const fs = require('fs');
// uso: node render.js [scenario]   (immagini in dev/out/)
const D = __dirname;
fs.mkdirSync(path.join(D, 'out'), { recursive: true });
const { scen } = require('./scenarios');
(async () => {
  const b = await launch();
  const only = process.argv[2];
  for (const [name, sc] of Object.entries(scen)) {
    if (only && only !== name) continue;
    const p = await b.newPage({ viewport: { width: 452, height: 1200 }, deviceScaleFactor: 2, timezoneId: 'Europe/Rome' });
    const logs = []; p.on('pageerror', (e) => logs.push('PAGEERROR: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ': ' + m.text()); });
    await p.goto('file://' + path.join(D, 'test-page.html'));
    await p.evaluate(({ cfg, st }) => {
      const card = document.createElement('pdc-flow-card');
      card.setConfig({ type: 'custom:pdc-flow-card', ...cfg });
      document.getElementById('box').appendChild(card);
      card.hass = { states: st, locale: { language: 'it', number_format: 'language' } };
      window._card = card;
    }, sc);
    await p.waitForTimeout(800);
    const r = await p.evaluate(() => {
      const sr = window._card.shadowRoot; const t = (id) => sr.getElementById(id).textContent;
      const vis = (id) => !sr.getElementById(id).classList.contains('hidden');
      const f = (id) => { const g = sr.getElementById('f-' + id); if (!g || g.classList.contains('hidden')) return '-'; return g.classList.contains('on') ? getComputedStyle(g.querySelector('.dots')).animationDuration + (g.classList.contains('rev') ? '↩' : '') : 'off'; };
      return { vb: sr.querySelector('svg.root').getAttribute('viewBox'), eh: sr.getElementById('sv-e').getAttribute('height'),
        fv: t('t-fv'), sun: vis('fv-sun'), times: vis('fv-times') ? t('t-alba') + '|' + t('t-tramonto') : 'no', moon: vis('fv-moon'), cloud: vis('fv-cloud'), rain: vis('fv-rain'), inv1: vis('g-inv1'),
        meter: t('t-lpm') + '|' + t('t-oggi') + '|' + t('t-mtot') + '|' + t('t-mvalve') + ' rete=' + vis('g-rete') + ' stop=' + vis('g-stop') + ' valve=' + vis('m-valve'), grid: (() => { const r = sr.getElementById('g-grid').querySelector('.tower').getBBox(); const tr = sr.getElementById('g-grid').getAttribute('transform'); return tr + ' base ' + r.x + '..' + (r.x + r.width); })(), exth: !sr.getElementById('g-ext-h').classList.contains('hidden'), ext: (sr.getElementById('g-ext').parentNode.id) + ' ' + sr.getElementById('g-ext').getAttribute('transform'), gate: t('t-gate') + ' eh=' + sr.getElementById('sv-e').getAttribute('height'), al: (() => { const g = sr.getElementById('g-alarm'); return (g.classList.contains('hidden') ? 'hidden ' : '') + (g.style.getPropertyValue('--c') || 'nocol') + ' d=' + sr.getElementById('alarm-ico').getAttribute('d').slice(0, 18); })(), loc: t('n-locale') + '|' + t('t-loc-t') + '|' + t('t-loc-h') + ' vis=' + !sr.getElementById('g-locale').classList.contains('hidden'), sent: t('t-sent') + ' / ' + t('t-sent-kwh'), ws: f('ws'), w: ['wa', 'wb', 'wout'].map((x) => x + ':' + f(x)).join(' '),
        e: ['e_sh', 'e_gh', 'e_gb', 'e_bh', 'e_sb'].map((x) => x + ':' + f(x)).join(' ') };
    });
    console.log('==', name, JSON.stringify(r));
    if (logs.length) console.log(logs.join('\n'));
    await (await p.$('pdc-flow-card')).screenshot({ path: path.join(D, 'out', `${name}.png`) });
    await p.close();
  }
  await b.close();
})();
