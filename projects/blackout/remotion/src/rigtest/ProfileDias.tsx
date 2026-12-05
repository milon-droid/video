// Диас в профиль (смотрит вправо) в стиле «Блэкаута»: Cel-заливка, обводка+контровой свет (RigDefs/rimLit), кисти — Hand из arm.tsx.
// Поза — из pose.json (projects/rigtest/mocap/build.py): углы костей в градусах (0 — вправо, 90 — вниз), таз в (0,0).
import React from 'react';
import { Cel, LOOKS, LT, limb } from '../s1/rig';
import { Hand, HandPose, taper } from '../s1/arm';
import { blink, mix } from '../anim';

export type Pose = Record<string, any>;
export const LEN = { th: 130, sh: 130, up: 118, fo: 110, pel: 60, ch: 125, nk: 12, toe: 48 };
const D = (a: number): [number, number] => [Math.cos(a / 57.2958), Math.sin(a / 57.2958)];
const add = (p: number[], a: number, l: number): [number, number] => { const d = D(a); return [p[0] + d[0] * l, p[1] + d[1] * l]; };
const off = (p: number[], a: number, l: number, b: number, m: number) => add(add(p, a, l), b, m);
export const fk = (P: Pose) => {
  const o: Record<string, [number, number]> = {}; o.hip = [0, 0]; o.W = add(o.hip, P.pel, LEN.pel); o.N = add(o.W, P.ch, LEN.ch);
  o.H = add(o.N, P.nk, LEN.nk); o.S = add(o.N, P.ch + 180, 16); o.J = add(o.hip, P.pel + 180, 4);
  for (const s of ['F', 'B']) { o['knee' + s] = add(o.J, P['th' + s], LEN.th); o['ank' + s] = add(o['knee' + s], P['sh' + s], LEN.sh);
    o['elb' + s] = add(o.S, P['up' + s], LEN.up); o['wri' + s] = add(o['elb' + s], P['fo' + s], LEN.fo); }
  return o;
};
// гладкий контур через точки (Catmull-Rom → кубические Безье)
const smooth = (pts: number[][], closed = true) => {
  const n = pts.length; const g = (i: number) => pts[(i + n) % n]; let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`; }
  return d + (closed ? 'Z' : '');
};

const L = LOOKS.dias; const INK = '#1a1020';
// голова в своей системе: (0,0) — верх шеи, «вверх» = −y, лицо вправо (+x)
const Head: React.FC<{ lt: LT; t: number; smile: number; k: () => string }> = ({ lt, t, smile, k }) => {
  const bl = blink(t, 3); const eyeH = 9 * bl;
  const face = 'M-6,-4 Q16,-2 32,-12 Q40,-18 41,-25 L45,-30 Q43,-35 46,-39 Q54,-43 50,-50 Q44,-56 42,-62 Q45,-80 30,-93 Q2,-113 -32,-98 Q-54,-84 -49,-54 Q-46,-30 -28,-18 Z';
  // волосы: объёмные волнистые пряди (контур — «гребешки»), чёлка набок завитками на лоб
  const out: number[][] = [[-36, -22], [-58, -42], [-66, -70], [-62, -100], [-46, -124], [-20, -138], [10, -138], [36, -126], [54, -106], [60, -84]];
  const fr: number[][] = [[52, -66], [42, -76], [40, -60], [28, -72], [20, -62], [10, -76], [2, -66], [-4, -50], [-14, -50], [-22, -60], [-28, -44]];
  let hair = `M${out[0]}`; for (let i = 1; i < out.length; i++) { const [x0, y0] = out[i - 1], [x1, y1] = out[i]; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; const nx = (y1 - y0), ny = -(x1 - x0); const l = Math.hypot(nx, ny) || 1;
    hair += ` Q${mx - nx / l * 10},${my - ny / l * 10} ${x1},${y1}`; }
  for (const [x, y] of fr) hair += ` Q${(x + 4)},${y - 8} ${x},${y}`; hair += ' Z';
  return (<g>
    <Cel id={k()} lt={lt} c={L.skin} d="M-17,16 L-15,-14 L15,-16 L17,14 Z" off={6} />
    <Cel id={k()} lt={lt} c={L.skin} d={face} off={8} />
    {/* ухо */}
    <Cel id={k()} lt={lt} c={L.skin} d="M-4,-58 Q-20,-64 -21,-48 Q-20,-34 -5,-37 Z" off={4} />
    <path d="M-9,-54 Q-15,-52 -14,-46 Q-13,-41 -8,-41" fill="none" stroke={lt.sh(L.skin)} strokeWidth={3} strokeLinecap="round" />
    {/* глаз: белок-клин, крупная радужка, толстое верхнее веко */}
    <g transform="translate(31,-58)">
      {bl > .25 && <><path d={`M-9,1 Q-2,${-eyeH - 2} 8,-1 Q2,${eyeH * .6} -9,1Z`} fill="#fbf8f4" />
        <clipPath id={'pe' + k()}><path d={`M-9,1 Q-2,${-eyeH - 2} 8,-1 Q2,${eyeH * .6} -9,1Z`} /></clipPath>
        <circle cx={3} cy={0} r={6.2} fill={L.iris} /><circle cx={4} cy={0} r={3.2} fill="#08050a" /><circle cx={1.5} cy={-2.4} r={1.8} fill="#fff" /></>}
      <path d={`M-11,${bl > .25 ? 2 : 0} Q-2,${bl > .25 ? -eyeH - 4 : 3} 10,-1`} fill="none" stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
      <path d="M8,-1 l5,-4" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    </g>
    {/* бровь */}
    <path d={`M19,${-71 - smile * 1.5} Q30,${-77 - smile * 2} 42,${-72 - smile} Q31,${-73 - smile * 2} 20,${-67 - smile}Z`} fill={L.hair} stroke={L.hair} strokeWidth={2.5} strokeLinejoin="round" />
    {/* нос тенью, рот */}
    <path d="M47,-41 Q51,-44 49,-49" fill="none" stroke={lt.sh(L.skin)} strokeWidth={3} strokeLinecap="round" />
    <path d={`M34,${-25 + smile} Q39,${-24 - smile * 3} 42,${-27 - smile * 2}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    {smile > .3 && <ellipse cx={26} cy={-34} rx={8} ry={4} fill="#ff7a7a" opacity={.25 * smile} />}
    {/* волосы: объём, волнистые пряди, чёлка набок на лоб */}
    <Cel id={k()} lt={lt} c={L.hair} d={hair} off={7} />
    <g fill="none" strokeLinecap="round">
      <path d="M-46,-104 Q-22,-130 14,-126" stroke={L.hair2} strokeWidth={4.5} opacity={.8} />
      <path d="M-56,-74 Q-50,-100 -26,-114" stroke={L.hair2} strokeWidth={3.5} opacity={.6} />
      <path d="M14,-118 Q38,-118 50,-98" stroke={L.hair2} strokeWidth={3.5} opacity={.7} />
      <path d="M-30,-60 Q-36,-42 -40,-34 M-12,-88 Q-2,-76 -6,-66 M14,-96 Q26,-84 24,-72" stroke={mix(L.hair, '#000', .4)} strokeWidth={3} />
    </g>
  </g>);
};

// кед: (0,0) — щиколотка, носок вдоль +x
const Shoe: React.FC<{ lt: LT; k: () => string }> = ({ lt, k }) => (<g>
  <Cel id={k()} lt={lt} c={L.shoe} d="M-18,-12 Q-22,6 -18,12 L52,12 Q58,8 54,0 Q46,-8 26,-10 Q12,-14 8,-18 L-10,-18 Q-18,-16 -18,-12 Z" off={5} />
  <path d="M-19,6 L56,6 Q58,10 52,12 L-18,12 Q-20,9 -19,6 Z" fill={lt.sh(L.sole)} />
  <path d="M4,-14 L10,-8 M11,-15 L17,-9 M18,-14 L24,-9" stroke={lt.sh(L.shoe)} strokeWidth={2.5} strokeLinecap="round" />
</g>);

const Arm: React.FC<{ o: Record<string, [number, number]>; P: Pose; s: 'F' | 'B'; lt: LT; k: () => string; dark: number }> = ({ o, P, s, lt, k, dark }) => {
  const S = o.S, E = o['elb' + s], Wr = o['wri' + s]; const sl = mix(L.top, '#05080c', dark), skin = mix(L.skin, '#2a1a14', dark);
  const cuff = [E[0] + (Wr[0] - E[0]) * .88, E[1] + (Wr[1] - E[1]) * .88];
  return (<g>
    <Cel id={k()} lt={lt} c={sl} d={taper(S[0], S[1], E[0], E[1], 19, 17, 15)} off={6} />
    <Cel id={k()} lt={lt} c={sl} d={taper(E[0], E[1], cuff[0], cuff[1], 15, 15, 13)} off={6} />
    <path d={taper(cuff[0] - (cuff[0] - E[0]) * .12, cuff[1] - (cuff[1] - E[1]) * .12, cuff[0], cuff[1], 13.5, 13.5, 13)} fill={lt.sh(sl)} />
    <g transform={`translate(${Wr[0]},${Wr[1]}) rotate(${(P['ha' + s] ?? P['fo' + s]) - 90})`}>
      <Hand pose={(P['hp' + s] || 'relaxed') as HandPose} view="side" flip={1} k={.62} lt={lt} skin={skin} />
    </g>
  </g>);
};
const Leg: React.FC<{ o: Record<string, [number, number]>; P: Pose; s: 'F' | 'B'; lt: LT; k: () => string; dark: number }> = ({ o, P, s, lt, k, dark }) => {
  const J = o.J, K = o['knee' + s], A = o['ank' + s]; const pc = mix(L.pants, '#000', dark);
  return (<g>
    <Cel id={k()} lt={lt} c={pc} d={limb(J[0], J[1], K[0], K[1], A[0], A[1], 29, 22, 17)} off={7} />
    <g transform={`translate(${A[0]},${A[1]}) rotate(${P['ft' + s]})`}>{dark ? <g opacity={1} style={{ filter: 'brightness(.78)' }}><Shoe lt={lt} k={k} /></g> : <Shoe lt={lt} k={k} />}</g>
  </g>);
};

// head — своя голова (напр. голова Person из сериала, центр головы в o.H при LEN.nk ≈ 95); тогда рисуется только шея
export const ProfileDias: React.FC<{ P: Pose; lt: LT; t: number; uid: string; head?: React.ReactNode }> = ({ P, lt, t, uid, head }) => {
  let n = 0; const k = () => `${uid}p${n++}`; const o = fk(P);
  const bp = P.pel - 90, bc = P.ch - 90; // «спина» таза и груди
  const torso = smooth([
    off(o.hip, P.pel + 180, 22, bp, 31), off(o.W, 0, 0, bc, 32), off(o.W, P.ch, 72, bc, 35), off(o.N, P.ch + 180, 14, bc, 30), off(o.N, 0, 0, bc, 18),
    off(o.N, P.ch + 180, 4, bc, -20), off(o.N, P.ch + 180, 18, bc, -30), off(o.W, P.ch, 70, bc, -34), off(o.W, P.ch, 20, bc, -30), off(o.hip, P.pel + 180, 22, bp, -29)]);
  const tee = smooth([off(o.N, P.ch + 180, 8, bc, -16), off(o.W, P.ch, 72, bc, -29), off(o.W, 0, 0, bc, -26), off(o.hip, P.pel + 180, 14, bp, -24),
    off(o.hip, P.pel + 180, 14, bp, -14), off(o.W, 0, 0, bc, -15), off(o.W, P.ch, 72, bc, -17), off(o.N, P.ch + 180, 8, bc, -8)]);
  const hemA = off(o.hip, P.pel + 180, 22, bp, 31), hemB = off(o.hip, P.pel + 180, 22, bp, -29), hemC = off(o.hip, P.pel + 180, 8, bp, -29), hemD = off(o.hip, P.pel + 180, 8, bp, 31);
  const seat = smooth([off(o.hip, P.pel + 180, 6, bp, 34), off(o.hip, P.pel + 180, 36, bp, 26), off(o.hip, P.pel + 180, 40, bp, -6), off(o.hip, P.pel + 180, 20, bp, -26), off(o.hip, P.pel, 10, bp, 0)]);
  return (<g>
    <Arm o={o} P={P} s="B" lt={lt} k={k} dark={.28} />
    <Leg o={o} P={P} s="B" lt={lt} k={k} dark={.3} />
    <Leg o={o} P={P} s="F" lt={lt} k={k} dark={0} />
    <Cel id={k()} lt={lt} c={L.pants} d={seat} off={6} />
    <Cel id={k()} lt={lt} c={L.top} d={torso} off={10} />
    <path d={tee} fill={lt.lit(L.over || '#F5F2EC')} />
    {/* трикотажный низ бомбера: кремовый с красной полосой */}
    <path d={`M${hemA}L${hemB}L${hemC}L${hemD}Z`} fill={lt.lit(L.top2)} /><path d={`M${off(o.hip, P.pel + 180, 15, bp, 31)}L${off(o.hip, P.pel + 180, 15, bp, -29)}`} stroke="#9a2a2a" strokeWidth={3} />
    {/* шов-строчка, воротник, цепочка */}
    <path d={`M${off(o.W, P.ch, 90, bc, -30)}Q${off(o.W, P.ch, 30, bc, -32)} ${off(o.hip, P.pel + 180, 6, bp, -28)}`} fill="none" stroke="#b8b4ae" strokeWidth={2.5} strokeDasharray="6 4" />
    <path d={`M${off(o.N, P.ch + 180, 6, bc, 22)}Q${off(o.N, P.ch, 6, bc, 0)} ${off(o.N, P.ch + 180, 10, bc, -20)}`} fill="none" stroke={lt.lit(L.top2)} strokeWidth={9} strokeLinecap="round" />
    <path d={`M${off(o.N, P.ch + 180, 6, bc, 22)}Q${off(o.N, P.ch, 6, bc, 0)} ${off(o.N, P.ch + 180, 10, bc, -20)}`} fill="none" stroke="#9a2a2a" strokeWidth={2.5} />
    <path d={`M${off(o.N, P.ch, 4, bc, -12)}Q${off(o.N, P.ch + 180, 12, bc, -22)} ${off(o.N, P.ch + 180, 26, bc, -24)}`} fill="none" stroke="#d6d6dc" strokeWidth={2.2} strokeDasharray="3 2" />
    {head ? <><Cel id={k()} lt={lt} c={L.skin} off={6} d={taper(o.N[0], o.N[1], o.H[0], o.H[1], 19, 17, 17)} /><g transform={`translate(${o.H[0]},${o.H[1]}) rotate(${P.nk + 90})`}>{head}</g></>
      : <g transform={`translate(${o.H[0]},${o.H[1]}) rotate(${P.nk + 90}) scale(1.12)`}><Head lt={lt} t={t} smile={P.smile || 0} k={k} /></g>}
    <Arm o={o} P={P} s="F" lt={lt} k={k} dark={0} />
  </g>);
};
