// «Блэкаут» с.1 v6 — 2.5D-герои по пояс. Объём — градиентами по свету сцены (тёплая люстра → холодный телефон снизу),
// тонкий контур + контровая кромка, поворот головы смещает черты (2.5D), моргание, дыхание, рот, пока висит реплика.
// Начало координат — центр головы; голова ≈ 200 по высоте при s=1; пояс ≈ y 560.
import React, { useId } from 'react';
import { blink, clamp, lerp, mix, noise } from '../anim';

export type Who = 'dias' | 'beka' | 'alik' | 'anchor';
export type Expr = 'neutral' | 'smile' | 'grin' | 'worried' | 'shock' | 'focus' | 'sad' | 'hope' | 'annoyed';
export type Light = { dark?: number; tv?: number; rim?: string };
type LookT = { skin: string; hair: string; top: string; top2: string; iris: string; sw: number; jaw: number; glasses?: boolean; fem?: boolean };
export const LOOKS: Record<Who, LookT> = {
  dias: { skin: '#E6B08A', hair: '#1C1820', top: '#F1EEE7', top2: '#D9D3C6', iris: '#3A2618', sw: 128, jaw: .92, glasses: true },
  beka: { skin: '#C98E63', hair: '#1F1916', top: '#243A86', top2: '#F4F4F4', iris: '#2A1A10', sw: 150, jaw: 1.06 },
  alik: { skin: '#EBBE98', hair: '#3B2416', top: '#A8392A', top2: '#5E1D16', iris: '#4A3020', sw: 122, jaw: .9 },
  anchor: { skin: '#EDC3A2', hair: '#20161A', top: '#1E2638', top2: '#D8D2CA', iris: '#3A2414', sw: 118, jaw: .82, fem: true },
};

// краски по свету: тёплый ключ сверху-слева → телефон снизу (dark) → мерцание ТВ (tv)
export function useShade(L: Light, defs: React.ReactNode[]) {
  const uid = useId().replace(/:/g, ''); let n = 0; const d = clamp(L.dark ?? 0), tv = clamp(L.tv ?? 0);
  return (c: string, dir: 'up' | 'down' | 'side' = 'side') => {
    const id = `${uid}g${n++}`;
    const w1 = mix(c, '#fff3d8', .2), w2 = mix(c, '#3a1e2c', .42);
    const lit = mix(mix(c, '#0b1222', .25), '#a8dcff', .42), deep = mix(c, '#02040a', .93);
    let a = mix(w1, dir === 'up' ? deep : lit, d), b = mix(w2, dir === 'up' ? lit : deep, d);
    if (tv) { a = mix(a, mix(c, '#5d7cff', .35), tv * .6); b = mix(b, mix(c, '#0a1030', .7), tv * .6); }
    const [x1, y1, x2, y2] = d > .5 ? [0, 0, 0, 1] : [.1, 0, .9, 1];
    defs.push(<linearGradient key={id} id={id} x1={x1} y1={y1} x2={x2} y2={y2}><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>);
    return `url(#${id})`;
  };
}
export const RigDefs: React.FC<{ rim?: string; id?: string }> = ({ rim = '#ffe2b0', id = 'rimLit' }) => (<defs>
  <filter id={id} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius={2.4} result="dil" /><feFlood floodColor="#0c0a12" floodOpacity={.85} result="ink" /><feComposite in="ink" in2="dil" operator="in" result="outline" />
    <feOffset in="SourceAlpha" dx={-7} dy={5} result="o1" /><feComposite in="SourceAlpha" in2="o1" operator="out" result="rimA" /><feGaussianBlur in="rimA" stdDeviation={1.8} result="rimB" />
    <feFlood floodColor={rim} floodOpacity={.85} /><feComposite in2="rimB" operator="in" result="rimC" /><feComposite in="rimC" in2="SourceAlpha" operator="in" result="rim" />
    <feMerge><feMergeNode in="outline" /><feMergeNode in="SourceGraphic" /><feMergeNode in="rim" /></feMerge></filter></defs>);

// ── лицо ──
const BROW: Record<Expr, [number, number]> = { neutral: [0, 0], smile: [-2, 4], grin: [-3, 6], worried: [-7, -14], shock: [-14, -6], focus: [4, 10], sad: [-5, -16], hope: [-8, -10], annoyed: [5, 14] };
export const Face: React.FC<{ who: Who; t: number; expr?: Expr; talk?: boolean; hx?: number; look?: [number, number]; seed?: number; F: (c: string, d?: any) => string; dark?: number; glare?: string }> = ({ who, t, expr = 'neutral', talk, hx = 0, look = [0, 0], seed = 1, F, dark = 0, glare }) => {
  const L = LOOKS[who]; const ox = hx * 20; const bl = blink(t, seed); const [bY, bR] = BROW[expr];
  const mo = talk ? clamp(.25 + .55 * Math.abs(noise('m' + who, t, 9)) + .2 * Math.sin(t * 17)) : expr === 'shock' ? .75 : expr === 'grin' ? .35 : 0;
  const smile = expr === 'smile' || expr === 'grin' ? 1 : expr === 'hope' ? .3 : expr === 'sad' || expr === 'worried' ? -.6 : expr === 'annoyed' ? -.3 : 0;
  const eyeW = expr === 'shock' ? 1.18 : expr === 'focus' || expr === 'annoyed' ? .82 : 1; const ink = '#1a1218';
  const eye = (sx: number) => { const ex = sx * 34 + ox * (sx === Math.sign(hx) ? 1.15 : .85), ey = -4; const k = (sx === -Math.sign(hx) && hx ? 1 - Math.abs(hx) * .25 : 1);
    return (<g transform={`translate(${ex},${ey}) scale(${k},1)`}>
      <path d={`M-20,0 Q0,${-17 * eyeW * bl} 20,0 Q0,${13 * eyeW * bl} -20,0Z`} fill={mix('#fbf7f2', '#1b2840', dark * .7)} />
      {bl > .25 && <g clipPath="none"><circle cx={look[0] * 7} cy={look[1] * 5 + 1} r={10 * Math.min(1, bl * 1.1)} fill={L.iris} /><circle cx={look[0] * 7} cy={look[1] * 5 + 1} r={5} fill="#0a0608" />
        <circle cx={look[0] * 7 - 3} cy={look[1] * 5 - 3} r={2.8} fill={glare || '#fff'} opacity={.9} /></g>}
      <path d={`M-22,1 Q0,${-19 * eyeW * bl - 2} 22,1`} fill="none" stroke={ink} strokeWidth={4.2} strokeLinecap="round" />
      {L.fem && <path d="M18,-2 l8,-6 M14,-6 l6,-7" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />}
      <path d={`M${-24 + sx * 2},${-30 + bY * (sx > 0 ? 1 : 1)} Q0,${-37 + bY - (sx * bR) / 4} ${24},${-30 + bY + sx * bR * .5}`} transform={`scale(${sx},1)`} fill="none" stroke={L.fem ? '#3a2422' : L.hair} strokeWidth={L.fem ? 4.5 : 7} strokeLinecap="round" />
    </g>); };
  const mw = 26 + smile * 4, my = 50;
  return (<g>
    {eye(-1)}{eye(1)}
    {/* нос: тень сбоку + кончик */}
    <path d={`M${ox * 1.1 - 2},4 Q${ox * 1.25 + 8},26 ${ox * 1.1 + 2},30 Q${ox * 1.1 - 8},32 ${ox * 1.1 - 10},28`} fill="none" stroke={mix(L.skin, '#5a2c22', .55)} strokeWidth={3.2} strokeLinecap="round" opacity={.8} />
    {/* рот */}
    <g transform={`translate(${ox * 1.05},${my})`}>
      {mo > .08 ? <path d={`M${-mw * .8},${-smile * 4} Q0,${-6 - smile * 3} ${mw * .8},${-smile * 4} Q0,${8 + mo * 26} ${-mw * .8},${-smile * 4}Z`} fill="#3a1218" stroke={ink} strokeWidth={2.5} strokeLinejoin="round" />
        : <path d={`M${-mw * .75},${-smile * 5} Q0,${smile * 9} ${mw * .75},${-smile * 5}`} fill="none" stroke={ink} strokeWidth={3.6} strokeLinecap="round" />}
      {mo > .3 && <path d={`M${-mw * .5},${-2 - smile * 3} Q0,${-1} ${mw * .5},${-2 - smile * 3} L${mw * .4},2 Q0,4 ${-mw * .4},2Z`} fill="#f3ece6" opacity={.9} />}
      {L.fem && mo <= .08 && <path d={`M${-mw * .6},${-smile * 4 + 1} Q0,${smile * 7 + 7} ${mw * .6},${-smile * 4 + 1}`} fill="#b8545c" opacity={.8} />}
    </g>
    {(expr === 'smile' || expr === 'grin' || L.fem) && <><ellipse cx={-42 + ox} cy={26} rx={14} ry={7} fill="#e2786a" opacity={.25 * (1 - dark)} /><ellipse cx={42 + ox} cy={26} rx={14} ry={7} fill="#e2786a" opacity={.25 * (1 - dark)} /></>}
    {L.glasses && <g transform={`translate(${ox * 1.1},-4)`} fill={glare ? 'url(#glassGlare)' : 'rgba(200,230,255,.08)'} stroke="#151018" strokeWidth={4.2}>
      <rect x={-62} y={-20} width={50} height={38} rx={10} /><rect x={12} y={-20} width={50} height={38} rx={10} /><path d="M-12,-6 Q0,-12 12,-6" fill="none" />
      <path d="M-56,-14 l14,22 M18,-14 l14,22" stroke="rgba(255,255,255,.35)" strokeWidth={3} fill="none" /></g>}
  </g>);
};

// ── волосы ──
const Hair: React.FC<{ who: Who; F: any; hx: number; back?: boolean }> = ({ who, F, hx, back }) => {
  const c = LOOKS[who].hair; const o = hx * 14;
  if (who === 'dias') return back ? null : <g><path d={`M-88,-20 Q-100,-110 -20,-128 Q60,-142 94,-86 Q102,-50 90,-18 Q84,-58 58,-70 Q${30 + o},-62 ${8 + o},-80 Q${-20 + o},-60 -52,-66 Q-76,-56 -88,-20Z`} fill={F(c, 'up')} />
    <path d={`M${-40 + o},-118 Q${10 + o},-136 ${60 + o},-104`} fill="none" stroke="#5a5060" strokeWidth={6} opacity={.5} strokeLinecap="round" /><path d={`M${-10 + o},-112 Q${30 + o},-104 ${44 + o},-82`} fill="none" stroke="#000" strokeWidth={4} opacity={.35} strokeLinecap="round" /></g>;
  if (who === 'beka') return back ? null : <path d={`M-86,-34 Q-90,-100 -10,-108 Q74,-108 88,-36 Q86,-56 70,-70 Q0,-84 -66,-68 Q-80,-56 -86,-34Z`} fill={F(c, 'up')} opacity={.95} />;
  if (who === 'alik') { const curls = [[-80, -40], [-74, -74], [-48, -100], [-14, -112], [22, -110], [54, -98], [78, -72], [86, -40], [-40, -78], [0, -86], [40, -80]];
    return back ? null : <g fill={F(c, 'up')}>{curls.map(([x, y], i) => <circle key={i} cx={x + o * (y < -90 ? .6 : 1)} cy={y} r={i > 7 ? 22 : 24} />)}</g>; }
  // диктор: гладкая причёска, пучок сзади, прядь у лица
  return back ? <path d={`M-104,-40 Q-120,-130 0,-124 Q120,-130 104,-40 L112,150 Q60,176 0,170 Q-60,176 -112,150Z`} fill={F(c, 'up')} />
    : <g><path d={`M-94,40 Q-104,-108 0,-118 Q100,-112 96,30 Q92,-50 70,-74 Q${20 + o},-96 ${-30 + o},-74 Q-70,-50 -76,40Z`} fill={F(c, 'up')} />
      <path d={`M${-60 + o},-90 Q${0 + o},-112 ${70 + o},-70`} fill="none" stroke="#6a4a50" strokeWidth={5} opacity={.6} strokeLinecap="round" /></g>;
};

// ── тело по пояс ──
export type ArmT = { hand: [number, number]; bend?: number; grip?: 'open' | 'fist' | 'phone' | 'hold' | 'point'; item?: React.ReactNode; behind?: boolean };
const ik = (sx: number, sy: number, hx: number, hy: number, L1: number, L2: number, bend: number): [number, number] => {
  const dx = hx - sx, dy = hy - sy; const dd = clamp(Math.hypot(dx, dy), 10, L1 + L2 - 1); const a = Math.atan2(dy, dx);
  const c = clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1); const b = Math.acos(c) * bend; return [sx + Math.cos(a + b) * L1, sy + Math.sin(a + b) * L1]; };

export const Person: React.FC<{ who: Who; x: number; y: number; s?: number; t: number; expr?: Expr; talk?: boolean; hx?: number; tilt?: number; look?: [number, number];
  L?: Light; arms?: [ArmT?, ArmT?]; seed?: number; glare?: string; lean?: number; outfit?: 'jacket' | 'base'; noBody?: boolean; rimId?: string }> =
  ({ who, x, y, s = 1, t, expr, talk, hx = 0, tilt = 0, look, L = {}, arms = [], seed = 1, glare, lean = 0, outfit = 'base', noBody, rimId = 'rimLit' }) => {
  const defs: React.ReactNode[] = []; const F = useShade(L, defs); const P = LOOKS[who]; const d = clamp(L.dark ?? 0);
  const br = Math.sin(t * 2.1 + seed) * 3; const sw = P.sw; const top = outfit === 'jacket' ? '#2C3A52' : P.top;
  const skin = F(P.skin, 'up'), skinD = F(mix(P.skin, '#6a3424', .25), 'up');
  const sh = (sx: number): [number, number] => [sx * sw * .86, 168 + br * .3];
  const arm = (A: ArmT | undefined, sx: number) => { if (!A) A = { hand: [sx * (sw * .9), 470] };
    const [sX, sY] = sh(sx); const [hX, hY] = A.hand; const [eX, eY] = ik(sX, sY, hX, hY, 165, 150, (A.bend ?? 1) * -sx);
    const sl = F(who === 'dias' && outfit === 'base' ? P.skin : top, 'down'); const w = who === 'beka' ? 58 : 50;
    return (<g key={sx}>
      <path d={`M${sX},${sY} L${eX},${eY} L${hX},${hY}`} fill="none" stroke={sl} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      {who === 'dias' && outfit === 'base' && <path d={`M${sX},${sY} L${lerp(sX, eX, .45)},${lerp(sY, eY, .45)}`} stroke={F(P.top, 'down')} strokeWidth={w + 8} strokeLinecap="round" />}
      {who === 'beka' && <path d={`M${sX + sx * 18},${sY - 6} L${eX + sx * 20},${eY} L${hX + sx * 12},${hY - 30}`} fill="none" stroke="#f2f2f2" strokeWidth={5} opacity={.85 * (1 - d * .7)} strokeLinejoin="round" />}
      {who === 'beka' && sx === -1 && <g transform={`translate(${lerp(eX, hX, .82)},${lerp(eY, hY, .82)})`}><rect x={-26} y={-22} width={52} height={44} rx={12} fill="#0d0f14" /><rect x={-20} y={-16} width={40} height={32} rx={8} fill={talk ? '#3b6dff' : '#1b2a55'} opacity={.95} /></g>}
      {who === 'alik' && sx === -1 && <g transform={`translate(${lerp(eX, hX, .8)},${lerp(eY, hY, .8)})`}><rect x={-28} y={-8} width={56} height={16} fill="#5a3a22" /><circle r={17} fill="#d8c08a" stroke="#6a5030" strokeWidth={4} /><circle r={12} fill="#f6efe0" /><path d={`M0,0 L0,-9 M0,0 L${Math.sin(t * 6) * 8},${Math.cos(t * 6) * 8}`} stroke="#222" strokeWidth={2} /></g>}
      <g transform={`translate(${hX},${hY}) rotate(${Math.atan2(hY - eY, hX - eX) * 57.3 - 90})`}>
        {A.item}
        <ellipse cx={0} cy={18} rx={25} ry={30} fill={skin} />
        {A.grip !== 'open' && <path d={`M${sx * -18},4 q${sx * -14},20 ${sx * -2},34`} stroke={skinD} strokeWidth={14} strokeLinecap="round" fill="none" />}
        {A.grip === 'point' && <path d="M0,40 l0,36" stroke={skin} strokeWidth={14} strokeLinecap="round" />}
      </g></g>); };
  const [A0, A1] = arms; const front = (A?: ArmT) => A && !A.behind;
  return (<g transform={`translate(${x},${y}) scale(${s}) rotate(${lean})`} filter={`url(#${rimId})`}>
    {!noBody && <>
      {!front(A0) && arm(A0, -1)}{!front(A1) && arm(A1, 1)}
      {/* корпус */}
      <path d={`M${-sw},${190 + br} Q${-sw - 6},${150 + br} ${-sw * .62},${140 + br} L${sw * .62},${140 + br} Q${sw + 6},${150 + br} ${sw},${190 + br} L${sw * .92},640 L${-sw * .92},640Z`} fill={F(top, 'down')} />
      {who === 'beka' && <><path d={`M-6,${140 + br} L-6,640`} stroke="#d9d9d9" strokeWidth={6} /><path d={`M-40,${140 + br} Q0,${178 + br} 40,${140 + br}`} fill="none" stroke="#18265e" strokeWidth={22} /></>}
      {who === 'alik' && <g opacity={.55}>{[-90, -45, 0, 45, 90].map(px => <path key={px} d={`M${px},${150 + br} L${px * .95},640`} stroke={F(P.top2, 'down')} strokeWidth={12} />)}{[230, 300, 370, 440, 510, 580].map(py => <path key={py} d={`M${-sw},${py} L${sw},${py}`} stroke={F(P.top2, 'down')} strokeWidth={10} />)}
        <path d={`M-34,${140 + br} L0,${196 + br} L34,${140 + br}`} fill="none" stroke={P.top2} strokeWidth={10} /></g>}
      {who === 'dias' && outfit === 'base' && <path d={`M-38,${142 + br} Q0,${190 + br} 38,${142 + br}`} fill="none" stroke={F(P.top2)} strokeWidth={10} />}
      {outfit === 'jacket' && <><path d={`M-30,${140 + br} L-10,640 M30,${140 + br} L10,640`} stroke="#1a2436" strokeWidth={8} /><path d={`M-44,${136 + br} L0,${200 + br} L44,${136 + br}`} fill="none" stroke="#f1eee7" strokeWidth={14} /></>}
      {who === 'anchor' && <><path d={`M-36,${138 + br} L0,${240 + br} L36,${138 + br}Z`} fill={F(P.top2)} /><path d={`M-40,${140 + br} L-4,${300 + br} M40,${140 + br} L4,${300 + br}`} stroke="#141a28" strokeWidth={10} /></>}
      {/* шея */}
      <path d={`M-36,60 L-38,${150 + br} Q0,${170 + br} 38,${150 + br} L36,60Z`} fill={skinD} /><path d={`M-36,92 Q0,120 36,92 L36,70 L-36,70Z`} fill="#2a1010" opacity={.18} />
    </>}
    {/* голова */}
    <g transform={`translate(${hx * 6},${br * .5}) rotate(${tilt})`}>
      <Hair who={who} F={F} hx={hx} back />
      {/* уши */}
      <ellipse cx={-86 + hx * 10} cy={6} rx={14} ry={22} fill={skinD} opacity={hx > .6 ? 0 : 1} /><ellipse cx={86 + hx * 10} cy={6} rx={14} ry={22} fill={skinD} opacity={hx < -.6 ? 0 : 1} />
      {who === 'anchor' && <><circle cx={-86 + hx * 10} cy={30} r={6} fill="#f2d27a" /><circle cx={86 + hx * 10} cy={30} r={6} fill="#f2d27a" /></>}
      <path d={`M-84,-40 Q-88,-108 0,-110 Q88,-108 84,-40 Q86,30 ${60 * P.jaw},${70 * P.jaw + 10} Q${30 + hx * 10},${102} ${hx * 10},104 Q${-30 + hx * 10},102 ${-60 * P.jaw},${70 * P.jaw + 10} Q-86,30 -84,-40Z`} fill={skin} />
      <path d={`M${30 + hx * 18},-100 Q90,-60 84,-10 Q80,40 ${60 * P.jaw},${70 * P.jaw + 10} Q${30 + hx * 10},102 ${hx * 10 + 10},104 Q${44 + hx * 14},40 ${30 + hx * 18},-100Z`} fill={mix(P.skin, '#4a1e1a', .55)} opacity={.22 * (1 - d * .5)} />
      <ellipse cx={-26 + hx * 16} cy={-58} rx={34} ry={18} fill="#fff6e8" opacity={.16 * (1 - d)} />
      <path d={`M${-40 + hx * 10},98 Q${hx * 10},116 ${40 + hx * 10},98`} fill="none" stroke={mix(P.skin, '#3a1410', .5)} strokeWidth={10} opacity={.25} />
      <Face who={who} t={t} expr={expr} talk={talk} hx={hx} look={look} seed={seed} F={F} dark={d} glare={glare} />
      <Hair who={who} F={F} hx={hx} />
    </g>
    {!noBody && <>{front(A0) && arm(A0, -1)}{front(A1) && arm(A1, 1)}</>}
    <defs>{defs}</defs>
  </g>);
};

// ── реквизит ──
export const Phone: React.FC<{ on?: number; glow?: string; children?: React.ReactNode; w?: number }> = ({ on = 1, glow = '#bfe2ff', children, w = 56 }) => (<g transform={`translate(0,30) rotate(180)`}>
  <rect x={-w / 2} y={-w * .9} width={w} height={w * 1.9} rx={9} fill="#101218" stroke="#2a2d36" strokeWidth={2} />
  <rect x={-w / 2 + 4} y={-w * .9 + 6} width={w - 8} height={w * 1.9 - 12} rx={6} fill={glow} opacity={.25 + .75 * on} />{children}</g>);
// свет экрана телефона на лице (снизу) — рисуется поверх героя, режим screen
export const PhoneGlow: React.FC<{ x: number; y: number; r?: number; c?: string; o?: number }> = ({ x, y, r = 360, c = '#8fc8ff', o = .55 }) => {
  const id = useId().replace(/:/g, ''); return (<g style={{ mixBlendMode: 'screen' }}><defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset=".45" stopColor={c} stopOpacity={o * .35} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs><circle cx={x} cy={y} r={r} fill={`url(#${id})`} /></g>); };
