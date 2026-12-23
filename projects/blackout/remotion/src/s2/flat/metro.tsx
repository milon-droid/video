// «Блэкаут» с.2 v15: метро подробнее (по фото вагонов Hyundai Rotem алматинского метро: светло-серые стены, синие продольные
// диваны, хромированные стойки и верхний поручень с ручками-петлями, две световые полосы на потолке, табло над дверью,
// схема 1-й линии, двери с жёлтой кромкой), торможение → реакции крупно → свет гаснет → фонари телефонов →
// тоннель: люди идут к камере, свет направлен ВПЕРЁД под ноги, по шпалам.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { FT } from '../../fd/ftext';
import { Person, RigDefs, Who } from '../../s1/rig';
import { ShotP, Frame2, tk } from '../common2';
import { VO_AT } from '../timeline.mjs';
import { ease, lerp, clamp, handheld, shake, hash, P, Cam, InWorld, poly } from '../kit';
import { FDefs, Fig, Layer, Cam2 } from './street';

const vo = (id: string, T: number, t: number) => VO_AT(id) - (T - t);
const STATIONS = ['Райымбек батыр', 'Жібек жолы', 'Алмалы', 'Абай', 'Байқоңыр', 'Әуезов театры', 'Алатау', 'Сайран', 'Мәскеу'];
const Box: React.FC<{ t: number; id: string; sh?: [number, number]; children: React.ReactNode; hh?: number; bg?: string }> = ({ t, id, sh = [0, 0], children, hh = 3, bg = '#04050a' }) => { const [hx, hy, hr] = handheld(t, hh, id);
  return <AbsoluteFill style={{ background: bg }}><svg viewBox="0 0 1080 1920" width="100%" height="100%"><RigDefs /><FDefs />
    <defs><radialGradient id="mPh" cx=".5" cy="0" r="1"><stop offset="0" stopColor="#f4f8ff" stopOpacity=".55" /><stop offset="1" stopColor="#f4f8ff" stopOpacity="0" /></radialGradient>
      <radialGradient id="mPool" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#e8f0ff" stopOpacity=".5" /><stop offset="1" stopColor="#e8f0ff" stopOpacity="0" /></radialGradient></defs>
    <g transform={`translate(${hx + sh[0]},${hy + sh[1]}) rotate(${hr} 540 960)`}>{children}</g></svg></AbsoluteFill>; };

// ── ВАГОН: общий для всех планов в метро. L — свет (1 горит, 0 погас), sp — скорость за окнами, lurch — качка от тормоза ──
// подвесная ручка: ремешок + треугольная пластиковая ручка (фото пользователя, 2026-12-15: «стойки убери, оставь такие штучки»)
export const Handle: React.FC<{ x: number; y: number; k?: number; c?: (a: string, b: string) => string }> = ({ x, y, k = 1, c = a => a }) => <g transform={`translate(${x},${y}) scale(${k})`}>
  <rect x={-16} y={-14} width={32} height={30} rx={10} fill={c('#c8ced6', '#2a2c32')} stroke="#5a6068" strokeWidth={3} />
  <rect x={-10} y={14} width={20} height={96} rx={4} fill={c('#2f6fd0', '#16233c')} /><rect x={-10} y={14} width={6} height={96} fill="#fff" opacity={.18} />
  <path d="M0,104 L-50,214 Q-54,230 -38,230 L38,230 Q54,230 50,214Z" fill="none" stroke={c('#2f6fd0', '#16233c')} strokeWidth={20} strokeLinejoin="round" />
  <path d="M-6,118 L-40,204" stroke="#fff" strokeWidth={4} opacity={.25} strokeLinecap="round" />
</g>;

export const Car: React.FC<{ t: number; L: number; sp: number; lurch: number; sparks?: number }> = ({ t, L, sp, lurch, sparks = 0 }) => {
  const c = (on: string, off: string) => L > .5 ? on : off; const seat = 1480, floor = 1680;
  return <g>
    {/* потолок в перспективе: две световые полосы, решётки вентиляции */}
    <path d="M-100,0 L1180,0 L1180,300 L-100,300Z" fill={c('#dfe2e6', '#121318')} />
    {[0, 1].map(i => <path key={i} d={`M${-100},${70 + i * 150} L1180,${70 + i * 150} L1180,${110 + i * 150} L-100,${110 + i * 150}Z`} fill={c('#fffdf2', '#1a1b20')} />)}
    {L > .5 && [0, 1].map(i => <rect key={'g' + i} x={-100} y={50 + i * 150} width={1280} height={80} fill="#fffbe8" opacity={.25} style={{ filter: 'blur(14px)' }} />)}
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={i * 150 - 40} y={132} width={90} height={22} rx={4} fill={c('#c8ccd2', '#16171c')} />)}
    {/* стена напротив */}<rect x={-100} y={300} width={1280} height={floor - 300} fill={c('#cdd0d4', '#1c1d23')} />
    {/* рекламные короба и схема линии над окнами */}
    <rect x={-60} y={330} width={420} height={110} rx={6} fill={c('#f4f6f8', '#1a1b20')} /><circle cx={0} cy={385} r={34} fill={c('#d8262a', '#3a1a1a')} /><FT mw={56} x={0} y={398} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={36} fill="#fff">M</FT><FT mw={300} x={50} y={378} fontFamily="Int" fontWeight={800} fontSize={22} fill={c('#1a1c22', '#3a3c44')}>1-ші желі · Линия 1</FT><FT mw={300} x={50} y={410} fontFamily="Int" fontWeight={600} fontSize={18} fill={c('#5a5e66', '#2a2c32')}>Не прислоняться к дверям</FT>
    <rect x={390} y={330} width={660} height={110} rx={6} fill={c('#f4f6f8', '#1a1b20')} /><line x1={446} y1={366} x2={1014} y2={366} stroke="#d8262a" strokeWidth={7} opacity={L > .5 ? 1 : .3} />
    {STATIONS.map((n, i) => { const x = 446 + i * 71; const cur = n === 'Байқоңыр'; return <g key={n} opacity={L > .5 ? 1 : .3}><circle cx={x} cy={366} r={cur ? 11 : 7} fill={cur ? '#d8262a' : '#fff'} stroke="#d8262a" strokeWidth={3} />
      <FT mw={70} x={x} y={400 + (i % 2) * 22} textAnchor="middle" fontFamily="Int" fontWeight={cur ? 800 : 600} fontSize={cur ? 16 : 12} fill="#1a1c22">{n}</FT></g>; })}
    {/* окна: тоннель (кабели, тюбинги) несётся; на тормозе — искры */}
    {[0, 1].map(i => { const wx = 40 + i * 520; const W = 470; return <g key={i}><rect x={wx} y={470} width={W} height={430} rx={34} fill="#050608" />
      <g clipPath={`url(#mw4${i})`}><defs><clipPath id={`mw4${i}`}><rect x={wx} y={470} width={W} height={430} rx={34} /></clipPath></defs>
        {[0, 1, 2, 3, 4].map(k => <line key={k} x1={wx - 400} x2={wx + 900} y1={560 + k * 26} y2={560 + k * 26} stroke="#24262a" strokeWidth={6} />)}
        {Array.from({ length: 5 }, (_, k) => { const x = wx + ((k * 260 - t * 2600 * sp) % 1300 + 1300) % 1300 - 300; return <g key={k}><rect x={x} y={480} width={16} height={420} fill="#2e3036" />{sp > .3 && <rect x={x - 200 * sp} y={480} width={200 * sp} height={420} fill="#2e3036" opacity={.25} />}</g>; })}
        {Array.from({ length: 6 }, (_, k) => { const x = wx + ((k * 230 + 80 - t * 2600 * sp) % 1380 + 1380) % 1380 - 300; return <circle key={'l' + k} cx={x} cy={520} r={6} fill="#ffcf7a" opacity={.8} />; })}
        {sparks > 0 && Array.from({ length: 14 }, (_, k) => { const a = (t * 9 + hash(k + i * 20)) % 1; return <line key={'s' + k} x1={wx + 60 + hash(k) * W} y1={880} x2={wx + 60 + hash(k) * W - 80 - a * 120} y2={880 - a * 160} stroke="#ffd27a" strokeWidth={3} opacity={sparks * (1 - a)} />; })}
        {sparks > 0 && <rect x={wx} y={760} width={W} height={140} fill="#ff9a3a" opacity={sparks * .25} style={{ filter: 'blur(20px)' }} />}
        {L > .5 && <rect x={wx} y={470} width={W} height={430} fill="#e8f0ff" opacity={.07} />}
        {/* отражение салона в стекле */}{L > .5 && <rect x={wx + 40} y={490} width={W * .5} height={60} fill="#fff" opacity={.06} transform={`skewX(-20)`} />}</g>
      <rect x={wx} y={470} width={W} height={430} rx={34} fill="none" stroke={c('#a4aab2', '#2a2c34')} strokeWidth={12} /></g>; })}
    {/* дверь справа (вход), жёлтая кромка; табло над ней */}
    <rect x={1000} y={300} width={180} height={floor - 300} fill={c('#b8bcc2', '#18191e')} /><rect x={1000} y={300} width={10} height={floor - 300} fill={c('#e8c43a', '#3a3420')} />
    <rect x={1030} y={470} width={140} height={600} rx={20} fill="#050608" />
    {/* продольный диван (синий), под ним — тёмная ниша */}
    <rect x={-100} y={seat - 400} width={1100} height={330} rx={26} fill={c('#2c5ea8', '#121e38')} />{Array.from({ length: 7 }, (_, i) => <rect key={'bk' + i} x={-60 + i * 170} y={seat - 390} width={150} height={300} rx={20} fill={c('#3468b8', '#14223e')} />)}
    <rect x={-100} y={seat - 90} width={1100} height={96} rx={22} fill={c('#2c5ea8', '#121e38')} /><rect x={-100} y={seat} width={1100} height={60} rx={10} fill={c('#eceef1', '#1a1b20')} />
    {Array.from({ length: 6 }, (_, i) => <line key={i} x1={80 + i * 170} y1={seat - 86} x2={80 + i * 170} y2={seat + 30} stroke="#173a72" strokeWidth={3} opacity={.7} />)}
    <rect x={-100} y={seat + 34} width={1100} height={floor - seat - 34} fill={c('#9ea3aa', '#16171c')} /><rect x={-100} y={seat + 34} width={1100} height={60} fill="#000" opacity={.25} />
    {/* пол: серый резиновый с точками, швы */}<rect x={-100} y={floor} width={1280} height={400} fill={c('#5e636b', '#0e0f13')} />
    {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={-80 + (i % 15) * 85 + (Math.floor(i / 15) % 2) * 40} cy={floor + 30 + Math.floor(i / 15) * 70} r={5} fill="#000" opacity={.18} />)}
    {/* стойки и верхний поручень с петлями (качаются на тормозе) */}
    <rect x={-100} y={300} width={1280} height={12} fill={c('#e6e9ee', '#2a2c32')} />
  </g>; };

// сидящие и стоящие пассажиры (одни и те же во всех планах вагона)
// v20b: «сидят впритык — в метро так не бывает»: трое с пустыми местами между ними (они же в крупных планах)
const SEATED: [Who, number, number, 0 | 1 | -1][] = [['babu', 270, 0, 0], ['g2', 480, 0, 0], ['dad', 960, 0, 0]];
// v20b: «у рук постоянно одно положение» — у каждого своя поза, на коленях кисть тыльной стороной (сидя низ кофты y≈530)
const SEAT_ARMS: Record<string, any> = {
  babu: [{ hand: [-10, 585], pose: 'fist', view: 'back', hint: [-1, .5] }, { hand: [22, 572], pose: 'relaxed', view: 'back', hint: [1, .5] }],   // сложила руки на коленях
  g2: [{ hand: [-52, 600], pose: 'relaxed', view: 'back', hint: [-1, .4] }, { hand: [54, 588], pose: 'relaxed', view: 'back', hint: [1, .5] }], // 2026-12-23 автор: у деда телефона нет вообще — обе ладони на коленях
  dad: [{ hand: [-78, 560], pose: 'fist', view: 'side', hint: [-1, .3] }, { hand: [62, 600], pose: 'relaxed', view: 'back', hint: [1, .4] }],    // кулак на бедре, ладонь на колене
};
export const Passengers: React.FC<{ t: number; L: number; lurch: number; phones?: number; scale?: number }> = ({ t, L, lurch, phones = 0 }) => <g>
  {SEATED.map(([w, x, ph, d], i) => <Fig key={w} who={w} x={x + lurch * 18} y={1770} s={.72} t={t} pose="sit" folds={.6} flare={0} arms={SEAT_ARMS[w]} lean={lurch * 14} dark={L > .5 ? .25 : .9} seed={i + 30} expr={lurch > .3 ? 'shock' : w === 'dad' ? 'sad' : 'neutral'}
    look={[lurch * .5 + (i % 2 ? .1 : -.1), lurch > .3 ? -.1 : .25]} phone={(L > .5 ? (ph ? d : 0) : phones > (i % 3) * .33 && i % 2 === 0 ? 1 : 0) as any} />)}
</g>;

// ── 1. МЕТРО: общий план вагона, Нурсултан стоит у стойки с сумкой; у «Байқоңыр» поезд резко тормозит ──
const HX = [130, 718], RY = 240;
export const Metro4: React.FC<ShotP> = ({ t, T }) => { const BR = 2.2; const br = ease(t, BR, BR + .5); const lurch = t > BR ? Math.sin(clamp((t - BR) / .8) * Math.PI) : 0; const [sx, sy] = shake(t, BR, .8, 20);
  const cam: Cam2 = { z: lerp(1.0, 1.06, t / 3.2), y: 40 }; const sp = 1 - br * .85;
  return <Box t={t} id="mt4" sh={[sx, sy]}>
    <Layer cam={cam} p={1}><Car t={t} L={1} sp={sp} lurch={lurch} sparks={t > BR ? 1 - ease(t, BR + .6, BR + 1) : 0} /><Passengers t={t} L={1} lurch={lurch} /></Layer>
    <Layer cam={cam} p={1.15}>
      {/* v20b («масштаб нарушен», «стойки убери — оставь ручки»): верхний поручень у камеры, ручки качаются вместе с рукой */}
      <rect x={-200} y={RY - 20} width={1500} height={34} rx={17} fill="#b8bec6" stroke="#3a4048" strokeWidth={3} /><rect x={-200} y={RY - 12} width={1500} height={8} fill="#f4f8fc" opacity={.8} />
      {[[HX[0], 14, 120], [HX[1], 16, 150]].map(([x, r, dr], i) => <g key={'h' + i} transform={`rotate(${lurch * r} ${x} ${RY})`}><rect x={x - 11} y={RY} width={22} height={dr + 30} fill="#2f6fd0" /><Handle x={x} y={RY + dr} k={1.1} /></g>)}
      {[-60, 330, 520, 1000].map((x, i) => <g key={'hb' + i} transform={`rotate(${lurch * 18 + Math.sin(t * 3 + i) * 3} ${x} ${RY})`}><Handle x={x} y={RY} k={1.1} /></g>)}
      <g transform={`rotate(${lurch * 14} ${HX[0]} ${RY})`}><Fig who="c1" x={-200} y={1950} s={1.2} t={t} lean={0} dark={.25} seed={41} /* 2026-12-19 правки v2: была обрезана краем по глазам → убрана из кадра (лицо целиком за краем) */ expr={lurch > .3 ? 'shock' : 'tense'} look={[.3, 0]} arms={[{ hand: [40, -270] /* rigcheck-ok: кадр 25 с — кисть на ручке */, pose: 'fist', hint: [1, .3] }, { hand: [-60, 470], pose: 'phone_grip', item: 'phone', hint: [-1, .6] }]} /></g>
      {/* Нурсултан: чёрный пуховик, сумка с перчатками, держится за поручень — после тренировки, в наушнике */}
      <g transform={`rotate(${lurch * 16} ${HX[1]} ${RY})`}><Fig who="alish" x={760} y={2020} s={1.28} t={t} lean={0} dark={.2} seed={2} expr="tense" /* v55: рот закрыт, рассказ за кадром */ look={[lurch * .6 - .15, lurch > .3 ? -.1 : .1]}
        arms={[{ hand: [-30, -255] /* rigcheck-ok */, pose: 'fist', hint: [-1, .7] } /* P0: ручка ниже (ремень длиннее), локоть согнут — рука не тянется «резиной» */, { hand: [112, 500], pose: 'fist', view: 'side', hint: [1, .3] }]} /></g>
    </Layer>
    <rect width={1080} height={1920} fill="#fff" opacity={t > BR && t < BR + .06 ? .25 : 0} />
  </Box>; };

// ── 2. РЕАКЦИИ КРУПНО (по 0,5 с): бабушка хватается за стойку, у девушки падает телефон, мужик проснулся, Нурсултан ──
const CarBG: React.FC<{ t: number; L?: number; pan: number }> = ({ t, L = 1, pan }) => <g style={{ filter: 'blur(10px)' }} transform={`translate(${-pan},${-300}) scale(1.6)`}><Car t={t} L={L} sp={.1} lurch={.6} /><Passengers t={t} L={L} lurch={.6} /></g>;
const R: [Who, any, [number, number], number][] = [['babu', 'shock', [.5, -.1], 300], ['g2', 'shock', [-.3, .4], 600], ['dad', 'worried', [.4, -.2], 200], ['alish', 'tense', [-.25, -.15], 450]];
export const MReact: React.FC<ShotP> = ({ t }) => { const i = Math.min(3, Math.floor(t / .37)); const k = t - i * .37; /* 2026-12-18: план короче (1,1 с) */ const [w, e, lk, pan] = R[i]; const [sx, sy] = shake(k, 0, .4, 12 - i * 2);
  const last = i === 3; const kk = last ? t - 1.5 : k;
  return <Box t={t} id={'mr' + i} sh={[sx, sy]} hh={5}><CarBG t={t} pan={pan} />
    <g transform={`translate(540,900) scale(${1 + .08 * ease(kk, 0, last ? .5 : .5)}) translate(-540,-900)`}>
      {/* v20: в общем плане бабушка, мужчина и усатый СИДЯТ — и в крупном сидят: за спиной синяя спинка сиденья, руками не за поручень */}
      {i < 3 && <g><rect x={0} y={1180} width={1080} height={300} rx={30} fill="#2a5ab0" /><rect x={0} y={1180} width={1080} height={26} fill="#4a7ad0" /><rect x={0} y={1480} width={1080} height={440} fill="#d8dce2" /></g>}
      <Person who={w} x={540} y={last ? 560 : 640} s={last ? 2.6 : 2.3} t={t} expr={e} look={lk} L={{ dark: .3 }} seed={i + 4} rimId="rimCold" lean={i === 0 ? -8 : i === 2 ? 6 : 0}
        arms={i === 0 ? [{ hand: [-96, 545], pose: 'relaxed' }, { hand: [96, 545], pose: 'relaxed' }] : i === 1 ? [{ hand: [-90, 540], pose: 'open_palm', hint: [-1, .5] }, { hand: [150, 560], pose: 'fist', hint: [1, .3] }] : undefined} /></g>
    {i === 1 && (() => { const f = ease(k, .05, .45); return <g transform={`translate(${300 - f * 60},${1500 + f * 380}) rotate(${-20 + f * 200})`}><rect x={-45} y={-90} width={90} height={180} rx={16} fill="#121318" /><rect x={-38} y={-80} width={76} height={150} rx={10} fill="#7fb2ff" opacity={.7} /></g>; })()}
    {last && <FT mw={400} x={540} y={1560} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={30} letterSpacing={5} fill="#ffc65a" opacity={ease(kk, .1, .3)}>20:03</FT>}
  </Box>; };

// ── 3. ТЕМНОТА: свет гаснет весь; по одному включаются фонари телефонов; Нурсултан в луче снизу ──
export const MDark: React.FC<ShotP> = ({ t, T }) => { const off = t > .35 || (t > .05 && Math.sin(t * 70) > 0); const L = off ? 0 : 1; const on = [1.3, 1.6, 1.9].filter(a => t > a).length;
  return <Box t={t} id="md" hh={4} bg="#000">
    <Layer cam={{ z: lerp(1.05, 1.12, t / 2.8), y: 40 }} p={1}><Car t={t} L={L} sp={0} lurch={0} /><Passengers t={t} L={L} lurch={0} phones={on / 3} /></Layer>
    {off && <rect width={1080} height={1920} fill="#000" opacity={.55} />}
    {/* 2026-12-18 автор: лучи фонариков вверх и белые точки убраны */}
    {/* Нурсултан крупнее слева, свет снизу от своего телефона после 1.9 */}
    <Person who="alish" x={260} y={800} s={1.8} t={t} expr="tense" talk={false} look={[.4, -.1]} L={{ dark: t > 1.9 ? .45 : .9 }} seed={2} rimId="rimCold"
      arms={[{ hand: [-90, 545], pose: 'relaxed' }, { hand: [120, 520], pose: 'phone_grip', item: 'phone', hint: [1, .5] }]} />
    {t > 1.9 && <ellipse cx={330} cy={1400} rx={300} ry={500} fill="#dfe8ff" opacity={.12} style={{ filter: 'blur(40px)', mixBlendMode: 'screen' } as any} />}
  </Box>; };

// ── 4. ТОННЕЛЬ: камера на путях, люди цепочкой идут К КАМЕРЕ; фонари телефонов направлены вперёд, на шпалы; позади — стоящий поезд ──
const TC = (t: number): Cam => ({ x: 20 + Math.sin(t * 1.3) * 6, y: -150, z: -200 - t * 40, f: 900, cy: 860 });
export const TunnelSet: React.FC<{ c: Cam; t: number; pools: [number, number][] }> = ({ c, t, pools }) => { const p = P(c); const R = 280; const out: React.ReactNode[] = [];
  const lit = (X: number, Z: number) => clamp(pools.reduce((a, [px, pz]) => a + Math.max(0, 1 - Math.hypot(X - px, Z - pz) / 250), 0.1));
  const sh = (v: number, a: number[]) => `rgb(${a.map((x, i) => Math.round(9 + i * 3 + x * v * (1.45 + i * .12))).join(',')})`;
  // 2026-12-17 (правка автора «тоннель плохо нарисован»): стены — бетонные тюбинги (заполненные сегменты с болтами), путевой бетон,
  // свет только от телефонов — стены светлеют рядом с людьми
  for (let Z = 1800; Z > c.z + 40; Z -= 120) { const Z2 = Math.max(c.z + 40, Z - 120); for (let i = 0; i < 24; i++) { const a0 = Math.PI * i / 24, a1 = Math.PI * (i + 1) / 24;
      const pt = (a: number, z: number) => p(Math.cos(a) * R, -Math.sin(a) * R * 1.05 + 40, z); const q = [pt(a0, Z), pt(a1, Z), pt(a1, Z2), pt(a0, Z2)];
      const v = lit(Math.cos((a0 + a1) / 2) * R * .7, (Z + Z2) / 2) * .9 + .05 + ((Z / 120 + Math.floor(i / 4)) % 2) * .015;
      out.push(<path key={'w' + Z + '_' + i} d={poly(q)} fill={sh(v, [70, 70, 72])} stroke={sh(v * .6, [40, 40, 42])} strokeWidth={Math.max(.5, 2 * q[2][2])} />);
      if (i % 4 === 2) { const b = pt((a0 + a1) / 2, Z - 6); out.push(<circle key={'bt' + Z + i} cx={b[0]} cy={b[1]} r={Math.max(.8, 4 * b[2])} fill={sh(v * 1.4, [90, 90, 92])} />); } } }
  { const z0 = Math.max(c.z + 60, -400); out.push(<path key="bed" d={poly([p(-R, 40, z0), p(R, 40, z0), p(R, 40, 1800), p(-R, 40, 1800)])} fill="#0d0d0f" />, <path key="bed2" d={poly([p(-150, 1, z0), p(150, 1, z0), p(150, 1, 1800), p(-150, 1, 1800)])} fill="#141416" />);
    out.push(<path key="r3" d={poly([p(170, -20, z0), p(182, -20, z0), p(182, -20, 1800), p(170, -20, 1800)])} fill="#4a4c52" />); /* контактный рельс */ }
  // тюбинги (кольца) от дальних к ближним
  for (let Z = 1800; Z >= c.z + 40; Z -= 120) { const ring = Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (i / 24); return p(Math.cos(a) * R, -Math.sin(a) * R * 1.05 + 40, Z); });
    out.push(<path key={'r' + Z} d={'M' + ring.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L')} fill="none" stroke={sh(lit(0, Z) * .6 + .04, [60, 62, 66])} strokeWidth={Math.max(1, 5 * ring[0][2])} />); }
  // кабели на правой стене
  [0, 1, 2].forEach(k => { const a = p(250, -120 - k * 16, c.z + 40), b = p(250, -120 - k * 16, 1800); out.push(<line key={'k' + k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#16171a" strokeWidth={Math.max(1, 4 * a[2])} />); });
  // 2026-12-17 (разбор: «туннель абстрактный»): опорные детали — кронштейны кабелей, светильники на левой стене (мёртвые; дальний аварийный — красный),
  // ниши-укрытия и отражающие пикетные таблички без надписей
  for (let Z = 1680; Z >= c.z + 80; Z -= 240) { const a = p(252, -150, Z), b = p(252, -98, Z); out.push(<line key={'kb' + Z} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#2a2c30" strokeWidth={Math.max(1, 5 * a[2])} />);
    const l0 = p(-262, -205, Z), l1 = p(-262, -175, Z + 40); const v = lit(-200, Z); const emerg = Z > 1350 && Z < 1600;
    out.push(<g key={'lm' + Z}><rect x={Math.min(l0[0], l1[0])} y={l0[1]} width={Math.max(3, Math.abs(l1[0] - l0[0]))} height={Math.max(2, l1[1] - l0[1])} fill={emerg ? '#ff3a2a' : sh(v * .8 + .1, [150, 150, 140])} opacity={emerg ? .55 + .35 * Math.sin(t * 4) : .9} />
      {emerg && <circle cx={l0[0]} cy={l0[1]} r={40 * l0[2]} fill="#ff3a2a" opacity={.18} style={{ filter: 'blur(6px)' }} />}</g>);
    if (Z % 480 === 0) { const n0 = p(-276, -170, Z), n1 = p(-276, -10, Z + 70); out.push(<rect key={'ni' + Z} x={Math.min(n0[0], n1[0])} y={n0[1]} width={Math.max(4, Math.abs(n1[0] - n0[0]))} height={n1[1] - n0[1]} fill="#030304" />); }
    else { const s0 = p(-268, -120, Z), s1 = p(-268, -95, Z + 20); out.push(<rect key={'pk' + Z} x={Math.min(s0[0], s1[0])} y={s0[1]} width={Math.max(3, Math.abs(s1[0] - s0[0]))} height={Math.max(2, s1[1] - s0[1])} fill={sh(lit(-260, Z) + .25, [200, 190, 120])} />); } }
  // шпалы и рельсы
  for (let Z = 1800; Z >= Math.max(c.z + 60, -400); Z -= 55) { const q = [p(-110, 0, Z), p(110, 0, Z), p(110, 0, Z + 22), p(-110, 0, Z + 22)]; const v = lit(0, Z);
    out.push(<path key={'s' + Z} d={poly(q)} fill={sh(v, [92, 74, 56])} />); }
  [-72, 72].forEach(X => { const z0 = Math.max(c.z + 60, -400); out.push(<path key={'rl' + X} d={poly([p(X - 3, -8, z0), p(X + 3, -8, z0), p(X + 3, -8, 1800), p(X - 3, -8, 1800)])} fill="#6a6e76" opacity={.8} />); });
  // поезд позади: тёмная морда, аварийные красные огни
  const f0 = p(-150, -300, 1500), f1 = p(150, 0, 1500); out.push(<g key="tr"><rect x={f0[0]} y={f0[1]} width={f1[0] - f0[0]} height={f1[1] - f0[1]} rx={10} fill="#0c0d10" />
    {[.2, .8].map(f => <circle key={f} cx={f0[0] + (f1[0] - f0[0]) * f} cy={f0[1] + (f1[1] - f0[1]) * .8} r={8} fill="#ff3a2a" opacity={.6 + .4 * Math.sin(t * 5)} />)}</g>);
  // пятна света на шпалах — впереди идущих
  pools.forEach(([X, Z], i) => { const q = p(X, 0, Z); out.push(<ellipse key={'pl' + i} cx={q[0]} cy={q[1]} rx={180 * q[2]} ry={60 * q[2]} fill="url(#mPool)" opacity={.6} style={{ mixBlendMode: 'screen' } as any} />); });
  return <g>{out}</g>; };
const WALK: [Who, number, number, number][] = [['alish', -20, 260, 0], ['g2', 95, 470, .3], ['c1', -95, 620, .6], ['babu', 80, 800, .9], ['dad', -70, 980, .2], ['g4', 60, 1160, .5]]; // вразбивку, не друг за другом
export const Tunnel4: React.FC<ShotP> = ({ t, T }) => { const c = TC(t);
  const ppl = WALK.map(([w, X, Z0, ph]) => ({ w, X: X + Math.sin(t * 1.5 + ph * 6) * 8, Z: Z0 - t * 85, ph }));
  const pools = ppl.map(q => [q.X * .8, q.Z - 140] as [number, number]); const p = P(c);
  return <Box t={t} id="tn4" bg="#000"><TunnelSet c={c} t={t} pools={pools} />
    {[...ppl].reverse().map((q, i) => { const hand = p(q.X + 25, -95, q.Z - 30), pool = p(q.X * .8, 0, q.Z - 140);
      return <g key={q.w}>
        {/* луч: из руки вперёд-вниз, на шпалы перед собой */}<path d={`M${hand[0]},${hand[1]} L${pool[0] - 170 * pool[2]},${pool[1]} L${pool[0] + 170 * pool[2]},${pool[1]}Z`} fill="#e8f0ff" opacity={.1} style={{ filter: 'blur(6px)' }} />
        <InWorld c={c} who={q.w} X={q.X} Z={q.Z} t={t} walk={1} sp={1.5} ph={q.ph} seed={i + 2} dark={.32} expr={q.w === 'alish' ? 'tense' : 'worried'} talk={false} look={[0, .35]} phone={1} rimId="rimCold" />
        <circle cx={hand[0]} cy={hand[1]} r={Math.max(2, 3 * hand[2])} fill="#fff" /><circle cx={hand[0]} cy={hand[1]} r={22 * hand[2]} fill="#dfe8ff" opacity={.45} style={{ filter: 'blur(5px)' }} /><circle cx={hand[0]} cy={hand[1]} r={95 * hand[2]} fill="url(#mPool)" opacity={.55} style={{ mixBlendMode: 'screen' } as any} /></g>; })}
    {/* v49: контровая дымка за людьми — силуэты отделяются от черноты */}<ellipse cx={P(c)(0, -110, 1500)[0]} cy={P(c)(0, -110, 1500)[1]} rx={330} ry={300} fill="url(#mPool)" opacity={.5} style={{ mixBlendMode: 'screen' } as any} />
  </Box>; };

// ── 5. НОГИ НА ШПАЛАХ: низкая камера, кроссовки переступают шпалы, пятно света скользит впереди ──
export const TFeet: React.FC<ShotP> = ({ t }) => { const c: Cam = { x: 0, y: -22, z: -120, f: 900, cy: 1100 }; const Zp = 130 - t * 110;
  return <Box t={t} id="tf" bg="#000" hh={5}><TunnelSet c={c} t={t} pools={[]} /><ellipse cx={540} cy={1500} rx={420} ry={140} fill="#e8f0ff" opacity={.12} style={{ filter: 'blur(30px)' }} />
    <InWorld c={c} who="alish" X={-10} Z={Zp} t={t} walk={1} sp={1.6} seed={2} dark={.5} expr="tense" phone={1} rimId="rimCold" />
    <InWorld c={c} who="g2" X={80} Z={Zp + 300} t={t} walk={1} sp={1.6} ph={.4} seed={4} dark={.6} phone={1} rimId="rimCold" />
  </Box>; };
