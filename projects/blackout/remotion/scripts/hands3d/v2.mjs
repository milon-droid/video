// Вариант 2: суставы из 3D-решателя (joints.json от dump.mjs) → ортопроекция → плоская отрисовка flat.mjs
import fs from 'fs';
import { drawHand, capsule, hull, poly, PAL, sleeve } from './flat.mjs';
const D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map((v) => v * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nrm = (a) => mul(a, 1 / Math.hypot(...a));
const qrot = (q, v) => { const [x, y, z, w] = q, u = [x, y, z], t = mul(crs(u, v), 2); return add(add(v, mul(t, w)), crs(u, t)); };
const FING = ['index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'];
const SEG = ['phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'];
const RAD = { 'index-finger': [9.6, 8.8, 8.0, 7.0], 'middle-finger': [10, 9.2, 8.3, 7.2], 'ring-finger': [9.4, 8.6, 7.8, 6.8], 'pinky-finger': [8.4, 7.7, 7.0, 6.2] }; // мм
export let CAM = null;
export function render(g, view, { W = 420, H = 520, PX = 1900, merged = false } = {}) {
  const J = g.J, wr = J.wrist;
  // базис кисти: f — к пальцам, l — от мизинца к указательному, n — тыл
  const f = nrm(sub(J['middle-finger-phalanx-proximal'], wr));
  let l = sub(J['index-finger-phalanx-proximal'], J['pinky-finger-phalanx-proximal']); l = nrm(sub(l, mul(f, dot(l, f))));
  const n = crs(f, l);
  // камера: направление взгляда в базисе кисти (view.d = [по f, по l, по n]) + поворот картинки view.roll
  const vd = nrm(add(add(mul(f, view.d[0]), mul(l, view.d[1])), mul(n, view.d[2])));
  let up = sub(n, mul(vd, dot(n, vd))); if (Math.hypot(...up) < .1) up = sub(l, mul(vd, dot(l, vd))); up = nrm(up);
  const rt = crs(up, vd);
  const c = add(wr, mul(f, view.cx ?? .06));
  let r0 = 0; const mir = view.mirror ? -1 : 1;
  const P0 = (p) => { const q = sub(p, c); return [mir * dot(q, rt), -dot(q, up), -dot(q, vd)]; };
  { const fa0 = J.forearm ? nrm(sub(J.forearm, wr)) : mul(f, -1); const a = P0(add(wr, fa0)), b = P0(wr); r0 = ((view.fa ?? 165) - Math.atan2(a[1] - b[1], a[0] - b[0]) * 57.3 + (view.roll || 0)) / 57.3;
    if (view.propUp) { const pa = P0(add(g.pos, qrot(g.rot, [0, 1, 0]))), pb = P0(g.pos); r0 = (-90 - Math.atan2(pa[1] - pb[1], pa[0] - pb[0]) * 57.3 + (view.roll || 0)) / 57.3; } }
  // камера для варианта 1 (3D): тот же взгляд и поворот картинки
  CAM = { ox: view.ox || 0, oy: view.oy || 0, mir, vd, up: sub(mul(up, Math.cos(r0)), mul(rt, mir * Math.sin(r0))), right: add(mul(rt, mir * Math.cos(r0)), mul(up, Math.sin(r0))), c };
  const P = (p) => { const q = sub(p, c); let x = mir * dot(q, rt), y = -dot(q, up); const X = x * Math.cos(r0) - y * Math.sin(r0), Y = x * Math.sin(r0) + y * Math.cos(r0); return [W / 2 + X * PX + (view.ox || 0), H / 2 + Y * PX + (view.oy || 0), -dot(q, vd)]; };
  const pt = (n) => P(J[n]);
  const parts = [];
  // предплечье: от запястья назад вдоль руки
  const fa = J.forearm ? nrm(sub(J.forearm, wr)) : mul(f, -1);
  const E = P(add(wr, mul(fa, .1))), Wp = P(add(wr, mul(fa, .01))), Cuf = P(add(wr, mul(fa, .07)));
  // ладонь — оболочка основания и костяшек
  const palmPts = [pt('wrist'), pt('index-finger-metacarpal'), pt('pinky-finger-metacarpal'), ...FING.map((k) => pt(k + '-phalanx-proximal')), pt('thumb-phalanx-proximal')];
  const palmZ = palmPts.reduce((s, p) => s + p[2], 0) / palmPts.length;
  const pc = palmPts.reduce((s, p) => [s[0] + p[0] / palmPts.length, s[1] + p[1] / palmPts.length], [0, 0]);
  const RP = 22 * PX / 1000; parts.push({ kind: 'blob', pts: hull(palmPts.map((p) => { const dx = p[0] - pc[0], dy = p[1] - pc[1], d = Math.hypot(dx, dy) || 1, k = Math.max(0, d - RP * .7) / d; return [pc[0] + dx * k, pc[1] + dy * k]; })), round: RP, z: palmZ - .004 });
  parts.push({ kind: 'chain', pts: [E, Wp].map((p) => p.slice(0, 2)), r: [27, 23].map((v) => v * PX / 1000), z: palmZ - .006 });
  for (const k of FING) { const ps = SEG.map((s) => pt(k + '-' + s)); ps[0] = ps[0].map((v, i) => i < 2 ? v : v);
    parts.push({ kind: 'chain', pts: ps.map((p) => p.slice(0, 2)), r: RAD[k].map((v) => v * PX / 1000), z: ps.reduce((s, p) => s + p[2], 0) / ps.length,
      creases: [] }); }
  const th = ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'].map(pt);
  parts.push({ kind: 'chain', pts: th.map((p) => p.slice(0, 2)), r: [15, 11.5, 10.2, 8.6].map((v) => v * PX / 1000), z: th.slice(1).reduce((s, p) => s + p[2], 0) / 3 });
  // предмет
  const o = g, L = (v) => P(add(o.pos, qrot(o.rot, v)));
  let prop = { back: '', front: '' };
  const face = (ps, fill) => `<path d="${poly(ps)}" fill="${fill}" stroke="${PAL.ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
  if (o.obj.shape === 'box') {
    const { hx, hy, hz } = o.obj; const C = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) C.push(L([sx * hx, sy * hy, sz * hz]));
    const ctr = L([0, 0, 0]);
    const faces = [[0, 1, 3, 2, [-1, 0, 0]], [4, 5, 7, 6, [1, 0, 0]], [0, 1, 5, 4, [0, -1, 0]], [2, 3, 7, 6, [0, 1, 0]], [0, 2, 6, 4, [0, 0, -1]], [1, 3, 7, 5, [0, 0, 1]]];
    const isPhone = hz < .006;
    for (const [a, b, cc, d, nn] of faces) { const wn = qrot(o.rot, nn); if (dot(wn, vd) < 0) {
      const col = isPhone ? (nn[2] > 0 ? '#2f4f78' : nn[2] < 0 ? '#23252f' : '#3a3d4a') : (nn[2] > 0 ? '#2b2b33' : '#1d1d24');
      prop.back += face([C[a], C[b], C[cc], C[d]], col); } }
    if (isPhone && dot(qrot(o.rot, [0, 0, -1]), vd) < 0) { const k = L([-hx + .016, hy - .018, -hz]); prop.back += `<circle cx="${k[0]}" cy="${k[1]}" r="9" fill="#11121a" stroke="#555a6a" stroke-width="2.5"/>`; }
    if (!isPhone && dot(qrot(o.rot, [0, 0, 1]), vd) < 0) { const k = L([0, hy - .016, hz]); prop.back += `<circle cx="${k[0]}" cy="${k[1]}" r="7" fill="#d23"/>`; for (let i = 0; i < 3; i++) { const b = L([0, hy - .04 - i * .016, hz]); prop.back += `<rect x="${b[0] - 6}" y="${b[1] - 3}" width="12" height="6" rx="3" fill="#555"/>`; } }
    parts.push({ kind: 'svg', ...prop, z: ctr[2] });
  } else { // кружка: ручка — цилиндр решателя, корпус сбоку
    const MX = -.055, rr = .042, hh = .1, rim = [];
    for (let i = 0; i < 36; i++) { const t = i / 36 * 2 * Math.PI; for (const yy of [-hh / 2, hh / 2]) rim.push(L([MX + rr * Math.cos(t), yy, rr * Math.sin(t)])); }
    const body = hull(rim.map((p) => p.slice(0, 2)));
    const topUp = dot(qrot(o.rot, [0, 1, 0]), vd) < 0;
    const ell = []; for (let i = 0; i < 36; i++) { const t = i / 36 * 2 * Math.PI; ell.push(L([MX + rr * Math.cos(t), (topUp ? 1 : -1) * hh / 2, rr * Math.sin(t)])); }
    const hp = [L([MX + rr * .9, .035, 0]), L([0, .03, 0]), L([0, -.03, 0]), L([MX + rr * .9, -.035, 0])].map((p) => p.slice(0, 2));
    const hpath = `M${hp[0]}C${hp[1]} ${hp[2]} ${hp[3]}`;
    const handle = `<path d="${hpath}" fill="none" stroke="${PAL.ink}" stroke-width="20" stroke-linecap="round"/><path d="${hpath}" fill="none" stroke="#e8e2d6" stroke-width="13" stroke-linecap="round"/>`;
    const bodyS = face(body, '#e8e2d6') + face(ell.map((p) => p.slice(0, 2)), '#cfc7b8');
    const bz = L([MX, 0, 0])[2];
    parts.push({ kind: 'svg', back: handle, front: '', z: L([0, 0, 0])[2] - .002 });
    parts.push({ kind: 'svg', back: bodyS, front: '', z: bz });
  }
  const svg = sleeve(P(add(wr, mul(fa, .2))).slice(0, 2), Cuf.slice(0, 2), 31 * PX / 1000, 1) + drawHand(parts, { merged });
  return svg;
}
if (process.argv[3]) {
  const views = JSON.parse(process.argv[3]); const keys = Object.keys(D);
  let html = `<html><body style="margin:0;background:#efe7da"><svg xmlns="http://www.w3.org/2000/svg" width="${420 * views.length}" height="${520 * keys.length}">`;
  keys.forEach((k, row) => views.forEach((v, col) => { html += `<clipPath id="c${row}_${col}"><rect width="420" height="520"/></clipPath><g transform="translate(${col * 420},${row * 520})" clip-path="url(#c${row}_${col})"><rect width="420" height="520" fill="#efe7da" stroke="#ccc"/>${render(D[k], v[k] || v, { merged: !!v.merged })}<text x="10" y="20" font-size="14">${k} ${JSON.stringify(v[k] || v)}</text></g>`; }));
  const cams = {}; keys.forEach((k) => { render(D[k], views[0][k] || views[0]); cams[k] = CAM; }); fs.writeFileSync((process.argv[4] || 'v2.html') + '.cams.json', JSON.stringify(cams));
  fs.writeFileSync(process.argv[4] || 'v2.html', html + '</svg></body></html>');
}
