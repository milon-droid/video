// Логотипы «Қызыл қағаз»: node brand/logo.mjs лист.png
import {createRequire} from 'node:module'; import fs from 'node:fs'; const {chromium} = createRequire('/')('playwright');
const FF = [['cyrillic-ext', 'U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F'], ['cyrillic', 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'], ['latin', 'U+0000-00FF']].map(([n, u]) => `@font-face{font-family:T;font-weight:100 900;unicode-range:${u};src:url(data:font/woff2;base64,${fs.readFileSync(new URL(`../remotion2/public/fonts/inter-tight-${n}.woff2`, import.meta.url)).toString('base64')})}`).join(''), R = '#E8112D', K = '#0B0A09', W = '#FFFFFF', Y = '#FFC83A';
const q = (x, y, s, c, r = 0) => `<text x="${x}" y="${y}" font-family="T" font-weight="900" font-size="${s}" fill="${c}" text-anchor="middle" transform="rotate(${r} ${x} ${y})">Қ</text>`;
export const L = {
  // 1. буква Қ: ствол — красная карточка, которую показывает судья
  A: `<rect width="1000" height="1000" fill="${K}"/><g transform="translate(72 52) scale(.85)"><path d="M500 492 L686 226 H868 L664 498 L820 722 H862 V868 H742 V764 H690 Z" fill="${W}"/><rect x="178" y="206" width="262" height="556" rx="30" fill="${R}" transform="rotate(-8 309 484)"/></g>`,
  // 2. карточка во весь круг, хвостик Қ вылезает за край
  B: `<rect width="1000" height="1000" fill="${K}"/><g transform="rotate(8 500 500)"><rect x="246" y="150" width="508" height="664" rx="50" fill="${R}"/>${q(500, 646, 510, W)}</g>`,
  // 3. вторая жёлтая → красная
  C: `<rect width="1000" height="1000" fill="${K}"/><rect x="196" y="238" width="420" height="560" rx="42" fill="${Y}" transform="rotate(-13 406 518)"/><g transform="rotate(8 580 505)"><rect x="352" y="198" width="456" height="614" rx="46" fill="${K}"/><rect x="370" y="216" width="420" height="578" rx="40" fill="${R}"/>${q(580, 650, 430, W)}</g>`,
  // 4. карточка-реплика: спорим в комментариях
  D: `<rect width="1000" height="1000" fill="${R}"/><path d="M322 150 H678 Q734 150 734 206 V694 Q734 750 678 750 H520 L372 892 V750 H322 Q266 750 266 694 V206 Q266 150 322 150Z" fill="${W}"/>${q(500, 606, 440, R)}`,
};
if (process.argv[2]) {
  const s = (k, w) => `<svg viewBox="0 0 1000 1000" width="${w}" height="${w}" style="border-radius:50%;flex:none">${L[k]}</svg>`, ls = {A: [K, W], B: [K, W], C: [K, W], D: [R, W]};
  const row = (k, i) => `<div style="display:flex;align-items:center;gap:46px;background:${ls[k][0]};padding:34px 50px;height:330px;box-sizing:border-box"><b style="color:${ls[k][1]};opacity:.55;font:700 34px T;width:30px">${i + 1}</b><div style="border-radius:50%;box-shadow:0 0 0 2px ${'#fff3'};display:flex">${s(k, 262)}</div><div style="display:flex;flex-direction:column;gap:18px;align-items:center">${s(k, 88)}${s(k, 44)}</div><div style="font:900 98px/.92 T;letter-spacing:-.025em;color:${ls[k][1]}">Қызыл<br><span style="color:${k === 'D' ? K : k === 'C' ? Y : R}">қағаз</span></div></div>`;
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1000, height: 1320}, deviceScaleFactor: 2});
  await p.setContent(`<style>${FF}body{margin:0}</style>${Object.keys(L).map(row).join('')}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.screenshot({path: process.argv[2]}); await b.close(); }
