// 2017: вечер в магазине. Портрет Стаббса с траурной лентой, свечи, цветы, пустое кресло мэра; за окном снег и сияние.
import React from 'react';
import { clamp, eout, rng } from './lib';
import { Layer, Stage, Svg } from './Stage';
import { Cat } from './Cat';
import { Snow } from './Scenes';

const Back: React.FC<{ t: number }> = ({ t }) => (
  <Svg>
    <defs>
      <radialGradient id="m2wall" cx=".5" cy=".55" r=".7"><stop offset="0" stopColor="#6a4430" /><stop offset="1" stopColor="#1e120c" /></radialGradient>
      <linearGradient id="m2sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1430" /><stop offset="1" stopColor="#2c3c70" /></linearGradient>
    </defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#m2wall)" />
    {/* окно */}
    <g transform="translate(540,560)">
      <rect x={-330} y={-300} width={660} height={560} fill="url(#m2sky)" />
      {[0, 1, 2].map((i) => <path key={i} d={`M-330,${-160 + i * 50} C-100,${-260 + i * 60 + Math.sin(t * .7 + i) * 40} 100,${-60 + i * 30} 330,${-200 + i * 50 + Math.cos(t * .6 + i) * 40}`} stroke={['#5fffb0', '#4fd9ff', '#b07aff'][i]} strokeWidth={60 - i * 12} fill="none" opacity={.28} style={{ filter: 'blur(14px)' }} />)}
      {Array.from({ length: 40 }, (_, i) => { const r = rng(i + 11); const x = -320 + r() * 640, y = -290 + ((r() * 560 + t * (40 + r() * 40)) % 540); return <circle key={i} cx={x} cy={y} r={2 + r() * 3} fill="#fff" opacity={.8} />; })}
      <path d="M-330,200 C-200,170 -60,190 60,175 C200,160 280,185 330,170 L330,260 L-330,260 Z" fill="#dfe9f2" />
      <rect x={-340} y={-310} width={680} height={580} fill="none" stroke="#3a2416" strokeWidth={26} />
      <line x1={0} y1={-300} x2={0} y2={260} stroke="#3a2416" strokeWidth={16} /><line x1={-330} y1={-20} x2={330} y2={-20} stroke="#3a2416" strokeWidth={16} />
    </g>
    {/* полка с банками в тени */}
    {[0, 1].map((r) => <rect key={r} x={-300} y={1000 + r * 160} width={1680} height={14} fill="#2a1a10" />)}
  </Svg>
);

const Table: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const fl = (k: number) => 1 + .12 * Math.sin(t * 13 + k * 2) + .06 * Math.sin(t * 29 + k);
  return (
    <Svg>
      <defs>
        <radialGradient id="m2glow" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffcf6a" stopOpacity=".55" /><stop offset="1" stopColor="#ffcf6a" stopOpacity="0" /></radialGradient>
        <linearGradient id="m2frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f3d27a" /><stop offset=".5" stopColor="#a8742a" /><stop offset="1" stopColor="#f0c860" /></linearGradient>
        <clipPath id="m2pc"><rect x={-200} y={-250} width={400} height={500} rx={10} /></clipPath>
      </defs>
      {/* стол */}
      <rect x={-200} y={1380} width={1480} height={700} fill="#4a2c1a" /><rect x={-200} y={1360} width={1480} height={36} fill="#7a4e30" />
      {/* портрет */}
      <g transform={`translate(540,1060) rotate(-2)`}>
        <rect x={-232} y={-282} width={464} height={564} rx={18} fill="url(#m2frame)" stroke="#5a3a10" strokeWidth={6} />
        <rect x={-200} y={-250} width={400} height={500} rx={10} fill="#d9c49a" />
        <g clipPath="url(#m2pc)"><rect x={-200} y={-250} width={400} height={500} fill="#e8d6ae" />
          <g transform="translate(0,20) scale(.62)" style={{ filter: 'sepia(.35)' }}><Cat id="pt" t={1.3} lid={.35} smirk={.5} suit /></g>
          <rect x={-260} y={-250} width={60} height={600} fill="#fff" opacity={.35} transform={`translate(${((u * 260) % 900) - 120},0) rotate(20)`} />
        </g>
        <path d="M150,-282 L232,-282 L232,-200 Z" fill="#111" /><path d="M170,-282 L232,-220" stroke="#333" strokeWidth={10} />
        <g transform="translate(0,310)"><rect x={-190} y={-34} width={380} height={68} rx={8} fill="#2a1a10" stroke="#c9a24a" strokeWidth={4} />
          <text x={0} y={12} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={34} fill="#f3d27a">MAYOR STUBBS</text></g>
      </g>
      {/* свечи */}
      {[[200, 1380, 1.1], [300, 1385, .8], [820, 1380, 1], [900, 1388, .75]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
          <circle cx={0} cy={-200} r={170 * fl(i)} fill="url(#m2glow)" />
          <rect x={-26} y={-160} width={52} height={160} rx={6} fill="#f6efe0" /><rect x={-26} y={-160} width={14} height={160} fill="#fff" opacity={.6} />
          <ellipse cx={0} cy={-196} rx={13 * fl(i)} ry={30 * fl(i)} fill="#ffb02e" /><ellipse cx={0} cy={-188} rx={6} ry={14} fill="#fff6c8" />
        </g>))}
      {/* цветы */}
      {[[400, 1370], [680, 1372]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}>
        {[-40, -10, 25, 50].map((dx, j) => <g key={j}><path d={`M0,0 Q${dx / 2},-60 ${dx},${-120 - j * 10}`} stroke="#3f7a3a" strokeWidth={6} fill="none" />
          <circle cx={dx} cy={-125 - j * 10} r={20} fill={['#f4f1ea', '#ffd23f', '#f4f1ea', '#e85a6a'][j]} /><circle cx={dx} cy={-125 - j * 10} r={7} fill="#c98a2a" /></g>)}
      </g>)}
    </Svg>
  );
};

export const Memorial2: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const cam = { x: Math.sin(u * .5) * 20, y: -40 - u * 12, z: 40 + u * 75, ry: -1.5 + u * .5, focus: 0, dof: .014 };
  const k = eout(clamp(u / .6));
  return (
    <Stage cam={cam} bg="#1e120c">
      <Layer z={-600}><Back t={t} /></Layer>
      <Layer z={0} noBlur><Table t={t} u={u} /></Layer>
      <Layer z={320}><Snow t={t} n={14} seed={7} big={.6} drift={4} /></Layer>
      <Layer z={0} noBlur><Svg><rect x={-400} y={-400} width={1880} height={2720} fill="#000" opacity={.5 * (1 - k)} /></Svg></Layer>
    </Stage>
  );
};
