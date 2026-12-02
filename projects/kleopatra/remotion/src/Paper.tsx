// Бумажная аппликация: фильтр «бумага + тень», декорации эпох. Все фигуры стоят основанием на y=0, растут вверх.
import React from 'react';
import { rng } from './lib';

// фильтры: pp — бумага с тенью; ppS — мягче (дальние слои)
export const PaperDefs: React.FC = () => (
  <defs>
    <filter id="pp" x="-20%" y="-20%" width="140%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} seed={3} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .10 0" result="g" />
      <feComposite in="g" in2="SourceGraphic" operator="in" result="gi" />
      <feMerge result="tex"><feMergeNode in="SourceGraphic" /><feMergeNode in="gi" /></feMerge>
      <feDropShadow in="tex" dx={0} dy={7} stdDeviation={7} floodColor="#3a1d12" floodOpacity={.38} />
    </filter>
    <filter id="ppS" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx={0} dy={4} stdDeviation={5} floodColor="#3a1d12" floodOpacity={.25} />
    </filter>
  </defs>
);

export const Pyramid: React.FC<{ w: number; h?: number; lit?: string; dark?: string; build?: number }> = ({ w, h = w * .64, lit = '#f2c98a', dark = '#c98a52', build = 1 }) => {
  const rows = 9; const top = -h * build, tw = (w / 2) * (1 - build), ax = w * .08 * (1 - build);
  return (
    <g>
      <polygon points={`${-w / 2},0 ${-tw},${top} ${ax},${top} ${w * .08},0`} fill={lit} />
      <polygon points={`${w * .08},0 ${ax},${top} ${tw},${top} ${w / 2},0`} fill={dark} />
      {Array.from({ length: rows }, (_, i) => { const y = -h * (i + 1) / (rows + 1); if (y < top) return null; const hw = (w / 2) * (1 - (i + 1) / (rows + 1));
        return <line key={i} x1={-hw} x2={hw} y1={y} y2={y} stroke="#8c5a35" strokeWidth={1.5} opacity={.35} />; })}
      {build < 1 && <rect x={-tw} y={top - 3} width={tw * 2} height={6} fill="#a86e42" />}
    </g>
  );
};

export const Palm: React.FC<{ h: number; t: number; s?: number }> = ({ h, t, s = 0 }) => {
  const sw = Math.sin(t * 1.3 + s) * 4;
  return (
    <g>
      <path d={`M-6,0 Q ${10 + sw * .5},${-h * .5} ${sw},${-h} L ${sw + 8},${-h} Q ${18 + sw * .5},${-h * .5} 6,0 Z`} fill="#8a5a3a" />
      {[-150, -110, -70, -30, 10, 50, 90].map((a, i) => { const r = a * Math.PI / 180 + Math.sin(t * 1.6 + i + s) * .06; const L = h * .45;
        const x2 = sw + 4 + Math.cos(r) * L, y2 = -h + Math.sin(r) * L * .6 + L * .35;
        return <path key={i} d={`M${sw + 4},${-h} Q ${sw + 4 + Math.cos(r) * L * .6},${-h + Math.sin(r) * L * .6 - 20} ${x2},${y2} Q ${sw + 4 + Math.cos(r) * L * .5},${-h + Math.sin(r) * L * .5 - 4} ${sw + 4},${-h + 6} Z`} fill={i % 2 ? '#4f8a4a' : '#3f7740'} />; })}
    </g>
  );
};

export const Obelisk: React.FC<{ h: number }> = ({ h }) => (
  <g><polygon points={`-14,0 -10,${-h} 0,${-h - 22} 10,${-h} 14,0`} fill="#e6b47a" /><polygon points={`0,${-h - 22} 10,${-h} 14,0 2,0`} fill="#c08550" />
    {[.3, .45, .6, .75].map((k) => <rect key={k} x={-5} y={-h * k} width={6} height={6} fill="#9b6538" opacity={.6} />)}</g>
);

export const Colosseum: React.FC<{ w: number }> = ({ w }) => {
  const h = w * .42; const n = 8; const aw = w / n;
  return (
    <g>
      <path d={`M${-w / 2},0 L${-w / 2},${-h} L${w / 2},${-h * .78} L${w / 2},0 Z`} fill="#e9c08e" />
      <path d={`M${w * .15},0 L${w * .15},${-h * .86} L${w / 2},${-h * .78} L${w / 2},0 Z`} fill="#c99862" />
      {[0, 1, 2].map((r) => Array.from({ length: n }, (_, i) => { const x = -w / 2 + aw * i + aw * .2, y = -h * (.08 + r * .3); const top = y - h * .2;
        return <path key={r + '-' + i} d={`M${x},${y} L${x},${top + aw * .3} A${aw * .3},${aw * .3} 0 0 1 ${x + aw * .6},${top + aw * .3} L${x + aw * .6},${y} Z`} fill="#7a4a2c" opacity={.75} />; }))}
    </g>
  );
};

export const Castle: React.FC<{ w: number }> = ({ w }) => {
  const h = w * .55; const t = (x: number, tw: number, th: number, c: string) => (
    <g><rect x={x} y={-th} width={tw} height={th} fill={c} />
      {Array.from({ length: Math.floor(tw / 18) }, (_, i) => i % 2 === 0 ? <rect key={i} x={x + i * 18} y={-th - 14} width={14} height={14} fill={c} /> : null)}
      <path d={`M${x + tw / 2 - 8},${-th * .55} L${x + tw / 2 - 8},${-th * .7} Q${x + tw / 2},${-th * .78} ${x + tw / 2 + 8},${-th * .7} L${x + tw / 2 + 8},${-th * .55} Z`} fill="#4a3a4a" /></g>);
  return (
    <g>
      {t(-w / 2, w * .22, h, '#a9a1b8')}{t(w * .28, w * .22, h * 1.05, '#8f87a2')}
      {t(-w * .3, w * .58, h * .62, '#b8b0c6')}
      <path d={`M-30,0 L-30,${-h * .25} Q 0,${-h * .38} 30,${-h * .25} L30,0 Z`} fill="#4a3a4a" />
      <polygon points={`${w * .39},${-h * 1.05 - 14} ${w * .39},${-h * 1.05 - 60} ${w * .39 + 34},${-h * 1.05 - 50}`} fill="#d9534f" />
    </g>
  );
};

export const Ship: React.FC<{ w: number; t: number }> = ({ w, t }) => {
  const bob = Math.sin(t * 2) * 4, rk = Math.sin(t * 1.7) * 2;
  return (
    <g transform={`translate(0,${bob}) rotate(${rk})`}>
      <path d={`M${-w / 2},${-w * .18} L${w / 2},${-w * .2} Q ${w * .42},0 ${w * .3},0 L${-w * .35},0 Q ${-w * .46},${-w * .05} ${-w / 2},${-w * .18} Z`} fill="#8a4f2e" />
      <rect x={-4} y={-w * .78} width={8} height={w * .6} fill="#5a3420" /><rect x={-w * .28} y={-w * .6} width={6} height={w * .42} fill="#5a3420" />
      <path d={`M-4,${-w * .74} Q ${w * .22},${-w * .58} -4,${-w * .32} Z`} fill="#f5ead2" /><path d={`M-4,${-w * .74} Q ${-w * .2},${-w * .55} -4,${-w * .32} Z`} fill="#e6d6b4" />
      <path d={`M${-w * .25},${-w * .57} Q ${-w * .1},${-w * .45} ${-w * .25},${-w * .26} Z`} fill="#efe1c4" />
      <polygon points={`0,${-w * .78} 0,${-w * .9} 26,${-w * .84}`} fill="#c0392b" />
    </g>
  );
};

export const Train: React.FC<{ w: number; t: number }> = ({ w, t }) => (
  <g>
    {[0, 1, 2, 3, 4].map((i) => { const u = (t * .9 + i * .2) % 1; return <circle key={i} cx={w * .28 - u * 120} cy={-w * .52 - u * 120} r={14 + u * 36} fill="#f3eee6" opacity={.9 - u * .8} />; })}
    <rect x={-w / 2} y={-w * .36} width={w * .5} height={w * .3} rx={6} fill="#2f3b4c" />
    <rect x={-w * .45} y={-w * .3} width={w * .12} height={w * .1} fill="#f6d58e" />
    <rect x={0} y={-w * .26} width={w * .42} height={w * .2} rx={w * .1} fill="#3d4a5e" />
    <rect x={w * .22} y={-w * .44} width={w * .09} height={w * .2} fill="#2f3b4c" />
    <rect x={w * .4} y={-w * .2} width={w * .08} height={w * .12} fill="#b03a2e" />
    {[-.38, -.16, .1, .3].map((x, i) => <g key={i} transform={`translate(${w * x},${-w * .07}) rotate(${t * 400})`}><circle r={w * .075} fill="#b03a2e" /><line x1={-w * .06} x2={w * .06} y1={0} y2={0} stroke="#2f3b4c" strokeWidth={4} /></g>)}
  </g>
);

export const Lander: React.FC<{ w: number }> = ({ w }) => (
  <g>
    {[-1, 1].map((m) => <g key={m}><line x1={m * w * .2} y1={-w * .3} x2={m * w * .42} y2={-4} stroke="#c9b26a" strokeWidth={6} /><rect x={m * w * .42 - 16} y={-6} width={32} height={6} rx={3} fill="#c9b26a" /></g>)}
    <rect x={-w * .28} y={-w * .42} width={w * .56} height={w * .18} fill="#e2b43c" />
    <path d={`M${-w * .2},${-w * .42} L${-w * .24},${-w * .7} L${w * .2},${-w * .72} L${w * .26},${-w * .42} Z`} fill="#d7d9de" />
    <polygon points={`${-w * .1},${-w * .6} ${w * .05},${-w * .6} ${w * .02},${-w * .5} ${-w * .08},${-w * .5}`} fill="#2d3446" />
    <line x1={w * .15} y1={-w * .72} x2={w * .2} y2={-w * .9} stroke="#d7d9de" strokeWidth={4} /><circle cx={w * .2} cy={-w * .92} r={10} fill="none" stroke="#d7d9de" strokeWidth={4} />
  </g>
);

export const Astronaut: React.FC<{ h: number; t: number; wave?: number }> = ({ h, t, wave = 0 }) => {
  const a = -40 - 60 * wave * (0.5 + 0.5 * Math.sin(t * 7));
  return (
    <g transform={`scale(${h / 200})`}>
      <rect x={-34} y={-120} width={68} height={74} rx={22} fill="#f4f4f2" /><rect x={-48} y={-118} width={20} height={60} rx={8} fill="#d9dbe0" />
      <rect x={-30} y={-52} width={26} height={52} rx={10} fill="#ecebe8" /><rect x={4} y={-52} width={26} height={52} rx={10} fill="#e2e1de" />
      <circle cx={0} cy={-152} r={36} fill="#f4f4f2" /><path d="M-8,-170 A24,22 0 0 1 30,-150 L30,-138 A24,22 0 0 1 -8,-140 Z" fill="#e0a23c" />
      <path d="M2,-166 Q 16,-166 24,-156" stroke="#fff" strokeWidth={4} fill="none" opacity={.7} />
      <g transform={`translate(28,-108) rotate(${a})`}><rect x={-10} y={0} width={20} height={56} rx={10} fill="#ecebe8" /></g>
      <rect x={-12} y={-96} width={26} height={16} rx={3} fill="#c0392b" opacity={.8} />
    </g>
  );
};

export const Flag: React.FC<{ h: number }> = ({ h }) => (
  <g><line x1={0} y1={0} x2={0} y2={-h} stroke="#d7d9de" strokeWidth={5} />
    <rect x={0} y={-h} width={h * .55} height={h * .34} fill="#f4f4f2" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={0} y={-h + i * h * .085} width={h * .55} height={h * .04} fill="#c0392b" opacity={i % 2 ? 0 : 1} />)}
    <rect x={0} y={-h} width={h * .22} height={h * .17} fill="#2c4a8a" /></g>
);

// рабочие тащат блок по рампе (силуэты)
export const Workers: React.FC<{ t: number; n?: number }> = ({ t, n = 4 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => { const ph = t * 6 + i * 1.3; const x = i * 26;
      return <g key={i} transform={`translate(${x},0) rotate(-14)`}>
        <circle cx={0} cy={-46} r={7} fill="#5a3322" /><line x1={0} y1={-40} x2={-3} y2={-18} stroke="#5a3322" strokeWidth={7} strokeLinecap="round" />
        <line x1={-3} y1={-18} x2={-3 + 8 * Math.sin(ph)} y2={0} stroke="#5a3322" strokeWidth={6} strokeLinecap="round" />
        <line x1={-3} y1={-18} x2={-3 - 8 * Math.sin(ph)} y2={0} stroke="#5a3322" strokeWidth={6} strokeLinecap="round" />
        <line x1={0} y1={-36} x2={16} y2={-30} stroke="#5a3322" strokeWidth={5} strokeLinecap="round" /></g>; })}
  </g>
);

export const dunes = (seed: number, n: number, w: number, amp: number) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => [i * w / (n - 1), -amp * (.3 + r() * .7)] as [number, number]); };
