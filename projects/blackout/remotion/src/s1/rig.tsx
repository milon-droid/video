// «Блэкаут» с.1 v6.1 — герои 2.5D в ПОЛНЫЙ РОСТ (2026-12-03, отзыв: «слишком старо, покрасивее, у них ног нет»).
// Стиль: cel-shading — чёткая граница света и тени (тень = форма, сдвинутая от света), контровая кромка и контур фильтром,
// крупные выразительные глаза с бликами, современные причёски с бликом и одежда (футболка, бомбер, олимпийка, овершот, кроссовки).
// Начало координат — центр головы; голова ≈ 230 по высоте при s=1; пояс ≈ y 480; стопы ≈ y 1095 (сидя — ≈ 900).
import React, { useId } from 'react';
import { blink, clamp, lerp, mix, noise } from '../anim';

export type Who = 'dias' | 'beka' | 'alik' | 'anchor';
export type Expr = 'neutral' | 'smile' | 'grin' | 'worried' | 'shock' | 'focus' | 'sad' | 'hope' | 'annoyed';
export type Light = { dark?: number; tv?: number; rim?: string };
type LookT = { skin: string; hair: string; hair2: string; iris: string; sw: number; jaw: number; glasses?: boolean; fem?: boolean;
  top: string; top2: string; sleeve: 'short' | 'long'; pants: string; shoe: string; sole: string; over?: string };
export const LOOKS: Record<Who, LookT> = {
  dias: { skin: '#EDBE98', hair: '#1D1A24', hair2: '#4A4560', iris: '#5A3A22', sw: 116, jaw: .9, glasses: true, top: '#F4F1EA', top2: '#DAD4C8', sleeve: 'short', pants: '#22242C', shoe: '#F2F2F0', sole: '#C9C9C9' },
  beka: { skin: '#CF9568', hair: '#17120F', hair2: '#3A2E26', iris: '#3A2414', sw: 136, jaw: 1.02, top: '#1F3A8F', top2: '#FFFFFF', sleeve: 'long', pants: '#8A8F9A', shoe: '#16171B', sole: '#F2F2F2' },
  alik: { skin: '#F0C7A2', hair: '#4A2A16', hair2: '#8A5430', iris: '#2F6A4A', sw: 112, jaw: .88, top: '#B4532E', top2: '#5E2414', sleeve: 'long', pants: '#33507E', shoe: '#6A4026', sole: '#2A1A10', over: '#1C1C22' },
  anchor: { skin: '#F2CDAE', hair: '#241418', hair2: '#6A3A40', iris: '#4A2A1A', sw: 100, jaw: .8, fem: true, top: '#1E2A44', top2: '#EFE6DA', sleeve: 'long', pants: '#1E2A44', shoe: '#1A1416', sole: '#1A1416' },
};

// свет сцены → цвета (свет / тень) и направление на источник
const lightOf = (L: Light) => { const d = clamp(L.dark ?? 0), tv = clamp(L.tv ?? 0);
  const dir: [number, number] = [lerp(-.55, 0, d), lerp(-.85, .95, d)];
  const lit = (c: string) => { let a = mix(c, '#fff4de', .08); a = mix(a, mix(mix(c, '#0b1222', .45), '#9fd2ff', .32), d); if (tv) a = mix(a, mix(c, '#7a92ff', .4), tv * .55); return a; };
  const sh = (c: string) => { let a = mix(c, '#4b2246', .34); a = mix(a, mix(c, '#02040a', .86), d); if (tv) a = mix(a, mix(c, '#0a1030', .72), tv * .55); return a; };
  return { d, dir, lit, sh }; };
type LT = ReturnType<typeof lightOf>;

// cel-форма: тень целиком, поверх — свет, сдвинутый к источнику; граница чёткая
const Cel: React.FC<{ d: string; c: string; lt: LT; off?: number; id: string; children?: React.ReactNode }> = ({ d, c, lt, off = 14, id, children }) => (<g>
  <clipPath id={id}><path d={d} /></clipPath>
  <path d={d} fill={lt.sh(c)} />
  <g clipPath={`url(#${id})`}><path d={d} fill={lt.lit(c)} transform={`translate(${lt.dir[0] * off},${lt.dir[1] * off})`} />{children}</g>
</g>);
// конечность одной формой через сустав: A (ra) → B (rb) → C (rc)
const limb = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, ra: number, rb: number, rc: number) => {
  const n = (x1: number, y1: number, x2: number, y2: number) => { const a = Math.atan2(y2 - y1, x2 - x1); return [-Math.sin(a), Math.cos(a)]; };
  const [n1x, n1y] = n(ax, ay, bx, by), [n2x, n2y] = n(bx, by, cx, cy); let mx = n1x + n2x, my = n1y + n2y; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
  return `M${ax + n1x * ra},${ay + n1y * ra} Q${bx + mx * rb * 1.05},${by + my * rb * 1.05} ${cx + n2x * rc},${cy + n2y * rc} A${rc},${rc} 0 0 0 ${cx - n2x * rc},${cy - n2y * rc} Q${bx - mx * rb * 1.05},${by - my * rb * 1.05} ${ax - n1x * ra},${ay - n1y * ra} A${ra},${ra} 0 0 0 ${ax + n1x * ra},${ay + n1y * ra}Z`; };
// «капсула» от точки A (радиус ra) до B (rb)
const cap = (ax: number, ay: number, bx: number, by: number, ra: number, rb: number) => { const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a), ny = Math.cos(a);
  return `M${ax + nx * ra},${ay + ny * ra} L${bx + nx * rb},${by + ny * rb} A${rb},${rb} 0 0 0 ${bx - nx * rb},${by - ny * rb} L${ax - nx * ra},${ay - ny * ra} A${ra},${ra} 0 0 0 ${ax + nx * ra},${ay + ny * ra}Z`; };

export const RigDefs: React.FC<{ rim?: string; id?: string }> = ({ rim = '#ffe2b0', id = 'rimLit' }) => (<defs>
  <filter id={id} x="-15%" y="-10%" width="130%" height="120%" colorInterpolationFilters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius={2.2} result="dil" /><feFlood floodColor="#0c0a14" floodOpacity={.9} result="ink" /><feComposite in="ink" in2="dil" operator="in" result="outline" />
    <feOffset in="SourceAlpha" dx={-6} dy={5} result="o1" /><feComposite in="SourceAlpha" in2="o1" operator="out" result="rimA" /><feGaussianBlur in="rimA" stdDeviation={1.4} result="rimB" />
    <feFlood floodColor={rim} floodOpacity={.9} /><feComposite in2="rimB" operator="in" result="rimC" /><feComposite in="rimC" in2="SourceAlpha" operator="in" result="rim" />
    <feMerge><feMergeNode in="outline" /><feMergeNode in="SourceGraphic" /><feMergeNode in="rim" /></feMerge></filter></defs>);

// ── лицо: крупные глаза, брови-формы, нос тенью, рот по реплике ──
const BROW: Record<Expr, [number, number]> = { neutral: [0, 0], smile: [-3, 4], grin: [-4, 6], worried: [-8, -16], shock: [-16, -6], focus: [5, 12], sad: [-6, -18], hope: [-9, -10], annoyed: [6, 16] };
export const Face: React.FC<{ who: Who; t: number; expr?: Expr; talk?: boolean; hx?: number; look?: [number, number]; seed?: number; lt: LT; glare?: string; uid: string }> = ({ who, t, expr = 'neutral', talk, hx = 0, look = [0, 0], seed = 1, lt, glare, uid }) => {
  const P = LOOKS[who]; const ox = hx * 22; const bl = blink(t, seed); const [bY, bR] = BROW[expr]; const ink = '#1a1020'; const d = lt.d;
  const mo = talk ? clamp(.22 + .55 * Math.abs(noise('m' + who, t, 9)) + .2 * Math.sin(t * 17)) : expr === 'shock' ? .8 : expr === 'grin' ? .4 : 0;
  const smile = expr === 'smile' || expr === 'grin' ? 1 : expr === 'hope' ? .35 : expr === 'sad' || expr === 'worried' ? -.6 : expr === 'annoyed' ? -.35 : 0;
  const open = expr === 'shock' ? 1.22 : expr === 'focus' || expr === 'annoyed' ? .8 : expr === 'smile' || expr === 'grin' ? .82 : 1;
  const eye = (sx: number) => { const far = hx && sx === -Math.sign(hx); const k = far ? 1 - Math.abs(hx) * .3 : 1; const ex = sx * 40 + ox * (far ? .8 : 1.15), ey = 0; const h = 24 * open * bl;
    const ix = look[0] * 9, iy = look[1] * 6 + 2;
    return (<g key={sx} transform={`translate(${ex},${ey}) scale(${k * sx},1)`}>
      <clipPath id={`${uid}e${sx}`}><path d={`M-28,2 Q-6,${-h - 4} 28,-2 Q8,${h * .8} -28,2Z`} /></clipPath>
      <path d={`M-28,2 Q-6,${-h - 4} 28,-2 Q8,${h * .8} -28,2Z`} fill={mix('#fbf8f4', '#1d2a44', d * .7)} />
      {bl > .2 && <g clipPath={`url(#${uid}e${sx})`}>
        <circle cx={ix * sx} cy={iy} r={17} fill={P.iris} /><circle cx={ix * sx} cy={iy + 5} r={13} fill={mix(P.iris, '#fff', .25)} opacity={.6} />
        <circle cx={ix * sx} cy={iy} r={7.5} fill="#08050a" /><circle cx={ix * sx - 6} cy={iy - 6} r={5} fill={glare ? '#ffb0b0' : '#fff'} /><circle cx={ix * sx + 5} cy={iy + 6} r={2.2} fill="#fff" opacity={.8} />
        <path d={`M-30,-30 L30,-30 L30,${-h * .45} Q0,${-h * .9} -30,${-h * .2}Z`} fill="#000" opacity={.18} /></g>}
      <path d={`M-30,4 Q-8,${-h - 7} 30,-2`} fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" />
      <path d={`M24,-4 l12,-8`} stroke={ink} strokeWidth={P.fem ? 4 : 3} strokeLinecap="round" />
      {P.fem && <path d="M14,-12 l10,-10 M2,-16 l6,-12" stroke={ink} strokeWidth={3} strokeLinecap="round" />}
      <path d={`M-20,${h * .7 + 2} Q4,${h * .9 + 4} 24,${h * .5}`} fill="none" stroke={ink} strokeWidth={1.6} opacity={.35} />
      {/* бровь — форма */}
      <path d={`M-32,${-36 + bY - sx * 0} Q0,${-48 + bY - bR * .3} 34,${-38 + bY + bR * .45} Q2,${-40 + bY - bR * .3} -32,${-30 + bY}Z`} fill={P.fem ? '#3a2226' : P.hair} stroke={P.fem ? '#3a2226' : P.hair} strokeWidth={P.fem ? 3 : 6} strokeLinejoin="round" />
    </g>); };
  const mw = 24 + smile * 5;
  return (<g>
    {eye(-1)}{eye(1)}
    <path d={`M${ox * 1.15 + 4},10 Q${ox * 1.25 + 12},32 ${ox * 1.15 + 4},38 L${ox * 1.15 - 8},38`} fill="none" stroke={lt.sh(P.skin)} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    <ellipse cx={ox * 1.15 - 2} cy={28} rx={6} ry={4} fill="#fff" opacity={.25 * (1 - d)} />
    <g transform={`translate(${ox * 1.1},60)`}>
      {mo > .08 ? <><path d={`M${-mw * .85},${-smile * 4} Q0,${-7 - smile * 3} ${mw * .85},${-smile * 4} Q0,${10 + mo * 28} ${-mw * .85},${-smile * 4}Z`} fill="#4a1420" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        {mo > .25 && <path d={`M${-mw * .55},${-3 - smile * 3} Q0,-2 ${mw * .55},${-3 - smile * 3} L${mw * .45},3 Q0,5 ${-mw * .45},3Z`} fill="#fbf4ee" />}
        <ellipse cx={0} cy={4 + mo * 16} rx={mw * .4} ry={mo * 6} fill="#d9606c" opacity={.8} /></>
        : <path d={`M${-mw * .75},${-smile * 6} Q0,${smile * 10 + 2} ${mw * .75},${-smile * 6}`} fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />}
      {P.fem && mo <= .08 && <path d={`M${-mw * .6},${-smile * 5 + 1} Q0,${smile * 8 + 9} ${mw * .6},${-smile * 5 + 1}Z`} fill="#c4505e" opacity={.85} />}
    </g>
    <ellipse cx={-48 + ox} cy={30} rx={18} ry={9} fill="#ff7a7a" opacity={(expr === 'smile' || expr === 'grin' || P.fem ? .32 : .14) * (1 - d)} />
    <ellipse cx={48 + ox} cy={30} rx={18} ry={9} fill="#ff7a7a" opacity={(expr === 'smile' || expr === 'grin' || P.fem ? .32 : .14) * (1 - d)} />
    {P.glasses && <g transform={`translate(${ox * 1.12},0)`}>
      <circle cx={-40} cy={0} r={31} fill={glare || 'rgba(210,235,255,.07)'} stroke="#b8924a" strokeWidth={4.5} /><circle cx={40} cy={0} r={31} fill={glare || 'rgba(210,235,255,.07)'} stroke="#b8924a" strokeWidth={4.5} />
      <path d="M-9,-4 Q0,-10 9,-4 M-71,-6 L-90,-10 M71,-6 L90,-10" stroke="#b8924a" strokeWidth={4} fill="none" />
      <path d="M-58,-14 l12,-8 M22,-14 l12,-8" stroke="#fff" strokeWidth={4} opacity={.55} strokeLinecap="round" /></g>}
  </g>);
};

// ── волосы: задняя масса и передние пряди с бликом ──
const Hair: React.FC<{ who: Who; lt: LT; hx: number; back?: boolean; uid: string }> = ({ who, lt, hx, back, uid }) => {
  const P = LOOKS[who]; const o = hx * 16; const c = P.hair, hl = mix(P.hair2, '#fff', lt.d > .5 ? 0 : .1);
  if (who === 'dias') return back ? <path d="M-96,-10 Q-104,-120 0,-136 Q104,-122 98,-10 Q96,40 86,60 L-86,60 Q-98,40 -96,-10Z" fill={lt.sh(c)} />
    : <g><Cel id={uid + 'h'} lt={lt} c={c} off={10} d={`M-98,-6 Q-108,-118 -10,-140 Q96,-144 104,-40 Q106,-8 96,10 Q92,-34 76,-50 L66,-22 L52,-56 L30,-30 L18,-66 L${-6 + o},-30 L${-22 + o},-70 L${-44 + o},-36 L-60,-64 L-74,-30 L-82,-48 Q-92,-26 -98,-6Z`} />
      <path d={`M${-56 + o},-110 Q${0 + o},-136 ${62 + o},-104`} stroke={hl} strokeWidth={10} fill="none" strokeLinecap="round" opacity={.8} />
      <path d={`M${-30 + o},-100 Q${-14 + o},-80 ${-22 + o},-70 M${20 + o},-104 Q${30 + o},-86 ${18 + o},-66`} stroke={lt.sh(c)} strokeWidth={4} fill="none" /></g>;
  if (who === 'beka') return back ? null : <g>
    <Cel id={uid + 'h'} lt={lt} c={mix(P.hair, P.skin, .35)} off={8} d="M-96,10 Q-100,-104 0,-128 Q100,-104 96,10 Q92,-40 80,-60 Q0,-80 -80,-60 Q-92,-40 -96,10Z" />
    <Cel id={uid + 'h2'} lt={lt} c={c} off={8} d="M-84,-56 Q-80,-118 0,-132 Q82,-118 86,-56 Q40,-76 0,-74 Q-44,-76 -84,-56Z" />
    <path d="M-72,-50 L-50,-60 M60,-62 L82,-46" stroke={mix(P.skin, '#000', .1)} strokeWidth={3} opacity={.7} />
    <path d={`M${-40 + o},-118 Q${10 + o},-130 ${50 + o},-114`} stroke={hl} strokeWidth={8} fill="none" strokeLinecap="round" opacity={.7} /></g>;
  if (who === 'alik') { const cs = [[-92, -20, 28], [-96, -62, 30], [-74, -100, 32], [-38, -126, 32], [4, -134, 32], [44, -124, 32], [80, -98, 30], [98, -60, 28], [96, -18, 26], [-60, -70, 28], [-20, -86, 30], [22, -90, 30], [60, -72, 28]];
    return back ? <g fill={lt.sh(c)}>{cs.slice(0, 9).map(([x, y, r], i) => <circle key={i} cx={x * 1.06} cy={y + 6} r={r + 6} />)}</g>
      : <g>{cs.map(([x, y, r], i) => <g key={i}><circle cx={x + (y < -80 ? o * .6 : o * .3)} cy={y} r={r} fill={lt.sh(c)} /><circle cx={x + (y < -80 ? o * .6 : o * .3) + lt.dir[0] * 7} cy={y + lt.dir[1] * 7} r={r - 5} fill={lt.lit(c)} />
        <path d={`M${x - 10 + o * .4},${y - 8} q10,-8 18,2`} stroke={hl} strokeWidth={4} fill="none" strokeLinecap="round" opacity={.8} /></g>)}</g>; }
  return back ? <path d={`M-110,-30 Q-124,-140 0,-140 Q124,-140 110,-30 L124,250 Q70,290 0,280 Q-70,290 -124,250Z`} fill={lt.sh(c)} />
    : <g><Cel id={uid + 'h'} lt={lt} c={c} off={10} d={`M-104,60 Q-118,-120 0,-134 Q112,-128 106,40 Q100,-40 74,-72 Q${30 + o},-104 ${-24 + o},-80 Q-66,-58 -82,-10 Q-90,30 -86,70Z`} />
      <path d={`M${-70 + o},-100 Q${0 + o},-130 ${80 + o},-80`} stroke={hl} strokeWidth={9} fill="none" strokeLinecap="round" opacity={.8} /></g>;
};

// ── тело ──
export type ArmT = { hand: [number, number]; bend?: number; grip?: 'open' | 'fist' | 'phone' | 'hold' | 'point'; item?: React.ReactNode; behind?: boolean };
const ik = (sx: number, sy: number, hx: number, hy: number, L1: number, L2: number, bend: number): [number, number] => {
  const dx = hx - sx, dy = hy - sy; const dd = clamp(Math.hypot(dx, dy), 10, L1 + L2 - 1); const a = Math.atan2(dy, dx);
  const c = clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1); const b = Math.acos(c) * bend; return [sx + Math.cos(a + b) * L1, sy + Math.sin(a + b) * L1]; };

export const Person: React.FC<{ who: Who; x: number; y: number; s?: number; t: number; expr?: Expr; talk?: boolean; hx?: number; tilt?: number; look?: [number, number];
  L?: Light; arms?: [ArmT?, ArmT?]; seed?: number; glare?: string; lean?: number; outfit?: 'jacket' | 'base'; noBody?: boolean; rimId?: string; pose?: 'stand' | 'sit' | 'crouch' }> =
  ({ who, x, y, s = 1, t, expr, talk, hx = 0, tilt = 0, look, L = {}, arms = [], seed = 1, glare, lean = 0, outfit = 'base', noBody, rimId = 'rimLit', pose = 'stand' }) => {
  const uid = useId().replace(/:/g, ''); const lt = lightOf(L); const P = LOOKS[who]; const br = Math.sin(t * 2.1 + seed) * 3; const sw = P.sw;
  const jacket = outfit === 'jacket'; const top = jacket ? '#24324F' : P.top; const sleeveC = jacket ? '#24324F' : who === 'alik' ? P.top : P.top;
  const shortSl = P.sleeve === 'short' && !jacket;
  const sh = (sx: number): [number, number] => [sx * sw * .84, 178 + br * .3];
  let n = 0; const k = () => `${uid}c${n++}`;
  // ноги
  const sit = pose === 'sit', crouch = pose === 'crouch';
  const leg = (sx: number) => { const hipX = sx * sw * .42, hipY = 560; const kx = sx * sw * (sit ? .62 : crouch ? .8 : .5), ky = sit ? 640 : crouch ? 700 : 790; const ax = sx * sw * (sit ? .56 : crouch ? .58 : .5), ay = sit ? 880 : crouch ? 880 : 1000;
    return (<g key={'l' + sx}><Cel id={k()} lt={lt} c={P.pants} d={limb(hipX, hipY, kx, ky, ax, ay, 54, 42, 36)} />
      {who === 'beka' && <path d={`M${hipX + sx * 30},${hipY} L${kx + sx * 30},${ky} L${ax + sx * 26},${ay - 10}`} stroke="#fff" strokeWidth={5} fill="none" opacity={.8 * (1 - lt.d * .7)} />}
      <Cel id={k()} lt={lt} c={P.shoe} off={8} d={`M${ax - 40 + sx * 6},${ay + 6} Q${ax - 42 + sx * 6},${ay - 30} ${ax + sx * 6},${ay - 30} Q${ax + 40 + sx * 22},${ay - 24} ${ax + 50 + sx * 22},${ay + 6}Z`} />
      <path d={`M${ax - 42 + sx * 6},${ay + 6} L${ax + 52 + sx * 22},${ay + 6} L${ax + 50 + sx * 22},${ay + 18} L${ax - 40 + sx * 6},${ay + 18}Z`} fill={lt.lit(P.sole)} /></g>); };
  const arm = (A: ArmT | undefined, sx: number) => { if (!A) A = { hand: [sx * (sw * .95), 500] };
    const [sX, sY] = sh(sx); const [hX, hY] = A.hand; const [eX, eY] = ik(sX, sY, hX, hY, 170, 155, (A.bend ?? 1) * -sx);
    const w = who === 'beka' ? 32 : 28; const skinArm = shortSl;
    return (<g key={'a' + sx}>
      <Cel id={k()} lt={lt} c={skinArm ? P.skin : sleeveC} d={limb(sX, sY, eX, eY, hX, hY, w + 2, w - 1, w - (skinArm ? 8 : 4))} />
      {shortSl && <Cel id={k()} lt={lt} c={top} d={cap(sX, sY, lerp(sX, eX, .45), lerp(sY, eY, .45), w + 3, w + 2)} />}
      {who === 'beka' && <path d={`M${sX + sx * 22},${sY} L${eX + sx * 24},${eY} L${lerp(eX, hX, .85) + sx * 18},${lerp(eY, hY, .85)}`} fill="none" stroke="#fff" strokeWidth={6} opacity={.9 * (1 - lt.d * .7)} strokeLinejoin="round" />}
      {!skinArm && <path d={cap(lerp(eX, hX, .86), lerp(eY, hY, .86), lerp(eX, hX, .92), lerp(eY, hY, .92), w + 1, w + 1)} fill={lt.sh(sleeveC)} />}
      {who === 'beka' && sx === -1 && <g transform={`translate(${lerp(eX, hX, .78)},${lerp(eY, hY, .78)})`}><rect x={-27} y={-24} width={54} height={48} rx={14} fill="#0d0f14" /><rect x={-21} y={-18} width={42} height={36} rx={9} fill={talk ? '#3b6dff' : '#1b2a55'} /></g>}
      {who === 'alik' && sx === -1 && <g transform={`translate(${lerp(eX, hX, .78)},${lerp(eY, hY, .78)})`}><rect x={-30} y={-9} width={60} height={18} fill="#5a3a22" /><circle r={18} fill="#d8c08a" stroke="#6a5030" strokeWidth={4} /><circle r={13} fill="#f6efe0" /><path d={`M0,0 L0,-10 M0,0 L${Math.sin(t * 6) * 9},${Math.cos(t * 6) * 9}`} stroke="#222" strokeWidth={2} /></g>}
      <g transform={`translate(${hX},${hY}) rotate(${Math.atan2(hY - eY, hX - eX) * 57.3 - 90})`}>
        {A.item}
        <Cel id={k()} lt={lt} c={P.skin} off={8} d="M-22,4 Q-26,40 -10,52 Q8,60 22,46 Q30,20 22,0 Q0,-12 -22,4Z" />
        {A.grip !== 'open' ? <path d={`M${sx * -20},10 q${sx * -14},18 ${sx * -4},32`} stroke={lt.sh(P.skin)} strokeWidth={13} strokeLinecap="round" fill="none" />
          : <path d="M-14,50 l-4,24 M-2,54 l0,28 M10,52 l4,26" stroke={lt.lit(P.skin)} strokeWidth={11} strokeLinecap="round" />}
        {A.grip === 'point' && <path d="M2,52 l0,38" stroke={lt.lit(P.skin)} strokeWidth={13} strokeLinecap="round" />}
      </g></g>); };
  const [A0, A1] = arms; const front = (A?: ArmT) => A && !A.behind;
  const torso = `M${-sw},${200 + br} Q${-sw - 4},${160 + br} ${-sw * .6},${150 + br} L${sw * .6},${150 + br} Q${sw + 4},${160 + br} ${sw},${200 + br} Q${sw * .9},360 ${sw * .8},480 L${sw * .88},${sit ? 600 : 580} L${-sw * .88},${sit ? 600 : 580} L${-sw * .8},480 Q${-sw * .9},360 ${-sw},${200 + br}Z`;
  return (<g transform={`translate(${x},${y}) scale(${s}) rotate(${lean})`} filter={`url(#${rimId})`}>
    <Hair who={who} lt={lt} hx={hx} back uid={uid + 'b'} />
    {!noBody && <>
      {leg(-1)}{leg(1)}
      {!front(A0) && arm(A0, -1)}{!front(A1) && arm(A1, 1)}
      {/* шея */}
      <Cel id={k()} lt={lt} c={P.skin} off={10} d={`M-34,70 L-38,${160 + br} Q0,${176 + br} 38,${160 + br} L34,70Z`} />
      <path d={`M-36,96 Q0,128 36,96 L36,74 L-36,74Z`} fill="#2a0e14" opacity={.22} />
      {/* корпус и одежда */}
      <Cel id={k()} lt={lt} c={top} d={torso}>
        {who === 'dias' && !jacket && <><path d={`M-34,${150 + br} Q0,${196 + br} 34,${150 + br}`} fill="none" stroke={lt.sh(P.top2)} strokeWidth={10} /><path d={`M-80,560 L80,560`} stroke={lt.sh(P.top2)} strokeWidth={8} /></>}
        {jacket && <><path d={`M-42,${150 + br} Q0,${190 + br} 42,${150 + br}`} fill="none" stroke="#151c2e" strokeWidth={22} /><path d="M0,190 L0,580" stroke="#c9b06a" strokeWidth={5} /><path d={`M${-sw * .82},560 L${sw * .82},560`} stroke="#151c2e" strokeWidth={30} /><rect x={-sw * .6} y={330} width={40} height={6} fill="#c9b06a" /></>}
        {who === 'beka' && <><path d="M-4,170 L-4,580" stroke="#d8d8d8" strokeWidth={6} /><path d={`M-46,${150 + br} Q0,${186 + br} 46,${150 + br}`} fill="none" stroke="#132760" strokeWidth={24} /><path d={`M${-sw * .85},560 L${sw * .85},560`} stroke="#132760" strokeWidth={26} /><path d="M-110,260 l40,0" stroke="#fff" strokeWidth={8} opacity={.7} /></>}
        {who === 'alik' && <><g opacity={.35}>{[-80, -40, 40, 80].map(px => <path key={px} d={`M${px},150 L${px * .9},600`} stroke={P.top2} strokeWidth={10} />)}{[240, 320, 400, 480].map(py => <path key={py} d={`M${-sw},${py} L${sw},${py}`} stroke={P.top2} strokeWidth={8} />)}</g>
          <path d={`M-40,150 L-26,600 L26,600 L40,150 Q0,190 -40,150Z`} fill={lt.lit(P.over || '#111')} /><path d={`M-40,150 L-8,230 M40,150 L8,230`} stroke={lt.sh(P.top)} strokeWidth={12} /></>}
        {who === 'anchor' && <><path d={`M-34,${148 + br} L0,${250 + br} L34,${148 + br}Z`} fill={lt.lit(P.top2)} /><path d={`M-40,${150 + br} L-6,${310 + br} L-30,330 M40,${150 + br} L6,${310 + br} L30,330`} stroke="#121a2c" strokeWidth={10} fill="none" /><circle cx={0} cy={210} r={6} fill="#f2d27a" /></>}
      </Cel>
      <path d={`M${-sw * .86},565 L${sw * .86},565`} stroke={lt.sh(P.pants)} strokeWidth={14} />
    </>}
    {/* голова */}
    <g transform={`translate(${hx * 6},${br * .5}) rotate(${tilt})`}>
      <ellipse cx={-90 + hx * 12} cy={12} rx={16} ry={24} fill={lt.sh(P.skin)} opacity={hx > .6 ? 0 : 1} /><ellipse cx={90 + hx * 12} cy={12} rx={16} ry={24} fill={lt.lit(P.skin)} opacity={hx < -.6 ? 0 : 1} />
      {who === 'anchor' && <><circle cx={-90 + hx * 12} cy={38} r={7} fill="#f2d27a" /><circle cx={90 + hx * 12} cy={38} r={7} fill="#f2d27a" /></>}
      <Cel id={uid + 'face'} lt={lt} c={P.skin} off={12} d={`M-92,-30 Q-96,-118 0,-122 Q96,-118 92,-30 Q94,40 ${64 * P.jaw},${84 * P.jaw + 14} Q${30 + hx * 10},${112} ${hx * 12},114 Q${-30 + hx * 10},112 ${-64 * P.jaw},${84 * P.jaw + 14} Q-94,40 -92,-30Z`}>
        <ellipse cx={-30 + hx * 16} cy={-70} rx={40} ry={20} fill="#fff8ee" opacity={.14 * (1 - lt.d)} />
      </Cel>
      <Face who={who} t={t} expr={expr} talk={talk} hx={hx} look={look} seed={seed} lt={lt} glare={glare} uid={uid} />
      <Hair who={who} lt={lt} hx={hx} uid={uid + 'f'} />
    </g>
    {!noBody && <>{front(A0) && arm(A0, -1)}{front(A1) && arm(A1, 1)}</>}
  </g>);
};

// ── реквизит ──
export const Phone: React.FC<{ on?: number; glow?: string; children?: React.ReactNode; w?: number }> = ({ on = 1, glow = '#bfe2ff', children, w = 56 }) => (<g transform={`translate(0,34) rotate(180)`}>
  <rect x={-w / 2} y={-w * .9} width={w} height={w * 1.9} rx={10} fill="#101218" stroke="#3a3d46" strokeWidth={2} />
  <rect x={-w / 2 + 4} y={-w * .9 + 6} width={w - 8} height={w * 1.9 - 12} rx={7} fill={glow} opacity={.25 + .75 * on} />{children}</g>);
export const PhoneGlow: React.FC<{ x: number; y: number; r?: number; c?: string; o?: number }> = ({ x, y, r = 360, c = '#8fc8ff', o = .55 }) => {
  const id = useId().replace(/:/g, ''); return (<g style={{ mixBlendMode: 'screen' }}><defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset=".45" stopColor={c} stopOpacity={o * .35} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs><circle cx={x} cy={y} r={r} fill={`url(#${id})`} /></g>); };
