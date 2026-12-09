// v4 «анимированный комикс»: фото, переведённые в графический роман (tools/comic.py), на странице-раскладке.
// Панели выезжают, внутри — медленный наезд; герой может «выйти» за рамку (tools/breakout.py); плашки-рассказчик, пузыри, звукоподражания.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, getStaticFiles, staticFile } from 'remotion';
const has = (f: string) => getStaticFiles().some((x) => x.name === f);
import { clamp, eout, pop } from './lib';

export const INK = '#1a101e';
// фон страницы: цвет + полутоновые точки
export const Page: React.FC<{ c1?: string; c2?: string; dot?: string }> = ({ c1 = '#f4e9d2', c2 = '#e8d6b0', dot = 'rgba(120,60,40,.18)' }) => (
  <AbsoluteFill style={{ width: 1080, height: 1920, background: `radial-gradient(${dot} 22%, transparent 24%) 0 0/22px 22px, linear-gradient(160deg, ${c1}, ${c2})` }} />
);

export type Pan = { src: string; x: number; y: number; w: number; h: number; at: number; from?: 'l' | 'r' | 't' | 'b' | 'pop'; zoom?: [number, number]; fx?: number; fy?: number; dur?: number; tilt?: number; bo?: { src: string; fr: number[] }; poly?: number[]; vid?: string; vstart?: number };
// геометрия картинки внутри панели (общая для панели и «выхода» героя)
const geo = (p: Pan, t: number, ar: number) => {
  const u = clamp((t - p.at) / (p.dur ?? 4)); const z = (p.zoom?.[0] ?? 1.05) + ((p.zoom?.[1] ?? 1.15) - (p.zoom?.[0] ?? 1.05)) * u;
  let iw = p.w * z, ih = iw / ar; if (ih < p.h * z) { ih = p.h * z; iw = ih * ar; }
  return { iw, ih, ix: (p.w - iw) * (p.fx ?? .5), iy: (p.h - ih) * (p.fy ?? .5) };
};
const enter = (p: Pan, t: number) => { const u = t - p.at; const e = eout(clamp(u / .32)); const d = 1 - e;
  const f = p.from ?? 'pop'; return { tx: f === 'l' ? -1300 * d : f === 'r' ? 1300 * d : 0, ty: f === 't' ? -1500 * d : f === 'b' ? 1500 * d : 0, s: f === 'pop' ? .4 + .6 * pop(clamp(u / .45)) : 1, o: clamp(u / .08) }; };

export const Panel: React.FC<{ t: number; p: Pan; ar: number; children?: React.ReactNode }> = ({ t, p, ar, children }) => {
  if (t < p.at) return null; const g = geo(p, t, ar); const e = enter(p, t);
  const poly = p.poly ?? [0, 0, 1, 0, 1, 1, 0, 1]; const cp = `polygon(${[0, 2, 4, 6].map((i) => `${poly[i] * 100}% ${poly[i + 1] * 100}%`).join(',')})`;
  return (
    <div style={{ position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, opacity: e.o, transform: `translate(${e.tx}px,${e.ty}px) scale(${e.s}) rotate(${p.tilt ?? 0}deg)` }}>
      <div style={{ position: 'absolute', inset: -12, background: INK, clipPath: cp, filter: 'drop-shadow(10px 14px 0 rgba(0,0,0,.35))' }} />
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', clipPath: cp }}>
        {p.vid && has(`vid/${p.vid}`)
          ? <OffthreadVideo src={staticFile(`vid/${p.vid}`)} startFrom={Math.round((p.vstart ?? 0) * 30)} muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.15) saturate(1.25)' }} />
          : <Img src={staticFile(`comic/${p.src}`)} style={{ position: 'absolute', left: g.ix, top: g.iy, width: g.iw, height: g.ih, filter: 'brightness(1.12) saturate(1.08)' }} />}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(rgba(0,0,0,.22) 20%, transparent 22%) 0 0/8px 8px', mixBlendMode: 'multiply', opacity: .35 }} />
        {children}
      </div>
    </div>
  );
};
// герой поверх рамки: та же геометрия, без обрезки
export const Breakout: React.FC<{ t: number; p: Pan; ar: number; delay?: number }> = ({ t, p, ar, delay = .25 }) => {
  if (!p.bo || t < p.at + delay) return null; const g = geo(p, t, ar); const e = enter(p, t); const fr = p.bo.fr; const k = clamp((t - p.at - delay) / .12);
  return (
    <div style={{ position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, transform: `translate(${e.tx}px,${e.ty}px) scale(${e.s}) rotate(${p.tilt ?? 0}deg)`, opacity: k, pointerEvents: 'none' }}>
      <Img src={staticFile(`comic/${p.bo.src}`)} style={{ position: 'absolute', left: g.ix + fr[0] * g.iw, top: g.iy + fr[1] * g.ih, width: (fr[2] - fr[0]) * g.iw, height: (fr[3] - fr[1]) * g.ih, filter: 'drop-shadow(8px 12px 0 rgba(0,0,0,.3))' }} />
    </div>
  );
};

// жёлтая плашка рассказчика
export const Caption: React.FC<{ t: number; at: number; x: number; y: number; text: string; rot?: number; w?: number; size?: number }> = ({ t, at, x, y, text, rot = -1.5, w, size = 40 }) => {
  if (t < at) return null; const k = pop(clamp((t - at) / .3));
  return <div style={{ position: 'absolute', left: x, top: y, maxWidth: w ?? 700, transform: `rotate(${rot}deg) scale(${k})`, transformOrigin: '0 0', background: '#ffe14d', border: `6px solid ${INK}`, padding: '10px 22px 12px', boxShadow: '8px 8px 0 rgba(0,0,0,.35)', fontFamily: 'Comic', fontSize: size, color: INK, lineHeight: 1.1, textTransform: 'uppercase' }}>{text}</div>;
};
// пузырь реплики с хвостиком
export const Bubble: React.FC<{ t: number; at: number; x: number; y: number; text: string; tail?: [number, number]; size?: number; font?: string; shout?: boolean; w?: number }> = ({ t, at, x, y, text, tail = [-60, 90], size = 54, font = 'Comic', shout, w }) => {
  if (t < at) return null; const k = pop(clamp((t - at) / .35));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})` }}>
      <svg width={400} height={400} style={{ position: 'absolute', left: '50%', top: '50%', overflow: 'visible' }}><path d={`M-40,-10 L${tail[0]},${tail[1]} L30,-10 Z`} fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" /></svg>
      <div style={{ position: 'relative', background: '#fff', border: `7px solid ${INK}`, borderRadius: shout ? 18 : '50%', padding: shout ? '16px 30px' : '34px 48px', fontFamily: font, fontSize: size, color: INK, whiteSpace: w ? 'pre-line' : 'nowrap', width: w, textAlign: 'center', lineHeight: 1.05, textTransform: font === 'Comic' ? 'uppercase' : 'none', boxShadow: '8px 10px 0 rgba(0,0,0,.25)' }}>{text}</div>
    </div>
  );
};
// звукоподражание: толстые буквы с обводкой и тенью, вылет-удар
export const Sfx: React.FC<{ t: number; at: number; x: number; y: number; text: string; c?: string; size?: number; rot?: number; dur?: number }> = ({ t, at, x, y, text, c = '#ffd23f', size = 150, rot = -8, dur = 1.2 }) => {
  const u = t - at; if (u < 0 || u > dur) return null; const k = clamp(u / .12); const o = clamp((dur - u) / .15);
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${(1.8 - .8 * eout(k)) * (1 + .03 * Math.sin(u * 30))})`, opacity: o * k, fontFamily: 'Comic', fontSize: size, color: c, WebkitTextStroke: `10px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 8px 0 ${INK}`, letterSpacing: 2, whiteSpace: 'nowrap' }}>{text}</div>;
};
// линии скорости
export const Speedlines: React.FC<{ t: number; cx?: number; cy?: number; c?: string; o?: number }> = ({ t, cx = 540, cy = 960, c = INK, o = .8 }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute', opacity: o }}>{Array.from({ length: 70 }, (_, i) => { const a = i / 70 * Math.PI * 2 + Math.sin(i * 9.1) * .03; const r0 = 330 + ((i * 97 + Math.floor(t * 12) * 31) % 180);
    return <path key={i} d={`M${cx + Math.cos(a) * r0},${cy + Math.sin(a) * r0} L${cx + Math.cos(a - .012) * 1600},${cy + Math.sin(a - .012) * 1600} L${cx + Math.cos(a + .012) * 1600},${cy + Math.sin(a + .012) * 1600} Z`} fill={c} />; })}</svg>
);
