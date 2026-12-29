// Обложки-минимализм пачкой: node brand/minimal2.mjs папка_png [имя…] → brand/oblozhka/min/<имя>-{9x16,3x4}.jpg. Картинка 9:16, предмет внизу; b — верх и низ предмета в долях высоты (для 3:4)
import {createRequire} from 'node:module'; import fs from 'node:fs'; const {chromium} = createRequire('/')('playwright');
const [dir, ...only] = process.argv.slice(2), C = JSON.parse(fs.readFileSync('brand/oblozhki.json', 'utf8')), OUT = 'brand/oblozhka/min'; fs.mkdirSync(OUT, {recursive: true});
const b64 = (f, m) => `data:${m};base64,${fs.readFileSync(f).toString('base64')}`, F = b64('brand/v3/Onest.ttf', 'font/ttf'), b = await chromium.launch(), S = +(process.env.S || 1);
const jobs = Object.entries(C).filter(([k, o]) => (!only.length || only.includes(k)) && fs.existsSync(`${dir}/${o.f}.png`)).flatMap(([k, o]) => [1920, 1440].map((h) => [k, o, h]));
await Promise.all([0, 1, 2].map(async (w) => { for (let i = w; i < jobs.length; i += 3) { const [k, o, h] = jobs[i], v = h > 1500, ty = v ? 230 : 96, p = await b.newPage({viewport: {width: 1080, height: h}, deviceScaleFactor: S});
  const im = b64(`${dir}/${o.f}.png`, 'image/png'), y = v ? (o.y || 0) : (o.y34 ?? -400);
  await p.setContent(`<style>@font-face{font-family:O;src:url(${F});font-weight:100 900}body{margin:0;height:${h}px;overflow:hidden;position:relative}img,.t{position:absolute}img{left:0;width:1080px;height:1920px}.t{left:84px;top:${ty}px;white-space:nowrap;font:600 160px/1.03 O;letter-spacing:-.045em;color:${o.c || '#141210'}}</style>
  <img src="${im}" style="top:${y - 1920}px;transform:scaleY(-1)"><img src="${im}" style="top:${y}px"><img src="${im}" style="top:${y + 1920}px;transform:scaleY(-1)"><div class="t">${o.T}</div>`);
  await p.evaluate(async ([m]) => { await document.fonts.load('600 100px O', 'Қә'); const t = document.querySelector('.t'); let s = m; t.style.fontSize = s + 'px'; while (t.offsetWidth > 912) t.style.fontSize = (s -= 2) + 'px'; }, [v ? 158 : 134]);
  await p.screenshot({path: `${OUT}/${k}-${v ? '9x16' : '3x4'}.jpg`, type: 'jpeg', quality: 93}); await p.close(); } }));
await b.close();
