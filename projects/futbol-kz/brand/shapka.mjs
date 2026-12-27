// Обложки: node brand/shapka.mjs [id…] → brand/shapka/<id>-9x16.png (2160×3840), <id>-3x4.png (2160×2880) и лист brand/shapka.png
// Новая обложка: строка в C — id: [строки названия, картинка, высота героя (доля), сдвиг x, сдвиг y, 1 = рука судьи поверх героя (прячет срез фото)]
import {createRequire} from 'node:module'; import fs from 'node:fs'; import {word} from './letters.mjs'; const {chromium} = createRequire('/')('playwright');
const I = 'remotion2/public/img/', b64 = (f, m = 'image/png') => `data:${m};base64,${fs.readFileSync(f).toString('base64')}`;
export const C = {
  GL: [['ҚАЙРАТ', 'ГАРРИ ПОТТЕРДІ', 'ЖЫЛАТТЫ'], 'g-harry', .49, -50, 0, 1], EN: [['ДАСТАН', 'АНГЛИЯДА'], 'e-cr', .55, -90, 0],
  KM: [['КЛУБ БАҒАСЫ', '350 000 €'], 'ces-cut', .47, -90, 0], RN: [['МЫҢҒА', '8 ГОЛ ҚАЛДЫ'], 'c28', .53, -60, 0, 1],
  QZ: [['БҰЛ ҚАЙ', 'КЛУБ?'], 'n-dog', .40, -60, 40], BD: [['БОКСИНГ ДЭЙ', 'ҚАЙДАН', 'ШЫҚТЫ?'], 'z-brown', .43, -60, 0],
  B1: [['ҚАҚПАШЫНЫ', 'ҰМЫТЫП', 'КЕТТІ'], 'sam-hq', .49, -60, 0], shablon: [[], null, 0, 0, 0]};
const z = fs.readFileSync('brand/znak.svg', 'utf8').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, ''), a = word('ҚЫЗЫЛ'), q = word('ҚАҒАЗ');
const wm = `<svg viewBox="0 0 ${a.w + q.w + 230} 910" style="color:#fff;height:76px"><g>${a.g}</g><g transform="translate(${a.w + 230} 0)">${q.g}</g></svg>`;
const html = (id, tall) => { const [T, img, h, dx, dy, front] = C[id], H = tall ? 1920 : 1440, w = tall ? 800 : 690, s = w / 1194, x = tall ? 90 : 160, y = tall ? 380 : 176;
  const pos = `left:${x - 90 * s}px;top:${y - 70 * s}px;width:${2036 * s}px;height:${3316 * s}px`, M = `url(${b64('brand/v3/ruka-mask.png')}) 0 0/100% 100%`;
  return `<style>@font-face{font-family:F;src:url(${b64('remotion2/public/fonts/FiraX.ttf', 'font/ttf')})}body{margin:0;background:#000;width:1080px;height:${H}px;overflow:hidden;position:relative}body>*{position:absolute}
  .t{left:${x + w * .07}px;top:${y + w * .075}px;width:${w * .86}px;font:900 100px F;color:#fff;letter-spacing:-.01em}.t div{white-space:nowrap;width:max-content;transform-origin:0 0}
  .h{left:${dx}px;bottom:${-dy}px;height:${H * h}px;filter:grayscale(1) contrast(1.18) brightness(1.06) drop-shadow(0 0 26px rgba(0,0,0,.75))}.g{left:0;right:0;bottom:0;height:${H * .13}px;background:linear-gradient(transparent,#000)}</style>
  <svg viewBox="2060 780 2036 3316" style="left:${x - 90 * s}px;top:${y - 70 * s}px;width:${2036 * s}px;height:${3316 * s}px">${z}</svg>
  <div class="t">${T.map((l) => `<div>${l}</div>`).join('')}</div>${img ? `<img class="h" src="${b64(I + img + '.png')}">${front ? `<svg viewBox="2060 780 2036 3316" style="${pos};-webkit-mask:${M};mask:${M}">${z}</svg>` : ''}<div class="g"></div>` : ''}<div style="left:0;right:0;top:${tall ? 268 : 72}px;text-align:center">${wm}</div>`; };
const ids = process.argv[2] ? process.argv.slice(2) : Object.keys(C), b = await chromium.launch(), sm = [];
await Promise.all([0, 1].map(async (k) => { for (const id of ids.filter((_, i) => i % 2 === k)) for (const tall of [1, 0]) { const p = await b.newPage({viewport: {width: 1080, height: tall ? 1920 : 1440}, deviceScaleFactor: 2}); await p.setContent(html(id, tall)); await p.evaluate(() => document.fonts.load('900 100px F', 'Қ'));
  const bad = await p.evaluate(([w, hmax]) => { const im = document.querySelector('.h'), T0 = document.querySelector('.t').getBoundingClientRect().top; if (im) hmax = Math.min(hmax, im.getBoundingClientRect().top - T0 + 6); const L = [...document.querySelectorAll('.t div')], f = L.map((e) => Math.min(w / e.getBoundingClientRect().width, 2.75)), tot = f.reduce((m, v) => m + v * 104, 0), k = Math.min(1, hmax / tot); let y = 0; L.forEach((e, i) => { const s = f[i] * k; e.style.cssText = `position:absolute;line-height:104px;top:${y}px;transform:scale(${f[i] === 2.75 ? s : s},${s})`; y += 104 * s; }); return L.length && k < .6 ? k.toFixed(2) : ''; }, [(tall ? 800 : 690) * .86, (tall ? 800 : 690) * .86]);
  if (bad) console.log('⚠', id, tall ? '9x16' : '3x4', 'герой слишком высокий, название сжато до', bad);
  await p.waitForTimeout(250); await p.screenshot({path: `brand/shapka/${id}-${tall ? '9x16' : '3x4'}.png`}); await p.close(); } }));
await b.close();
