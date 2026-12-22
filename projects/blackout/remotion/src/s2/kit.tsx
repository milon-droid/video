// «Блэкаут» с.2 — набор декораций и приёмов (2026-12-05). Стиль — как в финальной с.1 (V7g): 2.5D, Cel-тени, холодная ночь,
// свет только от фар, фонариков телефонов и вспышек. Вся перспектива — честная проекция (X, Y, Z) → экран, чтобы общий и
// крупный план одного места были одним рисунком (правило: «один предмет разный в разных планах»).
import React from 'react';
import { clamp, lerp, mix, noise } from '../anim';
import { Person, Who, BodyRig, ArmT, Expr } from '../s1/rig';

export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const ease = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const win = (t: number, a: number, b: number) => (t >= a && t < b ? 1 : 0);

// ── камера: X вправо, Y вниз (пол Y=0, рост ≈ 1,75 м = 175), Z вглубь (см). f — фокус в px.
export type Cam = { x: number; y: number; z: number; f: number; cx?: number; cy?: number; roll?: number; /** подъём улицы вдаль (см на см) от sz */ slope?: number; sz?: number; /** поворот камеры, рад (− влево) */ yaw?: number };
export const P = (c: Cam) => (X: number, Y: number, Z: number): [number, number, number] => {
  if (c.yaw) { const dx0 = X - c.x, dz0 = Z - c.z, sn = Math.sin(c.yaw), cs = Math.cos(c.yaw); X = c.x + dx0 * cs - dz0 * sn; Z = c.z + dx0 * sn + dz0 * cs; }
  const dz = Math.max(1, Z - c.z), k = c.f / dz; const Yw = Y - (c.slope || 0) * Math.max(0, Z - (c.sz ?? 0)); return [(c.cx ?? 540) + (X - c.x) * k, (c.cy ?? 960) + (Yw - c.y) * k, k]; };
export const poly = (a: [number, number, number?][]) => 'M' + a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L') + 'Z';
// четырёхугольник в мире: по 4 точкам (X,Y,Z)
export const Quad: React.FC<{ c: Cam; pts: [number, number, number][]; fill: string; o?: number; stroke?: string; sw?: number }> = ({ c, pts, fill, o, stroke, sw }) => {
  const p = P(c); if (pts.some(q => q[2] - c.z < 5)) return null; return <path d={poly(pts.map(q => p(...q)))} fill={fill} opacity={o} stroke={stroke} strokeWidth={sw} />; };

// ── ходьба: процедурный BodyRig (вид спереди / сзади). Ноги — 3 сгиба (бедро-колено-стопа), колено — только вперёд.
export const walkRig = (t: number, sw: number, sp = 1.9, ph = 0, amp = 1): BodyRig => {
  const p = (t * sp + ph) * Math.PI; const bob = -9 * amp * Math.abs(Math.sin(p));
  const leg = (sx: number) => { const lift = Math.max(0, Math.sin(p + (sx < 0 ? 0 : Math.PI))) * amp; const plant = Math.max(0, -Math.sin(p + (sx < 0 ? 0 : Math.PI))) * amp;
    const hx = sx * sw * .5; return { h: [hx, 580 + bob] as [number, number], k: [hx - sx * 8 * lift, 792 - 46 * lift + bob * .5] as [number, number],
      a: [hx + sx * 2, 1000 - 62 * lift + 10 * plant] as [number, number], fr: sx * (3 + 3 * lift) }; };
  return { neck: [Math.sin(p) * 4 * amp, 160 + bob], hip: [0, 560 + bob], lat: [1, 0], legs: [leg(-1), leg(1)] }; };
// v47: БЕГ БОКОМ к зрителю (поперёк кадра): бедро → колено → голень по фазам, опорная стопа всегда на земле (y=1000), корпус вполоборота. dir 1 — вправо
export const runRig = (t: number, sp = 3.0, ph = 0, dir: 1 | -1 = 1): { rig: BodyRig; arms: [ArmT, ArmT] } => { const p = (t * sp + ph) * Math.PI;
  const L = (q: number) => { const th = .12 + Math.sin(q) * .72, fl = .18 + 1.25 * Math.max(0, Math.cos(q)); const k = [Math.sin(th) * 212, Math.cos(th) * 212], sh = th - fl; return { k, a: [k[0] + Math.sin(sh) * 208, k[1] + Math.cos(sh) * 208], sh }; };
  const l = [L(p), L(p + Math.PI)]; const hy = 1000 - Math.max(l[0].a[1], l[1].a[1]) - 14 * Math.abs(Math.sin(p)); // толчок: в шпагате чуть над землёй
  const hx = [-26, 26]; const legs = l.map((q, i) => ({ h: [hx[i], hy] as [number, number], k: [hx[i] + dir * q.k[0], hy + q.k[1]] as [number, number], a: [hx[i] + dir * q.a[0], hy + q.a[1]] as [number, number], fr: dir * -q.sh * 57 * .6, mir: dir > 0 ? i === 0 : i === 1 }));
  const dy = hy - 560; const arm = (i: number): ArmT => { const w = Math.sin(p + (i ? 0 : Math.PI)); return { hand: [(i ? 120 : -120) + dir * (34 + w * 118), 372 + dy - Math.abs(w) * 58 - Math.max(0, w) * 40], pose: 'fist', hint: [-dir, .55] }; };
  return { rig: { neck: [dir * 52, 162 + dy], hip: [0, hy], lat: [.8, 0], tilt: dir * 7, legs }, arms: [arm(0), arm(1)] }; };
// руки при ходьбе: махи противофазно ногам; телефон-фонарик — в одной руке перед грудью
export const walkArms = (t: number, sw: number, sp = 1.9, ph = 0, phone: 0 | 1 | -1 = 0, amp = 1): [ArmT, ArmT] => {
  const p = (t * sp + ph) * Math.PI; const a = (sx: number): ArmT => phone === sx
    ? { hand: [sx * 70, 330 + Math.sin(p * 2) * 6], pose: 'phone_grip', item: 'phone', wrist: -10 * sx, hint: [sx, .8], glow: '#dff0ff', itemOn: 1 }
    : { hand: [sx * (sw + 18), 520 + Math.sin(p + (sx < 0 ? Math.PI : 0)) * 26 * amp], pose: 'relaxed', hint: [sx, .2] };
  return [a(-1), a(1)]; };

// персонаж в мире: X,Z — место на полу; s — доп. масштаб; рост в рисунке ≈ 1130 px при s=1 (макушка −130 … стопа 1000)
export const InWorld: React.FC<{ c: Cam; who: Who; X: number; Z: number; Y?: number; t: number; walk?: number; sp?: number; ph?: number; phone?: 0 | 1 | -1;
  expr?: Expr; look?: [number, number]; hx?: number; back?: boolean; dark?: number; talk?: boolean; arms?: [ArmT?, ArmT?]; seed?: number; outfit?: 'jacket' | 'base'; rimId?: string; lean?: number; pose?: 'stand' | 'sit' | 'crouch' }> =
  ({ c, who, X, Z, Y = 0, t, walk = 0, sp = 1.9, ph = 0, phone = 0, expr, look, hx, back, dark = .85, talk, arms, seed = 1, outfit, rimId = 'rimCold', lean, pose }) => {
  const [x, y, k] = P(c)(X, Y, Z); const s = k * 175 / 1130; if (s < .01 || s > 6) return null;
  const rig = walk ? walkRig(t, 110, sp, ph, walk) : undefined;
  return (<g>
    <ellipse data-shadow="1" cx={x} cy={y} rx={150 * s} ry={22 * s} fill="#000" opacity={.45} />
    <Person who={who} x={x} y={y - (pose === 'crouch' ? 885 : 1000) * s} s={s} t={t + seed} rig={rig} arms={arms || (walk || phone ? walkArms(t, 110, sp, ph, phone, walk || .2) : undefined)}
      expr={expr} look={look} hx={hx} backView={back} L={{ dark }} talk={talk} seed={seed} outfit={outfit} rimId={rimId} lean={lean} pose={pose} /></g>); };

// ── небо Алматы ночью: градиент, звёзды, горы Заилийского Алатау со снегом под луной (одна рисовка во всех планах)
export const Sky: React.FC<{ h: number; t: number; moon?: [number, number]; id: string }> = ({ h, t, moon = [820, 260], id }) => (<g>
  <defs><linearGradient id={id + 'sk'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070b18" /><stop offset=".6" stopColor="#111a33" /><stop offset="1" stopColor="#1d2848" /></linearGradient>
    <radialGradient id={id + 'mn'}><stop offset="0" stopColor="#dfe8ff" stopOpacity=".55" /><stop offset="1" stopColor="#dfe8ff" stopOpacity="0" /></radialGradient></defs>
  <rect x={-400} y={-200} width={1880} height={2400} fill="#0e1322" /><rect x={-400} y={-200} width={1880} height={h + 200} fill={`url(#${id}sk)`} />
  {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={-300 + hash(i) * 1700} cy={-150 + hash(i + 9) * h * .7} r={1 + hash(i + 3) * 1.6} fill="#fff" opacity={.25 + .35 * Math.max(0, Math.sin(t * 2 + i))} />)}
  {/* v8 (разбор п.10): не яркая полная луна-штамп — тусклая, за облаком */}<circle cx={moon[0]} cy={moon[1]} r={110} fill={`url(#${id}mn)`} opacity={.45} /><circle cx={moon[0]} cy={moon[1]} r={20} fill="#c8d2ea" opacity={.55} style={{ filter: 'blur(2px)' }} />
  <ellipse cx={moon[0] - 40} cy={moon[1] + 18} rx={220} ry={30} fill="#1a2338" opacity={.85} style={{ filter: 'blur(10px)' }} />
</g>);
export const Mountains: React.FC<{ y: number; s?: number; x?: number; o?: number }> = ({ y, s = 1, x = 0, o = 1 }) => {
  const R = [[-500, 160], [-300, 40], [-120, 120], [80, -10], [260, 90], [420, 20], [600, 110], [780, -30], [980, 80], [1160, 30], [1400, 140], [1600, 60]];
  const ridge = (dy: number, k: number) => 'M-600,400 ' + R.map(([px, py]) => `L${px},${py * k + dy}`).join(' ') + ' L1700,400Z';
  return (<g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <path d={ridge(-40, 1.2)} fill="#26345a" /><path d={ridge(-40, 1.2)} fill="#c8d4f0" opacity={.22} clipPath="" />
    {R.map(([px, py], i) => i > 0 && i < R.length - 1 && py < 100 ? <path key={i} d={`M${px},${py * 1.2 - 40} l-${46 + i % 3 * 10},${70} q20,-12 30,4 q14,-18 26,-4 q14,-10 30,2Z`} fill="#dfe7fb" opacity={.75} /> : null)}
    <path d={ridge(60, .6)} fill="#1b2644" /><path d={ridge(150, .35)} fill="#141c34" /></g>); };

// ── дом-«сталинка»/панелька в перспективе: фасад — плоскость X = const (боковая) или Z = const (торцевая), окна тёмные
// с редкими отсветами свечей/фонариков (после блэкаута); dw — шаг окон
export const SideFacade: React.FC<{ c: Cam; X: number; z0: number; z1: number; h: number; col: string; seed: number; lit?: number; cornice?: boolean; t: number }> = ({ c, X, z0, z1, h, col, seed, lit = .06, cornice, t }) => {
  const p = P(c); const side = X < c.x ? 1 : -1; const fl = 330, ws = 260; const rows = Math.floor(h / fl), cols = Math.floor((z1 - z0) / ws);
  const wins: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const za = z0 + q * ws + 70, zb = za + 120, ya = -(r * fl + 120), yb = ya - 170;
    const on = hash(seed * 31 + r * 7 + q) < lit; const fl2 = on ? .7 + .3 * Math.sin(t * 7 + q + r) : 0;
    wins.push(<path key={r + '-' + q} d={poly([p(X, ya, za), p(X, yb, za), p(X, yb, zb), p(X, ya, zb)])} fill={on ? mix('#ffb85a', '#3a2a14', 1 - fl2) : '#0a0e1a'} stroke="#2a3350" strokeWidth={Math.max(.5, p(X, 0, za)[2] * 8)} />); }
  return (<g><path d={poly([p(X, 0, z0), p(X, -h, z0), p(X, -h, z1), p(X, 0, z1)])} fill={col} />
    <path d={poly([p(X, 0, z0), p(X, -h, z0), p(X, -h, z1), p(X, 0, z1)])} fill={side > 0 ? '#000' : '#8aa0d0'} opacity={side > 0 ? .25 : .06} />
    {wins}{cornice && <path d={poly([p(X, -h, z0), p(X, -h - 40, z0), p(X, -h - 40, z1), p(X, -h, z1)])} fill={mix(col, '#c8d4f0', .25)} />}
    <path d={poly([p(X, 0, z0), p(X, -60, z0), p(X, -60, z1), p(X, 0, z1)])} fill="#0b0f1c" opacity={.6} /></g>); };
export const EndFacade: React.FC<{ c: Cam; x0: number; x1: number; Z: number; h: number; col: string; seed: number; lit?: number; t: number }> = ({ c, x0, x1, Z, h, col, seed, lit = .05, t }) => {
  const p = P(c); const fl = 330, ws = 230; const rows = Math.floor(h / fl), cols = Math.floor((x1 - x0) / ws); const wins: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const xa = x0 + q * ws + 60, xb = xa + 110, ya = -(r * fl + 120), yb = ya - 170; const on = hash(seed * 17 + r * 5 + q) < lit;
    wins.push(<path key={r + '-' + q} d={poly([p(xa, ya, Z), p(xa, yb, Z), p(xb, yb, Z), p(xb, ya, Z)])} fill={on ? mix('#ffb85a', '#3a2a14', .4 + .3 * Math.sin(t * 6 + q)) : '#0a0e1a'} />); }
  return <g><path d={poly([p(x0, 0, Z), p(x0, -h, Z), p(x1, -h, Z), p(x1, 0, Z)])} fill={col} />{wins}</g>; };

// ── дорога и тротуары: плоскость Y=0 (slope — подъём вдаль, см на см: улица Байтурсынова идёт в гору к югу)
export const Road: React.FC<{ c: Cam; w: number; z0: number; z1: number; walk: number; slope?: number; lane?: boolean; zebraZ?: number; id: string; wet?: number }> = ({ c, w, z0, z1, walk, slope = 0, lane = true, zebraZ, id, wet = .3 }) => {
  const p = P(c); const Y = (Z: number) => -slope * Math.max(0, Z - z0); const N = 18; const strip = (xa: number, xb: number, fill: string, k = 0) => {
    const out: React.ReactNode[] = []; for (let i = 0; i < N; i++) { const za = z0 + (z1 - z0) * Math.pow(i / N, 1.6), zb = z0 + (z1 - z0) * Math.pow((i + 1) / N, 1.6);
      out.push(<path key={k + '-' + i} d={poly([p(xa, Y(za), za), p(xa, Y(zb), zb), p(xb, Y(zb), zb), p(xb, Y(za), za)])} fill={fill} stroke={fill} strokeWidth={1} />); } return out; };
  const dash: React.ReactNode[] = []; if (lane) for (let z = z0 + 100; z < z1; z += 900) dash.push(<path key={z} d={poly([p(-8, Y(z), z), p(-8, Y(z + 400), z + 400), p(8, Y(z + 400), z + 400), p(8, Y(z), z)])} fill="#9aa4bc" opacity={.55} />);
  const zebra: React.ReactNode[] = []; if (zebraZ) for (let x = -w + 40; x < w; x += 110) zebra.push(<path key={x} d={poly([p(x, Y(zebraZ), zebraZ), p(x, Y(zebraZ + 380), zebraZ + 380), p(x + 60, Y(zebraZ + 380), zebraZ + 380), p(x + 60, Y(zebraZ), zebraZ)])} fill="#c8d0e0" opacity={.5} />);
  return (<g>{strip(-w - walk, -w, '#1c2132', 1)}{strip(w, w + walk, '#1c2132', 2)}{strip(-w, w, '#131826', 3)}
    {strip(-w - 30, -w, '#3a4258', 4)}{strip(w, w + 30, '#3a4258', 5)}{dash}{zebra}
    <defs><linearGradient id={id + 'wet'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8aa6e0" stopOpacity="0" /><stop offset="1" stopColor="#8aa6e0" stopOpacity={wet * .25} /></linearGradient></defs></g>); };

// ── светофор (мёртвый: все три секции чёрные) на столбе: X,Z — место
export const TrafficLight: React.FC<{ c: Cam; X: number; Z: number; arm?: number; dead?: boolean; t: number }> = ({ c, X, Z, arm = 0, dead = true, t }) => {
  const p = P(c); const [bx, by, k] = p(X, 0, Z); const [tx, ty] = p(X, -560, Z); const hx = p(X + arm, -560, Z)[0];
  const box = (cx: number) => <g transform={`translate(${cx},${ty}) scale(${k})`}><rect x={-26} y={0} width={52} height={150} rx={8} fill="#141820" stroke="#2a3040" strokeWidth={4} />
    {[25, 75, 125].map((cy, i) => <circle key={i} cx={0} cy={cy} r={17} fill={dead ? '#0a0c12' : ['#e5383b', '#f2b33d', '#3ddc84'][i]} stroke="#3a4050" strokeWidth={2} />)}
    {[25, 75, 125].map(cy => <path key={cy} d={`M-20,${cy - 14} Q0,${cy - 26} 20,${cy - 14}`} stroke="#1e2430" strokeWidth={6} fill="none" />)}</g>;
  return <g><path d={`M${bx},${by} L${tx},${ty}`} stroke="#2a3040" strokeWidth={Math.max(2, 14 * k)} />{arm !== 0 && <path d={`M${tx},${ty} L${hx},${ty}`} stroke="#2a3040" strokeWidth={Math.max(2, 10 * k)} />}{box(arm ? hx : tx)}</g>; };

// ── легковая машина: перед (фары) или зад (красные стопы), 2.5D: короб + лобовое + колёса; X — центр, Z — передний бампер
export const Car: React.FC<{ c: Cam; X: number; Z: number; col: string; front?: boolean; on?: number; taxi?: boolean; police?: boolean; t: number; id: string; Y?: number; inside?: Who | null; brake?: number }> = ({ c, X, Z, col, front = true, on = 1, taxi, police, t, id, Y = 0, inside, brake = 0 }) => {
  const p = P(c); const W = 90, L = 440, H = 145; const zf = front ? Z : Z, zb = front ? Z + L : Z + L; const [fx, fy, k] = p(X, Y, zf); if (k <= 0 || zf - c.z < 20) return null;
  const s = k; const side = X < c.x ? 1 : -1; const [, , kb] = p(X, Y, zb);
  const bodyD = (z: number, kk: number) => { const [x, y] = p(X, Y, z); return [x, y, kk] as const; };
  const [bx, by] = bodyD(zb, kb);
  return (<g>
    <ellipse cx={(fx + bx) / 2} cy={(fy + by) / 2} rx={(W + 30) * (s + kb) / 2} ry={18 * s} fill="#000" opacity={.5} />
    {/* бок (виден, если машина сбоку от камеры) */}
    <path d={poly([p(X + side * W, Y - 20, zf), p(X + side * W, Y - 95, zf + 40), p(X + side * W * .8, Y - H, zf + 150), p(X + side * W * .8, Y - H, zb - 90), p(X + side * W, Y - 95, zb), p(X + side * W, Y - 20, zb)])} fill={mix(col, '#000000', .45)} />
    {/* крыша назад */}
    <path d={poly([p(X - W * .8, Y - H, zf + 150), p(X + W * .8, Y - H, zf + 150), p(X + W * .8, Y - H, zb - 90), p(X - W * .8, Y - H, zb - 90)])} fill={mix(col, '#c8d4f0', .12)} />
    <g transform={`translate(${fx},${fy}) scale(${s})`}>
      {/* колёса */}<rect x={-W - 4} y={-46} width={34} height={46} rx={8} fill="#07080c" /><rect x={W - 30} y={-46} width={34} height={46} rx={8} fill="#07080c" />
      {/* корпус спереди/сзади */}<path d={`M${-W},-30 L${-W},-92 Q${-W},-102 ${-W + 12},-104 L${W - 12},-104 Q${W},-102 ${W},-92 L${W},-30 Q0,-24 ${-W},-30Z`} fill={col} />
      {/* объём кузова: тень снизу, блик по верхней кромке, бампер, зеркала */}
      <path d={`M${-W},-30 L${-W},-58 L${W},-58 L${W},-30 Q0,-24 ${-W},-30Z`} fill="#000000" opacity={.35} />
      <path d={`M${-W + 10},-102 L${W - 10},-102`} stroke="#ffffff" strokeWidth={3} opacity={.35} />
      <rect x={-W - 4} y={-36} width={2 * W + 8} height={12} rx={5} fill={mix(col, '#000000', .6)} />
      {[-1, 1].map(sx => <path key={'mr' + sx} d={`M${sx * W * .82},-112 l${sx * 22},-6 l0,14 l${-sx * 18},4Z`} fill={mix(col, '#000000', .3)} />)}
      <path d={`M${-W * .82},-104 L${-W * .62},${-H} L${W * .62},${-H} L${W * .82},-104Z`} fill={front ? '#0d1424' : '#0d1424'} />
      <path d={`M${-W * .82},-104 L${-W * .62},${-H} L${W * .62},${-H} L${W * .82},-104Z`} fill="none" stroke={mix(col, '#000000', .5)} strokeWidth={5} />
      <path d={`M${-W * .55},${-H + 6} L${-W * .2},${-H + 6} L${-W * .5},-108Z`} fill="#8aa0d0" opacity={.15} />
      {inside && <g opacity={.7}><circle cx={W * (front ? .3 : -.3)} cy={-H + 30} r={16} fill="#2a2420" /><path d={`M${W * (front ? .3 : -.3) - 22},-104 Q${W * (front ? .3 : -.3)},-130 ${W * (front ? .3 : -.3) + 22},-104Z`} fill="#1a1a22" /></g>}
      {front ? <>{/* фары и решётка */}
        <rect x={-W + 8} y={-86} width={44} height={20} rx={8} fill={on ? '#fff6dc' : '#3a3f4a'} /><rect x={W - 52} y={-86} width={44} height={20} rx={8} fill={on ? '#fff6dc' : '#3a3f4a'} />
        <rect x={-30} y={-80} width={60} height={22} rx={4} fill="#0a0d14" /><rect x={-26} y={-52} width={52} height={14} rx={2} fill="#d8dce4" opacity={.8} /></>
        : <><rect x={-W + 6} y={-90} width={40} height={18} rx={5} fill={on ? (brake ? '#ff2a2a' : '#c81e28') : '#3a1414'} /><rect x={W - 46} y={-90} width={40} height={18} rx={5} fill={on ? (brake ? '#ff2a2a' : '#c81e28') : '#3a1414'} />
          <rect x={-26} y={-60} width={52} height={14} rx={2} fill="#d8dce4" opacity={.8} /></>}
      {police && <g transform={`translate(0,${-H - 2})`}>{/* полиция: синяя полоса по борту + мигалка (своё питание — как фары) */}
        <rect x={-50} y={-16} width={100} height={16} rx={4} fill="#1a1c22" /><rect x={-48} y={-15} width={46} height={13} rx={3} fill={Math.sin(t * 18) > 0 ? '#ff2a2a' : '#5a1010'} /><rect x={2} y={-15} width={46} height={13} rx={3} fill={Math.sin(t * 18) > 0 ? '#2a3a6a' : '#3a7aff'} /></g>}
      {police && <rect x={-W * .95} y={-62} width={W * 1.9} height={12} fill="#2a5ad8" opacity={.9} />}
      {taxi && <g transform={`translate(0,${-H - 2})`}><rect x={-34} y={-22} width={68} height={22} rx={4} fill="#f2c23d" />{[-24, -8, 8, 24].map((x, i) => <rect key={x} x={x - 6} y={-18 + (i % 2) * 8} width={10} height={7} fill="#111" />)}</g>}
    </g>
    {front && on > 0 && <g style={{ mixBlendMode: 'screen' } as any}>{[-1, 1].map(sx => { const [hx, hy] = p(X + sx * (W - 30), Y - 76, zf);
      return <circle key={sx} cx={hx} cy={hy} r={Math.max(6, 70 * s)} fill={`url(#${id}hl)`} opacity={on} />; })}</g>}
    {!front && on > 0 && <g style={{ mixBlendMode: 'screen' } as any}>{[-1, 1].map(sx => { const [hx, hy] = p(X + sx * (W - 26), Y - 81, zb);
      return <circle key={sx} cx={hx} cy={hy} r={Math.max(4, (brake ? 60 : 36) * kb)} fill={`url(#${id}tl)`} opacity={on} />; })}</g>}
  </g>); };
export const CarDefs: React.FC<{ id: string }> = ({ id }) => <defs>
  <radialGradient id={id + 'hl'}><stop offset="0" stopColor="#ffffff" stopOpacity="1" /><stop offset=".25" stopColor="#fff4d0" stopOpacity=".7" /><stop offset="1" stopColor="#fff4d0" stopOpacity="0" /></radialGradient>
  <radialGradient id={id + 'tl'}><stop offset="0" stopColor="#ff5050" stopOpacity=".9" /><stop offset="1" stopColor="#ff2020" stopOpacity="0" /></radialGradient>
  <radialGradient id={id + 'ph'}><stop offset="0" stopColor="#ffffff" stopOpacity=".95" /><stop offset=".3" stopColor="#e8f2ff" stopOpacity=".45" /><stop offset="1" stopColor="#e8f2ff" stopOpacity="0" /></radialGradient>
  <linearGradient id={id + 'beam'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff8e0" stopOpacity=".55" /><stop offset="1" stopColor="#fff8e0" stopOpacity="0" /></linearGradient>
</defs>;
// световой конус фар по дороге (вперёд, к камере): от фары до точки на дороге
export const HeadBeam: React.FC<{ c: Cam; X: number; Z: number; len?: number; id: string; o?: number; Y?: number }> = ({ c, X, Z, len = 1400, id, o = 1, Y = 0 }) => {
  const p = P(c); const z2 = Math.max(c.z + 30, Z - len); const a = p(X - 70, Y - 76, Z), b = p(X + 70, Y - 76, Z), cc = p(X + 260, Y, z2), d = p(X - 260, Y, z2);
  return <path d={poly([a, b, cc, d])} fill="#fff4d0" opacity={.13 * o} style={{ filter: 'blur(14px)', mixBlendMode: 'screen' } as any} />; };

// ── прохожий (v2, 2026-12-06: «люди-стикмены» → фигура с объёмом): пальто/куртка/пуховик со светом луны слева и контуром,
// ноги с коленом и обувь, руки качаются, голова с волосами/шапкой, лицо в свете телефона. Высота в локальных единицах ≈ 300 = 175 см.
const WK = { coat: ['#2a3350', '#4a2a30', '#2a4038', '#5a4630', '#3a3a44', '#6a3a28', '#2c2c34', '#4a4a58'], pants: ['#1a1d26', '#22252e', '#2a2620', '#1c2230'],
  skin: ['#d8a882', '#c08a68', '#e8c4a0', '#a87458'], hair: ['#141010', '#2a1a12', '#3a2a1a', '#0e0e10'], hat: ['#2a2e3a', '#6a2a2a', '#3a4a3a', '#1a1a20'] };
export const Walker: React.FC<{ c: Cam; X: number; Z: number; t: number; seed: number; dir?: number; phone?: boolean; run?: number; back?: boolean }> = ({ c, X, Z, t, seed, dir = 0, phone = true, run = 0, back }) => {
  const p = P(c); const [x, y, k] = p(X, 0, Z); if (k <= 0 || Z - c.z < 30) return null; const s = k * 175 / 300; if (s * 300 < 4) return null;
  const r = (n: number) => hash(seed * 13 + n); const sp = run ? 3.4 : 1.7; const ph = t * sp * Math.PI + r(1) * 9;
  const coat = WK.coat[Math.floor(r(2) * 8)], pants = WK.pants[Math.floor(r(3) * 4)], skin = WK.skin[Math.floor(r(4) * 4)], hair = WK.hair[Math.floor(r(5) * 4)];
  const hat = r(6) < .35 ? WK.hat[Math.floor(r(7) * 4)] : null, long = r(8) < .4, puff = !long && r(9) < .45, bag = r(10) < .3, fem = r(11) < .45;
  const h = .94 + r(12) * .12, bw = (fem ? .86 : 1) * (puff ? 1.12 : 1); const amp = run ? 1.5 : 1; const isBack = back ?? r(13) < .5;
  // 2026-12-11 (отзыв: «у фигур на заднем плане неестественно двигаются руки»): в анфас/со спины руки и ноги ходят вперёд-назад —
  // на экране это вверх-вниз и чуть внутрь, а не размах вбок; вбок качаются только у тех, кого видно сбоку (dir ≠ 0). Локоть согнут, есть кисть.
  const side = dir !== 0; const ws = side ? 1 : .18;
  const leg = (sg: number) => { const a = Math.sin(ph + (sg > 0 ? 0 : Math.PI)) * 22 * amp * ws, kn = Math.max(0, -Math.cos(ph + (sg > 0 ? 0 : Math.PI))) * 14 * amp;
    const hx = sg * 10, hy = -150, kx = hx + a * .55 + (side ? kn * .3 : 0), ky = -78 - (side ? 0 : kn * .5), fx = hx + a, fy = -4 - kn * (side ? .4 : .9); return { d: `M${hx},${hy} L${kx},${ky} L${fx},${fy}`, fx, fy }; };
  const L1 = leg(1), L2 = leg(-1);
  const armP = (sg: number) => { const sw = Math.sin(ph + (sg > 0 ? Math.PI : 0)) * amp; const a = sw * (side ? 20 : 3), up = side ? 0 : Math.max(0, sw) * 14, bend = 6 + Math.max(0, sw) * (side ? 10 : 6);
    const sx = sg * 30 * bw, ex = sg * (36 * bw) + a * .35, ey = -192 - up * .3, hx2 = sg * (31 * bw - bend * .4) + a, hy2 = -152 - up; return { d: `M${sx},-232 L${ex},${ey} L${hx2},${hy2}`, hx: hx2, hy: hy2 }; };
  const arm = (sg: number) => armP(sg).d;
  const lit = '#9fb4e0'; const ink = mix(coat, '#000000', .45);
  return (<g transform={`translate(${x},${y}) scale(${s * (dir < 0 ? -1 : 1)},${s})`}>
    {/* v5: тёплое пятно фонарика телефона на асфальте (у 40% прохожих) — блэкауту нужен живой свет */}{r(15) < .4 && <ellipse cx={isBack ? 30 : -10} cy={isBack ? -14 : 26} rx={150} ry={30} fill="#ffd49a" opacity={.3 + .05 * Math.sin(t * 9 + seed)} style={{ mixBlendMode: 'screen', filter: 'blur(10px)' } as any} />}
    <ellipse cx={0} cy={0} rx={46} ry={7} fill="#000000" opacity={.45} />
    {[L2, L1].map((L, i) => <g key={i}><path d={L.d} stroke={i ? pants : mix(pants, '#000000', .3)} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx={L.fx + 6} cy={L.fy} rx={15} ry={7} fill="#0c0c10" /></g>)}
    {!phone || isBack ? <><path d={arm(-1)} stroke={ink} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={armP(-1).hx} cy={armP(-1).hy + 4} r={8} fill={mix(skin, '#000000', .3)} /></> : null}
    {/* корпус: трапеция с талией, длинное пальто ниже бёдер */}
    <g transform={`scale(1,${h})`} style={{ transformOrigin: '0px -150px' } as any}>
      <path d={`M${-30 * bw},-250 Q${-40 * bw},-200 ${-34 * bw},${long ? -96 : -146} L${34 * bw},${long ? -96 : -146} Q${40 * bw},-200 ${30 * bw},-250 Q0,-262 ${-30 * bw},-250Z`} fill={coat} />
      <path d={`M${-30 * bw},-250 Q${-40 * bw},-200 ${-34 * bw},${long ? -96 : -146} L${-18 * bw},${long ? -96 : -146} Q${-24 * bw},-200 ${-14 * bw},-254Z`} fill={lit} opacity={.16} />
      <path d={`M${18 * bw},-252 Q${30 * bw},-200 ${26 * bw},${long ? -96 : -146} L${34 * bw},${long ? -96 : -146} Q${40 * bw},-200 ${30 * bw},-250Z`} fill="#000000" opacity={.3} />
      {puff && [-215, -185, -160].map(yy => <path key={yy} d={`M${-34 * bw},${yy} Q0,${yy + 6} ${34 * bw},${yy}`} stroke="#000000" strokeOpacity={.25} strokeWidth={3} fill="none" />)}
      {!isBack && <path d={`M0,-250 L0,${long ? -100 : -150}`} stroke={ink} strokeWidth={3} />}
      {bag && <><path d={`M${-24 * bw},-246 L${30 * bw},-170`} stroke="#1a1410" strokeWidth={5} /><rect x={22 * bw} y={-178} width={26} height={30} rx={4} fill="#2a2018" /></>}
    </g>
    <path d={arm(1)} stroke={coat} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" /><circle cx={armP(1).hx} cy={armP(1).hy + 4} r={8} fill={skin} />
    {phone && !isBack && <path d={`M${-30 * bw},-232 Q${-36 * bw},-205 -14,-205`} stroke={coat} strokeWidth={18} strokeLinecap="round" fill="none" />}
    {/* голова: шея, лицо/затылок, волосы или шапка */}
    <rect x={-7} y={-268 * h} width={14} height={16} fill={mix(skin, '#000000', .3)} />
    <ellipse cx={0} cy={-286 * h} rx={17} ry={20} fill={isBack ? hair : skin} />
    {!isBack && <><path d={`M-17,${-290 * h} Q-16,${-312 * h} 0,${-308 * h} Q16,${-312 * h} 17,${-290 * h} Q12,${-302 * h} 0,${-300 * h} Q-12,${-302 * h} -17,${-290 * h}Z`} fill={hair} />
      <ellipse cx={-6} cy={-284 * h} rx={2.2} ry={1.6} fill="#1a1010" /><ellipse cx={6} cy={-284 * h} rx={2.2} ry={1.6} fill="#1a1010" /></>}
    {fem && !hat && <path d={`M-18,${-292 * h} Q-24,${-262 * h} -16,${-246 * h} M18,${-292 * h} Q24,${-262 * h} 16,${-246 * h}`} stroke={hair} strokeWidth={9} fill="none" />}
    {hat && <path d={`M-19,${-290 * h} Q-20,${-318 * h} 0,${-320 * h} Q20,${-318 * h} 19,${-290 * h}Z`} fill={hat} />}
    <path d={`M${-30 * bw},-250 Q${-40 * bw},-200 ${-34 * bw},-150`} stroke={lit} strokeOpacity={.35} strokeWidth={2.5} fill="none" />
    {phone && !isBack && <><rect x={-20} y={-214} width={12} height={18} rx={2} fill="#0a0c12" /><rect x={-19} y={-213} width={10} height={14} rx={1.5} fill="#bcd4ff" opacity={.8} />
      <ellipse cx={0} cy={-280 * h} rx={22} ry={24} fill="#a8c8ff" opacity={.22 + .06 * Math.sin(t * 7 + seed)} style={{ mixBlendMode: 'screen' } as any} /></>}
    {phone && isBack && r(14) < .5 && <circle cx={34 * bw} cy={-200} r={5} fill="#ffffff" />}
  </g>); };

// ── луч фонарика телефона: конус из точки (x,y) в направлении ang (рад), длина len
export const Torch: React.FC<{ x: number; y: number; ang: number; len?: number; w?: number; o?: number; id: string }> = ({ x, y, ang, len = 900, w = .32, o = 1, id }) => {
  const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len; const nx = -Math.sin(ang), ny = Math.cos(ang); const R = len * Math.tan(w);
  return <g style={{ mixBlendMode: 'screen' } as any}><path d={`M${x},${y} L${ex + nx * R},${ey + ny * R} L${ex - nx * R},${ey - ny * R}Z`} fill={`url(#${id}tb)`} opacity={.5 * o} style={{ filter: 'blur(16px)' }} />
    <defs><radialGradient id={id + 'tb'} cx={0} cy={.5} r={1} gradientTransform={`rotate(${ang * 180 / Math.PI} 0 .5)`} gradientUnits="objectBoundingBox"><stop offset="0" stopColor="#fff2dc" stopOpacity=".9" /><stop offset="1" stopColor="#ffe8c8" stopOpacity="0" /></radialGradient></defs>
    <circle cx={x} cy={y} r={14} fill="#fff" opacity={o} /></g>; };

// зерно и виньетка (как в с.1) + холодная «плёнка» для воспоминаний
export const Grain: React.FC<{ t: number; id: string; o?: number }> = ({ t, id, o = .06 }) => (<g style={{ mixBlendMode: 'overlay' } as any}>
  <filter id={id + 'gr'}><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves={2} seed={Math.floor(t * 24) % 50} /><feColorMatrix type="saturate" values="0" /></filter>
  <rect width={1080} height={1920} filter={`url(#${id}gr)`} opacity={o * 4} /></g>);
export const Vignette: React.FC<{ id: string; o?: number }> = ({ id, o = .45 }) => (<g><defs><radialGradient id={id + 'vg'} cx=".5" cy=".5" r=".75"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity={o} /></radialGradient></defs>
  <rect width={1080} height={1920} fill={`url(#${id}vg)`} /></g>);
export const shake = (t: number, t0: number, dur = .6, amp = 10): [number, number] => { const k = t > t0 && t < t0 + dur ? 1 - (t - t0) / dur : 0;
  return [Math.sin(t * 83) * amp * k, Math.cos(t * 71) * amp * .8 * k]; };
export const handheld = (t: number, a = 4, key = 'hh'): [number, number, number] => [noise(key + 'x', t, .6) * a * 2, noise(key + 'y', t, .5) * a * 1.6, noise(key + 'r', t, .4) * a * .1];
export { clamp, lerp, mix, noise };
