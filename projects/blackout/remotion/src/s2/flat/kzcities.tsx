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
import { FDefs, Sky, Haze, Crowd, Fig, Car, Dog, Cat, Pigeons } from './street';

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
      {/* по фото (Викисклад: AbuDhabiPlaza.jpg, Astana_-_190217): главная — тонкая синяя стеклянная, плоский верх с ажурной рамкой-короной,
          под верхом уступ; слева вплотную два стеклянных офисных корпуса ~40 % высоты; отель и жилой — низкие; вокруг 10–15-этажки, высоток нет */}
      {faces(780, 880, 1450, 0, 41)}{faces(690, 790, 1420, 0, 37)}
      {faces(300, 410, 1120, 0, 11)}{faces(380, 470, 1090, 0, 23)}
      {faces(TX0, TX1, TOP + 300, 0, 5, true)}{faces(TX0 + 34, TX1, TOP, 0, 6, true)}
      <rect x={TX0 + 34} y={TOP + 296} width={TX1 - TX0 - 34} height={6} fill="#8aa0c8" opacity={.5} /><rect x={TX0} y={TOP + 300} width={34} height={5} fill="#c8d4ec" opacity={.6} />
      {/* корона: ажурная рамка над плоской крышей */}<g stroke="#5a6478" strokeWidth={3} fill="none"><rect x={TX0 + 38} y={TOP - 56} width={TX1 - TX0 - 42} height={56} />
        {Array.from({ length: 7 }, (_, i) => <line key={i} x1={TX0 + 38 + i * (TX1 - TX0 - 42) / 6} y1={TOP - 56} x2={TX0 + 38 + i * (TX1 - TX0 - 42) / 6} y2={TOP} />)}</g>
      <g stroke="#6a7488" strokeWidth={2.2} fill="none"><path d={`M${CR.x - 30},${TOP + 2} L${CR.x - 30},${TOP - 14} L${CR.x + 46},${TOP - 14} L${CR.x + 46},${TOP + 20}`} /></g>
      {[CR.x - 18, CR.x + 22].map((x, i) => <line key={i} x1={x + (i ? 24 : -12)} y1={TOP - 12} x2={x + sw * .3} y2={CR.y - 10} stroke="#2a2e38" strokeWidth={.7} />)}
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

// v20e (отзыв: «почему на здания перешёл — лучше бытовые примеры, как терминал в Шымкенте»): Астана — здание с мойщиками,
// остальные города — бытовые сценки без наших героев. Шымкент — терминал (кадр серии term).

// ── ҚАРАҒАНДЫ: застряли в лифте — кабина, кнопки мёртвые, мигает только «вызов диспетчера», свет — телефон
export const KzLift: React.FC<ShotP> = ({ t }) => { const bang = 0; const blink = Math.floor(t * 4) % 2;
  return <KShot t={t} id="klift" hh={2.5}><g transform={`translate(${bang},0)`}>
    <defs><linearGradient id="kSteel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2a2e36" /><stop offset=".5" stopColor="#4a505c" /><stop offset="1" stopColor="#22262e" /></linearGradient>
      <linearGradient id="kSteelL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#14161c" /><stop offset="1" stopColor="#2e323a" /></linearGradient>
      <radialGradient id="kPh" cx=".55" cy=".35" r=".6"><stop offset="0" stopColor="#fff4dc" stopOpacity=".55" /><stop offset="1" stopColor="#fff4dc" stopOpacity="0" /></radialGradient></defs>
    {/* кабина: задняя стена со шлифовкой, боковые в перспективе, пол, потолок с мёртвой лампой */}
    <rect width={1080} height={1920} fill="#0a0b0e" />
    <path d="M220,300 L860,300 L860,1560 L220,1560Z" fill="url(#kSteel)" />
    {Array.from({ length: 60 }, (_, i) => <line key={i} x1={220 + i * 10.7} y1={300} x2={220 + i * 10.7} y2={1560} stroke="#fff" strokeWidth={1} opacity={.03 + (i % 3) * .015} />)}
    <path d="M0,80 L220,300 L220,1560 L0,1840Z" fill="url(#kSteelL)" /><path d="M1080,80 L860,300 L860,1560 L1080,1840Z" fill="url(#kSteelL)" transform="matrix(-1 0 0 1 1080 0) translate(0,0)" />
    <path d="M0,80 L1080,80 L860,300 L220,300Z" fill="#1a1c22" /><rect x={420} y={150} width={240} height={60} rx={10} fill="#2a2c32" /><rect x={430} y={160} width={220} height={40} rx={8} fill="#3a3c44" />
    <path d="M0,1840 L220,1560 L860,1560 L1080,1840 L1080,1920 L0,1920Z" fill="#1c1a18" />{Array.from({ length: 7 }, (_, i) => <line key={i} x1={220 - i * 31} y1={1560 + i * 40} x2={860 + i * 31} y2={1560 + i * 40} stroke="#2a2622" strokeWidth={3} />)}
    {/* закрытые двери лифта со щелью, табло этажа мёртвое; панель кнопок справа на задней стене, мигает только «вызов» */}
    <rect x={300} y={360} width={440} height={1200} fill="#2a2e36" /><rect x={300} y={360} width={218} height={1200} fill="url(#kSteel)" /><rect x={522} y={360} width={218} height={1200} fill="url(#kSteel)" />
    <rect x={518} y={360} width={4} height={1200} fill="#050608" /><rect x={290} y={350} width={460} height={14} fill="#5a606c" /><rect x={286} y={350} width={14} height={1210} fill="#5a606c" /><rect x={740} y={350} width={14} height={1210} fill="#5a606c" />
    <rect x={460} y={318} width={120} height={28} rx={4} fill="#0a0a0c" /><text x={520} y={340} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={24} fill="#3a1a14">– –</text>
    <g transform="translate(790,700)"><rect x={-34} y={0} width={68} height={330} rx={8} fill="#1a1c22" stroke="#8a909c" strokeWidth={3} />
      {Array.from({ length: 10 }, (_, i) => <g key={i}><circle cx={-14 + (i % 2) * 28} cy={30 + Math.floor(i / 2) * 44} r={11} fill="#3a3e46" stroke="#6a707c" strokeWidth={2} />
        <text x={-14 + (i % 2) * 28} y={35 + Math.floor(i / 2) * 44} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={11} fill="#8a909c">{i + 1}</text></g>)}
      <circle cx={0} cy={292} r={16} fill={blink ? '#e8b020' : '#5a4010'} /><circle cx={0} cy={292} r={blink ? 40 : 0} fill="url(#kGl)" opacity={.6} /></g>
    <rect x={230} y={1100} width={620} height={16} rx={8} fill="#8a909c" /><rect x={230} y={1100} width={620} height={5} rx={3} fill="#d8dce4" opacity={.6} />
    {/* люди (2026-12-15: «персонажи не похожи — надо, чтобы их можно было распознать»): у каждого одно ясное дело, лица на свету.
        Мужчина у панели раз за разом жмёт «вызов»; женщина в красном пальто светит телефоном; бабушка сидит на клетчатой сумке. */}
    <CheckBag x={210} y={1665} s={1.15} />
    <Fig who="babu" x={210} y={1760} s={.8} t={t} pose="sit" yaw={25} seed={83} dark={.12} expr="sad" look={[.4, -.1]} arms={[{ hand: [-20, 560], pose: 'relaxed' }, { hand: [40, 570], pose: 'relaxed' }]} />
    <Fig who="dad" x={640} y={1700} s={.82} t={t} yaw={-35} seed={82} dark={.12} expr="annoyed" talk look={[.5, -.2]}
      arms={[{ hand: [-60, 560], pose: 'hip_rest' }, { hand: [178 - (Math.floor(t * 6) % 2 ? 7 : 0), 140], pose: 'point_side', hint: [1, -.2] }]} />
    <Fig who="liftW" x={420} y={1880} s={.98} t={t} yaw={15} seed={81} dark={.1} expr="worried" phone={1} look={[.3, -.3]} />
    <ellipse cx={600} cy={900} rx={520} ry={700} fill="url(#kPh)" style={{ mixBlendMode: 'screen' } as any} />
  </g></KShot>; };

// клетчатая сумка-«челночница» (сиденье бабушки в лифте)
const CheckBag: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <defs><pattern id="kChk" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#e8e4dc" /><rect width="18" height="36" fill="#2a4a8a" opacity=".75" /><rect width="36" height="18" fill="#b8302a" opacity=".55" /></pattern>
    <linearGradient id="kBagSh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity=".45" /><stop offset=".35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".5" /></linearGradient></defs>
  <ellipse cx={0} cy={6} rx={190} ry={22} fill="#000" opacity={.5} />
  <path d="M-170,0 Q-178,-120 -160,-230 Q0,-252 160,-230 Q178,-120 170,0 Q0,12 -170,0Z" fill="url(#kChk)" />
  <path d="M-170,0 Q-178,-120 -160,-230 Q0,-252 160,-230 Q178,-120 170,0 Q0,12 -170,0Z" fill="url(#kBagSh)" />
  <path d="M-160,-230 Q0,-252 160,-230" stroke="#1a1a1e" strokeWidth={8} fill="none" />
  {[-70, 70].map(hx => <path key={hx} d={`M${hx - 30},-238 Q${hx},-300 ${hx + 30},-238`} stroke="#2a2a30" strokeWidth={10} fill="none" />)}
</g>;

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
    <Sky t={t} h={1100} />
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
    <Sky t={t} h={1000} />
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
