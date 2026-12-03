// «Блэкаут» с.1 v8 — картинки города от пользователя (решение 2026-12-03: «момент, когда свет гас по очереди на КБТУ,
// гостинице „Казахстан“ и храме, вышел культовым»; «дом до этого был показан круче»). Подгрузка без мерцания,
// 2.5D-движение (наезд + сдвиг + лёгкий поворот), свет гаснет: мигание → щелчок → темнота; для панорамы — волна с запада.
import React, { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { clamp, ease, io, lerp, noise } from '../anim';

const loaded = new Set<string>();
export const usePlates = (srcs: string[]) => {
  const [h] = useState(() => srcs.every(s => loaded.has(s)) ? null : delayRender('plates ' + srcs.join(',')));
  useEffect(() => { if (h == null) return; Promise.all(srcs.map(s => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { loaded.add(s); r(0); }; i.src = staticFile('v6/' + s); }))).then(() => continueRender(h)); }, []);
};
export const PImg: React.FC<{ src: string; w?: number; h?: number; o?: number; x?: number; y?: number; mask?: string }> = ({ src, w = 1080, h = 1920, o = 1, x = 0, y = 0, mask }) =>
  <image href={staticFile('v6/' + src)} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" opacity={o} mask={mask} />;

// мигание перед отключением: 1 — свет есть, 0 — нет; at — момент щелчка
export const flick = (t: number, at: number, seed = 1) => {
  if (t >= at) return 0; if (t < at - .55) return 1;
  const k = (at - t) / .55; const n = noise('fl' + seed, t, 30); return n > .15 - k * .6 ? 1 : .25;
};

// камера по картинке: z — масштаб, (px,py) — точка в долях кадра, на которую смотрим, r — поворот
export const Cam: React.FC<{ z: number; px?: number; py?: number; r?: number; children: React.ReactNode }> = ({ z, px = .5, py = .5, r = 0, children }) => (
  <g transform={`translate(540,960) rotate(${r}) scale(${z}) translate(${-px * 1080},${-py * 1920})`}>{children}</g>);

// ориентир: свет есть → гаснет (lit сверху с прозрачностью)
export const Landmark: React.FC<{ lit: string; dark: string; on: number }> = ({ lit, dark, on }) => (<g>
  <PImg src={dark} /><PImg src={lit} o={on} /></g>);

// панорама: волна тьмы слева направо (k 0…1), край волны мигает
export const WaveCity: React.FC<{ lit: string; dark: string; k: number; t: number; id: string }> = ({ lit, dark, k, t, id }) => {
  const x = lerp(-.15, 1.15, k);
  return (<g><defs><linearGradient id={id + 'g'} x1="0" x2="1">
    <stop offset={clamp(x - .06)} stopColor="#000" /><stop offset={clamp(x)} stopColor="#fff" stopOpacity={.6 + .4 * Math.abs(noise('wv', t, 18))} /><stop offset={clamp(x + .04)} stopColor="#fff" />
  </linearGradient><mask id={id}><rect width={1080} height={1920} fill={`url(#${id}g)`} /></mask></defs>
    <PImg src={dark} /><PImg src={lit} mask={`url(#${id})`} /></g>);
};

// стая ворон: сотни птиц, три плана (близкие крупные пролетают мимо камеры), машут крыльями, летят на юг (к горам, вглубь кадра)
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const Flock: React.FC<{ t: number; n?: number; t0?: number; dx?: number; dy?: number; color?: string }> = ({ t, n = 260, t0 = 0, dx = 1, dy = -.35, color = '#07070c' }) => (<g fill={color}>
  {Array.from({ length: n }, (_, i) => {
    const d = hash(i * 3.1); const near = d > .93, mid = d > .7; const s = near ? lerp(2.2, 3.4, hash(i)) : mid ? lerp(.8, 1.3, hash(i + 9)) : lerp(.28, .55, hash(i + 5));
    const sp = near ? 900 : mid ? 340 : 150; const tt = t - t0 - hash(i * 7) * 4.2; if (tt < 0) return null;
    // поток: широкая лента, в центре гуще
    const lane = (hash(i * 1.7) - .5) * (near ? 1600 : 900) * (1 - .4 * Math.abs(hash(i * 5.5) - .5));
    const x = -260 + tt * sp * dx + noise('cx' + i, t, .4) * 40, y = 820 + lane + tt * sp * dy + noise('cy' + i, t, .5) * 30;
    if (x > 1400 || y < -300) return null;
    const fl = Math.sin(t * (near ? 9 : 13) + i * 2.3);
    return <g key={i} transform={`translate(${x},${y}) scale(${s})`}>
      <path d={`M-24,${-fl * 12} Q-12,${-6 - fl * 4} 0,0 Q12,${-6 - fl * 4} 24,${-fl * 12} Q12,${-1 - fl * 2} 0,6 Q-12,${-1 - fl * 2} -24,${-fl * 12}Z`} />
      <path d="M0,-3 L10,-1 L0,4Z" /><path d="M-2,3 L-10,8 L-4,8Z" /></g>;
  })}</g>);

// мягкое отключение: короткое «подмигивание», потом свет уходит за ~0,45 с (без резкого щелчка в кадре)
export const softOff = (t: number, off: number) => { const dip = t > off - .42 && t < off - .3 ? .55 : t > off - .2 && t < off - .14 ? .75 : 1; return clamp(1 - (t - off) / .45) * dip; };
// районы гаснут по очереди: n вертикальных полос с мягкими краями, слева направо, шаг step
export const Districts: React.FC<{ lit: string; dark: string; t: number; t0: number; step?: number; n?: number; id: string }> = ({ lit, dark, t, t0, step = .45, n = 6, id }) => {
  const w = 1080 / n;
  return (<g><defs><filter id={id + 'b'}><feGaussianBlur stdDeviation={28} /></filter>
    <mask id={id}><g filter={`url(#${id}b)`}>{Array.from({ length: n }, (_, i) => { const off = t0 + i * step; const o = softOff(t, off); return <rect key={i} x={i * w - 4} y={-200} width={w + 8} height={2400} fill="#fff" opacity={o} />; })}</g></mask></defs>
    <PImg src={dark} /><PImg src={lit} mask={`url(#${id})`} /></g>);
};
