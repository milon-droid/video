// MIKE — архивная плёнка: фото с камерой и параллаксом (вырезка петуха поверх фона), зерно, царапины, мерцание, подписи.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { H, W, clamp, eio, lerp, pop, rng } from './lib';

export const INK = '#16120d', PAPER = '#efe4cc', RED = '#d7261e', GOLD = '#f2c14e';
export const ARCH = 'grayscale(1) sepia(.28) contrast(1.12) brightness(.96)';

// размеры фото (px исходника)
export const SZ: Record<string, [number, number]> = {
  DQH2vr: [983, 1200], '6QGMVs': [1200, 958], CwHDen: [1200, 1200], awExV0: [1200, 957], '4AEFYH': [903, 1200], BAGxll: [987, 1200], qwHJQH: [914, 1200],
  '5QGasT': [1200, 1200], '0QEz4r': [1200, 1200], GQFeO3: [1200, 1200], ugFxr2: [961, 1200], QgEbII: [1200, 1200], '7AHTwN': [1200, 1200], yAECnF: [1200, 907],
  u1: [640, 428], u2: [540, 775], u3: [452, 678], u4: [495, 619],
};
export type Shot = { fx: number; fy: number; s: number; cy?: number }; // точка фото fx,fy → в экран (540, cy), масштаб s (экр.px на px фото)
export const mix = (a: Shot, b: Shot, k: number): Shot => ({ fx: lerp(a.fx, b.fx, k), fy: lerp(a.fy, b.fy, k), s: lerp(a.s, b.s, k), cy: lerp(a.cy ?? 900, b.cy ?? 900, k) });
// перевод точки фото в экран
export const toScr = (sh: Shot, px: number, py: number): [number, number] => [540 + (px - sh.fx) * sh.s, (sh.cy ?? 900) + (py - sh.fy) * sh.s];

// Фото во весь кадр. cut — PNG-вырезка героя (тот же размер): едет сильнее фона → объём; фон чуть размыт.
export const Photo: React.FC<{ id: string; sh: Shot; cut?: boolean; par?: number; filter?: string; shake?: number; t?: number }> = ({ id, sh, cut, par = 0, filter = ARCH, shake = 0, t = 0 }) => {
  const [w, h] = SZ[id]; const sx = Math.sin(t * 53) * shake * 14, sy = Math.cos(t * 47) * shake * 14;
  const place = (k: number, dx: number): React.CSSProperties => ({ position: 'absolute', width: w, height: h, left: 0, top: 0, transformOrigin: '0 0',
    transform: `translate(${540 - sh.fx * sh.s * k + dx + sx}px,${(sh.cy ?? 900) - sh.fy * sh.s * k + sy}px) scale(${sh.s * k})`, filter });
  return (
    <AbsoluteFill style={{ background: INK, overflow: 'hidden' }}>
      <Img src={staticFile(`img/${id}.jpg`)} style={{ position: 'absolute', left: '50%', top: '50%', width: W * 1.25, height: H * 1.25, objectFit: 'cover', transform: `translate(-50%,-50%) scale(${1 + t * .01})`, filter: `${filter} blur(28px) brightness(.55)` }} />
      <Img src={staticFile(`img/${id}.jpg`)} style={{ ...place(1, 0), boxShadow: '0 0 80px rgba(0,0,0,.7)', filter: `${filter}${cut ? ' blur(2.5px)' : ''}` }} />
      {cut && <Img src={staticFile(`cut/${id}.png`)} style={{ ...place(1 + par * .045, par * 26), filter: `${filter} drop-shadow(0 18px 24px rgba(0,0,0,.45))` }} />}
    </AbsoluteFill>
  );
};

// Отпечаток фото на столе/стене: белая рамка, скотч, тень, подпись маркером.
export const Print: React.FC<{ id: string; x: number; y: number; w: number; rot?: number; k?: number; note?: string; tape?: boolean; filter?: string; crop?: [number, number, number, number] }> = ({ id, x, y, w, rot = 0, k = 1, note, tape = true, filter = ARCH, crop }) => {
  const [iw, ih] = SZ[id]; const c = crop ?? [0, 0, iw, ih]; const s = w / c[2]; const h = c[3] * s; const kk = pop(k);
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2 - 22, top: y - h / 2 - 22, width: w + 44, height: h + (note ? 110 : 44), background: '#f6f1e6', boxShadow: '0 30px 50px rgba(0,0,0,.5)',
      transform: `scale(${lerp(1.6, 1, kk)}) rotate(${rot + (1 - kk) * 12}deg)`, opacity: clamp(k * 3) }}>
      <div style={{ position: 'absolute', left: 22, top: 22, width: w, height: h, overflow: 'hidden', background: '#000' }}>
        <Img src={staticFile(`img/${id}.jpg`)} style={{ position: 'absolute', width: iw * s, height: ih * s, left: -c[0] * s, top: -c[1] * s, filter }} />
      </div>
      {note && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 18, textAlign: 'center', fontFamily: 'Marker', fontSize: 40, color: '#1d2a6b' }}>{note}</div>}
      {tape && <div style={{ position: 'absolute', left: '50%', top: -26, width: 190, height: 56, marginLeft: -95, background: 'rgba(235,225,190,.82)', transform: 'rotate(-4deg)', boxShadow: '0 2px 4px rgba(0,0,0,.2)' }} />}
    </div>
  );
};

// Зерно, пыль, царапины, мерцание, виньетка — поверх всего архивного.
export const FilmFx: React.FC<{ a?: number; vig?: number }> = ({ a = 1, vig = .6 }) => {
  const f = useCurrentFrame(); const r = rng(f * 7 + 3); const fl = 1 + (r() - .5) * .07 * a;
  const specks = Array.from({ length: 9 }, () => [r() * W, r() * H, r() * 3.5 + 1, r()]);
  const scr = r() < .55 ? [r() * W, r() * .4 + .15] : null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width={W} height={H} style={{ position: 'absolute', opacity: .17 * a, mixBlendMode: 'overlay' }}>
        <filter id={`g${f % 6}`}><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves={2} seed={f % 6} /></filter>
        <rect width={W} height={H} filter={`url(#g${f % 6})`} />
      </svg>
      <svg width={W} height={H} style={{ position: 'absolute', opacity: .7 * a }}>
        {specks.map(([x, y, s, o], i) => <circle key={i} cx={x} cy={y} r={s} fill={o > .5 ? '#000' : '#fff'} opacity={.5} />)}
        {scr && <line x1={scr[0]} y1={0} x2={scr[0] + 6} y2={H} stroke="#fff" strokeWidth={1.6} opacity={scr[1]} />}
      </svg>
      <AbsoluteFill style={{ background: `rgba(255,240,210,${(fl - 1) * 2})`, mixBlendMode: 'overlay' }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${vig}) 100%)` }} />
    </AbsoluteFill>
  );
};

// Подпись источника (вверху слева, вне зоны интерфейса)
export const Credit: React.FC<{ text?: string; k?: number }> = ({ text = 'PHOTO: BOB LANDRY / LIFE, 1945', k = 1 }) => (
  <div style={{ position: 'absolute', left: 44, top: 132, fontFamily: 'JBM', fontWeight: 700, fontSize: 24, letterSpacing: 2, color: 'rgba(255,248,230,.85)', opacity: k,
    background: 'rgba(0,0,0,.45)', padding: '6px 12px', borderRadius: 6 }}>{text}</div>
);

// Пометка маркером: круг вокруг точки (рисуется), стрелка, подпись
export const Circle: React.FC<{ x: number; y: number; r: number; k: number; col?: string; label?: string; lx?: number; ly?: number; size?: number }> = ({ x, y, r, k, col = RED, label, lx = 0, ly = -1, size = 64 }) => {
  if (k <= 0) return null; const d = clamp(k / .5); const L = 2 * Math.PI * r * 1.15;
  const tx = x + lx * (r + 40), ty = y + ly * (r + 40);
  return (
    <svg width={W} height={H} style={{ position: 'absolute', overflow: 'visible' }}>
      <ellipse cx={x} cy={y} rx={r * 1.1} ry={r * .92} fill="none" stroke={col} strokeWidth={11} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - d)} transform={`rotate(-12 ${x} ${y})`} style={{ filter: 'drop-shadow(0 3px 0 rgba(0,0,0,.4))' }} />
      {label && <text x={tx} y={ty} textAnchor={lx > .3 ? 'start' : lx < -.3 ? 'end' : 'middle'} fontFamily="Marker" fontSize={size} fill={col} stroke="#000" strokeWidth={8} paintOrder="stroke"
        opacity={clamp((k - .3) * 4)} transform={`rotate(-6 ${tx} ${ty}) scale(1)`}>{label}</text>}
    </svg>
  );
};

// Печатная машинка: текст появляется по буквам
export const Type: React.FC<{ text: string; k: number; x?: number; y: number; size?: number; col?: string; bg?: string; align?: 'left' | 'center' }> = ({ text, k, x = 540, y, size = 46, col = INK, bg = PAPER, align = 'center' }) => {
  if (k <= 0) return null; const n = Math.floor(clamp(k) * text.length);
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? 0 : x, right: align === 'center' ? 0 : undefined, top: y, textAlign: align, pointerEvents: 'none' }}>
      <span style={{ display: 'inline-block', fontFamily: 'JBM', fontWeight: 800, fontSize: size, color: col, background: bg, padding: '8px 18px', letterSpacing: 2, boxShadow: '0 10px 24px rgba(0,0,0,.4)', whiteSpace: 'pre' }}>
        {text.slice(0, n)}<span style={{ opacity: .0 }}>{text.slice(n)}</span></span>
    </div>
  );
};

// Штамп
export const Stamp: React.FC<{ text: string; k: number; x?: number; y: number; size?: number; col?: string; rot?: number; sub?: string }> = ({ text, k, x = 540, y, size = 110, col = RED, rot = -8, sub }) => {
  if (k <= 0) return null; const kk = clamp(k / .18);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(2.6, 1, eio(kk))})`, opacity: clamp(kk * 2) * .93 }}>
      <div style={{ border: `10px solid ${col}`, borderRadius: 16, padding: '6px 28px', color: col, fontFamily: 'Alfa', fontSize: size, lineHeight: 1.05, textAlign: 'center', whiteSpace: 'nowrap', mixBlendMode: 'normal', textShadow: '0 0 1px rgba(0,0,0,.2)' }}>
        {text}{sub && <div style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: size * .3, letterSpacing: 3 }}>{sub}</div>}</div>
    </div>
  );
};

export const Flash: React.FC<{ t: number; at: number; dur?: number; col?: string }> = ({ t, at, dur = .25, col = '#fff' }) => {
  const u = t - at; if (u < 0 || u > dur) return null;
  return <AbsoluteFill style={{ background: col, opacity: (1 - u / dur) * .9 }} />;
};
