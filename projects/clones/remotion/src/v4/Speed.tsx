// Спид (IShowSpeed) — 2.5D-персонаж в стиле рубрики: объёмная светотень, центр головы (0,0), тело ниже.
// face: grin | yell | shush | smirk | wow; fit: jacket (красно-белая куртка Streamer Awards) | tank (майка, рельеф) | robe (синий халат, Ханчжоу) | harness (страховка на башне)
import React from 'react';
import { clamp } from './lib';

type Face = 'grin' | 'yell' | 'shush' | 'smirk' | 'wow';
type Fit = 'jacket' | 'tank' | 'robe' | 'harness' | 'hog';
type P = { id: string; t: number; face?: Face; fit?: Fit; turn?: number; look?: [number, number]; tilt?: number; arms?: 'down' | 'up' | 'flex' | 'shush' | 'mic'; skinny?: number; phones?: boolean };

const HEAD = 'M-112,-20 C-118,-96 -70,-150 0,-152 C70,-150 118,-96 112,-20 C116,30 104,78 80,106 C56,134 28,148 0,148 C-28,148 -56,134 -80,106 C-104,78 -116,30 -112,-20 Z';

export const Speed: React.FC<P> = ({ id, t, face = 'grin', fit = 'jacket', turn = 0, look = [0, 0], tilt = 0, arms = 'down', skinny = 0, phones = false }) => {
  const g = (n: string) => `${id}-${n}`;
  const bt = (t + .4) % 3.7; const blink = bt < .14 ? Math.sin(bt / .14 * Math.PI) : 0;
  const fx = turn * 22; const br = Math.sin(t * 2.4) * 3;
  const yell = face === 'yell' || face === 'wow'; const talk = yell ? .75 + .25 * Math.abs(Math.sin(t * 11)) : 0;
  const bw = 1 - skinny * .28; // ширина плеч
  const SK = ['#b07250', '#8a5436', '#653a22', '#3f2213'];
  const top = fit === 'jacket' ? ['#e8323a', '#b81d26'] : fit === 'robe' ? ['#2f6fa8', '#1f4d7a'] : fit === 'harness' ? ['#f1c232', '#d9a21b'] : fit === 'hog' ? ['#2b2733', '#121016'] : ['#f2f2f2', '#c9ccd3'];
  const eye = (m: number) => {
    const cx = m * 42 + fx * (m === Math.sign(turn) ? 1.2 : .8); const open = clamp(1 - blink) * (face === 'wow' ? 1.25 : face === 'smirk' ? .7 : 1);
    return (
      <g transform={`translate(${cx},-6)`}>
        <ellipse cx={0} cy={0} rx={24} ry={17 * open + .5} fill="#fbf6ee" stroke="#2a150a" strokeWidth={3} />
        {open > .2 && <><circle cx={look[0] * 8} cy={look[1] * 5 + 1} r={10.5 * Math.min(1, open)} fill="#2a160b" /><circle cx={look[0] * 8 - 3} cy={look[1] * 5 - 3} r={3.4} fill="#fff" /></>}
        <path d={`M-28,${-20 - (face === 'wow' ? 14 : yell ? 8 : 0) + (m > 0 && face === 'smirk' ? -6 : 0)} Q0,${-34 - (face === 'wow' ? 14 : yell ? 8 : 0)} 28,${-22 - (face === 'wow' ? 14 : yell ? 8 : 0)}`} stroke="#1a0c05" strokeWidth={10} strokeLinecap="round" fill="none" />
      </g>
    );
  };
  // твисты на макушке
  const twists = Array.from({ length: 15 }, (_, i) => { const x = -84 + i * 12; const h = 52 + ((i * 37) % 23) - Math.abs(i - 7) * 2.4; const sw = Math.sin(t * 3 + i) * 2.5; return { x, h, sw }; });
  const armPose = (m: number) => {
    // плечо → локоть → кисть, одна цельная фигура (рукав + кисть)
    const sx = m * (118 * bw), sy = 214;
    let ex = sx + m * 18, ey = sy + 120, hx = sx + m * 10, hy = sy + 236;
    if (arms === 'up') { ex = sx + m * 70; ey = sy - 90; hx = sx + m * 90; hy = sy - 200; }
    if (arms === 'flex') { ex = sx + m * 110; ey = sy + 30; hx = sx + m * 90; hy = sy - 90; }
    if (arms === 'shush' && m < 0) { ex = sx - 10; ey = sy + 110; hx = -6; hy = 150; }
    if (arms === 'mic' && m > 0) { ex = sx + 30; ey = sy + 100; hx = 50; hy = 150; }
    const sleeve = fit === 'tank' ? SK[1] : top[0];
    return (
      <g key={m}>
        <path d={`M${sx},${sy} L${ex},${ey} L${hx},${hy}`} stroke="#2a150a" strokeWidth={(fit === 'tank' ? 62 : 70) * (1 - skinny * .3) + 8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M${sx},${sy} L${ex},${ey} L${hx},${hy}`} stroke={sleeve} strokeWidth={(fit === 'tank' ? 62 : 70) * (1 - skinny * .3)} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {fit === 'tank' && arms === 'flex' && <ellipse cx={(sx + ex) / 2 + m * 8} cy={(sy + ey) / 2 - 18} rx={34} ry={26} fill={SK[0]} opacity={.6} />}
        {!(arms === 'shush' && m < 0) && <g transform={`translate(${hx},${hy})`}>
          <circle r={30 * (1 - skinny * .2)} fill={`url(#${g('skin')})`} stroke="#2a150a" strokeWidth={4} />
          {arms === 'mic' && m > 0 && <g transform="rotate(-25)"><rect x={-9} y={-90} width={18} height={70} rx={6} fill="#222" /><circle cx={0} cy={-98} r={20} fill="#555" stroke="#111" strokeWidth={4} /></g>}
        </g>}
      </g>
    );
  };
  return (
    <g>
      <defs>
        <radialGradient id={g('skin')} gradientUnits="userSpaceOnUse" cx={-40} cy={-70} r={260}><stop offset="0" stopColor={SK[0]} /><stop offset=".45" stopColor={SK[1]} /><stop offset=".85" stopColor={SK[2]} /><stop offset="1" stopColor={SK[3]} /></radialGradient>
        <linearGradient id={g('top')} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={top[0]} /><stop offset="1" stopColor={top[1]} /></linearGradient>
        <linearGradient id={g('rim')} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9a0" /><stop offset=".35" stopColor="#ffd9a0" stopOpacity="0" /></linearGradient>
        <clipPath id={g('hc')}><path d={HEAD} /></clipPath>
      </defs>
      {/* тело */}
      <g transform={`translate(0,${br * .3})`}>
        {arms !== 'up' && arms !== 'flex' ? null : [-1, 1].map(armPose)}
        <path d={`M${-128 * bw},210 C${-170 * bw},260 ${-180 * bw},420 ${-160 * bw},560 L${160 * bw},560 C${180 * bw},420 ${170 * bw},260 ${128 * bw},210 C70,180 -70,180 ${-128 * bw},210 Z`} fill={fit === 'tank' ? `url(#${g('skin')})` : `url(#${g('top')})`} stroke="#2a150a" strokeWidth={6} />
        {fit === 'tank' && <>
          <path d={`M-70,196 C-80,300 -90,420 -96,560 L96,560 C90,420 80,300 70,196 C40,230 -40,230 -70,196 Z`} fill="#f4f4f4" stroke="#2a150a" strokeWidth={5} />
          {skinny < .5 && <g stroke="#cfd2d8" strokeWidth={5} fill="none"><path d="M-40,330 Q0,345 40,330" /><path d="M-36,400 Q0,412 36,400" /><path d="M0,300 L0,520" /></g>}
        </>}
        {fit === 'jacket' && <>
          <path d={`M${-128 * bw},212 C${-150 * bw},240 ${-160 * bw},270 ${-164 * bw},300 L-60,300 L-46,206 C-80,200 -110,204 ${-128 * bw},212 Z`} fill="#f4f1ea" />
          <path d={`M${128 * bw},212 C${150 * bw},240 ${160 * bw},270 ${164 * bw},300 L60,300 L46,206 C80,200 110,204 ${128 * bw},212 Z`} fill="#f4f1ea" />
          <path d="M0,214 L0,560" stroke="#7a0d14" strokeWidth={6} /><path d="M-36,206 L0,250 L36,206" stroke="#7a0d14" strokeWidth={6} fill="#1a1a1a" />
        </>}
        {fit === 'hog' && <><path d="M-62,198 L0,300 L62,198 Z" fill="#f2efe8" stroke="#2a150a" strokeWidth={4} /><path d="M-12,214 L12,214 L18,330 L0,350 L-18,330 Z" fill="#a3121c" stroke="#2a150a" strokeWidth={3} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M-16,${236 + i * 28} L16,${248 + i * 28}`} stroke="#e0b43a" strokeWidth={7} />)}<g transform="translate(-96,300)"><path d="M-26,-30 L26,-30 L26,10 Q0,34 -26,10 Z" fill="#a3121c" stroke="#e0b43a" strokeWidth={4} /></g></>}
        {fit === 'robe' && <><path d="M-60,200 L40,560" stroke="#163a5c" strokeWidth={8} /><path d="M-70,196 L0,260 L70,196" fill="#e9eef2" stroke="#163a5c" strokeWidth={5} /></>}
        {fit === 'harness' && <g stroke="#1d7a3a" strokeWidth={22} strokeLinecap="round" fill="none"><path d="M-80,210 L-60,520" /><path d="M80,210 L60,520" /><path d="M-90,400 L90,400" /></g>}
        {arms === 'up' || arms === 'flex' ? null : [-1, 1].map(armPose)}
        {/* шея */}
        <path d="M-40,120 L-44,206 C-20,222 20,222 44,206 L40,120 Z" fill={SK[2]} stroke="#2a150a" strokeWidth={5} />
      </g>
      {/* голова */}
      <g transform={`rotate(${tilt}) translate(0,${br})`}>
        {[-1, 1].map((m) => <g key={m}><ellipse cx={m * 112 + fx * .4} cy={10} rx={20} ry={32} fill={`url(#${g('skin')})`} stroke="#2a150a" strokeWidth={4} /><path d={`M${m * 112 + fx * .4},0 q${m * 6},10 0,22`} stroke={SK[3]} strokeWidth={4} fill="none" /></g>)}
        <path d={HEAD} fill={`url(#${g('skin')})`} stroke="#2a150a" strokeWidth={6} />
        <g clipPath={`url(#${g('hc')})`}>
          {/* фейд по бокам */}
          <path d="M-130,-150 L130,-150 L130,-40 C100,-70 60,-84 0,-86 C-60,-84 -100,-70 -130,-40 Z" fill="#1a0f08" opacity={.9} />
          {[-1, 1].map((m) => <rect key={m} x={m < 0 ? -130 : 90} y={-70} width={40} height={70} fill="#1a0f08" opacity={.35} />)}
          <path d={HEAD} fill="none" stroke={`url(#${g('rim')})`} strokeWidth={20} style={{ filter: 'blur(5px)' }} />
          <ellipse cx={0} cy={140} rx={120} ry={40} fill="#2a1208" opacity={.35} style={{ filter: 'blur(12px)' }} />
        </g>
        {/* твисты */}
        {twists.map(({ x, h, sw }, i) => <path key={i} d={`M${x - 7},-118 C${x - 10 + sw},${-118 - h * .5} ${x - 4 + sw},${-118 - h} ${x + 2 + sw},${-118 - h} C${x + 9 + sw},${-118 - h * .9} ${x + 8},${-118 - h * .4} ${x + 7},-118 Z`} fill={i % 2 ? '#1c110a' : '#26170d'} stroke="#0d0704" strokeWidth={2.5} />)}
        {phones && <g><path d="M-128,-10 C-128,-150 128,-150 128,-10" stroke="#111" strokeWidth={18} fill="none" />{[-1, 1].map((m) => <rect key={m} x={m * 128 - 22} y={-30} width={44} height={74} rx={16} fill="#222" stroke="#000" strokeWidth={4} />)}</g>}
        {eye(-1)}{eye(1)}
        <g transform={`translate(${fx * 1.1},0)`}>
          {/* нос */}
          <path d="M-8,14 C-12,30 -26,40 -24,52 C-20,62 -6,60 0,56 C6,60 20,62 24,52 C26,40 12,30 8,14" fill={SK[1]} stroke="#2a150a" strokeWidth={4} />
          <ellipse cx={-12} cy={52} rx={6} ry={4} fill="#2a150a" opacity={.6} /><ellipse cx={12} cy={52} rx={6} ry={4} fill="#2a150a" opacity={.6} />
          {/* усики */}
          <path d="M-26,74 Q0,66 26,74" stroke="#1a0f08" strokeWidth={5} fill="none" opacity={.55} />
          {/* рот */}
          {face === 'grin' && <g><path d="M-50,84 Q0,132 50,84 Q0,100 -50,84 Z" fill="#fff" stroke="#2a150a" strokeWidth={5} /><path d="M-50,84 Q0,132 50,84" fill="none" stroke="#2a150a" strokeWidth={5} /></g>}
          {face === 'smirk' && <path d="M-34,92 Q6,104 40,82" stroke="#2a150a" strokeWidth={6} strokeLinecap="round" fill="none" />}
          {face === 'shush' && <ellipse cx={0} cy={92} rx={14} ry={10} fill="#3a1510" stroke="#2a150a" strokeWidth={4} />}
          {yell && <g><path d={`M-46,82 Q0,${76} 46,82 Q40,${100 + 50 * talk} 0,${106 + 54 * talk} Q-40,${100 + 50 * talk} -46,82 Z`} fill="#2a0c0a" stroke="#2a150a" strokeWidth={5} />
            <path d="M-38,84 Q0,79 38,84 L35,96 Q0,92 -35,96 Z" fill="#fff" /></g>}
        </g>
      </g>
      {arms === 'shush' && <g transform={`translate(${fx * 1.1 - 6},${150 + br})`}><rect x={-9} y={-82} width={20} height={70} rx={10} fill={SK[1]} stroke="#2a150a" strokeWidth={4} /><circle r={30} fill={`url(#${g('skin')})`} stroke="#2a150a" strokeWidth={4} /></g>}
    </g>
  );
};
