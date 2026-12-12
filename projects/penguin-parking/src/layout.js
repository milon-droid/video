// Cast, night rows, the spiral huddle, roll-in paths (shot 5) and huddle waves (shot 7). Pure math, no three.js,
// so scripts/test-layout.mjs can check overlaps in Node. Every car gets pose(t) -> {x, z, h, rev}; t = seconds of the film.
import { TYPES, BEV, footprint } from './dims.js';
import { clamp, lerp, ease, angLerp } from './util.js';

export const ROWS = { zA: -13, zB: 13, space: 2.7, n: 10, x0: -12.15, len: 5.4 };
// id, type, colour, row (A back / B front), space index. Hero hatchback = 0 (end of row B), leader SUV = 1.
export const CAST = [
  { id: 0, type: 'hatch', color: '#c9473c', row: 'B', i: 9, name: 'hatchback' },
  { id: 1, type: 'suv', color: '#2f3b4c', row: 'A', i: 9, name: 'SUV' },
  { id: 2, type: 'sedan', color: '#e8e5de', row: 'A', i: 4 },
  { id: 3, type: 'sedan', color: '#99a2ad', row: 'A', i: 1 },
  { id: 4, type: 'van', color: '#d6c69f', row: 'A', i: 3 },
  { id: 5, type: 'hatch', color: '#5d8db8', row: 'A', i: 5 },
  { id: 6, type: 'sedan', color: '#3f6150', row: 'A', i: 6 },
  { id: 7, type: 'suv', color: '#7b6553', row: 'A', i: 8 },
  { id: 8, type: 'sedan', color: '#23262b', row: 'A', i: 0 },
  { id: 9, type: 'van', color: '#efefe9', row: 'B', i: 0 },
  { id: 10, type: 'hatch', color: '#e0ad3a', row: 'B', i: 2 },
  { id: 11, type: 'suv', color: '#b8c0c8', row: 'B', i: 3 },
  { id: 12, type: 'sedan', color: '#4a6da3', row: 'B', i: 4 },
  { id: 13, type: 'hatch', color: '#7cae98', row: 'B', i: 6 },
  { id: 14, type: 'sedan', color: '#c4a78b', row: 'B', i: 5 },
  { id: 15, type: 'suv', color: '#2f6f72', row: 'B', i: 8 },
];
export const HATCH = 0, SUV = 1;
// both rows park nose-in towards the aisle: row A faces +z, row B faces -z
for (const c of CAST) { c.x0 = ROWS.x0 + c.i * ROWS.space; c.z0 = c.row === 'A' ? ROWS.zA : ROWS.zB; c.h0 = c.row === 'A' ? 0 : Math.PI; c.len = TYPES[c.type].L + 2 * BEV; }

// ---------- spiral (Archimedean r = c*phi), cars nose-inward along the lane ----------
export const SP = { lane: 2.85, gap: .78, r0: 2.35, rot: 2.25, cx: 4, cz: 0, hand: 1 };
if (globalThis.SP_OVERRIDE) Object.assign(SP, globalThis.SP_OVERRIDE);
SP.c = SP.lane / (2 * Math.PI); SP.phi0 = SP.r0 / SP.c;
const LUT = (() => { const a = []; let s = 0, prev = null;
  for (let phi = SP.phi0 - 3; phi < 60; phi += .002) {
    const r = SP.c * phi, x = r * Math.cos(phi + SP.rot), z = SP.hand * r * Math.sin(phi + SP.rot);
    if (prev) s += Math.hypot(x - prev[0], z - prev[1]); a.push([phi >= SP.phi0 ? s : s, x, z, phi]); prev = [x, z]; }
  const s0 = a.find((p) => p[3] >= SP.phi0)[0]; for (const p of a) p[0] -= s0; return a; })();
// position on the spiral at arc length s (s = 0 at r0), heading pointing inward (towards decreasing phi)
export function spiralAt(s) {
  let lo = 0, hi = LUT.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (LUT[m][0] < s) lo = m; else hi = m; }
  const A = LUT[lo], B = LUT[hi], k = clamp((s - A[0]) / (B[0] - A[0] || 1));
  const x = lerp(A[1], B[1], k), z = lerp(A[2], B[2], k);
  const h = Math.atan2(A[1] - B[1], A[2] - B[2]);
  return { x: x + SP.cx, z: z + SP.cz, h };
}
// slot centres (arc length) for an ordered list of car ids, slot 0 = centre
export function slotsFor(order) {
  const s = {}; let cur = 0;
  order.forEach((id, k) => { const L = CAST[id].len; cur += k === 0 ? L / 2 : CAST[order[k - 1]].len / 2 + SP.gap + L / 2; s[id] = cur; });
  return s;
}
// huddle order after roll-in: hatchback goes in first (the leader lets the freezing one in), leader SUV takes the cold edge
const dC = (c) => Math.hypot(c.x0 - SP.cx, c.z0 - SP.cz);
export const ORDER0 = [HATCH,
  ...CAST.filter((c) => c.row === 'A' && c.id !== SUV).sort((a, b) => dC(a) - dC(b)).map((c) => c.id),
  ...CAST.filter((c) => c.row === 'B' && c.id !== HATCH).sort((a, b) => dC(a) - dC(b)).map((c) => c.id), SUV];
export const ORDER1 = [...ORDER0.slice(1), HATCH];           // after wave 1: hatchback at the edge
export const S0 = slotsFor(ORDER0), S1 = slotsFor(ORDER1);
export const FLIP = new Set();   // cars parked facing out of the lane (backed in)
export const spiralPoseFor = (id, s, F = 1) => { const p = spiralPose(s, F); if (FLIP.has(id)) p.h += Math.PI; return p; };
export const spiralPose = (s, F = 1) => { const p = spiralAt(s); return { x: SP.cx + (p.x - SP.cx) * F, z: SP.cz + (p.z - SP.cz) * F, h: p.h, rev: 0 }; };

// ---------- path helpers ----------
function hermite(P0, T0, P1, T1, n = 60) {
  const out = [];
  for (let i = 0; i <= n; i++) { const t = i / n, t2 = t * t, t3 = t2 * t;
    const a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, d = t3 - t2;
    out.push([a * P0[0] + b * T0[0] + c * P1[0] + d * T1[0], a * P0[1] + b * T0[1] + c * P1[1] + d * T1[1]]); }
  return out;
}
const dirOf = (h) => [Math.sin(h), Math.cos(h)];
// polyline [[x,z]] -> samples with arc length and heading (rev: car moves backwards)
function track(pts, rev, fixedH = null) {
  const out = []; let s = 0;
  for (let i = 0; i < pts.length; i++) {
    if (i) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let h = Math.atan2(b[0] - a[0], b[1] - a[1]); if (rev) h += Math.PI;
    out.push({ x: pts[i][0], z: pts[i][1], h: fixedH ? fixedH[i] : h, s });
  }
  return out;
}
function along(tr, k) {
  const S = tr[tr.length - 1].s * k; let i = 1; while (i < tr.length - 1 && tr[i].s < S) i++;
  const A = tr[i - 1], B = tr[i], u = clamp((S - A.s) / (B.s - A.s || 1));
  return { x: lerp(A.x, B.x, u), z: lerp(A.z, B.z, u), h: angLerp(A.h, B.h, u) };
}
const trackLen = (tr) => tr[tr.length - 1].s;
// spiral-following polyline from arc length s1 to s2 at scale F
const lanePts = (s1, s2, F = 1, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const p = spiralPose(lerp(s1, s2, i / n), F); return [p.x, p.z]; });
const laneH = (s1, s2, F = 1, n = 40) => Array.from({ length: n + 1 }, (_, i) => spiralPose(lerp(s1, s2, i / n), F).h);

// ---------- per-car timeline of pieces ----------
class Timeline {
  constructor(p0) { this.pieces = []; this.p0 = p0; }
  add(t0, t1, fn, easing = ease) { this.pieces.push({ t0, t1, fn, easing }); return this; }
  pose(t) {
    let cur = null; for (const p of this.pieces) if (p.t0 <= t) cur = p;
    if (!cur) return { ...this.p0 };
    return cur.fn(cur.easing(clamp((t - cur.t0) / (cur.t1 - cur.t0))));
  }
  moving(t) { return this.pieces.some((p) => t > p.t0 && t < p.t1); }
}

// ---------- overlap (oriented rectangles, separating axis) ----------
export function rect(id, p) { const f = footprint(CAST[id].type); return { x: p.x, z: p.z, h: p.h, hl: f.hl, hw: f.hw }; }
export function overlap(a, b, margin = 0) {
  const ax = [[Math.sin(a.h), Math.cos(a.h)], [Math.cos(a.h), -Math.sin(a.h)]], bx = [[Math.sin(b.h), Math.cos(b.h)], [Math.cos(b.h), -Math.sin(b.h)]];
  const d = [b.x - a.x, b.z - a.z]; let minPen = Infinity;
  for (const n of [...ax, ...bx]) {
    const proj = (r, axes) => r.hl * Math.abs(axes[0][0] * n[0] + axes[0][1] * n[1]) + r.hw * Math.abs(axes[1][0] * n[0] + axes[1][1] * n[1]);
    const pen = proj(a, ax) + proj(b, bx) + margin - Math.abs(d[0] * n[0] + d[1] * n[1]);
    if (pen <= 0) return 0; minPen = Math.min(minPen, pen);
  }
  return minPen;
}

// ---------- shot timing (from config) ----------
export function buildMotion(cfg) {
  const fps = cfg.fps, shot = (id) => cfg.shots.find((s) => s.id === id);
  const T5 = (shot(5).from - 1) / fps, T5e = shot(5).to / fps, T7 = (shot(7).from - 1) / fps, T7e = shot(7).to / fps;
  const TL = CAST.map((c) => new Timeline({ x: c.x0, z: c.z0, h: c.h0, rev: 0 }));
  const info = { T5, T5e, T7, T7e, rollStart: {}, rollEnd: {} };

  // ===== roll-in: inner slots first; each car: (row B: reverse out) -> drive to a point behind its slot -> follow the lane in
  const VMAX = 9.5, collide = (id, tl) => {
    for (let t = T5; t < T5 + 16; t += .5 / fps) {
      const a = rect(id, tl.pose(t));
      for (const o of CAST) if (o.id !== id && o.done && overlap(a, rect(o.id, TL[o.id].pose(t)), .1)) { collide.why = [o.id, "moving", +(t - T5).toFixed(2), JSON.stringify(tl.pose(t)), JSON.stringify(TL[o.id].pose(t))]; return true; }
      for (const o of CAST) if (o.id !== id && !o.done && overlap(a, rect(o.id, { x: o.x0, z: o.z0, h: o.h0 }), .12)) { collide.why = [o.id, 'parked', t - T5]; return true; }
    }
    return false;
  };
  let tStart = T5 + .15;
  // greedy: next slot goes to the first car (in preference order) that can reach it without touching anyone
  const pref = [...ORDER0], order = [], sMap = {};
  let prevEnd = 0;
  const tryCar = (id, k) => {
    const c = CAST[id], s = k === 0 ? c.len / 2 : prevEnd + SP.gap + c.len / 2, back = 2.4;
    const W = spiralPose(s + back), slot = spiralPose(s);
    const build = (t0) => {
      const tl = new Timeline({ x: c.x0, z: c.z0, h: c.h0, rev: 0 });
      const fwd = c.row === 'A' ? 1 : -1;
      let x = c.x0, z = c.z0 + fwd * 5.6, h = c.h0, t = t0;
      // circle around the cars already in the huddle (one lane further out), in the lane's direction, then tuck in.
      // The last car may go the other way round when that is shorter: it arrives facing out and backs into the lane end.
      const C = [SP.cx, SP.cz], rW = Math.hypot(W.x - C[0], W.z - C[1]), R = rW + SP.lane * .95;
      const vx = Math.sin(W.h), vz = Math.cos(W.h), sg0 = Math.sign((W.x - C[0]) * vz - (W.z - C[1]) * vx) || 1;
      const aS = Math.atan2(z - C[1], x - C[0]), aW = Math.atan2(W.z - C[1], W.x - C[0]);
      const span = (sg) => { let D = sg * ((aW - sg * .75) - (aS + sg * .3)); return ((D % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); };
      const sp = (g) => { const d = span(g); return 2 * Math.PI - d < 1.4 ? 0 : d; };
      const backIn = id === SUV && sp(-sg0) < sp(sg0);
      const sg = backIn ? -sg0 : sg0, aE = aS + sg * .3;
      let D = span(sg); if (2 * Math.PI - D < 1.4) D = 0;   // already right behind the lane end: no circling
      const cp = (a) => [C[0] + Math.cos(a) * R, C[1] + Math.sin(a) * R], ct = (a, m) => [-Math.sin(a) * sg * m, Math.cos(a) * sg * m];
      const E = cp(aE), A = cp(aE + sg * D), dist = Math.hypot(E[0] - x, E[1] - z), m = Math.max(2.5, dist * .45);
      const pE = hermite([x, z], [Math.sin(h) * m, Math.cos(h) * m], E, ct(aE, m), 40);
      const nArc = Math.max(2, Math.ceil(D * R / .5)), arc = Array.from({ length: nArc + 1 }, (_, i) => cp(aE + sg * D * i / nArc));
      const hW = backIn ? W.h + Math.PI : W.h;
      const pW = hermite(A, ct(aE + sg * D, 4), [W.x, W.z], [Math.sin(hW) * 4, Math.cos(hW) * 4], 30);
      const p1 = [...pE, ...arc.slice(1), ...pW.slice(1)];
      const h1 = track(p1, false).map((q) => q.h);
      const pre = Array.from({ length: 14 }, (_, i) => [c.x0, c.z0 + fwd * 5.6 * i / 14]);
      if (!backIn) {
        const p2 = lanePts(s + back, s, 1, 30), h2 = laneH(s + back, s, 1, 30);
        const tr = track([...pre, ...p1, ...p2.slice(1)], false, [...pre.map(() => c.h0), ...h1, ...h2.slice(1)]);
        const d = .8 + trackLen(tr) / VMAX;
        tl.add(t, t + d, (k) => ({ ...along(tr, k), rev: 0 })); t += d;
      } else {
        FLIP.add(id);
        const tr = track([...pre, ...p1], false, [...pre.map(() => c.h0), ...h1]);
        const d = .7 + trackLen(tr) / VMAX;
        tl.add(t, t + d, (k) => ({ ...along(tr, k), rev: 0 })); t += d + .25;
        const tr2 = track(lanePts(s + back, s, 1, 20), true, laneH(s + back, s, 1, 20).map((q) => q + Math.PI));
        tl.add(t, t + 1.1, (k) => ({ ...along(tr2, k), rev: 1 })); t += 1.1;
      }
      return { tl, end: t };
    };
    for (let t0 = tStart; t0 < tStart + 2.5; t0 += 1 / fps) { const r = build(t0); if (!collide(id, r.tl)) return { ...r, t0, s }; }
    return null;
  };
  while (order.length < pref.length) {
    const k = order.length, left = pref.filter((id) => !order.includes(id));
    let cands = k === 0 ? [HATCH] : left.length > 1 ? left.filter((id) => id !== SUV) : left;
    // prefer the car with the shortest trip: little circling (it starts just behind the slot in the lane's direction)
    const est = (id) => { const c = CAST[id], sk = prevEnd + SP.gap + c.len / 2, W = spiralPose(sk + 2.4), C = [SP.cx, SP.cz];
      const vx = Math.sin(W.h), vz = Math.cos(W.h), sg = Math.sign((W.x - C[0]) * vz - (W.z - C[1]) * vx) || 1;
      const aS = Math.atan2(c.z0 - C[1], c.x0 - C[0]) + sg * .3, aA = Math.atan2(W.z - C[1], W.x - C[0]) - sg * .75;
      let D = sg * (aA - aS); D = ((D % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      return D * (Math.hypot(W.x - C[0], W.z - C[1]) + SP.lane) + Math.hypot(c.x0 - C[0], c.z0 - C[1]); };
    // cars whose way out crosses the final huddle must leave before the outer lanes close
    const blocks = (id) => { const c = CAST[id]; return Math.hypot(c.x0 - SP.cx, c.z0 + (c.row === 'A' ? 5.6 : -5.6) - SP.cz) < 10.6 ? 0 : 1; };
    if (k > 0) cands = [...cands].sort((a, b) => blocks(a) - blocks(b) || est(a) - est(b));
    // the inner turns are tight: only short cars there (long ones would poke into the next lane)
    if (k > 0 && k < 5) { const small = cands.filter((id) => ['hatch', 'sedan'].includes(CAST[id].type)); if (small.length) cands = small; }
    let got = null, gid = null;
    for (const id of cands) { got = tryCar(id, k); if (got) { gid = id; break; } if (globalThis.DBG) console.log("slot", k, "car", id, "t", (tStart - T5).toFixed(2), "why", collide.why); }
    if (!got) { gid = cands[0]; tStart += 1; continue; }
    TL[gid] = got.tl; CAST[gid].done = true; info.rollStart[gid] = got.t0; info.rollEnd[gid] = got.end;
    order.push(gid); sMap[gid] = got.s; prevEnd = got.s + CAST[gid].len / 2; tStart = got.t0 + .12;
    if (tStart > T5 + 22) throw new Error('roll-in scheduling failed');
  }
  ORDER0.splice(0, ORDER0.length, ...order); ORDER1.splice(0, ORDER1.length, ...order.slice(1), HATCH);
  Object.assign(S0, slotsFor(ORDER0)); Object.assign(S1, slotsFor(ORDER1));

  const loosen = (tl, t0, t1, sMap, id) => tl.add(t0, t1, (k) => spiralPoseFor(id, sMap[id], lerp(1, FL, k)));
  const tighten = (tl, t0, t1, sMap, id) => tl.add(t0, t1, (k) => spiralPoseFor(id, sMap[id], lerp(FL, 1, k)));
  const WTL = CAST.map((c) => new Timeline(spiralPoseFor(c.id, S0[c.id])));
  // ===== waves (shot 7). One radial corridor through the loosened huddle (without the hatchback) is used both ways:
  // wave 1: loosen, the hatchback is squeezed out backwards along the corridor to the cold edge, the rest ripple inward
  //         along the lane (traffic-jam wave), tighten without it; it sits alone and frosts.
  // wave 2: the rest ripple outward along the lane, loosen, the hatchback drives in along the corridor to the centre, tighten.
  const dur = T7e - T7, w1 = T7, w2 = T7 + dur / 2;
  const others = ORDER0.filter((id) => id !== HATCH);
  // smallest loosening that opens a straight corridor from the centre to the outside
  let FL = 1.45, cr = null, rEdge = 0;
  for (; FL <= 2.01 && !cr; FL += .05) {
    const maxR = Math.max(...others.map((id) => { const p = spiralPose(S0[id], FL); return Math.hypot(p.x - SP.cx, p.z - SP.cz); }));
    rEdge = maxR + 2.6;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 360) {
      let clear = Infinity;
      for (let r = 0.8; r <= rEdge; r += .2) {
        const p = { x: SP.cx + Math.sin(a) * r, z: SP.cz + Math.cos(a) * r, h: a };
        for (const id of others) { const q = spiralPose(S0[id], FL);
          if (overlap(rect(HATCH, p), rect(id, q), .3) > 0) { clear = -1; break; }
          clear = Math.min(clear, Math.hypot(p.x - q.x, p.z - q.z)); }
        if (clear < 0) break;
      }
      if (clear > 0 && (!cr || clear > cr.clear)) cr = { a, clear };
    }
    if (cr) break;
  }
  info.FL = FL; info.rEdge = rEdge;
  info.cross = cr;
  if (!cr) throw new Error('no corridor through the loosened huddle');
  const ain = cr.a + Math.PI, edge = [SP.cx + Math.sin(cr.a) * rEdge, SP.cz + Math.cos(cr.a) * rEdge];
  const Q = [SP.cx + Math.sin(cr.a) * .9, SP.cz + Math.cos(cr.a) * .9];
  const fin = spiralPose(S0[HATCH], FL);
  const pB = hermite(edge, [Math.sin(ain) * 8, Math.cos(ain) * 8], Q, [Math.sin(ain) * 5, Math.cos(ain) * 5], 50);
  const pC = hermite(Q, [Math.sin(ain) * 4, Math.cos(ain) * 4], [fin.x, fin.z], [Math.sin(fin.h) * 4, Math.cos(fin.h) * 4], 40);
  const inPts = [...pB, ...pC.slice(1)];
  const trIn = track(inPts, false), trOutRev = track([...inPts].reverse(), true);
  const edgePose = { x: edge[0], z: edge[1], h: ain, rev: 0 };
  info.edge = edgePose;
  // wave 1
  {
    const a0 = w1, a1 = w1 + .4;
    for (const id of ORDER0) loosen(WTL[id], a0, a1, S0, id);
    WTL[HATCH].add(a1, a1 + 1.0, (k) => ({ ...along(trOutRev, k), rev: 1 }));
    const sh0 = a1 + .85;
    others.forEach((id, k) => { const t0 = sh0 + k * .03; WTL[id].add(t0, t0 + .6, (u) => spiralPoseFor(id, lerp(S0[id], S1[id], u), FL)); });
    const tt = sh0 + others.length * .03 + .6;
    for (const id of others) tighten(WTL[id], tt, tt + .4, S1, id);
    info.hatchEdge = a1 + 1.0;
  }
  // wave 2
  {
    const sh0 = w2 + .05;
    [...others].reverse().forEach((id, k) => { const t0 = sh0 + k * .03; WTL[id].add(t0, t0 + .6, (u) => ({ ...spiralPoseFor(id, lerp(S1[id], S0[id], u), 1), rev: 1 })); });
    const l0 = sh0 + others.length * .03 + .6;
    for (const id of others) loosen(WTL[id], l0, l0 + .4, S0, id);
    const tEnd = T7e - .5;
    WTL[HATCH].add(l0 + .35, tEnd, (k) => ({ ...along(trIn, k), rev: 0 }));
    for (const id of ORDER0) tighten(WTL[id], tEnd, tEnd + .45, S0, id);
    info.hatchIn = l0 + .35; info.hatchCentre = tEnd + .45;
  }
  // shot 5 shows the last part of the roll-in, slightly sped up; it ends with the huddle packed
  const rollEnd = Math.max(...Object.values(info.rollEnd)), RATE = 1.6;
  const off = Math.max(0, rollEnd + .3 - T5 - (T5e - T5) * RATE);
  const rollClock = (t) => T5 + off + (t - T5) * RATE;
  Object.assign(info, { RATE, off, rollClock, rollEndMax: rollEnd });
  const pose = (id, t) => {
    if (t < T5) return { x: CAST[id].x0, z: CAST[id].z0, h: CAST[id].h0, rev: 0 };
    if (t < T5e) return TL[id].pose(rollClock(t));
    if (t < T7) return spiralPoseFor(id, S0[id]);
    return WTL[id].pose(t);
  };
  const moving = (id, t) => (t >= T5 && t < T5e ? TL[id].moving(rollClock(t)) : t >= T7 ? WTL[id].moving(t) : false);
  return { TL, WTL, info, pose, moving };
}
