// Помощники роликов M1–M7: время по id реплики и началу слова, камера по ключам, тексты
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, Fit, FONT, kick, lines, ramp, spring, useT, type Vid} from './k';
import TL4 from './timeline4.json';
import TL5 from './timeline5.json';
import TL6 from './timeline6.json';
const TLs = {...TL4, ...TL5, ...TL6};
export type Mv = keyof typeof TLs;
export const dur = (v: Mv) => TLs[v].dur;
/** начало слова (по началу строки, k — какое по счёту) в реплике i; нет реплики — ошибка сразу */
export const W = (v: Mv, i: number, w?: string, k = 0) => {
  const L = lines(v as Vid), l = L.some((x) => /x-/.test(x.id)) ? L[i] : L.find((x) => x.id === `${v}-${i}` || x.id === `${v}w-${i}`); /* смесь старых и новых голосов — по порядку */ if (!l) throw new Error(`нет реплики ${v}-${i}`); if (!w) return l.words[0].s;
  const h = l.words.filter((x) => x.w.toLowerCase().replace(/[«»"—\s]/g, '').startsWith(w.toLowerCase()))[k]; if (!h) throw new Error(`нет слова ${v}-${i} ${w}: ${l.words.map((x) => x.w).join(' ')}`); return h.s;
};
/** ключи [время, значения…] с плавным ходом */
export const keys = (t: number, K: number[][], soft = 1): number[] => {
  if (t <= K[0][0]) return K[0].slice(1); for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i], x = (t - a[0]) / (b[0] - a[0]), e = soft ? x * x * (3 - 2 * x) : x; return a.slice(1).map((q, j) => q + (b[j + 1] - q) * e); } return K[K.length - 1].slice(1);
};
export const rnd = (a: number, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
/** кусок сцены: виден с a до b, с пружиной на входе */
export const On: React.FC<{a: number; b?: number; children: React.ReactNode; from?: 'pop' | 'up' | 'down' | 'left' | 'right' | 'cut'; style?: React.CSSProperties}> = ({a, b = 999, children, from = 'pop', style}) => {
  const t = useT(); if (t < a || t > b) return null; const s = spring(t, a, 11, 7), o = 1 - ramp(t, b - 0.16, b, 0, 1, 'in'), d = 1 - s;
  const tr = from === 'pop' ? `scale(${Math.max(0.01, s) * (0.85 + 0.15 * o)})` : from === 'up' ? `translateY(${d * 700 + (1 - o) * 300}px)` : from === 'down' ? `translateY(${-d * 900 - (1 - o) * 300}px)` : from === 'left' ? `translateX(${-d * 1100 - (1 - o) * 500}px)` : from === 'right' ? `translateX(${d * 1100 + (1 - o) * 500}px)` : 'none';
  return <div style={{position: 'absolute', inset: 0, transform: tr, opacity: from === 'cut' ? 1 : o, transformOrigin: '540px 700px', ...style}}>{children}</div>;
};
export const Tx: React.FC<{text: string; y: number; x?: number; w?: number; max?: number; font?: string; weight?: number; color?: string; stroke?: string; sw?: number; bg?: string; r?: number; pad?: string; rad?: number; style?: React.CSSProperties}> = ({text, y, x = 60, w = 960, max = 300, font = FONT.on, weight = 900, color = '#fff', stroke, sw = 16, bg, r = 0, pad = '6px 26px 12px', rad = 14, style}) =>
  <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', transform: `rotate(${r}deg)`}}><div style={{background: bg, padding: bg ? pad : 0, borderRadius: rad, maxWidth: w}}><Fit text={text} w={bg ? w - 60 : w} max={max} font={font} weight={weight} color={color} style={{width: 'auto', WebkitTextStroke: stroke ? `${sw}px ${stroke}` : undefined, paintOrder: 'stroke fill', ...style}} /></div></div>;
export const Bar: React.FC<{v: Mv; c: string; bg?: string}> = ({v, c, bg = 'transparent'}) => { const t = useT(); return <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 14, background: bg}}><div style={{height: 14, width: 1080 * clamp(t / dur(v)), background: c}} /></div>; };
export const Shake: React.FC<{at: number[]; k?: number; children: React.ReactNode}> = ({at, k = 22, children}) => { const t = useT(); const q = at.reduce((s, a) => s + kick(t, a, 0.4), 0); return <AbsoluteFill style={{transform: q ? `translate(${Math.sin(t * 97) * q * k}px,${Math.cos(t * 83) * q * k}px)` : undefined}}>{children}</AbsoluteFill>; };
