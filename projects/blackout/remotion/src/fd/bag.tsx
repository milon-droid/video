// Рюкзаки (2026-12-13): «рюкзак как блок из майнкрафта», потом «у всех одинаковые». Рисованные, в стиле героев (контур + одна тень),
// 4 вида: 0 — городской с карманом, 1 — ранец с жёсткой крышкой и светоотражателем, 2 — спортивный с полосами, 3 — мешок на шнурке.
// Единицы: высота ≈ 240, низ в 0, центр x = 0.
import React from 'react';
import { Sprite3, V3 } from './room3';
const sh = (c: string, k: number) => { const n = parseInt(c.slice(1), 16); const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
const OUT = '#1A1418';
export const Backpack: React.FC<{ c?: string; kind?: number; lean?: number; c2?: string }> = ({ c = '#2A4A7A', kind = 0, lean = 0, c2 = '#F4C542' }) => { const d = sh(c, .7), l = sh(c, 1.25);
  const sw = 5, zip = <path d="M0,0" />;
  return <g transform={`rotate(${lean}) translate(0,-240)`}>
    <ellipse cx={6} cy={240} rx={100} ry={13} fill="#000" opacity={.28} />
    {kind === 0 && <g>
      <path d="M-26,10 Q0,-22 26,10" stroke={OUT} strokeWidth={14} fill="none" strokeLinecap="round" /><path d="M-26,10 Q0,-22 26,10" stroke={d} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M-82,40 Q-84,6 -40,4 L40,4 Q84,6 82,40 L90,206 Q90,238 56,238 L-56,238 Q-90,238 -90,206Z" fill={c} stroke={OUT} strokeWidth={sw} />
      <path d="M40,4 Q84,6 82,40 L90,206 Q90,238 56,238 L40,238 Q66,230 66,200 L60,40 Q60,12 40,4Z" fill={d} />
      <path d="M-62,40 Q-40,22 -10,20" stroke={l} strokeWidth={6} fill="none" strokeLinecap="round" opacity={.8} />
      <path d="M-74,46 Q0,32 74,46" stroke={OUT} strokeWidth={3} fill="none" />
      <path d="M-60,124 Q-62,110 -44,108 L44,108 Q62,110 60,124 L62,206 Q62,222 46,222 L-46,222 Q-62,222 -62,206Z" fill={d} stroke={OUT} strokeWidth={4} />
      <path d="M-58,128 L58,128" stroke={OUT} strokeWidth={3} /><rect x={-46} y={128} width={8} height={20} rx={3} fill="#D8D8DC" stroke={OUT} strokeWidth={2} />
      <circle cx={-30} cy={78} r={12} fill={c2} stroke={OUT} strokeWidth={3} /></g>}
    {kind === 1 && <g>{/* ранец: прямоугольный, крышка-клапан, светоотражатель, застёжки */}
      <rect x={-84} y={20} width={168} height={218} rx={22} fill={c} stroke={OUT} strokeWidth={sw} /><rect x={50} y={24} width={30} height={210} rx={14} fill={d} />
      <path d="M-84,40 Q-84,20 -62,20 L62,20 Q84,20 84,40 L84,120 Q0,140 -84,120Z" fill={l} stroke={OUT} strokeWidth={sw} />
      <rect x={-30} y={150} width={60} height={34} rx={6} fill="#F4F4F0" stroke={OUT} strokeWidth={3} /><rect x={-24} y={156} width={48} height={22} rx={4} fill="#E8F060" opacity={.9} />
      {[-50, 50].map(x => <g key={x}><rect x={x - 7} y={96} width={14} height={50} rx={4} fill={OUT} /><rect x={x - 10} y={136} width={20} height={14} rx={3} fill="#C8C8CC" stroke={OUT} strokeWidth={2} /></g>)}
      <path d="M-60,34 L40,34" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={.5} /><path d="M-20,8 Q0,-10 20,8" stroke={OUT} strokeWidth={10} fill="none" /></g>}
    {kind === 2 && <g>{/* спортивный: узкий верх, логотип-полосы, сетка */}
      <path d="M-20,12 Q0,-18 20,12" stroke={OUT} strokeWidth={10} fill="none" />
      <path d="M-70,30 Q-72,8 -36,8 L36,8 Q72,8 70,30 L84,214 Q84,238 58,238 L-58,238 Q-84,238 -84,214Z" fill={c} stroke={OUT} strokeWidth={sw} />
      <path d="M36,8 Q72,8 70,30 L84,214 Q84,238 58,238 L50,238 Q66,228 62,200 L52,30 Q50,12 36,8Z" fill={d} />
      {[0, 1, 2].map(k => <path key={k} d={`M-70,${120 + k * 22} L70,${100 + k * 22}`} stroke={k === 1 ? c2 : '#F4F4F4'} strokeWidth={9} />)}
      <path d="M-64,170 L-50,236 M-40,170 L-30,236 M-16,170 L-10,236" stroke={OUT} strokeWidth={2} opacity={.4} /><path d="M-50,30 Q-30,18 0,16" stroke={l} strokeWidth={6} fill="none" strokeLinecap="round" opacity={.7} /></g>}
    {kind === 3 && <g>{/* мешок на шнурке */}
      <path d="M-70,40 Q-90,140 -78,232 Q0,246 78,232 Q90,140 70,40 Q0,52 -70,40Z" fill={c} stroke={OUT} strokeWidth={sw} />
      <path d="M-70,40 Q-50,28 -30,40 Q-10,28 10,40 Q30,28 50,40 Q60,30 70,40" stroke={OUT} strokeWidth={4} fill={d} />
      <path d="M-66,44 L-86,236 M66,44 L86,236" stroke={OUT} strokeWidth={5} /><circle cx={-86} cy={236} r={7} fill={c2} stroke={OUT} strokeWidth={2} /><circle cx={86} cy={236} r={7} fill={c2} stroke={OUT} strokeWidth={2} />
      <circle cx={0} cy={140} r={34} fill={c2} stroke={OUT} strokeWidth={4} /><path d="M-16,140 L-4,152 L18,126" stroke={OUT} strokeWidth={6} fill="none" /><path d="M50,70 Q60,140 52,210" stroke={d} strokeWidth={14} fill="none" opacity={.7} /></g>}
  </g>; };
// в мире: стоит на полу/стуле, h — высота в метрах
export const bagS = (at: V3, c = '#2A4A7A', h = .42, o: { kind?: number; lean?: number; layer?: number; c2?: string } = {}): Sprite3 => ({ k: 's', at, h, layer: o.layer,
  node: (ppm: number, x: number, y: number) => { const s = ppm * h / 240; return <g transform={`translate(${x},${y}) scale(${s})`}><Backpack c={c} kind={o.kind} lean={o.lean} c2={o.c2} /></g>; } } as any);
