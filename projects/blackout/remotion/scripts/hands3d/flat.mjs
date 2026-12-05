// Плоская отрисовка кисти в стиле сериала: пальцы — сужающиеся капсулы (без петель), заливка в 2 тона, контур фигуры.
// Используется вариантами 2 (суставы из 3D-решателя) и 3 (суставы с рисунков пользователя).
export const PAL = { skin: '#cf9068', sh: '#a86c4c', ink: '#1a1020', crease: '#7a4634', sleeve: '#7d2a3c', sleeveSh: '#5c1c2b', cuff: '#e9e2d8' };
const f = (n) => +n.toFixed(1);
// выпуклая оболочка двух окружностей = сужающаяся капсула
export function capsule([x1, y1], r1, [x2, y2], r2) {
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy);
  if (d < Math.abs(r1 - r2) + .01) { const [x, y, r] = r1 > r2 ? [x1, y1, r1] : [x2, y2, r2]; return `M${f(x - r)},${f(y)}a${f(r)},${f(r)} 0 1,0 ${f(2 * r)},0a${f(r)},${f(r)} 0 1,0 ${f(-2 * r)},0Z`; }
  const a = Math.atan2(dy, dx), b = Math.acos((r1 - r2) / d);
  const p = (x, y, r, t) => [x + r * Math.cos(t), y + r * Math.sin(t)];
  const A1 = p(x1, y1, r1, a + b), A2 = p(x2, y2, r2, a + b), B2 = p(x2, y2, r2, a - b), B1 = p(x1, y1, r1, a - b);
  return `M${f(A1[0])},${f(A1[1])}L${f(A2[0])},${f(A2[1])}A${f(r2)},${f(r2)} 0 0,0 ${f(B2[0])},${f(B2[1])}L${f(B1[0])},${f(B1[1])}A${f(r1)},${f(r1)} 0 1,0 ${f(A1[0])},${f(A1[1])}Z`;
}
export function hull(pts) {
  const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = []; for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
  for (const p of P.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
const poly = (pts) => 'M' + pts.map((p) => f(p[0]) + ',' + f(p[1])).join('L') + 'Z';
// Часть руки: { kind:'chain', pts:[[x,y]..], r:[..], z } | { kind:'blob', pts, round, z } | { kind:'svg', back, front, z } (предмет)
// merged=true — один общий контур у всей кисти (как на листах пользователя), иначе контур у каждого пальца.
export function drawHand(parts, { ow = 3.2, merged = false, light = [-.55, -.7], creases = [], pal = {} } = {}) {
  const PAL0 = PAL; { const P2 = { ...PAL0, ...pal }; var PALX = P2; }
  const shapes = (p, grow) => p.kind === 'chain' ? p.pts.slice(1).map((q, i) => capsule(p.pts[i], p.r[i] + grow, q, p.r[i + 1] + grow)).join('')
    : p.kind === 'blob' ? `<path d="${poly(p.pts)}" stroke-width="${2 * (p.round + grow)}" stroke-linejoin="round"/>` : '';
  const pathOf = (p, grow, fill) => p.kind === 'blob' ? shapes(p, grow).replace('<path', `<path fill="${fill}" stroke="${fill}"`) : `<path fill="${fill}" d="${shapes(p, grow)}"/>`;
  const lit = (p) => { // освещённая часть поверх тени: сдвиг к свету, чуть меньше
    const s = p.kind === 'chain' ? Math.max(...p.r) : p.round; const dx = light[0] * s * .32, dy = light[1] * s * .32;
    const q = p.kind === 'chain' ? { ...p, r: p.r.map((r) => r * .8) } : { ...p, round: p.round * .78 };
    return `<g transform="translate(${f(dx)},${f(dy)})">${pathOf(q, 0, PALX.skin)}</g>`;
  };
  const sorted = parts.slice().sort((a, b) => a.z - b.z);
  let out = '';
  if (merged) {
    // всё тело кисти — один силуэт; предметы вставляются по глубине, ниже/выше всей кисти
    const skinParts = sorted.filter((p) => p.kind !== 'svg');
    const back = sorted.filter((p) => p.kind === 'svg' && p.z < 0), front = sorted.filter((p) => p.kind === 'svg' && p.z >= 0);
    out += back.map((p) => p.back + (p.front || '')).join('');
    out += skinParts.map((p) => pathOf(p, ow, PALX.ink)).join('');
    out += skinParts.map((p) => pathOf(p, 0, PALX.sh)).join('');
    out += skinParts.map(lit).join('');
    for (const p of skinParts.filter((p) => p.line)) out += pathOf(p, ow * .45, PALX.ink) + pathOf(p, 0, PALX.sh) + lit(p);
    out += creases.map((c) => `<path d="${c}" fill="none" stroke="${PALX.crease}" stroke-width="${ow * .8}" stroke-linecap="round"/>`).join('');
    out += front.map((p) => p.back + (p.front || '')).join('');
  } else {
    for (const p of sorted) {
      if (p.kind === 'svg') { out += p.back + (p.front || ''); continue; }
      out += pathOf(p, ow, PALX.ink) + pathOf(p, 0, PALX.sh) + lit(p);
      if (p.creases) out += p.creases.map((c) => `<path d="${c}" fill="none" stroke="${PALX.crease}" stroke-width="${ow * .7}" stroke-linecap="round"/>`).join('');
    }
    out += creases.map((c) => `<path d="${c}" fill="none" stroke="${PALX.crease}" stroke-width="${ow * .7}" stroke-linecap="round"/>`).join('');
  }
  return out;
}
// рукав с манжетой: от плеча-стороны A к запястью W, ширина r
export function sleeve(A, W, r, cuffAt = .8) {
  const C = [A[0] + (W[0] - A[0]) * cuffAt, A[1] + (W[1] - A[1]) * cuffAt];
  return `<path d="${capsule(A, r * 1.12 + 3.2, C, r * 1.06 + 3.2)}" fill="${PAL.ink}"/><path d="${capsule(A, r * 1.12, C, r * 1.06)}" fill="${PAL.sleeveSh}"/>` +
    `<path d="${capsule([A[0] - 4, A[1] - 6], r * .9, [C[0] - 3, C[1] - 6], r * .82)}" fill="${PAL.sleeve}"/>`;
}
export { poly };
