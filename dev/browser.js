// browser per le prove: Chromium di Playwright, oppure quello installato con PDC_BROWSER=chrome (o msedge)
const { chromium } = require('playwright');
const path = require('path');
const PAGE = 'file://' + path.join(__dirname, 'test-page.html');
const launch = () => chromium.launch(process.env.PDC_BROWSER ? { channel: process.env.PDC_BROWSER } : {});
module.exports = { launch, PAGE };
