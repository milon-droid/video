import {createRequire} from 'node:module'; import {ARM, stack} from './letters.mjs'; const {chromium} = createRequire('/')('playwright');
const R = '#E8112D', K = '#0B0A09', W = '#FFFFFF', S = stack(252), sk = 'skewX(-7)';
const lock = (s, w, x, y, st = '') => `<g transform="translate(${x} ${y}) scale(${w / S.w})" style="${st}">${s.g}</g>`;
// Қ с карточкой вместо ствола
const mark = (bg, card, arm) => `<rect width="1000" height="1000" fill="${bg}"/><g transform="translate(204 176) scale(.77)"><rect x="-34" y="6" width="262" height="694" rx="30" fill="${card}" transform="rotate(-8 97 353)"/><g transform="translate(112 0)" style="color:${arm}"><path d="${ARM}" fill="currentColor"/></g></g>`;
// большая Қ на карточке
const neg = (bg, card) => `<rect width="1000" height="1000" fill="${bg}"/><g transform="rotate(7 500 500)"><rect x="240" y="136" width="520" height="728" rx="50" fill="${card}"/><g transform="translate(331 198) scale(.685)" style="color:#fff"><rect width="150" height="700" fill="currentColor"/><path d="${ARM}" fill="currentColor"/></g></g>`;
const cardlock = (bg, card, c) => `<rect width="1000" height="1000" fill="${bg}"/><g transform="rotate(-7 500 500)"><rect x="222" y="112" width="556" height="776" rx="52" fill="${card}"/><g style="color:${c}">${lock(S, 468, 266, 322)}</g></g>`;
const sv = (x, w, r = '50%') => `<svg viewBox="0 0 1000 1000" width="${w}" height="${w}" style="border-radius:${r};flex:none;box-shadow:0 0 0 1.5px #ffffff30">${x}</svg>`;
const wm = (c, first, w = 372) => { const s = stack(252, first); return `<svg viewBox="-20 -20 ${s.w + 40} ${s.h + 40}" width="${w}" style="color:${c};overflow:visible"><g>${s.g}</g></svg>`; };
const row = (n, bg, m, w) => `<div style="display:flex;align-items:center;gap:44px;background:${bg};padding:0 48px;height:350px"><b style="font:700 28px Arial;color:#fff8;width:22px">${n}</b>${sv(m, 270)}<div style="display:flex;flex-direction:column;gap:18px;align-items:center">${sv(m, 88)}${sv(m, 44)}</div>${w}</div>`;
export const M = {1: mark(K, R, W), 2: neg(K, R), 3: cardlock(K, R, W), 4: mark(R, W, K)};
if (process.argv[2]) { const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1060, height: 1050}, deviceScaleFactor: 1.5});
  await p.setContent(`<body style="margin:0">${row(1, K, M[1], wm(W, R))}${row(2, K, M[2], wm(W, R))}${row(3, K, M[3], wm(R))}`); await p.screenshot({path: process.argv[2]}); await b.close(); }
