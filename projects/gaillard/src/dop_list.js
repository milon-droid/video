// Лист кадров интерфейса: node ui_list.js <папка> t1 t2 ... (прозрачные PNG, один запуск браузера)
const { chromium } = require('playwright'), path = require('path');
(async () => { const [out, ...T] = process.argv.slice(2); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('ОШИБКА', e.message)); await p.goto('file://' + path.resolve(__dirname, '../ui/dop.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
  for (const t of T) { try { await p.evaluate(t => window.renderFrame(t), +t) } catch (e) { console.log(t, e.message.split('\n')[0]) } await p.screenshot({ path: `${out}/${String(+t).padStart(6, '0')}.png`, omitBackground: true }) } await b.close() })();
