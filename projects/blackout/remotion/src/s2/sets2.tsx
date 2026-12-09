// «Блэкаут» с.2 — места серии: улица Байтурсынова (в гору к горам), проспект Абая, двор, лестница, метро, тоннель, кабина самосвала.
// Каждое место — одна сцена в мире (см): общий, средний и крупный план — та же сцена с другой камерой.
import React, { useMemo } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { PLATES, MODE, LAYER_IDS, LAYER_KINDS, O25 } from './plates';
import { Facade3, Road3, Haze, fog, BType } from './city3';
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
export type StreetP = { c: Cam; t: number; id: string; zx?: number; abay?: boolean; children?: React.ReactNode; wind?: number; lights?: { X: number; Z: number; r?: number }[]; fg?: boolean };
const BLD: [number, number, number, BType, number, string?][] = [ // [сторона, z0, z1, тип, высота, цвет]
  [-1, 200, 1900, 'stal', 1700], [-1, 2100, 3600, 'stal', 1600, '#b89a78'], [-1, 3800, 6200, 'panel', 2900], [-1, 6400, 8800, 'stal', 1700], [-1, 9000, 13000, 'mod', 3400],
  [1, 200, 2000, 'stal', 1650, '#c4a684'], [1, 2200, 4200, 'panel', 3100], [1, 4400, 6000, 'stal', 1600], [1, 6200, 9400, 'mod', 3200], [1, 9600, 13000, 'panel', 2000]];
export const StreetSet: React.FC<StreetP> = ({ c, t, id, zx, abay, children, wind = 0, lights = [], fg = true }) => {
  const W = 700, SW = 450, BX = W + SW; const p = P(c);
  const [hzx, hzy] = p(0, 0, 60000);
  const blds = BLD.filter(([, z0, z1]) => !(zx && z0 < zx + 900 && z1 > zx - 300) || !abay);
  // дальние сначала; деревья/столбы — между домами и дорогой по глубине
  const props = Array.from({ length: 14 }, (_, i) => 13 - i).flatMap(i => { const z = 300 + i * 900; return [
      <Tree key={'tl' + i} c={c} X={-W - 120} Z={z + 200} t={t} seed={i} wind={wind} />, <Tree key={'tr' + i} c={c} X={W + 120} Z={z + 600} t={t} seed={i + 40} wind={wind} />,
      i % 2 ? <Lamp key={'ll' + i} c={c} X={-W - 40} Z={z} side={-1} /> : <Lamp key={'lr' + i} c={c} X={W + 40} Z={z + 300} side={1} />]; });
  return (<g>
    <Sky h={hzy + 200} t={t} id={id} moon={[hzx + 300, hzy - 620]} />
    <Mountains y={hzy - 120} s={1.25} x={hzx - 560} />
    <Haze y={hzy - 40} h={520} o={.6} />
    {/* дальний конец улицы — силуэты кварталов в тумане */}
    {[-2600, -1300, 1300, 2600].map((x, i) => { const a = p(x - 600, 0, 22000), b = p(x + 600, -1800 - (i % 2) * 900, 22000); return <rect key={'far' + i} x={a[0]} y={b[1]} width={b[0] - a[0]} height={a[1] - b[1]} fill={fog(c, '#2a3048', 22000)} />; })}
    {[...blds].sort((a, b) => b[1] - a[1]).map(([sd, z0, z1, ty, h, col], i) => <Facade3 key={i} c={c} X={sd * BX} z0={z0} z1={z1} h={h} type={ty} seed={i + 3} t={t} col={col} />)}
    {abay && zx && <path d={poly([p(-3000, 0, zx - 300), p(3000, 0, zx - 300), p(3000, 0, zx + 900), p(-3000, 0, zx + 900)])} fill={fog(c, '#141927', zx)} />}
    <Road3 c={c} w={W} walk={SW} z0={c.z + 25} z1={30000} zebraZ={zx ? zx - 520 : undefined} lights={lights} t={t} />
    <Haze y={hzy + 60} h={240} o={.35} />
    {props}
    {zx && <><TrafficLight c={c} X={-W - 60} Z={zx - 600} arm={420} t={t} /><TrafficLight c={c} X={W + 60} Z={zx + 800} arm={-420} t={t} /></>}
    {children}
    {fg && <FgLeaves t={t} seed={id.length} wind={wind} />}
  </g>); };
// передний план: падающие листья (размытые, крупные — у самой камеры) — отделяют зрителя от сцены
export const FgLeaves: React.FC<{ t: number; seed: number; wind?: number; n?: number }> = ({ t, seed, wind = 0, n = 7 }) => <g>
  {Array.from({ length: n }, (_, i) => { const h = hash(seed * 31 + i), sp = 90 + h * 120; const y = ((t * sp + h * 2400) % 2400) - 240; const x = (hash(i * 7 + seed) * 1300 - 110 + Math.sin(t * 1.7 + i) * 60 + wind * t * 140) % 1300;
    const r = 10 + hash(i + 3) * 26, near = r > 26; return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * .45} transform={`rotate(${t * 140 * (h - .5) + i * 40} ${x} ${y})`}
      fill={['#7a5a22', '#5a4018', '#8a6a2a'][i % 3]} opacity={near ? .55 : .75} style={near ? { filter: 'blur(5px)' } : undefined} />; })}</g>;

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

// ── 3D-подложка вместо нарисованной улицы: кадр 3D-рендера (public/s3d/plates/<id>/<кадр>.jpeg) + герои и машины 2D поверх
// Камеру плана брать из PLATES[id].cam — тогда ноги героев стоят на 3D-асфальте.
const plateSrc = (id: string, t: number) => { const n = Math.max(0, Math.min(Math.round(PLATES[id].need * 30), Math.round(t * 30))); const last = Math.round(PLATES[id].need * 30); return staticFile(`s3d/plates/${id}/${String(n).padStart(String(last).length, '0')}.jpeg`); }; // Remotion дополняет номер кадра нулями до длины последнего
const SEEN = new Set<string>();
const usePlate = (src: string) => { useMemo(() => { if (SEEN.has(src)) return; const h = delayRender('plate ' + src); const im = new Image();
  im.onload = () => { SEEN.add(src); im.decode().finally(() => continueRender(h)); }; im.onerror = () => continueRender(h); im.src = src; }, [src]); };
export const PlateImg: React.FC<{ id: string; t: number; blur?: number; dx?: number }> = ({ id, t, blur = 0, dx = 0 }) => { if (MODE.v === '25') return <g style={blur ? { filter: `blur(${blur}px)` } : undefined}>{[0, 1, 2, 3].map(k => <Layer25 key={k} id={id} k={k} t={PLATES[id].t0} />)}</g>;
  const src = plateSrc(id, t); usePlate(src);
  return <image href={src} x={dx - (blur ? 60 : 0)} y={blur ? -60 : 0} width={1080 + (blur ? 120 : 0)} height={1920 + (blur ? 120 : 0)} preserveAspectRatio="none" style={blur ? { filter: `blur(${blur}px)` } : undefined} />; };
// 2,5Д-слой: картинка кадра S3Layers, сдвиг по параллаксу (смещение камеры / глубина слоя); земля — скос от линии горизонта
const layerSrc = (id: string, k: number) => staticFile(`s3d/layers/${String(LAYER_IDS.indexOf(id) * 4 + k).padStart(2, '0')}.png`);
const Layer25: React.FC<{ id: string; k: number; t: number }> = ({ id, k, t }) => { const P = PLATES[id]; const src = layerSrc(id, k); usePlate(src);
  const c = P.cam25(t), c0 = P.cam25(P.t0); const dx = (c.x - c0.x) / 100, cy = c0.cy ?? 960; const W = 1080 * O25, H = 1920 * O25;
  const img = <image href={src} x={540 - W / 2} y={960 - H / 2} width={W} height={H} preserveAspectRatio="none" />;
  if (LAYER_KINDS[k] === 'ground') return <g transform={`translate(0,${cy}) skewX(${Math.atan(-dx / (-c0.y / 100)) * 180 / Math.PI}) translate(0,${-cy})`}>{img}</g>;
  const r = LAYER_KINDS[k] === 'far' ? 120 : LAYER_KINDS[k] === 'mid' ? Math.sqrt(P.dn * P.dm) : P.dn * .6;
  return <g transform={`translate(${-dx * c0.f / r},0)`}>{img}</g>; };
export const Street3D: React.FC<{ id: string; t: number; children?: React.ReactNode; fg?: boolean; wind?: number; blur?: number; bright?: number }> = ({ id, t, children, fg = true, wind = 0, blur = 0, bright = 1 }) => (<g>
  <g style={bright !== 1 ? { filter: `brightness(${bright})` } : undefined}>{MODE.v === '25' ? <g style={blur ? { filter: `blur(${blur}px)` } : undefined}><Layer25 id={id} k={0} t={t} /><Layer25 id={id} k={1} t={t} /><Layer25 id={id} k={2} t={t} /></g> : <PlateImg id={id} t={t} blur={blur} />}</g>
  {children}
  {MODE.v === '25' && <Layer25 id={id} k={3} t={t} />}
  {fg && <FgLeaves t={t} seed={id.length} wind={wind} />}
</g>);
