// Майк — нарисованный петух-вайандот сбоку (смотрит вправо), объёмная светотень как у кота из CAT MAYOR.
// Начало координат — земля между лап. walk — фаза шага (рад), peck 0..1 — наклон вперёд «клюёт шеей», flap 0..1 — крылья,
// fat 0..1 — растолстел, head — голова на месте (до топора), hat 0..1 — цилиндр парит над шеей, coat — белый / рыжая курица.
import React from 'react';
import { clamp, lerp } from './lib';

type P = { id: string; t: number; walk?: number; peck?: number; flap?: number; fat?: number; head?: boolean; hat?: number; coat?: 'white' | 'brown'; squash?: number; proud?: number };
const COL = { white: ['#ffffff', '#f6efe2', '#d9cdb8', '#9c9488', '#7d8796'], brown: ['#e9a25a', '#c46f2c', '#94481a', '#5e2a0c', '#4a2a1a'] };

export const MikeHead: React.FC<{ id: string; blink?: number; x?: boolean }> = ({ id, x }) => (
  <g>
    <path d="M-10,-38 C-14,-62 0,-66 4,-48 C8,-70 24,-66 22,-46 C30,-62 44,-54 36,-36 Z" fill="#d8242a" stroke="#5a0c0c" strokeWidth={3} />
    <circle cx={0} cy={0} r={40} fill={`url(#${id}-hd)`} stroke="#8d8578" strokeWidth={2} />
    <path d="M34,-6 L66,4 L34,14 Z" fill="#f0b632" stroke="#8a5a10" strokeWidth={3} />
    <path d="M24,18 C34,40 20,56 10,40 C6,30 14,22 24,18 Z" fill="#d8242a" stroke="#5a0c0c" strokeWidth={3} />
    {x ? <g stroke="#111" strokeWidth={5} strokeLinecap="round"><path d="M8,-14 L22,0 M22,-14 L8,0" /></g>
      : <><circle cx={16} cy={-6} r={8} fill="#1a1208" /><circle cx={19} cy={-9} r={2.8} fill="#fff" /></>}
  </g>
);

export const Mike: React.FC<P> = ({ id, t, walk, peck = 0, flap = 0, fat = 0, head = false, hat = 0, coat = 'white', squash = 0, proud = 0 }) => {
  const C = COL[coat]; const g = (n: string) => `${id}-${n}`;
  const w = walk ?? 0; const moving = walk !== undefined;
  const bob = moving ? -Math.abs(Math.sin(w)) * 14 : Math.sin(t * 2.4) * 3;
  const legA = moving ? Math.sin(w) * 28 : 0, legB = moving ? -Math.sin(w) * 28 : 0;
  const lift = (a: number) => moving ? Math.max(0, Math.cos(a)) * 0 : 0;
  const sx = 1 + fat * .28 + squash * .12, sy = 1 + fat * .12 - squash * .14;
  const tilt = peck * 32 - proud * 8;
  const wing = flap * (40 + Math.sin(t * 30) * 18);
  const leg = (hx: number, a: number, dark: boolean) => (
    <g transform={`translate(${hx},-205) rotate(${a})`}>
      <ellipse cx={0} cy={30} rx={46} ry={56} fill={`url(#${g(dark ? 'thighD' : 'thigh')})`} />
      <g transform={`translate(0,80) rotate(${-a * .5})`}>
        <rect x={-11} y={0} width={22} height={112} rx={10} fill={dark ? '#c98f22' : `url(#${g('leg')})`} />
        {[18, 40, 62, 84].map((y) => <path key={y} d={`M-11,${y} Q0,${y + 6} 11,${y}`} stroke="#a8721a" strokeWidth={2.5} fill="none" />)}
        <g transform={`translate(0,${112 - lift(a)}) rotate(${-a * .4})`}>
          <path d="M-4,0 L52,6 M-2,0 L36,22 M-4,0 L-34,8" stroke={dark ? '#b07a1a' : '#e3a92c'} strokeWidth={13} strokeLinecap="round" />
          <path d="M52,6 L60,8 M36,22 L42,28" stroke="#6b4a10" strokeWidth={6} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
  return (
    <g transform={`translate(0,${bob}) scale(${sx},${sy})`}>
      <defs>
        <radialGradient id={g('body')} gradientUnits="userSpaceOnUse" cx={90} cy={-420} r={360}>
          <stop offset="0" stopColor={C[0]} /><stop offset=".45" stopColor={C[1]} /><stop offset=".8" stopColor={C[2]} /><stop offset="1" stopColor={C[3]} />
        </radialGradient>
        <radialGradient id={g('bodyD')} gradientUnits="userSpaceOnUse" cx={60} cy={-380} r={300}><stop offset="0" stopColor={C[2]} /><stop offset="1" stopColor={C[3]} /></radialGradient>
        <linearGradient id={g('wing')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C[1]} /><stop offset=".7" stopColor={C[2]} /><stop offset="1" stopColor={C[3]} /></linearGradient>
        <radialGradient id={g('thigh')} cx=".65" cy=".25" r=".85"><stop offset="0" stopColor={C[1]} /><stop offset=".7" stopColor={C[2]} /><stop offset="1" stopColor={C[3]} /></radialGradient>
        <radialGradient id={g('thighD')} cx=".6" cy=".3" r=".9"><stop offset="0" stopColor={C[2]} /><stop offset="1" stopColor={C[3]} /></radialGradient>
        <linearGradient id={g('leg')} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f6c94a" /><stop offset="1" stopColor="#c98f22" /></linearGradient>
        <linearGradient id={g('rim')} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6dc" /><stop offset=".25" stopColor="#fff6dc" stopOpacity="0" /></linearGradient>
        <radialGradient id={g('hd')} cx=".35" cy=".3" r=".8"><stop offset="0" stopColor={C[0]} /><stop offset=".7" stopColor={C[1]} /><stop offset="1" stopColor={C[2]} /></radialGradient>
        <radialGradient id={g('stump')} cx=".5" cy=".4" r=".6"><stop offset="0" stopColor="#3a0c08" /><stop offset=".7" stopColor="#6e2416" /><stop offset="1" stopColor="#b8735a" /></radialGradient>
      </defs>
      <ellipse cx={10} cy={-bob} rx={150 * sx} ry={22} fill="#000" opacity={.28} transform={`scale(${1 / sx},${1 / sy})`} />
      {leg(-30, legB, true)}
      <g transform={`rotate(${tilt} 40 -260)`}>
        {/* хвост */}
        <path d="M-150,-330 C-250,-420 -260,-560 -190,-620 C-200,-520 -150,-450 -90,-400 Z" fill={`url(#${g('wing')})`} stroke={C[3]} strokeWidth={3} />
        <path d="M-160,-320 C-300,-360 -330,-480 -290,-560 C-270,-460 -210,-410 -120,-370 Z" fill={C[1]} stroke={C[3]} strokeWidth={3} />
        <path d="M-150,-300 C-280,-290 -330,-380 -330,-440 C-290,-370 -220,-350 -140,-340 Z" fill={C[2]} stroke={C[3]} strokeWidth={3} />
        {/* тело */}
        <path d="M-175,-330 C-190,-420 -100,-470 0,-462 C90,-456 150,-420 165,-360 C180,-290 140,-200 40,-180 C-60,-160 -160,-220 -175,-330 Z" fill={`url(#${g('body')})`} stroke={C[3]} strokeWidth={3} />
        <path d="M-175,-330 C-190,-420 -100,-470 0,-462 C90,-456 150,-420 165,-360" fill="none" stroke={`url(#${g('rim')})`} strokeWidth={14} opacity={.9} />
        <ellipse cx={-20} cy={-200} rx={120} ry={26} fill="#000" opacity={.12} />
        {/* шея и пенёк */}
        <path d="M90,-420 C110,-500 130,-560 170,-575 C205,-570 222,-540 215,-505 C205,-450 170,-400 150,-360 Z" fill={`url(#${g('body')})`} stroke={C[3]} strokeWidth={3} />
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${120 + i * 14},${-470 + i * 18} q14,24 4,48`} stroke={C[2]} strokeWidth={4} fill="none" opacity={.7} />)}
        {head ? <g transform="translate(186,-596) scale(1.35)"><MikeHead id={g('h')} /></g>
          : <g transform="translate(193,-572) rotate(-14)">
            {Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return <path key={i} d={`M${Math.cos(a) * 34},${-Math.sin(a) * 6} l${Math.cos(a) * 14},${-10 - (i % 3) * 6}`} stroke={C[1]} strokeWidth={6} strokeLinecap="round" />; })}
            <ellipse cx={0} cy={0} rx={36} ry={15} fill={`url(#${g('stump')})`} stroke="#3a0c08" strokeWidth={3} />
            <ellipse cx={-6} cy={-3} rx={10} ry={4} fill="#d98a72" opacity={.5} />
          </g>}
        {hat > 0 && <g transform={`translate(196,${-640 - 18 * Math.sin(t * 3) - (1 - hat) * 200}) rotate(${-8 + Math.sin(t * 2) * 4})`} opacity={clamp(hat * 3)}>
          <ellipse cx={0} cy={0} rx={70} ry={14} fill="#111" /><rect x={-44} y={-110} width={88} height={110} rx={6} fill="#1b1b22" /><rect x={-44} y={-34} width={88} height={18} fill="#c8202a" />
          <rect x={-40} y={-108} width={20} height={100} fill="#fff" opacity={.08} /></g>}
        {/* крыло */}
        <g transform={`rotate(${-wing} 20 -380)`}>
          <path d="M-110,-370 C-60,-420 60,-410 110,-350 C120,-300 60,-250 -30,-250 C-100,-260 -140,-310 -110,-370 Z" fill={`url(#${g('wing')})`} stroke={C[3]} strokeWidth={3} />
          {[0, 1, 2].map((r) => <path key={r} d={`M${-100 + r * 20},${-330 + r * 28} q30,22 60,0 q30,22 60,0 q30,22 60,0`} fill="none" stroke={C[3]} strokeWidth={3} opacity={.55} />)}
        </g>
      </g>
      {leg(20, legA, false)}
    </g>
  );
};

// Курица с головой (фон двора)
export const Hen: React.FC<{ id: string; t: number; walk?: number; peck?: number; coat?: 'white' | 'brown' }> = (p) => <Mike {...p} head coat={p.coat ?? 'brown'} />;
export const mikeLerp = lerp;
