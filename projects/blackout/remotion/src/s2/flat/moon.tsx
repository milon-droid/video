import React from 'react';
// 2026-12-18 автор: «луна одинаковая для всех городов»; «в Астане что было ранее луна, была лучшая» — эталон: полная холодная луна
// Астаны (градиент, мягкие моря, большой ореол). Ставить только через <Moon>, своих кругов-лун в сценах не рисовать.
export const Moon: React.FC<{ x: number; y: number; r?: number; dim?: number; halo?: boolean }> = ({ x, y, r = 44, dim = 0, halo = true }) => <g transform={`translate(${x},${y}) scale(${r / 44})`} opacity={1 - .3 * dim}>
  <defs><radialGradient id="mnHalo"><stop offset="0" stopColor="#dfe8ff" stopOpacity=".55" /><stop offset=".25" stopColor="#9ab0e8" stopOpacity=".22" /><stop offset="1" stopColor="#5a70b0" stopOpacity="0" /></radialGradient>
    <radialGradient id="mnG" cx=".4" cy=".38" r=".7"><stop offset="0" stopColor="#fbfcff" /><stop offset=".7" stopColor="#dfe4ee" /><stop offset="1" stopColor="#b8c0d0" /></radialGradient></defs>
  {halo && <circle r={dim ? 200 : 340} fill="url(#mnHalo)" />}
  <circle r={44} fill="url(#mnG)" />
  {[[-12, -8, 9], [14, 6, 7], [-4, 16, 6], [18, -14, 4], [-20, 10, 4]].map(([dx, dy, rr], i) => <circle key={i} cx={dx} cy={dy} r={rr} fill="#aab4c8" opacity={.35} />)}
</g>;
