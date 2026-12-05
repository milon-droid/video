// «Блэкаут» v10 — реквизит с объёмом (отзыв «доширак и вилка как ребёнок рисовал»): 2–3 тона, обод-эллипс, внутренняя стенка,
// лапша линиями, вилка с зубцами, этикетка, контактная тень. Без реалистичных текстур.
import React, { useId } from 'react';
import { mix } from '../anim';

// стакан лапши: (0,0) — центр обода; высота 240 при k=1. a — рябь бульона (гул), fork — вилка, steam — пар
export const NoodleCup: React.FC<{ t: number; k?: number; a?: number; fork?: boolean; steam?: boolean; dk?: (c: string) => string; label?: boolean }> = ({ t, k = 1, a = 0, fork = true, steam = true, dk = c => c, label = true }) => {
  const id = useId().replace(/:/g, ''); const RX = 150, RY = 42, H = 240, BX = 112, BY = 30;
  const shake = Math.sin(t * 70) * 3 * a;
  return (<g transform={`scale(${k})`}>
    <defs>
      <linearGradient id={id + 'b'} x1="0" x2="1"><stop offset="0" stopColor={dk('#e0303a')} /><stop offset=".45" stopColor={dk('#c8202c')} /><stop offset="1" stopColor={dk('#7e1218')} /></linearGradient>
      <linearGradient id={id + 'y'} x1="0" x2="1"><stop offset="0" stopColor={dk('#ffe27a')} /><stop offset=".5" stopColor={dk('#f5c83a')} /><stop offset="1" stopColor={dk('#b8901e')} /></linearGradient>
      <radialGradient id={id + 'br'} cx=".45" cy=".4" r=".6"><stop offset="0" stopColor={dk('#f0c060')} /><stop offset="1" stopColor={dk('#b8782a')} /></radialGradient>
      <clipPath id={id + 'c'}><ellipse cx={0} cy={0} rx={RX - 10} ry={RY - 7} /></clipPath>
    </defs>
    {/* контактная тень */}
    <ellipse cx={8} cy={H + 6} rx={BX + 34} ry={BY * .7} fill="#000" opacity={.32} />
    {/* корпус: конус, низ — дуга */}
    <path d={`M${-RX},0 L${-BX},${H} A${BX},${BY} 0 0 0 ${BX},${H} L${RX},0Z`} fill={`url(#${id}b)`} />
    {/* этикетка-полоса по изгибу */}
    {label && <g><path d={`M${-RX + 12},70 A${RX - 12},${RY} 0 0 0 ${RX - 12},70 L${RX - 22},150 A${RX - 22},${RY - 4} 0 0 1 ${-RX + 22},150Z`} fill={`url(#${id}y)`} />
      {/* v11: надпись по дуге стакана (как этикетка на цилиндре), не прямая */}
      <path id={id + 'arc'} d={`M${-RX + 22},120 A${RX - 22},${RY - 2} 0 0 0 ${RX - 22},120`} fill="none" />
      <text fontFamily="Unb" fontWeight={900} fontSize={34} fill={dk('#8a1016')} letterSpacing={1}><textPath href={`#${id}arc`} startOffset="50%" textAnchor="middle">ДОШИРАК</textPath></text>
      <path d={`M${-RX + 18},78 A${RX - 18},${RY} 0 0 0 ${RX - 18},78`} fill="none" stroke="#fff" strokeWidth={3} opacity={.35} /></g>}
    <path d={`M${-RX + 20},20 L${-BX + 14},${H - 10}`} stroke="#fff" strokeWidth={10} opacity={.13} strokeLinecap="round" />
    {/* обод: губа, внутренняя стенка, бульон ниже края */}
    <ellipse cx={0} cy={0} rx={RX} ry={RY} fill={dk('#f4efe6')} />
    <ellipse cx={0} cy={0} rx={RX - 10} ry={RY - 7} fill={dk('#d8d0c2')} />
    <g clipPath={`url(#${id}c)`}>
      <ellipse cx={0} cy={16} rx={RX - 12} ry={RY - 8} fill={`url(#${id}br)`} />
      {/* лапша — волнистые нити */}
      {Array.from({ length: 9 }, (_, i) => { const y = 2 + i * 6, x0 = -120 + (i % 3) * 14; const w = (j: number) => Math.sin(j * 1.3 + i * 2 + t * 2 * a) * 6;
        return <path key={i} d={`M${x0},${y + w(0)} ` + Array.from({ length: 8 }, (_, j) => `Q${x0 + j * 30 + 15},${y + w(j) - 9} ${x0 + j * 30 + 30},${y + w(j + 1)}`).join(' ')} fill="none" stroke={dk(i % 2 ? '#f7e2a0' : '#eed08a')} strokeWidth={5} strokeLinecap="round" />; })}
      {[[-60, 14, '#4caf50'], [30, 6, '#4caf50'], [70, 22, '#ff8a3a'], [-20, 26, '#ff8a3a'], [95, 8, '#4caf50']].map(([x, y, c], i) => <rect key={i} x={x as number} y={y as number} width={12} height={6} rx={2} fill={dk(c as string)} transform={`rotate(${i * 37} ${x} ${y})`} />)}
      {/* рябь от гула */}
      {a > 0 && [0, 1, 2, 3].map(i => { const r = ((t * 1.4 + i / 4) % 1); return <ellipse key={i} cx={0} cy={16} rx={r * 130} ry={r * 32} fill="none" stroke="#fff4cc" strokeWidth={2.5} opacity={(1 - r) * a * .9} />; })}
      <ellipse cx={0} cy={-8} rx={RX - 10} ry={14} fill="#000" opacity={.18} />
    </g>
    <ellipse cx={0} cy={0} rx={RX} ry={RY} fill="none" stroke={dk('#fffaf0')} strokeWidth={4} />
    {/* вилка: ручка из стакана вверх-вправо, зубцы в лапше (видна шейка) */}
    {/* V4: вилка перерисована — пластиковая, тонкая ручка со скруглённым концом, шейка расширяется к голове, 4 зубца утоплены в лапше */}
    {fork && <g transform={`translate(26,10) rotate(${24 + shake})`}>
      <path d="M-7,-252 Q0,-262 7,-252 L4.5,-92 Q5,-62 14,-36 L14,-4 L-14,-4 L-14,-36 Q-5,-62 -4.5,-92Z" fill={dk('#eee8da')} />
      <path d="M7,-252 L4.5,-92 Q5,-62 14,-36 L14,-4 L8,-4 L8,-34 Q1,-62 1.5,-92 L3,-250Z" fill={dk('#cbc2ad')} />
      <path d="M-3.5,-246 L-2,-98" stroke="#fff" strokeWidth={2.5} opacity={.7} strokeLinecap="round" />
      <path d="M-9,-46 Q-3,-56 0,-70" stroke="#fff" strokeWidth={2} opacity={.45} fill="none" />
      {[-12, -4.5, 3, 10.5].map((x, i) => <rect key={i} x={x - .5} y={-6} width={4.5} height={30} rx={2.2} fill={dk(i === 3 ? '#cbc2ad' : '#e6dfcf')} opacity={.6} />)}
      <path d="M-22,-10 Q-6,-26 4,-14 Q14,-2 22,-16" stroke={dk('#f2d890')} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M-22,-10 Q-6,-26 4,-14" stroke={dk('#fff1c4')} strokeWidth={2} fill="none" strokeLinecap="round" opacity={.7} />
    </g>}
    {steam && [0, 1, 2].map(i => { const p = (t * .35 + i / 3) % 1; return <path key={i} d={`M${-40 + i * 40},${-20 - p * 160} q14,-20 0,-40 q-14,-20 0,-40`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={.22 * Math.sin(p * Math.PI)} />; })}
  </g>);
};

// v11: дым/пар рваными струйками (отзыв «дым слишком круглый»): каждая струйка — изогнутая линия, расширяется и тает кверху,
// колышется шумом; рисуется сегментами с убывающей непрозрачностью, слегка размыта
export const Wisps: React.FC<{ t: number; x: number; y: number; n?: number; h?: number; w?: number; col?: string; o?: number; speed?: number; seed?: number }> = ({ t, x, y, n = 3, h = 200, w = 10, col = '#fff', o = .35, speed = .5, seed = 0 }) => (
  <g style={{ filter: 'blur(2.5px)' }}>{Array.from({ length: n }, (_, i) => { const ph = ((t * speed + i / n + seed * .37) % 1); const segs = 9;
    const P = Array.from({ length: segs + 1 }, (_, j) => { const q = j / segs, yy = -q * h * (.55 + ph * .9); const sway = Math.sin(t * 2.2 + i * 2.1 + q * 5 + seed) * (6 + q * 34) + Math.sin(t * 1.1 + q * 9 + i) * q * 18;
      return [x + (i - (n - 1) / 2) * w * 1.6 + sway, y + yy] as [number, number]; });
    const fade = Math.sin(ph * Math.PI);
    return <g key={i}>{P.slice(0, -1).map((p, j) => { const q = j / segs; return <path key={j} d={`M${p[0]},${p[1]} L${P[j + 1][0]},${P[j + 1][1]}`} stroke={col} strokeWidth={w * (1 + q * 2.4)} strokeLinecap="round" opacity={o * fade * (1 - q) * (j === 0 ? .6 : 1)} />; })}</g>; })}</g>);
