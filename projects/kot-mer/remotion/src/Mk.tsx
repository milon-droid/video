// Вставка «как в файтинге»: арена, Стаббс стоит, «ты» лежишь. HUD: STUBBS — полная жизнь, YOU — пусто.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, eio, eout, lerp, pop } from './lib';
import { Layer, Stage, Svg } from './Stage';
import { Cat } from './Cat';

const ArenaBack: React.FC<{ t: number }> = ({ t }) => (
  <Svg>
    <defs><linearGradient id="mkW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a4b40" /><stop offset="1" stopColor="#3a2e26" /></linearGradient></defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#mkW)" />
    {Array.from({ length: 12 }, (_, r) => Array.from({ length: 9 }, (_, c) => <rect key={r + '-' + c} x={-300 + c * 200 + (r % 2) * 100} y={-200 + r * 140} width={196} height={136} fill="none" stroke="#2c231d" strokeWidth={5} opacity={.7} />))}
    {/* окно-арка с небом */}
    <g transform="translate(540,620)"><path d="M-220,300 L-220,-80 C-220,-260 220,-260 220,-80 L220,300 Z" fill="#7fb6e0" stroke="#2c231d" strokeWidth={16} />
      <ellipse cx={-60} cy={-60} rx={120} ry={34} fill="#fff" opacity={.8} /><ellipse cx={90} cy={80} rx={90} ry={26} fill="#fff" opacity={.7} />
      <circle cx={0} cy={-150} r={80} fill="none" stroke="#c99a3a" strokeWidth={10} opacity={.8} /></g>
    {/* факелы */}
    {[-1, 1].map((m) => <g key={m} transform={`translate(${540 + m * 380},760)`}><rect x={-14} y={0} width={28} height={110} fill="#2c1a10" />
      <ellipse cx={0} cy={-10 - Math.abs(Math.sin(t * 9 + m)) * 10} rx={30} ry={54 + Math.sin(t * 13 + m) * 8} fill="#ff8a1a" opacity={.9} /><ellipse cx={0} cy={0} rx={16} ry={30} fill="#ffe03a" />
      <circle cx={0} cy={-10} r={160} fill="#ff8a1a" opacity={.12} /></g>)}
  </Svg>
);
const Pillars: React.FC = () => (
  <Svg>{[-1, 1].map((m) => <g key={m} transform={`translate(${540 + m * 560},0)`}><rect x={-90} y={-300} width={180} height={2000} fill="#6e655e" /><rect x={-90} y={-300} width={50} height={2000} fill="#8a8079" />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M-90,${i * 220} C-30,${i * 220 + 60} 30,${i * 220 + 60} 90,${i * 220 + 120}`} stroke="#c99a3a" strokeWidth={18} fill="none" opacity={.75} />)}</g>)}</Svg>
);
const Floor: React.FC = () => (
  <Svg><rect x={-400} y={1380} width={1880} height={900} fill="#4a3f3a" />{Array.from({ length: 9 }, (_, i) => <line key={i} x1={-400 + i * 240} y1={1380} x2={-1200 + i * 440} y2={2300} stroke="#2c231d" strokeWidth={4} />)}
    <rect x={-400} y={1370} width={1880} height={22} fill="#c99a3a" /><rect x={-400} y={1700} width={1880} height={600} fill="#8a1030" /><rect x={-400} y={1700} width={1880} height={14} fill="#c93a5a" /></Svg>
);
// «ты» в нокауте: худи, лицом вниз, телефон выпал
const Loser: React.FC<{ t: number }> = ({ t }) => (
  <Svg><g transform="translate(470,1580) rotate(-2) scale(1.25)">
    <ellipse cx={40} cy={62} rx={400} ry={34} fill="#000" opacity={.45} />
    {/* ноги в джинсах */}
    <path d="M120,-26 C200,-30 330,-14 390,14 L380,52 C300,48 200,44 130,40 Z" fill="#3d6fb8" stroke="#fff" strokeWidth={5} />
    <ellipse cx={392} cy={34} rx={30} ry={22} fill="#f4f4f4" stroke="#222" strokeWidth={4} />
    {/* худи */}
    <path d="M-290,40 C-300,-24 -200,-46 -120,-38 L130,-40 C190,-38 200,0 190,44 Z" fill="#ff4b5c" stroke="#fff" strokeWidth={6} />
    <path d="M-60,-38 L-60,40" stroke="#c93040" strokeWidth={6} />
    {/* голова */}
    <circle cx={-330} cy={6} r={62} fill="#f0b896" stroke="#fff" strokeWidth={6} /><path d="M-392,-4 C-384,-58 -300,-76 -270,-24 C-300,-44 -352,-36 -392,-4 Z" fill="#3a2418" />
    <text x={-360} y={22} fontFamily="Mont" fontWeight={900} fontSize={34} fill="#111">x x</text>
    {[0, 1, 2].map((i) => <circle key={i} cx={-330 + Math.cos(t * 4 + i * 2.1) * 60} cy={-92 + Math.sin(t * 4 + i * 2.1) * 14} r={9} fill="#ffd23f" stroke="#000" strokeWidth={3} />)}
    {/* выпавший телефон */}
    <g transform="translate(-170,66) rotate(18)"><rect x={-40} y={-24} width={80} height={44} rx={8} fill="#111" /><rect x={-34} y={-18} width={68} height={32} rx={5} fill="#5ad" opacity={.6 + .4 * Math.sin(t * 7)} /></g>
    {/* метка YOU */}
    <g transform={`translate(-110,${-150 + Math.sin(t * 5) * 8})`}><rect x={-80} y={-46} width={160} height={66} rx={14} fill="#ff4b5c" stroke="#000" strokeWidth={6} /><text x={0} y={2} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={44} fill="#fff">YOU</text><path d="M-14,20 L14,20 L0,44 Z" fill="#000" /></g>
  </g></Svg>
);

export const MKArena: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const cam = { x: Math.sin(u * .8) * 20, y: -30, z: 60 + u * 70, ry: Math.sin(u * .6) * 2, focus: 0, dof: .008 };
  return (
    <AbsoluteFill>
      <Stage cam={cam} bg="#2a221c">
        <Layer z={-700}><ArenaBack t={t} /></Layer><Layer z={-300}><Pillars /></Layer><Layer z={-100}><Floor /></Layer>
        <Layer z={0} noBlur><svg width={1080} height={1920} style={{ position: 'absolute', overflow: 'visible' }}><g transform="translate(720,1080) scale(1.15)">
          <Cat id="mk" t={t} lid={.5} smirk={1} look={[-.4, .3]} tilt={-6} turn={-.15} />
          {/* скрещённые лапы */}
          <g transform="translate(0,262)">
            <g transform="rotate(14)"><rect x={-170} y={-34} width={330} height={74} rx={37} fill="#d37a2e" stroke="#7a3a10" strokeWidth={5} />{[-90, -40, 10].map((x) => <path key={x} d={`M${x},-30 q10,34 0,66`} stroke="#9c4f18" strokeWidth={8} fill="none" />)}<ellipse cx={150} cy={3} rx={44} ry={36} fill="#fff3e2" stroke="#7a3a10" strokeWidth={4} /></g>
            <g transform="rotate(-14)"><rect x={-160} y={-34} width={330} height={74} rx={37} fill="#f3a24c" stroke="#7a3a10" strokeWidth={5} />{[0, 50, 100].map((x) => <path key={x} d={`M${x},-30 q10,34 0,66`} stroke="#c66a22" strokeWidth={8} fill="none" />)}<ellipse cx={-150} cy={3} rx={44} ry={36} fill="#fff3e2" stroke="#7a3a10" strokeWidth={4} /></g>
          </g>
        </g></svg></Layer>
        <Layer z={20} noBlur><Loser t={t} /></Layer>
      </Stage>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,.6) 100%)' }} />
    </AbsoluteFill>
  );
};

const bar = (x: number, w: number, v: number, name: string, right: boolean, t: number) => (
  <g transform={`translate(${x},150)`}>
    <rect x={-6} y={-6} width={w + 12} height={78} fill="#000" /><rect x={0} y={0} width={w} height={66} fill="#a01010" />
    <rect x={right ? w * (1 - v) : 0} y={0} width={w * v} height={66} fill="#2fb84a" /><rect x={right ? w * (1 - v) : 0} y={0} width={w * v} height={20} fill="#7dff8f" opacity={.6} />
    <text x={right ? w - 14 : 14} y={50} textAnchor={right ? 'end' : 'start'} fontFamily="Mont" fontWeight={900} fontSize={44} fill="#ffd23f" stroke="#000" strokeWidth={8} paintOrder="stroke fill">{name}</text>
    {v === 0 && <text x={right ? 14 : w - 14} y={50} textAnchor={right ? 'start' : 'end'} fontFamily="JBM" fontWeight={800} fontSize={30} fill="#fff" opacity={Math.sin(t * 10) > 0 ? 1 : .3}>0%</text>}
  </g>
);
// HUD поверх арены: жизни, «STUBBS WINS», медальоны-лапы
export const MKHud: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const k = eout(clamp(u / .3)); const you = lerp(.18, 0, eio(clamp((u - .1) / .35)));
  const w = clamp((u - .45) / .2);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <g transform={`translate(0,${(1 - k) * -260})`}>
          <text x={60} y={118} fontFamily="Mont" fontWeight={900} fontSize={40} fill="#ffd23f" stroke="#000" strokeWidth={8} paintOrder="stroke fill">WINS 20</text>
          <text x={540} y={128} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={84} fill="#e8301c" stroke="#000" strokeWidth={10} paintOrder="stroke fill">99</text>
          <text x={1020} y={118} textAnchor="end" fontFamily="Mont" fontWeight={900} fontSize={40} fill="#ffd23f" stroke="#000" strokeWidth={8} paintOrder="stroke fill">WINS 00</text>
          {bar(50, 450, 1, 'STUBBS', false, t)}{bar(580, 450, you, 'YOU', true, t)}
        </g>
        {w > 0 && <g transform={`translate(540,420) scale(${pop(w)})`} opacity={clamp(w * 3)}>
          <text x={0} y={0} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={96} fill="#fff" stroke="#000" strokeWidth={14} paintOrder="stroke fill" letterSpacing={2}>STUBBS WINS</text>
          {[-1, 1].map((m, i) => <g key={i} transform={`translate(${m * 60},80)`}><circle r={44} fill="#c99a3a" stroke="#000" strokeWidth={6} /><circle r={30} fill="#8a1a10" />
            {[[-12, -10], [12, -10], [-20, 6], [20, 6]].map(([x, y], j) => <ellipse key={j} cx={x * .7} cy={y * .7 - 4} rx={5} ry={6} fill="#ffd23f" />)}<ellipse cx={0} cy={10} rx={11} ry={9} fill="#ffd23f" /></g>)}
        </g>}
      </svg>
    </AbsoluteFill>
  );
};
