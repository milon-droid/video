// «А ты»: вид от первого лица с дивана — ноги в носках, живот с чипсами, телефон с экранным временем, свет ТВ.
import React from 'react';
import { clamp, pop, rng } from './lib';
import { Cam, Svg } from './Stage';

export const CouchBack: React.FC<{ t: number }> = ({ t }) => {
  const tv = .5 + .5 * Math.sin(t * 7) * Math.sin(t * 2.3);
  return (
    <Svg>
      <defs><radialGradient id="tvg" cx=".5" cy=".25" r=".7"><stop offset="0" stopColor="#5fa8ff" stopOpacity={.5 + .3 * tv} /><stop offset="1" stopColor="#0b0f1e" stopOpacity="0" /></radialGradient></defs>
      <rect x={-400} y={-400} width={1880} height={2720} fill="#141626" />
      <rect x={380} y={120} width={420} height={250} rx={10} fill="#0a0a12" /><rect x={392} y={132} width={396} height={226} fill="#3d7ee0" opacity={.5 + .4 * tv} />
      <rect x={-400} y={-400} width={1880} height={2720} fill="url(#tvg)" />
      {/* пицца-коробка на полу, носки */}
      <g transform="translate(130,520) rotate(-8)"><rect x={0} y={0} width={220} height={40} fill="#c99a5e" /><rect x={0} y={-8} width={220} height={10} fill="#b5844a" /></g>
    </Svg>
  );
};

export const CouchLegs: React.FC<{ t: number }> = ({ t }) => {
  const w = Math.sin(t * 3) * 3;
  return (
    <Svg>
      <path d="M-200,760 C100,700 980,700 1280,760 L1280,1920 L-200,1920 Z" fill="#4a4f66" />
      <path d="M-200,760 C100,700 980,700 1280,760" stroke="#6a7090" strokeWidth={14} fill="none" />
      {/* ноги */}
      <path d="M330,1500 C360,1100 400,800 430,640 L530,640 C520,820 500,1100 470,1500 Z" fill="#30364c" />
      <path d="M610,1500 C620,1100 640,820 650,640 L750,640 C760,800 770,1100 760,1500 Z" fill="#2b3044" />
      <g transform={`translate(480,620) rotate(${w})`}><path d="M-60,30 C-70,-40 -40,-100 0,-110 C40,-100 70,-40 60,30 Z" fill="#e9e3d6" /><circle cx={6} cy={-86} r={11} fill="#f2c4a8" /><path d="M-56,10 L56,10" stroke="#c0392b" strokeWidth={8} /></g>
      <g transform={`translate(700,615) rotate(${-w})`}><path d="M-60,30 C-70,-40 -40,-100 0,-110 C40,-100 70,-40 60,30 Z" fill="#d9d2c4" /><path d="M-56,10 L56,10" stroke="#c0392b" strokeWidth={8} /></g>
    </Svg>
  );
};

export const CouchBelly: React.FC<{ t: number }> = ({ t }) => {
  const br = Math.sin(t * 1.6) * 10; const r = rng(4); const crumbs = Array.from({ length: 30 }, () => [r() * 600 + 240, r() * 200 + 1420]);
  return (
    <Svg>
      <defs><radialGradient id="hood" cx=".5" cy=".2" r=".8"><stop offset="0" stopColor="#7d8194" /><stop offset="1" stopColor="#3b3e4c" /></radialGradient></defs>
      <path d={`M-100,1920 C-60,${1500 - br} 200,${1360 - br} 540,${1350 - br} C880,${1360 - br} 1140,${1500 - br} 1180,1920 Z`} fill="url(#hood)" />
      <path d={`M380,${1420 - br} Q540,${1480 - br} 700,${1420 - br}`} stroke="#2e303b" strokeWidth={6} fill="none" />
      {crumbs.map(([x, y], i) => <circle key={i} cx={x} cy={y - br} r={3 + (i % 3) * 2} fill="#e6b25a" />)}
      <g transform={`translate(820,${1330 - br}) rotate(18)`}><path d="M-80,-120 L80,-120 L95,90 L-95,90 Z" fill="#e8402f" /><path d="M-80,-120 L80,-120 L76,-96 L-76,-96 Z" fill="#c92a1e" />
        <text x={0} y={0} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={40} fill="#ffd23f" transform="rotate(-8)">CHIPZ</text>
        <ellipse cx={0} cy={-120} rx={80} ry={14} fill="#f3c45a" /></g>
    </Svg>
  );
};

export const Phone: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const k1 = pop(clamp((u - .35) / .4)), k2 = pop(clamp((u - 1.4) / .4)), k3 = pop(clamp((u - 2.0) / .4));
  const bars = [.3, .6, .45, .9, 1, .8, .95];
  return (
    <Svg>
      <g transform={`translate(540,${1180 + Math.sin(t * 1.3) * 8}) rotate(${-4 + Math.sin(t * .9) * 1.5})`}>
        <rect x={-230} y={-430} width={460} height={860} rx={60} fill="#111" />
        <rect x={-210} y={-410} width={420} height={820} rx={46} fill="#f2f2f7" />
        <rect x={-60} y={-400} width={120} height={28} rx={14} fill="#111" />
        <text x={-180} y={-320} fontFamily="Mont" fontWeight={800} fontSize={34} fill="#111">Screen Time</text>
        <text x={-180} y={-250} fontFamily="Mont" fontWeight={900} fontSize={84} fill="#111" transform={`scale(${k1})`} style={{ transformOrigin: '-180px -280px' }}>9h 41m</text>
        <text x={-180} y={-210} fontFamily="Mont" fontWeight={700} fontSize={26} fill="#e8402f" opacity={k1}>▲ 312% from last week</text>
        {bars.map((b, i) => <rect key={i} x={-180 + i * 54} y={-40 - 160 * b * k1} width={36} height={160 * b * k1} rx={8} fill={i === 4 ? '#e8402f' : '#5e8cf0'} />)}
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <text key={i} x={-162 + i * 54} y={-5} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={22} fill="#888">{d}</text>)}
        <g transform={`translate(0,${100 - (1 - k2) * 300})`} opacity={clamp(k2)}><rect x={-195} y={-55} width={390} height={110} rx={24} fill="#fff" style={{ filter: 'drop-shadow(0 6px 12px rgba(0,0,0,.25))' }} />
          <circle cx={-150} cy={0} r={28} fill="#34c759" /><text x={-108} y={-10} fontFamily="Mont" fontWeight={800} fontSize={24} fill="#111">Mom</text><text x={-108} y={22} fontFamily="Mont" fontWeight={600} fontSize={22} fill="#444">are you even alive??</text></g>
        <g transform={`translate(0,${240 - (1 - k3) * 300})`} opacity={clamp(k3)}><rect x={-195} y={-55} width={390} height={110} rx={24} fill="#fff" style={{ filter: 'drop-shadow(0 6px 12px rgba(0,0,0,.25))' }} />
          <circle cx={-150} cy={0} r={28} fill="#e8402f" /><text x={-108} y={-10} fontFamily="Mont" fontWeight={800} fontSize={24} fill="#111">Mail</text><text x={-108} y={22} fontFamily="Mont" fontWeight={600} fontSize={22} fill="#444">147 unread emails</text></g>
        {/* большие пальцы */}
        <path d="M-260,180 C-300,120 -280,40 -230,30 L-200,60 C-220,120 -210,170 -190,220 Z" fill="#e8b48f" />
        <path d="M260,250 C300,190 290,110 240,100 L205,130 C220,190 215,240 195,290 Z" fill="#dda47e" />
      </g>
    </Svg>
  );
};

export const couchCam = (u: number): Cam => ({ x: Math.sin(u * 1.7) * 14, y: Math.sin(u * 1.1) * 10, z: 20 + u * 50, rz: Math.sin(u * .9) * 1.2, focus: 380, dof: .02 });
