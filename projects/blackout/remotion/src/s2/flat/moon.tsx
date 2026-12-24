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

// 2026-12-18 автор (ч.2 «Выход»): «фон можно получше, небо, луну — мы уже определили как лучше» — эталон неба = Запад (Shots.tsx KzWest):
// градиент к дымке у горизонта, Млечный путь, звёзды разной яркости с мерцанием, объёмные облака из шума с подсветкой луной, луна <Moon>.
// Рисуется в координатах кадра 1080×1000 с запасом по краям (для параллакса камеры). id — свой на сцену (фильтры SVG не должны пересекаться).
const hs = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Горизонтальная версия (src/wide): небо шире кадра. Вертикаль не меняется. */
export const SKYW = { on: false };
export const NightSky: React.FC<{ t: number; id?: string; moon?: [number, number]; h?: number; clouds?: number }> = ({ t, id = 'ns', moon = [810, 300], h = 1000, clouds = 1 }) => { const [mx, my] = moon; const wd = SKYW.on, X0 = wd ? -1700 : -500, SW = wd ? 4500 : 2100;
  return <g>
    <defs><linearGradient id={id + 'Sky'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050913" /><stop offset=".45" stopColor="#101a36" /><stop offset=".85" stopColor="#24305a" /><stop offset="1" stopColor="#3a4470" /></linearGradient>
      <radialGradient id={id + 'Halo'}><stop offset="0" stopColor="#e8eeff" stopOpacity=".5" /><stop offset=".18" stopColor="#b0c0f0" stopOpacity=".22" /><stop offset=".5" stopColor="#6a80c0" stopOpacity=".07" /><stop offset="1" stopColor="#6a80c0" stopOpacity="0" /></radialGradient>
      <filter id={id + 'Milk'}><feGaussianBlur stdDeviation="22" /></filter>
      <filter id={id + 'Cl'} x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".0032 .011" numOctaves={5} seed={31} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4.4 0 0 0 -2.25" result="a" /><feGaussianBlur in="a" stdDeviation={1.1} result="ab" />
        <feDiffuseLighting in="ab" surfaceScale={9} diffuseConstant={1.05} lightingColor="#9aa8d8" result="lit"><feDistantLight azimuth={-35} elevation={30} /></feDiffuseLighting>
        <feComposite in="lit" in2="ab" operator="in" result="c" /><feColorMatrix in="c" type="matrix" values=".55 0 0 0 .02  0 .58 0 0 .03  0 0 .7 0 .07  0 0 0 .85 0" /></filter>
      <linearGradient id={id + 'ClM'} x1="0" y1="0" x2="0" y2="1"><stop offset=".05" stopColor="#fff" stopOpacity="0" /><stop offset=".25" stopColor="#fff" stopOpacity=".9" /><stop offset=".6" stopColor="#fff" stopOpacity=".55" /><stop offset=".85" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <mask id={id + 'Mask'} maskUnits="userSpaceOnUse" x={X0} y="-400" width={SW} height={h + 400}><rect x={X0} y={-400} width={SW} height={h + 400} fill={`url(#${id}ClM)`} /></mask></defs>
    <rect x={X0} y={-400} width={SW} height={h + 400} fill={`url(#${id}Sky)`} />
    <path d="M-400,900 Q300,520 1500,-180 L1500,40 Q380,600 -400,1060Z" fill="#8a9ad8" opacity={.1} filter={`url(#${id}Milk)`} />
    {Array.from({ length: wd ? 620 : 300 }, (_, i) => { const x = (wd ? -1650 : -450) + hs(i) * (wd ? 4400 : 1980), y = -380 + hs(i + 50) * (h * .95 + 380); const big = hs(i + 11) > .94; const tw = .55 + .45 * Math.sin(t * (1.5 + hs(i) * 3) + i);
      return <g key={i}><circle cx={x} cy={y} r={big ? 2.2 : .6 + hs(i + 9) * 1.1} fill={hs(i + 4) > .82 ? '#ffe8d0' : '#e8eeff'} opacity={(big ? .9 : .35 + hs(i + 2) * .35) * tw} />
        {big && <path d={`M${x - 7},${y} L${x + 7},${y} M${x},${y - 7} L${x},${y + 7}`} stroke="#e8eeff" strokeWidth={.8} opacity={.5 * tw} />}</g>; })}
    <circle cx={mx} cy={my} r={420} fill={`url(#${id}Halo)`} />
    <Moon x={mx} y={my} r={50} halo={false} />
    {clouds > 0 && <g mask={`url(#${id}Mask)`} opacity={clouds}><g transform={`translate(${-t * 6},0)`}><rect x={X0} y={-400} width={SW + 100} height={h + 400} filter={`url(#${id}Cl)`} /></g></g>}
  </g>; };
