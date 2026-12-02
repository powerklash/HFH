// Controlli statici: nomi non definiti (il rischio principale dopo la divisione di _update), variabili inutilizzate, chiavi doppie.
// Si lancia con "npm run lint" (fa parte di "npm test").
const browser = [
  'window', 'document', 'customElements', 'HTMLElement', 'Event', 'CustomEvent', 'MouseEvent', 'KeyboardEvent', 'IntersectionObserver',
  'CSS', 'console', 'setTimeout', 'clearTimeout', 'performance', 'navigator', 'getComputedStyle', 'requestAnimationFrame',
];
const node = ['require', 'module', 'process', '__dirname', 'console', 'setTimeout', 'Buffer'];
const toGlobals = (list) => Object.fromEntries(list.map((n) => [n, 'readonly']));

const rules = {
  'no-undef': 'error',
  'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
  'no-dupe-keys': 'error',
  'no-redeclare': 'error',
  'no-unreachable': 'error',
  'no-const-assign': 'error',
  'no-shadow-restricted-names': 'error',
};

module.exports = [
  // si lancia dalla cartella principale: eslint -c dev/eslint.config.js pdc-flow-card.js dev/*.js
  { ignores: ['dev/node_modules/**', 'dev/out/**', 'dev/private/**'] },
  {
    files: ['pdc-flow-card.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: toGlobals(browser) },
    rules,
  },
  {
    files: ['dev/*.js'],
    ignores: ['dev/eslint.config.js'],
    // gli script di prova mescolano codice Node e codice che gira dentro la pagina (page.evaluate)
    languageOptions: { ecmaVersion: 2022, sourceType: 'script', globals: toGlobals([...node, ...browser]) },
    rules: {
      ...rules,
      // nelle prove le funzioni passate a page.evaluate usano nomi della pagina (card, PDC_GROUPS, ...)
      'no-undef': 'off',
    },
  },
];
