// Гермиона (Узник Азкабана) — 2.5D в стиле рубрики: пышные каштановые волосы, мантия Гриффиндора, Маховик на цепочке.
import React from 'react';
import { clamp } from './lib';

type P = { id: string; t: number; face?: 'smile' | 'smug' | 'talk' | 'wow'; look?: [number, number]; tilt?: number; turner?: number; books?: boolean };
const FACE = 'M-92,-30 C-96,-100 -56,-138 0,-138 C56,-138 96,-100 92,-30 C92,30 80,76 58,104 C38,128 20,136 0,136 C-20,136 -38,128 -58,104 C-80,76 -92,30 -92,-30 Z';

export const Hermione: React.FC<P> = ({ id, t, face = 'smile', look = [0, 0], tilt = 0, turner = 0, books = false }) => {
  const g = (n: string) => `${id}-${n}`;
  const bt = (t + 1.3) % 3.3; const blink = bt < .13 ? Math.sin(bt / .13 * Math.PI) : 0; const br = Math.sin(t * 2.2) * 3;
  const talk = face === 'talk' ? Math.abs(Math.sin(t * 10)) : face === 'wow' ? .8 : 0;
  // кудри: кольцо из кругов вокруг головы
  const curls = Array.from({ length: 30 }, (_, i) => { const a = -Math.PI * 1.08 + i / 29 * Math.PI * 2.16; const r = 150 + ((i * 53) % 29); return { x: Math.cos(a) * r * 1.05, y: Math.sin(a) * r * .95 + 30 + (Math.sin(a) > 0 ? Math.sin(a) * 90 : 0), r: 46 + ((i * 31) % 18), w: Math.sin(t * 2 + i) * 2 }; });
  const eye = (m: number) => {
    const open = clamp(1 - blink) * (face === 'smug' ? .6 : face === 'wow' ? 1.2 : 1);
    return <g transform={`translate(${m * 36},-4)`}>
      <ellipse rx={20} ry={15 * open + .5} fill="#fff" stroke="#2a1608" strokeWidth={3} />
      {open > .2 && <><circle cx={look[0] * 7} cy={look[1] * 4 + 1} r={9} fill="#5a3214" /><circle cx={look[0] * 7} cy={look[1] * 4 + 1} r={4.5} fill="#1a0c04" /><circle cx={look[0] * 7 - 3} cy={look[1] * 4 - 3} r={3} fill="#fff" /></>}
      <path d={`M${-18 * m - 6},-16 L${18 * m + 6 * m},-20`} stroke="#2a1608" strokeWidth={4} strokeLinecap="round" />
      <path d={`M-24,${-30 - (face === 'wow' ? 10 : 0) + (face === 'smug' && m > 0 ? -8 : 0)} Q0,${-40 - (face === 'wow' ? 10 : 0)} 24,${-30 - (face === 'wow' ? 10 : 0)}`} stroke="#4a2810" strokeWidth={7} strokeLinecap="round" fill="none" />
    </g>;
  };
  return (
    <g>
      <defs>
        <radialGradient id={g('skin')} gradientUnits="userSpaceOnUse" cx={-30} cy={-60} r={240}><stop offset="0" stopColor="#ffe3cf" /><stop offset=".5" stopColor="#f2c4a6" /><stop offset="1" stopColor="#c98e70" /></radialGradient>
        <radialGradient id={g('hair')} gradientUnits="userSpaceOnUse" cx={-40} cy={-120} r={320}><stop offset="0" stopColor="#a8683a" /><stop offset=".55" stopColor="#7a4521" /><stop offset="1" stopColor="#3f200c" /></radialGradient>
        <linearGradient id={g('robe')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2e2a35" /><stop offset="1" stopColor="#100e14" /></linearGradient>
      </defs>
      {/* волосы сзади */}
      {curls.map((c, i) => <circle key={i} cx={c.x + c.w} cy={c.y} r={c.r} fill={`url(#${g('hair')})`} stroke="#2e1606" strokeWidth={4} />)}
      {/* тело */}
      <g transform={`translate(0,${br * .3})`}>
        <path d="M-150,230 C-190,300 -200,440 -186,560 L186,560 C200,440 190,300 150,230 C90,196 -90,196 -150,230 Z" fill={`url(#${g('robe')})`} stroke="#120a04" strokeWidth={6} />
        <path d="M-60,214 L0,320 L60,214 Z" fill="#f4f1ea" stroke="#2a1608" strokeWidth={4} />
        <path d="M-80,212 L-40,212 L0,310 L-30,330 Z" fill="#8a8a8f" /><path d="M80,212 L40,212 L0,310 L30,330 Z" fill="#8a8a8f" />
        <path d="M-12,226 L12,226 L18,340 L0,362 L-18,340 Z" fill="#a3121c" stroke="#2a1608" strokeWidth={3} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M-16,${246 + i * 28} L16,${258 + i * 28}`} stroke="#e0b43a" strokeWidth={7} />)}
        <g transform="translate(-104,320)"><path d="M-28,-32 L28,-32 L28,10 Q0,36 -28,10 Z" fill="#a3121c" stroke="#e0b43a" strokeWidth={4} /><path d="M-10,-18 Q6,-8 -4,6" stroke="#e0b43a" strokeWidth={4} fill="none" /></g>
        {/* Маховик на цепочке */}
        {turner > 0 && <g transform={`translate(0,${370 - (1 - turner) * 40})`} opacity={turner}>
          <path d="M-46,-150 Q0,-40 0,-30 Q0,-40 46,-150" stroke="#e8c45a" strokeWidth={3} fill="none" />
          <g transform={`rotate(${t * 90})`}><circle r={40} fill="none" stroke="#e8c45a" strokeWidth={8} /><circle r={40} fill="none" stroke="#7a5a10" strokeWidth={2} /></g>
          <g transform={`rotate(${-t * 140}) scale(1,.45)`}><circle r={30} fill="none" stroke="#f6dc7a" strokeWidth={6} /></g>
          <path d="M-10,-18 L10,-18 L2,0 L10,18 L-10,18 L-2,0 Z" fill="#fff6c8" stroke="#a07c1c" strokeWidth={3} />
          <circle r={70} fill="#ffe27a" opacity={.18 + .1 * Math.sin(t * 8)} style={{ filter: 'blur(10px)' }} />
        </g>}
        {books && <g transform="translate(0,470)">{[['#7a1b1b', 0], ['#1b4a7a', -8], ['#2e6b34', 6], ['#6b4a1b', -4], ['#4a1b6b', 3]].map(([c, r], i) => <g key={i} transform={`translate(${(i % 2 ? 8 : -6)},${-i * 46}) rotate(${r})`}><rect x={-140} y={-22} width={280} height={44} rx={6} fill={c as string} stroke="#120a04" strokeWidth={4} /><rect x={-130} y={-12} width={10} height={24} fill="#e0b43a" /><rect x={110} y={-14} width={20} height={28} fill="#f4ecd8" /></g>)}</g>}
        <path d="M-34,120 L-38,214 C-16,230 16,230 38,214 L34,120 Z" fill="#e9b496" stroke="#2a1608" strokeWidth={5} />
      </g>
      {/* голова */}
      <g transform={`rotate(${tilt}) translate(0,${br})`}>
        <path d={FACE} fill={`url(#${g('skin')})`} stroke="#2a1608" strokeWidth={6} />
        {/* чёлка-пряди */}
        <path d="M-96,-40 C-100,-130 -40,-170 10,-160 C70,-170 110,-110 96,-30 C80,-90 40,-112 -4,-112 C-50,-110 -80,-90 -96,-40 Z" fill={`url(#${g('hair')})`} stroke="#2e1606" strokeWidth={5} />
        {[-60, -20, 30, 70].map((x, i) => <path key={i} d={`M${x},-150 q${10 - i * 6},40 ${-4 + i * 3},70`} stroke="#3f200c" strokeWidth={4} fill="none" opacity={.6} />)}
        {eye(-1)}{eye(1)}
        <path d="M0,8 C-4,30 -14,42 -8,50 C-2,54 6,54 10,50" stroke="#b8775a" strokeWidth={4} fill="none" strokeLinecap="round" />
        {[-1, 1].map((m) => <ellipse key={m} cx={m * 52} cy={52} rx={20} ry={11} fill="#ff8f8a" opacity={.35} />)}
        {talk > 0
          ? <path d={`M-30,80 Q0,74 30,80 Q24,${92 + 26 * talk} 0,${96 + 28 * talk} Q-24,${92 + 26 * talk} -30,80 Z`} fill="#5a1414" stroke="#2a1608" strokeWidth={4} />
          : face === 'smug' ? <path d="M-28,86 Q4,96 32,76" stroke="#7a2a20" strokeWidth={6} strokeLinecap="round" fill="none" />
            : <path d="M-32,80 Q0,108 32,80" stroke="#7a2a20" strokeWidth={6} strokeLinecap="round" fill="#fff" />}
      </g>
    </g>
  );
};
