// Автопроверка позы по всем кадрам (2026-12-04, после отзыва «проваливается сквозь стул», «ноги переворачиваются»):
// 1) суставы — колено/локоть только в свою сторону; 2) контакт — таз/спина не ниже сиденья мебели под ними.
import { poseAt, DUR, SEAT, SOFA } from './src/timeline.js';
import { solve, jointErrors, pointOn } from './src/pose.js';
const FURN = [{ name: 'стул', x0: 656, x1: 782, top: SEAT }, { name: 'диван', x0: 96, x1: 554, top: SOFA - 22 }];
// точки «низа» тела в координатах стойки: седалище, низ спины, лопатки
const PROBES = [['hip', -6, 44, 'седалище'], ['hip', -30, 20, 'низ спины'], ['spine', -32, -90, 'спина'], ['spine', -30, -160, 'лопатки']];
let bad = 0; const seen = new Set();
for (let f = 0; f <= Math.round(DUR * 30); f++) {
  const t = f / 30; const P = poseAt(t); const { ang, W } = solve(P); const errs = jointErrors(ang);
  for (const [b, x, y, nm] of PROBES) { const [cx, cy] = pointOn(W, b, x, y); const wx = P.x + cx * Math.sign(P.face), wy = P.y + cy;
    for (const F of FURN) if (wx > F.x0 && wx < F.x1 && wy > F.top + 4 && wy < F.top + 80) errs.push(`${nm} в ${F.name} на ${(wy - F.top).toFixed(0)} px`); }
  for (const e of errs) { const k = e.replace(/[-\d.]+/g, '#'); if (!seen.has(k + Math.floor(t))) { seen.add(k + Math.floor(t)); console.log(`${t.toFixed(2)} с: ${e}`); } bad++; }
}
console.log(bad ? `✗ нарушений в кадрах: ${bad}` : '✓ суставы и контакты в норме'); process.exit(bad ? 1 : 0);
