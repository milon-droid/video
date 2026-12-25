// Обложка «живой кадр + крупные слова»: node brand/oblozhka.mjs → brand/oblozhka/GL-{A,B}-{9x16,3x4}.png, лист brand/oblozhka.png
import {createRequire} from 'node:module'; import fs from 'node:fs'; const {chromium} = createRequire('/')('playwright');
const b64 = (f, m = 'image/jpeg') => `data:${m};base64,${fs.readFileSync(f).toString('base64')}`, H = b64('brand/oblozhka/src-harry.jpg'), K = b64('remotion2/public/img/k-joy-hd.jpg');
const H2 = b64('brand/oblozhka/src-harry2.jpg');
const css = `@font-face{font-family:F;src:url(${b64('remotion2/public/fonts/FiraX.ttf', 'font/ttf')})}body{margin:0;background:#000;overflow:hidden;position:relative}body>div{position:absolute;overflow:hidden}
 .t{left:0;right:0;overflow:visible!important;font:900 100px F;color:#fff;letter-spacing:-.015em;text-align:center}.t p{margin:0 auto;white-space:nowrap;width:max-content;line-height:.98;-webkit-text-stroke:.09em #000;paint-order:stroke fill;filter:drop-shadow(0 .05em .09em rgba(0,0,0,.6))}.y{color:#FFE100}`;
// кадр: коробка, ширина картинки, сдвиг, фильтр
const pic = (src, [l, t, w, h], iw, x, y, f = '', st = '') => `<div style="left:${l}px;top:${t}px;width:${w}px;height:${h}px;${st}"><img src="${src}" style="position:absolute;width:${iw}px;left:${x}px;top:${y}px;filter:${f}"></div>`;
const lit = 'brightness(1.95) contrast(1.05) saturate(1.02)', L = (r) => r.map(([s, w, c]) => `<p data-w="${w}" class="${c || ''}">${s}</p>`).join('');
const V = {
  A: (h) => { const m = Math.round(h * .47); return pic(K, [0, 0, 1080, m + 30], h * 1.06, -h * .27 + (h > 1500 ? 155 : 0), -h * .055, 'saturate(1.12) contrast(1.04)') + pic(H, [0, m, 1080, h - m], 1080, 0, h > 1500 ? -190 : -235, lit)
    + `<div class="t" data-mid="${m + (h > 1500 ? 20 : 10)}">${L([['ҚАЙРАТ', 860, 'y'], ['ГАРРИДІ ЖЫЛАТТЫ', 980]])}</div>`; },
  B: (h) => pic(H2, [0, 0, 1080, h], h > 1500 ? 1444 : 1110, h > 1500 ? -190 : -20, h > 1500 ? 0 : -20, lit) + `<div style="left:0;right:0;bottom:0;height:48%;background:linear-gradient(transparent,rgba(0,0,0,.9))"></div>`
    + `<div class="t" data-bot="${h > 1500 ? 1670 : 1405}">${L(h > 1500 ? [['ҚАЙРАТ', 760, 'y'], ['ГАРРИДІ ЖЫЛАТТЫ', 980]] : [['ҚАЙРАТ', 620, 'y'], ['ГАРРИДІ ЖЫЛАТТЫ', 960]])}</div>`};
const b = await chromium.launch();
await Promise.all(Object.keys(V).flatMap((k) => [1920, 1440].map(async (h) => { const p = await b.newPage({viewport: {width: 1080, height: h}, deviceScaleFactor: 2}); await p.setContent(`<style>${css}body{width:1080px;height:${h}px}</style>${V[k](h)}`); await p.evaluate(() => document.fonts.load('900 100px F', 'Қ'));
  await p.evaluate(() => { const t = document.querySelector('.t'); t.querySelectorAll('p').forEach((e) => { e.style.fontSize = 100 * e.dataset.w / e.getBoundingClientRect().width + 'px'; }); t.style.top = (t.dataset.bot ? t.dataset.bot - t.offsetHeight : t.dataset.mid - t.offsetHeight / 2) + 'px'; });
  await p.waitForTimeout(300); await p.screenshot({path: `brand/oblozhka/GL-${k}-${h > 1500 ? '9x16' : '3x4'}.png`}); await p.close(); })));
await b.close();
