// с.1 v6, планы 11–24: гул → истребитель → окно → нет сети → ТВ (экстренный выпуск, карта, ровная линия, Атырау, «время до Алматы —»)
import { TVON_LEAD } from './timeline.mjs';
import { NoodleCup } from './props';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, ease, handheld, io, lerp, mix, out, shake, shakeMany, spr, win, noise } from '../anim';
import { Frame, tk, ShotP } from './common';
import { AruAvatar } from './rig';
import { Person, Phone, PhoneGlow, LOOKS, Who, lightOf, Face } from './rig';
import { CloseArm } from './arm';
import { usePlates, PImg, Cam } from './plates';
import { Kitchen, CityView, Layer, View } from './sets';
import { WHO_COL, ChatScreen, ARU_HIST, ARU_TAXI, FeedScreen, WatchFace, Dossier, FEED_IMGS, NoNetToast } from './ui';
import { Trio, GrandpaShot } from './ShotsA';
import { fit, textW } from './fit';
import { ToyShow, Studio, Footage, MapNews, Lower, TvFrame, TVW, TVH, Glitch } from './tv';

// силуэт со спины (на фоне окна): голова, причёска, плечи, контровой свет
// v16b: col — цветной вид со спины (Алихан сидит за компом в общих планах); иначе — силуэт против света
export const Back: React.FC<{ who: Who; x: number; y: number; s?: number; rim?: string; t: number; turn?: number; col?: boolean; dark?: number; arms?: boolean }> = (p) => (p.col ? <BackCol {...p} /> : <BackSil {...p} />);
// v18c: «спиной Алихан плоский, необъёмный, рисовка слабая; в темноте цвета должны тускнеть» — объёмная спина: свет окна спереди → спина в тени, холодный контур по краям,
// фланель в клетку со складками, руки вдоль тела, кудри слоями с бликами; dark 0..1 — тускнеет к холодной темноте
// кудри Алихана со спины: разный размер, плотная укладка, блики только сверху
const CURLS: [number, number, number][] = [[-72, -36, 24], [-58, -78, 27], [-26, -104, 25], [12, -110, 28], [50, -94, 24], [74, -62, 26], [82, -24, 22], [-4, -72, 30], [-40, -56, 26], [38, -54, 28], [-56, 2, 28], [54, 6, 27], [2, -22, 31], [-24, 28, 27], [26, 32, 29], [-8, 64, 25], [38, 62, 22], [-46, 46, 23], [70, 34, 20], [-74, 26, 20]];
const BackCol: React.FC<{ who: Who; x: number; y: number; s?: number; rim?: string; t: number; turn?: number; dark?: number; arms?: boolean }> = ({ who, x, y, s = 1, rim = '#bcd0ff', t, turn = 0, dark = 0, arms = true }) => {
  const L = LOOKS[who]; const id = React.useId().replace(/:/g, ''); const br = Math.sin(t * 2 + x) * 3; const dk = (c: string) => mix(c, '#232c42', .08 + dark * .6);
  const sw = L.sw, top = dk(L.top), top2 = dk(L.top2), skin = dk(L.skin), hair = dk(L.hair), hair2 = dk(L.hair2 || L.hair), rimO = .35 + dark * .45;
  const torso = `M${-sw - 6},200 Q${-sw - 14},146 ${-sw * .55},134 Q0,124 ${sw * .55},134 Q${sw + 14},146 ${sw + 6},200 Q${sw * 1.02},450 ${sw * .94},700 L${-sw * .94},700 Q${-sw * 1.02},450 ${-sw},190Z`;
  const arm = (k: number) => `M${k * sw * .98},180 Q${k * (sw + 30)},300 ${k * (sw + 26)},440 Q${k * (sw + 22)},560 ${k * (sw + 14)},610 L${k * (sw - 30)},614 Q${k * (sw - 22)},520 ${k * (sw - 30)},300Z`;
  return (<g transform={`translate(${x},${y + br}) scale(${s})`}>
    <defs><clipPath id={id + 'c'}><path d={torso} /><path d={arm(-1)} /><path d={arm(1)} /></clipPath>
      <linearGradient id={id + 'g'} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset=".25" stopColor="#000" stopOpacity="0" /><stop offset=".5" stopColor="#000" stopOpacity=".28" /><stop offset=".75" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity=".16" /></linearGradient>
      <radialGradient id={id + 'h'} cx=".5" cy=".55" r=".6"><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".35" /></radialGradient></defs>
    {/* руки вдоль тела (за корпусом), кисти */}
    {arms && [-1, 1].map(k => <g key={k}><path d={arm(k)} fill={top} /><ellipse cx={k * (sw - 8)} cy={640} rx={22} ry={34} fill={skin} /><path d={`M${k * (sw - 26)},600 Q${k * (sw - 8)},588 ${k * (sw + 12)},600`} stroke={top2} strokeWidth={6} fill="none" /></g>)}
    <path d={torso} fill={top} />
    {/* клетка фланели: вертикали и горизонтали, слегка по изгибу спины */}
    <g clipPath={`url(#${id}c)`} opacity={.55}>{Array.from({ length: 9 }, (_, i) => { const xx = -sw * 1.3 + i * sw * .32; return <path key={'v' + i} d={`M${xx},130 Q${xx * 1.04},420 ${xx * .98},720`} stroke={top2} strokeWidth={i % 2 ? 6 : 16} fill="none" />; })}
      {Array.from({ length: 8 }, (_, i) => { const yy = 170 + i * 76; return <path key={'h' + i} d={`M${-sw * 1.4},${yy} Q0,${yy + 14} ${sw * 1.4},${yy}`} stroke={top2} strokeWidth={i % 2 ? 6 : 16} fill="none" />; })}
      {Array.from({ length: 5 }, (_, i) => { const yy = 208 + i * 152; return <path key={'l' + i} d={`M${-sw * 1.4},${yy} Q0,${yy + 14} ${sw * 1.4},${yy}`} stroke="#fff" strokeOpacity={.08} strokeWidth={4} fill="none" />; })}</g>
    {/* объём: тень по центру спины, лопатки, складки, кокетка */}
    <path d={torso} fill={`url(#${id}g)`} />
    <path d={`M${-sw * .55},250 Q${-sw * .3},330 ${-sw * .12},300 M${sw * .55},250 Q${sw * .3},330 ${sw * .12},300`} stroke="#000" strokeOpacity={.22} strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d={`M${-sw * .2},420 Q${-sw * .1},560 ${-sw * .25},690 M${sw * .3},460 Q${sw * .2},580 ${sw * .32},690 M0,330 L0,700`} stroke="#000" strokeOpacity={.16} strokeWidth={6} fill="none" />
    <path d={`M${-sw * .95},226 Q0,250 ${sw * .95},226`} stroke={top2} strokeWidth={8} fill="none" opacity={.8} />
    <path d={`M${-sw * .6},142 Q0,176 ${sw * .6},142 L${sw * .5},150 Q0,186 ${-sw * .5},150Z`} fill={top2} />
    <path d={`M${-sw * .94},690 Q0,710 ${sw * .94},690 L${sw * .94},700 L${-sw * .94},700Z`} fill={top2} />
    {/* шея с тенью от волос */}
    <path d="M-34,58 L-38,150 Q0,160 38,150 L34,58Z" fill={skin} /><path d="M-34,58 L-36,110 Q0,120 36,110 L34,58Z" fill="#000" opacity={.25} />
    {/* голова: затылок, уши, кудри слоями */}
    <g transform={`rotate(${turn * 8})`}>
      <ellipse cx={0} cy={-10} rx={84} ry={104} fill={skin} />
      {[-1, 1].map(k => <g key={k}><ellipse cx={k * 84} cy={6} rx={15} ry={24} fill={skin} /><path d={`M${k * 80},-8 Q${k * 92},6 ${k * 82},22`} stroke="#000" strokeOpacity={.25} strokeWidth={4} fill="none" /></g>)}
      {who === 'alik' ? <g>
        <path d="M-90,0 Q-100,-118 0,-132 Q100,-118 90,0 Q96,64 50,92 Q0,104 -50,92 Q-96,64 -90,0Z" fill={mix(hair, '#000', .2)} />
        {[[-74, -20], [-80, 20], [-66, 52], [74, -20], [80, 20], [66, 52], [-40, 70], [0, 80], [40, 70]].map(([a, b], i) => <circle key={'n' + i} cx={a} cy={b} r={26} fill={mix(hair, '#000', .25)} />)}
        {CURLS.map(([a, b, r], i) => <g key={i}><circle cx={a} cy={b} r={r} fill={hair} /><circle cx={a + r * .25} cy={b + r * .3} r={r * .55} fill="#000" opacity={.12} />{b < 10 && <path d={`M${a - r * .55},${b - r * .3} q${r * .5},${-r * .55} ${r},${-r * .1}`} stroke={hair2} strokeWidth={4} fill="none" strokeLinecap="round" opacity={.55} />}</g>)}
        <circle cx={0} cy={-10} r={110} fill={`url(#${id}h)`} />
      </g> : <path d="M-86,-20 Q-96,-110 -10,-124 Q80,-130 92,-40 Q96,40 60,74 Q0,96 -60,74 Q-96,40 -86,-20Z" fill={hair} />}
      {L.glasses && <path d="M-92,-4 L-62,-4 M62,-4 L92,-4" stroke="#222" strokeWidth={5} />}
      {[-1, 1].map(k => <path key={k} d={`M${k * 60},-96 Q${k * 100},-50 ${k * 96},30`} stroke={rim} strokeWidth={6} opacity={rimO} fill="none" strokeLinecap="round" />)}
    </g>
    {/* холодный контур от окна по краям */}
    <path d={torso} fill="none" stroke={rim} strokeWidth={5} opacity={rimO} />
    {arms && [-1, 1].map(k => <path key={k} d={`M${k * (sw + 28)},300 Q${k * (sw + 26)},440 ${k * (sw + 14)},610`} stroke={rim} strokeWidth={5} opacity={rimO} fill="none" />)}
  </g>);
};
const BackSil: React.FC<{ who: Who; x: number; y: number; s?: number; rim?: string; t: number; turn?: number; col?: boolean }> = ({ who, x, y, s = 1, rim = '#9fc8ff', t, turn = 0, col }) => {
  const L = LOOKS[who]; const br = Math.sin(t * 2 + x) * 3; const c0 = '#07080d'; const c = col ? L.hair : c0; const cT = col ? L.top : c0, cS = col ? L.skin : c0;
  const hair = who === 'alik' ? <g>{[[-70, -40], [-60, -80], [-30, -105], [10, -112], [48, -98], [72, -66], [80, -30], [0, -70], [-36, -60], [40, -60]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={26} fill={c} />)}</g>
    : who === 'beka' ? null /* Бека — короткая стрижка: голова гладкая */
    : <g>{/* V7f-2: «Диас спереди красавчик, со спины — волосы будто не его»: пышная мягкая шапка волос, взъерошенный верх, пряди на висках поверх ушей, затылок сужается к шее (без «пилы») */}
      <path d="M-46,62 Q-70,52 -84,30 Q-104,8 -106,-36 Q-110,-92 -86,-126 Q-74,-150 -50,-158 Q-40,-178 -14,-172 Q2,-188 24,-176 Q48,-184 62,-162 Q88,-160 98,-128 Q114,-96 108,-40 Q106,8 86,30 Q72,52 46,62 Q38,74 24,70 Q12,80 0,72 Q-12,80 -24,70 Q-38,74 -46,62Z" fill={c} />
      <path d="M-104,-28 Q-112,4 -96,26 L-84,14 Q-96,-6 -92,-30Z M104,-28 Q112,4 96,26 L84,14 Q96,-6 92,-30Z" fill={c} />
      {!col && <g fill="none" stroke={rim} strokeLinecap="round" opacity={.38}>
        <path d="M-6,-120 Q-46,-120 -78,-86 Q-94,-60 -96,-24" strokeWidth={3} /><path d="M6,-118 Q50,-118 80,-84 Q96,-56 98,-22" strokeWidth={3} />
        <path d="M-2,-122 Q-30,-150 -48,-150" strokeWidth={2.5} /><path d="M4,-124 Q30,-152 56,-150" strokeWidth={2.5} /><path d="M-30,-96 Q-60,-70 -66,-30 Q-64,10 -52,40" strokeWidth={2} opacity={.6} />
        <path d="M30,-96 Q62,-68 66,-28 Q64,12 50,42" strokeWidth={2} opacity={.6} /><path d="M-6,-110 Q-20,-60 -16,0 Q-12,40 -22,64" strokeWidth={2} opacity={.45} /><path d="M10,-110 Q22,-60 18,0 Q14,40 22,64" strokeWidth={2} opacity={.45} /></g>}</g>; /* V4: «у Диаса со спины причёска как у него» */
  return (<g transform={`translate(${x},${y + br}) scale(${s})`}>
    <g filter={col ? undefined : 'url(#rimCold)'}><path d={`M${-L.sw},${190} Q${-L.sw - 6},150 ${-L.sw * .62},140 L${L.sw * .62},140 Q${L.sw + 6},150 ${L.sw},190 L${L.sw * .95},700 L${-L.sw * .95},700Z`} fill={cT} />
      {col && <>{[-.5, 0, .5].map(k => <path key={k} d={`M${k * L.sw},150 L${k * L.sw * 1.05},700`} stroke={L.top2} strokeWidth={10} opacity={.5} />)}<path d={`M${-L.sw * .9},380 L${L.sw * .9},380 M${-L.sw * .92},560 L${L.sw * .92},560`} stroke={L.top2} strokeWidth={10} opacity={.45} />
        <path d={`M${-L.sw * .62},150 Q0,190 ${L.sw * .62},150`} stroke={L.top2} strokeWidth={14} fill="none" /></>}
      <path d="M-34,60 L-36,150 L36,150 L34,60Z" fill={cS} />
      {who === 'dias' && <><path d={`M-58,150 Q0,132 58,150 L62,124 Q0,104 -62,124Z`} fill={col ? L.top : c0} />{/* V7f-2: воротник-стойка спортивной куртки */}
        {!col && <path d={`M-62,124 Q0,104 62,124 M-60,140 L${-L.sw * .98},176 M60,140 L${L.sw * .98},176 M${-L.sw * .98},200 L${-L.sw * .9},700 M${L.sw * .98},200 L${L.sw * .9},700`} stroke="#E9E2D2" strokeWidth={5} fill="none" opacity={.16} />}</>}<g transform={`rotate(${turn * 8})`}><ellipse cx={0} cy={-10} rx={86} ry={106} fill={col ? cS : c} /><ellipse cx={-86} cy={6} rx={14} ry={22} fill={cS} /><ellipse cx={86} cy={6} rx={14} ry={22} fill={cS} />{col && <path d="M-88,-10 Q-96,-120 0,-128 Q96,-120 88,-10 Q90,40 60,70 Q0,92 -60,70 Q-90,40 -88,-10Z" fill={c} />}{hair}
        {L.glasses && <path d="M-90,-4 L-60,-4 M60,-4 L90,-4" stroke="#222" strokeWidth={5} />}</g></g>
  </g>);
};

// ── 11. РЯБЬ: вода в коробке доширака, вилка дрожит ──
// v16: «Бека садится кушать, собирается положить лапшу — суп проливается; сначала внимание на доширак»
export const Eat: React.FC<ShotP> = ({ t, T }) => {
  const put = ease(t, .55, .95), sit = ease(t, 0, .45, out), lift = ease(t, .5, 1.2, io), drop = ease(t, 1.55, 1.8); const a = ease(t, 1.6, 2.5); /* V4: «Приятного нам…» — пауза — гул/тряска — «ап-пе-тита» */
  const v: View = { cx: 1150, cy: 880, z: lerp(1.15, 1.3, ease(t, 0, 2.4)), dy: 60 };
  const fork = <g transform="rotate(180)"><rect x={-4} y={-150} width={8} height={130} rx={4} fill="#e9edf2" />{[-6, -2, 2, 6].map(x => <rect key={x} x={x - 1.5} y={-20} width={3} height={26} fill="#dfe4ea" />)}
    <path d={`M-14,${8 + drop * 40} q6,30 0,60 M-4,${10 + drop * 40} q-6,34 2,70 M6,${8 + drop * 40} q6,30 -2,64 M14,${10 + drop * 40} q-4,24 2,52`} stroke="#f3d98e" strokeWidth={5} fill="none" strokeLinecap="round" opacity={1 - drop} /></g>;
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen ironUp={false} t={t} v={v} spill={a * .6} noPuddle mid={<Trio t={t} T={T} v={v} beka={{ y: lerp(760, 910, sit), pose: 'sit', noFloor: sit < 1, expr: t < 1.8 ? 'grin' : 'worried', look: t < 1.8 ? [.2, .2] : [.1, 1], hx: .1,
      arms: [{ hand: [70, 430], pose: 'relaxed', view: 'back' }, { hand: [-110, 430], pose: 'relaxed', view: 'back', curlAdd: 12 }] }}
      alik={{ come: true, x: lerp(640, 840, ease(t, 0, .7, out)), y: 770, hx: .4, expr: 'focus', look: t < 1.8 ? [.5, .7] : [.3, 1],
        arms: [{ hand: [96, 545], pose: 'relaxed' }, { hand: [-96, 545], pose: 'relaxed' }] }} />} />{/* v18: «убери листок — он ничего не приносит» */}
  </Frame></AbsoluteFill>);
};
// v17: струи короче (ТЗ: «укоротить длинные свисающие нити»)
// крупно: стакан трясёт, бульон плещется через край, течёт по стенке, лужа растёт
export const Ripple: React.FC<ShotP> = ({ t }) => {
  const a = ease(t, .05, .8); const [sx, sy] = [Math.sin(t * 50) * 5 * a, Math.cos(t * 43) * 4 * a]; const sl = ease(t, .5, 1.6); const pud = ease(t, .7, 2.0);
  return (<AbsoluteFill><Frame bg="#1a1210">
    <g style={{ filter: 'blur(10px)' }}><Kitchen t={t} v={{ cx: 1100, cy: 1100, z: 1.3 }} noTable swing={a * .6} /></g><rect width={1080} height={1920} fill="#000" opacity={.25} />
    <g transform={`translate(${540 + sx},${1150 + sy})`}>
      <ellipse cx={0} cy={300} rx={760} ry={230} fill="#d8cfb8" /><ellipse cx={0} cy={300} rx={760} ry={230} fill="url(#oilR)" opacity={.5} />
      <defs><pattern id="oilR" width={60} height={60} patternUnits="userSpaceOnUse"><rect width={30} height={60} fill="#c9665a" opacity={.35} /><rect width={60} height={30} fill="#c9665a" opacity={.35} /></pattern>
        <linearGradient id="brothF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8a84a" stopOpacity=".95" /><stop offset="1" stopColor="#c07a2a" stopOpacity=".85" /></linearGradient></defs>
      {/* лужа бульона на клеёнке */}
      <ellipse cx={-200} cy={250} rx={60 + pud * 200} ry={14 + pud * 70} fill="url(#brothF)" opacity={pud * .8} />
      {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={120 + Math.cos(i * 1.1) * pud * 240} cy={430 + Math.sin(i * 1.1) * pud * 50} rx={10} ry={4} fill="#fff6d8" opacity={.5 * pud} />)}
      {/* v18d: «на крупном лист не убрал» — тетради Алихана нет */}
      <g transform={`translate(0,-60) rotate(${Math.sin(t * 31) * 2.5 * a})`}><NoodleCup t={t} k={2} a={a} />
        {/* волна бульона над ободом и струи по стенке */}
        <path d={`M-250,${-6 - Math.sin(t * 24) * 26 * sl} Q-120,${-50 * sl - Math.sin(t * 24 + 1) * 20} 0,${-14} Q140,${-60 * sl + Math.sin(t * 24) * 22} 290,${-10 * sl}`} stroke="url(#brothF)" strokeWidth={30 * sl} fill="none" strokeLinecap="round" />
        {[[-170, 0], [-230, .25], [-110, .5]].map(([x, d], i) => { const k = ease(t, .6 + d, 1.5 + d); return <path key={i} d={`M${x},${10} Q${x + 20},${110 * k} ${x - 6 + i * 12},${230 * k}`} stroke="url(#brothF)" strokeWidth={22 - i * 4} fill="none" strokeLinecap="round" opacity={k > 0 ? 1 : 0} />; })}
        {Array.from({ length: 8 }, (_, i) => { const p = ((t * 2.2 + i / 8) % 1); return sl > .2 ? <circle key={'d' + i} cx={-200 + i * 60 + Math.sin(i) * 20} cy={-40 - Math.sin(p * Math.PI) * 120} r={7 + (i % 3) * 3} fill="#e8a84a" opacity={.9} /> : null; })}</g>
    </g>
  </Frame></AbsoluteFill>);
};

// ── 12. ПОД СТОЛОМ: Бека «Землетрясение?..», Алихан кладёт ладонь на стол: «Не трясёт. Гудит.» ──
export const Under: React.FC<ShotP> = ({ t, T }) => {
  // v8: Бека не в центре — нырнул к ножке стола на переднем плане слева, руки на затылке; камера ниже, Алихан спокойно кладёт ладонь на стол
  const v: View = { cx: 1060, cy: 1000, z: lerp(.82, .9, t / 3.6), dx: lerp(-120, -60, t / 3.6) + Math.sin(t * 40) * 2, dy: 40 + Math.cos(t * 37) * 2 }; const dive = ease(t, .1, .55, out); const palm = ease(t, 2.0, 2.6, io);
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen t={t} v={v} swing={.5} tremble={1.5} mid={<Layer v={v}>
      <Person who="alik" x={1180} y={760} s={1} t={t} hx={lerp(-.25, .3, ease(t, .2, .7))} expr="focus" talk={tk('alik', T)} seed={2} look={t < 1.4 ? [.7, -.3] : [-.5, .7]} arms={[{ hand: [-100, 545], pose: 'relaxed' }, { hand: [lerp(150, 120, palm), lerp(470, 610, palm)], pose: 'open_palm', view: 'back' }]} />
      <Person who="dias" x={1640} y={740} s={.98} t={t} hx={-.15 - ease(t, .3, .8) * .25} lean={-ease(t, .2, .6, out) * 6} tilt={ease(t, .2, .6, out) * -5} expr="worried" seed={1} look={[-.2, -.8]} arms={[{ hand: [lerp(-96, -150, ease(t, .3, .8)), lerp(545, 90, ease(t, .3, .8))], pose: 'relaxed', view: 'palm', hint: [-1, .3] }, { hand: [100, 545], pose: 'relaxed' }]} /> {/* v13: перестал гладить, прислушивается (ладонь к уху) */}
    </Layer>} front={<Layer v={v}>
      <Person who="beka" pose="crouch" x={lerp(820, 780, dive)} y={lerp(900, 1080, dive)} s={1.05} t={t} hx={.45} expr="shock" talk={tk('beka', T)} seed={3} look={[.6, -.7]} tilt={-6}
        arms={[{ hand: [-70, -60], pose: 'open_palm', view: 'back', hint: [-1, -.3] }, { hand: [80, -70], pose: 'open_palm', view: 'back', hint: [1, -.3] }]} />
    </Layer>} />
  </Frame></AbsoluteFill>);
};


// ── 13. ИСТРЕБИТЕЛЬ: снаружи — низко над крышей сталинки, без огней; тень закрывает окно ──
// v11: тёмная ветка с листьями (силуэт в ночи, лёгкий отсвет города); порыв от самолёта ~1.2–2.4 с
const JetBranch: React.FC<{ t: number; x: number; y: number; ang: number; sc: number; seed: number }> = ({ t, x, y, ang, sc, seed }) => {
  const g = Math.exp(-(((t - 1.75) / .55) ** 2)); const sway = Math.sin(t * 2.2 + seed) * 1.5 + g * 9 * Math.sin(t * 13 + seed * 2);
  const L = [[60, -14], [110, 18], [160, -20], [210, 14], [255, -12], [300, 8], [90, 40], [190, -42], [240, 36], [330, -4]];
  return (<g transform={`translate(${x},${y}) rotate(${ang + sway}) scale(${sc})`}>
    <path d="M0,0 Q120,-10 200,6 T340,0" stroke="#120d0a" strokeWidth={14} fill="none" strokeLinecap="round" /><path d="M120,-4 Q160,-30 200,-44 M180,4 Q220,30 245,40" stroke="#120d0a" strokeWidth={6} fill="none" strokeLinecap="round" />
    {L.map(([lx, ly], i) => { const w = g * 38 * Math.sin(t * 17 + i * 1.7 + seed) + Math.sin(t * 2 + i) * 6;
      return <g key={i} transform={`translate(${lx},${ly}) rotate(${(ly < 0 ? -50 : 50) + w}) scale(1,${1 - g * .35 * Math.abs(Math.sin(t * 15 + i))})`}>
        <path d="M0,0 Q14,-30 0,-62 Q-14,-30 0,0Z" fill={i % 3 ? '#16281a' : '#1c3320'} /><path d="M0,-4 L0,-56" stroke="#2e4a30" strokeWidth={1.5} opacity={.7} />
        <path d="M0,-62 Q12,-30 2,-4" stroke="#e8a35a" strokeWidth={2} fill="none" opacity={.25} /></g>; })}
  </g>);
};

// v16: тело истребителя вынесено — оно же в кадре «над всем городом»
// V7b: «добавь самолёту качественный огненный выхлоп» — факел форсажа из сопла (-94,0): ореол, оранжевое пламя, жёлтое, бело-голубое ядро, ударные «бриллианты», мерцание; рисуется отдельно, чтобы фильтры затемнения корпуса его не гасили
export const JetFlame: React.FC<{ t: number; len?: number }> = ({ t, len = 1 }) => { const f = 1 + .12 * Math.sin(t * 61) + .08 * Math.sin(t * 37 + 1), L = 150 * len * f;
  return (<g style={{ mixBlendMode: 'screen' } as any}>
    <ellipse cx={-94 - L * .45} cy={0} rx={L * .62} ry={26 * f} fill="#ff6a1a" opacity={.35} style={{ filter: 'blur(10px)' }} />
    <path d={`M-92,-8 Q${-94 - L * .4},${-14 * f} ${-94 - L},0 Q${-94 - L * .4},${14 * f} -92,8Z`} fill="#ff7a22" opacity={.9} />
    <path d={`M-92,-6 Q${-94 - L * .3},${-9 * f} ${-94 - L * .72},0 Q${-94 - L * .3},${9 * f} -92,6Z`} fill="#ffc23a" />
    <path d={`M-92,-4 Q${-94 - L * .2},${-5} ${-94 - L * .42},0 Q${-94 - L * .2},${5} -92,4Z`} fill="#fff6d8" />
    <path d={`M-92,-2.5 L${-94 - L * .22},0 L-92,2.5Z`} fill="#bfe4ff" />
    {[.18, .32, .46].map((p, i) => <ellipse key={i} cx={-94 - L * p} cy={0} rx={3.2 - i * .6} ry={4.5 - i} fill="#fff" opacity={.75 - i * .18} />)}
    <circle cx={-96} cy={0} r={22} fill="#ffb060" opacity={.35} style={{ filter: 'blur(8px)' }} />
  </g>); };
export const JetBody: React.FC<{ t: number }> = ({ t }) => (<g>
        <defs><linearGradient id="jFus" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a4458" /><stop offset=".35" stopColor="#1a1f2a" /><stop offset=".8" stopColor="#0c0e14" /><stop offset="1" stopColor="#5a3a22" /></linearGradient>
          <linearGradient id="jWn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a303c" /><stop offset="1" stopColor="#0a0c10" /></linearGradient>
          <linearGradient id="jWf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#1e2430" /><stop offset="1" stopColor="#07080b" /></linearGradient></defs>
        {/* дальнее крыло и дальний киль (сзади, мельче) */}
        <path d="M-10,-6 L-52,-30 L-66,-30 L-44,-6Z" fill="url(#jWf)" /><path d="M-60,-6 L-80,-34 L-90,-34 L-80,-6Z" fill="#0a0c12" />
        {/* фюзеляж */}
        <path d="M74,0 Q60,-6 30,-9 L-60,-9 Q-84,-8 -92,-5 L-92,6 Q-84,9 -60,10 L30,10 Q60,7 74,0Z" fill="url(#jFus)" />
        <path d="M70,-1 Q50,-6 20,-8 L-70,-8" stroke="#8a9ab8" strokeWidth={1.2} fill="none" opacity={.6} />
        {/* фонарь кабины */}
        <path d="M44,-6 Q30,-16 10,-12 L6,-8 Z" fill="#1a2a40" /><path d="M38,-8 Q28,-14 16,-12" stroke="#bcd6ff" strokeWidth={1.3} opacity={.7} fill="none" />
        {/* воздухозаборник */}
        <path d="M14,6 L-6,10 L-6,4 L12,2Z" fill="#05060a" />
        {/* ближнее крыло и стабилизатор (крупнее, к зрителю, вниз) */}
        <path d="M18,6 L-50,46 L-68,46 L-40,8Z" fill="url(#jWn)" /><path d="M18,6 L-50,46" stroke="#6a7890" strokeWidth={1.2} opacity={.7} />
        <path d="M-66,7 L-92,26 L-100,26 L-86,7Z" fill="url(#jWn)" />
        {/* ближний киль */}
        <path d="M-58,-8 L-84,-42 L-94,-42 L-84,-8Z" fill="#141822" /><path d="M-58,-8 L-84,-42" stroke="#6a7890" strokeWidth={1} opacity={.6} />
        {/* сопло: кольца, слабое тепло без хвоста */}
        <ellipse cx={-93} cy={0} rx={4} ry={7} fill="#2a2c32" /><ellipse cx={-94} cy={0} rx={2.6} ry={5} fill="#ff8a3a" opacity={.5 + .2 * Math.sin(t * 50)} />
        {/* подсветка брюха от огней города и мигающий навигационный огонь — выключен (без огней) */}
        <path d="M60,6 Q20,11 -70,10" stroke="#ffb36a" strokeWidth={1.2} opacity={.35} fill="none" /></g>);
export const Jet: React.FC<ShotP> = ({ t }) => {
  // v9: та же рисовка, что и остальные панорамы Алматы (картинка city-lit) — истребитель без огней низко над крышами, тень бежит по домам
  usePlates(['city-lit.jpg']);
  const p = ease(t, .05, 2.4, (x: number) => x); const [sx, sy] = shake(t, .7, 24, 1.6); const jx = lerp(-450, 2050, p), jy = lerp(820, 520, p); // v12: короче; V7c: до 2050, чтобы и хвост пламени ушёл за кадр
  return (<AbsoluteFill style={{ background: '#0b1230' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <g transform={`translate(${sx},${sy})`}>
      <Cam z={lerp(1.32, 1.4, t / 2.8)} px={lerp(.46, .54, t / 2.8)} py={.5} r={lerp(-1, 1, p)}><PImg src="city-lit.jpg" />
</Cam>
      {/* v11: истребитель 2.5D — вид снизу-сбоку: ближнее крыло крупнее дальнего, фюзеляж с градиентом и подсветкой от города снизу,
          два киля, фонарь кабины с бликом, воздухозаборник, сопло кольцами; без огненного хвоста */}
      <g transform={`translate(${jx},${jy}) scale(3.0) rotate(${-6 + Math.sin(t * 2) * 1.5})`}><JetFlame t={t} /><JetBody t={t} /></g>
      {/* v11: ветки на переднем плане — от пролёта листья треплет и срывает */}
      <JetBranch t={t} x={-60} y={180} ang={14} sc={2.1} seed={1} /><JetBranch t={t} x={1140} y={1560} ang={196} sc={2.4} seed={2} /><JetBranch t={t} x={-80} y={1820} ang={-24} sc={1.9} seed={3} />
      {Array.from({ length: 9 }, (_, i) => { const t0 = 1.25 + i * .09; const u = t - t0; if (u < 0) return null;
        const x = (i % 2 ? 980 : 120) + (i % 2 ? -1 : 1) * u * (260 + i * 30) + Math.sin(u * 6 + i) * 30, y = (i % 2 ? 1500 : 300) + u * (120 + i * 25) - (i % 3) * 40;
        return <g key={i} transform={`translate(${x},${y}) rotate(${u * 400 + i * 40}) scale(${1 + (i % 3) * .3},${.6 + .4 * Math.cos(u * 9 + i)})`}><path d="M0,-16 Q12,0 0,16 Q-12,0 0,-16Z" fill={i % 2 ? '#1e3a24' : '#2a4a2a'} /></g>; })}
      {/* горячий воздух за соплом — марево */}
      <rect width={1080} height={1920} fill="#0a1236" opacity={.12} />
    </g></svg>
  </AbsoluteFill>);
};


// ── 14. ТРЯСКА на кухне: люстра ходуном, коробки подпрыгивают, Диас с утюгом: «Это что за хрень?!» ──
// v16: «истребитель проносится над всем городом» — общий план Алматы сверху, самолёт пересекает весь город с запада,
// под ним по кварталам мигают окна, панорама ведёт за ним
export const JetCity: React.FC<ShotP> = ({ t }) => {
  usePlates(['city-lit.jpg']); const p = ease(t, 0, 2.3, (x: number) => x); const jx = lerp(-500, 2300, p), jy = lerp(1050, 700, p); /* V7c: хвост пламени ×4.2 тоже уходит */ const [sx, sy] = shake(t, .4, 20, 1.2);
  return (<AbsoluteFill style={{ background: '#0b1230' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <g transform={`translate(${sx},${sy})`}><Cam z={lerp(1.0, 1.06, t / 2.6)} px={lerp(.44, .56, p)} py={.55}><PImg src="city-lit.jpg" /></Cam>
      {/* волна: окна под пролётом мигают */}
      {Array.from({ length: 40 }, (_, i) => { const wx = (i * 137) % 1080, wy = 900 + (i * 211) % 700; const d = Math.abs(wx - jx); const f = d < 220 ? (1 - d / 220) * (Math.sin(t * 60 + i) > 0 ? 1 : .2) : 0;
        return <rect key={i} x={wx} y={wy} width={10} height={14} fill="#fff3c8" opacity={.7 * f} />; })}
      {/* дрожащий воздух за соплом */}
      <path d={`M${jx - 60},${jy + 6} Q${jx - 400},${jy + 40} ${jx - 900},${jy + 120}`} stroke="#9fb4d8" strokeWidth={14} opacity={.12} fill="none" style={{ filter: 'blur(6px)' }} />
      <ellipse cx={jx + 40} cy={jy + 520} rx={260} ry={40} fill="#000" opacity={.25} style={{ filter: "blur(10px)" }} /><g transform={`translate(${jx},${jy}) scale(4.2) rotate(-8)`}><JetFlame t={t} /></g><g transform={`translate(${jx},${jy}) scale(4.2) rotate(-8)`} style={{ filter: 'drop-shadow(0 6px 10px rgba(255,200,120,.35)) brightness(.55)' }}><JetBody t={t} /></g>{/* v17 (ТЗ): силуэт крупнее и темнее, подсвечен снизу городом */}
    </g>
    <rect width={1080} height={1920} fill="#0a1236" opacity={.15} />
  </svg></AbsoluteFill>);
};

export const ShakeShot: React.FC<ShotP> = ({ t, T }) => {
  const a = 1 - win(t, .5, 1.4); const [sx, sy] = [Math.sin(t * 61) * 14 * a, Math.cos(t * 53) * 10 * a]; const v: View = { cx: 1250, cy: 1050, z: .7, dx: sx + lerp(-60, -220, ease(t, 0, 3.3)), dy: sy + 150, rot: Math.sin(t * 30) * a };
  return (<AbsoluteFill><Frame bg="#1a1210">
    <Kitchen t={t} v={v} swing={2.5 * a + .4} spill={a} jetShadow={Math.max(0, 1 - t * 2.5)} mid={<Trio t={t} T={T} v={v} beka={{ expr: 'shock', pose: 'sit', y: 910, x: 1150, look: [0, -1] }} alik={{ expr: 'shock', hx: .2, look: [.6, -.6] }}
      dias={{ expr: 'shock', hx: -.5, look: [-.8, -.6], arms: [{ hand: [60, 300], pose: 'fist', item: <g transform="rotate(180)"><path d="M-60,40 L60,40 Q70,0 20,-6 L-30,-6 Q-70,10 -60,40Z" fill="#e6e6ea" /></g> }, { hand: [100, 545], pose: 'relaxed' }] }} />} />
  </Frame></AbsoluteFill>);
};

// ── 15. У ОКНА: трое со спины; на Абая люди вышли из машин; самолёт — точка над горами ──
export const WindowShot: React.FC<ShotP> = ({ t, T }) => {
  usePlates(['city-lit.jpg']);
  const who = tk('alik', T) ? 'alik' : null; const close = T >= 0 && t > 3.2; const west = ease(t, 6.0, 6.8, io);
  if (!close) return (<AbsoluteFill><Frame bg="#0e1220">
    {/* v8: настоящий Алматы — Алатау, сталинки и панельки в кронах; самолёт — точка без огней над горами */}
    <Cam z={lerp(1.22, 1.3, t / 9)} px={lerp(.47, .53, t / 9)} py={.5}><PImg src="city-lit.jpg" />
      {/* V7: «убрать маленький самолётик» — точки-самолёта над горами больше нет */}</Cam>
    <rect x={0} y={0} width={1080} height={1920} fill="none" stroke="#e9e2d6" strokeWidth={60} />{/* v11: та же рама, что на кухне: средний импост + фрамуга на 260/760 высоты, откосы */}
    <path d="M540,0 L540,1300 M0,445 L1080,445" stroke="#e9e2d6" strokeWidth={30} /><path d="M0,0 L60,60 L60,1300 L0,1300Z" fill="#d6cbb4" /><path d="M1080,0 L1020,60 L1020,1300 L1080,1300Z" fill="#b8aa90" />
    <rect x={0} y={1300} width={1080} height={620} fill="#3a2a20" />{/* V4: «окна разные: в общем на 4, в крупном на 5» — под подоконником стена, а не улица */}
    <rect x={0} y={1380} width={1080} height={540} fill="url(#wsWall)" /><defs><linearGradient id="wsWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={.35} /><stop offset="1" stopColor="#000" stopOpacity={.1} /></linearGradient></defs>
    <rect x={-20} y={1290} width={1120} height={36} rx={6} fill="#efe8dc" /><rect x={-20} y={1326} width={1120} height={14} fill="#b8aa90" />
    <Back who="alik" x={220} y={1420} s={1.2} t={t} turn={Math.sin(t * .9) * .25} /><Back who="beka" x={560} y={1500} s={1.3} t={t} turn={tk('beka', T) ? -.5 : t > 1.6 && t < 2.4 ? .6 : Math.sin(t * 1.3) * .2} /><Back who="dias" x={890} y={1440} s={1.2} t={t} turn={t > 1.6 && t < 2.4 ? -.6 : Math.sin(t * 1.1 + 2) * .2} />{/* v17 (ТЗ): переглядываются */}
  </Frame></AbsoluteFill>);
  // крупно Алихан, лицо в холодном свете окна; на «с запада» — взгляд и камера влево
  return (<AbsoluteFill><Frame bg="#0e1220" rim="#cfe2ff">
    <g style={{ filter: 'blur(8px)' }}><Cam z={1.7} px={lerp(.62, .4, west)} py={.45}><PImg src="city-lit.jpg" /></Cam></g>
    <rect width={1080} height={1920} fill="#0a1020" opacity={.35} />
    <Person who="alik" x={lerp(560, 640, west)} y={820} s={1.7} t={t} hx={lerp(.2, -.6, west)} look={[lerp(.3, -1, west), -.1]} expr="focus" talk={tk('alik', T)} seed={2} L={{ dark: .55 }} rimId="rimCold" />
    <Person who="beka" x={-60} y={980} s={1.6} t={t} hx={.6} look={[1, 0]} expr="worried" seed={3} L={{ dark: .7 }} rimId="rimCold" />
    {west > 0 && <g opacity={west * (1 - win(t, 8.2, 8.8))}><path d="M380,560 L110,560" stroke="#ffc65a" strokeWidth={10} /><path d="M130,530 l-40,30 l40,30Z" fill="#ffc65a" /><text x={60} y={520} fontFamily="Unb" fontWeight={900} fontSize={60} fill="#ffc65a">ЗАПАД</text></g>}
  </Frame></AbsoluteFill>);
};
// улица Абая под окном: машины встали, люди вышли и смотрят вверх
const Street: React.FC<{ t: number }> = ({ t }) => (<g>
  <path d="M0,1080 L1200,1020 L1200,1300 L0,1300Z" fill="#14161e" />
  {Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${60 + i * 170},${1150 - i * 8})`}><rect x={-60} y={-30} width={120} height={50} rx={14} fill="#22252e" /><circle cx={-40} cy={0} r={9} fill="#fff4c0" /><circle cx={40} cy={0} r={9} fill="#ff3a3a" /><circle cx={0} cy={0} r={70} fill="#ffe8a0" opacity={.08} /></g>)}
  {Array.from({ length: 12 }, (_, i) => <g key={'p' + i} transform={`translate(${30 + i * 98 + (i % 3) * 10},${1210 - i * 6})`} fill="#05060a"><circle cy={-46} r={9} /><path d="M-9,-36 L9,-36 L10,0 L-10,0Z" /><path d={`M${i % 2 ? 8 : -8},-34 l${i % 2 ? 10 : -10},-24`} stroke="#05060a" strokeWidth={5} />{i % 3 === 0 && <rect x={i % 2 ? 14 : -20} y={-66} width={6} height={10} fill="#6f8cc8" />}</g>)}
</g>);

// ── 16. ЛЕНТА: паблик «АЛМАТЫ СЕЙЧАС» застывает, «вспышки над Актобе??», Connecting… ──
export const FeedShot: React.FC<ShotP> = ({ t }) => { const [hx, hy, hr] = handheld(t, 3, 'fd'); usePlates(FEED_IMGS);
  return (<AbsoluteFill><Frame bg="#100c0a">
    <g style={{ filter: 'blur(16px)' }}><Kitchen t={t} v={{ cx: 1600, cy: 700, z: 1.3 }} routerRed /></g><rect width={1080} height={1920} fill="#000" opacity={.4} />
    <g transform={`translate(${77 + hx},${-40 + hy}) scale(1.25)`}><FeedScreen t={t} freeze={1.0} /></g>
    {/* роутер мигает красным — вставка */}
    <g transform="translate(860,1500)" opacity={win(t, 1.2, 1.5)}><rect x={-120} y={-60} width={240} height={110} rx={18} fill="#ece9e2" stroke="#222" strokeWidth={4} />{[0, 1, 2, 3].map(i => <circle key={i} cx={-66 + i * 44} cy={0} r={10} fill={Math.sin(t * 9) > 0 ? '#ff3b3b' : '#3a0a0a'} />)}<path d="M-80,-60 l-20,-80 M80,-60 l20,-80" stroke="#cfcabf" strokeWidth={10} /></g>
  </Frame></AbsoluteFill>); };

// ── 17. ДИАС: «Ты видела самолёт?» → не доставлено → вызов → «Нет сети» → лицо: «Давай же…» ──
export const DChat: React.FC<ShotP & { trio?: boolean }> = ({ t, T, trio }) => {
  const [hx, hy, hr] = handheld(t, 3, 'dc');
  if (t < 1.9) return (<AbsoluteFill><Frame bg="#100c0a">
    <g style={{ filter: 'blur(16px)' }}><Kitchen ironUp={false} t={t} v={{ cx: 900, cy: 900, z: 1.3 }} noTable /></g><rect width={1080} height={1920} fill="#000" opacity={.08} />
    <g transform={trio ? `translate(${207 + hx},${300 + hy}) scale(.9)` : `translate(${77 + hx},${-40 + hy}) scale(1.25)`}>{/* V4: в сплите телефон меньше — вокруг видна освещённая кухня */}
      {t < 9 ? <ChatScreen t={t} clock="20:01" net={0} msgs={[
        ...ARU_HIST, ...ARU_TAXI,
        { side: 'out', text: ['Ты видела самолёт?', 'У вас нормально?'], at: .95, time: '20:01', st: 'wait', stAt: [[1.4, 'fail']] }]} typing={{ text: 'Ты видела самолёт? У вас нормально?', a: .05, b: .85, clear: .95 }} />
        : <CallScreen t={t - 3.1} />}
    </g></Frame></AbsoluteFill>);
  return (<AbsoluteFill><Frame bg="#05070d" rim="#8fc8ff">
    <g style={{ filter: 'blur(8px)' }}><Kitchen t={t} v={{ cx: 1600, cy: 800, z: 1.2 }} routerRed /></g>
    <Person who="dias" x={540 + hx} y={820 + hy} s={1.8} t={t} hx={.05} expr="worried" talk={tk('dias', T)} seed={1} look={[0, .8]} L={{ dark: .2 }} rimId="rimCold" glare="url(#glassBlue)"
      arms={[{ hand: [-150, 24], pose: 'phone_grip', item: 'phone', hint: [-1, .4], wrist: 20 }, { hand: [96, 545], pose: 'fist' }]} />
    <PhoneGlow x={360} y={860} r={520} o={.4} />
  </Frame></AbsoluteFill>);
};
const CallScreen: React.FC<{ t: number }> = ({ t }) => (<g>
  <rect x={0} y={0} width={740} height={1500} rx={70} fill="#0c0d12" /><rect x={14} y={14} width={712} height={1472} rx={58} fill="#1a1c24" />
  <g transform="translate(370,420)"><AruAvatar r={130} /></g>
  <text x={370} y={660} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={64} fill="#fff">Аружан ❤️</text>
  <text x={370} y={740} textAnchor="middle" fontFamily="Int" fontWeight={600} fontSize={40} fill={t > .5 ? '#ff6b6b' : '#aab'}>{t > .5 ? 'Нет сети' : 'Вызов…'}</text>
  <circle cx={370} cy={1250} r={80} fill="#e5383b" /><path d="M330,1250 q40,-30 80,0" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" />
</g>);

// ── 18. МАМА: часы Беки — «Мама · вызов» → «Нет сети»; «Апа… ну возьми…» ──
// v13: «дальняя рука не вытянута, ближней нет — отрезали»: крупно — запястье Беки ригом CloseArm (как в кадре «часы»),
// средний — Бека поднёс левую руку с часами ко рту (риг ArmRig, обе руки целиком), в конце снова крупно «нет сети»
export const Mama: React.FC<ShotP> = ({ t, T }) => {
  const close = t < .85 || t > 2.75; const [hx, hy] = handheld(t, 4, 'mm');
  if (close) return (<AbsoluteFill><Frame bg="#1a1210">{/* V4: свет ещё горит — без затемнения и холодного контура */}
    <g style={{ filter: 'blur(14px)' }}><Kitchen ironUp={false} t={t} v={{ cx: 900, cy: 900, z: 1.4 }} noTable /></g><rect width={1080} height={1920} fill="#000" opacity={.08} />
    <g transform={`translate(${470 + hx},${880 + hy}) scale(1.7) rotate(-8)`}>
      <CloseArm a={[-640, 10]} w={[330, -6]} r={190} cuff={.36} sleeve={LOOKS.beka.top} skin={LOOKS.beka.skin} pose="watch_check" view="back" flip={-1} lt={lightOf({})} id="mw">
        <g transform="rotate(90) scale(.6)"><WatchFace t={t} mode={t < 1.6 ? 'calling' : 'nonet'} wrist={232} /></g></CloseArm></g>
    <PhoneGlow x={540} y={900} r={520} c="#7aa8ff" o={.12} />
  </Frame></AbsoluteFill>);
  return (<AbsoluteFill><Frame bg="#06080e" rim="#8fc8ff">
    <g style={{ filter: 'blur(10px)' }}><Kitchen t={t} v={{ cx: 1150, cy: 900, z: 1.2 }} routerRed /></g><rect width={1080} height={1920} fill="#000" opacity={.35} />
    <Person who="beka" x={560 + hx} y={700 + hy} s={1.5} t={t} hx={-.2} tilt={-4} expr="sad" talk={tk('beka', T)} seed={3} look={[-.8, .7]} L={{ dark: .2 }} rimId="rimCold"
      arms={[{ hand: [20, 330], pose: 'watch_check', view: 'back', hint: [-.5, 1], wrist: 0 }, { hand: [96, 545], pose: 'relaxed' }]} />
    <PhoneGlow x={500} y={900} r={420} c="#7aa8ff" o={.35} />
  </Frame></AbsoluteFill>);
};


// ── v16b СПЛИТ: «ровный сплит-экран: один пишет девушке (лицо видно), у другого часы остановились, третий звонит маме — не берёт» ──
const Pane: React.FC<{ i: number; y: number; f?: number; children: React.ReactNode }> = ({ i, y, f = 0, children }) => (<div style={{ position: 'absolute', left: 0, top: i * 640, width: 1080, height: 640, overflow: 'hidden' }}>
  <div style={{ position: 'absolute', left: 0, top: -y, width: 1080, height: 1920, transform: `scale(${1 + .05 * f})`, transformOrigin: `540px ${y + 320}px` }}>{children}</div></div>); // V5: f — фокус на говорящем (приближение)
const DiasTexting: React.FC<{ t: number; T: number }> = ({ t, T }) => { const [hx, hy] = handheld(t, 3, 'sp1'); const tp = Math.sin(t * 22) > .3;
  return (<AbsoluteFill><Frame bg="#06080e" rim="#8fc8ff">
    <g style={{ filter: 'blur(12px)' }}><Kitchen t={t} v={{ cx: 1700, cy: 900, z: 1.3 }} routerRed /></g><rect width={1080} height={1920} fill="#000" opacity={.4} />
    <Person who="dias" x={540 + hx} y={760 + hy} s={1.5} t={t} hx={.05} expr="worried" talk={tk('dias', T)} seed={1} look={[.1, .9]} L={{ dark: .3 }} rimId="rimCold"
      arms={[{ hand: [-30, 360 + (tp ? 2 : 0)], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#6f8cc8', wrist: 10 }, { hand: [96, 545 + (tp ? 0 : 3)], pose: 'relaxed' }]} />
    <PhoneGlow x={520} y={1150} r={520} o={.45} />
  </Frame></AbsoluteFill>); };
const Badge: React.FC<{ y: number; title: string; sub: string; red?: boolean; o: number }> = ({ y, title, sub, red, o }) => (<g transform={`translate(60,${y})`} opacity={o}>
  <rect width={430} height={104} rx={22} fill="rgba(14,16,22,.82)" stroke={red ? '#ff4a3a' : '#5b6b88'} strokeWidth={2} />
  <text x={28} y={44} fontFamily="Rub" fontWeight={700} fontSize={34} fill="#fff">{title}</text>
  <text x={28} y={82} fontFamily="Rub" fontWeight={500} fontSize={26} fill={red ? '#ff7a6a' : '#9fb0c8'}>{sub}</text></g>);
// v17 (правка: «в сплит добавить кадры: переписка, часы, смарт-часы отдельно, реакции персонажей отдельно»):
// переписка (dchat) → смарт-часы (mama) → часы деда встали (stopped) → сплит только из лиц: Диас · Алихан · Бека
export const Stopped: React.FC<ShotP> = ({ t, T }) => <GrandpaShot t={2.2 + t} T={T} dur={9} stopAt={999} /> /* V7d: часы идут (stopAt=999 — без руки и дёрганья) */;
const ReactFace: React.FC<{ t: number; T: number; who: 'dias' | 'alik' | 'beka'; expr: string; look: [number, number]; hx: number; glow?: string; pulse?: number }> = ({ t, T, who, expr, look, hx, glow, pulse = 0 }) => { const [jx, jy] = handheld(t, 3, 'rf' + who);
  return (<AbsoluteFill><Frame bg="#06080e" rim="#8fc8ff"><g style={{ filter: 'blur(12px)' }}><Kitchen t={t} v={{ cx: who === 'dias' ? 1700 : who === 'alik' ? 700 : 1150, cy: 900, z: 1.3 }} routerRed dark={.3} /></g><rect width={1080} height={1920} fill="#000" opacity={.45} />
    <Person who={who} x={540 + jx} y={700 + jy} s={1.6} t={t} hx={hx} expr={expr as any} seed={who === 'dias' ? 1 : who === 'alik' ? 2 : 3} look={look} L={{ dark: .3 }} rimId="rimCold" talk={tk(who, T)}
      arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [96, 545], pose: 'relaxed' }]} />{glow && <PhoneGlow x={540} y={1150} r={520} c={glow} o={.4} />}
    {pulse > 0 && (() => { const ph = (t * 110 / 60) % 1, beat = Math.exp(-ph * 9) + .6 * Math.exp(-Math.max(0, ph - .18) * 12) * (ph > .18 ? 1 : 0); /* V7d: тревога Алихана — пульс только на реакциях */
      const K = [[0, 0], [.03, .25], [.06, -.35], [.1, 1], [.14, -.85], [.18, .6], [.21, -.3], [.23, 0], [1, 0]]; /* V7d: «добавь сюда пульс» — линия кардиомонитора по образцу пользователя */
        const ecg = (q: number) => { for (let i = 1; i < K.length; i++) if (q <= K[i][0]) { const [a0, v0] = K[i - 1], [a1, v1] = K[i]; return v0 + (v1 - v0) * (q - a0) / (a1 - a0); } return 0; };
        const PX = 980, X0 = 100, pps = 760, base = 1088, amp = 38; /* V7d-2: «пульс пониже» */ const pts = Array.from({ length: 160 }, (_, i) => { const x = X0 + i * (PX - X0) / 159, tau = t - (PX - x) / pps, q = (((tau * 110 / 60) % 1) + 1) % 1; return `${x.toFixed(1)},${(base - amp * ecg(q)).toFixed(1)}`; }).join(' ');
        const yp = base - amp * ecg((((t * 110 / 60) % 1) + 1) % 1);
        const ecgEl = <g opacity={pulse}><defs><linearGradient id={'ecgF' + who} x1={X0} x2={PX} y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#ff2a3a" stopOpacity={0} /><stop offset=".55" stopColor="#ff2a3a" stopOpacity={.7} /><stop offset="1" stopColor="#ff2a3a" /></linearGradient></defs>
          <polyline points={pts} fill="none" stroke={`url(#ecgF${who})`} strokeWidth={22} strokeLinejoin="round" opacity={.35} style={{ filter: 'blur(10px)' }} />
          <polyline points={pts} fill="none" stroke={`url(#ecgF${who})`} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={PX} cy={yp} r={11} fill="#fff" /><circle cx={PX} cy={yp} r={26} fill="#ff2a3a" opacity={.5} style={{ filter: 'blur(8px)' }} /></g>;
      return <>{ecgEl}<defs><radialGradient id={'rfP' + who} cx=".5" cy=".36" r=".3"><stop offset=".45" stopColor="#ff0a1a" stopOpacity={0} /><stop offset="1" stopColor="#ff0a1a" stopOpacity={.45} /></radialGradient></defs><rect width={1080} height={1920} fill={`url(#rfP${who})`} opacity={pulse * (.35 + .65 * beat)} /></>; })()}</Frame></AbsoluteFill>); };
// v18d: сплит из трёх интерфейсов; говорящая панель ярче, остальные приглушены
const TRIO_AT = { d3: .3, b7: 2.1, n9: 3.9 };
export const TrioSplit: React.FC<ShotP> = ({ t, T }) => { const act = t < TRIO_AT.b7 - .1 ? 0 : t < TRIO_AT.n9 - .1 ? 1 : 2;
  const rm = t - TRIO_AT.b7 + .9; const lm = rm < 1.6 ? Math.min(.8, Math.max(0, rm) * .5) : 2.8 + (rm - 1.6);
  /* V5: «фокус на том, чья речь» — без затемнения: панель говорящего приближается и обводится рамкой его цвета */
  const sw = [TRIO_AT.b7 - .1, TRIO_AT.n9 - .1]; const fA = [1 - ease(t, sw[0] - .15, sw[0] + .15), ease(t, sw[0] - .15, sw[0] + .15) * (1 - ease(t, sw[1] - .15, sw[1] + .15)), ease(t, sw[1] - .15, sw[1] + .15)]; /* по репликам: Диас, Бека, рассказчик о часах Алихана */
  const fP = [fA[0], fA[2], fA[1]]; 
  const dim = (i: number) => <div key={i} style={{ position: 'absolute', left: 0, top: i * 640, width: 1080, height: 640, background: '#000', opacity: .45 * (1 - fP[i]), pointerEvents: 'none' }} />; /* V5: «делай фокус с затемнением — это топ»: неговорящие приглушены, говорящий приближен */
  return (<AbsoluteFill style={{ background: '#000' }}>
    <Pane i={0} y={1010} f={fP[0]}><DChat t={Math.min(1.85, t + .1)} T={T} dur={2} trio /></Pane>
    <Pane i={2} y={560} f={fP[2]}><Mama t={lm} T={T} dur={3} /></Pane>
    <Pane i={1} y={TRIO_Y} f={fP[1]}><div style={{ position: 'absolute', inset: 0, transform: 'translateX(-40px) scale(1.1)', transformOrigin: '540px 900px' }}><Stopped t={Math.max(0, t - TRIO_AT.n9 + .2)} T={T} dur={3} /></div>{/* V7d: «оставь у Алихана часы» — идут, не встают */}</Pane>{/* V4: «руку Алихана в центр» — его часы в средней панели, как его лицо в реакциях (Диас/Алихан/Бека) */}
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{[640, 1280].map(y => <rect key={y} x={0} y={y - 4} width={1080} height={8} fill="#000" />)}</svg>
    {[0, 1, 2].map(dim)}
  </AbsoluteFill>); };
const TRIO_Y = 585;
export const Split: React.FC<ShotP> = ({ t, T }) => (<AbsoluteFill style={{ background: '#000' }}>
    <Pane i={0} y={470}><ReactFace t={t} T={T} who="dias" expr="worried" look={[.1, .8]} hx={.05} glow="#6f8cc8" /></Pane>
    <Pane i={1} y={490}><ReactFace t={t} T={T} who="alik" expr="focus" look={[-.5, .7]} hx={-.25} pulse={1} /></Pane>
    <Pane i={2} y={470}><ReactFace t={t} T={T} who="beka" expr="worried" look={[.4, .6]} hx={.2} glow="#7aa8ff" /></Pane>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{[640, 1280].map(y => <rect key={y} x={0} y={y - 4} width={1080} height={8} fill="#000" />)}</svg>
  </AbsoluteFill>);
export const SplitOld: React.FC<ShotP> = ({ t, T }) => { const fail = t > 1.4, noAns = t > 2.6;
  return (<AbsoluteFill style={{ background: '#000' }}>
    <Pane i={0} y={420}><DiasTexting t={t} T={T} /></Pane>
    <Pane i={1} y={600}><GrandpaShot t={4.4} T={-1} dur={9} /></Pane>
    <Pane i={2} y={560}><Mama t={1.0 + (t % 1.7)} T={T} dur={9} /></Pane>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <Badge y={430} title="Аружан ❤️" sub={fail ? 'Не доставлено' : 'Ты видела самолёт?'} red={fail} o={clamp(t * 4)} />
      <g transform="translate(900,800)" opacity={clamp((t - .3) * 3)}><circle r={46} fill="none" stroke="#ff4a3a" strokeWidth={5} opacity={.6 + .4 * Math.sin(t * 6)} /><path d="M0,-30 L0,0 L18,12" stroke="#ff4a3a" strokeWidth={6} fill="none" strokeLinecap="round" /></g>
      <Badge y={1720} title="Мама" sub={noAns ? 'Не отвечает' : 'Вызов…'} red={noAns} o={clamp((t - .2) * 4)} />
      {[640, 1280].map(y => <rect key={y} x={0} y={y - 4} width={1080} height={8} fill="#000" />)}
    </svg>
  </AbsoluteFill>); };

// ── 19. ТЕЛИК ОТ АНТЕННЫ: Алихан с пультом → той → «ЭКСТРЕННЫЙ ВЫПУСК» ──
const FILM = Array.from({ length: 60 }, (_, i) => `film/f${String(i + 1).padStart(3, '0')}.jpg`);
export const TvOn: React.FC<ShotP> = ({ t, T }) => {
  // v11b: после включения — 2 с индийского сериала (кадры от пользователя), потом той, потом экстренный выпуск
  usePlates(FILM);
  const on = t > 1.65; const film = on && t < 2.65; const emerg = t > 4.0; const st = (t > 2.6 && t < 2.72) || (t > 3.95 && t < 4.15); // v15: сериал на 1 с короче
  const fi = clamp(Math.floor((t - 1.65) * 30), 0, 59);
  const v: View = { cx: 1700, cy: 520, z: lerp(1.5, 1.75, ease(t, 0, 6.6)) };
  return (<AbsoluteFill><Frame bg="#06080e">
    <Kitchen t={t} v={v} routerRed dark={.12} tvLight={on ? .8 : 0} tvOn={on ? (st ? <rect width={268} height={190} fill="#888" /> : film ? <PImg src={FILM[clamp(Math.floor((t - 1.65) * 30) + 15, 0, 59)]} w={268} h={190} /> : emerg ? <g transform="scale(.248)"><Studio t={t} talk={false} /><Lower t={t} /></g> : <g transform="scale(.248)"><ToyShow t={t} /></g>) : undefined} />
    <Person who="alik" x={330} y={1000} s={1.5} t={t} hx={.6} look={[1, -.4]} expr={emerg ? 'worried' : 'focus'} talk={tk('alik', T)} seed={2} L={{ dark: .2, tv: on ? .8 : 0 }} rimId="rimCold"
      arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [210, 150], pose: 'remote_grip', item: 'remote', itemRot: 150, hint: [1, .9], wrist: -65 }]} />
  </Frame></AbsoluteFill>);
};

// ТВ на весь кадр + силуэты голов на переднем плане
// v13: «фон замыленный, но должен идти» — размытая кухня живёт: камера плывёт, люстра качается, свет экрана мерцает по комнате
const LiveBg: React.FC<{ t: number }> = ({ t }) => { const fl = .5 + .5 * Math.sin(t * 7.3) * Math.sin(t * 2.1 + 1) + .25 * noise('tvfl', t, 6);
  return (<><g style={{ filter: 'blur(12px)' }}><Kitchen noTv t={t} v={{ cx: 1500 + Math.sin(t * .35) * 60, cy: 850 + Math.sin(t * .5) * 18, z: 1.25 + t * .006 }} swing={.35} routerRed /></g>
    <rect width={1080} height={1920} fill="#000" opacity={.3} />
    <rect width={1080} height={1920} fill="url(#tvSpill)" opacity={.35 + .35 * fl} style={{ mixBlendMode: 'screen' } as any} />
    <defs><radialGradient id="tvSpill" cx=".5" cy=".4" r=".75"><stop offset="0" stopColor="#9cc4ff" stopOpacity={.35} /><stop offset=".6" stopColor="#5a7aff" stopOpacity={.12} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient></defs></>); };
const TvBig: React.FC<{ t: number; children: React.ReactNode; z?: number; heads?: boolean; glitch?: number }> = ({ t, children, z = 1, heads = true, glitch = 0 }) => {
  const [hx, hy] = handheld(t, 3, 'tv'); const gj = glitch > 0 ? (Math.sin(Math.floor(t * 30) * 12.9) * 26 * glitch) : 0; /* V7d: срыв картинки */
  return (<AbsoluteFill><Frame bg="#04060c">
    {/* v12: свет в комнате ещё горит (гаснет вместе с ТВ в «off») — фон размытая кухня */}
    <LiveBg t={t} />
    <g transform={`translate(540,800) scale(${z}) translate(-540,-800)`}><TvFrame x={76 + hx} y={430 + hy} s={.86}><g transform={`translate(${gj},0)`}>{children}</g>{glitch > 0 && <Glitch t={t} k={glitch} />}</TvFrame></g>
    <ellipse cx={540} cy={800} rx={800} ry={600} fill="#5a7aff" opacity={.16} />
    {/* v14: «телевизор тёмным горит» — экран светится: ореол вокруг кинескопа */}
    <rect x={56} y={410} width={970} height={700} rx={80} fill="#cfe0ff" opacity={.1 + .04 * Math.sin(t * 11)} style={{ filter: 'blur(40px)', mixBlendMode: 'screen' } as any} />
    {/* v10: тревога — красный отсвет экрана пульсирует на комнату */}
    <rect width={1080} height={1920} fill="url(#tvAl)" opacity={.3 + .3 * Math.sin(t * 6)} />
    <defs><radialGradient id="tvAl" cx=".5" cy=".42" r=".7"><stop offset=".4" stopColor="#ff1a2a" stopOpacity={0} /><stop offset="1" stopColor="#ff1a2a" stopOpacity={.28} /></radialGradient></defs>
    {heads && <><Back who="alik" x={250} y={1500} s={1.25} t={t} turn={Math.sin(t * .8) * .6} /><Back who="beka" x={820} y={1560} s={1.35} t={t} turn={Math.sin(t * .6 + 2) * .6} /></>}
  </Frame></AbsoluteFill>); };

// ── 20–21 v8: НОВОСТНОЙ ПОТОК — диктор, потом видео очевидцев из разных городов (без прогнозов, только факты) ──
const CLIPS = [
  { src: 'tv-eastern-europe.jpg', place: 'ВАРШАВА', time: '19:41', title: 'ЕВРОПА БЕЗ СВЕТА' },
  { src: 'tv-russia.jpg', place: 'РОСТОВ-НА-ДОНУ', time: '19:52', title: 'ЮГ РОССИИ' },
  { src: 'tv-substation-strike.jpg', place: 'ВОЛГОГРАД · ПОДСТАНЦИЯ', time: '19:57', title: 'АНОМАЛЬНЫЕ ГРОЗЫ', bolt: true },
  { src: 'tv-substation-aftermath.jpg', place: 'ВОЛГОГРАД', time: '19:58', title: 'АНОМАЛЬНЫЕ ГРОЗЫ' },
];
export const Reel: React.FC<{ t: number; c: typeof CLIPS[number]; lt: number }> = ({ t, c, lt }) => {
  // v14: «видео в телевизоре должно идти — замыленно, как съёмка с рук»: тряска оператора, рывки-перекадровки, смаз по движению, экспозиция дышит
  const P = (u: number) => [noise('rx' + c.src, u, 5) * 38 + Math.sin(u * 1.7) * 22, noise('ry' + c.src, u, 5) * 26];
  const [sx, sy] = P(t), [px, py] = P(t - 1 / 30); const mb = Math.min(10, Math.hypot(sx - px, sy - py) * 1.6 + 1.5);
  const z = lerp(1.08, 1.3, clamp(lt / 2.4)) + .03 * Math.sin(t * 2.3); const ex = 1.3 + .18 * noise('ex' + c.src, t, 7);
  const fid = 'rmb' + c.src.length;
  const bolt = c.bolt && ((lt > .5 && lt < .62) || (lt > .78 && lt < .86));
  return (<g><svg width={TVW} height={TVH}><defs><filter id={fid} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${mb.toFixed(1)} ${(mb * .45).toFixed(1)}`} /></filter></defs>
      <g style={{ filter: `url(#${fid}) brightness(${ex.toFixed(2)}) contrast(1.1) saturate(1.2)` }}><g transform={`translate(${TVW / 2 + sx},${TVH / 2 + sy}) scale(${z}) translate(${-TVW / 2},${-TVH / 2})`}><PImg src={c.src} w={TVW} h={TVH} /></g></g>
      <rect width={TVW} height={TVH} fill="#fff" opacity={Math.max(0, noise('fl' + c.src, t, 18)) * .12} />
    {bolt && <rect width={TVW} height={TVH} fill="#dfe8ff" opacity={.55} />}
    {Array.from({ length: 5 }, (_, i) => <rect key={i} y={(i * 173 + t * 260) % TVH} width={TVW} height={3} fill="#fff" opacity={.06} />)}</svg>
    {lt < .12 && <rect width={TVW} height={TVH} fill="#fff" opacity={.35 * (1 - lt / .12)} />}
    {/* v11: плашки отступают от скруглённых углов кинескопа, ширина — по замеру текста */}
    <rect x={70} y={50} width={textW('ОЧЕВИДЕЦ', 'Int', 800, 30) + 76} height={56} rx={6} fill="rgba(0,0,0,.6)" /><circle cx={96} cy={78} r={10} fill="#ff3030" opacity={Math.sin(t * 8) > 0 ? 1 : .3} /><text x={116} y={90} fontFamily="Int" fontWeight={800} fontSize={30} fill="#fff">ОЧЕВИДЕЦ</text>
    {(() => { const lbl = `${c.place} · ${c.time}`, w = textW(lbl, 'Int', 700, 28) + 36; return <g><rect x={TVW - 70 - w} y={50} width={w} height={56} rx={6} fill="rgba(0,0,0,.6)" /><text x={TVW - 70 - w / 2} y={88} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={28} fill="#fff">{lbl}</text></g>; })()}</g>);
};
const reelAt = (t: number, list: number[], t0: number, step: number) => { const k = Math.min(list.length - 1, Math.max(0, Math.floor((t - t0) / step))); return { c: CLIPS[list[k]], lt: t - t0 - k * step }; };
// v16c: «кадры с оценками персонажей на события из новостей нужны» + «Юг России долго висит» — сюжеты короче, между ними крупно лица в свете экрана
const NewsFace: React.FC<{ t: number; lt: number; who: Who; expr: string; look: [number, number]; hx: number; T: number; x?: number }> = ({ t, lt, who, expr, look, hx, T, x = 540 }) => {
  const [jx, jy] = handheld(t, 2, 'nf' + who); const pul = .5 + .5 * Math.sin(t * 6);
  return (<AbsoluteFill><Frame bg="#0a0c14" rim="#ff8a8a">
    <g style={{ filter: 'blur(14px)' }}><Kitchen ironUp={false} t={t} v={{ cx: who === 'dias' ? 1700 : 1000, cy: 820, z: 1.4 }} /></g><rect width={1080} height={1920} fill="#05070e" opacity={.5} />
    <g transform={`translate(${540 + jx},${960 + jy}) scale(${lerp(1, 1.05, clamp(lt / 1.2))}) translate(-540,-960)`}>
      <Person who={who} x={x} y={900} s={1.85} t={t} hx={hx} expr={expr as any} talk={tk(who, T)} seed={who === 'beka' ? 3 : who === 'alik' ? 2 : 1} look={look} L={{ dark: .35, tv: .9 }} rimId="rimCold"
        arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [96, 545], pose: 'relaxed' }]} /></g>
    <rect width={1080} height={1920} fill="#ff1a2a" opacity={.06 + .06 * pul} style={{ mixBlendMode: 'screen' } as any} />
  </Frame></AbsoluteFill>);
};
export const News: React.FC<ShotP> = ({ t, T }) => { usePlates(CLIPS.map(c => c.src));
  if (t >= 3.6 && t < 4.6) return <NewsFace t={t} lt={t - 3.6} T={T} who="beka" expr="shock" look={[.3, -.3]} hx={.25} />;
  if (t >= 6.0 && t < 7.0) return <NewsFace t={t} lt={t - 6.0} T={T} who="dias" expr="worried" look={[-.3, -.3]} hx={-.25} />;
  if (t >= 7.0) return <NewsFace t={t} lt={t - 7.0} T={T} who="alik" expr="focus" look={[.2, -.4]} hx={.3} />;
  const r = t < 3.6 ? { c: CLIPS[0], lt: t - 2.0 } : { c: CLIPS[1], lt: t - 4.6 };
  return (<TvBig t={t} z={lerp(1, 1.035, t / 6.6)}>{t < 2.0 ? <><Studio t={t} talk={tk('anchor', T)} expr="neutral" /><Lower t={t} /></> : <><Reel t={t} c={r.c} lt={r.lt} /><Lower t={t} title={r.c.title} /></>}</TvBig>); };
export const MapShot: React.FC<ShotP> = ({ t, T }) => { usePlates(CLIPS.map(c => c.src)); const r = reelAt(t, [2, 3], 0, 2.3);
  return (<TvBig t={t} z={lerp(1, 1.035, t / 4.6)}><Reel t={t} c={r.c} lt={r.lt} /><Lower t={t} title={r.c.title} /></TvBig>); };

// ── 22. РОВНАЯ ЛИНИЯ: Алихан у экрана; наша графика подчёркивает: это не пятна, это фронт ──
export const LineShot: React.FC<ShotP> = ({ t, T }) => {
  const fr = lerp(.34, .4, ease(t, 1, 6)); const draw = ease(t, 2.2, 3.2); const z = lerp(1.15, 1.35, ease(t, 0, 6.2));
  return (<AbsoluteFill><Frame bg="#04060c" rim="#9fb8ff">
    <LiveBg t={t} />
    <g transform={`translate(540,700) scale(${z}) translate(-540,-700)`}><TvFrame x={76} y={330} s={.86}><MapNews t={t} front={fr} arrow={draw} /></TvFrame>
      {draw > 0 && (() => { const X = 76 + lerp(40, 1120, fr) * .86; return <g opacity={draw}><path d={`M${X},${345} L${X},${345 + 630 * draw}`} stroke="#ffc65a" strokeWidth={7} strokeDasharray="28 14" />
        {/* v11: подпись внутри экрана, на подложке */}<rect x={X + 14} y={372} width={150} height={52} rx={8} fill="#0b0e18" opacity={.85} /><text x={X + 26} y={411} fontFamily="Unb" fontWeight={900} fontSize={fit('ФРОНТ', 'Unb', 900, 34, 126, 'front')} fill="#ffc65a">ФРОНТ</text></g>; })()}</g>
    <Person who="alik" x={300} y={1260} s={1.55} t={t} hx={.45} look={[.9, -.5]} expr="focus" talk={tk('alik', T)} seed={2} L={{ dark: .1, tv: .5 }} rimId="rimCold" arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [290, -20], pose: 'point_side', hint: [1, .8] }]} />
  </Frame></AbsoluteFill>);
};

// v13: «мама Беки — креативнее, табличка примитивна»: полароид мамы на скотче → свет гаснет, фото выцветает полосой (как волна) →
// под фото его же «Перезвоню 👍 19:58» — галочка становится «не доставлено»; одна строка: ≈2000 км · нет связи
const MamaCard: React.FC<{ t: number; a: number }> = ({ t, a }) => { if (t < a) return null; const lt = t - a;
  const k = spr(t, a, { damping: 12, stiffness: 150 }); const fade = ease(lt, .7, 1.5); const fail = lt > 1.7; const pf = spr(t, a + 1.7, { damping: 9, stiffness: 260 });
  return (<div style={{ position: 'absolute', left: 30, top: 250, transform: `translateY(${(1 - k) * -260}px) rotate(${lerp(-14, -5, k)}deg)`, transformOrigin: '50% 0' }}>
    <div style={{ width: 360, background: '#f4efe4', padding: '18px 18px 14px', boxShadow: '0 16px 34px rgba(0,0,0,.6)' }}>
      <div style={{ position: 'absolute', left: 130, top: -18, width: 110, height: 34, background: 'rgba(240,226,180,.75)', transform: 'rotate(3deg)' }} />
      <svg width={324} height={300} viewBox="0 0 324 300" style={{ display: 'block' }}>
        <defs><linearGradient id="mcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6c27a" /><stop offset="1" stopColor="#e88a5a" /></linearGradient>
          <linearGradient id="mcWave" x1="0" x2="1"><stop offset="0" stopColor="#06070c" stopOpacity={.6} /><stop offset=".85" stopColor="#06070c" stopOpacity={.55} /><stop offset="1" stopColor="#06070c" stopOpacity={0} /></linearGradient>
          <clipPath id="mcClip"><rect width={324} height={300} /></clipPath></defs>
        <g clipPath="url(#mcClip)" style={{ filter: `grayscale(${fade})` }}>
          <rect width={324} height={300} fill="url(#mcSky)" /><path d="M0,230 L60,200 L120,215 L200,190 L260,208 L324,195 L324,300 L0,300Z" fill="#b5653c" opacity={.6} />
          <Person who="mama" x={162} y={175} s={.9} t={t} expr="smile" seed={7} look={[0, 0]} L={{}} arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [96, 545], pose: 'relaxed' }]} />
          <rect x={-40} y={0} width={lerp(0, 420, fade)} height={300} fill="url(#mcWave)" /></g>
      </svg>
      <div style={{ marginTop: 10, fontFamily: 'Caveat, Rub', fontWeight: 700, fontSize: 36, color: '#2a2018', transform: 'rotate(-2deg)' }}>Мама ❤️ · Атырау</div>
    </div>
    {/* его же ответ из кадра с часами */}
    <div style={{ position: 'absolute', left: 20, top: 440, display: 'flex', alignItems: 'center', gap: 12, transform: 'rotate(5deg)', whiteSpace: 'nowrap', opacity: clamp((lt - .3) * 3) }}>
      <div style={{ padding: '12px 20px', borderRadius: 24, background: '#2f7cf6', fontFamily: 'Int', fontWeight: 600, fontSize: 30, color: '#fff', boxShadow: '0 8px 20px rgba(0,0,0,.5)' }}>
        Перезвоню 👍 <span style={{ fontSize: 20, opacity: .8 }}>19:58 {fail ? '' : '✓'}</span></div>
      {fail && <div style={{ width: 44, height: 44, borderRadius: 22, background: '#e5383b', color: '#fff', fontFamily: 'Int', fontWeight: 900, fontSize: 30, textAlign: 'center', lineHeight: '44px', transform: `scale(${pf})` }}>!</div>}
    </div>
    <div style={{ position: 'absolute', left: 30, top: 520, transform: 'rotate(5deg)', fontFamily: 'JBM', fontWeight: 800, fontSize: 30, lineHeight: 1.3, color: "#ff8a8a", letterSpacing: 1, opacity: clamp((lt - 1.9) * 3), whiteSpace: 'nowrap', textShadow: '0 2px 6px #000' }}>не доставлено<br />≈2000 км · нет связи</div>
  </div>); };

// ── 23. ЛИСТОК: диктору передают бумагу, она сбивается; Бека: «Атырау?..» ──
/* V7d-2: «глитчи только после мамы» — эфир рвётся в Final (обрыв t5), окна = звуки в timeline (final) */
const FINAL_GL: [number, number, number][] = [[.58, .75, .4], [1.5, 1.76, .8], [2.02, 2.2, .7], [2.3, 2.9, 1]];
export const Paper: React.FC<ShotP> = ({ t, T }) => {
  const beka = tk('beka', T) || t > 4.0;
  // ТЗ: города на карте — по очереди, в такт словам диктора (Орал → Актобе → Атырау)
  const seq = [['Орал', 1.3], ['Актобе', 2.0], ['Атырау', 2.9]] as [string, number][]; const offL = ['Европа', 'Волгоград', ...seq.filter(([, a]) => t > a).map(([n]) => n)]; const hl = [...seq].reverse().find(([, a]) => t > a)?.[0];
  if (!beka) return (<TvBig t={t} z={lerp(1, 1.035, t / 4)}><Studio t={t} talk={tk('anchor', T)} expr={t > 1.2 ? 'worried' : 'neutral'} paper={ease(t, .1, 1.0)} look={[.4, .6]} wall={{ offList: offL, highlight: hl, labels: ['Орал', 'Актобе', 'Атырау', 'Алматы', 'Астана'] }} /><Lower t={t} ticker="ОБЕСТОЧЕНЫ: ОРАЛ · АКТОБЕ · АТЫРАУ · " /></TvBig>);
  return (<AbsoluteFill><Frame bg="#04060c" rim="#9fb8ff">
    <LiveBg t={t} />
    <ellipse cx={540} cy={500} rx={700} ry={500} fill="#5a7aff" opacity={.08 + .04 * Math.sin(t * 13)} />
    <Person who="beka" x={680} y={820} s={1.9} t={t} hx={-.15 + Math.sin(t * 3) * .03} tilt={4} expr={tk('beka', T) ? 'worried' : 'sad'} talk={tk('beka', T)} seed={3} look={[-.3, .55]} L={{ dark: .1, tv: .5 }} rimId="rimCold" />
  </Frame>
    <MamaCard t={t} a={4.2} />
  </AbsoluteFill>);
};

// ── 24. v8: диктор только констатирует факт — «В Атырау погас свет»; обрыв на полуслове ──
export const Final: React.FC<ShotP> = ({ t, T }) => (<TvBig t={t} z={lerp(1.0, 1.035, ease(t, 0, 3.5, io))} heads={false} glitch={FINAL_GL.reduce((m, [a, b, k]) => Math.max(m, k * win(t, a, a + .04) * (1 - win(t, b - .04, b))), 0)}><Studio t={t} talk={tk('anchor', T)} expr="worried" look={[0, 0]} wall={{ offList: ['Атырау', 'Орал', 'Актобе', 'Европа', 'Волгоград'], highlight: 'Атырау', labels: ['Атырау', 'Орал', 'Актобе', 'Алматы', 'Астана'] }} />

  <Lower t={t} title="АТЫРАУ БЕЗ СВЕТА" ticker="НЕТ СВЯЗИ С АТЫРАУ · ОБЕСТОЧЕНЫ ОРАЛ И АКТОБЕ · " /></TvBig>);

export const MAP_B: Record<string, React.FC<any>> = { trio: TrioSplit, stopped: Stopped, split: Split, jetCity: JetCity, eat: Eat, ripple: Ripple, under: Under, jet: Jet, shake: ShakeShot, window: WindowShot, feed: FeedShot, dchat: DChat, mama: Mama, tvOn: (p: ShotP) => <TvOn {...p} t={Math.max(0, p.t - TVON_LEAD)} /> /* V7e-2: хвост n19 на тёмном ТВ */, news: News, map: MapShot, line: LineShot, paper: Paper, final: Final };
