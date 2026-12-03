# PdC Flow Card – guida per lo sviluppo

Card Lovelace per Home Assistant, distribuita con HACS (`hacs.json` → `pdc-flow-card.js`).
Disegna con SVG animati tre sezioni: **ENERGIA** (fotovoltaico, inverter, UPS, batteria, rete, casa, utenze),
**IMPIANTO** (pompa di calore, valvola a 3 vie, bollitore, accumulo, pavimento, ricircolo) e
**ACQUA SANITARIA** (contatore, puffer, autoclave, rubinetto, pompa sentina).

Lingua: si parla in **italiano**. Le chiavi di configurazione sono in italiano (`entities:`, `nomi:`, `colori:`, `temperature:`, `utenze:`).
Le etichette dell'interfaccia di Home Assistant nelle istruzioni vanno date **in inglese** (l'HA dell'utente è in inglese).

## File
- `pdc-flow-card.js` — tutta la card, JavaScript puro senza build (custom element con shadow DOM, niente librerie).
- `README.md` — documentazione **in italiano e inglese** (le due metà vanno aggiornate insieme).
- `CHANGELOG.md` — una voce per ogni versione, italiano e inglese.
- `images/esempio.png` — immagine del README, generata da `dev/demo-image.js`.
- `.github/FUNDING.yml` — pulsante Sponsor.
- `dev/` — strumenti di prova con Playwright (non servono a HACS). `dev/private/` è ignorata da git.

## Struttura di `pdc-flow-card.js`
- In testa: commento con tutte le chiavi, poi `PDC_VERSION` (da aumentare a ogni release).
- Costanti: `PDC_NOMI` (nomi predefiniti, chiavi di `nomi:`), `PDC_COLORI` (chiavi di `colori:`),
  `PDC_CAMPI` (una riga per entità: ordine nello YAML, `energia`, `demo`, `sel`, `label`; da qui derivano le liste delle chiavi),
  `PDC_TEMPS` / `PDC_TEMP_RANGE` (colori per temperatura).
- Geometria energia: `PDC_E_FULL` / `PDC_E_COMPACT` (normale / fotovoltaico compatto), `PDC_E_LAYOUT`
  (`pieno` senza utenze, `utenze` con le pillole a destra), `PDC_U` (pillole delle utenze). Larghezza del disegno 420.
- Geometria impianto: percorsi dei flussi in `PDC_FLOWS`; `PDC_COIL(dx)` / `PDC_R2A(dx)` per i percorsi che seguono lo spostamento
  del gruppo centrale; `PDC_FLOOR` (misure della colonna del pavimento: righe, altezze, fondo). Gruppi del markup: `g-col` (colonna del
  pavimento, scende/sale con `floorTop`), `g-stanze` (righe delle stanze, create da `_buildStanze` come `_buildUtenze`) e `g-mid`
  (pompa di calore, valvola, accumulo, locale: scorre di -132 senza colonna). `_updateLayout` calcola `floorTop/floorBottom`, `heatBottom`
  e lo spostamento della sezione acqua (`wUp`). Le stanze (`stanze:`, max `PDC_MAX_STANZE` = 10) si leggono con `pdcStanze(config)` (`entity`, `nome`, `aperto`:
  con `aperto` acceso, valutato da `_isOn`, il pallino `.sdot` prende la classe `open` e lampeggia; con "riduci animazioni" ha un anello).
- Markup: `PDC_SVG_ENERGY` (sezione energia, `sv-e`) e `PDC_SVG` (impianto e acqua, `sv-m` / `sv-w`); stile in `PDC_CSS`.
- `_update` è diviso in `_updateLayout`, `_updateEnergy`, `_updateHeating`, `_updateWater`. `set hass` ridisegna solo se cambia
  un'entità usata (o dopo 60 s). Ogni memoria sul DOM va azzerata in `_build`.
- `class PdcFlowCard`: `setConfig`, `set hass`, `_build` (una volta), `_update` (a ogni stato: visibilità, testi, colori, flussi, layout).
  Helper: `_st`, `_num`, `_on`, `_kw`, `_text(id, txt, color)`, `_color(id, c)` (imposta `--c`), `_vis(ids, bool)`, `_flow(...)`.
  Dentro `_update`: `has(k)`, `fixed(k)` (colore fisso da `colori:`), `tc(k, v)` (colore per temperatura).
- Click: elementi con `data-key` aprono il dettaglio dell'entità (more-info); con `data-toggle` chiamano `homeassistant.toggle`.
- Icone: `pdcLoadIcon(icon)` legge il path MDI da `<ha-icon>` di HA e lo mette in cache.
- Editor visuale: `PDC_FIELD_SELECTORS`, `PDC_GROUPS` (gruppi espandibili), `PDC_SECTIONS`, `PDC_LABELS`, `PDC_OPT_KEYS`,
  `class PdcFlowCardEditor` con `toForm` / `fromForm`. Una nuova entità va aggiunta a: commento in testa, `PDC_CAMPI`, gruppo, README (IT + EN).
  Un'opzione (non entità): anche `PDC_CONFIG_ORDER`, `PDC_OPT_KEYS`, selettore ed etichetta.
  Le liste dinamiche (utenze `g_u{i}`, stanze `g_r{i}` con `r{i}_entity` / `r{i}_nome` / `r{i}_aperto`) si costruiscono in `pdcEditorSchema` e si
  convertono in `toForm` / `fromForm`; la chiave dello schema nell'editor include il numero di righe.
- Lingue: i testi della card sono in `PDC_TXT` e i nomi predefiniti in `PDC_NOMI` / `PDC_NOMI_EN` (lingua da `lingua:` o da Home Assistant,
  `pdcLang`). L'editor segue la lingua di Home Assistant: etichette, titoli dei gruppi, aiuti e voci dei menu in italiano nel codice
  e in inglese in `PDC_ED_EN`; ogni nuova etichetta, gruppo o voce di menu va tradotta (lo verifica `npm test`).
- Conferma delle prese: riquadro dentro la card (`_askConfirm`), mai `window.confirm`. Ogni elemento cliccabile è raggiungibile da tastiera.
- Flussi: ogni `.flow` ha `.pipe` (linea) e `.dots` (percorso invisibile); `_flow` → `_tris` crea i triangolini (`polygon.tri`) con `animateMotion`
  (fermi, orientati con `getPointAtLength`, con "riduci animazioni"). I `d` dei percorsi si aggiornano su tutti i `path` del gruppo: i triangoli sono `polygon` apposta.
- Animazioni: rispettano `prefers-reduced-motion` salvo `animazioni_sempre: true` (attributo `anim-sempre` sull'host).

## Prove (`dev/`)
Prima volta: `cd dev && npm install && npx playwright install chromium`.
- `node dev/check.js` — sintassi + controllo che nei file pubblici non ci siano riferimenti personali
  (le parole stanno in `dev/private/parole-private.txt`). **Da lanciare prima di ogni commit.**
- `node dev/render.js [scenario]` — rende gli scenari in `dev/out/*.png` (pagina finta `dev/test-page.html`
  con `ha-icon` / `ha-card` finti). Scenari utili: `notte_u`, `giorno_u`, `utente`, `sole`, `stanze10` (10 stanze + temperature del pavimento), `senza_stanze`, `senza_pavimento`.
- `node dev/demo-image.js` — rigenera `images/esempio.png`.
- `node dev/editor-test.js` — albero dei campi dell'editor e prova di `toForm` / `fromForm`.
- `node dev/motion-test.js`, `node dev/click-test.js` — animazioni con "riduci animazioni" e pulsanti delle prese.
Per mostrare un dettaglio, ritagliare e ingrandire l'area interessata delle immagini in `dev/out/`.

`cd dev && npm test` esegue tutte le verifiche (anche su GitHub Actions). Con `PDC_BROWSER=chrome` usa Chrome installato.

## Modo di lavorare (concordato con l'utente)
1. Ogni modifica: implementarla, rendere **un'immagine di esempio** (più scenari affiancati: notte/compatto, giorno con utenze, ecc.)
   e **aspettare la conferma** ("ok", "bene", "perfetto") prima di chiudere la versione.
2. Dopo la conferma: aumentare `PDC_VERSION`, aggiornare README (IT + EN), `CHANGELOG.md`, rigenerare `images/esempio.png`,
   lanciare `node dev/check.js`.
3. Dare all'utente il **testo del changelog** (IT + EN) da incollare nella descrizione della release.
4. L'utente fa commit e push con GitHub Desktop, **poi** crea la release `vX.Y.Z` con target `main` (mai prima del push:
   HACS scaricherebbe il codice vecchio) e aggiorna da HACS.
- Non modificare mai Home Assistant: al massimo letture.
- Nessun riferimento personale (nomi di entità reali, marchi degli apparecchi, indirizzi, IP) nei file pubblici.
