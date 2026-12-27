// Обложка-минимализм: один предмет, один цвет, тонкая надпись. node brand/minimal.mjs [имя…] → brand/oblozhka/<имя>-{9x16,3x4}.jpg (2160 px)
import {createRequire} from 'node:module'; import fs from 'node:fs'; const {chromium} = createRequire('/')('playwright');
const b64 = (f, m) => `data:${m};base64,${fs.readFileSync(f).toString('base64')}`;
// y — сдвиг картинки (сверху дорисовывается зеркалом фона), t — верх надписи, s — кегль, bolt — шрам [x, y, размер, угол] в координатах 1080×1920
export const M = {
  dop: {T: 'Гарри неге<br>жылады?', y916: 0, y34: -330, t916: 230, t34: 110, s: 158, src: 'dop2'},
  snitch: {T: 'Гарри Поттер<br>және футбол', y916: 150, y34: -135, t916: 230, t34: 64, s: 138, s34: 118}};
const F = b64('brand/v3/Onest.ttf', 'font/ttf'), ids = process.argv[2] ? process.argv.slice(2) : Object.keys(M), b = await chromium.launch();
await Promise.all(ids.flatMap((id) => [1920, 1440].map(async (h) => { const o = M[id], k = h > 1500 ? '916' : '34', y = o['y' + k], im = b64(`brand/oblozhka/${o.src || id}.jpg`, 'image/jpeg'), p = await b.newPage({viewport: {width: 1080, height: h}, deviceScaleFactor: h < 1500 && process.env.K4 ? 8 / 3 : 2});
  await p.setContent(`<style>@font-face{font-family:O;src:url(${F});font-weight:100 900}body{margin:0;height:${h}px;overflow:hidden;position:relative}img,svg,.t{position:absolute}img{left:0;width:1080px;height:1920px}
  .t{left:84px;top:${o['t' + k]}px;font:600 ${(h < 1500 && o.s34) || o.s}px/1.02 O;letter-spacing:-.045em;color:#141210}</style><img src="${im}" style="top:${y - 1920}px;transform:scaleY(-1)"><img src="${im}" style="top:${y}px">
  ${o.bolt ? `<svg viewBox="0 0 24 40" style="left:${o.bolt[0]}px;top:${o.bolt[1] + y}px;height:${o.bolt[2]}px;transform:rotate(${o.bolt[3]}deg);opacity:.92"><path d="M15 0 3 21h8L7 40 21 15h-8z" fill="#17130f"/></svg>` : ''}<div class="t">${o.T}</div>`);
  await p.evaluate(() => document.fonts.load('600 100px O', 'Қә')); await p.waitForTimeout(300); await p.screenshot({...(process.env.K4 ? {path: `brand/oblozhka/${id}-4k-${h > 1500 ? '9x16' : '3x4'}.png`} : {path: `brand/oblozhka/${id}-${h > 1500 ? '9x16' : '3x4'}.jpg`, type: 'jpeg', quality: 94})}); await p.close(); })));
await b.close();
