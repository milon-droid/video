// v20d (2026-12-15) «И так было по всему Казахстану» — города без наших героев. Отзыв пользователя:
// «Астана — Абу-Даби Плаза; мойщики сверху крупным планом, зумаут — они на самом верху и вылезти не могут, общим планом»;
// «Шымкент очень плоско и недетально»; «ещё пару-тройку городов». Каждый кадр: ночное небо, силуэт узнаваемого места
// (свет погас), луна даёт контровой, люди с телефонами — тёплые точки и лучи. Объём — градиенты, грани, дымка.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { RigDefs } from '../../s1/rig';
import { ShotP } from '../common2';
import { ease, lerp, clamp, handheld, hash } from '../kit';
import { VO_DUR } from '../vo-dur.mjs';
import { FDefs, Sky, Haze, Crowd, Fig, Car, Dog, Cat, Pigeons } from './street';
import { Foot } from '../../probe';
import { Sky2 } from './street2';
import { Orn, Dastarkhan } from '../../s1/tv';

export const KShot: React.FC<{ t: number; id: string; children: React.ReactNode; hh?: number }> = ({ t, id, children, hh = 2 }) => { const [hx, hy, hr] = handheld(t, hh, id);
  return <AbsoluteFill style={{ background: '#04060c' }}><svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ overflow: 'hidden' }}><RigDefs /><FDefs />
    <defs><radialGradient id="kGl"><stop offset="0" stopColor="#ffe6b0" stopOpacity=".9" /><stop offset="1" stopColor="#ffe6b0" stopOpacity="0" /></radialGradient>
      <radialGradient id="kVig" cx=".5" cy=".5" r=".75"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".7" /></radialGradient></defs>
    <g transform={`translate(${hx},${hy}) rotate(${hr} 540 960)`}>{children}</g>
    <rect width={1080} height={1920} fill="url(#kVig)" /></svg></AbsoluteFill>; };
// огоньки телефонов над толпой
const Phones: React.FC<{ y0: number; y1: number; n: number; t: number; seed: number; s?: number }> = ({ y0, y1, n, t, seed, s = 1 }) => <g>
  {Array.from({ length: n }, (_, i) => { const x = hash(i * 7 + seed) * 1080, y = lerp(y0, y1, hash(i * 3 + seed + 1)) - 4 * Math.sin(t * 2 + i), on = hash(i + seed * 3) > .35;
    return on ? <g key={i}><circle cx={x} cy={y} r={34 * s} fill="url(#kGl)" opacity={.5} /><circle cx={x} cy={y} r={3.4 * s} fill="#fff8e8" /></g> : null; })}</g>;
// окна-соты: тёмные, редкие свечи
const Wins: React.FC<{ x: number; y: number; w: number; h: number; cols: number; rows: number; seed: number; col?: string; lit?: number }> = ({ x, y, w, h, cols, rows, seed, col = '#0a0e18', lit = .03 }) => <g>
  {Array.from({ length: cols * rows }, (_, i) => { const c = i % cols, r = Math.floor(i / cols), L = hash(seed + i * 1.3) < lit;
    return <rect key={i} x={x + w * (c + .2) / cols} y={y + h * (r + .25) / rows} width={w * .6 / cols} height={h * .5 / rows} fill={L ? '#e8a850' : col} opacity={L ? .9 : .85} />; })}</g>;

// ── АСТАНА: Абу-Даби Плаза (главная башня ~311 м, отражающее стекло, полосы по двум граням, ниже — башни комплекса на общем подиуме).
// Начало — крупно люлька мойщиков у самой крыши; потом отъезд до общего плана: они на самом верху, город внизу без света.
const TOP = 150, BASE = 1760, TX0 = 470, TX1 = 640; // главная башня в мировых координатах общего плана
const CR = { x: 600, y: 232 }; // люлька
// 2026-12-18 автор: «дед держит фонарь в кулаке», «не наверх», «не так далеко» — фонарик как предмет рига (точка хвата = кулак),
// луч короткий, вниз от линзы
const TORCH = <g transform="scale(1.6)"><rect x={-9} y={-34} width={18} height={48} rx={6} fill="#e0a82a" stroke="#5a3a08" strokeWidth={2} /><rect x={-9} y={-20} width={18} height={6} fill="#1a1a1e" /><rect x={-13} y={12} width={26} height={13} rx={4} fill="#1a1a1e" stroke="#c8ccd4" strokeWidth={1.5} />{/* «будто и фонаря нет, только свет» — жёлтый рабочий фонарь, крупнее */}
  <ellipse cx={0} cy={25} rx={10} ry={4} fill="#f4f8ff" />
  <path d="M-10,26 L-70,200 L70,200 L10,26Z" fill="url(#asBeam)" style={{ mixBlendMode: 'screen' } as any} /><circle cx={0} cy={26} r={14} fill="#e8f0ff" opacity={.3} style={{ mixBlendMode: 'screen' } as any} /></g>;
export const KzAstana: React.FC<ShotP> = ({ t }) => { const k = ease(t, 2.3, 3.6); /* 2026-12-15: сначала крик крупно, после него отъезд, потом ~2 с общий план «это Астана» */ const S = Math.pow(10, 1 - k) * lerp(1, .82, k); const px = lerp(CR.x, 540, k), py = lerp(CR.y + 4, 860, k); /* 2026-12-18: общий план шире — видно город, снег и реку */ // в конце башня ниже плашки города — верх с люлькой виден
  const sw = Math.sin(t * 2.1) * 3;
  const faces = (x0: number, x1: number, top: number, cut: number, seed: number, main = false) => { const mid = x0 + (x1 - x0) * .62;
    return <g key={seed}>
      <path d={`M${x0},${BASE} L${x0},${top + cut} L${mid},${top} L${mid},${BASE}Z`} fill="url(#kGlassL)" />
      <path d={`M${mid},${BASE} L${mid},${top} L${x1},${top + cut * .6} L${x1},${BASE}Z`} fill="url(#kGlassR)" />
      {Array.from({ length: Math.floor((BASE - top) / (main ? 9 : 12)) }, (_, i) => { const y = top + cut + 6 + i * (main ? 9 : 12); return y < BASE ? <line key={i} x1={x0} y1={y} x2={x1} y2={y} stroke="#0a1224" strokeWidth={main ? 1.1 : 1.4} opacity={.8} /> : null; })}
      {Array.from({ length: main ? 14 : 8 }, (_, i) => { const x = x0 + (x1 - x0) * (i + .5) / (main ? 14 : 8); return <line key={'v' + i} x1={x} y1={top + cut} x2={x} y2={BASE} stroke="#0c1428" strokeWidth={.8} opacity={.6} />; })}
      {/* фирменные полосы по двум граням */}{main && [x0 + 6, x1 - 8].map(x => <rect key={x} x={x} y={top + 30} width={3} height={BASE - top - 30} fill="#8aa0c8" opacity={.35} />)}
      <path d={`M${mid},${top} L${mid},${BASE}`} stroke="#9ab4e0" strokeWidth={1.2} opacity={.45} />
      <Wins x={x0} y={top + cut + 20} w={x1 - x0} h={BASE - top - 60} cols={main ? 14 : 8} rows={main ? 150 : 90} seed={seed} col="#0c1426" lit={.004} />
    </g>; };
  return <KShot t={t} id="kast" hh={k < .1 ? 3 : 1.5}>
    <defs><linearGradient id="kGlassL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2a3c64" /><stop offset=".5" stopColor="#16213e" /><stop offset="1" stopColor="#0c1428" /></linearGradient>
      <linearGradient id="kGlassR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3c5288" /><stop offset="1" stopColor="#1c2848" /></linearGradient></defs>
    <g transform={`translate(540,960) scale(${S}) translate(${-px},${-py})`}>
      <Sky2 t={t} h={1500} clouds={false} dark />
      {/* 2026-12-18 правка автора «плоско»: по ночным фото Астаны — объёмные облака с кромкой от луны, два слоя города в дымке,
          узнаваемые силуэты (Хан Шатыр, «Северное сияние», «Изумрудный квартал», купол Акорды), снег на крышах и бульваре,
          голые деревья, замёрзший Есиль с дорожкой луны. Света нет: окна тёмные, Байтерек НЕ светится — шар только ловит луну. */}
      <defs><linearGradient id="asFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a3458" /><stop offset="1" stopColor="#1a2242" /></linearGradient>
        <linearGradient id="asNear" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0c1124" /><stop offset=".55" stopColor="#141c38" /><stop offset="1" stopColor="#1e2a4e" /></linearGradient>
        <linearGradient id="asSnow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a6890" /><stop offset="1" stopColor="#2a3458" /></linearGradient>
        <linearGradient id="asIce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a4878" /><stop offset="1" stopColor="#1e2848" /></linearGradient>
        <linearGradient id="btTrunk" x1="0" x2="1"><stop offset="0" stopColor="#0e1222" /><stop offset=".5" stopColor="#141a2e" /><stop offset=".85" stopColor="#1e2640" /><stop offset="1" stopColor="#2e3858" /></linearGradient>
        <radialGradient id="btDark" cx=".62" cy=".3" r=".8"><stop offset="0" stopColor="#4a4436" /><stop offset=".35" stopColor="#262118" /><stop offset="1" stopColor="#1a160e" /></radialGradient>
        <filter id="asBlur"><feGaussianBlur stdDeviation="10" /></filter></defs>
<g style={{ filter: 'brightness(.4) saturate(.55)' } as any}>{/* 2026-12-18 автор: «темнота эталонная в Байқоңыре, сделай таким же Астану» */}
      {/* облака (18.12, «плоские»): объёмные кучевые из фрактального шума — рельеф освещён луной справа сверху (feDiffuseLighting),
          два слоя с разной скоростью и масштабом для глубины, книзу тают в дымке у горизонта */}
      <defs>{[[0, '.0028 .0095', 11, 1.0], [1, '.0045 .016', 23, .8]].map(([k, bf, sd, o]: any) => <filter key={k} id={'asCl' + k} x="0" y="0" width="1" height="1">
        <feTurbulence type="fractalNoise" baseFrequency={bf} numOctaves={5} seed={sd} result="n" />
        <feColorMatrix in="n" type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4.2 0 0 0 -2.05`} result="a" />
        <feGaussianBlur in="a" stdDeviation={1.2} result="ab" />
        <feDiffuseLighting in="ab" surfaceScale={9} diffuseConstant={1.05} lightingColor="#8e9ccc" result="lit"><feDistantLight azimuth={-40} elevation={28} /></feDiffuseLighting>
        <feComposite in="lit" in2="ab" operator="in" result="c" />
        <feColorMatrix in="c" type="matrix" values={`.62 0 0 0 .02  0 .64 0 0 .03  0 0 .72 0 .07  0 0 0 ${o} 0`} /></filter>)}
        <linearGradient id="asClM" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stopColor="#fff" stopOpacity="0" /><stop offset=".3" stopColor="#fff" stopOpacity=".95" /><stop offset=".72" stopColor="#fff" stopOpacity=".5" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <mask id="asClMask" maskUnits="userSpaceOnUse" x="-300" y="0" width="1700" height="1300"><rect x={-300} y={0} width={1700} height={1300} fill="url(#asClM)" /></mask></defs>
      <g mask="url(#asClMask)">
        <g transform={`translate(${-t * 4},0)`}><rect x={-300} y={0} width={1800} height={1210} filter="url(#asCl0)" /></g>
        <g transform={`translate(${-t * 9},0)`}><rect x={-300} y={420} width={1800} height={760} filter="url(#asCl1)" /></g></g>
      {/* дальний слой города в дымке */}
      <g fill="url(#asFar)">
        <path d="M-200,1330 L-200,1250 L-140,1250 L-140,1200 L-60,1200 L-60,1270 L20,1270 L20,1330Z" />
        {/* «Северное сияние» — три волнистые башни */}{[0, 1, 2].map(i => <path key={i} d={`M${860 + i * 70},1330 L${860 + i * 70},${1060 + i * 40} Q${880 + i * 70},${1030 + i * 40} ${905 + i * 70},${1050 + i * 40} L${905 + i * 70},1330Z`} />)}
        {/* «Изумрудный квартал» — тонкие стеклянные башни */}{[[1080, 980], [1130, 1040], [1180, 1010]].map(([x, y], i) => <rect key={i} x={x} y={y} width={40} height={1330 - y} />)}
        {/* купол Акорды со шпилем */}<rect x={-40} y={1180} width={160} height={150} /><path d="M-10,1180 Q40,1100 90,1180Z" /><line x1={40} y1={1120} x2={40} y2={1060} stroke="#2a3458" strokeWidth={4} />
      </g>
      {/* Хан Шатыр — наклонный шатёр с сеткой тросов (справа, в дымке) */}
      <g><path d="M700,1340 Q760,1200 812,1090 Q860,1210 960,1340Z" fill="#202a4e" /><path d="M812,1090 Q860,1210 960,1340 L900,1340 Q850,1220 812,1090Z" fill="#2c3862" />
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M812,1090 Q${770 + i * 20},1220 ${715 + i * 38},1340`} stroke="#3a4878" strokeWidth={1.4} fill="none" opacity={.6} />)}
        <line x1={812} y1={1090} x2={818} y2={1030} stroke="#2a3458" strokeWidth={4} /><path d="M790,1110 Q812,1095 834,1110" stroke="#8a9ad0" strokeWidth={2} fill="none" opacity={.5} /></g>
      {/* ближний слой: жилые 10–15 этажей, грань к луне светлее, снег на крышах */}
      {[[-200, 1300, 150], [-40, 1260, 120], [700, 1330, 120], [960, 1290, 160], [1130, 1250, 120]].map(([x, y, w], i) => <g key={i}>
        <rect x={x} y={y} width={w} height={500} fill="url(#asNear)" /><rect x={x + w * .78} y={y} width={w * .22} height={500} fill="#2a3660" opacity={.6} />
        <Wins x={x} y={y + 14} w={w} h={240} cols={Math.round(w / 22)} rows={14} seed={90 + i} col="#0a0e1c" lit={.01} />
        <rect x={x - 3} y={y - 5} width={w + 6} height={7} rx={3} fill="#c8d4f0" opacity={.75} /></g>)}
      <Haze y0={1100} y1={1500} o={.4} />
      {/* Байтерек по фото: белый ствол-пучок, «крона» из лучей, внутри стеклянный шар — без подсветки, тёмный, с бликом луны */}
      <g transform="translate(200,1400) scale(1.45)">
        <path d="M-26,0 L-9,-330 L9,-330 L26,0Z" fill="url(#btTrunk)" />
        {Array.from({ length: 6 }, (_, i) => <line key={i} x1={-22 + i * 9} y1={0} x2={-8 + i * 3.2} y2={-330} stroke="#262c42" strokeWidth={1.2} opacity={.7} />)}
        {Array.from({ length: 13 }, (_, i) => { const a = -Math.PI / 2 + (i - 6) * .14; return <path key={i} d={`M0,-322 Q${Math.cos(a) * 30},${-350 + Math.sin(a) * 6} ${Math.cos(a) * 62},${-318 + Math.sin(a) * 110}`} stroke={i > 6 ? '#55607e' : '#2c3248'} strokeWidth={4} fill="none" />; })}
        <circle cx={0} cy={-392} r={38} fill="url(#btDark)" /><path d="M-38,-392 A38,12 0 0 0 38,-392" stroke="#2a2214" strokeWidth={1.4} fill="none" opacity={.8} />
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-38 + i * 19},-392 Q${-30 + i * 15},-412 ${-20 + i * 10},-428`} stroke="#2a2214" strokeWidth={.8} fill="none" opacity={.6} />)}
        <ellipse cx={14} cy={-408} rx={7} ry={4} fill="#dfe6f6" opacity={.55} />
        <rect x={-60} y={-6} width={120} height={10} fill="#3a4058" /><rect x={-64} y={-8} width={128} height={4} fill="#c8d4f0" opacity={.35} />
      </g>
      {/* комплекс: башни пониже на общем подиуме, главная по центру */}
      {/* по фото (Викисклад: AbuDhabiPlaza.jpg, Astana_-_190217): главная — тонкая синяя стеклянная, плоский верх с ажурной рамкой-короной,
          под верхом уступ; слева вплотную два стеклянных офисных корпуса ~40 % высоты; отель и жилой — низкие; вокруг 10–15-этажки, высоток нет */}
      {faces(780, 880, 1450, 0, 41)}{faces(690, 790, 1420, 0, 37)}
      {faces(300, 410, 1120, 0, 11)}{faces(380, 470, 1090, 0, 23)}
      {faces(TX0, TX1, TOP + 300, 0, 5, true)}{faces(TX0 + 34, TX1, TOP, 0, 6, true)}
      <rect x={TX1 - 40} y={TOP} width={22} height={BASE - TOP} fill="#9ab4e8" opacity={.12} /><rect x={TX1 - 30} y={TOP} width={6} height={BASE - TOP} fill="#dfe8ff" opacity={.12} />
      <rect x={TX0 + 34} y={TOP + 296} width={TX1 - TX0 - 34} height={6} fill="#8aa0c8" opacity={.5} /><rect x={TX0} y={TOP + 300} width={34} height={5} fill="#c8d4ec" opacity={.6} />
      {/* корона: ажурная рамка над плоской крышей */}<g stroke="#5a6478" strokeWidth={3} fill="none"><rect x={TX0 + 38} y={TOP - 56} width={TX1 - TX0 - 42} height={56} />
        {Array.from({ length: 7 }, (_, i) => <line key={i} x1={TX0 + 38 + i * (TX1 - TX0 - 42) / 6} y1={TOP - 56} x2={TX0 + 38 + i * (TX1 - TX0 - 42) / 6} y2={TOP} />)}</g>
      <g stroke="#6a7488" strokeWidth={2.2} fill="none"><path d={`M${CR.x - 30},${TOP + 2} L${CR.x - 30},${TOP - 14} L${CR.x + 46},${TOP - 14} L${CR.x + 46},${TOP + 20}`} /></g>
      {[CR.x - 18, CR.x + 22].map((x, i) => <line key={i} x1={x + (i ? 24 : -12)} y1={TOP - 12} x2={x + sw * .3} y2={CR.y - 10} stroke="#2a2e38" strokeWidth={.7} />)}
      </g>
      {/* люлька: перила, сетка, пол, двое машут — мир 1:10 от крупного плана */}
      <g transform={`translate(${CR.x},${CR.y}) rotate(${sw}) scale(.1)`}>
        <Fig who="g2" x={-110} y={-6} s={.3} t={t} seed={3} look={[0, .4]} dark={.45} arms={[undefined, { hand: [120, 330], pose: 'fist', hint: [1, .4], item: TORCH, itemRot: -90 }]} />
        {/* 2026-12-18 автор: «пускай светят фонарём, но не наверх» — дед светит фонариком вниз-наружу, на фасад под люлькой */}
        <defs><linearGradient id="asBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8f0ff" stopOpacity=".45" /><stop offset=".7" stopColor="#e8f0ff" stopOpacity=".08" /><stop offset="1" stopColor="#e8f0ff" stopOpacity="0" /></linearGradient></defs>
        {/* голова прямо; машет только говорящий, пока кричит. 2026-12-18 автор: «не дед говорит, а партнёр его» — кричит мойщик в кепке (wash), дед молчит */}
        {(() => { const on = ease(t, .1, .4) * (1 - ease(t, 2.9, 3.4)); const wv = Math.sin(t * 9) * 32 * on;
          return <Fig who="wash" x={110} y={-6} s={.3} t={t} seed={2} dark={.45} talk={t > .3 && t < 2.8} look={[0, 0]}
            arms={[undefined, { hand: [lerp(150, 230, on) + wv, lerp(330, -60, on)], pose: 'open_palm', hint: [1, .4] }]} />; })()}
        <rect x={-290} y={-150} width={580} height={10} fill="#9aa0aa" /><rect x={-290} y={-90} width={580} height={8} fill="#8a909a" />
        {[-290, -145, 0, 145, 282].map(x => <rect key={x} x={x} y={-150} width={8} height={160} fill="#8a909a" />)}
        {Array.from({ length: 24 }, (_, i) => <line key={i} x1={-290 + i * 25} y1={-90} x2={-290 + i * 25} y2={-40} stroke="#6a707a" strokeWidth={2} />)}
        <rect x={-296} y={-40} width={592} height={56} fill="#6a707a" /><rect x={-296} y={-40} width={592} height={10} fill="#b8bec8" /><rect x={-296} y={16} width={592} height={12} fill="#2a2e36" />
        {[-250, 250].map(x => <rect key={x} x={x - 20} y={-70} width={40} height={40} rx={6} fill="#c84a20" />)}
        </g>

<g style={{ filter: 'brightness(.4) saturate(.55)' } as any}>{/* 2026-12-18 автор: «темнота эталонная в Байқоңыре, сделай таким же Астану» */}
      {/* бульвар в снегу, голые деревья, замёрзший Есиль с лунной дорожкой */}
      <rect x={-200} y={1600} width={1500} height={170} fill="url(#asSnow)" /><path d="M-200,1640 L1300,1610 L1300,1660 L-200,1700Z" fill="url(#asIce)" />
      <path d="M800,1622 L860,1620 L840,1690 L780,1692Z" fill="#c8d4f0" opacity={.25} />
      {Array.from({ length: 18 }, (_, i) => { const x = -160 + i * 82 + hash(i) * 30, y = 1610 + hash(i + 3) * 12, h = 50 + hash(i + 5) * 30;
        return <g key={i} stroke="#0a0e1c" fill="none" strokeLinecap="round"><path d={`M${x},${y} L${x},${y - h}`} strokeWidth={3} />{[0, 1, 2, 3].map(k => <path key={k} d={`M${x},${y - h * (.4 + k * .15)} l${(k % 2 ? 1 : -1) * (14 - k * 2)},${-12 + k}`} strokeWidth={1.6} />)}</g>; })}
      </g>
      {/* подиум и площадь */}
      <rect x={200} y={1700} width={700} height={70} fill="#141a2c" /><rect x={-200} y={1770} width={1500} height={300} fill="#0c1020" />
      {/* 2026-12-18 автор «это че?» — огни телефонов толпы на площади не читались (размытые точки без людей), убраны */}
    </g>
    {/* снегопад (17 декабря, Астана) — поверх, мелкий, наискосок по ветру */}
    {Array.from({ length: 70 }, (_, i) => { const x = (hash(i) * 1200 + t * (60 + hash(i + 2) * 40)) % 1200 - 60, y = (hash(i + 7) * 2000 + t * (120 + hash(i + 4) * 90)) % 2000 - 40;
      return <circle key={i} cx={x} cy={y} r={1.5 + hash(i + 9) * 2.5} fill="#e8eeff" opacity={.35 + hash(i + 1) * .4} />; })}
  </KShot>; };

// v20e (отзыв: «почему на здания перешёл — лучше бытовые примеры, как терминал в Шымкенте»): Астана — здание с мойщиками,
// остальные города — бытовые сценки без наших героев. Шымкент — терминал (кадр серии term).

// ── ҚАРАҒАНДЫ: застряли в лифте — отсылка к «500 дней лета» (реф assets/ref-s2/smiths/kadry.jpg, просьба 2026-12-15:
// «повторим сцену… в точь в точь персонажей, коротко, макс 10 с, но чтобы было понятно»). Света нет с 20:03 — кабина встала,
// горит только аварийная лампа; Том слушает музыку с телефона (без сети играет), Саммер слышит её из наушников.
// Монтаж как в фильме: общий → Саммер прислушивается → «Обожаю The Smiths» → Том снимает наушник «Простите?» → «Говорю…».
export const LIFT_CUTS = [0, 1.6, 2.5, 3.8, 4.9, 8.1, 99]; // 2026-12-18: без пауз (правка автора), не ускоряя реплик
// 2026-12-15 v3 (отзыв): разговор — в едущем лифте при свете; после «…хороший вкус» общий план: Том смущается →
// свет гаснет → лифт резко встаёт, героев по инерции качает → музыка и гул лифта обрываются, в глазах ужас.
export const LIFT_OFF = .45; // 2026-12-18: свет гаснет почти сразу на общем — без паузы // от начала последнего плана
const VD = (id: string) => (VO_DUR as any)[id] ?? 1.2;
const LiftBox: React.FC<{ close?: number; on?: number; emg?: number; floor?: string }> = ({ close = 0, on = 0, emg = 1, floor = '– –' }) => <g>
  <defs><linearGradient id="kWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3A2414" /><stop offset=".5" stopColor="#5A3820" /><stop offset="1" stopColor="#32200F" /></linearGradient>
    <linearGradient id="kStrip" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5A5850" /><stop offset=".5" stopColor="#C8C4B8" /><stop offset="1" stopColor="#4A4840" /></linearGradient>
    <radialGradient id="kEmg" cx=".5" cy=".08" r=".9"><stop offset="0" stopColor="#ffd9a0" stopOpacity=".42" /><stop offset=".6" stopColor="#ffb870" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient></defs>
  <rect width={1080} height={1920} fill="url(#kWood)" />
  {/* как в фильме: тёмное дерево, две узкие стальные полосы; на крупном — одна, размытая */}
  {(close ? [150] : [250, 800]).map((x, i) => <rect key={i} x={x} y={0} width={close ? 90 : 46} height={1920} fill="url(#kStrip)" opacity={close ? .45 : .7} filter={close ? 'blur(6px)' : undefined} />)}
  {Array.from({ length: 9 }, (_, i) => <path key={'g' + i} d={`M${i * 130 + 20},0 Q${i * 130 + 50},960 ${i * 130 + 10},1920`} stroke="#1E1208" strokeWidth={3} opacity={.25} fill="none" />)}
  {!close && <><path d="M0,0 L1080,0 L1080,130 L0,130Z" fill="#1A120C" /><rect x={470} y={40} width={140} height={44} rx={6} fill="#0A0806" /><text x={540} y={72} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={28} fill={on > .5 ? '#ff5a3a' : '#3A1A14'}>{floor}</text>
    <rect x={0} y={1180} width={1080} height={18} rx={9} fill="#B8B4A8" /><rect x={0} y={1180} width={1080} height={6} fill="#F0ECE0" opacity={.5} />
    <path d="M0,1700 L1080,1700 L1080,1920 L0,1920Z" fill="#1E1610" /></>}
  {/* аварийная лампа под потолком — тёплый тусклый свет сверху */}
  {/* свет: потолочная лампа (on) → темнота → аварийная лампа (emg) */}
  {!close && <rect x={380} y={0} width={320} height={22} fill={on > .5 ? '#fff4dc' : '#2a2420'} />}
  <rect width={1080} height={1920} fill="#000" opacity={(1 - on) * .74} />
  <rect width={1080} height={1920} fill="url(#kEmg)" opacity={Math.max(on * .6, emg)} style={{ mixBlendMode: 'screen' } as any} />
</g>;
export const KzLift: React.FC<ShotP> = ({ t }) => { const c = LIFT_CUTS; const sh = c.findIndex((x, i) => t >= x && t < (c[i + 1] ?? 99)); const lt = t - c[Math.max(0, sh)];
  const SUM = (p: any) => <Fig who="sum" x={540} y={3450} s={2.6} t={t} seed={11} dark={.15} {...p} />;
  return <KShot t={t} id={'klift' + sh} hh={1.2}>
    {sh <= 0 && <g>{/* общий: едут при свете; Том в наушниках в телефоне, Саммер смотрит перед собой, потом на него */}
      <LiftBox on={1} emg={0} floor={t < 1.2 ? '4' : '5'} />
      <Fig who="sum" x={750} y={1840} s={.92} t={t} yaw={-10} seed={11} dark={.2} look={[-ease(t, 1.2, 1.7) * .7, -.1]} arms={[{ hand: [-40, 560], pose: 'relaxed' }, { hand: [60, 600], pose: 'relaxed' }]} />
      <Fig who="tom" x={330} y={1860} s={.96} t={t} yaw={10} seed={12} dark={.2} look={[0, .5]} phone={1} noTorch hx={Math.sin(t * 6.7) * .05} />
    </g>}
    {sh === 1 && <g><LiftBox close={1} on={1} emg={0} />{/* музыка из наушников — ноты справа, откуда он стоит */}
      {[0, 1, 2].map(i => { const k = ((lt * .7 + i / 3) % 1); return <text key={i} x={20 + k * 260} y={700 + i * 120 - k * 80} fontSize={70} fill="#ffe6b0" opacity={Math.sin(k * Math.PI) * .7} fontFamily="Int">{i % 2 ? '♫' : '♪'}</text>; })}
      {SUM({ expr: 'neutral', look: [lerp(0, -.7, ease(lt, .4, .8)), -.05] })}</g>}
    {sh === 2 && <g><LiftBox close={1} on={1} emg={0} />{SUM({ expr: 'smile', talk: lt > .15 && lt < .15 + VD('sm1'), look: [-.7, 0], hx: -.25 })}</g>}
    {sh === 3 && <g>{/* Том снимает наушник: «Простите?» */}
      <LiftBox close={1} on={1} emg={0} /><Fig who="tom" x={600} y={3200} s={2.3} t={t} seed={12} dark={.15} expr="focus" talk={lt > .3 && lt < .3 + VD('tm1')} look={[.7, 0]} hx={.25}
        bs={{ phonesNeck: ease(lt, .3, .7) }} arms={[undefined, { hand: [lerp(lerp(150, 172, ease(lt, 0, .28)), 168, ease(lt, .3, .7)), lerp(lerp(420, 20, ease(lt, 0, .28)), 196, ease(lt, .3, .7)) + ease(lt, .8, 1.05) * 220], pose: 'fist', view: 'back', hint: [.35, 1] }]} /* 2026-12-18: кисть на правой чашке ведёт её вниз до воротника и отпускает */ /* 2026-12-17 P0: кисть держит чашку наушника, локоть вниз — рука не уходит за кадр и не проходит сквозь наушник */ /></g>}
    {sh === 4 && <g><LiftBox close={1} on={1} emg={0} />{SUM({ expr: 'smile', talk: lt > .15 && lt < .15 + VD('sm2'), look: [-.7, 0], hx: -.25 })}</g>}
    {sh >= 5 && (() => { const off = LIFT_OFF; const fl = lt < off ? 1 : lt < off + .22 ? (Math.floor(lt * 30) % 3 ? 0 : 1) : 0;
      const j = lt - off - .22; const box = j > 0 && j < .6 ? Math.sin(j * 38) * 16 * (1 - j / .6) : 0; // кабину дёрнуло
      const iner = j > .04 ? -34 * Math.exp(-(j - .04) * 5) * Math.cos((j - .04) * 12) : 0; // тела по инерции: вверх и назад
      const emg = 0; /* 2026-12-18: аварийная лампа не включается — читалось как «свет снова дали» */ const fear = j > .1;
      return <g transform={`translate(0,${box})`}>{/* общий: Том смущён (румянец, взгляд вниз, рука на затылке), Саммер улыбается ему */}
        <LiftBox on={fl} emg={emg} floor={fl ? '6' : '– –'} />
        <g transform={`translate(0,${iner})`}><Fig who="sum" x={750} y={1840} s={.92} t={t} yaw={-10} seed={11} dark={.2} lean={iner * .15}
          expr={fear ? 'shock' : 'smile'} look={fear ? [lerp(-.6, .2, ease(j, .1, .5)), -.7] : [-.7, 0]}
          arms={fear ? [{ hand: [-112, 300], pose: 'fist', hint: [-.3, 1] }, { hand: [60, 600], pose: 'relaxed' }] : [{ hand: [-40, 560], pose: 'relaxed' }, { hand: [60, 600], pose: 'relaxed' }]} /></g>
        <g transform={`translate(0,${iner * 1.15})`}><Fig who="tom" x={330} y={1860} s={.96} t={t} yaw={10} seed={12} dark={.2} lean={iner * .18} noTorch phone={fear ? 1 : 0}
          expr={fear ? 'shock' : 'smile'} bs={fear ? { phonesNeck: 1 } : { blush: ease(lt, 0, .5), phonesNeck: 1 }} look={fear ? [lerp(.5, -.1, ease(j, .1, .6)), -.7] : [.3, .6]}
          arms={fear ? [undefined, { hand: [122, 310], pose: 'fist', hint: [.3, 1] }] : [{ hand: [-70, 110], pose: 'open_palm', hint: [-1, -.3], behind: true } as any, { hand: [60, 600], pose: 'relaxed' }]} /></g>
      </g>; })()}
  </KShot>; };

// ── ТҮРКІСТАН: кухня при свече — газ горит, мама мешает в казане, сын делает уроки под фонариком телефона, холодильник открыт и тёмный
export const KzKitchen: React.FC<ShotP> = ({ t }) => { const fl = Math.sin(t * 13) * .5 + Math.sin(t * 7.3) * .5;
  return <KShot t={t} id="kkit" hh={1.5}>
    <defs><radialGradient id="kCand" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffc870" stopOpacity=".55" /><stop offset="1" stopColor="#ffc870" stopOpacity="0" /></radialGradient>
      <linearGradient id="kWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e1814" /><stop offset="1" stopColor="#2e241a" /></linearGradient>
      <linearGradient id="kFr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d8d8d0" /><stop offset="1" stopColor="#8a8a84" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#kWall)" />
    {/* плитка-фартук */}{Array.from({ length: 6 }, (_, r) => Array.from({ length: 9 }, (_, c) => <rect key={r + '-' + c} x={c * 120 + (r % 2) * 60 - 60} y={760 + r * 60} width={116} height={56} fill="#3a3024" stroke="#1a140e" strokeWidth={3} />))}
    {/* окно с ночью */}<rect x={80} y={300} width={300} height={360} fill="#0a1228" stroke="#6a5a44" strokeWidth={16} /><line x1={230} y1={300} x2={230} y2={660} stroke="#6a5a44" strokeWidth={10} />
    <circle cx={300} cy={380} r={22} fill="#e8ecf4" opacity={.8} />{[[110, 520, 80, 140], [200, 560, 60, 100]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} fill="#141c30" />)}
    {/* часы на стене встали */}<circle cx={560} cy={420} r={70} fill="#e8e0d0" opacity={.8} /><line x1={560} y1={420} x2={560} y2={372} stroke="#1a1a1a" strokeWidth={6} /><line x1={560} y1={420} x2={598} y2={430} stroke="#1a1a1a" strokeWidth={5} />
    {/* холодильник открыт — внутри темно, тает */}<g transform="translate(-20,0)"><rect x={820} y={300} width={260} height={900} rx={18} fill="url(#kFr)" /><rect x={840} y={330} width={220} height={840} fill="#181a1c" />
    {[520, 720, 920].map(y => <rect key={y} x={840} y={y} width={220} height={6} fill="#3a3c40" />)}<rect x={860} y={460} width={50} height={60} fill="#e8e0c8" opacity={.5} /><path d="M960,1170 q4,20 0,40" stroke="#8ab0d0" strokeWidth={4} opacity={.5} /></g>
    {/* плита: синие язычки газа, казан с паром */}<rect x={420} y={1120} width={380} height={420} fill="#c8c4bc" /><rect x={420} y={1120} width={380} height={20} fill="#e8e4dc" />
    {Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return <path key={i} d={`M${610 + Math.cos(a) * 60},1112 q${Math.cos(a) * 6},-${22 + fl * 6} ${Math.cos(a) * 12},-6`} fill="#4a8aff" opacity={.85} />; })}
    <path d="M480,1000 Q480,1110 610,1110 Q740,1110 740,1000Z" fill="#2a2a2e" /><ellipse cx={610} cy={1000} rx={130} ry={24} fill="#3a3a40" /><ellipse cx={610} cy={1000} rx={110} ry={16} fill="#6a5030" />
    {[0, 1, 2].map(i => <path key={i} d={`M${580 + i * 30},${980 - ((t * 120 + i * 60) % 200)} q-20,-40 0,-80`} stroke="#d8d8e0" strokeWidth={10} fill="none" opacity={.25 * (1 - ((t * 120 + i * 60) % 200) / 200)} strokeLinecap="round" />)}
    <Fig who="c1" x={890} y={1700} s={.66} t={t} yaw={-50} seed={91} dark={.3} look={[-.4, .3]} arms={[{ hand: [-300, 280], pose: 'fist', hint: [-1, .3] }]} />
    {/* стол: свеча, тетрадь, телефон-фонарик, сын пишет */}<rect x={-40} y={1450} width={560} height={40} fill="#5a3a22" /><rect x={-40} y={1490} width={560} height={500} fill="#2a1a10" />
    <Fig who="kid" x={200} y={1760} s={.7} t={t} yaw={30} seed={92} dark={.3} look={[.2, .5]} arms={[{ hand: [150, 300], pose: 'pinch', hint: [1, .3] }]} />
    <g transform="translate(260,1440) skewX(-20)"><rect x={-90} y={-20} width={180} height={24} fill="#f4f0e4" /><line x1={0} y1={-20} x2={0} y2={4} stroke="#c8c0b0" strokeWidth={3} />{[-70, -40, 20, 50].map(x => <line key={x} x1={x} y1={-10} x2={x + 25} y2={-10} stroke="#3a4a8a" strokeWidth={2} />)}</g>
    <rect x={410} y={1420} width={30} height={60} rx={4} fill="#1a1a1e" transform="rotate(-70 425 1450)" /><circle cx={420} cy={1430} r={150} fill="url(#kCand)" />
    <g transform="translate(90,1400)"><rect x={-14} y={0} width={28} height={50} fill="#f0e8d8" /><ellipse cx={0} cy={-14} rx={8} ry={18 + fl * 3} fill="#ffcc60" /><ellipse cx={0} cy={-10} rx={4} ry={9} fill="#fff4d0" /><circle cx={0} cy={-10} r={260} fill="url(#kCand)" /></g>
  </KShot>; };

// ── ПАВЛОДАР: заправка встала — колонки тёмные, на колонке листок «НЕ РАБОТАЕТ», очередь машин светит фарами, водители вышли
export const KzFuel: React.FC<ShotP> = ({ t }) => { const z = 1 + .04 * t;
  return <KShot t={t} id="kfuel"><g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
    <Sky2 t={t} h={1100} />
    <rect x={-100} y={1000} width={1280} height={1000} fill="#14161c" />{Array.from({ length: 10 }, (_, i) => <line key={i} x1={-100} y1={1010 + i * i * 10} x2={1180} y2={1010 + i * i * 10} stroke="#1c1e26" strokeWidth={3} />)}
    {/* навес АЗС: тёмный короб, вывеска без подсветки */}<rect x={-40} y={520} width={1160} height={120} fill="#22252e" /><rect x={-40} y={520} width={1160} height={14} fill="#3a3e4a" />
    <rect x={120} y={548} width={420} height={70} fill="#1a1c22" /><text x={330} y={598} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={52} fill="#3a4a3a" letterSpacing={8}>АЗС</text>
    {[640, 760, 880, 1000].map(x => <rect key={x} x={x} y={560} width={80} height={46} rx={6} fill="#1a1c22" />)}
    {[160, 900].map(x => <rect key={x} x={x} y={640} width={40} height={420} fill="#2a2d36" />)}
    {/* колонки */}{[300, 700].map((x, i) => <g key={x}><rect x={x - 70} y={760} width={140} height={300} rx={10} fill="#c8ccd4" /><rect x={x - 70} y={760} width={140} height={40} rx={10} fill="#2a8a4a" />
      <rect x={x - 50} y={820} width={100} height={70} rx={4} fill="#0a0c10" /><rect x={x - 46} y={824} width={92} height={62} fill="#101418" />
      <path d={`M${x + 70},880 q50,10 40,90`} stroke="#1a1a1e" strokeWidth={8} fill="none" /><rect x={x + 96} y={960} width={20} height={40} rx={4} fill="#1a1a1e" />
      {i === 0 && <g transform={`translate(${x},940) rotate(-4)`}><rect x={-56} y={-30} width={112} height={60} fill="#f4f0e4" /><text x={0} y={-4} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={16} fill="#c8302a">НЕ</text><text x={0} y={16} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={16} fill="#c8302a">РАБОТАЕТ</text></g>}</g>)}
    {/* очередь машин с фарами, водители вышли */}
    <Car x={980} y={1180} s={.55} dir={-1} t={t} kind="suv" col="#2a2c34" beam={1} />
    <Car x={560} y={1330} s={.75} dir={-1} t={t} col="#c8c8cc" beam={1} />
    <Fig who="c3" x={360} y={1420} s={.46} t={t} yaw={30} seed={95} dark={.6} phone={1} talk />
    <Fig who="g5" x={780} y={1460} s={.5} t={t} yaw={-30} seed={96} dark={.6} arms={[{ hand: [-120, 260], pose: 'open_palm', hint: [-1, .2] }, { hand: [120, 260], pose: 'open_palm', hint: [1, .2] }]} />
    {/* v20f (просьба: «собак в Павлодар перенеси»): собаки лают на людей в очереди, голуби срываются с навеса */}
    <Pigeons t={t} t0={.5} x={520} y={540} n={12} s={.8} />
    <Car x={300} y={1640} s={1.05} dir={-1} t={t} kind="taxi" beam={1} />
    <Dog x={560} y={1700} s={1.3} t={t} bark={1} col="#8a6a44" /><Dog x={340} y={1830} s={1.1} t={t + .3} bark={1} col="#d8d0c0" />
    <Fig who="c2" x={820} y={1800} s={.7} t={t} yaw={-20} seed={97} dark={.7} phone={1} />
  </g></KShot>; };

// ── ПАВЛОДАР v20g (просьба: «оставь задумку с собачками и кошками и их хозяевами; фон без машин и АЗС — просто дома, с перспективой»):
// двор между панельками, точка схода в глубине; собака рвётся с поводка на кошку на лавке, хозяин тянет; женщина прижимает кошку к себе;
// вторая собака лает; в окнах кое-где свечи
const VP = { x: 540, y: 880 };
const persp = (x: number, y: number, k: number) => [VP.x + (x - VP.x) * k, VP.y + (y - VP.y) * k]; // k=1 у камеры, →0 к горизонту
export const KzPets: React.FC<ShotP> = ({ t }) => { const z = 1 + .04 * t; const pull = Math.sin(t * 9) * 8;
  const side = (L: boolean) => { const x0 = L ? -260 : 1340; const out: React.ReactNode[] = []; const K = [1, .2]; const top = -300, bot = 1560;
    const P = (k: number, y: number) => persp(x0, y, k);
    const [a1, a2, a3, a4] = [P(K[0], top), P(K[1], top), P(K[1], bot), P(K[0], bot)];
    out.push(<path key="f" d={`M${a1[0]},${a1[1]} L${a2[0]},${a2[1]} L${a3[0]},${a3[1]} L${a4[0]},${a4[1]}Z`} fill={L ? 'url(#kPnL)' : 'url(#kPnR)'} />);
    const cols = 9, rows = 12;
    for (let c = 0; c < cols; c++) { const ka = lerp(K[0], K[1], Math.pow((c + .2) / cols, .55)), kb = lerp(K[0], K[1], Math.pow((c + .8) / cols, .55));
      for (let r = 0; r < rows; r++) { const ya = top + (bot - top) * (r + .25) / rows, yb = top + (bot - top) * (r + .7) / rows; const lit = hash(c * 13 + r * 7 + (L ? 1 : 5)) > .93;
        const p1 = persp(x0, ya, ka), p2 = persp(x0, ya, kb), p3 = persp(x0, yb, kb), p4 = persp(x0, yb, ka);
        out.push(<path key={c + '-' + r} d={`M${p1[0]},${p1[1]} L${p2[0]},${p2[1]} L${p3[0]},${p3[1]} L${p4[0]},${p4[1]}Z`} fill={lit ? '#e8a850' : '#0a0e1a'} opacity={lit ? .85 : .9} />);
        if (c % 3 === 1) { const b1 = persp(x0, yb + 6, ka), b2 = persp(x0, yb + 6, kb); out.push(<line key={'b' + c + '-' + r} x1={b1[0]} y1={b1[1]} x2={b2[0]} y2={b2[1]} stroke="#2a3044" strokeWidth={Math.max(1, 8 * ka)} />); } } }
    for (let r = 1; r < rows; r++) { const y = top + (bot - top) * r / rows; const q1 = persp(x0, y, K[0]), q2 = persp(x0, y, K[1]); out.push(<line key={'s' + r} x1={q1[0]} y1={q1[1]} x2={q2[0]} y2={q2[1]} stroke="#1a2032" strokeWidth={2} opacity={.6} />); }
    return <g>{out}</g>; };
  return <KShot t={t} id="kpets"><g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
    <defs><linearGradient id="kPnL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3a4058" /><stop offset="1" stopColor="#1e2234" /></linearGradient>
      <linearGradient id="kPnR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#2a2e40" /><stop offset="1" stopColor="#181c2a" /></linearGradient>
      <linearGradient id="kYard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141820" /><stop offset="1" stopColor="#22242a" /></linearGradient></defs>
    <Sky2 t={t} h={1000} />
    {/* дом в торце двора */}<rect x={380} y={560} width={320} height={420} fill="#232838" /><Wins x={380} y={580} w={320} h={380} cols={8} rows={9} seed={77} lit={.06} />
    {/* земля двора: перспективные швы плитки */}<path d={`M-200,1960 L${VP.x - 40},980 L${VP.x + 40},980 L1280,1960Z`} fill="url(#kYard)" />
    {Array.from({ length: 9 }, (_, i) => { const x = -200 + i * 185; return <line key={i} x1={x} y1={1960} x2={VP.x - 40 + i * 10} y2={980} stroke="#2a2c34" strokeWidth={2} />; })}
    {Array.from({ length: 10 }, (_, i) => { const y = 980 + Math.pow(i / 9, 2) * 980; return <line key={'h' + i} x1={-200} y1={y} x2={1280} y2={y} stroke="#2a2c34" strokeWidth={2} opacity={.7} />; })}
    {side(true)}{side(false)}
    {/* голое дерево и лавка у подъезда */}<g stroke="#0a0c12" strokeLinecap="round" fill="none"><path d="M860,1300 L870,820" strokeWidth={18} />{[[870, 980, 960, 880], [866, 900, 790, 820], [868, 1050, 960, 1000], [870, 860, 930, 780]].map(([a, b, c, d], i) => <path key={i} d={`M${a},${b} Q${(a + c) / 2},${b - 30} ${c},${d}`} strokeWidth={7} />)}</g>
    <g transform="translate(650,1290)"><rect x={-160} y={-10} width={320} height={20} rx={6} fill="#5a3a24" /><rect x={-160} y={-60} width={320} height={16} rx={6} fill="#6a4a2e" />{[-140, 140].map(x => <rect key={x} x={x - 6} y={-60} width={12} height={110} fill="#2a2c34" />)}</g>
    <Cat x={700} y={1280} s={1.3} t={t} dir={-1} />
    <Haze y0={900} y1={1300} o={.3} />
    {/* хозяева и питомцы */}
    <Fig who="g5" x={880} y={1640} s={.62} t={t} yaw={-35} seed={101} dark={.35} expr="worried" look={[-.3, .1]} arms={[{ hand: [-40, 430], pose: 'relaxed', view: 'back', hint: [-1, .5] }, { hand: [40, 450], pose: 'relaxed', view: 'back', hint: [1, .5] }]} />
    <Cat x={884} y={1262} s={1.05} t={t} dir={-1} />{/* кошка на руках у хозяйки, прижата к груди */}
    <Fig who="c3" x={260} y={1760} s={.74} t={t} yaw={30} lean={-8} seed={102} dark={.35} expr="annoyed" talk arms={[{ hand: [150, 520], pose: 'fist', hint: [1, .3] }]} />
    <path d={`M${260 + 150 * .74},${1760 - 520 * .74 + 6} Q${420},${1520 + pull} ${470 + pull},${1660}`} stroke="#c8302a" strokeWidth={5} fill="none" />
    <Dog x={520} y={1700} s={1.35} t={t} bark={1} col="#8a6a44" />
    <Dog x={420} y={1830} s={1.05} t={t + .3} bark={1} col="#d8d0c0" />
    <Phones y0={1150} y1={1250} n={6} t={t} seed={33} />
  </g></KShot>; };

// ══ 2026-12-15 (просьба: «Павлодар — парк и прогулка хозяина и пса, когда света нет — паника пса»; «Түркістан поменять полностью»)
// Порядок связки: Алматы → Астана → Шымкент → Павлодар → Туркестан → Караганда (лифт) → Запад.

// пёс с паникой: p=0 — бодро трусит (хвост вверх, уши торчком), p=1 — присел, хвост поджат, уши прижаты, дрожит, белки глаз
const PDog: React.FC<{ x: number; y: number; s?: number; t: number; dir?: 1 | -1; col?: string; p: number; trot?: number; shine?: number; whine?: number; rear?: number }> =
  ({ x, y, s = 1, t, dir = 1, col = '#c8964a', p, trot = 0, shine = 0, whine = 0, rear = 0 }) => {
  const tr = Math.sin(t * 55) * 4 * p; const low = 28 * p; const st = Math.sin(t * 11) * 9 * trot; const bob = Math.abs(Math.sin(t * 11)) * 5 * trot;
  const tail = p < .5 ? `M-95,-115 q-30,${-40 - Math.sin(t * 16) * 18} -10,${-80}` : `M-92,-90 q-10,40 30,${60 - low}`; // вверх и виляет / поджат между лап
  const dark = '#5a3a1e';
  return <g transform={`translate(${x + tr},${y - bob}) scale(${s * dir},${s})`}><Foot n="dog" x={0} y={0} /><ellipse cx={0} cy={4} rx={110} ry={12} fill="#000" opacity={.45} />
    <g transform={`rotate(${-38 * rear} -60 0)`}>{/* встал на задние лапы — передние на ногу хозяина */}
    {[-70, -45, 50, 75].map((lx, i) => <path key={i} d={`M${lx},${-70 + low} L${lx + (i % 2 ? st : -st) + (i < 2 ? -10 : 10) * p},0`} stroke={i % 2 ? dark : col} strokeWidth={16} strokeLinecap="round" />)}
    <g transform={`translate(0,${low})`}>
      <path d={tail} stroke={col} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M-95,-110 Q-100,-60 -60,-55 L70,-55 Q100,-60 100,-100 Q90,-130 40,-128 L-60,-128 Q-90,-128 -95,-110Z" fill={col} />
      <path d="M-80,-70 Q0,-50 80,-70" stroke={dark} strokeWidth={10} fill="none" opacity={.35} />
      <rect x={70} y={-128} width={16} height={46} rx={6} fill="#c8302a" transform="rotate(-12 78 -105)" />{/* ошейник */}
      <g transform={`translate(95,-120) rotate(${20 * p})`}><path d="M-10,-10 Q10,-60 60,-40 L90,-20 Q95,0 70,5 L10,10Z" fill={col} />
        {p < .5 ? <path d="M5,-40 l-10,-40 l30,25z" fill={dark} /> : <path d="M2,-38 q-40,-4 -52,16 q30,-2 48,-6z" fill={dark} />}{/* ухо торчком / прижато назад */}
        <circle cx={50} cy={-28} r={5 + 4 * p} fill="#f4f0e8" opacity={p} /><circle cx={50 + 2 * p} cy={-28} r={5} fill="#0a0a0a" />
        {shine > 0 && <circle cx={51} cy={-29} r={4} fill="#d8ffb0" opacity={shine} />}
        <circle cx={92} cy={-18} r={7} fill="#0a0a0a" />
        {whine > 0 && <path d="M70,5 q12,6 20,2" stroke="#1a0a0a" strokeWidth={4} fill="none" />}</g></g>
      {/* скулёж: короткие дуги у морды */}
      {whine > 0 && [0, 1].map(i => { const k = (t * 2.2 + i * .5) % 1; return <path key={i} d={`M${190 + k * 40},${-160 - k * 30} q14,-14 0,-30`} stroke="#e8e4dc" strokeWidth={5} fill="none" opacity={whine * (1 - k) * .8} strokeLinecap="round" />; })}
    </g></g>; };

// берёза: белый ствол с чёрными чёрточками, голые ветки (декабрь)
const Birch: React.FC<{ x: number; base: number; s: number; t: number; seed: number }> = ({ x, base, s, t, seed }) => { const h = 980 * s, sw = Math.sin(t * .9 + seed) * 3 * s;
  return <g><Foot n="tree" x={x} y={base} />
    <path d={`M${x - 20 * s},${base} L${x - 8 * s},${base - h} L${x + 8 * s},${base - h} L${x + 20 * s},${base}Z`} fill="#cfd2d6" />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={x - (16 - i * 1.2) * s} y={base - h * (.08 + i * .1) - 6 * s} width={(10 + hash(seed + i) * 14) * s} height={6 * s} fill="#1a1c22" transform={`translate(${hash(seed * 3 + i) * 6 * s},0)`} />)}
    <g stroke="#2a2830" strokeLinecap="round" fill="none">{Array.from({ length: 14 }, (_, k) => { const y0 = base - h * (.4 + k * .042), L = (120 + hash(seed + k * 7) * 160) * s, d = k % 2 ? 1 : -1;
      return <path key={k} d={`M${x},${y0} q${d * L * .5},${-L * .2} ${d * L + sw},${L * .35}`} strokeWidth={5 * s} />; })}</g></g>; };

// ── ПАВЛОДАР: вечерний парк, аллея берёз с фонарями. Хозяин гуляет с псом → фонари гаснут цепочкой (дальние первыми) →
// пёс в панике: крутится, жмётся, тянет назад, скулит; хозяин успокаивает и светит телефоном
export const PARK_OFF = 1.25;
export const KzPark: React.FC<ShotP> = ({ t }) => { const z = 1 + .035 * t; const off = PARK_OFF;
  const PV = { x: 540, y: 930 }; const pp = (x: number, y: number, k: number) => [PV.x + (x - PV.x) * k, PV.y + (y - PV.y) * k];
  const D = [.9, .6, .42, .3, .22, .16]; // глубины фонарей и деревьев
  const lampOn = (i: number) => { const tO = off + (D.length - 1 - i) * .05; if (t < tO - .18) return 1; if (t < tO) return Math.sin(t * 90 + i) > 0 ? 1 : .25; return 0; }; // дальние гаснут первыми, перед этим мигают
  const dk = ease(t, off, off + .35); // общая темнота
  const walkOn = t < off + .1; const oy = lerp(1540, 1610, clamp(t / off)); const os = lerp(.6, .64, clamp(t / off));
  const p = ease(t, off + .15, off + .45); // паника пса
  const spin = t > off + .2 && t < off + 1.1 ? (Math.floor((t - off) * 5) % 2 ? -1 : 1) : t >= off + 1.1 ? -1 : 1; // крутится на месте, потом мордой к хозяину
  const back = ease(t, off + 1.1, off + 1.5); // потом жмётся к хозяину
  const rear = ease(t, off + 1.5, off + 1.75); // и встаёт лапами ему на ногу — «возьми на руки»
  const torch = ease(t, off + .7, off + .9);
  const dx = lerp(lerp(700, 720, clamp(t / off)), 585, back), dy = lerp(oy + 60, oy + 110, back); const ds = 1.2;
  const hand = [400 + 150 * os, oy - 470 * os]; const collar = [dx + 95 * ds * spin, dy - 115 * ds + 28 * p * ds];
  const tight = back < .2 && t > off + .2 && spin < 0; // рвётся в сторону — натянут; прижался к хозяину — провис
  const ph = [400 - 70 * os, oy - 640 * os]; // телефон в левой руке
  return <KShot t={t} id="kpark"><g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
    <defs><radialGradient id="kPool" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffd890" stopOpacity=".55" /><stop offset="1" stopColor="#ffd890" stopOpacity="0" /></radialGradient>
      <linearGradient id="kLawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#10161a" /><stop offset="1" stopColor="#1c2420" /></linearGradient>
      <linearGradient id="kAlley" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2a2e" /><stop offset="1" stopColor="#4a4642" /></linearGradient>
      <linearGradient id="kTorch2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f8ff" stopOpacity=".55" /><stop offset="1" stopColor="#f4f8ff" stopOpacity="0" /></linearGradient></defs>
    <Sky2 t={t} h={1000} />
    {/* дальние панельки за парком: окна гаснут вместе с фонарями */}
    {[[120, 640, 260, 300], [380, 700, 180, 240], [700, 620, 280, 320]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill="#1a1e2a" /><Wins x={x} y={y + 10} w={w} h={h - 20} cols={7} rows={8} seed={200 + i} lit={lerp(.35, .03, dk)} /></g>)}
    <path d="M-200,930 L1280,930 L1280,1960 L-200,1960Z" fill="url(#kLawn)" />
    {/* аллея в перспективу + плитка */}<path d={`M-60,1960 L${PV.x - 24},${PV.y} L${PV.x + 24},${PV.y} L1140,1960Z`} fill="url(#kAlley)" />
    {Array.from({ length: 12 }, (_, i) => { const y = PV.y + Math.pow((i + 1) / 12, 2.2) * 1030; const w = (y - PV.y) / 1030; return <line key={i} x1={PV.x - 24 - (PV.x + 36) * w} y1={y} x2={PV.x + 24 + (1140 - PV.x - 24) * w} y2={y} stroke="#1e1e22" strokeWidth={2 + 3 * w} opacity={.6} />; })}
    {/* поребрик */}{[-1, 1].map(k => <path key={k} d={`M${k < 0 ? -60 : 1140},1960 L${PV.x + k * 24},${PV.y}`} stroke="#8a8a86" strokeWidth={8} opacity={.5} />)}
    {/* деревья и фонари по сторонам, от дальних к ближним */}
    {D.slice().reverse().map((k, ri) => { const i = D.length - 1 - ri; const on = lampOn(i);
      return <g key={i}>{[-1, 1].map(sd => { const gx = sd < 0 ? 40 : 1040; const [bx, by] = pp(gx, 1900, k); const [tx, ty] = pp(gx + sd * 170, 1860, k);
        return <g key={sd}>
          <Birch x={tx} base={ty} s={k * 1.3} t={t} seed={i * 7 + (sd > 0 ? 3 : 0)} />
          {on > 0 && <ellipse cx={bx - sd * 130 * k} cy={by + 10 * k} rx={380 * k} ry={90 * k} fill="url(#kPool)" opacity={on} />}
          <g><rect x={bx - 10 * k} y={by - 900 * k} width={20 * k} height={900 * k} fill="#22242c" /><rect x={bx - 16 * k} y={by - 90 * k} width={32 * k} height={90 * k} fill="#1a1c22" /><path d={`M${bx},${by - 890 * k} q${-sd * 70 * k},${-40 * k} ${-sd * 130 * k},${-8 * k}`} stroke="#22242c" strokeWidth={12 * k} fill="none" />
            <path d={`M${bx - sd * 130 * k - 34 * k},${by - 900 * k} h${68 * k} l${-10 * k},${22 * k} h${-48 * k}z`} fill="#2a2c34" /><ellipse cx={bx - sd * 130 * k} cy={by - 874 * k} rx={30 * k} ry={10 * k} fill={on > 0 ? '#fff2c8' : '#3a3c44'} />
            {on > 0 && <circle cx={bx - sd * 130 * k} cy={by - 870 * k} r={220 * k} fill="url(#kGl)" opacity={.75 * on} />}
            {on > 0 && <path d={`M${bx - sd * 130 * k},${by - 870 * k} L${bx - sd * 130 * k - 180 * k},${by} L${bx - sd * 130 * k + 180 * k},${by}Z`} fill="#ffd890" opacity={.08 * on} />}</g>
        </g>; })}</g>; })}
    {/* лавка справа */}<g transform="translate(900,1500) scale(.9)"><rect x={-150} y={-10} width={300} height={18} rx={6} fill="#5a3a24" /><rect x={-150} y={-70} width={300} height={16} rx={6} fill="#6a4a2e" />{[-130, 130].map(x => <rect key={x} x={x - 6} y={-70} width={12} height={130} fill="#2a2c34" />)}</g>
    <Haze y0={880} y1={1250} o={.35} />
    {/* общая темнота после отключения */}<rect x={-200} y={-400} width={1480} height={2600} fill="#020410" opacity={.55 * dk} />
    {/* луч телефона вниз на пса */}{torch > 0 && <path d={`M${ph[0]},${ph[1]} L${dx - 200},${dy + 30} L${dx + 260},${dy + 30}Z`} fill="url(#kTorch2)" opacity={torch * .8} style={{ mixBlendMode: 'screen' } as any} />}
    {/* хозяин: идёт к камере → встаёт, тянет поводок, успокаивает, светит телефоном */}
    <Fig who="c4" x={400} y={oy} s={os} t={t} yaw={walkOn ? 15 : 35} walk={walkOn ? 1 : 0} seed={111} dark={lerp(.3, .7, dk) - .25 * torch} lean={tight ? 6 : 0}
      expr={t < off + .1 ? 'smile' : 'worried'} talk={t > off + .6} look={t < off ? [.2, .1] : t < off + .5 ? [0, -.5] : [.5, .6]}
      arms={[torch > 0 ? { hand: [-70, 640 - 60 * torch], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#eaf2ff', hint: [-1, .4] } : { hand: [-120, 480 + Math.sin(t * 6) * 30 * (walkOn ? 1 : 0)], pose: 'relaxed', hint: [-1, .5] },
        { hand: [150, 470], pose: 'fist', hint: [1, .4] }]} />
    {/* поводок: провис на прогулке, натянут, когда пёс тянет */}
    <path d={tight ? `M${hand[0]},${hand[1]} L${collar[0]},${collar[1]}` : `M${hand[0]},${hand[1]} Q${(hand[0] + collar[0]) / 2},${Math.max(hand[1], collar[1]) + 90} ${collar[0]},${collar[1]}`} stroke="#c8302a" strokeWidth={7} fill="none" />
    <PDog x={dx} y={dy} s={ds} t={t} dir={spin as 1 | -1} p={p * (1 - .5 * rear)} trot={walkOn ? 1 : 0} shine={torch} whine={p} rear={rear} />
  </g></KShot>; };

// ── ТҮРКІСТАН v2 (2026-12-15, просьба: «певец поёт под фонограмму, свет гаснет — фонограмма выключается и вылезает его
// настоящий ужасный голос»): той, певец на сцене с микрофоном, молодые за столом, гости танцуют → свет и фонограмма обрываются →
// певец по инерции поёт дальше — живой голос фальшивит и срывается «петухом» → гости морщатся, зажимают уши, жених хохочет →
// певец открывает глаза и замирает.
export const TOY_OFF = 1.25; export const TOY_CRACK = 2.95; // срыв голоса (bad-singer.wav, 1.6 с от начала живого голоса)
export const MIC = <g transform="rotate(180)"><rect x={-16} y={-40} width={32} height={130} rx={12} fill="#1e1e24" /><rect x={-17} y={-40} width={34} height={14} fill="#c8c8cc" /><circle cy={-66} r={36} fill="#8a8a92" /><circle cy={-66} r={36} fill="none" stroke="#5a5a62" strokeWidth={4} /><path d="M-30,-66 L30,-66 M-22,-88 L22,-88 M-22,-44 L22,-44" stroke="#5a5a62" strokeWidth={3} /><circle cx={-12} cy={-80} r={9} fill="#fff" opacity={.5} /></g>;
// круглый стол в тойхане (по фото залов): белая скатерть до пола, салаты, фруктовая ваза, соки в пакетах, лимонад, нарезка, лепёшки;
// стулья в белых чехлах с золотыми бантами
export const ToyTable: React.FC<{ x: number; y: number; s: number; d: number; noChairs?: boolean }> = ({ x, y, s, d, noChairs }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  {!noChairs && [-300, -150, 150, 300].map((cx, i) => <g key={i} transform={`translate(${cx},${-40 - Math.abs(cx) * .08})`}><rect x={-46} y={-170} width={92} height={190} rx={18} fill="#f4f0ea" /><path d="M-46,-40 Q0,-20 46,-40" stroke="#e0d8cc" strokeWidth={4} fill="none" />
    <path d="M-30,-70 Q0,-50 30,-70 L0,-60Z" fill="#e8c060" /><path d="M0,-64 l-22,-20 l0,34z M0,-64 l22,-20 l0,34z" fill="#e8c060" /><circle cx={0} cy={-64} r={7} fill="#c89a3a" /></g>)}
  <ellipse cx={0} cy={0} rx={360} ry={90} fill="#f8f6f2" /><path d="M-360,0 L-370,170 Q0,230 370,170 L360,0 Q0,90 -360,0Z" fill="#eeeae4" />
  {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-300 + i * 75} y1={70} x2={-310 + i * 77} y2={190} stroke="#d8d2c8" strokeWidth={3} />)}
  {/* блюда */}{[[-200, -10, '#e86a4a'], [-90, 30, '#f0d070'], [60, 34, '#7ac85a'], [190, -6, '#e8e0c8'], [-30, -40, '#c84a3a']].map(([cx, cy, c], i) => <g key={i}><ellipse cx={cx as number} cy={cy as number} rx={56} ry={20} fill="#fff" stroke="#d8d0c0" strokeWidth={3} /><ellipse cx={cx as number} cy={(cy as number) - 6} rx={40} ry={13} fill={c as string} />
    {Array.from({ length: 5 }, (_, k) => <circle key={k} cx={(cx as number) - 24 + k * 12} cy={(cy as number) - 8 + (k % 2) * 4} r={4} fill="#fff" opacity={.5} />)}</g>)}
  {/* фруктовая ваза в центре */}<path d="M-50,-30 L50,-30 L20,10 L-20,10Z" fill="#dfeaf2" opacity={.8} /><rect x={-6} y={10} width={12} height={20} fill="#dfeaf2" />
  {[[-30, -44, '#e8a020'], [0, -56, '#c8302a'], [28, -44, '#7ac85a'], [-12, -70, '#8a2a8a'], [16, -72, '#e8c020']].map(([a, b, c], i) => <circle key={i} cx={a as number} cy={b as number} r={20} fill={c as string} />)}
  {/* соки в пакетах и лимонад */}{[[-280, '#e8a020'], [250, '#c8302a']].map(([cx, c], i) => <g key={i} transform={`translate(${cx},-20)`}><rect x={-22} y={-90} width={44} height={90} fill={c as string} /><path d="M-22,-90 L0,-108 L22,-90Z" fill="#f4f0e4" /><circle cx={0} cy={-40} r={13} fill="#fff" opacity={.6} /></g>)}
  {[[-140, '#2a7a3a'], [120, '#c8302a']].map(([cx, c], i) => <g key={i}><rect x={(cx as number) - 13} y={-140} width={26} height={110} rx={8} fill={c as string} opacity={.85} /><rect x={(cx as number) - 6} y={-160} width={12} height={24} fill={c as string} /><rect x={(cx as number) - 13} y={-100} width={26} height={24} fill="#f4f0e4" /></g>)}
  <ellipse cx={0} cy={0} rx={360} ry={90} fill="#000" opacity={d} /><path d="M-360,0 L-370,170 Q0,230 370,170 L360,0 Q0,90 -360,0Z" fill="#000" opacity={d} />
</g>;
const Balloons: React.FC<{ x: number; y: number; t: number; seed: number }> = ({ x, y, t, seed }) => <g>{Array.from({ length: 7 }, (_, i) => { const bx = x + Math.cos(i * 2.1 + seed) * 50, by = y - 60 * (i % 3) + Math.sin(t * 1.2 + i) * 4;
  return <g key={i}><line x1={x} y1={y + 260} x2={bx} y2={by + 44} stroke="#e8e0d0" strokeWidth={2} /><ellipse cx={bx} cy={by} rx={38} ry={44} fill={['#f4f0ea', '#e8c060', '#f4f0ea', '#ff8aa8'][i % 4]} /><ellipse cx={bx - 12} cy={by - 16} rx={8} ry={12} fill="#fff" opacity={.6} /></g>; })}</g>;
export const KzToy: React.FC<ShotP> = ({ t }) => { const off = TOY_OFF, cr = TOY_CRACK; const on = t < off ? 1 : t < off + .1 ? (Math.sin(t * 120) > 0 ? .6 : 0) : 0; const dk = ease(t, off, off + .15);
  const ph = ease(t, off + .35, off + .9); const wince = t > cr; const realize = ease(t, cr + .55, cr + .75);
  // камера: общий план → наезд на певца, когда вылезает живой голос
  const pz = ease(t, off + .25, off + .9); const z = lerp(1 + .02 * t, 1.42, pz); const cx = lerp(540, 520, pz), cy = lerp(1060, 1180, pz);
  const dance = (i: number) => on * Math.sin(t * 6 + i * 1.4);
  const dark = (base: number) => lerp(base, .8, dk) - .3 * ph * (base < .4 ? 1 : .5);
  const sing = t < cr + .6; // поёт с закрытыми глазами до срыва и чуть после
  return <KShot t={t} id="ktoy" hh={1.6}><g transform={`translate(540,1060) scale(${z}) translate(${-cx},${-cy})`}>
    <defs><linearGradient id="kHall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a0c22" /><stop offset="1" stopColor="#5a1a30" /></linearGradient>
      <linearGradient id="kGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6dc8a" /><stop offset=".5" stopColor="#b88a2a" /><stop offset="1" stopColor="#f2d27a" /></linearGradient>
      <radialGradient id="kPhL" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#eaf2ff" stopOpacity=".22" /><stop offset="1" stopColor="#eaf2ff" stopOpacity="0" /></radialGradient>
      <radialGradient id="kSpot2" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff0c8" stopOpacity=".7" /><stop offset="1" stopColor="#fff0c8" stopOpacity="0" /></radialGradient></defs>
    <rect x={-100} y={-100} width={1280} height={1400} fill="url(#kHall)" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 130 - 40},420 Q${i * 130 + 25},520 ${i * 130 + 90},420`} fill="#e8d8c0" opacity={.5} />)}
    {[110, 330, 540, 750, 970].map(x => <Orn key={x} x={x} y={640} s={1.1} c="#e8c060" />)}
    <rect x={-100} y={700} width={1280} height={12} fill="url(#kGold)" />
    {[230, 850].map(x => <g key={x}><line x1={x} y1={-100} x2={x} y2={470} stroke="#8a6a2a" strokeWidth={4} />
      <path d={`M${x - 90},470 Q${x},540 ${x + 90},470Z`} fill="url(#kGold)" />{Array.from({ length: 9 }, (_, k) => <path key={k} d={`M${x - 80 + k * 20},490 l-4,${24 + (k % 3) * 14} l8,0z`} fill="#dfeaf2" opacity={.8} />)}
      {on > 0 && <circle cx={x} cy={500} r={240} fill="url(#kGl)" opacity={.6 * on} />}</g>)}
    {Array.from({ length: 22 }, (_, i) => { const x = 20 + i * 50, y = 560 + Math.sin(i * .9) * 18 + (i % 2) * 14; return <g key={i}><circle cx={x} cy={y} r={14} fill="#ffd77a" opacity={on * (.25 + .25 * Math.sin(t * 4 + i))} /><circle cx={x} cy={y} r={5} fill={on ? '#fff4c8' : '#4a3a2a'} /></g>; })}
    {[-20, 1100].map(x => <g key={x}><rect x={x - 60} y={712} width={120} height={660} fill="#f0e8dc" />{[-30, 0, 30].map(f => <line key={f} x1={x + f} y1={730} x2={x + f} y2={1360} stroke="#d8ccb8" strokeWidth={4} />)}<rect x={x - 76} y={712} width={152} height={30} fill="url(#kGold)" /><rect x={x - 76} y={1340} width={152} height={30} fill="url(#kGold)" /></g>)}
    <Balloons x={130} y={960} t={t} seed={1} /><Balloons x={950} y={960} t={t} seed={4} />
    {/* экран за сценой: «ТОЙ» в сердечках, ноты → гаснет */}
    <rect x={250} y={740} width={580} height={330} rx={10} fill={on ? '#1a0a2a' : '#050308'} stroke="url(#kGold)" strokeWidth={8} />
    {on > 0 && <g opacity={on}>{[330, 750].map(x => <path key={x} d={`M${x},850 c-40,-30 -30,-60 -10,-60 q8,0 10,10 q2,-10 10,-10 c20,0 30,30 -10,60z`} transform={`translate(${x},850) scale(1.4) translate(${-x},-850)`} fill="#ff4a7a" opacity={.8} />)}
      {[0, 1, 2].map(i => { const k = (t * .8 + i * .33) % 1; return <text key={i} x={300 + i * 230} y={1040 - k * 120} fontSize={44} fill="#ffd77a" opacity={1 - k}>♪</text>; })}</g>}
    {/* сцена-подиум */}<path d="M150,1280 L930,1280 L990,1350 L90,1350Z" fill="#3a0c22" /><rect x={90} y={1350} width={900} height={14} fill="url(#kGold)" />
    {on > 0 && <ellipse cx={540} cy={1300} rx={260} ry={46} fill="url(#kSpot2)" opacity={on} />}
    {/* колонки по краям сцены */}{[170, 910].map(x => <g key={x}><rect x={x - 50} y={1110} width={100} height={170} rx={8} fill="#141418" /><circle cx={x} cy={1160} r={26} fill="#2a2a30" /><circle cx={x} cy={1230} r={34} fill="#2a2a30" /><circle cx={x} cy={1230} r={12} fill="#0a0a0e" /></g>)}
    <rect x={-200} y={-400} width={1480} height={2600} fill="#03020a" opacity={.55 * dk} />{/* зал темнеет за певцом сильнее, чем он сам */}
    {/* певец: блестящий пиджак (блёстки), поёт с закрытыми глазами, рука к сердцу → после срыва открывает глаза и замирает */}
    <Fig who="tamada" x={540} y={1330} s={.5} t={t} yaw={5} seed={160} dark={lerp(.12, .8, dk) - .5 * ph} talk={sing} expr={sing ? (t < off ? 'grin' : 'focus') : 'shock'} look={sing ? [0, -.3] : [-.5, .2]}
      bs={sing && t > off ? { open: .08, brow: .4 } : realize > 0 ? { blush: realize, sweat: realize } : undefined}
      arms={[sing ? { hand: [-60, 360 - 40 * Math.sin(t * 2)], pose: 'open_palm', hint: [-1, .3] } : { hand: [-140, 420], pose: 'open_palm', hint: [-1, .3] },
        { hand: [55, sing ? 120 : 260], pose: 'remote_grip', hint: [1, .8], wrist: -30, item: MIC }]} />
    {/* блёстки на пиджаке ловят свет */}{on > 0 && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={540 - 50 + hash(i) * 100} cy={1330 - 500 * .5 + 120 + hash(i + 9) * 180} r={3} fill="#fff8e0" opacity={on * (.3 + .7 * Math.max(0, Math.sin(t * 9 + i * 2)))} />)}
    {/* лучи прожекторов */}{on > 0 && [0, 1, 2, 3].map(i => <path key={i} d={`M${150 + i * 260},-100 L${60 + i * 260 + Math.sin(t * 1.6 + i) * 160},1500 L${260 + i * 260 + Math.sin(t * 1.6 + i) * 160},1500Z`} fill={['#ff5ad1', '#ffd23a', '#5ad1ff', '#ffd23a'][i]} opacity={.1 * on} style={{ mixBlendMode: 'screen' } as any} />)}
    {/* стол молодых справа: жених хохочет после срыва, невеста закрывает рот ладонью */}
    <Fig who="groom" x={900} y={1500} s={.4} t={t} yaw={-25} seed={121} dark={dark(.15)} expr={t < off ? 'smile' : wince ? 'grin' : 'shock'} look={[-.6, .1]} talk={wince && t < cr + 1}
      arms={ph > 0 ? [{ hand: [-150, 260], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#eaf2ff', hint: [-1, .2] }, { hand: [120, 430], pose: 'relaxed' }] : [{ hand: [-110, 400], pose: 'relaxed' }, { hand: [130, 480], pose: 'relaxed' }]} />
    <Fig who="bride" x={1010} y={1500} s={.38} t={t} yaw={-20} seed={122} dark={dark(.12)} expr={t < off ? 'smile' : wince ? 'smile' : 'shock'} look={[-.7, 0]}
      arms={wince ? [{ hand: [-20, 160], pose: 'open_palm', hint: [-1, .5] }, { hand: [60, 430], pose: 'relaxed' }] : [{ hand: [-60, 430], pose: 'relaxed' }, { hand: [60, 430], pose: 'relaxed' }]} />
    <g><rect x={800} y={1320} width={400} height={26} fill="#f7f1e6" /><rect x={800} y={1346} width={400} height={160} fill="#e2d6c2" /><path d={`M800,1506 ${Array.from({ length: 40 }, (_, k) => `L${800 + k * 10 + 5},1518 L${800 + k * 10 + 10},1506`).join(' ')}`} fill="#E8C060" /></g>
    <rect x={-100} y={1364} width={1280} height={700} fill="#3a2418" />{Array.from({ length: 8 }, (_, i) => <line key={i} x1={-100} y1={1380 + i * i * 9} x2={1180} y2={1380 + i * i * 9} stroke="#2a1810" strokeWidth={3} />)}
    {/* глянцевый танцпол отражает люстры и сцену */}{on > 0 && <g opacity={on}>{[230, 850].map(x => <ellipse key={x} cx={x} cy={1480} rx={90} ry={22} fill="#ffe6b0" opacity={.25} />)}<ellipse cx={540} cy={1420} rx={300} ry={30} fill="#ff8ad0" opacity={.12} /></g>}
    <ToyTable x={150} y={1560} s={.5} d={.4 * dk} />
    {/* гости танцуют у сцены → в темноте: телефоны, одна зажимает уши на срыве */}
    {([['g6', 260, 1760, .52], ['g4', 760, 1800, .55], ['g3', 60, 1700, .46]] as const).map(([w, x, y, s], i) => { const u = dance(i); const ears = wince && i === 0;
      return <Fig key={w} who={w} x={x - Math.abs(u) * 6} y={y - Math.abs(u) * 10} s={s} t={t} yaw={i === 1 ? -20 : 20} seed={130 + i} dark={dark(.2)} expr={t < off ? 'grin' : ears ? 'annoyed' : wince ? 'shock' : 'worried'}
        bs={ears ? { squint: 1 } : undefined} look={t < off ? [0, -.2] : [i === 1 ? -.3 : .4, -.4]} phone={ph > .3 && !ears && i !== 1 ? 1 : 0}
        arms={t < off ? [{ hand: [-170, -60 + u * 70], pose: 'open_palm', hint: [-1, .4] }, { hand: [170, -60 - u * 70], pose: 'open_palm', hint: [1, .4] }]
          : ears ? [{ hand: [-95, 95], pose: 'open_palm', hint: [-1, .2] }, { hand: [95, 95], pose: 'open_palm', hint: [1, .2] }]
          : ph > .3 && i !== 1 ? undefined : [{ hand: [-120, 300], pose: 'relaxed', hint: [-1, .4] }, { hand: [120, 300], pose: 'relaxed', hint: [1, .4] }]} />; })}
    <ToyTable x={1000} y={1960} s={.75} d={.5 * dk} />
    <rect x={-200} y={-400} width={1480} height={2600} fill="#03020a" opacity={.35 * dk} />
    {/* в темноте певца выхватывают телефоны из зала */}{ph > 0 && <ellipse cx={540} cy={1000} rx={260} ry={420} fill="url(#kPhL)" opacity={ph} style={{ mixBlendMode: 'screen' } as any} />}
    <Phones y0={1450} y1={1700} n={16} t={t} seed={61} s={ph} />
    {/* срыв голоса: дрожащие «волны» от микрофона */}{wince && t < cr + .5 && [0, 1, 2].map(i => { const k = ((t - cr) * 3 + i * .33) % 1; return <path key={i} d={`M${600 + k * 90},${930 - k * 40} q14,-20 0,-40 q-14,-20 0,-40`} stroke="#ff6a6a" strokeWidth={5} fill="none" opacity={1 - k} />; })}
  </g></KShot>; };

// ── ШЫМКЕНТ v2 (2026-12-15, отзыв: «Шымкент самый слабый — рисовка недетальная»): магазин у дома ночью. Полки с товаром
// (бутылки, банки, коробки чая, макароны, крупы, семечки на ленте), лепёшки на хлебной полке, тёмный холодильник с напитками,
// касса, весы, терминал «НЕТ СВЯЗИ». Покупатель тычет картой в терминал → продавщица при свече и фонарике достаёт деревянные счёты.
export const SHOP_ABACUS = 1.75; export const SHOP_OFF = .45;
const Bottle: React.FC<{ x: number; y: number; h: number; col: string; lab: string; cap: string }> = ({ x, y, h, col, lab, cap }) => { const w = h * .3;
  return <g><path d={`M${x - w / 2},${y} L${x - w / 2},${y - h * .62} Q${x - w / 2},${y - h * .78} ${x - w * .18},${y - h * .84} L${x - w * .18},${y - h * .95} L${x + w * .18},${y - h * .95} L${x + w * .18},${y - h * .84} Q${x + w / 2},${y - h * .78} ${x + w / 2},${y - h * .62} L${x + w / 2},${y}Z`} fill={col} opacity={.88} />
    <rect x={x - w * .2} y={y - h} width={w * .4} height={h * .07} rx={2} fill={cap} /><rect x={x - w / 2} y={y - h * .5} width={w} height={h * .22} fill={lab} />
    <rect x={x - w * .36} y={y - h * .8} width={w * .12} height={h * .7} rx={3} fill="#fff" opacity={.35} /></g>; };
const Can: React.FC<{ x: number; y: number; c: string; c2: string }> = ({ x, y, c, c2 }) => <g><rect x={x - 17} y={y - 58} width={34} height={58} rx={5} fill={c} /><rect x={x - 17} y={y - 40} width={34} height={14} fill={c2} /><ellipse cx={x} cy={y - 58} rx={17} ry={4} fill="#c8ccd4" /><rect x={x - 12} y={y - 54} width={5} height={50} fill="#fff" opacity={.3} /></g>;
const Box: React.FC<{ x: number; y: number; w: number; h: number; c: string; c2: string; t?: string }> = ({ x, y, w, h, c, c2, t }) => <g><rect x={x} y={y - h} width={w} height={h} fill={c} /><rect x={x + w} y={y - h + 6} width={8} height={h - 6} fill="#000" opacity={.35} />
  <rect x={x + 4} y={y - h * .62} width={w - 8} height={h * .26} fill={c2} />{t && <text x={x + w / 2} y={y - h * .43} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={Math.min(w * .2, 20)} fill="#fff">{t}</text>}<circle cx={x + w * .5} cy={y - h * .2} r={w * .12} fill="#fff" opacity={.5} /></g>;
const Pack: React.FC<{ x: number; y: number; c: string; win?: string }> = ({ x, y, c, win = '#e8d8a0' }) => <g><path d={`M${x - 26},${y} L${x - 30},${y - 80} Q${x},${y - 92} ${x + 30},${y - 80} L${x + 26},${y}Z`} fill={c} /><rect x={x - 16} y={y - 60} width={32} height={30} rx={4} fill={win} /><path d={`M${x - 30},${y - 80} Q${x},${y - 92} ${x + 30},${y - 80}`} stroke="#fff" strokeWidth={4} opacity={.4} fill="none" /></g>;
const Nan: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`}><ellipse rx={58} ry={20} fill="#b87a3a" /><ellipse rx={50} ry={16} fill="#d89a4a" /><ellipse rx={26} ry={8} fill="#c8843a" />
  {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={Math.cos(i * .8) * 14} cy={Math.sin(i * .8) * 4} r={2} fill="#6a4020" />)}<ellipse cx={-20} cy={-8} rx={14} ry={4} fill="#f0c07a" opacity={.6} /></g>;
const ShopShelf: React.FC<{ y: number; row: number }> = ({ y, row }) => { const items: React.ReactNode[] = []; let x = 40;
  const pal = [['#2a7a3a', '#e8e0c8', '#c8302a'], ['#c8302a', '#f4f0e4', '#e8e8e8'], ['#e8a020', '#2a3a8a', '#f4f0e4'], ['#3a8ac8', '#f4f4f8', '#1a4a8a'], ['#6a2a8a', '#f0d040', '#f4f0e4']];
  for (let k = 0; x < 1030; k++) { const kind = (row * 3 + k * 7 + (k >> 1)) % 5; const p = pal[(k + row) % 5];
    if (row === 0) { items.push(<Bottle key={k} x={x + 22} y={y} h={130 + (k % 3) * 18} col={p[0]} lab={p[1]} cap={p[2]} />); x += 50; }
    else if (row === 1) { if (kind < 3) { items.push(<Can key={k} x={x + 18} y={y} c={p[0]} c2={p[1]} />); x += 40; } else { items.push(<Box key={k} x={x} y={y} w={70} h={110} c={p[0]} c2={p[1]} t={kind === 3 ? 'ЧАЙ' : 'КОФЕ'} />); x += 84; } }
    else { items.push(<Pack key={k} x={x + 32} y={y} c={p[0]} win={kind % 2 ? '#f0e0b0' : '#e8c890'} />); x += 68; } }
  return <g>{items}<rect x={20} y={y} width={1040} height={22} fill="#7a5a3a" /><rect x={20} y={y + 22} width={1040} height={10} fill="#000" opacity={.4} />
    {Array.from({ length: 9 }, (_, i) => <g key={i}><rect x={50 + i * 112} y={y + 2} width={56} height={18} fill="#f4f0e4" /><text x={78 + i * 112} y={y + 16} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={13} fill="#c8302a">{[350, 480, 220, 790, 1200, 650, 390, 940, 280][(i + row * 2) % 9]} ₸</text></g>)}</g>; };
export const KzShop: React.FC<ShotP> = ({ t }) => { const ab = ease(t, SHOP_ABACUS, SHOP_ABACUS + .45); const z = 1 + .05 * t; const tap = [.85, 1.15, 1.45].some(a => t > a && t < a + .18);
  const off = SHOP_OFF; const lit = t < off - .12 ? 1 : t < off ? (Math.sin(t * 95) > 0 ? 1 : .3) : 0; const dk = ease(t, off, off + .25); const jolt = t > off && t < off + .2 ? Math.sin(t * 120) * 6 * (1 - (t - off) / .2) : 0;
  const fl = Math.sin(t * 13) * .5 + Math.sin(t * 7.3) * .5; const blink = Math.floor(t * 3) % 2 === 0;
  return <KShot t={t} id="kshop" hh={1.6}><g transform={`translate(${540 + jolt},1100) scale(${z}) translate(-540,-1100)`}>
    <defs><linearGradient id="kSW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3428" /><stop offset="1" stopColor="#2a241c" /></linearGradient>
      <linearGradient id="kCnt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a6440" /><stop offset="1" stopColor="#4a3220" /></linearGradient>
      <linearGradient id="kGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9ab0c8" stopOpacity=".18" /><stop offset=".5" stopColor="#fff" stopOpacity=".05" /><stop offset="1" stopColor="#9ab0c8" stopOpacity=".2" /></linearGradient>
      <radialGradient id="kWarm" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffc870" stopOpacity=".5" /><stop offset="1" stopColor="#ffc870" stopOpacity="0" /></radialGradient></defs>
    <rect x={-100} y={-100} width={1280} height={2200} fill="url(#kSW)" />
    {/* кафель-панель и календарь */}<rect x={-100} y={1060} width={1280} height={400} fill="#4a5a4a" />{Array.from({ length: 12 }, (_, i) => <line key={i} x1={i * 100} y1={1060} x2={i * 100} y2={1460} stroke="#3a4a3a" strokeWidth={3} />)}
    {/* потолок: две лампы дневного света */}{[260, 800].map(x => <g key={x}><rect x={x - 170} y={140} width={340} height={22} rx={6} fill="#cfd2d6" /><rect x={x - 160} y={158} width={320} height={14} rx={7} fill={lit > 0 ? '#f4fbff' : '#4a4e56'} />{lit > 0 && <ellipse cx={x} cy={170} rx={300} ry={60} fill="#eaf6ff" opacity={.18 * lit} />}</g>)}
    {/* таблички на стене, как в реальных «магазинах у дома» */}<g transform="translate(860,388) rotate(2)"><rect x={-150} y={-34} width={300} height={68} fill="#fff" stroke="#c8302a" strokeWidth={4} /><text x={0} y={-4} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={24} fill="#c8302a">В ДОЛГ НЕ ДАЁМ!</text><text x={0} y={22} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={15} fill="#1a1a1a">не обижайтесь</text></g>
    <g transform="translate(240,392) rotate(-1)"><rect x={-170} y={-30} width={340} height={60} fill="#fff8d8" /><text x={0} y={-4} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={15} fill="#1a1a1a">ПРОДАЖА ТАБАКА ЛИЦАМ</text><text x={0} y={18} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={15} fill="#c8302a">ДО 21 ГОДА ЗАПРЕЩЕНА</text></g>
    {/* полки с товаром */}{[470, 710, 950].map((y, r) => <ShopShelf key={r} y={y} row={r} />)}
    {/* семечки и чипсы на ленте */}<line x1={60} y1={990} x2={60} y2={1240} stroke="#c8c8cc" strokeWidth={4} />{Array.from({ length: 4 }, (_, i) => <g key={i} transform={`translate(60,${1010 + i * 58})`}><rect x={-30} y={0} width={60} height={50} rx={6} fill={['#e8c020', '#2a6ac8', '#e8c020', '#c8302a'][i]} /><circle cy={25} r={12} fill="#1a1a1a" opacity={.6} /></g>)}
    {/* хлебная полка: лепёшки и батоны */}<rect x={130} y={1180} width={420} height={16} fill="#7a5a3a" />{[190, 300, 410, 500].map((x, i) => <Nan key={i} x={x} y={1160 - (i % 2) * 14} s={.9} />)}
    {[0, 1, 2].map(i => <g key={i} transform={`translate(${200 + i * 120},1250) rotate(-8)`}><rect x={-60} y={-18} width={120} height={36} rx={18} fill="#c88a40" />{[-30, 0, 30].map(c => <path key={c} d={`M${c - 8},-14 l16,10`} stroke="#e8b870" strokeWidth={4} />)}</g>)}
    {/* холодильник со стеклом: свет погас, напитки видно в отблеске */}<g transform="translate(610,1000)"><rect x={0} y={0} width={420} height={560} rx={12} fill="#d8dce2" /><rect x={16} y={60} width={388} height={480} fill="#0c1016" />
      <rect x={16} y={14} width={388} height={36} fill="#c8302a" /><text x={210} y={40} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={26} fill="#fff" letterSpacing={4}>НАПИТКИ</text>
      {[200, 340, 480].map((y, r) => <g key={r}>{Array.from({ length: 9 }, (_, k) => <Bottle key={k} x={40 + k * 42} y={y} h={110} col={['#2a7a3a', '#c8302a', '#e8a020', '#3a8ac8'][(k + r) % 4]} lab="#f4f0e4" cap="#e8e8e8" />)}<rect x={16} y={y} width={388} height={6} fill="#3a3e46" /></g>)}
      {lit > 0 && <rect x={16} y={60} width={388} height={480} fill="#eaf6ff" opacity={.18 * lit} />}<rect x={16} y={60} width={388} height={480} fill="url(#kGlass)" /><rect x={16} y={60} width={388} height={480} fill="#000" opacity={.45 * dk} /></g>
    {/* прилавок */}<rect x={-100} y={1560} width={1280} height={600} fill="url(#kCnt)" /><rect x={-100} y={1540} width={1280} height={30} fill="#a88058" /><rect x={-100} y={1570} width={1280} height={8} fill="#000" opacity={.4} />
    {/* продавщица за прилавком: светит телефоном, потом выкладывает счёты */}
    <Fig who="c1" x={760} y={1980} s={.62} t={t} yaw={-30} seed={151} dark={lerp(.1, .45, dk)} expr={t < off ? 'smile' : t < SHOP_ABACUS - .2 ? 'worried' : 'focus'} talk={t > SHOP_ABACUS + .1 && t < SHOP_ABACUS + 1.1} look={t < SHOP_ABACUS ? [-.4, .5] : [-.5, .2]}
      arms={[t > off + .3 ? { hand: [-60, 380], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#fff', hint: [-1, .3] } : { hand: [-120, 520], pose: 'relaxed', hint: [-1, .4] }, ab > 0 ? { hand: [lerp(160, -120, ab), lerp(420, 560, ab)], pose: 'fist', hint: [1, .5] } : { hand: [140, 520], pose: 'relaxed' }]} />
    <rect x={-100} y={1600} width={1280} height={560} fill="url(#kCnt)" /><rect x={-100} y={1590} width={1280} height={18} fill="#b89068" />
    {/* стеклянная витрина в прилавке: колбаса, сыр, конфеты на развес */}<g transform="translate(0,1620)"><rect x={-40} y={0} width={1160} height={230} fill="#1a1612" /><rect x={-40} y={0} width={1160} height={230} fill="#eaf6ff" opacity={.12 * lit} />
      {[120, 230, 340].map((x, i) => <g key={i} transform={`translate(${x},150) rotate(${-6 + i * 4})`}><rect x={-60} y={-18} width={120} height={36} rx={18} fill={['#a8423a', '#c86a5a', '#8a3a2a'][i]} /><circle cx={-30} cy={-4} r={4} fill="#f0d8c8" /><circle cx={14} cy={6} r={4} fill="#f0d8c8" /><rect x={50} y={-6} width={14} height={12} fill="#e8d8b8" /></g>)}
      <path d="M440,180 L560,180 L560,120 Z" fill="#f0c850" />{Array.from({ length: 5 }, (_, i) => <circle key={i} cx={470 + i * 16} cy={170 - i * 6} r={3} fill="#d8a830" />)}
      {Array.from({ length: 4 }, (_, j) => <g key={j} transform={`translate(${650 + j * 120},140)`}><rect x={-50} y={-16} width={100} height={46} rx={4} fill="#3a2a1a" />{Array.from({ length: 8 }, (_, k) => <rect key={k} x={-44 + (k % 4) * 23} y={-10 + Math.floor(k / 4) * 20} width={18} height={14} rx={3} fill={['#c8302a', '#e8a020', '#2a6ac8', '#f4f0e4'][(k + j) % 4]} />)}<rect x={-30} y={32} width={60} height={20} fill="#f4f0e4" /><text x={0} y={47} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={13} fill="#c8302a">{[1800, 2400, 1500, 3200][j]} ₸/кг</text></g>)}
      <rect x={-40} y={0} width={1160} height={230} fill="url(#kGlass)" /><line x1={-40} y1={2} x2={1120} y2={2} stroke="#dfeaf2" strokeWidth={4} opacity={.6} /></g>
    {/* касса, весы, банка чупа-чупсов, терминал */}
    <g transform="translate(860,1595)"><rect x={-110} y={-120} width={220} height={120} rx={10} fill="#2a2c34" /><rect x={-90} y={-160} width={120} height={50} rx={6} fill="#1a1c22" /><rect x={-80} y={-152} width={100} height={30} fill="#0a1a10" />
      {Array.from({ length: 12 }, (_, k) => <rect key={k} x={-96 + (k % 6) * 32} y={-100 + Math.floor(k / 6) * 34} width={26} height={26} rx={4} fill="#4a4c56" />)}</g>
    <g transform="translate(560,1595)"><rect x={-90} y={-30} width={180} height={30} rx={6} fill="#c8ccd4" /><rect x={-80} y={-46} width={160} height={16} rx={4} fill="#e8ecf0" /><rect x={-40} y={-14} width={80} height={10} fill="#0a1a10" /></g>
    <g transform="translate(980,1595)"><path d="M-30,0 L-34,-80 L34,-80 L30,0Z" fill="#dfeaf2" opacity={.5} />{Array.from({ length: 7 }, (_, k) => <g key={k}><line x1={-20 + k * 7} y1={-40} x2={-20 + k * 7} y2={-110 - (k % 2) * 12} stroke="#f4f0e4" strokeWidth={3} /><circle cx={-20 + k * 7} cy={-112 - (k % 2) * 12} r={11} fill={['#c8302a', '#e8a020', '#2a8a4a', '#8a2a8a'][k % 4]} /></g>)}</g>
    {/* свечка на прилавке */}<g transform="translate(430,1595)"><rect x={-14} y={-60} width={28} height={60} fill="#f0e8d8" /><line x1={0} y1={-60} x2={0} y2={-68} stroke="#1a1a1a" strokeWidth={3} />{dk > .5 && <g><ellipse cx={0} cy={-74} rx={8} ry={18 + fl * 3} fill="#ffcc60" /><ellipse cx={0} cy={-70} rx={4} ry={9} fill="#fff4d0" /></g>}</g>
    {/* v24: «зачем счёты?» — вместо них продавщица выставляет на прилавок жестяную кассу с наличными и хлопает по ней («Только наличные!») */}{ab > 0 && <g transform={`translate(${lerp(940, 790, ab)},${lerp(1420, 1592, ab)}) rotate(${lerp(-20, -3, ab)}) scale(1.25)`}>
      <rect x={-110} y={-70} width={220} height={70} rx={6} fill="#3a5a8a" /><rect x={-110} y={-70} width={220} height={12} fill="#5a7aaa" /><rect x={-20} y={-44} width={40} height={18} rx={3} fill="#c8ccd4" />
      <g transform="rotate(-24 -60 -70)"><rect x={-110} y={-140} width={220} height={70} rx={6} fill="#2e4a74" /><rect x={-100} y={-132} width={200} height={54} fill="#1a2a44" /></g>
      {[[-80, '#c8a0d8', '20 000'], [-20, '#a8d0a0', '5 000'], [40, '#e8c890', '10 000']].map(([x, c, v], i) => <g key={i} transform={`translate(${x},-76) rotate(${-8 + i * 7})`}><rect x={-34} y={-30} width={68} height={34} rx={2} fill={c as string} /><text x={0} y={-8} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={11} fill="#3a2a2a">{v as string}</text></g>)}
      {Array.from({ length: 5 }, (_, k) => <circle key={k} cx={-70 + k * 12} cy={-6 - (k % 2) * 4} r={7} fill="#c8a84a" stroke="#8a6a2a" strokeWidth={1.5} />)}</g>}
    {/* табличка на стекле прилавка */}<g transform="translate(330,1500) rotate(-3) scale(.75)"><rect x={-130} y={-60} width={260} height={120} rx={10} fill="#e8282a" /><rect x={-116} y={-46} width={84} height={84} rx={6} fill="#fff" />{Array.from({ length: 25 }, (_, k) => (k * 7) % 3 ? <rect key={k} x={-110 + (k % 5) * 15} y={-40 + Math.floor(k / 5) * 15} width={13} height={13} fill="#1a1a1a" /> : null)}
      <text x={42} y={-8} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={30} fill="#fff">QR</text><text x={42} y={24} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={16} fill="#fff">оплата здесь</text></g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#03040a" opacity={.06 + .52 * dk} />{dk > 0 && <circle cx={430} cy={1525} r={360} fill="url(#kWarm)" opacity={dk} />}
    {/* покупатель на переднем плане: тычет картой в терминал */}
    <Fig who="dad" x={200} y={2280} s={.92} t={t} yaw={35} seed={152} dark={lerp(.05, .3, dk)} expr={t < off ? 'smile' : ab > .5 ? 'shock' : 'annoyed'} look={t < off + .2 ? [.4, -.6] : t < 1.6 ? [.4, .5] : [.6, .1]}
      arms={[{ hand: [-90, 540], pose: 'relaxed' }, { hand: [tap ? 400 : 370, tap ? 330 : 290], pose: 'pinch', hint: [1, .4], item: <g><rect x={-36} y={-23} width={72} height={46} rx={6} fill="#1a4a8a" /><rect x={-26} y={-8} width={18} height={14} rx={2} fill="#e8c060" /><rect x={-28} y={12} width={50} height={4} fill="#c8d8f0" /></g> }]} />
    {/* терминал в руке у прилавка: «НЕТ СВЯЗИ» мигает */}<g transform="translate(560,1540) rotate(8)"><rect x={-56} y={-120} width={112} height={180} rx={16} fill="#d8282a" /><rect x={-44} y={-106} width={88} height={64} rx={6} fill={lit > 0 ? '#eaf2f8' : '#0a0c10'} />
      {t < off ? <g><text x={0} y={-80} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={12} fill="#1a1a1a">приложите</text><text x={0} y={-62} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={12} fill="#1a1a1a">карту</text></g> : <g><text x={0} y={-78} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={15} fill={blink ? '#ff4a4a' : '#5a1a1a'}>НЕТ</text><text x={0} y={-58} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={15} fill={blink ? '#ff4a4a' : '#5a1a1a'}>СВЯЗИ</text></g>}
      {Array.from({ length: 12 }, (_, k) => <rect key={k} x={-38 + (k % 3) * 28} y={-30 + Math.floor(k / 3) * 20} width={22} height={14} rx={3} fill={k === 9 ? '#c8302a' : k === 11 ? '#2a8a4a' : '#3a3e48'} />)}<circle cx={0} cy={-120} r={70} fill="#ff4a4a" opacity={blink ? .08 : 0} /></g>
  </g></KShot>; };

// ── ПАВЛОДАР v3 (2026-12-15, просьба: «как в жизни, можно набережку»; по фото набережной Иртыша после реконструкции 2024–26):
// камера на нижнем променаде у воды. Слева Иртыш и гранитный парапет со столбиками и бронзовыми шарами, вдоль воды фонари;
// справа — гранитные подпорные стенки, зелёные террасы и широкая каскадная лестница, наверху белый «парус» сцены; вдали мост с огнями.
// Гаснут фонари (от дальнего к ближнему), мост, подсветка «паруса», отражения → пёс в панике, хозяин светит телефоном.
export const EMB_OFF = 1.0;
export const KzEmb: React.FC<ShotP> = ({ t }) => { const off = EMB_OFF; const z = 1 + .035 * t;
  const VX = 430, VY = 830; const L = (k: number) => [VX + (-420 - VX) * k, VY + (1620 - VY) * k]; const R = (k: number) => [VX + (1700 - VX) * k, VY + (1480 - VY) * k];
  const D = [1, .7, .5, .36, .26, .19, .14, .1];
  const lampOn = (i: number) => { const tO = off + (D.length - 1 - i) * .035; if (t < tO - .15) return 1; if (t < tO) return Math.sin(t * 90 + i) > 0 ? 1 : .2; return 0; };
  const city = t < off + .1 ? 1 : 0; const dk = ease(t, off, off + .3);
  const walkOn = t < off + .1; const oy = lerp(1660, 1710, clamp(t / off)); const os = .68;
  const p = ease(t, off + .15, off + .45); const spin = t > off + .2 && t < off + 1.0 ? (Math.floor((t - off) * 5) % 2 ? -1 : 1) : t >= off + 1.0 ? -1 : 1;
  const back = ease(t, off + 1.0, off + 1.35), rear = ease(t, off + 1.35, off + 1.6), torch = ease(t, off + .6, off + .8);
  const OX = 380; const ds = 1.4; const dx = lerp(lerp(640, 660, clamp(t / off)), 580, back), dy = lerp(oy + 60, oy + 100, back);
  const hand = [OX + 150 * os, oy - 470 * os]; const collar = [dx + 95 * ds * spin, dy - 115 * ds + 28 * p * ds]; const tight = back < .2 && t > off + .2 && spin < 0;
  const ph = [OX - 70 * os, oy - 640 * os]; const H = 560; // высота береговых террас у камеры
  const st0 = .2, st1 = .36; // где каскадная лестница
  return <KShot t={t} id="kemb"><g transform={`translate(540,1100) scale(${z}) translate(-540,-1100)`}>
    <defs><linearGradient id="eRiv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2440" /><stop offset="1" stopColor="#080e1c" /></linearGradient>
      <linearGradient id="eWalk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4c4044" /><stop offset="1" stopColor="#7a625c" /></linearGradient>
      <linearGradient id="eGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a4228" /><stop offset="1" stopColor="#1a2c1a" /></linearGradient>
      <radialGradient id="ePool" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffdca0" stopOpacity=".65" /><stop offset="1" stopColor="#ffdca0" stopOpacity="0" /></radialGradient>
      <linearGradient id="eTorch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f8ff" stopOpacity=".55" /><stop offset="1" stopColor="#f4f8ff" stopOpacity="0" /></linearGradient>
      <radialGradient id="eSph" cx=".35" cy=".3" r=".7"><stop offset="0" stopColor="#f4d088" /><stop offset=".5" stopColor="#aa7630" /><stop offset="1" stopColor="#4a3014" /></radialGradient></defs>
    <Sky2 t={t} h={VY + 10} />
    {/* тот берег: низкая полоса леса */}<path d={`M-300,${VY - 22} Q0,${VY - 40} 250,${VY - 26} T${VX},${VY - 18} L${VX},${VY + 4} L-300,${VY + 4}Z`} fill="#0e1612" />
    {/* мост вдали с огнями */}<g><path d={`M-300,${VY - 70} L380,${VY - 56}`} stroke="#20242e" strokeWidth={9} />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-280 + i * 78} y={VY - 66 + i * 1.6} width={7} height={50} fill="#1a1e26" />)}
      {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={-290 + i * 38} cy={VY - 76 + i * .8} r={3.5} fill="#ffd890" opacity={city} />)}</g>
    {/* Иртыш */}<path d={`M-300,${VY} L${VX},${VY} L${L(1)[0]},${L(1)[1]} L-300,${L(1)[1]}Z`} fill="url(#eRiv)" />
    {city > 0 && Array.from({ length: 18 }, (_, i) => <rect key={'b' + i} x={-292 + i * 38} y={VY + 6} width={3} height={40 + (i % 4) * 18} fill="#ffd890" opacity={.3} />)}
    {Array.from({ length: 12 }, (_, i) => { const y = VY + 14 + Math.pow(i / 12, 1.6) * 640; return <path key={i} d={`M${-300 + ((i * 197 + t * 40) % 700)},${y} q${30 + i * 6},-3 ${60 + i * 12},0`} stroke="#4a5a84" strokeWidth={1.5 + i * .2} fill="none" opacity={.45} />; })}
    {/* правый берег: подпорные стенки + террасы */}
    <path d={`M${VX},${VY} L1400,${R(1)[1] - H * 1.9} L1400,${R(1)[1]} L${VX},${VY}Z`} fill="url(#eGr)" />
    {[0, .3, .62, .95].map((f, r) => { const hh = (k: number) => H * f * k; const k1 = 1.05; const [x0, y0] = R(.03), [x1, y1] = R(k1);
      return <g key={r}><path d={`M${x0},${y0 - hh(.03)} L${x1},${y1 - hh(k1)} L${x1},${y1 - hh(k1) + 46 * k1} L${x0},${y0 - hh(.03) + 2}Z`} fill="#8e8c90" />
        <path d={`M${x0},${y0 - hh(.03)} L${x1},${y1 - hh(k1)}`} stroke="#b4b2b6" strokeWidth={3} /></g>; })}
    {/* каскадная лестница — прорезает террасы */}
    {(() => { const [a0, b0] = R(st0), [a1, b1] = R(st1); const N = 22;
      return <g><path d={`M${a0},${b0} L${a1},${b1} L${a1 + 40},${b1 - H * st1} L${a0 + 30},${b0 - H * st0}Z`} fill="#77767c" />
        {Array.from({ length: N }, (_, j) => { const f = j / N; return <line key={j} x1={a0 + 30 * f} y1={b0 - H * st0 * f} x2={a1 + 40 * f} y2={b1 - H * st1 * f} stroke={j % 2 ? '#a2a0a6' : '#5e5c62'} strokeWidth={3} />; })}
        <line x1={a0} y1={b0} x2={a0 + 30} y2={b0 - H * st0} stroke="#c8c6ca" strokeWidth={3} /></g>; })()}
    {/* клумбы-чаши */}{[[.75, .3], [.6, .64], [.22, .66]].map(([k, f], i) => { const [x, y] = R(k); return <g key={i}><ellipse cx={x - 140 * k} cy={y - H * f * k - 10} rx={120 * k} ry={30 * k} fill="#9a989c" /><ellipse cx={x - 140 * k} cy={y - H * f * k - 16 * k} rx={104 * k} ry={22 * k} fill="#3a5a2c" /></g>; })}
    {/* белый «парус» сцены Ertis Promenade наверху */}{(() => { const [x, y] = R(.3); const yy = y - H * .3 * .95 - 4; return <g transform={`translate(${x - 30},${yy}) scale(.55)`}>
      {city > 0 && <ellipse cx={-10} cy={-70} rx={190} ry={120} fill="url(#ePool)" />}<path d="M-120,0 Q-100,-170 90,-190 Q30,-90 80,0Z" fill="#eef0f2" /><path d="M-120,0 Q-100,-170 90,-190" stroke="#fff" strokeWidth={4} fill="none" />
      <rect x={-130} y={-2} width={220} height={10} fill="#5a565a" /></g>; })()}
    {/* нижний променад: плитка */}<path d={`M${VX},${VY} L${R(2.2)[0]},${R(2.2)[1]} L${L(2.2)[0]},${L(2.2)[1]}Z`} fill="url(#eWalk)" />
    {D.map((k, i) => { const [a, b] = L(k), [c, d] = R(k); return <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#3a3034" strokeWidth={1 + 3 * k} opacity={.5} />; })}
    {[.25, .5, .75].map(f => <line key={f} x1={VX} y1={VY} x2={lerp(L(1.2)[0], R(1.2)[0], f)} y2={lerp(L(1.2)[1], R(1.2)[1], f)} stroke="#3a3034" strokeWidth={2} opacity={.4} />)}
    {/* парапет: стенка, поручень, столбики с шарами, фонари */}
    {(() => { const [a, b] = L(1.1); return <path d={`M${VX},${VY} L${a},${b} L${a},${b - 150 * 1.1} L${VX},${VY - 4}Z`} fill="#55545a" opacity={.9} />; })()}
    {(() => { const [a, b] = L(1.1); return <path d={`M${VX},${VY - 4} L${a},${b - 170 * 1.1}`} stroke="#6a686e" strokeWidth={14} />; })()}
    {D.slice().reverse().map((k, ri) => { const i = D.length - 1 - ri; const on = lampOn(i); const [bx, by] = L(k); const lx = bx + 40 * k, ly = by + 10 * k;
      return <g key={i}>
        {on > 0 && <ellipse cx={lx + 220 * k} cy={ly + 20 * k} rx={360 * k} ry={80 * k} fill="url(#ePool)" opacity={on} />}
        {on > 0 && <rect x={bx - 120 * k} y={by + 4} width={10 * k + 2} height={200 * k} fill="#ffd890" opacity={.25 * on} />}
        <rect x={bx - 26 * k} y={by - 190 * k} width={52 * k} height={190 * k} fill="#6a686e" /><rect x={bx - 30 * k} y={by - 200 * k} width={60 * k} height={14 * k} fill="#86848a" />
        <circle cx={bx} cy={by - 240 * k} r={40 * k} fill="url(#eSph)" />{on > 0 && <circle cx={bx - 13 * k} cy={by - 254 * k} r={9 * k} fill="#fff4d0" opacity={.7 * on} />}
        <rect x={lx - 9 * k} y={ly - 900 * k} width={18 * k} height={900 * k} fill="#26282e" />
        <rect x={lx - 4 * k} y={ly - 900 * k} width={120 * k} height={10 * k} fill="#26282e" /><rect x={lx + 86 * k} y={ly - 896 * k} width={50 * k} height={14 * k} fill={on > 0 ? '#fff2c8' : '#3a3c44'} />
        {on > 0 && <circle cx={lx + 110 * k} cy={ly - 880 * k} r={220 * k} fill="url(#kGl)" opacity={.8 * on} />}
      </g>; })}
    <Haze y0={VY - 40} y1={VY + 260} o={.3} />
    <rect x={-300} y={-400} width={1680} height={2800} fill="#020410" opacity={.55 * dk} />
    {torch > 0 && <path d={`M${ph[0]},${ph[1]} L${dx - 200},${dy + 30} L${dx + 260},${dy + 30}Z`} fill="url(#eTorch)" opacity={torch * .8} style={{ mixBlendMode: 'screen' } as any} />}
    <Fig who="c4" x={OX} y={oy} s={os} t={t} yaw={walkOn ? 15 : 35} walk={walkOn ? 1 : 0} seed={111} dark={lerp(.3, .7, dk) - .25 * torch} lean={tight ? 6 : 0}
      expr={t < off + .1 ? 'smile' : 'worried'} talk={t > off + .5} look={t < off ? [.2, .1] : t < off + .45 ? [-.3, -.5] : [.5, .6]}
      arms={[torch > 0 ? { hand: [-70, 640 - 60 * torch], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#eaf2ff', hint: [-1, .4] } : { hand: [-120, 480 + Math.sin(t * 6) * 30 * (walkOn ? 1 : 0)], pose: 'relaxed', hint: [-1, .5] },
        { hand: [150, 470], pose: 'fist', hint: [1, .4] }]} />
    <path d={tight ? `M${hand[0]},${hand[1]} L${collar[0]},${collar[1]}` : `M${hand[0]},${hand[1]} Q${(hand[0] + collar[0]) / 2},${Math.max(hand[1], collar[1]) + 90} ${collar[0]},${collar[1]}`} stroke="#c8302a" strokeWidth={7} fill="none" />
    <PDog x={dx} y={dy} s={ds} t={t} dir={spin as 1 | -1} p={p * (1 - .5 * rear)} trot={walkOn ? 1 : 0} shine={torch} whine={p} rear={rear} />
  </g></KShot>; };
