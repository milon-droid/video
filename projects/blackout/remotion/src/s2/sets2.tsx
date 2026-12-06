// «Блэкаут» с.2 — места серии: улица Байтурсынова (в гору к горам), проспект Абая, двор, лестница, метро, тоннель, кабина самосвала.
// Каждое место — одна сцена в мире (см): общий, средний и крупный план — та же сцена с другой камерой.
import React from 'react';
import { Cam, P, poly, Sky, Mountains, SideFacade, EndFacade, Road, TrafficLight, hash, mix, clamp, lerp, noise } from './kit';

// дерево-карагач у арыка: ствол + голая крона с редкой жёлтой листвой (поздняя осень)
export const Tree: React.FC<{ c: Cam; X: number; Z: number; t: number; seed: number; wind?: number }> = ({ c, X, Z, t, seed, wind = 0 }) => {
  const p = P(c); const [x, y, k] = p(X, 0, Z); if (k <= 0 || Z - c.z < 40) return null; const s = k; const sw = Math.sin(t * 1.3 + seed) * 4 + wind * Math.sin(t * 9 + seed) * 10;
  const br = (a: number, l: number, d: number, x0: number, y0: number, key: string): React.ReactNode[] => { if (d > 3) return [];
    const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; return [<path key={key} d={`M${x0},${y0} L${x1 + sw * d},${y1}`} stroke="#141018" strokeWidth={Math.max(1, (14 - d * 4))} strokeLinecap="round" />,
      ...br(a - .45 - hash(seed + d) * .2, l * .7, d + 1, x1 + sw * d, y1, key + 'a'), ...br(a + .4 + hash(seed + d + 5) * .2, l * .72, d + 1, x1 + sw * d, y1, key + 'b')]; };
  return (<g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-22,0 L-14,-420 L14,-420 L22,0Z" fill="#17121a" /><path d="M4,0 L8,-420 L14,-420 L22,0Z" fill="#000" opacity={.3} />
    {br(-Math.PI / 2 - .35, 200, 0, 0, -420, 'l')}{br(-Math.PI / 2 + .3, 220, 0, 0, -400, 'r')}
    {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(hash(seed * 7 + i) - .5) * 520 + sw * 2} cy={-560 - hash(seed * 3 + i) * 360} r={14 + hash(i) * 10} fill={['#6a5222', '#4a3a1a', '#7a6430'][i % 3]} opacity={.55} />)}
  </g>); };
// фонарный столб (мёртвый)
export const Lamp: React.FC<{ c: Cam; X: number; Z: number; side: number }> = ({ c, X, Z, side }) => { const p = P(c); const a = p(X, 0, Z), b = p(X, -800, Z), d = p(X - side * 180, -800, Z); const k = a[2];
  if (k <= 0 || Z - c.z < 40) return null;
  return <g><path d={`M${a[0]},${a[1]} L${b[0]},${b[1]} L${d[0]},${d[1]}`} stroke="#22283a" strokeWidth={Math.max(1.5, 12 * k)} fill="none" /><ellipse cx={d[0]} cy={d[1] + 6 * k} rx={34 * k} ry={10 * k} fill="#0e1220" /></g>; };

// ── УЛИЦА: Байтурсынова, смотрим на юг — в гору, в конце улицы горы под луной. Абай — поперёк (перекрёсток на Z = zx).
export type StreetP = { c: Cam; t: number; id: string; zx?: number; abay?: boolean; children?: React.ReactNode; wind?: number };
const BLD: [number, number, number, string, number][] = [ // [сторона, z0, z1, цвет, высота]
  [-1, 200, 1900, '#2a2f44', 1500], [-1, 2100, 3600, '#262b3e', 1350], [-1, 3800, 6200, '#232a40', 2900], [-1, 6400, 8800, '#22283a', 1500], [-1, 9000, 13000, '#20263a', 3000],
  [1, 200, 2000, '#2c2a3e', 1450], [1, 2200, 4200, '#252a3e', 3100], [1, 4400, 6000, '#272c40', 1400], [1, 6200, 9400, '#21283c', 2900], [1, 9600, 13000, '#1f2538', 1600]];
export const StreetSet: React.FC<StreetP> = ({ c, t, id, zx, abay, children, wind = 0 }) => {
  const W = 700, SW = 450, BX = W + SW; const p = P(c);
  const [hzx, hzy] = p(0, 0, 60000);
  const blds = BLD.filter(([, z0, z1]) => !(zx && z0 < zx + 900 && z1 > zx - 300) || !abay).map(b => b);
  return (<g>
    <Sky h={hzy + 200} t={t} id={id} moon={[hzx + 300, hzy - 620]} />
    <Mountains y={hzy - 120} s={1.25} x={hzx - 560} />
    {/* дома: дальние сначала */}
    {[...blds].sort((a, b) => b[1] - a[1]).map(([sd, z0, z1, col, h], i) => <g key={i}>
      <SideFacade c={c} X={sd * BX} z0={z0} z1={z1} h={h} col={col} seed={i + 3} lit={.05} cornice={h < 2000} t={t} />
      <EndFacade c={c} x0={sd < 0 ? -BX - 1400 : BX} x1={sd < 0 ? -BX : BX + 1400} Z={z0} h={h} col={mix(col, '#000', .25)} seed={i + 9} t={t} /></g>)}
    {abay && zx && <>{/* проспект Абая поперёк: просвет между домами, дальние дома за перекрёстком */}
      <path d={poly([p(-3000, 0, zx - 300), p(3000, 0, zx - 300), p(3000, 0, zx + 900), p(-3000, 0, zx + 900)])} fill="#141927" /></>}
    <Road c={c} w={W} z0={c.z + 25} z1={30000} walk={SW} id={id} zebraZ={zx ? zx - 520 : undefined} />
    {/* деревья и столбы вдоль арыков — дальние сначала */}
    {Array.from({ length: 14 }, (_, i) => 13 - i).flatMap(i => { const z = 300 + i * 900; return [
      <Tree key={'tl' + i} c={c} X={-W - 120} Z={z + 200} t={t} seed={i} wind={wind} />, <Tree key={'tr' + i} c={c} X={W + 120} Z={z + 600} t={t} seed={i + 40} wind={wind} />,
      i % 2 ? <Lamp key={'ll' + i} c={c} X={-W - 40} Z={z} side={-1} /> : <Lamp key={'lr' + i} c={c} X={W + 40} Z={z + 300} side={1} />]; })}
    {zx && <><TrafficLight c={c} X={-W - 60} Z={zx - 600} arm={420} t={t} /><TrafficLight c={c} X={W + 60} Z={zx + 800} arm={-420} t={t} /></>}
    {children}
  </g>); };

// ── САМОСВАЛ спереди: кабина, решётка, фары, кузов над кабиной; X — центр, Z — бампер. dash — мигающая приборка видна в лобовом
export const TruckFront: React.FC<{ c: Cam; X: number; Z: number; t: number; id: string; lights?: number; sway?: number; driver?: boolean }> = ({ c, X, Z, t, id, lights = 1, sway = 0, driver = true }) => {
  const p = P(c); const [x, y, k] = p(X, 0, Z); if (Z - c.z < 30) return null; const s = k;
  const W = 125; // полуширина ≈ 2,5 м
  return (<g>
    <ellipse cx={x} cy={y} rx={(W + 50) * s} ry={26 * s} fill="#000" opacity={.6} />
    <g transform={`translate(${x},${y}) scale(${s}) rotate(${sway})`}>
      {/* кузов (виден над кабиной), кабина */}
      <path d={`M${-W - 10},-330 L${-W - 4},-400 L${W + 4},-400 L${W + 10},-330Z`} fill="#6a5a2a" /><path d={`M${-W - 10},-330 L${W + 10},-330 L${W + 10},-318 L${-W - 10},-318Z`} fill="#3a3218" />
      <path d={`M${-W},-40 L${-W},-300 Q${-W},-318 ${-W + 18},-320 L${W - 18},-320 Q${W},-318 ${W},-300 L${W},-40Z`} fill="#a8742a" />
      <path d={`M${-W + 14},-300 L${W - 14},-300 L${W - 22},-200 L${-W + 22},-200Z`} fill="#0b1220" />
      <path d={`M${-W + 30},-292 L${-W + 80},-292 L${-W + 40},-210Z`} fill="#8aa0d0" opacity={.18} />
      {driver && <g>{/* водитель за стеклом: силуэт в кепке, мигающая приборка подсвечивает снизу */}
        <ellipse cx={-50} cy={-246} rx={22} ry={26} fill="#3a2a22" /><path d="M-74,-262 Q-50,-284 -26,-262 L-20,-258 L-80,-258Z" fill="#1e2634" /><path d="M-92,-200 Q-50,-232 -8,-200Z" fill="#26303f" />
        <rect x={-110} y={-212} width={200} height={10} fill={Math.sin(t * 14) > 0 ? '#ff4a3a' : '#f2b33d'} opacity={.5} /></g>}
      {/* решётка, бампер, номер без цифр */}
      <rect x={-W + 20} y={-190} width={2 * W - 40} height={92} rx={6} fill="#1a1a1e" />{Array.from({ length: 7 }, (_, i) => <rect key={i} x={-W + 26} y={-184 + i * 13} width={2 * W - 52} height={6} fill="#2e2e34" />)}
      <rect x={-W - 6} y={-92} width={2 * W + 12} height={46} rx={6} fill="#2a2a30" /><rect x={-30} y={-84} width={60} height={22} fill="#d8dce4" opacity={.7} />
      {[-1, 1].map(sx => <g key={sx}><rect x={sx > 0 ? W - 64 : -W + 8} y={-160} width={56} height={34} rx={8} fill={lights ? '#fff8e0' : '#3a3f4a'} />
        <rect x={sx > 0 ? W - 40 : -W + 8} y={-118} width={30} height={14} rx={4} fill={lights ? '#ffb030' : '#3a3420'} opacity={Math.sin(t * 9) > 0 ? 1 : .4} /></g>)}
      {[-1, 1].map(sx => <rect key={'w' + sx} x={sx * (W + 2) - 22} y={-80} width={44} height={84} rx={10} fill="#07080c" />)}
      {/* зеркала */}{[-1, 1].map(sx => <rect key={'m' + sx} x={sx * (W + 30) - 12} y={-280} width={24} height={60} rx={4} fill="#1a1a20" />)}
    </g>
    {lights > 0 && <g style={{ mixBlendMode: 'screen' } as any}>{[-1, 1].map(sx => { const [hx, hy] = p(X + sx * (W - 36), -143, Z);
      return <circle key={sx} cx={hx} cy={hy} r={Math.max(10, 170 * s)} fill={`url(#${id}hl)`} opacity={lights} />; })}</g>}
  </g>); };
