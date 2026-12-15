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
import { FDefs, Sky, Haze, Crowd, Fig } from './street';

const KShot: React.FC<{ t: number; id: string; children: React.ReactNode; hh?: number }> = ({ t, id, children, hh = 2 }) => { const [hx, hy, hr] = handheld(t, hh, id);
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
export const KzAstana: React.FC<ShotP> = ({ t }) => { const k = ease(t, 1.15, 3.1); const S = Math.pow(10, 1 - k); const px = lerp(CR.x, 540, k), py = lerp(CR.y + 4, 580, k); // в конце башня ниже плашки города — верх с люлькой виден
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
      <Sky t={t} h={1500} />
      {/* дальний город: Байтерек, шатёр Хан-Шатыр, жилые свечки — без огней */}
      <g fill="#111830"><rect x={-200} y={1380} width={1500} height={420} />
        {[[-120, 1250, 90], [0, 1300, 70], [820, 1230, 80], [930, 1280, 110], [1060, 1200, 90]].map(([x, y, w], i) => <rect key={i} x={x} y={y} width={w} height={600} />)}
        <path d="M140,1400 L160,1040 L178,1040 L198,1400Z" /><circle cx={169} cy={1020} r={30} fill="#3a3420" /><circle cx={162} cy={1012} r={9} fill="#6a5a30" opacity={.6} />
        <path d="M60,1050 Q169,1100 160,1040 M278,1050 Q169,1100 178,1040" stroke="#111830" strokeWidth={8} fill="none" />
        <path d="M720,1400 Q790,1240 830,1160 Q870,1240 950,1400Z" fill="#141c36" /><line x1={830} y1={1160} x2={834} y2={1100} stroke="#141c36" strokeWidth={5} /></g>
      <Haze y0={1100} y1={1500} o={.4} />
      {/* комплекс: башни пониже на общем подиуме, главная по центру */}
      {faces(250, 380, 780, 40, 11)}{faces(700, 840, 640, 50, 23)}{faces(380, 460, 980, 30, 37)}
      {faces(TX0, TX1, TOP, 60, 5, true)}
      {/* корона: скошенный верх, техэтаж, кран для люльки */}
      <path d={`M${TX0},${TOP + 60} L${TX0 + (TX1 - TX0) * .62},${TOP} L${TX1},${TOP + 36} L${TX1},${TOP + 48} L${TX0 + (TX1 - TX0) * .62},${TOP + 14} L${TX0},${TOP + 72}Z`} fill="#c8d4ec" opacity={.5} />
      <g stroke="#6a7488" strokeWidth={2.2} fill="none"><path d={`M${CR.x - 30},${TOP + 32} L${CR.x - 30},${TOP + 14} L${CR.x + 46},${TOP + 14} L${CR.x + 46},${TOP + 40}`} /></g>
      {[CR.x - 18, CR.x + 22].map((x, i) => <line key={i} x1={x + (i ? 24 : -12)} y1={TOP + 16} x2={x + sw * .3} y2={CR.y - 10} stroke="#2a2e38" strokeWidth={.7} />)}
      {/* люлька: перила, сетка, пол, двое машут — мир 1:10 от крупного плана */}
      <g transform={`translate(${CR.x},${CR.y}) rotate(${sw}) scale(.1)`}>
        <Fig who="wash" x={-110} y={-6} s={.3} t={t} m="wave" seed={2} /><Fig who="g2" x={110} y={-6} s={.3} t={t} m="wave_hi" seed={3} talk torch={1} />
        <rect x={-290} y={-150} width={580} height={10} fill="#9aa0aa" /><rect x={-290} y={-90} width={580} height={8} fill="#8a909a" />
        {[-290, -145, 0, 145, 282].map(x => <rect key={x} x={x} y={-150} width={8} height={160} fill="#8a909a" />)}
        {Array.from({ length: 24 }, (_, i) => <line key={i} x1={-290 + i * 25} y1={-90} x2={-290 + i * 25} y2={-40} stroke="#6a707a" strokeWidth={2} />)}
        <rect x={-296} y={-40} width={592} height={56} fill="#6a707a" /><rect x={-296} y={-40} width={592} height={10} fill="#b8bec8" /><rect x={-296} y={16} width={592} height={12} fill="#2a2e36" />
        {[-250, 250].map(x => <rect key={x} x={x - 20} y={-70} width={40} height={40} rx={6} fill="#c84a20" />)}
        <text x={0} y={2} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={30} fill="#e8e8ec" opacity={.7}>CLEAN·KZ</text>
        <circle cx={110} cy={-210} r={200} fill="url(#fCold)" opacity={.45} style={{ mixBlendMode: 'screen' } as any} /></g>
      {/* на общем плане люлька — светящаяся точка у самой крыши (фонарик мойщика) */}<circle cx={CR.x + 11} cy={CR.y - 18} r={18 * k} fill="url(#kGl)" opacity={k} /><circle cx={CR.x + 11} cy={CR.y - 18} r={2.2 * k} fill="#fff8e8" opacity={k} />
      {/* подиум и площадь: толпа крошечная, телефоны */}
      <rect x={200} y={1700} width={700} height={70} fill="#141a2c" /><rect x={-200} y={1770} width={1500} height={300} fill="#0c1020" />
      <Phones y0={1775} y1={1830} n={60} t={t} seed={4} s={.6} />
    </g>
  </KShot>; };

// ── ШЫМКЕНТ: Парк Независимости — золотой шанырак на кольце из колонн над площадью Ордабасы; света нет, золото ловит луну
export const KzShymkent: React.FC<ShotP> = ({ t }) => { const z = 1 + .05 * t; const cx = 540, cy = 760, R = 330;
  return <KShot t={t} id="kshy"><g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
    <Sky t={t} h={1300} />
    <defs><linearGradient id="kGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0d07a" /><stop offset=".5" stopColor="#a8782a" /><stop offset="1" stopColor="#4a3210" /></linearGradient>
      <linearGradient id="kCol" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5a5e6e" /><stop offset=".4" stopColor="#c8ccd8" /><stop offset="1" stopColor="#3a3e4c" /></linearGradient>
      <linearGradient id="kHill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e2a24" /><stop offset="1" stopColor="#0a0e0c" /></linearGradient></defs>
    {/* дальние кварталы без огней */}<g fill="#121a30">{[[-60, 1040, 160, 300], [120, 1080, 120, 260], [760, 1050, 140, 300], [900, 1010, 200, 340]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} /><Wins x={x} y={y} w={w} h={h} cols={5} rows={9} seed={i * 9} lit={.05} /></g>)}</g>
    {/* холм с лестницей */}<path d="M-100,1300 Q540,980 1180,1300 L1180,1500 L-100,1500Z" fill="url(#kHill)" />
    {Array.from({ length: 14 }, (_, i) => <line key={i} x1={440 - i * 6} y1={1060 + i * 18} x2={640 + i * 6} y2={1060 + i * 18} stroke="#3a4450" strokeWidth={4} />)}
    {/* задняя половина колоннады */}{Array.from({ length: 40 }, (_, i) => { const a = Math.PI + i * Math.PI / 39; const x = cx + Math.cos(a) * R, y = 1040 + Math.sin(a) * 50;
      return <rect key={'b' + i} x={x - 4} y={cy + 40 + Math.sin(a) * 50} width={8} height={y - cy - 40 - Math.sin(a) * 50 + 20} fill="#3a3e4c" />; })}
    {/* шанырак: кольцо-купол, решётка уыков, золото */}
    <path d={`M${cx - R},${cy + 40} Q${cx},${cy - 260} ${cx + R},${cy + 40} Q${cx},${cy + 110} ${cx - R},${cy + 40}Z`} fill="url(#kGold)" opacity={.92} />
    {Array.from({ length: 13 }, (_, i) => { const f = i / 12; const x = cx - R + 2 * R * f; return <path key={'u' + i} d={`M${x},${cy + 40 + Math.sin(f * Math.PI) * 60} Q${cx + (x - cx) * .4},${cy - 120} ${cx},${cy - 105}`} stroke="#3a2a0c" strokeWidth={5} fill="none" opacity={.7} />; })}
    <ellipse cx={cx} cy={cy - 108} rx={70} ry={22} fill="none" stroke="#f0d890" strokeWidth={10} />
    {[-1, 1].map(d => <path key={d} d={`M${cx - 60},${cy - 108} L${cx + 60},${cy - 108} M${cx},${cy - 128} L${cx},${cy - 88}`} stroke="#f0d890" strokeWidth={6} transform={`rotate(${d * 45} ${cx} ${cy - 108}) scale(1 .32) translate(0,${(cy - 108) * (1 / .32 - 1)})`} />)}
    <path d={`M${cx + 80},${cy - 150} Q${cx + 220},${cy - 100} ${cx + R - 20},${cy + 20}`} stroke="#fff4d0" strokeWidth={7} fill="none" opacity={.55} strokeLinecap="round" />
    {/* передняя половина колоннады — с бликом луны */}{Array.from({ length: 40 }, (_, i) => { const a = i * Math.PI / 39; const x = cx + Math.cos(a) * R, yb = 1050 + Math.sin(a) * 60, yt = cy + 40 + Math.sin(a) * 60;
      return <rect key={'f' + i} x={x - 6} y={yt} width={12} height={yb - yt} fill="url(#kCol)" />; })}
    <ellipse cx={cx} cy={1056} rx={R + 20} ry={64} fill="none" stroke="#5a6070" strokeWidth={10} />
    <Haze y0={1000} y1={1400} o={.35} />
    {/* площадь Ордабасы: толпа с телефонами */}<rect x={-100} y={1380} width={1280} height={700} fill="#14161e" />
    {Array.from({ length: 8 }, (_, i) => <line key={i} x1={-100} y1={1400 + i * i * 9} x2={1180} y2={1400 + i * i * 9} stroke="#1e2028" strokeWidth={3} />)}
    <Crowd y0={1440} y1={1520} n={26} t={t} s0={.2} s1={.26} seed={41} dark={.75} />
    <Phones y0={1250} y1={1360} n={30} t={t} seed={8} />
    <Crowd y0={1640} y1={1760} n={9} t={t} s0={.38} s1={.46} seed={44} dark={.85} />
  </g></KShot>; };

// ── КАРАГАНДА: шахтный копёр с колёсами встал, терриконы на горизонте; шахтёры поднялись — лучи налобных фонарей
export const KzKaraganda: React.FC<ShotP> = ({ t }) => { const z = 1 + .05 * t;
  const lattice = (x0: number, x1: number, y0: number, y1: number, n: number) => <g stroke="#2a2e38" strokeWidth={5}>{Array.from({ length: n }, (_, i) => { const a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + 1) / n;
    return <g key={i}><line x1={x0} y1={a} x2={x1} y2={b} /><line x1={x1} y1={a} x2={x0} y2={b} /><line x1={x0} y1={b} x2={x1} y2={b} /></g>; })}</g>;
  return <KShot t={t} id="kkar"><g transform={`translate(540,960) scale(${z}) translate(-540,-780)`}>{/* сцена ниже плашки города: колёса копра видны */}
    <Sky t={t} h={1300} />
    <defs><linearGradient id="kTer" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2a2a34" /><stop offset=".6" stopColor="#16161e" /><stop offset="1" stopColor="#0c0c12" /></linearGradient></defs>
    {/* терриконы */}{[[160, 1150, 360], [760, 1100, 420], [1040, 1180, 260]].map(([x, y, w], i) => <g key={i}><path d={`M${x - w},1300 L${x},${y} L${x + w},1300Z`} fill="url(#kTer)" />
      {Array.from({ length: 5 }, (_, j) => <path key={j} d={`M${x - j * 30 - 20},${y + 40 + j * 30} l-${40 + j * 10},${30}`} stroke="#3a3a46" strokeWidth={3} opacity={.6} />)}</g>)}
    <Haze y0={1050} y1={1330} o={.45} />
    {/* надшахтное здание и копёр */}<rect x={240} y={1050} width={520} height={300} fill="#22252e" /><Wins x={240} y={1070} w={520} h={240} cols={12} rows={4} seed={3} lit={0} />
    <path d="M240,1050 L500,960 L760,1050Z" fill="#1a1c24" />
    <g>{lattice(380, 460, 420, 1050, 12)}{lattice(560, 640, 420, 1050, 12)}
      <path d="M460,1050 L700,560 L720,570 L490,1050Z" fill="#2a2e38" />{lattice(600, 700, 560, 1050, 8)}
      <rect x={360} y={400} width={300} height={30} fill="#30343e" /><rect x={360} y={400} width={300} height={6} fill="#6a7080" />
      {[440, 590].map((x, i) => <g key={x} transform={`rotate(${i ? -2 : 3} ${x} 360)`}><circle cx={x} cy={360} r={74} fill="none" stroke="#3a3e4a" strokeWidth={12} /><circle cx={x} cy={360} r={74} fill="none" stroke="#8a90a0" strokeWidth={3} opacity={.6} strokeDasharray="40 200" />
        {Array.from({ length: 8 }, (_, j) => <line key={j} x1={x} y1={360} x2={x + Math.cos(j * Math.PI / 4) * 70} y2={360 + Math.sin(j * Math.PI / 4) * 70} stroke="#3a3e4a" strokeWidth={5} />)}<circle cx={x} cy={360} r={12} fill="#5a5e6a" /></g>)}
      <circle cx={515} cy={300} r={10} fill="#c8302a" opacity={.4} /></g>
    {/* звезда на копре (советская) погасла */}<path d="M515,250 l9,22 h24 l-19,14 l7,23 l-21,-14 l-21,14 l7,-23 l-19,-14 h24z" fill="#5a1a18" />
    <rect x={-100} y={1330} width={1280} height={700} fill="#121318" />
    {/* шахтёры: каски, лучи налобных фонарей */}{[[160, 1480, .24], [330, 1520, .27], [700, 1470, .23], [860, 1540, .29], [1000, 1500, .25], [520, 1640, .36]].map(([x, y, s], i) => <g key={i}>
      <path d={`M${x},${y - 1100 * s} L${x - 260 + hash(i) * 200},${y - 1500} L${x - 60 + hash(i) * 200},${y - 1560}Z`} fill="#fff4d8" opacity={.12} style={{ filter: 'blur(6px)' }} />
      <Fig who={(['dad', 'wash', 'c3', 'g5', 'dad', 'wash'] as any)[i]} x={x} y={y} s={s} t={t} walk={1} seed={60 + i} dark={.88} yaw={i % 2 ? 30 : -20} />
      <path d={`M${x - 100 * s},${y - 1075 * s} Q${x},${y - 1205 * s} ${x + 100 * s},${y - 1075 * s}Z`} fill="#e0b020" /><rect x={x - 112 * s} y={y - 1083 * s} width={224 * s} height={18 * s} rx={8 * s} fill="#c89a18" /><circle cx={x} cy={y - 1100 * s} r={18 * s} fill="#fff8e0" /><circle cx={x} cy={y - 1100 * s} r={90 * s} fill="url(#kGl)" /></g>)}
  </g></KShot>; };

// ── ТУРКЕСТАН: мавзолей Ходжи Ахмеда Яссауи — огромный портал-пештак с торчащими балками, рядом голубой ребристый купол; люди со свечами и телефонами
export const KzTurkestan: React.FC<ShotP> = ({ t }) => { const z = 1 + .05 * t;
  return <KShot t={t} id="ktur"><g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
    <Sky t={t} h={1300} />
    <defs><linearGradient id="kBrick" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5a4632" /><stop offset=".55" stopColor="#8a6c4c" /><stop offset="1" stopColor="#3a2c1e" /></linearGradient>
      <linearGradient id="kDome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1a4a5a" /><stop offset=".4" stopColor="#3a8aa0" /><stop offset="1" stopColor="#0e2a34" /></linearGradient></defs>
    {/* купол на барабане справа */}<rect x={680} y={720} width={260} height={260} fill="url(#kBrick)" />
    <path d="M660,730 Q660,440 810,420 Q960,440 960,730Z" fill="url(#kDome)" />
    {Array.from({ length: 11 }, (_, i) => { const x = 680 + i * 26; return <path key={i} d={`M${x},730 Q${x + (810 - x) * .3},500 810,425`} stroke="#0c2228" strokeWidth={3} fill="none" opacity={.7} />; })}
    <path d="M700,690 Q720,520 800,450" stroke="#a8e0ec" strokeWidth={6} fill="none" opacity={.4} />
    {/* пештак: высокий портал, ниша-арка, балки из кладки, угловые башни */}
    <rect x={130} y={500} width={560} height={820} fill="url(#kBrick)" />
    {Array.from({ length: 40 }, (_, i) => <line key={i} x1={130} y1={510 + i * 20} x2={690} y2={510 + i * 20} stroke="#3a2c1e" strokeWidth={2} opacity={.35} />)}
    <path d="M260,1320 L260,760 Q410,580 560,760 L560,1320Z" fill="#1c140e" /><path d="M300,1320 L300,800 Q410,660 520,800 L520,1320Z" fill="#120c08" />
    {Array.from({ length: 22 }, (_, i) => { const y = 540 + (i % 11) * 70, x = i < 11 ? 140 : 640; return <rect key={'bm' + i} x={x + (i < 11 ? -40 : 30)} y={y} width={50} height={12} fill="#4a3624" />; })}
    {[110, 650].map(x => <g key={x}><rect x={x} y={560} width={80} height={760} rx={30} fill="url(#kBrick)" />{Array.from({ length: 30 }, (_, i) => <line key={i} x1={x} y1={580 + i * 24} x2={x + 80} y2={580 + i * 24} stroke="#3a2c1e" strokeWidth={2} opacity={.4} />)}</g>)}
    <rect x={270} y={720} width={280} height={30} fill="#2a6a80" opacity={.7} />{Array.from({ length: 10 }, (_, i) => <rect key={i} x={278 + i * 28} y={726} width={16} height={18} fill="#c8e0e8" opacity={.5} />)}
    <path d="M140,500 L690,500" stroke="#c8a880" strokeWidth={4} opacity={.5} />
    <Haze y0={1150} y1={1360} o={.35} />
    <rect x={-100} y={1320} width={1280} height={700} fill="#16120e" />
    <Crowd y0={1400} y1={1470} n={22} t={t} s0={.2} s1={.24} seed={51} dark={.8} />
    <Phones y0={1150} y1={1280} n={26} t={t} seed={12} />
    {/* свечи у ног */}{Array.from({ length: 14 }, (_, i) => { const x = 60 + i * 72 + hash(i) * 30, y = 1560 + hash(i + 3) * 60; return <g key={'cn' + i}><rect x={x - 5} y={y} width={10} height={26} fill="#e8e0d0" /><ellipse cx={x} cy={y - 8} rx={5} ry={10 + Math.sin(t * 9 + i) * 2} fill="#ffcc60" /><circle cx={x} cy={y - 6} r={40} fill="url(#kGl)" opacity={.5} /></g>; })}
    <Crowd y0={1700} y1={1790} n={8} t={t} s0={.4} s1={.46} seed={53} dark={.85} />
  </g></KShot>; };

// ── ПАВЛОДАР: набережная Иртыша, над рекой — силуэт Благовещенского собора с куполами; луна в воде, люди на набережной
export const KzPavlodar: React.FC<ShotP> = ({ t }) => { const z = 1 + .05 * t;
  return <KShot t={t} id="kpav"><g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
    <Sky t={t} h={1200} />
    <defs><linearGradient id="kRiv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2648" /><stop offset="1" stopColor="#060a16" /></linearGradient></defs>
    {/* дальний берег: кварталы и собор */}<g fill="#10162a">{[[-60, 900, 220], [180, 940, 160], [820, 920, 260]].map(([x, y, w], i) => <g key={i}><rect x={x} y={y} width={w} height={200} /><Wins x={x} y={y} w={w} h={190} cols={8} rows={6} seed={i * 5} lit={.04} /></g>)}</g>
    <g><rect x={420} y={800} width={260} height={300} fill="#1c2238" /><rect x={500} y={700} width={100} height={110} fill="#1c2238" />
      {[[550, 690, 54], [450, 800, 32], [650, 800, 32]].map(([x, y, r], i) => <g key={i}><path d={`M${x - r},${y} Q${x - r},${y - r * 1.4} ${x},${y - r * 1.9} Q${x + r},${y - r * 1.4} ${x + r},${y}Z`} fill="#8a7a3a" /><path d={`M${x - r * .6},${y - r * .3} Q${x - r * .5},${y - r * 1.2} ${x},${y - r * 1.8}`} stroke="#f0e0a0" strokeWidth={4} fill="none" opacity={.6} />
        <line x1={x} y1={y - r * 1.9} x2={x} y2={y - r * 1.9 - 40} stroke="#c8b870" strokeWidth={4} /><line x1={x - 12} y1={y - r * 1.9 - 28} x2={x + 12} y2={y - r * 1.9 - 28} stroke="#c8b870" strokeWidth={4} /></g>)}
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${440 + i * 50},1000 L${440 + i * 50},940 Q${455 + i * 50},920 ${470 + i * 50},940 L${470 + i * 50},1000Z`} fill="#0c1020" />)}</g>
    <rect x={-100} y={1100} width={1280} height={20} fill="#0c1020" />
    {/* Иртыш: лунная дорожка, рябь */}<rect x={-100} y={1120} width={1280} height={400} fill="url(#kRiv)" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={800 - i * 4 + Math.sin(t * 2 + i) * 14} y={1130 + i * 22} width={60 + i * 6} height={4} fill="#c8d4f0" opacity={.5 - i * .025} />)}
    {Array.from({ length: 20 }, (_, i) => <line key={'w' + i} x1={hash(i) * 1080} y1={1140 + hash(i + 4) * 360} x2={hash(i) * 1080 + 60} y2={1140 + hash(i + 4) * 360} stroke="#2a3a60" strokeWidth={3} />)}
    {/* набережная: парапет, фонари мёртвые, люди */}<rect x={-100} y={1500} width={1280} height={60} fill="#3a3e4a" /><rect x={-100} y={1500} width={1280} height={8} fill="#6a7080" />
    {[120, 520, 920].map(x => <g key={x}><rect x={x} y={1160} width={10} height={340} fill="#22252e" /><path d={`M${x + 5},1160 q40,-20 70,10`} stroke="#22252e" strokeWidth={8} fill="none" /><rect x={x + 60} y={1166} width={30} height={14} rx={6} fill="#30343e" /></g>)}
    <rect x={-100} y={1560} width={1280} height={500} fill="#15161c" />
    <Crowd y0={1590} y1={1680} n={12} t={t} s0={.36} s1={.44} seed={71} dark={.85} />
    <Phones y0={1350} y1={1450} n={14} t={t} seed={19} />
  </g></KShot>; };
