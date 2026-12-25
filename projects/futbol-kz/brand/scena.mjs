// Обложка «одна невозможная сцена + 2–4 слова»: node brand/scena.mjs [имя…] → brand/oblozhka/S-<имя>-{9x16,3x4}.png. Сцены — brand/oblozhka/<имя>.jpg (tools/logo-gen.py → увеличение)
import {createRequire} from 'node:module'; import fs from 'node:fs'; const {chromium} = createRequire('/')('playwright');
const b64 = (f, m) => `data:${m};base64,${fs.readFileSync(f).toString('base64')}`;
// имя: строки [текст, ширина, жёлтая?]; z — увеличение; y916/y34 — сдвиг картинки; t916/t34 — центр надписи; r — наклон
export const S = {
  maniya: {T: [['ГАРРИДІ', 620], ['КІМ ЖЫЛАТТЫ?', 860, 1]], z: 1, y916: 0, y34: -330, t916: 1450, t34: 1130},
  kozildirik: {T: [['ГАРРИДІ', 620], ['КІМ ЖЫЛАТТЫ?', 860, 1]], z: 1, y916: 0, y34: -330, t916: 1010, t34: 690},
  qamal: {T: [['ГАРРИ ПОТТЕР', 820, 1], ['ЖӘНЕ ФУТБОЛ', 720]], z: 1.24, y916: -200, y34: -590, t916: 1600, t34: 1220}};
const F = b64('brand/v3/Montserrat.ttf', 'font/ttf'), ids = process.argv[2] ? process.argv.slice(2) : Object.keys(S), b = await chromium.launch();
await Promise.all(ids.flatMap((id) => [1920, 1440].map(async (h) => { const o = S[id], k = h > 1500 ? '916' : '34', p = await b.newPage({viewport: {width: 1080, height: h}, deviceScaleFactor: 2}), w = 1080 * o.z;
  await p.setContent(`<style>@font-face{font-family:M;src:url(${F});font-weight:100 900}body{margin:0;width:1080px;height:${h}px;overflow:hidden;position:relative;background:#000}img{position:absolute;width:${w}px;left:${(1080 - w) / 2}px;top:${o['y' + k]}px;filter:contrast(1.05) saturate(1.05)}
  .t{position:absolute;left:0;right:0;text-align:center;font:900 100px M;letter-spacing:-.02em;color:#fff}.t p{margin:0 auto;width:max-content;white-space:nowrap;line-height:1.08;-webkit-text-stroke:.17em #000;paint-order:stroke fill;filter:drop-shadow(0 .06em .05em rgba(0,0,0,.55))}.y{color:#FFE500}</style>
  <img src="${b64(`brand/oblozhka/${id}.jpg`, 'image/jpeg')}"><div class="t">${o.T.map(([s, w, y]) => `<p data-w="${w}" class="${y ? 'y' : ''}">${s}</p>`).join('')}</div>`);
  await p.evaluate(() => document.fonts.load('900 100px M', 'Қ')); await p.evaluate((c) => { const t = document.querySelector('.t'); t.querySelectorAll('p').forEach((e) => { e.style.fontSize = 100 * e.dataset.w / e.getBoundingClientRect().width + 'px'; }); t.style.top = c - t.offsetHeight / 2 + 'px'; }, o['t' + k]);
  await p.waitForTimeout(300); await p.screenshot({path: `brand/oblozhka/S-${id}-${h > 1500 ? '9x16' : '3x4'}.png`}); await p.close(); })));
await b.close();
