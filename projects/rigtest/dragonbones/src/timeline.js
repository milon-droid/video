// Постановка: мировые координаты кадра 1080×1920. Пол FL, стул, стол, диван — те же числа, что в scene.html.
import { pointOn } from './pose.js';
export const FL = 1350, TY = FL - 245, SEAT = FL - 135, SOFA = FL - 120, ARM = FL - 190;
export const DUR = 15.5;
const AY = FL - 14; // щиколотка, когда стопа на полу

// ── ключи: каждый параметр — свой трек [{t, v}] ──
const T = {}; const key = (t, o) => { for (const k in o) (T[k] ||= []).push({ t, v: o[k] }); };
// цели рук/ног: [x,y] мир | {sh:[dx,dy]} от плеча | {on:кость, p:[x,y]} точка на кости (координаты стойки)
const relax = { sh: [10, 222] }; const relaxB = { sh: [4, 224] };
const onTable = (x) => [x, TY - 9];
const behindHead = { on: 'head', p: [-32, -244] };
const onThigh = { on: 'thighF', p: [18, 92] }; const overChair = [648, SEAT - 40];

// 0.0 стоит перед стулом лицом к столу
key(0, { x: 762, y: FL - 280, face: 1, pelvis: -90, spine: -89, neck: 0, head: 0, armF: relax, armB: relaxB, handF: null, handB: null, dispF: 0, dispB: 0,
  poleF: -90, poleB: -90, legF: [792, AY], legB: [768, AY], footF: 0, footB: 0 });
key(.5, { spine: -89, neck: 0, head: 0, armF: relax, armB: relaxB, x: 762, y: FL - 280 });
// 0.5–1.3 наклон, ладони на стол
key(.95, { armF: { sh: [70, 150] }, armB: { sh: [62, 154] }, spine: -76, head: 6 });
key(1.35, { x: 772, y: FL - 286, pelvis: -82, spine: -60, neck: 6, head: 10, armF: onTable(902), armB: onTable(890), handF: 0, handB: 0, dispF: 1, dispB: 1 });
key(1.6, { x: 770, y: FL - 286, spine: -60, pelvis: -82, neck: 6, head: 10 });
// 1.6–2.7 садится, опираясь руками о стол (кисти на месте)
key(2.15, { x: 735, y: FL - 205, pelvis: -72, spine: -55, neck: 0, head: 0 });
key(2.7, { x: 714, y: SEAT - 15, pelvis: -96, spine: -78, neck: -4, head: 0 });
key(3.2, { x: 714, y: SEAT - 15, pelvis: -96, spine: -78, neck: -4, head: 0, armF: onTable(902), armB: onTable(890), handF: 0, handB: 0, poleF: -90, poleB: -90 });
// 3.2–4.0 убирает руки, откидывается на спинку, руки за голову
key(3.6, { armF: { sh: [50, 90] }, armB: { sh: [10, 30] }, handF: null, handB: null, dispF: 2, dispB: 0, poleF: -90, poleB: -60, spine: -86 });
key(4.1, { armF: onThigh, armB: overChair, poleF: -90, poleB: -100, spine: -104, pelvis: -106, neck: -6, head: 4, x: 732, y: SEAT - 12 });
// 3.9–4.9 ноги на стол
key(4.2, { legF: [792, AY], legB: [768, AY], footF: 0, footB: 0 });
key(4.6, { legF: [880, FL - 150], legB: [862, FL - 145], footF: -40, footB: -40 });
key(5.0, { legF: [948, TY - 5], legB: [932, TY - 7], footF: -62, footB: -58 });
// держит позу, качает ногой
key(5.6, { legF: [948, TY - 5], footF: -62 });
key(6.0, { legF: [952, TY - 9], footF: -52, head: 4 });
key(6.4, { legF: [948, TY - 5], footF: -62, head: 0, spine: -104, x: 732, y: SEAT - 12, pelvis: -106, neck: -6 });
key(6.6, { armF: onThigh, armB: overChair, poleF: -90, poleB: -100, dispF: 2, dispB: 0, legB: [932, TY - 7], footB: -58 });
// 6.6–7.4 ноги вниз, руки на стол
key(7.0, { legF: [880, FL - 160], legB: [862, FL - 150], footF: -30, footB: -30, spine: -88, pelvis: -98, neck: 0, armF: { sh: [60, 40] }, armB: { sh: [54, 44] }, poleF: -90, poleB: -90 });
key(7.4, { legF: [796, AY], legB: [774, AY], footF: 0, footB: 0, spine: -76, pelvis: -96, x: 716, y: SEAT - 15, armF: onTable(900), armB: onTable(888), handF: 0, handB: 0, dispF: 1, dispB: 1 });
// 7.4–8.4 встаёт
key(7.9, { x: 742, y: FL - 210, pelvis: -74, spine: -56, neck: 4, head: 6 });
key(8.4, { x: 768, y: FL - 282, pelvis: -86, spine: -70, neck: 2, head: 4, armF: onTable(902), armB: onTable(890) });
key(8.75, { x: 772, y: FL - 280, pelvis: -90, spine: -89, neck: 0, head: 0, armF: relax, armB: relaxB, handF: null, handB: null, dispF: 0, dispB: 0, legF: [796, AY], legB: [774, AY] });
// 8.9 разворот налево, 9.0–10.8 идёт к дивану
key(8.95, { face: 1, x: 772 }); key(9.05, { face: -1 });
const walk = (t0, x0, x1, steps) => {
  const dt = .44; let t = t0; let feet = { F: 796, B: 774 };
  key(t0, { x: x0, y: FL - 280, spine: -87 });
  steps.forEach((st, i) => {
    const s = st.f, from = feet[s], to = st.x; const mid = t + dt / 2, end = t + dt;
    key(t, { ['leg' + s]: [from, AY], ['foot' + s]: 0 }); key(mid, { ['leg' + s]: [(from + to) / 2, AY - 26], ['foot' + s]: 12 }); key(end, { ['leg' + s]: [to, AY], ['foot' + s]: 0 });
    const o = s === 'F' ? 'B' : 'F'; key(t, { ['leg' + o]: [feet[o], AY] }); key(end, { ['leg' + o]: [feet[o], AY] });
    // качание рук: рука противоположная шагающей ноге — вперёд (вперёд = к направлению движения)
    const swF = s === 'B' ? 1 : -1; key(mid, { armF: { sh: [swF * 46, 214] }, armB: { sh: [-swF * 40, 216] }, y: FL - 272 }); key(end, { y: FL - 280 });
    feet[s] = to; t = end;
  });
  key(t, { x: x1, armF: relax, armB: relaxB, spine: -89 }); return t;
};
const tEnd = walk(9.05, 772, 478, [{ f: 'F', x: 700 }, { f: 'B', x: 600 }, { f: 'F', x: 500 }, { f: 'B', x: 470 }]);
// разворот к зрителю правым боком, шажок вперёд
key(tEnd + .1, { face: -1 }); key(tEnd + .2, { face: 1 });
key(tEnd + .25, { legF: [500, AY], legB: [470, AY], x: 478 });
key(tEnd + .5, { legF: [530, AY - 18], footF: 10 }); key(tEnd + .75, { legF: [548, AY], footF: 0, legB: [470, AY] });
key(tEnd + .95, { legB: [500, AY - 16], footB: 10 }); key(tEnd + 1.2, { legB: [522, AY], footB: 0, x: 478, y: FL - 280, spine: -89, pelvis: -90 });
// садится на диван
const tS = tEnd + 1.2;
key(tS + .5, { x: 462, y: FL - 200, pelvis: -74, spine: -60, neck: 6, head: 6, armF: { on: 'thighF', p: [16, 96] }, armB: { on: 'thighB', p: [14, 90] }, dispF: 2, dispB: 2 });
key(tS + 1.0, { x: 448, y: SOFA - 18, pelvis: -98, spine: -84, neck: 0, head: 0, armF: { on: 'thighF', p: [16, 116] }, armB: { on: 'thighB', p: [14, 108] } });
key(tS + 1.5, { x: 448, y: SOFA - 18, pelvis: -98, spine: -84, legF: [548, AY], legB: [522, AY], footF: 0, footB: 0 });
// ложится: опора дальней рукой, корпус назад, ноги на подлокотник
const tL = tS + 1.5;
key(tL + .5, { spine: -120, pelvis: -112, neck: 10, x: 440, y: SOFA - 20, armB: [372, SOFA - 4], dispB: 1, handB: 180, poleB: -60, armF: { on: 'thighF', p: [16, 104] } });
key(tL + .9, { legF: [596, FL - 205], legB: [580, FL - 196], footF: -10, footB: -10 });
key(tL + 1.2, { spine: -168, pelvis: -160, neck: 22, head: 6, x: 396, y: SOFA - 30, armB: { on: 'thighB', p: [-10, 70] }, handB: null, dispB: 0, poleB: 90,
  armF: { on: 'hip', p: [28, 10] }, dispF: 1, poleF: -128, handF: 6 });
key(tL + 1.4, { legF: [606, ARM - 14], legB: [590, ARM - 10], footF: -70, footB: -64 });
key(tL + 1.9, { armF: { on: 'hip', p: [28, 14] }, poleF: -128, dispF: 1, handF: 6, spine: -172, pelvis: -164, neck: 24, head: 4, x: 392, y: SOFA - 30 });
key(DUR, { armF: { on: 'hip', p: [28, 12] }, poleF: -128, handF: 6, spine: -172, pelvis: -164, neck: 24, head: 4, x: 392, y: SOFA - 30, legF: [606, ARM - 14], legB: [590, ARM - 10], footF: -70, footB: -64 });

for (const k in T) T[k].sort((a, b) => a.t - b.t);
const BLINKS = [1.1, 3.0, 5.4, 7.2, 9.6, 11.9, 14.4];

// ── интерполяция: монотонный кубический сплайн (без перелётов, проходит через промежуточные ключи) ──
const mono = (ts, vs, t) => {
  const n = ts.length; if (n === 1 || t <= ts[0]) return vs[0]; if (t >= ts[n - 1]) return vs[n - 1];
  let i = 0; while (ts[i + 1] < t) i++;
  const h = (k) => ts[k + 1] - ts[k], d = (k) => (vs[k + 1] - vs[k]) / h(k);
  const m = (k) => { if (k === 0 || k === n - 1) return 0; const a = d(k - 1), b = d(k); if (a * b <= 0) return 0;
    const w1 = 2 * h(k) + h(k - 1), w2 = h(k) + 2 * h(k - 1); return (w1 + w2) / (w1 / a + w2 / b); };
  const hh = h(i), s = (t - ts[i]) / hh, s2 = s * s, s3 = s2 * s; const m0 = m(i) * hh, m1 = m(i + 1) * hh;
  return (2 * s3 - 3 * s2 + 1) * vs[i] + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * vs[i + 1] + (s3 - s2) * m1;
};
// дубли по времени — оставить последний
const clean = (tr) => { const o = []; for (const k of tr) { if (o.length && Math.abs(o[o.length - 1].t - k.t) < 1e-6) o[o.length - 1] = k; else o.push(k); } return o; };
for (const k in T) T[k] = clean(T[k]);
const num = (name, t) => { const tr = T[name]; return mono(tr.map(k => k.t), tr.map(k => k.v), t); };
const step = (name, t) => { const tr = T[name]; let v = tr[0].v; for (const k of tr) if (k.t <= t) v = k.v; return v; };
// для углов кисти null = «следует за предплечьем»: берём ступенчато
const handAng = (name, t) => { const tr = T[name]; let i = 0; while (i + 1 < tr.length && tr[i + 1].t <= t) i++; const a = tr[i], b = tr[i + 1];
  if (b && a.v != null && b.v != null) { const s = (t - a.t) / (b.t - a.t), e = s * s * (3 - 2 * s); return a.v + (b.v - a.v) * e; } return a.v; };

// цель → система персонажа (таз 0,0, смотрит вправо). W — FK текущего кадра (для целей на костях)
const resolve = (spec, ctx, W, side) => {
  if (Array.isArray(spec)) return [(spec[0] - ctx.x) * ctx.face, spec[1] - ctx.y];
  if (spec.sh) { const s = W['upper' + side].p; return [s[0] + spec.sh[0], s[1] + spec.sh[1]]; }
  if (spec.on) return pointOn(W, spec.on, spec.p[0], spec.p[1]);
};
const ptTrack = (name, t, ctx, W, side) => { const tr = T[name]; const ts = tr.map(k => k.t);
  const pts = tr.map(k => resolve(k.v, ctx, W, side)); return [mono(ts, pts.map(p => p[0]), t), mono(ts, pts.map(p => p[1]), t)]; };

export function poseAt(t) {
  const br = Math.sin(t * 2.2) * 1.2; // дыхание
  const faceRaw = num('face', t); const face = faceRaw >= 0 ? 1 : -1;
  const ctx = { x: num('x', t), y: num('y', t), face };
  const P = { x: ctx.x, y: ctx.y, face: face * Math.max(.18, Math.abs(faceRaw)), pelvis: num('pelvis', t), spine: num('spine', t) + br, neck: num('neck', t), head: num('head', t) - br * .6,
    blink: BLINKS.some(b => t >= b && t < b + .12) };
  const legs = (W) => ({ legF: { t: ptTrack('legF', t, ctx, W, 'F'), foot: num('footF', t) }, legB: { t: ptTrack('legB', t, ctx, W, 'B'), foot: num('footB', t) } });
  // цели рук считаются после ног (могут быть на бедре) — передаём функцией
  const armSpec = (s) => ({ t: (W) => ptTrack('arm' + s, t, ctx, W, s), hand: handAng('hand' + s, t), pole: P.spine + num('pole' + s, t), disp: step('disp' + s, t) });
  Object.assign(P, legs(null), { armF: armSpec('F'), armB: armSpec('B') });
  P.legsFn = legs; return P;
}

// камера: центр и наезд
const CAM = [[0, 820], [9.0, 820], [10.9, 345], [DUR, 345]];
export const camAt = (t) => ({ cx: mono(CAM.map(c => c[0]), CAM.map(c => c[1]), t), cy: FL - 330, z: 1.55 });
