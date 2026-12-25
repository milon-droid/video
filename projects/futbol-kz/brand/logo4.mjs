// node brand/logo4.mjs brand/logo-v4.png — гравюра + герб: название по кольцу и Қ на карточке. SVG каждого варианта: svg(n)
import {createRequire} from 'node:module'; import fs from 'node:fs'; import {ARM, G, stack} from './letters.mjs';
const R = '#E30613', b64 = (n) => `data:image/png;base64,${fs.readFileSync(`brand/v3/${n}.png`).toString('base64')}`;
const Q = (x, y, h, c = '#fff', a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${h / 908}) translate(-249 -454)" style="color:${c}" fill="currentColor"><rect width="150" height="700"/><path d="${ARM}"/></g>`;
/** слово по дуге: up — сверху, иначе снизу (читается слева направо); r — радиус основания букв, h — высота */
const arc = (s, r, h, up, c, gap = 60) => { const k = h / 700, rm = up ? r + h / 2 : r - h / 2, w = [...s].map((ch) => (G[ch][0] + gap) * k), tot = w.reduce((a, b) => a + b, 0) - gap * k; let x = -tot / 2;
  return [...s].map((ch, i) => { const m = x + G[ch][0] * k / 2, a = m / rm * 180 / Math.PI; x += w[i]; return `<g style="color:${c}" transform="rotate(${up ? a : -a}) translate(${-G[ch][0] * k / 2} ${up ? -r - h : r - h}) scale(${k})">${G[ch][1]}</g>`; }).join(''); };
const card = (a, r, c) => `<rect x="-15" y="-21" width="30" height="42" rx="4" fill="${c}" transform="rotate(${a}) translate(0 ${-r}) rotate(${-a + 8})"/>`;
const imgIn = (n, box, r, extra = '') => { const [x, y, s] = box; return `<clipPath id="k${n}${r}"><circle r="${r}"/></clipPath><g clip-path="url(#k${n}${r})"><circle r="${r}" fill="#000"/><g transform="scale(${2 * r / s}) translate(${-x - s / 2} ${-y - s / 2})"><image href="${b64(n)}" width="512" height="512"/>${extra}</g></g>`; };
const qz = Q(331, 178, 118), qr = Q(256, 195, 142), S = stack(252);
const nameCard = (x, y, w) => `<g transform="translate(${x} ${y}) scale(${w / S.w})" style="color:#fff">${S.g}</g>`;
const lineR = (r, c, w = 9) => `<circle r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const ring = (band, txt, line, inner, dot = txt) => `<circle r="396" fill="${line}"/><circle r="385" fill="${band}"/>${inner}${lineR(268, line)}${arc('ҚЫЗЫЛ', 301, 73, true, txt, 130)}${arc('ҚАҒАЗ', 358, 73, false, txt, 130)}${card(-90, 328, dot)}${card(90, 328, dot)}`;
const Z = [2, 34, 508], H = [48, 56, 416], K = [58, 55, 400], qs = Q(256, 122, 82), zh = imgIn('src-zhok', Z, 268, qz), W = '#fff', B = '#0b0a09';
export const V = {
  1: ['Красное кольцо', ring(R, W, W, zh)],
  2: ['Чёрное кольцо', ring(B, W, R, zh, R)],
  3: ['Белое кольцо', ring(W, B, R, zh, R)],
  4: ['Рука судьи', ring(R, W, W, imgIn('src-ruka', H, 268, qr))],
  5: ['Жест Роналдиньо', ring(B, W, R, imgIn('src-shaka', [0, 0, 512], 268, qs), R)],
  6: ['Без кольца', imgIn('src-zhok', [-14, -6, 548], 396, qz)]};
export const svg = (n) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-400 -400 800 800"><circle r="396" fill="#000"/>${V[n][1]}</svg>`;
if (process.argv[2]) { const {chromium} = createRequire('/')('playwright'), b = await chromium.launch(), p = await b.newPage({viewport: {width: 1260, height: 900}, deviceScaleFactor: 1.3});
  await p.setContent(`<style>body{margin:0;background:#1d1b18;color:#cfc9bf;font:600 23px Arial;display:grid;grid-template-columns:repeat(3,1fr);gap:40px 20px;padding:26px;width:1208px}div{text-align:center}.a svg{width:384px;display:block;margin:0 auto 12px}.r{display:flex;justify-content:center;align-items:center;gap:20px;margin-bottom:10px}.r svg{width:96px}.r svg+svg{width:48px}</style>` + Object.keys(V).filter((n) => V[n][1]).map((n) => `<div><span class="a">${svg(n)}</span><span class="r">${svg(n)}${svg(n)}</span>${n}. ${V[n][0]}</div>`).join(''));
  await p.waitForTimeout(500); await p.screenshot({path: process.argv[2], fullPage: true}); await b.close(); }
