// Осьминог векторный: мантия, голова с глазами, 8 процедурных рук с присосками, рентген со внутренностями.
// Начало координат — венец рук (низ головы). Позы: float (парит), walk (идёт по дну, groundY), jet (рывок).
import React from 'react';
import { beat, clamp, lerp, rng, smooth } from './lib';

type P = {
  id: string; t: number;
  walk?: number; jet?: number; squeeze?: number;
  xray?: number;          // 0..1 прозрачность рентгена
  xrayY?: number;         // рентген виден выше этой линии (лок. координаты); undefined = везде
  scanLine?: boolean;
  mainHeart?: number;     // 0 = главное сердце стоит, 1 = бьётся
  blood?: number;         // 0..1 — голубая кровь по сосудам
  groundY?: number;       // уровень дна (лок.)
  tired?: number; look?: [number, number];
  hlHearts?: number;      // 0..1 подсветка: 1 = маленькие, 2 = главное (для выносок)
};

const ARMS = [
  // back (сзади, темнее)
  { bx: -95, by: 0, a: 150, len: 440, w: 36, back: 1, ph: 0.3 },
  { bx: -50, by: 5, a: 124, len: 490, w: 38, back: 1, ph: 2.1 },
  { bx: 50, by: 5, a: 56, len: 490, w: 38, back: 1, ph: 4.0 },
  { bx: 95, by: 0, a: 30, len: 440, w: 36, back: 1, ph: 1.2 },
  // front
  { bx: -75, by: 25, a: 116, len: 580, w: 48, back: 0, ph: 5.1 },
  { bx: -26, by: 32, a: 99, len: 620, w: 50, back: 0, ph: 0.9 },
  { bx: 26, by: 32, a: 81, len: 620, w: 50, back: 0, ph: 3.3 },
  { bx: 75, by: 25, a: 64, len: 580, w: 48, back: 0, ph: 2.6 },
];
const N = 44;

type Arm = { L: [number, number][]; R: [number, number][]; C: [number, number][]; Wd: number[]; side: number; back: number };

function arm(def: typeof ARMS[number], t: number, walk: number, jet: number, ground?: number): Arm {
  const cs = def.a > 90 ? 1 : -1;
  const spread = lerp(1, 0.12, jet);
  const a0 = (90 + (def.a - 90) * lerp(1, 1.25, walk) * spread) * Math.PI / 180;
  const bend = lerp(lerp(0.8, 1.6, walk), 0.08, jet) * cs;
  const tip = lerp(2.2, 0.4, jet) * cs * lerp(1, 0.6, walk);
  const amp = lerp(lerp(0.75, 0.5, walk), 0.25, jet);
  const spd = lerp(lerp(1.8, 3.2, walk), 7, jet);
  const len = def.len * lerp(1, 1.12, jet);
  let th = a0, x = def.bx, y = def.by;
  const C: [number, number][] = [], L: [number, number][] = [], R: [number, number][] = [], Wd: number[] = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const w = def.w * Math.pow(1 - s, 0.85) + 2.5;
    const nx = -Math.sin(th), ny = Math.cos(th);
    C.push([x, y]); Wd.push(w);
    L.push([x + nx * w / 2, y + ny * w / 2]); R.push([x - nx * w / 2, y - ny * w / 2]);
    const k = bend * (0.4 + s) + tip * Math.pow(clamp((s - 0.62) / 0.38), 2) * 2.4
      + amp * Math.sin(Math.PI * 2 * 1.1 * s - spd * t + def.ph) * (0.3 + s) * 2.2
      + walk * 0.9 * Math.sin(spd * t * 0.5 + def.ph * 2) * (1 - s);
    th += k / N; const ds = len / N;
    x += Math.cos(th) * ds; y += Math.sin(th) * ds;
    if (ground !== undefined && y > ground) { y = ground; th = th > Math.PI / 2 ? Math.PI : 0; }
  }
  return { L, R, C, Wd, side: cs, back: def.back };
}
const armOutline = (a: Arm) => smooth([...a.L, ...a.R.slice().reverse()], true);

const MANTLE = 'M -128,-96 C -205,-170 -238,-355 -145,-448 C -52,-528 124,-516 190,-420 C 250,-328 220,-182 132,-96 Z';
const HEAD = 'M -96,46 C -146,30 -166,-18 -150,-76 C -140,-118 -112,-140 -74,-130 C -32,-120 32,-120 74,-130 C 112,-140 140,-118 150,-76 C 166,-18 146,30 96,46 Q 0,68 -96,46 Z';
// точка внутри мантии → координаты осьминога (для выносок)
export const mantleXY = (x: number, y: number, t: number, sq = 0): [number, number] => {
  const breath = 1 + 0.035 * Math.sin(t * 2.1); const sx = (1 - 0.22 * sq) * breath, sy = (1 + 0.08 * sq) / Math.sqrt(breath);
  const r = (-6 + 3 * Math.sin(t * 0.9)) * Math.PI / 180; const dx = x, dy = y + 110;
  const rx = dx * Math.cos(r) - dy * Math.sin(r), ry = dx * Math.sin(r) + dy * Math.cos(r);
  return [rx * sx, ry * sy - 110];
};

const spots = (() => { const r = rng(77); const out: { x: number; y: number; r: number; l: number }[] = [];
  while (out.length < 70) { const x = (r() * 2 - 1) * 200, y = -470 + r() * 360;
    if ((x / 175) ** 2 + ((y + 285) / 190) ** 2 < 0.92) out.push({ x, y, r: 3 + r() * 11, l: r() < .3 ? 1 : 0 }); }
  return out; })();

const HeartShape: React.FC<{ x: number; y: number; s: number; fill: string; glow: string }> = ({ x, y, s, fill, glow }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M0,14 C-22,0 -26,-16 -14,-24 C-6,-29 0,-24 0,-18 C0,-24 6,-29 14,-24 C26,-16 22,0 0,14 Z" fill={fill} style={{ filter: `drop-shadow(0 0 6px ${glow}) drop-shadow(0 0 16px ${glow})` }} />
    <ellipse cx={-8} cy={-18} rx={5} ry={3} fill="#fff" opacity={.55} />
  </g>
);

export const Octopus: React.FC<P> = (p) => {
  const { id, t } = p; const walk = p.walk ?? 0, jet = p.jet ?? 0, sq = clamp((p.squeeze ?? 0) + jet * .6);
  const ground = p.groundY;
  const arms = ARMS.map((d) => arm(d, t, walk, jet, ground));
  const breath = 1 + 0.035 * Math.sin(t * 2.1);
  const mantleT = `translate(0,-110) scale(${(1 - 0.22 * sq) * breath},${(1 + 0.08 * sq) / Math.sqrt(breath)}) translate(0,110) rotate(${-6 + 3 * Math.sin(t * 0.9)} 0 -110)`;
  // моргание: каждые ~3.7 с
  const bt = (t + 0.7) % 3.7; const blink = bt < 0.16 ? Math.sin(bt / 0.16 * Math.PI) : 0;
  const lid = clamp(Math.max(blink, (p.tired ?? 0) * 0.55 + jet * 0.25));
  const lk = p.look ?? [0, 0];
  const xr = p.xray ?? 0; const xY = p.xrayY;
  const bph = beat(t, 0.72, 0), mph = beat(t, 0.72, 0.16) * (p.mainHeart ?? 1);
  const blood = p.blood ?? 0; const hl = p.hlHearts ?? 0;
  const g = (n: string) => `${id}-${n}`;

  const armLayer = (a: Arm, i: number) => {
    const o = armOutline(a);
    const under: [number, number][] = [];
    for (let k = 0; k < a.C.length; k++) { const [cx, cy] = a.C[k]; const [lx, ly] = a.side > 0 ? a.L[k] : a.R[k]; under.push([lerp(cx, lx, .25), lerp(cy, ly, .25)]); }
    const edge = a.side > 0 ? a.L : a.R;
    const strip = smooth([...under, ...edge.slice().reverse()], true);
    const suck: React.ReactNode[] = [];
    for (let k = 5; k < a.C.length - 2; k += 2) {
      const [cx, cy] = a.C[k], [ex, ey] = edge[k], r = a.Wd[k] * 0.2;
      const sx = lerp(cx, ex, .62), sy = lerp(cy, ey, .62);
      suck.push(<g key={k}><circle cx={sx} cy={sy} r={r} fill="#ffe3d3" /><circle cx={sx} cy={sy + r * .12} r={r * .55} fill="#d9837a" /></g>);
    }
    return (
      <g key={i} opacity={1}>
        <path d={o} fill={`url(#${g('skin')})`} />
        <path d={strip} fill="#ffc4ab" opacity={.85} />
        {suck}
        <path d={smooth(a.side > 0 ? a.R : a.L)} fill="none" stroke="#ffb59a" strokeWidth={3} opacity={.35} />
        {a.back ? <path d={o} fill="#2a0a2a" opacity={.38} /> : null}
      </g>
    );
  };

  const Eye: React.FC<{ x: number; m: number }> = ({ x, m }) => (
    <g transform={`translate(${x},-84) scale(.86)`}>
      <ellipse cx={0} cy={-4} rx={50} ry={44} fill={`url(#${g('skin')})`} />
      <ellipse cx={-6 * m} cy={-22} rx={30} ry={14} fill="#ffb898" opacity={.45} />
      <ellipse cx={0} cy={2} rx={31} ry={28} fill={`url(#${g('eye')})`} />
      <rect x={-17 + lk[0] * 8} y={-5 + lk[1] * 6} width={34} height={11} rx={5.5} fill="#160a12" />
      <ellipse cx={-10} cy={-9} rx={7} ry={4.5} fill="#fff" opacity={.85} />
      {/* веко */}
      <clipPath id={g('ec' + m)}><ellipse cx={0} cy={2} rx={33} ry={30} /></clipPath>
      <g clipPath={`url(#${g('ec' + m)})`}>
        <rect x={-40} y={-30} width={80} height={6 + 64 * lid} fill={`url(#${g('skin')})`} />
        <path d={`M-36,${-24 + 64 * lid} Q0,${-14 + 64 * lid} 36,${-24 + 64 * lid}`} stroke="#6a1630" strokeWidth={4} fill="none" opacity={.6} />
      </g>
    </g>
  );

  // сосуды (лок.)
  const vessels = [
    'M0,-215 C 0,-120 0,-40 0,10', 'M0,10 C -30,20 -60,20 -75,25', 'M0,10 C 30,20 60,20 75,25', 'M0,10 C -15,25 -22,28 -26,32', 'M0,10 C 15,25 22,28 26,32',
    'M-80,-150 C -95,-180 -98,-200 -95,-230', 'M80,-150 C 95,-180 98,-200 95,-230',
    'M-95,-290 C -70,-300 -30,-260 -8,-228', 'M95,-290 C 70,-300 30,-260 8,-228',
    'M-75,25 C -100,-30 -95,-100 -80,-150', 'M75,25 C 100,-30 95,-100 80,-150',
  ];

  const webD = smooth([[-100, 20], ...arms.filter((a) => !a.back).map((a) => a.C[9]), [100, 20], [0, -20]] as [number, number][], true);
  const xrayG = (
    <g>
      <path d={webD} fill="#06213d" stroke="#5fd9ff" strokeWidth={1.5} />
      <g transform="translate(150,0) rotate(28)"><ellipse cx={0} cy={0} rx={36} ry={19} fill="#06213d" stroke="#5fd9ff" strokeWidth={2} /></g>
      {arms.map((a, i) => <path key={i} d={armOutline(a)} fill={a.back ? "#041a31" : "#06213d"} stroke="#5fd9ff" strokeWidth={2.2} strokeOpacity={a.back ? .5 : 1} />)}
      <g transform={mantleT}><path d={MANTLE} fill="#072a4b" stroke="#6fe3ff" strokeWidth={3} /></g>
      <path d={HEAD} fill="#072a4b" stroke="#6fe3ff" strokeWidth={3} />
      {[-1, 1].map((m) => <g key={m}><ellipse cx={120 * m} cy={-87} rx={45} ry={40} fill="#072a4b" stroke="#6fe3ff" strokeWidth={2.5} /><ellipse cx={120 * m} cy={-84} rx={27} ry={25} fill="none" stroke="#6fe3ff" strokeWidth={2.5} /></g>)}
      {/* мозг-кольцо */}
      <ellipse cx={0} cy={-90} rx={70} ry={26} fill="none" stroke="#9fefff" strokeWidth={2} strokeDasharray="5 6" opacity={.6} />
      <g transform={mantleT}>
        {/* жабры */}
        {[-1, 1].map((m) => (
          <g key={m} transform={`translate(${95 * m},-262) rotate(${-14 * m})`}>
            <ellipse cx={0} cy={0} rx={24} ry={62} fill="#0d4f86" stroke="#59cfff" strokeWidth={2} opacity={.9} />
            {Array.from({ length: 11 }, (_, k) => <line key={k} x1={-20} x2={20} y1={-52 + k * 10.4} y2={-52 + k * 10.4} stroke="#8ee6ff" strokeWidth={1.6} opacity={.7} />)}
          </g>
        ))}
        {/* сосуды + голубая кровь */}
        {vessels.map((d, i) => <path key={i} d={d} fill="none" stroke="#3aa6ff" strokeWidth={5} opacity={.35} />)}
        {blood > 0 && vessels.map((d, i) => <path key={'b' + i} d={d} fill="none" stroke="#2f7dff" strokeWidth={7} strokeLinecap="round" strokeDasharray="10 18" strokeDashoffset={-t * 90 - i * 7} opacity={blood} style={{ filter: 'drop-shadow(0 0 6px #3d8bff)' }} />)}
        {/* сердца */}
        {[-1, 1].map((m) => <HeartShape key={m} x={80 * m} y={-150} s={(0.9 + 0.35 * bph) * (1 + .25 * (hl === 1 ? 1 : 0))} fill="#ff5d8f" glow={hl === 1 ? '#ffd0e0' : '#ff2f6d'} />)}
        <HeartShape x={0} y={-215} s={(1.65 + 0.5 * mph) * (1 + .15 * (hl === 2 ? 1 : 0))} fill={(p.mainHeart ?? 1) < .5 ? '#7a6a80' : '#ff3d6e'} glow={(p.mainHeart ?? 1) < .5 ? '#55506a' : hl === 2 ? '#ffd0e0' : '#ff1f5a'} />
      </g>
    </g>
  );

  return (
    <g>
      <defs>
        <radialGradient id={g('skin')} gradientUnits="userSpaceOnUse" cx={-70} cy={-330} r={760}>
          <stop offset="0" stopColor="#ffa07c" /><stop offset=".3" stopColor="#ec5f4f" /><stop offset=".62" stopColor="#b52f43" /><stop offset="1" stopColor="#4f0f33" />
        </radialGradient>
        <radialGradient id={g('eye')} cx=".4" cy=".35" r=".7"><stop offset="0" stopColor="#fff3c4" /><stop offset=".6" stopColor="#e9c56a" /><stop offset="1" stopColor="#9c6a2c" /></radialGradient>
        <linearGradient id={g('rim')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a6f3ff" /><stop offset=".45" stopColor="#a6f3ff" stopOpacity="0" /><stop offset="1" stopColor="#ff9a7c" stopOpacity=".0" /></linearGradient>
        <clipPath id={g('mc')}><path d={MANTLE} /></clipPath>
        <clipPath id={g('hc')}><path d={HEAD} /></clipPath>
        <clipPath id={g('xc')}><rect x={-2000} y={-3000} width={4000} height={(xY ?? 3000) + 3000} /></clipPath>
      </defs>
      {/* нормальный вид */}
      {arms.filter((a) => a.back).map((a, i) => armLayer(a, i))}
      <g transform={mantleT}>
        <path d={MANTLE} fill={`url(#${g('skin')})`} />
        <g clipPath={`url(#${g('mc')})`}>
          {spots.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.l ? '#ffb99c' : '#8a1d3c'} opacity={s.l ? .35 : .3} />)}
          <path d={MANTLE} fill="none" stroke={`url(#${g('rim')})`} strokeWidth={26} style={{ filter: 'blur(6px)' }} />
          <ellipse cx={-70} cy={-385} rx={55} ry={30} fill="#fff" opacity={.22} style={{ filter: 'blur(8px)' }} transform="rotate(-30 -70 -385)" />
        </g>
      </g>
      <path d={webD} fill={`url(#${g('skin')})`} opacity={.92} />
      {arms.filter((a) => !a.back).map((a, i) => armLayer(a, i + 4))}
      <path d={HEAD} fill={`url(#${g('skin')})`} />
      <g clipPath={`url(#${g('hc')})`}>
        <path d={HEAD} fill="none" stroke={`url(#${g('rim')})`} strokeWidth={20} style={{ filter: 'blur(5px)' }} />
        <ellipse cx={0} cy={40} rx={140} ry={30} fill="#4f0f33" opacity={.35} style={{ filter: 'blur(10px)' }} />
      </g>
      {/* сифон */}
      <g transform="translate(150,0) rotate(28)">
        <ellipse cx={0} cy={0} rx={34} ry={17} fill="#b9374a" /><ellipse cx={26} cy={0} rx={8} ry={12} fill="#4f0f33" />
      </g>
      <Eye x={-120} m={-1} /><Eye x={120} m={1} />
      {/* рентген */}
      {xr > 0 && <g opacity={xr} clipPath={xY !== undefined ? `url(#${g('xc')})` : undefined}>{xrayG}</g>}
      {p.scanLine && xY !== undefined && (
        <g>
          <rect x={-900} y={xY - 50} width={1800} height={50} fill="url(#scanGrad)" opacity={.8} />
          <line x1={-900} x2={900} y1={xY} y2={xY} stroke="#c8f6ff" strokeWidth={5} style={{ filter: 'drop-shadow(0 0 10px #4fdfff) drop-shadow(0 0 30px #4fdfff)' }} />
        </g>
      )}
    </g>
  );
};
