// v2 «магический мем-эдит»: ночное небо Хогвартса, стикеры с белой обводкой, удары в бит, молния-шрам, RGB-сдвиг.
import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { cl, mix, pop, ramp, rnd } from '../lib';
import { fit } from '../fit';

export const GOLD = '#ffd34d', RED = '#ff3b3b', GREEN = '#7dff6a';
const FULL = { width: 1080, height: 1920 } as const;

// Ночное небо: замок под молнией, глубокий синий, звёзды, золотая пыль.
export const Night: React.FC<{ dim?: number; hue?: string }> = ({ dim = 0, hue = '#0b1640' }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ ...FULL, background: `radial-gradient(ellipse at 50% 30%, #1d2f7a, ${hue} 55%, #03050f)` }}>
      <Img src={staticFile('img/hog_castle.jpg')} style={{ position: 'absolute', left: -420, bottom: 0, height: 1100, opacity: .45, filter: 'blur(3px) saturate(.6) hue-rotate(10deg)', mixBlendMode: 'screen', transform: `translateX(${-f * .6}px)` }} />
      {Array.from({ length: 70 }, (_, i) => {
        const tw = .4 + .6 * Math.abs(Math.sin(f * .15 + i)); const s = 2 + rnd(i) * 4;
        return <div key={i} style={{ position: 'absolute', left: rnd(i + 1) * 1080, top: rnd(i + 2) * 1300, width: s, height: s, borderRadius: s, background: '#fff', opacity: tw, boxShadow: '0 0 8px #bcd' }} />;
      })}
      {Array.from({ length: 26 }, (_, i) => {
        const y = (rnd(i + 7) * 2200 - f * (2 + rnd(i) * 3)) % 2000; const s = 4 + rnd(i + 3) * 8;
        return <div key={'g' + i} style={{ position: 'absolute', left: rnd(i + 5) * 1080 + Math.sin(f * .05 + i) * 30, top: y < 0 ? y + 2000 : y, width: s, height: s, borderRadius: s, background: GOLD, opacity: .55, boxShadow: `0 0 14px ${GOLD}` }} />;
      })}
      <AbsoluteFill style={{ ...FULL, background: `rgba(0,0,8,${dim})` }} />
    </AbsoluteFill>
  );
};

// Полноэкранное фото: удар-наезд на склейке + медленный дрейф, цвет «кино».
export const Plate: React.FC<{ src: string; focus?: string; d: number; tint?: string; zoom?: number; bright?: number }> = ({ src, focus = '50% 40%', d, tint, zoom = 1, bright = 1 }) => {
  const f = useCurrentFrame();
  const z = zoom * (mix(1.18, 1.0, ramp(f, 0, 5)) + .08 * f / Math.max(d, 1));
  return (
    <AbsoluteFill style={{ ...FULL, background: '#000', overflow: 'hidden' }}>
      <Img src={staticFile('img/' + src)} style={{ ...FULL, objectFit: 'cover', objectPosition: focus, transform: `scale(${z})`, transformOrigin: focus, filter: `contrast(1.12) saturate(1.15) brightness(${bright})` }} />
      {tint && <AbsoluteFill style={{ ...FULL, background: tint, mixBlendMode: 'color' }} />}
      <AbsoluteFill style={{ ...FULL, background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,.6) 100%)' }} />
    </AbsoluteFill>
  );
};

// Стикер: вырезанный человек с белой обводкой. x — центр, y — низ.
export type St = { src: string; x?: number; y?: number; h?: number; rot?: number; at?: number; anim?: 'slam' | 'pop' | 'left' | 'right' | 'up'; flip?: boolean; wob?: boolean };
export const Sticker: React.FC<St> = ({ src, x = 520, y = 1560, h = 1000, rot = 0, at = 0, anim = 'slam', flip, wob = true }) => {
  const f = useCurrentFrame(); const t = f - at; if (t < 0) return null;
  const p = pop(f, at, anim === 'slam' ? 9 : 12);
  let tx = 0, ty = 0, sc = 1;
  if (anim === 'slam') sc = t < 4 ? mix(1.9, .95, t / 4) : mix(.95, 1, cl((t - 4) / 4));
  if (anim === 'pop') sc = p;
  if (anim === 'left') tx = (1 - p) * -900;
  if (anim === 'right') tx = (1 - p) * 900;
  if (anim === 'up') ty = (1 - p) * 900;
  const w = wob ? Math.sin(t * .18) * 1.5 : 0;
  return (
    <Img src={staticFile('cut/' + src + '.png')} style={{ position: 'absolute', left: x, top: y, height: h, transform: `translate(-50%,-100%) translate(${tx}px,${ty}px) rotate(${rot + w}deg) scale(${sc * (flip ? -1 : 1)},${sc})`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 18px 26px rgba(0,0,0,.6))', opacity: anim === 'slam' ? cl(t / 2) : 1 }} />
  );
};

// Крупный текст: Anton, белый с чёрной обводкой, удар-появление. color — заливка.
export type Tx = { t: string; y: number; size?: number; color?: string; at?: number; style?: 'slam' | 'type' | 'rise'; maxW?: number; x?: number; font?: string; out?: number };
export const Big: React.FC<Tx> = ({ t, y, size = 150, color = '#fff', at = 0, style = 'slam', maxW = 820, x = 510, font = 'Anton', out }) => {
  const f = useCurrentFrame(); const k = f - at; if (k < 0) return null;
  if (out !== undefined && f >= out) return null;
  const s = fit(t, font, 400, size, maxW, 'v2');
  const shown = style === 'type' ? t.slice(0, Math.ceil(k * 1.6)) : t;
  const sc = style === 'slam' ? (k < 4 ? mix(1.35, .96, k / 4) : mix(.96, 1, cl((k - 4) / 4))) : 1;
  const ry = style === 'rise' ? (1 - pop(f, at, 13)) * 80 : 0;
  return (
    <div style={{ position: 'absolute', left: x - 540, width: 1080, top: y, textAlign: 'center', fontFamily: font, fontSize: s, lineHeight: 1, color, whiteSpace: 'nowrap', transform: `translateY(${ry}px) scale(${sc})`, opacity: style === 'rise' ? cl(k / 4) : 1, WebkitTextStroke: `${Math.max(6, s * .07)}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${s * .06}px 0 #000, 0 0 ${s * .3}px ${color === '#fff' ? 'rgba(0,0,0,.6)' : color + '88'}`, letterSpacing: 1, textTransform: 'uppercase' }}>{shown}</div>
  );
};

// Молния-шрам: белая вспышка-зигзаг через кадр.
export const Bolt: React.FC<{ at?: number }> = ({ at = 0 }) => {
  const f = useCurrentFrame(); const t = f - at; if (t < 0 || t > 6) return null;
  const o = 1 - t / 6;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
      <polygon points="640,-40 380,820 600,800 300,1960 820,700 590,720 820,-40" fill="#fff" opacity={o} style={{ filter: 'drop-shadow(0 0 40px #9cf)' }} />
      <rect width={1080} height={1920} fill="#cfe6ff" opacity={o * .35} />
    </svg>
  );
};

// Радиальные линии скорости.
export const Lines: React.FC<{ color?: string; n?: number }> = ({ color = '#fff', n = 40 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: .35 }}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i + f % 3) * Math.PI * 2; const r0 = 520 + rnd(i + 2) * 200;
        return <line key={i} x1={540 + Math.cos(a) * r0} y1={960 + Math.sin(a) * r0} x2={540 + Math.cos(a) * 1500} y2={960 + Math.sin(a) * 1500} stroke={color} strokeWidth={4 + rnd(i) * 8} />;
      })}
    </svg>
  );
};

// Сетка клонов: N копий стикера появляются по очереди.
export const CloneGrid: React.FC<{ src: string; cols: number; rows: number; at?: number; per?: number; top?: number; bottom?: number }> = ({ src, cols, rows, at = 0, per = 1, top = 520, bottom = 1500 }) => {
  const f = useCurrentFrame(); const cw = 1000 / cols, rh = (bottom - top) / rows;
  return <>{Array.from({ length: cols * rows }, (_, i) => {
    const c = i % cols, r = Math.floor(i / cols); const a = at + i * per; if (f < a) return null;
    return <Sticker key={i} src={src} x={40 + cw * (c + .5)} y={top + rh * (r + 1)} h={rh * 1.05} rot={(rnd(i) - .5) * 14} at={a} anim="pop" />;
  })}</>;
};

// Карточка урока / печать / подпись: белая плашка с чёрной рамкой.
export const Card: React.FC<{ t: string; sub?: string; x: number; y: number; rot?: number; at?: number; w?: number; color?: string }> = ({ t, sub, x, y, rot = 0, at = 0, w = 700, color = '#fff' }) => {
  const f = useCurrentFrame(); const k = f - at; if (k < 0) return null;
  const sc = k < 4 ? mix(1.3, .96, k / 4) : 1;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, transform: `rotate(${rot}deg) scale(${sc})`, background: color, border: '8px solid #000', borderRadius: 18, padding: '18px 26px', boxShadow: '12px 14px 0 #000', textAlign: 'center' }}>
      <div style={{ fontFamily: 'Anton', fontSize: fit(t, 'Anton', 400, 92, w - 70, 'card'), color: '#000', lineHeight: 1.05, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{t}</div>
      {sub && <div style={{ fontFamily: 'Anton', fontSize: fit(sub, 'Anton', 400, 60, w - 70, 'cardsub'), color: RED, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{sub}</div>}
    </div>
  );
};

// Красный крест поверх (зачёркивание).
export const Cross: React.FC<{ at: number; x?: number; y?: number; s?: number }> = ({ at, x = 540, y = 960, s = 700 }) => {
  const f = useCurrentFrame(); const k = f - at; if (k < 0) return null; const p = ramp(f, at, at + 4);
  return (
    <svg width={s} height={s} style={{ position: 'absolute', left: x - s / 2, top: y - s / 2 }}>
      <line x1={40} y1={40} x2={40 + (s - 80) * p} y2={40 + (s - 80) * p} stroke={RED} strokeWidth={46} strokeLinecap="round" />
      <line x1={s - 40} y1={40} x2={s - 40 - (s - 80) * cl(p * 2 - 1)} y2={40 + (s - 80) * cl(p * 2 - 1)} stroke={RED} strokeWidth={46} strokeLinecap="round" />
    </svg>
  );
};

// Летящие иероглифы.
export const Glyphs: React.FC<{ text: string; at?: number }> = ({ text, at = 0 }) => {
  const f = useCurrentFrame();
  return <>{[...text].map((ch, i) => {
    const k = f - at - i * 2; if (k < 0) return null; const p = pop(f, at + i * 2, 10);
    const x = 140 + (i % 3) * 300 + (rnd(i) - .5) * 60, y = 330 + Math.floor(i / 3) * 300 + (rnd(i + 4) - .5) * 60;
    return <div key={i} style={{ position: 'absolute', left: x, top: y, fontFamily: 'ZH', fontSize: 230, color: GOLD, transform: `scale(${p}) rotate(${(rnd(i + 9) - .5) * 20}deg)`, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 0 40px rgba(255,200,60,.7)' }}>{ch}</div>;
  })}</>;
};

// Перемотка назад: VHS-полосы и «◀◀».
export const Rewind: React.FC<{ at?: number; d?: number }> = ({ at = 0, d = 20 }) => {
  const f = useCurrentFrame(); const k = f - at; if (k < 0 || k > d) return null;
  return (
    <>
      {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ position: 'absolute', left: 0, width: 1080, top: ((rnd(i) * 1920 + k * 90 * (i % 2 ? 1 : -1)) % 1920 + 1920) % 1920, height: 10 + rnd(i + 3) * 30, background: 'rgba(255,255,255,.18)' }} />)}
      <div style={{ position: 'absolute', left: 70, top: 1460, fontFamily: 'Anton', fontSize: 80, color: '#fff', opacity: k % 8 < 5 ? 1 : 0, WebkitTextStroke: '6px #000', paintOrder: 'stroke fill' }}>◀◀ REWIND</div>
    </>
  );
};
