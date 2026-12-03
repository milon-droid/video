// Тропа к развилке v15 (2026-12-01, «идут в другой путь, но постоянно видят пруд»): закатное небо Эльдории, две луны,
// горы с крошечным замком Короля, холмы и луга с параллаксом (go — пройденный путь в px), птицы
import React from 'react';
import { Glow } from './Bg';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const loop = (x: number, w: number) => ((x % w) + w) % w;

export const Trail: React.FC<{ t: number; go: number }> = ({ t, go }) => (<g>
  <defs><linearGradient id="trSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a3aa8" /><stop offset=".45" stopColor="#c87ab8" /><stop offset=".75" stopColor="#ffb08a" /><stop offset="1" stopColor="#ffd8a0" /></linearGradient>
    <linearGradient id="trH1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a7ac8" /><stop offset="1" stopColor="#c8a0c8" /></linearGradient>
    <linearGradient id="trH2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6aa87a" /><stop offset="1" stopColor="#4a8a5e" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#trSky)" />
  <Glow x={760} y={1060} r={520} c="#ffe0a0" o={.7} id="trSun" /><circle cx={760} cy={1060} r={90} fill="#fff4d0" />
  <Glow x={240} y={380} r={200} c="#ffffff" o={.4} id="trM1" /><circle cx={240} cy={380} r={70} fill="#fff6ee" /><circle cx={420} cy={260} r={34} fill="#d9f2ff" />
  {[0, 1, 2].map(i => <g key={'c' + i} transform={`translate(${loop(200 + i * 420 - go * .04 + t * 8, 1500) - 200},${520 + i * 110})`} opacity={.6}>
    <ellipse cx={0} cy={0} rx={170} ry={30} fill="#ffd8e8" /><ellipse cx={-50} cy={-20} rx={80} ry={34} fill="#ffd8e8" /><ellipse cx={50} cy={-14} rx={70} ry={28} fill="#ffd8e8" /></g>)}
  {/* горы, замок Короля вдали (на горизонте — цель где-то там) */}
  {[0, 1].map(k => <g key={'m' + k} transform={`translate(${-loop(go * .08, 1080) + k * 1080},0)`}>
    <path d="M0,1180 L140,980 L260,1080 L420,900 L560,1060 L700,960 L860,1100 L1080,1000 L1080,1260 L0,1260 Z" fill="url(#trH1)" />
    <path d="M420,900 L395,950 L425,942 L450,960 Z M700,960 L680,1000 L705,996 Z" fill="#fbf6ff" opacity={.9} /></g>)}
  {/* v16: замка на фоне нет; вместо него — дрейфующие летающие острова с водопадами */}
  {[[300, 700, .55], [880, 860, .38]].map(([x, y, sc], i) => <g key={'fi' + i} transform={`translate(${loop(x - go * .03 * (i + 1) + t * 10, 1400) - 150},${y + Math.sin(t * .9 + i) * 14}) scale(${sc})`}>
    <path d="M-160,0 Q0,-30 160,0 L100,80 L20,200 L-60,110 Z" fill="#7a5a7a" /><path d="M-166,2 Q0,-44 166,2 Q80,20 0,10 Q-80,24 -166,2 Z" fill="#5fae6e" />
    {[-90, -20, 60].map((tx, k) => <circle key={k} cx={tx} cy={-40 - k * 6} r={30 + k * 6} fill="#3f7f58" />)}
    <path d={`M120,8 L136,8 L${140 + Math.sin(t * 3 + i) * 4},260 L116,260 Z`} fill="#dff6ff" opacity={.7} /></g>)}
  <rect x={0} y={1120} width={1080} height={160} fill="#ffd8c8" opacity={.3} />
  {/* средние холмы с деревьями-шариками */}
  {[0, 1].map(k => <g key={'h' + k} transform={`translate(${-loop(go * .3, 1080) + k * 1080},0)`}>
    <path d="M0,1300 Q200,1180 420,1260 Q700,1340 900,1220 Q1000,1180 1080,1300 L1080,1500 L0,1500 Z" fill="url(#trH2)" />
    {Array.from({ length: 9 }, (_, i) => { const x = i * 120 + hash(i) * 60, y = 1290 - Math.sin(i * 1.3) * 50; return <g key={i}><rect x={x - 5} y={y - 10} width={10} height={40} fill="#5a3a2a" /><circle cx={x} cy={y - 30} r={34 + hash(i * 3) * 16} fill={hash(i * 5) > .7 ? '#e8a0c8' : '#3f7f58'} /><circle cx={x + 10} cy={y - 40} r={14} fill="#fff" opacity={.15} /></g>; })}</g>)}
  {/* птицы */}
  {[0, 1, 2, 3].map(i => { const x = loop(900 - t * 60 - i * 70, 1300) - 100, y = 760 + i * 24 + Math.sin(t * 3 + i) * 10, w = Math.sin(t * 12 + i) * 10;
    return <path key={'b' + i} d={`M${x - 16},${y + w} Q${x - 8},${y - 6} ${x},${y} Q${x + 8},${y - 6} ${x + 16},${y + w}`} stroke="#3a2a4a" strokeWidth={3} fill="none" />; })}
  {/* v16: мельница на холме крутится, рогатый кролик скачет по холмам */}
  <g transform={`translate(${loop(760 - go * .3, 1500) - 200},1250)`}><path d="M-24,0 L-14,-150 L14,-150 L24,0 Z" fill="#e8d8c8" /><path d="M-18,-150 L0,-180 L18,-150 Z" fill="#a04a4a" />
    <g transform={`translate(0,-150) rotate(${t * 120})`}>{[0, 90, 180, 270].map(r => <rect key={r} x={-6} y={-110} width={12} height={110} fill="#fff6e8" stroke="#8a6a5a" strokeWidth={3} transform={`rotate(${r})`} />)}</g></g>
  {(() => { const x = loop(200 + t * 260 - go * .3, 1500) - 200, hop = Math.abs(Math.sin(t * 6)) * 60; return <g transform={`translate(${x},${1330 - hop})`}><ellipse cx={0} cy={0} rx={24} ry={18} fill="#f4e8dc" /><circle cx={20} cy={-16} r={13} fill="#f4e8dc" /><path d="M18,-28 L22,-52 L26,-28 Z" fill="#ffd27a" /><path d="M10,-26 L4,-50 L16,-28 Z" fill="#f4e8dc" /><circle cx={25} cy={-18} r={2.5} fill="#2a1a3a" /></g>; })()}
  {/* луг с цветами (ближний — быстрее) */}
  <rect x={0} y={1460} width={1080} height={460} fill="#5fae6e" />
  {Array.from({ length: 40 }, (_, i) => { const x = loop(hash(i) * 1080 - go * 1.0, 1160) - 40, y = 1480 + hash(i * 3) * 120; return <g key={'f' + i}><path d={`M${x},${y} l0,-18`} stroke="#3f7f58" strokeWidth={3} /><circle cx={x} cy={y - 20} r={6} fill={['#ffd23f', '#ff8ac8', '#ffffff', '#c8a8ff'][i % 4]} /></g>; })}
  {/* v16: бабочки и лепестки по ветру */}
  {Array.from({ length: 5 }, (_, i) => { const x = loop(200 + i * 230 + Math.sin(t * 1.3 + i) * 60 - go * .6, 1300) - 100, y = 1380 + Math.sin(t * 2 + i * 2) * 60, f = Math.abs(Math.sin(t * 16 + i)); return <g key={'bf' + i} transform={`translate(${x},${y})`}><ellipse cx={-8} cy={0} rx={10 * f + 2} ry={12} fill={['#ff8ac8', '#ffd23f', '#8ad8ff'][i % 3]} /><ellipse cx={8} cy={0} rx={10 * f + 2} ry={12} fill={['#ff8ac8', '#ffd23f', '#8ad8ff'][i % 3]} /><rect x={-1.5} y={-8} width={3} height={16} fill="#2a1a3a" /></g>; })}
  {Array.from({ length: 18 }, (_, i) => { const u = (t * .18 + hash(i * 9)) % 1, x = loop(hash(i) * 1300 - u * 700 - go * .2, 1300) - 100, y = 600 + u * 1100; return <ellipse key={'pt' + i} cx={x} cy={y} rx={9} ry={5} fill="#ffc8e0" opacity={.8} transform={`rotate(${t * 200 + i * 40} ${x} ${y})`} />; })}
</g>);
