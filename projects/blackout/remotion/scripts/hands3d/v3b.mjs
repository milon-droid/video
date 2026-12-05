// Вариант 3, ещё 6 примеров (координаты сразу в px ячейки 420×520). Стиль листов пользователя: общий контур, пальцы полосами, складки.
import fs from 'fs';
import { drawHand, capsule, PAL } from './flat.mjs';
const HERO = {
  beka: { skin: '#cf9068', sh: '#a86c4c', crease: '#7a4634', sleeve: '#7d2a3c', sleeveSh: '#5c1c2b' },
  dias: { skin: '#e3ad8b', sh: '#bf8566', crease: '#8a5440', sleeve: '#34466a', sleeveSh: '#22304d' },
  alik: { skin: '#e2a07a', sh: '#bd7c58', crease: '#8a5038', sleeve: 'url(#plaid)', sleeveSh: '#6e3420' },
};
const DEFS = `<defs><pattern id="plaid" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><rect width="34" height="34" fill="#b4643a"/>
<rect width="34" height="11" fill="#8f4a2a" opacity=".8"/><rect width="11" height="34" fill="#8f4a2a" opacity=".6"/><rect y="22" width="34" height="3" fill="#e0a070" opacity=".7"/><rect x="22" width="3" height="34" fill="#e0a070" opacity=".6"/></pattern></defs>`;
const ch = (pts, r, z = 0, line = false) => ({ kind: 'chain', pts, r, z, line });
const bl = (pts, round, z = 0) => ({ kind: 'blob', pts, round, z });
const cr = (a, b, c) => `M${a}Q${b} ${c}`;
const ink = (d, fill, w = 3.2, extra = '') => `<path d="${d}" fill="${fill}" stroke="${PAL.ink}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const rr = (pts, r) => { let d = ''; const n = pts.length;
  for (let i = 0; i < n; i++) { const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const t = (q) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); return [p[0] + dx / L * r, p[1] + dy / L * r]; };
    d += (i ? 'L' : 'M') + t(a) + 'Q' + p + ' ' + t(b); } return d + 'Z'; };
// рукав: плоский срез, манжета
const sleeve = (A, B, r, h) => { const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, ux = dx / L, uy = dy / L, rb = r * .94;
  const q = [[A[0] + nx * r, A[1] + ny * r], [B[0] + nx * rb, B[1] + ny * rb], [B[0] - nx * rb, B[1] - ny * rb], [A[0] - nx * r, A[1] - ny * r]];
  const cu = [[B[0] + nx * rb * 1.03 - ux * 16, B[1] + ny * rb * 1.03 - uy * 16], [B[0] + nx * rb * 1.03, B[1] + ny * rb * 1.03], [B[0] - nx * rb * 1.03, B[1] - ny * rb * 1.03], [B[0] - nx * rb * 1.03 - ux * 16, B[1] - ny * rb * 1.03 - uy * 16]];
  const shd = [[A[0] - nx * r * .35, A[1] - ny * r * .35], [B[0] - nx * rb * .35 - ux * 16, B[1] - ny * rb * .35 - uy * 16], [B[0] - nx * rb - ux * 16, B[1] - ny * rb - uy * 16], [A[0] - nx * r, A[1] - ny * r]];
  return ink(rr(q, 8), h.sleeve) + `<path d="${rr(shd, 6)}" fill="${h.sleeveSh}" opacity=".55"/>` + ink(rr(cu, 6), h.sleeve) + `<path d="${rr(cu, 6)}" fill="#000" opacity=".18"/>`; };
const watch = (c, R, strapA) => { const [x, y] = c; const a = strapA / 57.3, ux = Math.cos(a), uy = Math.sin(a);
  const st = (k) => [[x - ux * R * .62 + uy * R * k, y - uy * R * .62 - ux * R * k], [x + ux * R * .62 + uy * R * k, y + uy * R * .62 - ux * R * k]];
  const [s1, s2] = [st(1.2), st(-1.2)];
  return ink(rr([s1[0], s1[1], s2[1], s2[0]], 10), '#4a2c1c') + `<circle cx="${x}" cy="${y}" r="${R}" fill="#c9a24a" stroke="${PAL.ink}" stroke-width="3.2"/>` +
    `<circle cx="${x}" cy="${y}" r="${R * .8}" fill="#f6f1e4" stroke="#8d7030" stroke-width="2"/>` +
    [0, 1, 2, 3].map((i) => { const t = i * Math.PI / 2; return `<line x1="${x + Math.cos(t) * R * .62}" y1="${y + Math.sin(t) * R * .62}" x2="${x + Math.cos(t) * R * .72}" y2="${y + Math.sin(t) * R * .72}" stroke="#333" stroke-width="3"/>`; }).join('') +
    `<path d="M${x},${y}L${x - R * .1},${y - R * .45}M${x},${y}L${x + R * .42},${y + R * .12}" stroke="#222" stroke-width="3.5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3.5" fill="#222"/>`; };
const motion = (pts) => pts.map(([x1, y1, x2, y2]) => `<path d="M${x1},${y1}L${x2},${y2}" stroke="#9a8f86" stroke-width="5" stroke-linecap="round" opacity=".7"/>`).join('');

export const EX = {
  iron() { const h = HERO.dias;
    const cloth = `<path d="M0,430 Q120,415 220,432 T420,428 L420,520 L0,520Z" fill="#c9c4d6" stroke="${PAL.ink}" stroke-width="3"/><path d="M40,470 Q120,460 180,480 M240,462 Q320,452 390,470" fill="none" stroke="#a9a3ba" stroke-width="4" stroke-linecap="round"/>`;
    const iron = ink('M48,440 L404,440 Q414,388 352,338 L140,338 Q70,352 48,440Z', '#dcd8d2') + `<path d="M74,428 L386,428 Q392,392 346,360 L150,360 Q98,372 74,428Z" fill="#c4bfb8"/>` +
      ink('M40,438 L412,438 L404,454 L48,454Z', '#5b6070') + ink('M128,342 Q122,282 188,282 L312,282 Q362,286 352,342', 'none', 30, `stroke="${PAL.ink}"`) +
      `<path d="M128,342 Q122,282 188,282 L312,282 Q362,286 352,342" fill="none" stroke="#565b6b" stroke-width="23" stroke-linecap="round"/>` +
      `<ellipse cx="292" cy="392" rx="30" ry="15" fill="#8e95a8" stroke="${PAL.ink}" stroke-width="3"/><path d="M292,392 L310,386" stroke="#d23" stroke-width="4" stroke-linecap="round"/>`;
    return cloth + iron + drawHand([
      ch([[150, 160], [196, 214]], [38, 38], 0), bl([[162, 196], [252, 190], [256, 266], [166, 272]], 18, .1),
      ch([[180, 248], [178, 292]], [14, 13], .2), ch([[206, 250], [206, 297]], [14.5, 13.5], .2), ch([[232, 249], [233, 295]], [14, 13], .2), ch([[255, 246], [257, 286]], [12.5, 11.5], .2),
      ch([[166, 224], [162, 262], [172, 288]], [16, 13, 11], .3),
    ], { merged: true, pal: h, creases: [cr([193, 262], [192, 280], [192, 296]), cr([219, 262], [219, 280], [220, 297]), cr([245, 260], [245, 276], [246, 291]), cr([176, 236], [186, 238], [196, 236])] })
      + sleeve([40, 20], [168, 188], 50, h);
  },
  watch() { const h = HERO.alik;
    const arm = drawHand([
      ch([[120, 200], [300, 190]], [56, 52], 0), bl([[292, 128], [372, 132], [380, 252], [296, 258]], 24, .1),
      ch([[352, 152], [398, 156]], [17, 15.5], .2), ch([[356, 184], [404, 188]], [18, 16.5], .2), ch([[355, 216], [402, 219]], [17.5, 16], .2), ch([[350, 246], [392, 248]], [15, 14], .2),
      ch([[300, 140], [356, 128], [392, 142]], [20, 17, 14], .3),
    ], { merged: true, pal: h, creases: [cr([360, 168], [382, 166], [404, 172]), cr([362, 200], [384, 199], [406, 204]), cr([360, 232], [380, 232], [398, 236]), cr([322, 152], [348, 150], [372, 148])] });
    const tap = drawHand([
      bl([[292, 352], [362, 336], [376, 420], [304, 432]], 22, .1),
      ch([[300, 365], [270, 318], [248, 276], [230, 238]], [17, 15, 13.5, 12], .2, true),
      ch([[306, 388], [286, 384]], [15, 14], .15), ch([[310, 410], [292, 410]], [14.5, 13.5], .15), ch([[318, 430], [302, 432]], [13, 12], .15),
      ch([[336, 352], [306, 336], [288, 326]], [17, 14, 12], .3),
    ], { merged: true, pal: h, creases: [cr([258, 312], [266, 306], [273, 305]), cr([238, 272], [246, 268], [253, 268])] });
    return arm + watch([215, 194], 46, 0) + sleeve([-40, 205], [130, 198], 72, h) + tap + sleeve([470, 600], [338, 452], 58, h);
  },
  point() { const h = HERO.beka;
    const tv = ink('M352,120 L440,104 L440,250 L352,258Z', '#1e2230') + `<path d="M362,132 L440,120 L440,240 L362,246Z" fill="#3c5d86"/>`;
    return tv + drawHand([
      ch([[118, 302], [168, 298]], [38, 38], 0), bl([[160, 256], [234, 258], [236, 338], [164, 344]], 16, .1),
      ch([[228, 270], [286, 263], [322, 259], [348, 258]], [15.5, 14, 12.5, 11], .25, true),
      ch([[218, 294], [248, 298]], [15, 14], .2), ch([[216, 316], [246, 320]], [14.5, 13.5], .2), ch([[212, 336], [238, 339]], [13, 12], .2),
      ch([[172, 266], [216, 282], [240, 290]], [17, 14, 12], .3),
    ], { merged: true, pal: h, creases: [cr([222, 306], [236, 307], [250, 309]), cr([220, 328], [234, 330], [246, 331]), cr([288, 254], [289, 262], [288, 271]), cr([323, 251], [324, 258], [323, 266])] })
      + sleeve([-30, 332], [126, 302], 46, h) + motion([[362, 280, 392, 290], [356, 300, 380, 316]]);
  },
  stop() { const h = HERO.beka;
    return drawHand([
      ch([[210, 400], [210, 352]], [40, 40], 0), bl([[160, 258], [262, 258], [258, 366], [166, 368]], 20, .1),
      ch([[176, 258], [172, 212], [170, 180], [169, 156]], [15, 13.5, 12.5, 11.5], .2, true), ch([[206, 254], [206, 198], [206, 164], [206, 138]], [16, 14.5, 13, 12], .2, true),
      ch([[236, 256], [239, 204], [241, 174], [242, 152]], [15, 13.5, 12.5, 11.5], .2, true), ch([[262, 268], [270, 232], [274, 208], [276, 190]], [13, 12, 11, 10], .2, true),
      ch([[172, 348], [134, 314], [116, 290], [108, 272]], [21, 16, 14, 12.5], .3, true),
    ], { merged: true, pal: h, creases: [cr([176, 302], [212, 290], [252, 298]), cr([180, 336], [190, 306], [204, 274]), cr([170, 214], [174, 212], [178, 214]), cr([202, 200], [206, 198], [210, 200]), cr([235, 206], [239, 204], [243, 206])] })
      + sleeve([210, 580], [210, 404], 50, h) + motion([[100, 200, 80, 180], [320, 200, 340, 180], [96, 240, 72, 236]]);
  },
  paper() { const h = HERO.dias;
    const back = drawHand([ch([[128, 410], [170, 372]], [34, 34], 0), bl([[156, 316], [226, 306], [232, 392], [166, 404]], 16, .1),
      ch([[220, 318], [262, 312]], [14, 13], .2), ch([[224, 342], [268, 338]], [14.5, 13.5], .2), ch([[226, 366], [266, 364]], [14, 13], .2)], { merged: true, pal: h });
    const paper = ink('M206,96 L384,108 L376,420 L200,410Z', '#f4f1ea') + [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${226},${140 + i * 30} L${356 - (i % 3) * 22},${148 + i * 30}" stroke="#b9b3a8" stroke-width="5" stroke-linecap="round"/>`).join('');
    const thumb = drawHand([ch([[196, 346], [228, 330], [250, 324], [264, 323]], [16, 13.5, 12, 10.5], .3)], { merged: true, ow: 2.4, pal: h, creases: [cr([246, 316], [247, 323], [246, 331])] });
    return back + paper + thumb + sleeve([-20, 540], [140, 404], 44, h);
  },
  smooth() { const h = HERO.alik;
    const cloth = `<rect y="150" width="420" height="330" fill="#d7d0e2"/><path d="M0,150 L420,150" stroke="${PAL.ink}" stroke-width="3"/><path d="M30,400 Q140,380 220,410 T420,400 M250,200 Q330,190 410,206" fill="none" stroke="#b8b0c8" stroke-width="5" stroke-linecap="round"/>`;
    return cloth + motion([[40, 250, 90, 250], [30, 290, 80, 290], [44, 330, 94, 330]]) + drawHand([
      ch([[120, 292], [160, 290]], [38, 38], 0), bl([[154, 248], [252, 252], [256, 334], [158, 336]], 18, .1),
      ch([[246, 260], [296, 250], [326, 246], [348, 244]], [14.5, 13, 12, 11], .2, true), ch([[252, 284], [306, 281], [339, 280], [364, 280]], [15.5, 14, 12.5, 11.5], .2, true),
      ch([[252, 307], [302, 311], [332, 313], [354, 314]], [14.5, 13, 12, 11], .2, true), ch([[246, 328], [286, 337], [309, 341], [327, 343]], [13, 12, 11, 10], .2, true),
      ch([[180, 252], [208, 230], [230, 222], [247, 220]], [18, 14, 12.5, 11], .3, true),
    ], { merged: true, pal: h, creases: [cr([226, 264], [232, 270], [228, 276]), cr([228, 290], [234, 296], [230, 302]), cr([226, 314], [232, 320], [228, 326])] })
      + sleeve([-40, 296], [128, 292], 46, h);
  },
};
const keys = ['iron', 'watch', 'point', 'stop', 'paper', 'smooth'];
let out = `<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${420 * 3}" height="${520 * 2}">${DEFS}`;
keys.forEach((k, i) => { const x = (i % 3) * 420, y = Math.floor(i / 3) * 520;
  out += `<clipPath id="k${i}"><rect width="420" height="520"/></clipPath><g transform="translate(${x},${y})" clip-path="url(#k${i})"><rect width="420" height="520" fill="#efe7da" stroke="#bbb"/>${EX[k]()}</g>`; });
fs.writeFileSync(process.argv[2], out + '</svg></body></html>');
