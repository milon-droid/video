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
// v10: точка взгляда ограничена так, чтобы картинка всегда закрывала кадр (отзыв «видны чёрные края»); запас — на поворот r
export const Cam: React.FC<{ z: number; px?: number; py?: number; r?: number; children: React.ReactNode }> = ({ z, px = .5, py = .5, r = 0, children }) => {
  const m = Math.abs(r) * .02 + .004; const z2 = Math.max(z, 1 + 2 * m); const hx = .5 / z2 + m, hy = .5 / z2 + m;
  const cx = clamp(px, hx, 1 - hx), cy = clamp(py, hy, 1 - hy);
  return <g transform={`translate(540,960) rotate(${r}) scale(${z2}) translate(${-cx * 1080},${-cy * 1920})`}>{children}</g>; };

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
const birdAt = (i: number, t: number, t0: number, dx: number, dy: number) => {
  const d = hash(i * 3.1); const near = d > .93, mid = d > .7; const s = near ? lerp(2.2, 3.4, hash(i)) : mid ? lerp(.8, 1.3, hash(i + 9)) : lerp(.28, .55, hash(i + 5));
  const sp = near ? 900 : mid ? 340 : 150; const tt = t - t0 - hash(i * 7) * 4.2; if (tt < 0) return null;
  const lane = (hash(i * 1.7) - .5) * (near ? 1600 : 900) * (1 - .4 * Math.abs(hash(i * 5.5) - .5));
  const x = -260 + tt * sp * dx + noise('cx' + i, t, .4) * 40, y = 820 + lane + tt * sp * dy + noise('cy' + i, t, .5) * 30;
  if (x > 1400 || y < -300) return null; return { x, y, s, near, mid };
};
const wing = (fl: number) => `M-24,${-fl * 12} Q-12,${-6 - fl * 4} 0,0 Q12,${-6 - fl * 4} 24,${-fl * 12} Q12,${-1 - fl * 2} 0,6 Q-12,${-1 - fl * 2} -24,${-fl * 12}Z`;
// v11: птиц меньше, силуэты разные (ворона машет, планирует, закладывает вираж), у каждой своя частота и фаза взмаха
const crowBody = 'M0,-3 L12,-1 L0,4Z', crowTail = 'M-2,3 L-12,9 L-5,9Z';
const wingK = (i: number, t: number) => { const ty = Math.floor(hash(i * 2.2) * 3); const f = lerp(7, 14, hash(i * 4.4)); const ph = hash(i * 9.1) * 6.28;
  const glide = ty === 1 && Math.sin(t * .9 + ph) > .1; return { ty, fl: glide ? .15 + .05 * Math.sin(t * 3 + ph) : Math.sin(t * f + ph) }; };
export const Flock: React.FC<{ t: number; n?: number; t0?: number; dx?: number; dy?: number; color?: string }> = ({ t, n = 260, t0 = 0, dx = 1, dy = -.35, color = '#07070c' }) => (<g fill={color}>
  {Array.from({ length: n }, (_, i) => { const b = birdAt(i, t, t0, dx, dy); if (!b) return null; const { ty, fl } = wingK(i, t);
    const bank = ty === 2 ? Math.sin(t * 1.3 + i) * 22 : (hash(i * 3.3) - .5) * 14; const sx = ty === 1 ? 1.25 : 1;
    return <g key={i} transform={`translate(${b.x},${b.y}) rotate(${bank}) scale(${b.s * sx},${b.s})`}><path d={wing(fl)} /><path d={crowBody} /><path d={crowTail} /></g>;
  })}</g>);
// v10: тени птиц скользят по фасаду и улице (умножение: на светлой стене видны, на тёмном небе почти нет)
export const FlockShadows: React.FC<{ t: number; n?: number; t0?: number; dx?: number; dy?: number; ox?: number; oy?: number }> = ({ t, n = 260, t0 = 0, dx = 1, dy = -.35, ox = 130, oy = 420 }) => (<g fill="#2a1a0c" opacity={.34} style={{ mixBlendMode: 'multiply', filter: 'blur(3px)' } as any}>
  {Array.from({ length: n }, (_, i) => { const b = birdAt(i, t, t0, dx, dy); if (!b || !b.mid) return null; const { fl } = wingK(i, t);
    return <g key={i} transform={`translate(${b.x + ox},${b.y + oy}) scale(${b.s * 1.15},${b.s * .8})`}><path d={wing(fl)} /></g>; })}</g>);
// v10: качающаяся тень дерева на стене (ветка из-за кадра справа)
export const TreeShadow: React.FC<{ t: number; x: number; y: number; s?: number }> = ({ t, x, y, s = 1 }) => {
  const a = 2.6 * Math.sin(t * 1.25) + .9 * Math.sin(t * 3.1 + 1); const leaf = (lx: number, ly: number, r: number, k: number) => <g key={lx + '-' + ly} transform={`translate(${lx},${ly}) rotate(${k * 40 + Math.sin(t * 4 + k) * 8})`}>
    <path d={`M0,0 Q${r * .7},${-r * .5} ${r * .9},${-r * 1.3} Q${r * .2},${-r * .9} 0,${-r * 1.6} Q${-r * .2},${-r * .9} ${-r * .9},${-r * 1.3} Q${-r * .7},${-r * .5} 0,0Z`} /></g>;
  return (<g transform={`translate(${x},${y}) scale(${s}) rotate(${a})`} fill="#3a2410" stroke="#3a2410" opacity={.3} style={{ mixBlendMode: 'multiply', filter: 'blur(2.5px)' } as any}>
    <path d="M40,-20 Q-60,80 -150,180 Q-200,240 -230,330" fill="none" strokeWidth={14} strokeLinecap="round" />
    <path d="M-60,80 Q-120,70 -180,40 M-120,150 Q-100,220 -60,260 M-180,230 Q-240,220 -280,250 M-200,290 Q-170,340 -150,380" fill="none" strokeWidth={7} strokeLinecap="round" />
    {[[-180, 40, 30, 1], [-200, 70, 26, 2], [-150, 30, 24, 3], [-60, 265, 30, 4], [-40, 240, 24, 5], [-285, 255, 28, 6], [-260, 280, 24, 7], [-150, 385, 30, 8], [-130, 400, 22, 9], [-110, 120, 22, 10], [-230, 330, 26, 11], [-250, 360, 22, 12]].map(([lx, ly, r, k]) => leaf(lx, ly, r, k))}
  </g>); };

// мягкое отключение: короткое «подмигивание», потом свет уходит за ~0,45 с (без резкого щелчка в кадре)
export const softOff = (t: number, off: number) => { const dip = t > off - .42 && t < off - .3 ? .55 : t > off - .2 && t < off - .14 ? .75 : 1; return clamp(1 - (t - off) / .45) * dip; };
// районы гаснут по очереди: n вертикальных полос с мягкими краями, слева направо, шаг step
export const Districts: React.FC<{ lit: string; dark: string; t: number; t0: number; step?: number; n?: number; id: string }> = ({ lit, dark, t, t0, step = .45, n = 6, id }) => {
  const w = 1080 / n;
  return (<g><defs><filter id={id + 'b'}><feGaussianBlur stdDeviation={28} /></filter>
    <mask id={id}><g filter={`url(#${id}b)`}>{Array.from({ length: n }, (_, i) => { const off = t0 + i * step; const o = softOff(t, off); return <rect key={i} x={i * w - 4} y={-200} width={w + 8} height={2400} fill="#fff" opacity={o} />; })}</g></mask></defs>
    <PImg src={dark} /><PImg src={lit} mask={`url(#${id})`} /></g>);
};

// V7b: «чтобы флаг от ветра шевелился» (КБТУ): нарисованный флаг закрашен небом, поверх — тот же флаг полосками, полоски колышутся волной от древка к краю
// (флаг на картинке смотрит влево: древко x≈581, край x≈486, y 436–520 в координатах кадра 1080×1920); свет/тьма — как у Landmark (on)
export const WavingFlag: React.FC<{ lit: string; dark: string; on: number; t: number; id: string; box?: [number, number, number, number]; amp?: number }> =
  ({ lit, dark, on, t, id, box = [483, 434, 578, 522], amp = 1 }) => {
  const [x0, y0, x1, y1] = box, S = 40, N = 24; /* V7b-2: без полосок — карта смещения (синус вдоль флага) в feDisplacementMap, швов нет */
  const stops = Array.from({ length: N + 1 }, (_, i) => { const u = 1 - i / N; /* x0 = край (u=1), x1 = древко (u=0) */
    const ph = t * 7.5 - u * 5.2, dy = amp * (u * 7 * Math.sin(ph) + u * u * 3 * Math.sin(t * 3.1)); /* V7d: amp — порыв от самолёта */ const g = Math.round(255 * clamp(.5 + dy / S));
    return `<stop offset="${(i / N).toFixed(3)}" stop-color="rgb(128,${g},128)"/>`; }).join('');
  const map = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" preserveAspectRatio="none"><defs><linearGradient id="g">${stops}</linearGradient></defs><rect width="100" height="100" fill="url(#g)"/></svg>`);
  const img = (src: string, dy: number, o = 1) => <image href={staticFile('v6/' + src)} x={0} y={dy} width={1080} height={1920} preserveAspectRatio="xMidYMid slice" opacity={o} />;
  const bx = { x: x0, y: y0 - 16, width: x1 - x0, height: y1 - y0 + 32 };
  return (<g>
    <defs><clipPath id={`${id}box`}><rect {...bx} /></clipPath>
      <filter id={`${id}f`} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" {...bx} colorInterpolationFilters="sRGB">
        <feImage href={map} {...bx} preserveAspectRatio="none" result="m" /><feDisplacementMap in="SourceGraphic" in2="m" scale={S} xChannelSelector="R" yChannelSelector="G" /></filter></defs>
    {/* старый флаг закрыт куском того же неба сверху (картинка сдвинута на 110 px) */}
    <g clipPath={`url(#${id}box)`}>{img(dark, 110)}{img(lit, 110, on)}</g>
    <g filter={`url(#${id}f)`}><g clipPath={`url(#${id}box)`}>{img(dark, 0)}{img(lit, 0, on)}</g></g>
  </g>); };
