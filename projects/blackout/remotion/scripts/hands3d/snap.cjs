const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.goto('file://' + require('path').resolve(process.argv[2]));
await (await p.$('svg')).screenshot({ path: process.argv[3] }); await b.close(); })();
