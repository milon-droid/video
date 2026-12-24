// Помощники партии 6: подписи, бумажная фактура, линия, фигурки
import React from 'react';
import {AbsoluteFill, Img as RImg, staticFile} from 'remotion';
import {fitText} from '@remotion/layout-utils';
import {FONT, lines, ramp, useT, type Vid} from './k';
export const img = (n: string) => staticFile(`img/${n}`);
/** бумажное зерно поверх (paper.png) */
export const Paper: React.FC<{o?: number; s?: number}> = ({o = 1, s = 512}) => <AbsoluteFill style={{backgroundImage: `url(${img('paper.png')})`, backgroundSize: s, opacity: o, pointerEvents: 'none'}} />;
type Wd = {w: string; s: number; e: number};
/** подпись: спокойная строка до max знаков; сказанное — полным цветом, будущее — бледно, текущее слово — hot */
export const Cap: React.FC<{v: Vid; y: number; x?: number; w?: number; size?: number; font?: string; weight?: number; color?: string; hot?: string; max?: number; align?: 'center' | 'left'; bg?: string; style?: React.CSSProperties}> = ({v, y, x = 80, w = 920, size = 62, font = FONT.on, weight = 800, color = '#fff', hot, max = 24, align = 'center', bg, style}) => {
  const t = useT(); const pages = React.useMemo(() => { const P: Wd[][] = []; for (const l of lines(v)) { let c: Wd[] = []; for (const q of l.words) { if (c.length && [...c, q].map((z) => z.w).join(' ').length > max) { P.push(c); c = []; } c.push(q); if (/[.!?]»?$/.test(q.w)) { P.push(c); c = []; } } if (c.length) P.push(c); } return P; }, [v]);
  const i = pages.findIndex((p, k) => t >= p[0].s - 0.05 && t < Math.min((pages[k + 1]?.[0].s ?? 99) - 0.05, p[p.length - 1].e + 0.6)); if (i < 0) return null; const p = pages[i]; const txt = p.map((q) => q.w).join(' ');
  const fs = Math.min(size, fitText({text: txt, withinWidth: w - (bg ? 60 : 0), fontFamily: font, fontWeight: weight}).fontSize * 0.98); const k = ramp(t, p[0].s - 0.05, p[0].s + 0.12, 0, 1, 'out');
  return <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: font, fontWeight: weight, fontSize: fs, lineHeight: 1.25, color, whiteSpace: 'nowrap', transform: `translateY(${(1 - k) * 14}px)`, opacity: 0.3 + 0.7 * k, ...style}}><span style={{background: bg, padding: bg ? '10px 30px 14px' : 0, borderRadius: 14}}>{p.map((q, j) => <span key={j} style={{opacity: t >= q.s - 0.04 ? 1 : 0.38, color: hot && t >= q.s - 0.04 && t < q.e + 0.06 ? hot : undefined, whiteSpace: 'pre'}}>{(j ? ' ' : '') + q.w}</span>)}</span></div>;
};
/** рисуемая линия: k 0–1 */
export const Ln: React.FC<{d: string; k?: number; c?: string; w?: number; f?: string; o?: number}> = ({d, k = 1, c = '#111', w = 8, f = 'none', o = 1}) => k <= 0 ? null : <path d={d} pathLength={1} strokeDasharray={k >= 1 ? undefined : `${k} 2`} stroke={c} strokeWidth={w} fill={k >= 1 ? f : 'none'} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
export const Credit: React.FC<{s: string; c?: string; y?: number}> = ({s, c = '#ffffff99', y = 1856}) => <div style={{position: 'absolute', left: 70, top: y, fontFamily: FONT.on, fontWeight: 600, fontSize: 24, color: c}}>Фото: {s}</div>;
export {RImg};
