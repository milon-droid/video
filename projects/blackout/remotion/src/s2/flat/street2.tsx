// «Блэкаут» с.2 v24 (2026-12-16): улица по-новому — пользователь: «небо, здания, деревья плохо; машины разные; такси не надо;
// Балуан Шолак как в жизни (гор за ним не видно); автобус алматинский; контролёр в форме; трамвай → (трамваев в Алматы нет с 2015,
// рельсы Толе би сняли под стройку LRT в 2026) — мёртвый троллейбус и стройка LRT на Толе би». Стандарт качества — лифт в Караганде:
// крупные планы, тёплый/холодный свет, фактура, разные ракурсы.
// Референсы (2026): автобусы Yutong зелёные и новые красные (zakon.kz 30.10.2026), салон — синие сиденья, жёлтые поручни, жёлтый валидатор;
// Толе би — посреди дороги раскоп под LRT, оранжевые сетки, карагачи (zakon.kz 14.08.2026); дворец Балуана Шолака — серебристый фасад,
// золотые буквы «БАЛУАН ШОЛАҚ АТЫНДАҒЫ СПОРТ САРАЙЫ», большой экран слева, зелёный стеклянный козырёк, гранитная площадь со ступенями.
import { mk } from './zdania'; import { car3 } from './ulica';
import { Moon } from './moon';
import React from 'react';
import { Foot } from '../../probe';
import { Person, Who } from '../../s1/rig';
import { hash, lerp, clamp, mix } from '../kit';

const r = (i: number) => hash(i);

// ── НЕБО: ночь без города — звёзд много, луна с ореолом, слоистые облака, подсвеченные луной снизу-сбоку ──
export const Sky2: React.FC<{ t: number; h?: number; moon?: [number, number]; clouds?: boolean; dark?: boolean }> = ({ t, h = 1100, moon = [820, 210], clouds = true, dark = false }) => { const [mx, my] = moon;
  return <g>
    <defs><linearGradient id="s2Sky" x1="0" y1="0" x2="0" y2="1">{(dark ? ['#010208', '#03050c', '#05070e', '#07080e'] : ['#03060f', '#0b1430', '#18234a', '#2a3158']).map((c, i) => <stop key={i} offset={[0, .35, .7, 1][i]} stopColor={c} />)}{/* dark — эталон тьмы Байқоңыра (автор 2026-12-18) */}</linearGradient>
      <radialGradient id="s2Halo"><stop offset="0" stopColor="#dfe8ff" stopOpacity=".55" /><stop offset=".25" stopColor="#9ab0e8" stopOpacity=".22" /><stop offset="1" stopColor="#5a70b0" stopOpacity="0" /></radialGradient>
      <radialGradient id="s2Moon" cx=".4" cy=".38" r=".7"><stop offset="0" stopColor="#fbfcff" /><stop offset=".7" stopColor="#dfe4ee" /><stop offset="1" stopColor="#b8c0d0" /></radialGradient>
      <linearGradient id="s2Cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a5684" /><stop offset=".35" stopColor="#252e54" /><stop offset="1" stopColor="#141a34" /></linearGradient></defs>
    <rect x={-500} y={-500} width={2080} height={h + 500} fill="url(#s2Sky)" />
    {/* Млечный путь — едва заметная полоса (город без света) */}
    <path d="M-300,620 Q300,260 1400,-120 L1400,40 Q340,400 -300,760Z" fill="#8a9ad8" opacity={dark ? .16 : .06} />
    {Array.from({ length: 160 }, (_, i) => { const x = -400 + r(i) * 1900, y = -400 + r(i + 300) * (h * .85 + 400); const big = r(i + 11) > .93;
      return <circle key={i} cx={x} cy={y} r={big ? 2.2 : .7 + r(i + 9) * 1.1} fill={r(i + 4) > .8 ? '#ffe8d0' : '#e8eeff'} opacity={Math.min(1, ((big ? .8 : .3) + .3 * Math.sin(t * (1 + r(i) * 2) + i)) * (dark ? 1.6 : 1))} />; })}
    <circle cx={mx} cy={my} r={dark ? 200 : 340} fill="url(#s2Halo)" opacity={dark ? .6 : 1} />
    <Moon x={mx} y={my} r={44} halo={false} />
    {/* облака: тёмные тела, светлая кромка со стороны луны */}
    {clouds && [[0, 330, 420, 60, 9], [1, 470, 560, 70, 6], [2, 150, 300, 40, 12], [3, 620, 700, 80, 4]].map(([k, y, w, hh, v]) => { const x = ((k * 610 + t * v) % 2000) - 500;
      return <g key={k} opacity={.92}>
        {Array.from({ length: 6 }, (_, j) => <ellipse key={j} cx={x + (j - 2.5) * w * .28} cy={y - Math.sin(j * 1.3 + k) * hh * .35} rx={w * .26} ry={hh * (.55 + r(j + k * 7) * .4)} fill="url(#s2Cl)" />)}
        <path d={`M${x - w * .7},${y - hh * .2} Q${x - w * .3},${y - hh * 1.1} ${x},${y - hh * .6} Q${x + w * .3},${y - hh * 1.2} ${x + w * .65},${y - hh * .25}`} stroke="#9aaad8" strokeWidth={3} fill="none" opacity={.35} />
      </g>; })}
  </g>; };

// ── ДЕРЕВО: карагач (вяз) — ветвление рекурсией, кора, побелка, остатки жёлтых листьев (конец ноября–декабрь), тополь — колонной ──
type Br = { x: number; y: number; a: number; L: number; w: number; d: number; k: number };
const branches = (x: number, y: number, L: number, w: number, seed: number, poplar: boolean) => { const out: Br[] = []; const st: Br[] = [{ x, y, a: -Math.PI / 2 + (r(seed) - .5) * .12, L, w, d: 0, k: seed }];
  while (st.length) { const b = st.pop()!; out.push(b); if (b.d >= 4) continue; /* 2026-12-17: меньше тонких прутьев — силуэт читается */ const n = b.d === 0 ? 3 : 2 + (r(b.k + 3) > .6 ? 1 : 0);
    for (let i = 0; i < n; i++) { const spread = poplar ? .32 : .62 - b.d * .04; const a = b.a + (i - (n - 1) / 2) * spread + (r(b.k * 7 + i) - .5) * .35; const f = .62 + r(b.k * 3 + i) * .18; const t0 = .55 + r(b.k + i * 5) * .45;
      st.push({ x: b.x + Math.cos(b.a) * b.L * t0, y: b.y + Math.sin(b.a) * b.L * t0, a: poplar ? lerp(a, -Math.PI / 2, .55) : a, L: b.L * f, w: b.w * .62, d: b.d + 1, k: b.k * 13 + i * 7 + 1 }); } }
  return out; };
export const Tree2: React.FC<{ x: number; base: number; s?: number; t: number; seed?: number; poplar?: boolean; leaves?: number; dark?: number }> = ({ x, base, s = 1, t, seed = 0, poplar, leaves = .4, dark = 0 }) => {
  const H0 = (poplar ? 240 : 200) * s; const B = branches(x, base, H0, 26 * s, seed + 1, !!poplar); const sw = Math.sin(t * 1.1 + seed) * 3 * s;
  const K = (h: string) => mix(h, '#050814', dark); const tips = B.filter(b => b.d >= 3);
  return <g><Foot n="tree" x={x} y={base} />
    <ellipse cx={x} cy={base + 4 * s} rx={70 * s} ry={10 * s} fill="#000" opacity={.35} />
    {B.map((b, i) => { const ex = b.x + Math.cos(b.a) * b.L + (b.d > 2 ? sw * b.d * .4 : 0), ey = b.y + Math.sin(b.a) * b.L; const cx = (b.x + ex) / 2 + Math.cos(b.a + 1.4) * b.L * .12 * (r(b.k) - .5), cy = (b.y + ey) / 2;
      // 2026-12-17 (разбор: «ветки — плоская тёмная графика»): дальние ветви светлее и в дымке, ближние темнее; отсвет города с одной стороны (справа)
      const far = b.d >= 3 && r(b.k + 9) > .5; const w = Math.max(1.6, b.w * 1.15);
      return <g key={i} opacity={far ? .55 : 1}><path d={`M${b.x},${b.y} Q${cx},${cy} ${ex},${ey}`} stroke={K(far ? '#4a4250' : b.d < 2 ? '#2e221c' : '#241a16')} strokeWidth={w} strokeLinecap="round" fill="none" />
        {b.d < 3 && <path d={`M${b.x + w * .35},${b.y} Q${cx + w * .35},${cy} ${ex + w * .3},${ey}`} stroke={K('#8a7a8a')} strokeWidth={Math.max(1, w * .22)} strokeLinecap="round" fill="none" opacity={.45} />}</g>; })}
    {/* кора: светлая грань ствола, трещины, побелка до 70 см */}
    <path d={`M${x - 8 * s},${base} Q${x - 6 * s},${base - H0 * .4} ${x - 4 * s},${base - H0 * .7}`} stroke={K('#5a4a40')} strokeWidth={4 * s} fill="none" opacity={.6} />
    {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${x + (i - 2) * 4 * s},${base - (30 + i * 22) * s} q${2 * s},${-14 * s} ${-1 * s},${-26 * s}`} stroke={K('#140e0a')} strokeWidth={1.6 * s} fill="none" opacity={.7} />)}
    <path d={`M${x - 14 * s},${base} L${x - 12.5 * s},${base - 62 * s} L${x + 12.5 * s},${base - 62 * s} L${x + 14 * s},${base}Z`} fill={K('#d8d6cc')} opacity={.88} />
    <path d={`M${x + 4 * s},${base} L${x + 4 * s},${base - 62 * s} L${x + 12.5 * s},${base - 62 * s} L${x + 14 * s},${base}Z`} fill="#000" opacity={.18} />
    {/* мелкие прутья на концах и остатки листвы */}
    {tips.slice(0, 26).map((b, i) => { const ex = b.x + Math.cos(b.a) * b.L + sw * 2, ey = b.y + Math.sin(b.a) * b.L; return <g key={'t' + i}>
      <path d={`M${ex},${ey} l${(r(i) - .5) * 26 * s},${-(10 + r(i + 1) * 16) * s} M${ex},${ey} l${(r(i + 2) - .5) * 30 * s},${-(6 + r(i + 3) * 12) * s}`} stroke={K('#2a1e18')} strokeWidth={1.2 * s} fill="none" />
      {r(i + seed * 3) < leaves && <ellipse cx={ex} cy={ey - 4 * s} rx={(5 + r(i) * 5) * s} ry={(3 + r(i + 1) * 3) * s} transform={`rotate(${r(i) * 180} ${ex} ${ey})`} fill={K(['#b8902e', '#9a7426', '#c8a040', '#7a5a22'][i % 4])} opacity={.9} />}</g>; })}
    {/* 2026-12-22 автор: «квадратные тени от домов» — затемнение было прямоугольником поверх неба; теперь темнеют сами краски дерева */}
  </g>; };

// ── МАШИНЫ: разные кузова (как реальный поток Алматы: много белых/серебристых «тойот», кроссоверы, «лексус»-внедорожники, старые «жигули», «газель») ──
export type Kind = 'camry' | 'hatch' | 'cross' | 'suv' | 'minivan' | 'lada' | 'van' | 'pickup' | 'taxi' | 'police';
const BODY: Record<string, { b: string; w: string; wh: [number, number]; r?: number; h?: number }> = {
  camry: { b: 'M-250,-42 L-248,-92 L-170,-104 L-108,-162 L86,-166 L160,-110 L244,-96 L250,-42Z', w: 'M-158,-106 L-102,-154 L-8,-154 L-8,-106Z M4,-106 L4,-154 L80,-156 L146,-108Z', wh: [-160, 160] },
  hatch: { b: 'M-210,-42 L-212,-128 L-150,-150 L-80,-170 L80,-168 L150,-112 L214,-98 L218,-42Z', w: 'M-196,-122 L-150,-142 L-90,-160 L-8,-160 L-8,-110 L-196,-110Z M4,-110 L4,-160 L74,-158 L138,-112Z', wh: [-138, 138] },
  cross: { b: 'M-238,-42 L-236,-124 L-170,-136 L-110,-190 L110,-192 L176,-128 L236,-112 L240,-42Z', w: 'M-160,-130 L-106,-180 L-4,-180 L-4,-130Z M8,-130 L8,-180 L104,-180 L164,-130Z', wh: [-152, 152], r: 46 },
  suv: { b: 'M-250,-46 L-250,-132 L-196,-140 L-166,-214 L150,-216 L190,-140 L248,-128 L252,-46Z', w: 'M-190,-140 L-160,-204 L-20,-204 L-20,-140Z M-8,-140 L-8,-204 L138,-204 L176,-140Z', wh: [-160, 160], r: 50 },
  minivan: { b: 'M-252,-44 L-252,-210 Q-250,-226 -230,-226 L120,-228 L200,-140 L250,-124 L254,-44Z', w: 'M-236,-150 L-236,-212 L-110,-212 L-110,-150Z M-96,-150 L-96,-214 L30,-214 L30,-150Z M44,-150 L44,-214 L114,-214 L184,-150Z', wh: [-160, 170], r: 44 },
  lada: { b: 'M-230,-42 L-230,-100 L-150,-104 L-120,-158 L88,-158 L122,-104 L228,-100 L230,-42Z', w: 'M-142,-106 L-114,-150 L-8,-150 L-8,-106Z M4,-106 L4,-150 L82,-150 L110,-106Z', wh: [-146, 146], r: 38 },
  van: { b: 'M-260,-46 L-260,-250 L110,-250 L150,-160 L250,-140 L254,-46Z', w: 'M120,-160 L120,-236 L136,-236 L176,-160Z', wh: [-170, 170], r: 46 },
  pickup: { b: 'M-260,-44 L-260,-118 L-40,-118 L-30,-190 L120,-192 L170,-124 L250,-110 L254,-44Z', w: 'M-20,-124 L-20,-182 L50,-182 L50,-124Z M62,-124 L62,-182 L114,-182 L158,-124Z', wh: [-170, 160], r: 46 },
};
BODY.taxi = BODY.camry; BODY.police = BODY.camry;
// цвета потока: белый, серебро, чёрный, серый, тёмно-синий, вишнёвый, бежевый
export const CARCOL = ['#e8e8ec', '#c4c8d0', '#1c1e24', '#7a7e88', '#e8e8ec', '#2a3450', '#6a1e24', '#c8bca4', '#e8e8ec', '#a8acb4', '#3a3e46', '#d8d8dc'];
export const CARKIND: Kind[] = ['camry', 'cross', 'camry', 'suv', 'hatch', 'cross', 'camry', 'lada', 'minivan', 'cross', 'suv', 'van', 'camry', 'pickup', 'hatch'];
/** v55 (автор: «у машин один дизайн, то круглый, то квадратный»): боковые машины рисует тот же движок `car3`, что на перекрёстке. Камера сбоку в 16 м, 109 ед. в метре — как у прежних силуэтов */
const SIDE_G = mk({ x: 0, y: 1.35, z: -16, f: 109 * 16, cx: 0, cy: -147 });
export const CarS: React.FC<{ kind?: string; col: string; lights?: number; brake?: number }> = ({ kind, col, lights = 1, brake = 0 }) => <g>{car3(SIDE_G, 0, .9, 90, col, { on: lights > 0, suv: kind !== 'camry' && kind !== 'sedan' && kind !== 'taxi', taxi: kind === 'taxi', l: .74 }).el}{lights > 0 && <><circle cx={244} cy={-72} r={9} fill="#fff4d0" /><circle cx={-246} cy={-82} r={brake ? 11 : 7} fill="#ff3a26" />{brake > 0 && <circle cx={-250} cy={-82} r={34} fill="#ff3a26" opacity={.3} style={{ filter: 'blur(9px)' }} />}</>}</g>;
export const Car2: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; col?: string; kind?: Kind; lights?: number; brake?: number; t: number; driver?: Who; beam?: number; talk?: boolean; dlook?: [number, number]; hazard?: boolean; dark?: number }> =
  ({ x, y, s = 1, dir = 1, col = '#e8e8ec', kind = 'camry', lights = 1, brake = 0, t, driver, beam = 1, talk, dlook, hazard, dark = .25 }) => { const B = BODY[kind] || BODY.camry; const wr = B.r ?? 42;
  const front = kind === 'van' ? 254 : 246; const hz = hazard && Math.sin(t * 9) > 0;
  if (!driver && !['van', 'police', 'pickup', 'marsh'].includes(kind)) return <g transform={`translate(${x},${y}) scale(${s * dir},${s})`}><Foot n="car" x={0} y={0} />{lights > 0 && beam > 0 && <path d={`M${front},-84 L1150,-230 L1150,90 L${front},-54Z`} fill="url(#fBeamR)" opacity={lights * beam * .9} />}<CarS kind={kind} col={col} lights={hazard && !hz ? .5 : lights} brake={brake} /></g>;
  return <g transform={`translate(${x},${y}) scale(${s * dir},${s})`}><Foot n="car" x={0} y={0} />
    {lights > 0 && beam > 0 && <path d={`M${front},-84 L1150,-230 L1150,90 L${front},-54Z`} fill="url(#fBeamR)" opacity={lights * beam * .9} />}
    <ellipse cx={0} cy={6} rx={262} ry={16} fill="#000" opacity={.6} />
    <path d={B.b} fill={col} />
    {/* объём: нижняя тень порога, верхний блик по линии крыши, линия дверей и ручки */}
    <path d={B.b} fill="url(#c2Shade)" /><path d={B.w} fill="#0a0f1c" /><path d={B.w} fill="url(#c2Win)" opacity={.6} />
    <path d="M-246,-66 H246" stroke="#000" strokeOpacity={.28} strokeWidth={3} />
    {kind !== 'van' && <path d="M-6,-104 v58 M-140,-100 v54" stroke="#000" strokeOpacity={.28} strokeWidth={2.5} />}
    {[-110, 30].map(hx => <rect key={hx} x={hx} y={-92} width={26} height={6} rx={3} fill="#000" opacity={.35} />)}
    {kind !== 'van' && <path d="M140,-112 l22,-4 l4,12 l-20,4z" fill="#14161c" />}
    {driver && <g transform="translate(70,-128) scale(.115)"><path d="M-150,212 Q-150,150 0,140 Q150,150 150,212Z" fill="#2a2c34" /><Person who={driver} x={0} y={-140} s={1} t={t} expr="annoyed" talk={talk} look={dlook} L={{ dark: .6 }} noBody /></g>}
    {kind === 'taxi' && <g><rect x={-40} y={-196} width={80} height={26} rx={5} fill="#f0c020" /><path d="M-36,-192 h12v9h-12z M-12,-192 h12v9h-12z M12,-192 h12v9h-12z M-24,-183 h12v9h-12z M0,-183 h12v9h-12z M24,-183 h12v9h-12z" fill="#1a1a1a" /></g>}
    {kind === 'police' && <g><rect x={-60} y={-180} width={120} height={16} rx={4} fill="#1a1a24" /><rect x={-56} y={-178} width={52} height={12} fill={Math.sin(t * 18) > 0 ? '#ff3a2a' : '#5a1a1a'} /><rect x={4} y={-178} width={52} height={12} fill={Math.sin(t * 18) > 0 ? '#2a3a8a' : '#3a7aff'} /></g>}
    {kind === 'pickup' && <rect x={-256} y={-130} width={210} height={12} fill="#000" opacity={.3} />}
    {/* колёса с дисками, арки */}
    {B.wh.map(wx => <g key={wx}><path d={`M${wx - wr - 8},-40 A${wr + 8},${wr + 8} 0 0 1 ${wx + wr + 8},-40`} fill="#06070a" />
      <circle cx={wx} cy={-30} r={wr} fill="#0a0a0e" /><circle cx={wx} cy={-30} r={wr * .55} fill="#8a8e98" /><circle cx={wx} cy={-30} r={wr * .45} fill="#4a4e58" />
      {Array.from({ length: 5 }, (_, k) => <line key={k} x1={wx} y1={-30} x2={wx + Math.cos(k * 1.256) * wr * .5} y2={-30 + Math.sin(k * 1.256) * wr * .5} stroke="#9aa0aa" strokeWidth={4} />)}<circle cx={wx} cy={-30} r={6} fill="#2a2c34" /></g>)}
    {/* фары и стопы */}
    <path d={`M${front - 16},-100 l16,4 v20 l-20,-3z`} fill="#2a2e38" /><path d={`M${front - 13},-97 l12,3 v14 l-15,-2z`} fill={lights > 0 ? '#eaf0ff' : '#6a6a70'} />
    {lights > 0 && <><circle cx={front - 4} cy={-88} r={90} fill="url(#fCold)" opacity={lights * .3} /><circle cx={front - 4} cy={-88} r={34} fill="url(#fCold)" opacity={lights * .9} />
      <ellipse cx={front - 6} cy={-88} rx={7} ry={5} fill="#fff" opacity={lights} /><ellipse cx={front - 4} cy={-88} rx={120} ry={3} fill="#eef3ff" opacity={lights * .4} />
      <ellipse cx={front + 120} cy={6} rx={170} ry={16} fill="url(#fCold)" opacity={lights * beam * .4} /></>}
    <rect x={-252} y={-100} width={12} height={22} rx={3} fill={brake > 0 ? '#ff2a1a' : '#7a1a1a'} />{(brake > 0 || lights > 0) && <circle cx={-246} cy={-88} r={40 + brake * 34} fill="url(#fRed)" opacity={.3 + brake * .6} />}
    {hz && <>{/* v38 аварийка: линза поворотника, ореол, блик (не плоский круг) */}{[[-246, 12], [front - 8, 10]].map(([hx, w]) => <g key={hx}><rect x={hx - w / 2} y={-78} width={w} height={14} rx={3} fill="#ffc46a" />
      <circle cx={hx} cy={-71} r={46} fill="url(#fWarm)" opacity={.55} /><ellipse cx={hx} cy={-71} rx={70} ry={3} fill="#ffd8a0" opacity={.5} /><circle cx={hx} cy={-71} r={5} fill="#fff4dc" /></g>)}</>}
    {/* номер KZ: белый, флаг слева */}<g transform={`translate(${-250},-70)`}><rect x={-2} y={-8} width={10} height={20} fill="#e8eaee" /></g>
    <path d={B.b} fill="#050814" opacity={dark} />
  </g>; };
export const C2Defs: React.FC = () => <defs>
  <linearGradient id="c2Shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset=".25" stopColor="#fff" stopOpacity="0" /><stop offset=".7" stopColor="#000" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity=".45" /></linearGradient>
  <linearGradient id="c2Win" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5a6a90" /><stop offset=".45" stopColor="#1a2238" stopOpacity=".2" /><stop offset=".55" stopColor="#8a9ac0" stopOpacity=".5" /><stop offset="1" stopColor="#1a2238" stopOpacity=".1" /></linearGradient>
  <linearGradient id="bsMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8ccd4" /><stop offset="1" stopColor="#8a8e98" /></linearGradient>
  <linearGradient id="bsGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0d488" /><stop offset=".5" stopColor="#b88a34" /><stop offset="1" stopColor="#e8c470" /></linearGradient>
  <linearGradient id="bsCanopy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5aa890" stopOpacity=".9" /><stop offset="1" stopColor="#2a6a5a" stopOpacity=".7" /></linearGradient>
  <pattern id="bsPanel" width="60" height="40" patternUnits="userSpaceOnUse"><path d="M0,.5H60M.5,0V40" stroke="#5a5e68" strokeWidth="1.4" /></pattern>
</defs>;

// ── ДВОРЕЦ БАЛУАНА ШОЛАКА (с фото): серебристые панели, тёмная стеклянная лента, золотые буквы на фасаде, экран-«куб» слева (погас),
// зелёный стеклянный козырёк на колоннах у входа, гранитная терраса и ступени, кафе-зонтики (сложены) ──
export const Palace2: React.FC<{ x: number; base: number; s?: number; t: number; night?: number }> = ({ x, base, s = 1, t, night = 0 }) => { const w = 1000 * s, h = 250 * s, top = base - h - 60 * s;
  const X = (u: number) => x + u * w;
  return <g><Foot n="palace" x={x + w / 2} y={base} />
    {/* основной объём: верх — металл, середина — тёмное стекло */}
    <path d={`M${X(.12)},${top + 20 * s} Q${X(.55)},${top - 8 * s} ${X(.95)},${top + 26 * s} L${X(.95)},${base - 60 * s} L${X(.12)},${base - 60 * s}Z`} fill="url(#bsMetal)" />
    <path d={`M${X(.12)},${top + 20 * s} Q${X(.55)},${top - 8 * s} ${X(.95)},${top + 26 * s} L${X(.95)},${base - 60 * s} L${X(.12)},${base - 60 * s}Z`} fill="url(#bsPanel)" opacity={.5} />
    <rect x={X(.12)} y={top + 110 * s} width={w * .83} height={92 * s} fill="#141a26" />
    {Array.from({ length: 22 }, (_, i) => <rect key={i} x={X(.12) + i * w * .83 / 22} y={top + 110 * s} width={2 * s} height={92 * s} fill="#3a4250" />)}
    <rect x={X(.12)} y={top + 110 * s} width={w * .83} height={92 * s} fill="url(#fGlass)" opacity={.5} />
    {/* правый выступ — более светлая лопатка */}<rect x={X(.86)} y={top + 18 * s} width={w * .09} height={h - 30 * s} fill="#b0b4bc" /><rect x={X(.86)} y={top + 18 * s} width={w * .09} height={h - 30 * s} fill="url(#bsPanel)" opacity={.6} />
    {/* золотые буквы */}
    <text x={X(.53)} y={top + 76 * s} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={40 * s} fill="url(#bsGold)" stroke="#fff2c0" strokeWidth={.6 * s} letterSpacing={3 * s}>БАЛУАН ШОЛАҚ</text>
    <text x={X(.53)} y={top + 100 * s} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={22 * s} fill="url(#bsGold)" letterSpacing={2 * s}>АТЫНДАҒЫ СПОРТ САРАЙЫ</text>
    {/* экран-куб слева: погас, чёрный, рамка */}
    <rect x={X(.0)} y={top - 40 * s} width={w * .17} height={200 * s} fill="#0a0b10" stroke="#5a5e68" strokeWidth={5 * s} />
    <rect x={X(.0)} y={top - 40 * s} width={w * .17} height={200 * s} fill="url(#fGlass)" opacity={.35} />
    {/* первый этаж: витражи, колонны, зелёный козырёк */}
    <rect x={X(.02)} y={base - 120 * s} width={w * .95} height={60 * s} fill="#b07a62" opacity={.8} />
    <rect x={X(.32)} y={base - 118 * s} width={w * .6} height={58 * s} fill="#0a0e18" /><rect x={X(.32)} y={base - 118 * s} width={w * .6} height={58 * s} fill="url(#fGlass)" opacity={.5} />
    <path d={`M${X(.4)},${base - 128 * s} Q${X(.62)},${base - 150 * s} ${X(.86)},${base - 128 * s} L${X(.86)},${base - 118 * s} Q${X(.62)},${base - 136 * s} ${X(.4)},${base - 118 * s}Z`} fill="url(#bsCanopy)" />
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={X(.42 + i * .07)} y={base - 120 * s} width={8 * s} height={60 * s} fill="#a87a5a" />)}
    {/* терраса, парапет из красного гранита и ступени */}
    <rect x={X(-.05)} y={base - 60 * s} width={w * 1.1} height={60 * s} fill="#6a6064" />
    <rect x={X(.0)} y={base - 74 * s} width={w * .3} height={20 * s} fill="#8a5a4c" /><rect x={X(.55)} y={base - 74 * s} width={w * .45} height={20 * s} fill="#8a5a4c" />
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={X(.3)} y={base - 60 * s + i * 12 * s} width={w * .25} height={4 * s} fill="#4a4448" />)}
    {/* сложенные зонтики кафе */}{[.05, .12, .19].map((u, i) => <g key={i}><rect x={X(u)} y={base - 150 * s} width={3 * s} height={80 * s} fill="#3a3030" /><path d={`M${X(u) - 8 * s},${base - 150 * s} l${9.5 * s},${-26 * s} l${9.5 * s},${26 * s}Z`} fill="#8a6a4a" /></g>)}
    <rect x={x - 40 * s} y={top - 60 * s} width={w + 80 * s} height={h + 120 * s} fill="#06091a" opacity={.26} />
    {night > 0 && <rect x={x - 20 * s} y={top - 80 * s} width={w + 40 * s} height={base - top + 90 * s} fill="#070b1c" opacity={night} />}{/* 19.12 автор: «слишком светло» — дворец в блэкауте темнее, без прозрачности самого здания */}
  </g>; };

// ── ЗДАНИЕ (детальнее Block): панельная/кирпичная «хрущёвка»/девятиэтажка с застеклёнными балконами, кондиционерами, водостоками, антеннами ──
const BALC = ['#c8d2c0', '#e8dcc0', '#9ab0c0', '#d8c8a8', '#b8b8b0', '#a8c0a0', '#e0e0d8', '#c0a890', '#d0b8a0'];
export const Bld: React.FC<{ x: number; base: number; w: number; fl: number; col: string; seed: number; t: number; s?: number; brick?: boolean; fh?: number; shop?: { l1: string; bg: string; c?: string }; lit?: number; stalin?: boolean; night?: number }> =
  ({ x, base, w, fl, col, seed, t, s = 1, brick, fh = 64, shop, lit = .06, stalin, night = .38 }) => { const fhs = fh * s, hgt = fl * fhs + 24 * s, top = base - hgt; const n = Math.max(2, Math.round(w / (70 * s))); const cw = w / n;
  return <g><Foot n="block" x={x + w / 2} y={base} />
    <rect x={x} y={top} width={w} height={hgt} fill={col} />
    <rect x={x} y={top} width={w} height={hgt} fill={brick ? 'url(#fBrick)' : 'url(#fPanel)'} />
    <rect x={x} y={top} width={w} height={hgt} filter="url(#fNoise)" opacity={.55} />
    <rect x={x} y={top} width={w * .08} height={hgt} fill="#fff" opacity={.06} /><rect x={x + w * .92} y={top} width={w * .08} height={hgt} fill="#000" opacity={.15} />
    {stalin ? <g><rect x={x - 10 * s} y={top - 26 * s} width={w + 20 * s} height={26 * s} fill={col} /><rect x={x - 10 * s} y={top - 26 * s} width={w + 20 * s} height={8 * s} fill="#fff" opacity={.18} />
      {Array.from({ length: Math.floor(w / (30 * s)) }, (_, i) => <rect key={i} x={x + i * 30 * s + 6 * s} y={top - 44 * s} width={14 * s} height={18 * s} fill={col} />)}</g>
      : <rect x={x - 6 * s} y={top - 10 * s} width={w + 12 * s} height={12 * s} fill="#1c1c24" />}
    {!stalin && r(seed) > .3 && <path d={`M${x + w * .3},${top - 10 * s} v${-46 * s} M${x + w * .3 - 20 * s},${top - 44 * s} h${40 * s} M${x + w * .3 - 14 * s},${top - 32 * s} h${28 * s} M${x + w * .72},${top - 10 * s} v${-30 * s} h${24 * s}`} stroke="#14161e" strokeWidth={3 * s} fill="none" />}
    {/* водосток */}<rect x={x + w * .5 - 4 * s} y={top} width={8 * s} height={hgt} fill="#5a5c64" opacity={.6} />
    {Array.from({ length: fl }, (_, f) => Array.from({ length: n }, (_, c) => { const i = seed * 97 + f * 13 + c; const wx = x + c * cw + cw * .18, wy = top + 24 * s + f * fhs + fhs * .18, ww = cw * .64, wh = fhs * (stalin ? .66 : .58);
      if (f === fl - 1 && shop) return null; const balc = !stalin && (c % 3 !== 0) && f < fl - 1 && r(i + 3) > .35; const cand = r(i + 7) < lit; const ac = r(i + 17) > .82;
      return <g key={f + '-' + c}>
        {stalin && <path d={`M${wx - 4 * s},${wy} Q${wx + ww / 2},${wy - 14 * s} ${wx + ww + 4 * s},${wy}`} stroke="#fff" strokeOpacity={.2} strokeWidth={4 * s} fill="none" />}
        <rect x={wx - 3 * s} y={wy - 3 * s} width={ww + 6 * s} height={wh + 6 * s} fill="#e8e0d0" opacity={.25} />
        <rect x={wx} y={wy} width={ww} height={wh} fill="#090c16" /><rect x={wx} y={wy} width={ww} height={wh} fill="url(#fGlass)" opacity={.6} />
        <path d={`M${wx + ww / 2},${wy}V${wy + wh}M${wx},${wy + wh * .3}H${wx + ww}`} stroke="#d8d4c8" strokeWidth={2.2 * s} opacity={.45} />
        {r(i + 23) > .6 && <rect x={wx + 2} y={wy + 2} width={ww * .35} height={wh - 4} fill="#3a2a2a" opacity={.5} />}
        {cand && <g><circle cx={wx + ww * (.3 + r(i) * .4)} cy={wy + wh * .7} r={14 * s} fill="url(#fWarm)" opacity={.6 + .3 * Math.sin(t * 9 + i)} /><circle cx={wx + ww * (.3 + r(i) * .4)} cy={wy + wh * .7} r={2.4 * s} fill="#fff0c0" /></g>}
        {balc && <g><rect x={wx - cw * .12} y={wy + wh * .05} width={ww + cw * .24} height={fhs * .78} fill={BALC[(i >> 1) % BALC.length]} opacity={.95} />
          {Array.from({ length: 4 }, (_, k) => <rect key={k} x={wx - cw * .1 + k * (ww + cw * .2) / 4 + 2} y={wy + wh * .1} width={(ww + cw * .2) / 4 - 4} height={fhs * .38} fill="#0e1220" opacity={.85} />)}
          <rect x={wx - cw * .12} y={wy + wh * .05 + fhs * .45} width={ww + cw * .24} height={fhs * .33} fill="#000" opacity={.2} /><rect x={wx - cw * .12} y={wy + wh * .05} width={ww + cw * .24} height={4 * s} fill="#fff" opacity={.25} /></g>}
        {ac && <g><rect x={wx + ww * .55} y={wy + wh + 4 * s} width={34 * s} height={22 * s} rx={3 * s} fill="#d8dce0" /><circle cx={wx + ww * .55 + 12 * s} cy={wy + wh + 15 * s} r={7 * s} fill="#8a8e96" /></g>}
      </g>; }))}
    {shop && <g><rect x={x + 8 * s} y={base - fhs * .72} width={w - 16 * s} height={fhs * .72} fill="#0a0c14" /><rect x={x + 8 * s} y={base - fhs * .72} width={w - 16 * s} height={fhs * .72} fill="url(#fGlass)" opacity={.7} />
      <rect x={x + 8 * s} y={base - fhs * 1.02} width={w - 16 * s} height={fhs * .28} fill={shop.bg} /><text x={x + w / 2} y={base - fhs * .82} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={fhs * .18} fill={shop.c ?? '#f4f0e4'} letterSpacing={2 * s}>{shop.l1}</text>
      <rect x={x + 8 * s} y={base - fhs * 1.02} width={w - 16 * s} height={fhs * .28} fill="#000" opacity={.35} /></g>}
    <rect x={x} y={top - 50 * s} width={w} height={hgt + 50 * s} fill="#070b1c" opacity={night} />{/* 2026-12-19 правки v2 §3.3: в блэкауте фасад тёмный (night), светят только луна и фары */}
  </g>; };

// ── АВТОБУС Алматы: Yutong 12 м, зелёный (классика) или красный (новый, 2026); электронное табло (погасло), 3 двери; профиль ──
export const BusYutong: React.FC<{ x: number; y: number; s?: number; t: number; red?: boolean; no?: string; doors?: number; ppl?: number; dark?: number }> = ({ x, y, s = 1, t, red, no = '45', doors = 1, ppl = 1, dark = .3 }) => {
  const C = red ? '#c8262a' : '#1f8a4a', C2 = red ? '#8a1418' : '#14603a';
  return <g transform={`translate(${x},${y}) scale(${s})`}><Foot n="bus" x={0} y={0} />
    <ellipse cx={0} cy={6} rx={640} ry={20} fill="#000" opacity={.6} />
    <path d="M-620,-40 L-620,-420 Q-620,-450 -590,-450 L580,-450 Q616,-450 620,-414 L626,-40Z" fill={C} />
    <path d="M-620,-450 L620,-450 L620,-410 L-620,-410Z" fill="#e8eaee" />
    <path d="M-620,-40 L-620,-420 Q-620,-450 -590,-450 L580,-450 Q616,-450 620,-414 L626,-40Z" fill="url(#c2Shade)" />
    {/* окна: тонированные, внутри силуэты пассажиров и жёлтые поручни */}
    {Array.from({ length: 7 }, (_, i) => { const wx = -590 + i * 150; const door = i === 1 || i === 4; if (door) return null;
      return <g key={i}><rect x={wx} y={-400} width={132} height={190} rx={6} fill="#0a1018" />
        <line x1={wx + 20} y1={-400} x2={wx + 20} y2={-210} stroke="#c8a020" strokeWidth={4} opacity={.5} />
        {ppl > 0 && Array.from({ length: 2 }, (_, k) => <g key={k} opacity={.85}><circle cx={wx + 40 + k * 56} cy={-300 + (k % 2) * 12} r={20} fill="#1c2434" /><path d={`M${wx + 12 + k * 56},-212 Q${wx + 40 + k * 56},-272 ${wx + 68 + k * 56},-212Z`} fill="#1c2434" /></g>)}
        <rect x={wx} y={-400} width={132} height={190} rx={6} fill="url(#c2Win)" opacity={.45} /></g>; })}
    {/* двери (две открыты) */}
    {[-440, 10].map((dx, i) => <g key={i}><rect x={dx} y={-410} width={120} height={370} fill={doors ? '#05070c' : '#0a1018'} stroke="#2a2c34" strokeWidth={6} />
      {!doors && <line x1={dx + 60} y1={-410} x2={dx + 60} y2={-40} stroke="#2a2c34" strokeWidth={4} />}
      {doors > 0 && <rect x={dx + 10} y={-300} width={6} height={200} fill="#c8a020" />}</g>)}
    {/* лобовое, табло маршрута (погасло — номер наклейкой), фары */}
    <path d="M500,-430 L610,-420 L616,-160 L500,-160Z" fill="#0a1018" /><path d="M500,-430 L610,-420 L616,-160 L500,-160Z" fill="url(#c2Win)" opacity={.5} />
    <rect x={500} y={-445} width={110} height={30} fill="#0a0a0e" /><rect x={506} y={-150} width={64} height={52} fill="#f4f0e4" /><text x={538} y={-112} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={34} fill="#1a1a1a">{no}</text>
    <rect x={-580} y={-445} width={260} height={30} fill="#0a0a0e" />
    <text x={-80} y={-110} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={34} fill="#fff" opacity={.9}>Almaty</text>
    {/* орнамент на красном */}{red && Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-560 + i * 90},-80 q20,-30 40,0 q-20,-10 -40,0z`} fill="#f4d488" opacity={.7} />)}
    <rect x={-626} y={-60} width={1252} height={20} fill={C2} />
    {[-420, 330].map(wx => <g key={wx}><path d={`M${wx - 62},-40 A62,62 0 0 1 ${wx + 62},-40`} fill="#06070a" /><circle cx={wx} cy={-28} r={54} fill="#0a0a0e" /><circle cx={wx} cy={-28} r={30} fill="#7a7e88" /><circle cx={wx} cy={-28} r={10} fill="#2a2c34" /></g>)}
    <rect x={604} y={-140} width={22} height={34} rx={5} fill="#5a5a60" />
    {Math.sin(t * 9) > 0 && <><circle cx={612} cy={-90} r={40} fill="#ffa030" opacity={.5} /><circle cx={-616} cy={-90} r={40} fill="#ffa030" opacity={.5} /></>}
    <path d="M-620,-40 L-620,-450 L626,-450 L626,-40Z" fill="#050814" opacity={dark} />
  </g>; };

// ── ТРОЛЛЕЙБУС Алматы (новые, зелёные; электричества нет — встал, штанги сорвались с проводов) ──
export const Trolley2: React.FC<{ x: number; y: number; s?: number; t: number; down?: number; dark?: number }> = ({ x, y, s = 1, t, down = 1, dark = .3 }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <BusYutong x={0} y={0} s={1} t={t} no="12" doors={0} ppl={1} dark={dark} />
  <rect x={-260} y={-480} width={300} height={30} fill="#3a3e46" />
  {[0, 1].map(k => { const a = lerp(-24, 8, down) + k * 4; return <line key={k} x1={-220 + k * 40} y1={-470} x2={-220 + k * 40 + Math.cos(a * Math.PI / 180) * 700} y2={-470 + Math.sin(a * Math.PI / 180) * 700} stroke="#1a1c22" strokeWidth={9} />; })}
</g>;

// ── иконка-индикатор «светофоры не работают» (интерфейсом, а не вторым светофором в кадре) ──
// v38 (автор 2026-12-18: «вообще убери „светофоры не работают“ плашку») — плашка отключена везде
export const DeadLightBadge: React.FC<{ t: number; x?: number; y?: number; k?: number; label?: string }> = () => null;
const DeadLightBadgeOld: React.FC<{ t: number; x?: number; y?: number; k?: number; label?: string }> = ({ t, x = 60, y = 470, k = 1, label = 'СВЕТОФОРЫ НЕ РАБОТАЮТ' }) => <g opacity={k} transform={`translate(${x},${y + (1 - k) * -20})`}>
  <rect x={0} y={0} width={640} height={96} rx={18} fill="#0a0d18" opacity={.82} stroke="#ff5a4a" strokeWidth={3} />
  <rect x={22} y={12} width={36} height={72} rx={8} fill="#1a1c22" stroke="#3a3e46" strokeWidth={2} />{[0, 1, 2].map(i => <circle key={i} cx={40} cy={26 + i * 22} r={8} fill="#08090c" stroke="#2a2c34" strokeWidth={2} />)}
  <path d="M16,86 L64,10" stroke="#ff5a4a" strokeWidth={5} strokeLinecap="round" opacity={.6 + .4 * Math.sin(t * 6)} />
  <text x={84} y={58} fontFamily="Mont" fontWeight={900} fontSize={30} fill="#f4f1ea" letterSpacing={1}>{label}</text>
</g>;
