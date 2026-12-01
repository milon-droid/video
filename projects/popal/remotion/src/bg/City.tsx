// Город v3 (2026-12-01, отзыв к v14: «город и дороги плоские и пустые», «вывески неочень», «не круглые тени на пешеходке»,
// «светофор — прогорел жёлтый и зелёный», «свет мерцает», «в домах свет где-то включается, где-то выключается, но не часто»).
// Перспектива с точкой схода, дома с гранями, неон «трубками», провода, машины, мокрый асфальт с вытянутыми отражениями.
import React from 'react';
import { Glow } from './Bg';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// окно: горит/не горит. Переключается только каждое ~8-е окно и редко (раз в 5–11 с), остальные постоянные
export const winOn = (id: number, t: number, p = .55) => { if (hash(id * 3.7) > .13) return hash(id * 1.3) < p;
  const per = 5 + hash(id * 5.1) * 6, k = Math.floor((t + hash(id * 9.2) * per) / per); return hash(id * 13 + k * 71.3) < .5; };
// мерцание лампы: чаще ровно, иногда короткие провалы (плохой контакт)
export const flick = (t: number, seed: number, bad = .05) => { const s = Math.floor(t * 14), h = hash(s * 1.7 + seed * 33);
  const burst = hash(Math.floor(t * 1.3) * 7 + seed) < .35; return burst && h < bad * 6 ? .25 + h * 2 : .93 + .07 * Math.sin(t * 50 + seed); };
// светофор: красный → красный+жёлтый → зелёный → мигает зелёный → жёлтый (цикл 7 с)
export const lightState = (t: number) => { const c = ((t % 7) + 7) % 7; return { r: c < 3.3, y: (c >= 2.5 && c < 3.3) || c >= 6.4, g: c >= 3.3 && c < 6.4 && !(c >= 5.8 && Math.floor(c * 4) % 2 === 0) }; };

export const NeonDefs: React.FC = () => (<defs>
  <filter id="neon" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
  <filter id="soft6"><feGaussianBlur stdDeviation="6" /></filter>
  <linearGradient id="wetRef" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
  <radialGradient id="pool"><stop offset="0" stopColor="#ffe2a0" stopOpacity=".55" /><stop offset=".6" stopColor="#ffd27a" stopOpacity=".18" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient>
</defs>);

// неоновая вывеска: подложка-короб, текст трубкой (белая сердцевина + цветное свечение), кронштейн, мерцание
export const Neon: React.FC<{ x: number; y: number; text: string; col: string; size?: number; t: number; seed?: number; vertical?: boolean; rot?: number; box?: string; s?: number; bad?: number }> = ({ x, y, text, col, size = 60, t, seed = 1, vertical, rot = 0, box = '#120a1e', s = 1, bad = .02 }) => {
  const on = flick(t, seed, bad), chars = vertical ? text.split('') : [text];
  const w = vertical ? size * 1.25 : text.length * size * .66 + size * .7, h = vertical ? chars.length * size * 1.02 + size * .5 : size * 1.45;
  return (<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-w / 2 - 6} y={-h / 2 - 6} width={w + 12} height={h + 12} rx={size * .22} fill="#05030a" opacity={.6} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={size * .2} fill={box} stroke="#2a2438" strokeWidth={4} />
    <rect x={-w / 2 + 8} y={-h / 2 + 8} width={w - 16} height={h - 16} rx={size * .14} fill="none" stroke={col} strokeWidth={4} opacity={on * .9} filter="url(#neon)" />
    <g opacity={on} filter="url(#neon)">{chars.map((c, i) => <text key={i} x={0} y={vertical ? -h / 2 + size * .25 + (i + .82) * size * 1.02 : size * .36} fontSize={size} fontWeight={900} textAnchor="middle" fontFamily="Unb, Mont" fill="none" stroke={col} strokeWidth={size * .1} strokeLinejoin="round">{c}</text>)}</g>
    <g opacity={on}>{chars.map((c, i) => <text key={i} x={0} y={vertical ? -h / 2 + size * .25 + (i + .82) * size * 1.02 : size * .36} fontSize={size} fontWeight={900} textAnchor="middle" fontFamily="Unb, Mont" fill="none" stroke="#fff" strokeWidth={size * .03} opacity={.9}>{c}</text>)}</g>
  </g>); };

// светофор (рисуется с ножкой от земли), t — общее время серии
export const TrafficLight: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => { const L = lightState(t);
  const lamp = (k: number, on: boolean, c: string, off: string) => <g key={k}><circle cx={0} cy={-610 + k * 50} r={19} fill="#05060a" /><circle cx={0} cy={-610 + k * 50} r={16} fill={on ? c : off} />
    {on && <><circle cx={-5} cy={-616 + k * 50} r={5} fill="#fff" opacity={.7} /><Glow x={0} y={-610 + k * 50} r={110} c={c} o={.55} id={'tl' + k + x} /></>}
    <path d={`M-22,${-628 + k * 50} Q0,${-640 + k * 50} 22,${-628 + k * 50} L24,${-618 + k * 50} L-24,${-618 + k * 50} Z`} fill="#14151f" /></g>;
  return (<g transform={`translate(${x},${y}) scale(${s})`}><rect x={-9} y={-520} width={18} height={520} fill="#1a1c28" /><rect x={-3} y={-520} width={4} height={520} fill="#3a3e58" />
    <rect x={-34} y={-648} width={68} height={170} rx={14} fill="#14151f" stroke="#2a2c3e" strokeWidth={4} />
    {lamp(0, L.r, '#ff3a3a', '#3a1414')}{lamp(1, L.y, '#ffc23a', '#3a2a10')}{lamp(2, L.g, '#3aff8a', '#103a20')}
    <rect x={-20} y={-420} width={40} height={52} rx={6} fill="#14151f" /><rect x={-14} y={-414} width={28} height={40} rx={4} fill={L.g ? '#3aff8a' : '#ff3a3a'} opacity={.85} /></g>); };

// фонарь с конусом и пятном света на земле в перспективе (не круг)
export const Lamp: React.FC<{ x: number; y: number; h: number; t: number; seed: number; arm?: number; s?: number; bad?: number }> = ({ x, y, h, t, seed, arm = -90, s = 1, bad = .05 }) => { const on = flick(t, seed, bad), lx = x + arm * s, ly = y - h * s;
  return (<g><path d={`M${lx},${ly + 18 * s} L${lx - 170 * s},${y} L${lx + 170 * s},${y} Z`} fill="#ffd27a" opacity={.07 * on} />
    <ellipse cx={lx} cy={y} rx={260 * s} ry={46 * s} fill="url(#pool)" opacity={on} />
    <rect x={x - 7 * s} y={ly} width={14 * s} height={h * s} fill="#10121c" /><path d={`M${x},${ly + 4 * s} Q${x},${ly - 30 * s} ${lx + 26 * s},${ly - 30 * s} L${lx},${ly - 30 * s}`} stroke="#10121c" strokeWidth={10 * s} fill="none" />
    <path d={`M${lx - 34 * s},${ly - 30 * s} L${lx + 34 * s},${ly - 30 * s} L${lx + 22 * s},${ly + 4 * s} L${lx - 22 * s},${ly + 4 * s} Z`} fill="#1a1c28" /><rect x={lx - 22 * s} y={ly} width={44 * s} height={9 * s} rx={4} fill="#fff1c8" opacity={.4 + .6 * on} />
    <Glow x={lx} y={ly + 10 * s} r={230 * s} c="#ffd27a" o={.6 * on} id={'lp' + seed} /></g>); };

// машина сбоку в перспективе (простая, с бликами и фарами)
const Car: React.FC<{ x: number; y: number; s: number; col: string; flip?: boolean; lights?: number }> = ({ x, y, s, col, flip, lights = 0 }) => (<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
  <ellipse cx={0} cy={4} rx={230} ry={20} fill="#000" opacity={.45} />
  <path d="M-220,-20 L-210,-80 Q-200,-96 -170,-100 L-110,-104 L-60,-160 Q-50,-170 -30,-170 L90,-170 Q120,-170 140,-150 L190,-104 Q220,-100 226,-70 L230,-20 Z" fill={col} />
  <path d="M-50,-150 L-16,-150 L-16,-108 L-96,-106 Z M0,-150 L90,-150 Q110,-150 124,-136 L156,-106 L0,-108 Z" fill="#1a2440" /><path d="M10,-146 L40,-146 L10,-112 Z" fill="#8fd0ff" opacity={.35} />
  <path d="M-200,-80 L200,-84" stroke="#fff" strokeWidth={3} opacity={.25} />
  {[-140, 140].map(cx => <g key={cx}><circle cx={cx} cy={-16} r={38} fill="#0a0a10" /><circle cx={cx} cy={-16} r={18} fill="#5a5e70" /></g>)}
  <rect x={210} y={-74} width={22} height={16} rx={4} fill="#fffbe0" opacity={.6 + lights * .4} /><rect x={-226} y={-74} width={16} height={16} rx={3} fill="#ff3a3a" opacity={.8} />
  {lights > 0 && <path d="M232,-66 L640,-130 L640,10 Z" fill="#fffbe0" opacity={.12 * lights} />}
</g>);

// перспектива: точка схода (VX,VY); x,y — координаты на ближней плоскости z=1, z — глубина (1 — ближе всего)
const VX = 820, VY = 1120;
const P = (x: number, y: number, z: number) => [VX + (x - VX) / z, VY + (y - VY) / z];
const poly = (pts: number[][]) => 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' L') + ' Z';
const G = 1900; // земля на ближней плоскости

// небо: градиент, засветка города снизу, облака, луна, самолёт
export const CitySky: React.FC<{ t: number; h?: number }> = ({ t, h = 1200 }) => (<g>
  <defs><linearGradient id="csSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050a22" /><stop offset=".45" stopColor="#1a1c4e" /><stop offset=".8" stopColor="#4a2e6a" /><stop offset="1" stopColor="#8a4a7a" /></linearGradient>
    <linearGradient id="csCl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2a5e" /><stop offset="1" stopColor="#b86a9a" /></linearGradient></defs>
  <rect width={1080} height={h} fill="url(#csSky)" />
  {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={hash(i) * 1080} cy={hash(i * 3) * h * .45} r={1 + hash(i * 5) * 2} fill="#fff" opacity={.3 + .5 * Math.abs(Math.sin(t * 1.5 + i))} />)}
  <Glow x={250} y={h * .17} r={240} c="#d8e8ff" o={.45} id="csMoonG" /><circle cx={250} cy={h * .17} r={52} fill="#fff6ee" /><circle cx={270} cy={h * .16} r={44} fill="#e8e0ee" opacity={.25} />
  {[[100, .32, 420, 1], [640, .26, 520, 2], [900, .4, 380, 3], [360, .46, 600, 4]].map(([x, y, w, i]) => <g key={i} transform={`translate(${(x + t * (6 + i * 2)) % 1400 - 160},${y * h})`} opacity={.55}>
    <ellipse cx={0} cy={0} rx={w / 2} ry={w * .09} fill="url(#csCl)" /><ellipse cx={-w * .15} cy={-w * .06} rx={w * .25} ry={w * .09} fill="url(#csCl)" /><ellipse cx={w * .14} cy={-w * .04} rx={w * .2} ry={w * .07} fill="url(#csCl)" /></g>)}
  <g transform={`translate(${(t * 40) % 1300 - 100},${h * .12})`}><rect x={-14} y={-2} width={28} height={4} fill="#3a3e58" /><circle cx={14} cy={0} r={4} fill="#ff3a3a" opacity={Math.sin(t * 6) > .3 ? 1 : .1} /><circle cx={-14} cy={0} r={3} fill="#fff" opacity={Math.sin(t * 6 + 2) > .5 ? 1 : .1} /></g>
  <Glow x={540} y={h} r={900} c="#ff7ab0" o={.35} id="csPol" />
</g>);

// дальние силуэты небоскрёбов (3 слоя, дымка между ними), с окнами и маячками; base — линия земли
export const Skyline: React.FC<{ t: number; base: number; scale?: number; seed?: number }> = ({ t, base, scale = 1, seed = 0 }) => (<g>
  {[0, 1, 2].map(L => { const n = 9 - L * 2, col = ['#2a2856', '#1e1e46', '#141634'][L], hm = [.9, 1.15, 1.4][L] * scale;
    return <g key={L}>{Array.from({ length: n }, (_, i) => { const w = (80 + hash(i * 7 + L * 50 + seed) * 120) * (1 + L * .2), x = (i / n) * 1180 - 60 + hash(i + L * 9) * 60, hh = (180 + hash(i * 11 + L * 3 + seed) * 380) * hm;
      const top = base - hh, spire = hash(i * 17 + L) > .7;
      return <g key={i}><rect x={x} y={top} width={w} height={hh + 4} fill={col} />{spire && <><rect x={x + w / 2 - 3} y={top - 70} width={6} height={70} fill={col} /><circle cx={x + w / 2} cy={top - 72} r={5} fill="#ff3a3a" opacity={Math.sin(t * 3 + i) > 0 ? 1 : .15} /></>}
        {L > 0 && Array.from({ length: Math.floor(hh / 34) * 3 }, (_, j) => { const id = seed * 1000 + L * 300 + i * 40 + j, cx = x + 10 + (j % 3) * (w - 20) / 3, cy = top + 14 + Math.floor(j / 3) * 34;
          return winOn(id, t, .38) ? <rect key={j} x={cx} y={cy} width={w / 6} height={14} fill={hash(id) > .3 ? '#ffcf7a' : '#8fd0ff'} opacity={.35 + L * .2} /> : null; })}</g>; })}
      <rect x={0} y={base - 260 * hm} width={1080} height={260 * hm} fill="#6a4a8a" opacity={.12} /></g>; })}
</g>);

// дом вдоль улицы: фасад в перспективе (боковая грань) + торец к камере; side −1 — слева, 1 — справа
// масштаб v15b (2026-12-01, «Бобик и курьер ростом как первый этаж, а там уже окошки… они огромные»): человек ≈ 1090 ед. на ближней плоскости,
// поэтому этаж = FL (1400 ед.), окно 520×700; первый этаж — витрина с навесом и дверью
const FL = 1400;
const House: React.FC<{ side: -1 | 1; x: number; z0: number; z1: number; top: number; col: string; t: number; id: number; shop?: string }> = ({ side, x, z0, z1, top, col, t, id, shop = '#ffd27a' }) => {
  const f = poly([P(x, G, z0), P(x, G, z1), P(x, top, z1), P(x, top, z0)]), front = poly([P(x, G, z0), P(x + side * 3000, G, z0), P(x + side * 3000, top, z0), P(x, top, z0)]);
  const floors = Math.floor((G - FL - top) / FL), bays = Math.max(1, Math.round((z1 - z0) / .9)), shopOn = flick(t, id * 7, .02);
  return (<g><path d={front} fill={col} /><path d={front} fill="#000" opacity={.25} />
    {Array.from({ length: floors * 3 }, (_, j) => { const r = Math.floor(j / 3), c = j % 3, xx = x + side * (300 + c * 900), yy = G - FL - (r + 1) * FL + 350, wid = id * 500 + 300 + j;
      const q = poly([P(xx, yy, z0), P(xx + side * 520, yy, z0), P(xx + side * 520, yy + 700, z0), P(xx, yy + 700, z0)]); return <path key={'fw' + j} d={q} fill={winOn(wid, t) ? (hash(wid) > .3 ? '#ffd27a' : '#8fd0ff') : '#0c0e20'} opacity={.85} />; })}
    <path d={f} fill={col} />
    {Array.from({ length: floors * bays }, (_, j) => { const r = Math.floor(j / bays), c = j % bays, za = z0 + (c + .25) * (z1 - z0) / bays, zb = z0 + (c + .75) * (z1 - z0) / bays, ya = G - FL - (r + 1) * FL + 350, yb = ya + 700, wid = id * 500 + j;
      const on = winOn(wid, t), q = poly([P(x, ya, za), P(x, ya, zb), P(x, yb, zb), P(x, yb, za)]);
      return <g key={j}><path d={q} fill={on ? (hash(wid) > .3 ? '#ffd27a' : '#8fd0ff') : '#0c0e20'} opacity={on ? .9 : .8} />
        <path d={`M${P(x, yb, za).join(',')} L${P(x, yb, zb).join(',')}`} stroke="#000" strokeWidth={4} opacity={.4} /></g>; })}
    {/* межэтажные карнизы */}
    {Array.from({ length: floors + 1 }, (_, r) => { const y = G - FL - r * FL; return <path key={'cr' + r} d={`M${P(x, y, z0).join(',')} L${P(x, y, z1).join(',')}`} stroke="#000" strokeWidth={5} opacity={.3} />; })}
    {/* первый этаж: витрины с тёплым светом, двери, навесы */}
    {Array.from({ length: bays }, (_, c) => { const za = z0 + (c + .12) * (z1 - z0) / bays, zb = z0 + (c + .88) * (z1 - z0) / bays, q = poly([P(x, G - 120, za), P(x, G - 120, zb), P(x, G - FL + 250, zb), P(x, G - FL + 250, za)]);
      const aw = poly([P(x, G - FL + 250, za), P(x, G - FL + 250, zb), P(x + side * -260, G - FL + 420, zb), P(x + side * -260, G - FL + 420, za)]);
      return <g key={'sh' + c}><path d={q} fill={shop} opacity={.55 * shopOn} /><path d={q} fill="none" stroke="#0a0a14" strokeWidth={4} />
        <path d={aw} fill={['#c8304a', '#2a8a6a', '#3a5ac8'][(id + c) % 3]} /><path d={aw} fill="#fff" opacity={.08} /></g>; })}
    <path d={poly([P(x, top, z0), P(x, top, z1), P(x + side * 40, top - 30, z1), P(x + side * 40, top - 30, z0)])} fill="#000" opacity={.35} />
  </g>); };

// ───── Улица v3: перспектива, тротуары, бордюр, разметка, зебра, дома, неон, провода, машины, фонари, светофор ─────
export const Street3: React.FC<{ t: number }> = ({ t }) => {
  const roadL = 180, roadR = 1500, far = 30;
  return (<g><NeonDefs />
    <CitySky t={t} h={1200} />
    <Skyline t={t} base={VY + 10} scale={.9} seed={3} />
    <rect x={0} y={VY - 140} width={1080} height={160} fill="#8a6aa8" opacity={.18} />
    {/* дома: от дальних к ближним */}
    {[[7, 12, -6500], [4.2, 7, -9000], [2.4, 4.2, -5200], [1.1, 2.4, -8000]].map(([z0, z1, top], i) => <House key={'L' + i} side={-1} x={-60} shop={['#ffd27a', '#ff9ad8', '#8fd0ff', '#ffd27a'][i]} z0={z0} z1={z1} top={top} col={['#262a58', '#20244e', '#1c2048', '#181c40'][i]} t={t} id={i + 1} />)}
    {[[7, 12, -5000], [4.5, 7, -8200], [2.6, 4.5, -4400], [1.2, 2.6, -7000]].map(([z0, z1, top], i) => <House key={'R' + i} side={1} x={1700} shop={['#7dffb0', '#ffd27a', '#ffb04a', '#ff9ad8'][i]} z0={z0} z1={z1} top={top} col={['#2a2e5e', '#242852', '#1e224a', '#1a1e44'][i]} t={t} id={i + 11} />)}
    {/* дорога, тротуары, бордюры */}
    <path d={poly([P(roadL, G, 1), P(roadL, G, far), P(roadR, G, far), P(roadR, G, 1)])} fill="#1a1c2e" />
    <path d={poly([P(-60, G, 1), P(-60, G, far), P(roadL, G, far), P(roadL, G, 1)])} fill="#2c2e44" />
    <path d={poly([P(roadR, G, 1), P(roadR, G, far), P(1700, G, far), P(1700, G, 1)])} fill="#2c2e44" />
    {[roadL, roadR].map(x => <path key={x} d={poly([P(x, G, 1), P(x, G, far), P(x, G - 26, far), P(x, G - 26, 1)])} fill="#4a4c66" />)}
    {/* плитка тротуара */}
    {Array.from({ length: 14 }, (_, i) => { const z = 1.1 + i * i * .12; return <path key={'tl' + i} d={`M${P(-60, G, z).join(',')} L${P(roadL, G, z).join(',')}`} stroke="#1c1e30" strokeWidth={3 / z + 1} />; })}
    {/* мокрый асфальт: вытянутые отражения неона и фонарей (вертикальные полосы, рябь) */}
    {[[P(-60, 700, 2.0)[0], '#ff5ad9'], [P(-60, 600, 3.2)[0], '#4ae0ff'], [P(1700, 700, 2.2)[0], '#7dffb0'], [P(1700, 500, 3.6)[0], '#ffb04a'], [P(1320, 0, 1.6)[0], '#ffd27a']].map(([x, c], i) =>
      <g key={'rf' + i} opacity={.55}>{Array.from({ length: 6 }, (_, k) => <rect key={k} x={(x as number) - 22 + Math.sin(t * 3 + k + i) * 6} y={VY + 60 + k * 70 + Math.pow(k, 1.6) * 20} width={44 - k * 3} height={40 + k * 18} rx={10} fill={c as string} opacity={.5 - k * .07} filter="url(#soft6)" />)}</g>)}
    {/* разметка: прерывистая по центру */}
    {Array.from({ length: 12 }, (_, i) => { const z0 = 1.5 + i * 1.6, z1 = z0 + .8; return <path key={'ln' + i} d={poly([P(830, G, z0), P(830, G, z1), P(860, G, z1), P(860, G, z0)])} fill="#d8d8c8" opacity={.75} />; })}
    {/* зебра на переднем плане (полосы вдоль дороги — уходят в перспективу) */}
    {Array.from({ length: 9 }, (_, i) => { const x = roadL + 60 + i * 140; return <path key={'zb' + i} d={poly([P(x, G, 1.0), P(x, G, 1.38), P(x + 80, G, 1.38), P(x + 80, G, 1.0)])} fill="#e8e8f0" opacity={.82} />; })}
    {/* лужи неправильной формы с отражением неба и неона */}
    {[[900, 1820, 1.0], [300, 1560, .6], [1240, 1470, .45]].map(([x, y, s], i) => <g key={'pd' + i} transform={`translate(${x},${y}) scale(${s},${s * .32})`}>
      <path d="M-160,-10 C-150,-70 -40,-90 30,-70 C110,-90 190,-40 170,10 C200,60 80,90 -10,70 C-100,96 -190,50 -160,-10 Z" fill="#2a2c50" opacity={.9} />
      <path d="M-110,-20 C-80,-50 0,-50 40,-36 C10,-10 -60,0 -110,-20 Z" fill={i % 2 ? '#4ae0ff' : '#ff5ad9'} opacity={.4} />
      <ellipse cx={(t * 50 + i * 40) % 120 - 40} cy={0} rx={(t * 90 + i * 30) % 120} ry={((t * 90 + i * 30) % 120) * .7} fill="none" stroke="#cfd8ff" strokeWidth={4 / s} opacity={.35 * (1 - ((t * 90 + i * 30) % 120) / 120)} /></g>)}
    {/* машины: припаркованные + едет вдали с фарами */}
    <Car x={P(1380, G, 3.0)[0]} y={P(1380, G, 3.0)[1]} s={.42} col="#8a2a4a" />
    <Car x={P(1380, G, 5.2)[0]} y={P(1380, G, 5.2)[1]} s={.24} col="#2a6a8a" />
    {(() => { const z = 18 - ((t * 2.2) % 14); const [cx, cy] = P(560, G, z); return <g><Glow x={cx} y={cy - 30 / z} r={260 / z + 40} c="#fffbe0" o={.6} id="carHL" />
      <circle cx={cx - 70 / z} cy={cy - 60 / z} r={14 / z + 3} fill="#fffbe0" /><circle cx={cx + 70 / z} cy={cy - 60 / z} r={14 / z + 3} fill="#fffbe0" /></g>; })()}
    {/* фонари вдоль правого тротуара; ближний мерцает сильнее */}
    {[[7, 31], [4, 32], [2.1, 33]].map(([z, sd]) => { const [x, y] = P(1560, G, z); return <Lamp key={sd} x={x} y={y} h={1000} s={1 / z} t={t} seed={sd} arm={-200} bad={sd === 33 ? .12 : .03} />; })}
    {/* неоновые вывески на фасадах (перпендикулярно стене) */}
    <Neon x={P(-60, 780, 1.9)[0] + 40} y={P(-60, 780, 1.9)[1]} text="ШАВА" col="#ff5ad9" size={70} t={t} seed={1} vertical s={1 / 1.6} bad={.06} />
    <Neon x={P(-60, 500, 3.4)[0] + 26} y={P(-60, 500, 3.4)[1]} text="КАРАОКЕ" col="#4ae0ff" size={60} t={t} seed={2} vertical s={1 / 2.6} />
    <Neon x={P(1700, 600, 2.1)[0] - 50} y={P(1700, 600, 2.1)[1]} text="ЛАПША" col="#7dffb0" size={66} t={t} seed={3} vertical s={1 / 1.8} />
    <Neon x={P(1700, 300, 3.8)[0] - 20} y={P(1700, 300, 3.8)[1]} text="24/7" col="#ffb04a" size={70} t={t} seed={4} s={1 / 3} bad={.1} />
    {/* аптечный крест */}
    <g transform={`translate(${P(-60, 1200, 4.6)[0] + 20},${P(-60, 1200, 4.6)[1]}) scale(${1 / 4})`} opacity={flick(t, 9, .02)} filter="url(#neon)"><path d="M-30,-90 L30,-90 L30,-30 L90,-30 L90,30 L30,30 L30,90 L-30,90 L-30,30 L-90,30 L-90,-30 L-30,-30 Z" fill="#3aff8a" /></g>
    {/* провода через улицу */}
    {[[1.6, -300], [3.0, -200], [5, -120]].map(([z, y], i) => { const a = P(-60, y, z), b = P(1700, y + 100, z); return <path key={'w' + i} d={`M${a[0]},${a[1]} Q${(a[0] + b[0]) / 2},${(a[1] + b[1]) / 2 + 160 / z} ${b[0]},${b[1]}`} stroke="#07080f" strokeWidth={4} fill="none" />; })}
    {/* светофор у перехода */}
    <TrafficLight x={P(40, G, 1.25)[0]} y={P(40, G, 1.25)[1]} s={1.02} t={t} />
    {/* дымка у земли и капли дождя */}
    <rect x={0} y={VY - 60} width={1080} height={400} fill="#8a6aa8" opacity={.12} />
    {Array.from({ length: 36 }, (_, i) => { const x = hash(i * 3) * 1080, y = (hash(i * 5) * 1920 + t * 1500) % 1920; return <path key={'r' + i} d={`M${x},${y} l-5,34`} stroke="#cfd8ff" strokeWidth={2} opacity={.28} />; })}
  </g>); };

// ───── Вид снизу (Бобик лежит на асфальте, смотрит вверх): дома сходятся к зениту, вывески, провода ─────
export const StreetUp: React.FC<{ t: number }> = ({ t }) => { const cx = 540, cy = 720;
  const R = (a: number, r: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  return (<g><NeonDefs />
    <defs><radialGradient id="suSky"><stop offset="0" stopColor="#5a3a8a" /><stop offset=".5" stopColor="#1c1c4e" /><stop offset="1" stopColor="#070a1c" /></radialGradient></defs>
    <rect width={1080} height={1920} fill="url(#suSky)" />
    {Array.from({ length: 30 }, (_, i) => { const a = hash(i) * 6.28, r = hash(i * 3) * 200; const [x, y] = R(a, r); return <circle key={i} cx={x} cy={y} r={1.5 + hash(i * 7) * 2} fill="#fff" opacity={.5} />; })}
    {/* кольцо домов: каждая грань — трапеция от края кадра к зениту */}
    {Array.from({ length: 9 }, (_, i) => { const a0 = i / 9 * 6.283 + .2, a1 = a0 + 6.283 / 9 - .06, rTop = 260 + hash(i) * 160, rBot = 1900;
      const pts = [R(a0, rBot), R(a1, rBot), R(a1, rTop), R(a0, rTop)], col = ['#141a3a', '#1c2450', '#182046'][i % 3];
      return <g key={i}><path d={poly(pts)} fill={col} />
        {Array.from({ length: 40 }, (_, j) => { const u = (j % 5 + .2) / 5, v = Math.floor(j / 5) / 8, r0 = rTop + (rBot - rTop) * Math.pow(v, 1.6), r1 = rTop + (rBot - rTop) * Math.pow(v + .06, 1.6);
          const aa = a0 + (a1 - a0) * u, ab = a0 + (a1 - a0) * (u + .1), wid = 900 + i * 50 + j; if (!winOn(wid, t, .5)) return null;
          return <path key={j} d={poly([R(aa, r0), R(ab, r0), R(ab, r1), R(aa, r1)])} fill={hash(wid) > .35 ? '#ffd27a' : '#8fd0ff'} opacity={.75} />; })}
        <path d={`M${R(a1, rBot).join(',')} L${R(a1, rTop).join(',')}`} stroke="#000" strokeWidth={8} opacity={.35} /></g>; })}
    {/* провода крест-накрест через зенит */}
    {[.4, 1.9, 3.1].map((a, i) => { const p0 = R(a, 1100), p1 = R(a + 3.14, 1100); return <path key={i} d={`M${p0[0]},${p0[1]} Q${cx + 40 * i},${cy + 30} ${p1[0]},${p1[1]}`} stroke="#05060c" strokeWidth={5} fill="none" />; })}
    <Neon x={180} y={1080} text="ШАВА" col="#ff5ad9" size={74} t={t} seed={1} vertical rot={58} bad={.08} />
    <Neon x={900} y={560} text="ЛАПША" col="#7dffb0" size={60} t={t} seed={3} vertical rot={-122} />
    <Glow x={880} y={600} r={260} c="#ffd27a" o={.55} id="suLamp" />
    {Array.from({ length: 40 }, (_, i) => { const a = hash(i * 3) * 6.28, r = ((hash(i * 5) * 1300 + t * 900) % 1300) + 80, [x, y] = R(a, r); return <path key={'r' + i} d={`M${x},${y} L${x + Math.cos(a) * 30},${y + Math.sin(a) * 30}`} stroke="#cfd8ff" strokeWidth={2.5} opacity={.4} />; })}
  </g>); };
