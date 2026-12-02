// controlli statici con ESLint (configurazione in dev/eslint.config.js): termina con errore se trova problemi
const path = require('path');
const { ESLint } = require('eslint');

(async () => {
  const root = path.join(__dirname, '..');
  const eslint = new ESLint({ cwd: root, overrideConfigFile: path.join(__dirname, 'eslint.config.js') });
  const results = await eslint.lintFiles(['pdc-flow-card.js', 'dev/*.js']);
  const text = await (await eslint.loadFormatter('stylish')).format(results);
  const errors = results.reduce((n, r) => n + r.errorCount, 0);
  if (text) console.log(text);
  console.log(errors ? `lint: ${errors} ERRORI` : 'lint: ok');
  process.exitCode = errors ? 1 : 0;
})();
