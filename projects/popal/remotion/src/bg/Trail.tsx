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
  <g transform={`translate(${880 - (go * .08) % 2000},1000)`}><path d="M-30,0 L-30,-60 L-20,-90 L-10,-60 L-10,-40 L0,-110 L10,-40 L10,-60 L20,-90 L30,-60 L30,0 Z" fill="#3a1830" /><circle cx={0} cy={-120} r={30} fill="#ff2a3a" opacity={.2} /></g>
  <rect x={0} y={1120} width={1080} height={160} fill="#ffd8c8" opacity={.3} />
  {/* средние холмы с деревьями-шариками */}
  {[0, 1].map(k => <g key={'h' + k} transform={`translate(${-loop(go * .3, 1080) + k * 1080},0)`}>
    <path d="M0,1300 Q200,1180 420,1260 Q700,1340 900,1220 Q1000,1180 1080,1300 L1080,1500 L0,1500 Z" fill="url(#trH2)" />
    {Array.from({ length: 9 }, (_, i) => { const x = i * 120 + hash(i) * 60, y = 1290 - Math.sin(i * 1.3) * 50; return <g key={i}><rect x={x - 5} y={y - 10} width={10} height={40} fill="#5a3a2a" /><circle cx={x} cy={y - 30} r={34 + hash(i * 3) * 16} fill={hash(i * 5) > .7 ? '#e8a0c8' : '#3f7f58'} /><circle cx={x + 10} cy={y - 40} r={14} fill="#fff" opacity={.15} /></g>; })}</g>)}
  {/* птицы */}
  {[0, 1, 2, 3].map(i => { const x = loop(900 - t * 60 - i * 70, 1300) - 100, y = 760 + i * 24 + Math.sin(t * 3 + i) * 10, w = Math.sin(t * 12 + i) * 10;
    return <path key={'b' + i} d={`M${x - 16},${y + w} Q${x - 8},${y - 6} ${x},${y} Q${x + 8},${y - 6} ${x + 16},${y + w}`} stroke="#3a2a4a" strokeWidth={3} fill="none" />; })}
  {/* луг с цветами (ближний — быстрее) */}
  <rect x={0} y={1460} width={1080} height={460} fill="#5fae6e" />
  {Array.from({ length: 40 }, (_, i) => { const x = loop(hash(i) * 1080 - go * 1.0, 1160) - 40, y = 1480 + hash(i * 3) * 120; return <g key={'f' + i}><path d={`M${x},${y} l0,-18`} stroke="#3f7f58" strokeWidth={3} /><circle cx={x} cy={y - 20} r={6} fill={['#ffd23f', '#ff8ac8', '#ffffff', '#c8a8ff'][i % 4]} /></g>; })}
</g>);
