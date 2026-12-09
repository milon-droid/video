// Проверка «не хуже ли в кадре»: кисти варианта 3 в стиле сериала (заливка + formL soft-light на всю кисть, контур — фильтр rimLit кадра)
// вставляются в кадры hands-kit (props_only / no_hands). Координаты кистей — шаблоны v3 (лист) и v3b (ячейка).
import fs from 'fs';
import { capsule, hull } from './flat.mjs';
const KIT = '../../../hands-kit/svg/';
const f1 = (n) => +n.toFixed(2);
const shp = (p) => p.kind === 'chain' ? p.pts.slice(1).map((q, i) => capsule(p.pts[i], p.r[i], q, p.r[i + 1])).join('')
  : 'M' + p.pts.map((q) => q.join(',')).join('L') + 'Z';
// кисть в стиле сериала
function seriesHand(parts, { skin, crease, lw = .8, creases = [], id }) {
  const blobs = parts.filter((p) => p.kind === 'blob'), chains = parts.filter((p) => p.kind === 'chain');
  const fillAll = (fill) => blobs.map((b) => `<path d="${shp(b)}" fill="${fill}" stroke="${fill}" stroke-width="${2 * b.round}" stroke-linejoin="round"/>`).join('') +
    chains.filter((c) => !c.line).map((c) => `<path d="${shp(c)}" fill="${fill}"/>`).join('');
  let s = `<clipPath id="${id}"><g>${fillAll('#000')}${chains.filter((c) => c.line).map((c) => `<path d="${shp(c)}"/>`).join('')}</g></clipPath>`;
  s += `<g>${fillAll(skin)}`;
  for (const c of chains.filter((c) => c.line)) s += `<path d="${shp(c)}" fill="${skin}" stroke="${crease}" stroke-width="${lw * 1.6}"/><path d="${shp(c)}" fill="${skin}"/>`;
  s += creases.map((d) => `<path d="${d}" fill="none" stroke="${crease}" stroke-width="${lw * 1.4}" stroke-linecap="round" opacity=".85"/>`).join('');
  // общий объём, как у тела: formL поверх силуэта
  s += `<g clip-path="url(#${id})"><rect x="-500" y="-500" width="1500" height="1500" fill="url(#formH)" style="mix-blend-mode:soft-light"/></g></g>`;
  return s;
}
const EDGE = `<filter id="edgeF" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.6" result="d"/><feFlood flood-color="#9a6a4c"/><feComposite in2="d" operator="in" result="e"/><feMerge><feMergeNode in="e"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const FORMH = `<linearGradient id="formH" gradientUnits="objectBoundingBox" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>`;
const ch = (pts, r, line = false) => ({ kind: 'chain', pts, r, line });
const bl = (pts, round) => ({ kind: 'blob', pts, round });
const cr = (a, b, c) => `M${a}Q${b} ${c}`;
// шаблоны (координаты листа v3 без масштаба S; v3b — px ячейки)
const T = {
  phone: { parts: [ch([[100, 168], [116, 152]], [19, 21]), bl([[104, 104], [132, 96], [140, 172], [108, 178]], 10),
      ch([[118, 108], [150, 116]], [9.6, 9]), ch([[117, 128], [152, 135]], [10.2, 9.4]), ch([[116, 147], [151, 153]], [9.8, 9.2]), ch([[114, 165], [146, 170]], [8.8, 8]),
      ch([[106, 104], [118, 94], [126, 90]], [10, 8.5, 7.5])],
    creases: [cr([120, 118], [136, 121], [152, 126]), cr([120, 138], [136, 140], [152, 144]), cr([119, 157], [134, 159], [149, 162])] },
  remote: { parts: [ch([[74, 80], [96, 84]], [27, 29]), bl([[84, 54], [136, 56], [146, 112], [92, 122]], 11), ch([[132, 92], [154, 98]], [10, 9]), ch([[128, 110], [150, 114]], [9.6, 8.6]),
      ch([[84, 52], [138, 54], [156, 70]], [12, 11, 9])],
    creases: [cr([132, 102], [144, 104], [154, 108]), cr([112, 66], [130, 68], [148, 66])] },
  fist: { parts: [bl([[292, 128], [372, 132], [380, 252], [296, 258]], 24),
      ch([[352, 152], [398, 156]], [17, 15.5]), ch([[356, 184], [404, 188]], [18, 16.5]), ch([[355, 216], [402, 219]], [17.5, 16]), ch([[350, 246], [392, 248]], [15, 14]),
      ch([[300, 140], [356, 128], [392, 142]], [20, 17, 14])],
    creases: [cr([360, 168], [382, 166], [404, 172]), cr([362, 200], [384, 199], [406, 204]), cr([360, 232], [380, 232], [398, 236]), cr([322, 152], [348, 150], [372, 148])] },
  tap: { parts: [ch([[350, 470], [330, 420]], [34, 34]), bl([[292, 352], [362, 336], [376, 420], [304, 432]], 22),
      ch([[306, 388], [286, 384]], [15, 14]), ch([[310, 410], [292, 410]], [14.5, 13.5]), ch([[318, 430], [302, 432]], [13, 12]),
      ch([[336, 352], [306, 336], [288, 326]], [17, 14, 12]), ch([[300, 365], [270, 318], [248, 276], [230, 238]], [17, 15, 13.5, 12], true)],
    creases: [cr([258, 312], [266, 306], [273, 305]), cr([238, 272], [246, 268], [253, 268])] },
};
// кадр: base svg, вставки {t, at:[px,py] — куда встаёт опорная точка шаблона (в px скриншота 1080×920), o — опорная точка шаблона, rot, sc}
const LOOK = { beka: { skin: '#CF9568', crease: '#8e5a3c' }, alik: { skin: '#F0C7A2', crease: '#b07a58' } };
export function frame(base, items, { outline = true } = {}) {
  let svg = fs.readFileSync(KIT + base, 'utf8');
  const vb = svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number), k = vb[2] / 1080;
  let g = '';
  items.forEach((it, i) => { const t = T[it.t];
    const inner = seriesHand(t.parts, { ...LOOK[it.who], creases: t.creases, id: `hc${i}`, lw: it.lw ?? .9 });
    const tr = `translate(${f1(vb[0] + it.at[0] * k)},${f1(vb[1] + it.at[1] * k)}) rotate(${it.rot}) scale(${f1(it.sc * k)}) translate(${-it.o[0]},${-it.o[1]})`;
    g += `<g filter="url(#${outline ? 'rimLit' : 'edgeF'})"><g transform="${tr}">${inner}</g></g>`; });
  return svg.replace('</defs>', FORMH + EDGE + '</defs>').replace(/<\/svg>\s*$/, g + '</svg>');
}
const F = {
  p1: () => frame('p1_beka_phone__props_only.svg', [{ t: 'phone', who: 'beka', o: [104, 166], at: [600, 445], rot: 52, sc: 2.9 }]),
  c4: () => frame('c4_remote_beka__props_only.svg', [{ t: 'remote', who: 'beka', o: [78, 82], at: [560, 478], rot: 74, sc: 2.2 }]),
  c1: () => frame('c1_watch_tap_close__no_hands.svg', [{ t: 'fist', who: 'alik', o: [296, 190], at: [790, 535], rot: 0, sc: 1.75 },
    { t: 'tap', who: 'alik', o: [230, 238], at: [475, 548], rot: -14, sc: 1.9, lw: 1.3 }], { outline: false }),
};
const out = process.argv[2];
for (const [k, fn] of Object.entries(F)) fs.writeFileSync(`${out}/${k}_v3.svg`, fn());
