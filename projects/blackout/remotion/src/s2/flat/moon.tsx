import React from 'react';
// 2026-12-18 автор: «луна одинаковая для всех городов» — одна луна серии (моря, кратеры со светлым краем, лучи, тень по краю).
// Ставить только через <Moon>, своих кругов-лун в сценах не рисовать. r — радиус в пикселях сцены, dim — 0..1 (засветка).
export const Moon: React.FC<{ x: number; y: number; r?: number; dim?: number; halo?: boolean }> = ({ x, y, r = 50, dim = 0, halo = true }) => <g transform={`translate(${x},${y}) scale(${r / 58})`} opacity={1 - .3 * dim}>
  <defs><radialGradient id="mnG" cx=".4" cy=".38" r=".7"><stop offset="0" stopColor="#fbfaf2" /><stop offset=".7" stopColor="#d8d6cc" /><stop offset="1" stopColor="#a8a69e" /></radialGradient>
    <radialGradient id="mnHalo"><stop offset=".3" stopColor="#dfe6ff" stopOpacity=".35" /><stop offset="1" stopColor="#dfe6ff" stopOpacity="0" /></radialGradient>
    <clipPath id="mnC"><circle r={58} /></clipPath></defs>
  {halo && <circle r={dim ? 120 : 190} fill="url(#mnHalo)" />}
  <circle r={58} fill="url(#mnG)" />
  <g clipPath="url(#mnC)">
    {[[-18, -14, 20, 15, -20], [10, -26, 14, 10, 15], [16, 6, 18, 13, 30], [-24, 18, 12, 9, 0], [-4, 4, 9, 7, 10]].map(([cx, cy, rx, ry, a], i) => <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${a} ${cx} ${cy})`} fill="#8e8c86" opacity={.45} />)}
    {[[30, 30, 5], [-34, -30, 4], [2, 36, 6], [38, -8, 3], [-10, -40, 3], [-40, 4, 4]].map(([cx, cy, cr], i) => <g key={i}><circle cx={cx} cy={cy} r={cr} fill="#9a988f" opacity={.6} /><circle cx={cx - cr * .3} cy={cy - cr * .3} r={cr * .7} fill="#e8e6dc" opacity={.5} /></g>)}
    <path d="M24,-36 L40,-60 M24,-36 L52,-20" stroke="#f4f2ea" strokeWidth={1.5} opacity={.5} />
    <circle cx={34} cy={6} r={66} fill="#0a0c18" opacity={.5} />
  </g></g>;
