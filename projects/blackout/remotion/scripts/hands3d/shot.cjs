const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage(); p.on('console', m => console.log(m.text())); p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto('file://' + __dirname + '/index.html' + (process.argv[2] ? '?' + process.argv[2] : '')); await p.waitForFunction('window.DONE', null, { timeout: 120000 }).catch(e => console.log('timeout'));
await (await p.$('canvas')).screenshot({ path: __dirname + '/' + (process.argv[3] || 'out.png') }); await b.close(); })();
