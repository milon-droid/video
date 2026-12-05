// Вариант 3: расстановка с листов пользователя (sheet3: кружка, телефон, пульт), кодом, без чужих библиотек.
// Кулак — одна масса с общим контуром, пальцы — полосы со складками, большой палец сверху.
import { drawHand, capsule, PAL, poly } from './flat.mjs';
const S = 1.75;
const sc = (p) => [p[0] * S, p[1] * S];
const ch = (pts, r, z = 0) => ({ kind: 'chain', pts: pts.map(sc), r: r.map((v) => v * S), z });
const bl = (pts, round, z = 0) => ({ kind: 'blob', pts: pts.map(sc), round: round * S, z });
const ln = (pts) => 'M' + pts.map(sc).map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' Q').replace(/ Q([^ ]+)$/, ' $1');
const crease = (a, b, c) => `M${sc(a)}Q${sc(b)} ${sc(c)}`;
const ink = (d, fill, w = 3.2) => `<path d="${d}" fill="${fill}" stroke="${PAL.ink}" stroke-width="${w}" stroke-linejoin="round"/>`;
const sl = (A, B, r) => { const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, rb = r * .94;
  const q = [[A[0] + nx * r, A[1] + ny * r], [B[0] + nx * rb, B[1] + ny * rb], [B[0] - nx * rb, B[1] - ny * rb], [A[0] - nx * r, A[1] - ny * r]];
  const lt = [[A[0] - nx * r * .2, A[1] - ny * r * .2], [B[0] - nx * rb * .2 - dx / L * 2, B[1] - ny * rb * .2 - dy / L * 2], [B[0] - nx * rb * .9 - dx / L * 2, B[1] - ny * rb * .9 - dy / L * 2], [A[0] - nx * r * .9, A[1] - ny * r * .9]];
  const cu = [[B[0] + nx * rb * 1.02 - dx / L * 9, B[1] + ny * rb * 1.02 - dy / L * 9], [B[0] + nx * rb * 1.02, B[1] + ny * rb * 1.02], [B[0] - nx * rb * 1.02, B[1] - ny * rb * 1.02], [B[0] - nx * rb * 1.02 - dx / L * 9, B[1] - ny * rb * 1.02 - dy / L * 9]];
  return ink(rrect(q, 6), PAL.sleeveSh) + `<path d="${rrect(lt, 6)}" fill="${PAL.sleeve}"/>` + ink(rrect(cu, 4), PAL.sleeveSh, 2.6); };
const rrect = (pts, r) => { // скруглённый четырёхугольник
  let d = ''; const n = pts.length;
  for (let i = 0; i < n; i++) { const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const t = (q, k) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); return [p[0] + dx / L * k, p[1] + dy / L * k]; };
    const p1 = t(a, r), p2 = t(b, r); d += (i ? 'L' : 'M') + sc(p1) + 'Q' + sc(p) + ' ' + sc(p2); }
  return d + 'Z';
};
export const V3 = {
  mug() {
    const mugBody = ink(`M${sc([162, 47])}L${sc([162, 150])}Q${sc([200, 162])} ${sc([238, 150])}L${sc([238, 47])}Z`, '#e8e2d6') +
      ink(`M${sc([162, 47])}Q${sc([200, 35])} ${sc([238, 47])}Q${sc([200, 59])} ${sc([162, 47])}Z`, '#cfc7b8') +
      `<path d="M${sc([180, 60])}L${sc([180, 145])}" stroke="#fff" stroke-width="7" opacity=".6" stroke-linecap="round"/>`;
    const handle = `<path d="M${sc([163, 58])}Q${sc([140, 56])} ${sc([140, 98])}Q${sc([140, 140])} ${sc([163, 138])}" fill="none" stroke="${PAL.ink}" stroke-width="${12 * S}" stroke-linecap="round"/><path d="M${sc([163, 58])}Q${sc([140, 56])} ${sc([140, 98])}Q${sc([140, 140])} ${sc([163, 138])}" fill="none" stroke="#e8e2d6" stroke-width="${12 * S - 6.4}" stroke-linecap="round"/>`;
    const SL = sl([-30, 112], [92, 104], 36); return drawHand([
      { kind: 'svg', back: mugBody + handle, z: -1 },
      ch([[88, 102], [112, 100]], [27, 27], 0), bl([[96, 60], [138, 56], [146, 138], [100, 140]], 9, .1),
      ch([[128, 74], [154, 75]], [11, 10], .2), ch([[127, 95], [155, 96]], [11.4, 10.4], .2), ch([[126, 115], [153, 116]], [11, 10], .2), ch([[124, 134], [149, 135]], [9.6, 8.8], .2),
      ch([[100, 61], [140, 57], [158, 66]], [12, 10.5, 8.5], .3),
    ], { merged: true, creases: [crease([132, 85], [146, 83], [158, 86]), crease([131, 106], [146, 104], [158, 107]), crease([130, 125], [144, 124], [155, 126]),
      crease([118, 71], [136, 72], [150, 70]), crease([150, 70], [156, 74], [158, 79])] }) + SL;
  },
  phone() {
    const P = [[147, 28], [222, 43], [200, 187], [123, 177]];
    const phone = ink(rrect(P, 12), '#3a3f52') + ink(rrect([[151, 34], [216, 47], [196, 180], [128, 171]], 9), '#23252f', 2) +
      ink(rrect([[155, 40], [176, 44], [171, 80], [150, 76]], 8), '#2c2f3c', 2.4) + `<circle cx="${163 * S}" cy="${52 * S}" r="${6 * S}" fill="#11121a" stroke="#555a6a" stroke-width="2.5"/><circle cx="${161 * S}" cy="${67 * S}" r="${6 * S}" fill="#11121a" stroke="#555a6a" stroke-width="2.5"/>`;
    const SL = sl([10, 215], [100, 172], 30); return drawHand([
      { kind: 'svg', back: phone, z: -1 },
      ch([[96, 172], [116, 152]], [21, 21], 0), bl([[104, 104], [132, 96], [140, 172], [108, 178]], 10, .1),
      ch([[118, 108], [150, 116]], [9.6, 9], .2), ch([[117, 128], [152, 135]], [10.2, 9.4], .2), ch([[116, 147], [151, 153]], [9.8, 9.2], .2), ch([[114, 165], [146, 170]], [8.8, 8], .2),
      ch([[106, 104], [118, 94], [126, 90]], [10, 8.5, 7.5], .05),
    ], { merged: true, creases: [crease([120, 118], [136, 121], [152, 126]), crease([120, 138], [136, 140], [152, 144]), crease([119, 157], [134, 159], [149, 162])] }) + SL;
  },
  remote() {
    const R = [[118, 82], [226, 40], [238, 70], [128, 112]];
    const remote = ink(rrect(R, 13), '#2b2b33') + `<circle cx="${218 * S}" cy="${60 * S}" r="${7 * S}" fill="#d23" stroke="${PAL.ink}" stroke-width="2.4"/>` +
      [[176, 76], [194, 69]].map(([x, y]) => `<rect x="${(x - 7) * S}" y="${(y - 3.5) * S}" width="${14 * S}" height="${7 * S}" rx="${3.5 * S}" fill="#5a5a66" transform="rotate(-21 ${x * S} ${y * S})"/>`).join('');
    const SL = sl([-30, 80], [70, 78], 37); return drawHand([
      { kind: 'svg', back: remote, z: -1 },
      ch([[66, 79], [96, 84]], [29, 29], 0), bl([[84, 54], [136, 56], [146, 112], [92, 122]], 11, .1),
      ch([[132, 92], [154, 98]], [10, 9], .2), ch([[128, 110], [150, 114]], [9.6, 8.6], .2),
      ch([[84, 52], [138, 54], [156, 70]], [12, 11, 9], .3),
    ], { merged: true, creases: [crease([132, 102], [144, 104], [154, 108]), crease([112, 66], [130, 68], [148, 66])] }) + SL;
  },
};
