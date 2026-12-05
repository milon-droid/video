// V7f-2: три варианта CTA (отдельно от серии, на выбор пользователя). Бирки и тексты — как в серии (CtaTags),
// меняется фон и подсветка: свет переходит с бирки на бирку, как фокус в тройном экране.
import React from 'react';
import '../fonts';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, io, lerp, win, noise } from '../anim';
import { Hallway } from './sets';
import { CtaTags, CTA_ITEMS, Peep } from './ShotsC';

export const CTA_V_DUR = 6.4;
// подсветка: все три упали → свет по очереди 1-2-3 → все вместе + «Часть 2 скоро»
const FOC_AT = [1.55, 2.75, 3.95], ALL_AT = 5.15;
export const CTA_FOCUS_T = [...FOC_AT, ALL_AT]; // для звука
const focus = (t: number) => {
  if (t < FOC_AT[0] - .2) return [1, 1, 1];
  const all = ease(t, ALL_AT - .2, ALL_AT + .2);
  return [0, 1, 2].map(i => { const on = ease(t, FOC_AT[i] - .18, FOC_AT[i] + .18) * (1 - (i < 2 ? ease(t, FOC_AT[i + 1] - .18, FOC_AT[i + 1] + .18) : 0)); return Math.max(on, all); });
};
// световое пятно: едет к той бирке, что в фокусе
const Spot: React.FC<{ t: number; col?: string }> = ({ t, col = '255,214,150' }) => {
  const f = focus(t); const sum = f[0] + f[1] + f[2]; const y = sum ? f.reduce((s, v, i) => s + v * (CTA_ITEMS[i].y + 95), 0) / sum : 920;
  const all = ease(t, ALL_AT - .2, ALL_AT + .2), k = win(t, FOC_AT[0] - .3, FOC_AT[0]);
  return <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: k,
    background: `radial-gradient(ellipse ${lerp(620, 900, all)}px ${lerp(330, 1100, all)}px at 540px ${lerp(y, 920, all)}px, rgba(${col},.30), rgba(${col},0) 70%)`, mixBlendMode: 'screen' }} />;
};
const Tail: React.FC<{ t: number }> = ({ t }) => (<>
  <div style={{ position: 'absolute', left: 0, right: 0, top: 1760, textAlign: 'center', fontFamily: 'Unb', fontWeight: 800, fontSize: 36, color: '#e5383b', letterSpacing: 6, opacity: win(t, ALL_AT, ALL_AT + .3), textShadow: '0 0 18px rgba(0,0,0,.9)' }}>БЛЭКАУТ · ЧАСТЬ 2 СКОРО</div>
  <AbsoluteFill style={{ background: '#000', opacity: 1 - ease(t, 0, .4) }} /></>);

// ── A. Дверь на фоне: сильно затемнённый кадр двери из серии, под бирками ──
export const CtaDoor: React.FC<{ t: number }> = ({ t }) => {
  const lamp = .85 + .15 * Math.max(0, noise('cdl', t, 6));
  return (<AbsoluteFill style={{ background: '#000' }}>
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><g transform={`translate(540,800) scale(${lerp(1.18, 1.24, ease(t, 0, CTA_V_DUR, io))}) translate(-540,-800)`}>
      <Hallway t={7} hits={[]} beam={0} handle={0} /></g></svg>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 55% at 50% 42%, rgba(0,0,0,${.74 / lamp}), rgba(0,0,0,.93) 75%)` }} />
    <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,.7) 100%)' }} />
    <Spot t={t} /><CtaTags t={t} foc={focus(t)} /><Tail t={t} />
  </AbsoluteFill>);
};

// ── B. Через глазок: пустой подъезд в круге, камера чуть дышит — ощущение, что смотрим ──
export const CtaPeep: React.FC<{ t: number }> = ({ t }) => {
  const pt = .95 + .15 * (.5 + .5 * Math.sin(t * .9)); // кусок до мигания лампы: подъезд пустой
  const dx = Math.sin(t * .7) * 14 + Math.sin(t * 1.9) * 4, dy = Math.cos(t * .55) * 10, z = lerp(1.02, 1.09, ease(t, 0, CTA_V_DUR, io));
  return (<AbsoluteFill style={{ background: '#000' }}>
    <AbsoluteFill style={{ transform: `translate(${dx}px,${dy}px) scale(${z})`, transformOrigin: '540px 900px' }}><Peep t={pt} T={0} dur={5} /></AbsoluteFill>
    <AbsoluteFill style={{ background: 'rgba(0,0,0,.42)' }} />
    <Spot t={t} col="220,230,255" /><CtaTags t={t} foc={focus(t)} /><Tail t={t} />
  </AbsoluteFill>);
};

// ── C. Доска дела «Блэкаут»: тёмная поверхность, бирки приколоты, рядом фрагменты переписки и фото двери, красные нитки ──
const Note: React.FC<{ x: number; y: number; r: number; w: number; t: number; at: number; children: React.ReactNode }> = ({ x, y, r, w, t, at, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `rotate(${r}deg) scale(${lerp(1.15, 1, ease(t, at, at + .25))})`, opacity: ease(t, at, at + .2), boxShadow: '0 10px 24px rgba(0,0,0,.7)' }}>{children}
    <div style={{ position: 'absolute', left: '50%', top: -12, width: 26, height: 26, marginLeft: -13, borderRadius: 13, background: 'radial-gradient(circle at 35% 35%, #ffd36a, #a3780e 70%)', boxShadow: '0 4px 6px rgba(0,0,0,.6)' }} /></div>);
const Bubble: React.FC<{ text: string[]; out?: boolean; st?: string }> = ({ text, out, st }) => (
  <div style={{ background: '#17212b', padding: '16px 18px', fontFamily: 'Int', fontSize: 28, color: '#e9eef3', lineHeight: 1.25 }}>
    <div style={{ background: out ? '#2b5278' : '#182533', borderRadius: 18, padding: '12px 16px' }}>{text.map((l, i) => <div key={i}>{l}</div>)}
      {st && <div style={{ marginTop: 6, fontSize: 22, color: '#ff6b6b', fontWeight: 700 }}>{st}</div>}</div></div>);
export const CtaBoard: React.FC<{ t: number }> = ({ t }) => {
  const z = lerp(1.0, 1.04, ease(t, 0, CTA_V_DUR, io));
  const thread = (x1: number, y1: number, x2: number, y2: number, at: number) => { const k = ease(t, at, at + .4); return <line x1={x1} y1={y1} x2={lerp(x1, x2, k)} y2={lerp(y1, y2, k)} stroke="#c3141e" strokeWidth={4} opacity={.85} />; };
  return (<AbsoluteFill style={{ background: '#0b0a09' }}>
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: '540px 900px' }}>
      {/* тёмная пробковая доска */}
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><defs>
        <filter id="cbCork"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves={3} seed={7} /><feColorMatrix values="0 0 0 0 .23  0 0 0 0 .16  0 0 0 0 .09  0 0 0 .9 0" /></filter>
        <radialGradient id="cbVig" cx=".5" cy=".45" r=".75"><stop offset=".3" stopColor="#000" stopOpacity={.15} /><stop offset="1" stopColor="#000" stopOpacity={.85} /></radialGradient></defs>
        <rect width={1080} height={1920} fill="#2a1d12" /><rect width={1080} height={1920} filter="url(#cbCork)" opacity={.8} /><rect width={1080} height={1920} fill="url(#cbVig)" /></svg>
      {/* фото двери (полароид) */}
      <Note x={640} y={40} r={6} w={360} t={t} at={.05}><div style={{ background: '#e8e4da', padding: '16px 16px 54px' }}>
        <svg viewBox="240 300 600 760" width={328} height={300} style={{ display: 'block', background: '#000', filter: 'grayscale(.3) contrast(1.1) brightness(1.45)' }}><Hallway t={7} hits={[]} beam={0} handle={0} /></svg>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 12, textAlign: 'center', fontFamily: 'JBM', fontWeight: 800, fontSize: 24, color: '#2a1d10' }}>20:03 · КТО-ТО СТУЧИТ</div></div></Note>
      <Note x={60} y={70} r={-5} w={430} t={t} at={.2}><Bubble out text={['Я давно хотел сказать.', 'Ты мне очень нравишься']} st="✕ не доставлено" /></Note>
      <Note x={600} y={600} r={4} w={420} t={t} at={.4}><Bubble text={['Не выходи из дома.']} /></Note>
      <Note x={70} y={1085} r={-4} w={440} t={t} at={.65}><Bubble text={['Мы видели, что идёт', 'с запада']} /></Note>
      <Note x={70} y={1580} r={-3} w={420} t={t} at={.85}><Bubble out text={['Ты видела самолёт?', 'У вас нормально?']} st="✕ не доставлено" /></Note>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {thread(275, 70, 820, 52, .5)}{thread(820, 52, 810, 600, .7)}{thread(810, 600, 290, 1085, .9)}{thread(290, 1085, 280, 1580, 1.1)}</svg>
    </AbsoluteFill>
    <AbsoluteFill style={{ background: 'rgba(0,0,0,.25)' }} />
    <Spot t={t} /><CtaTags t={t} foc={focus(t)} pin /><Tail t={t} />
  </AbsoluteFill>);
};

const MAPV = { door: CtaDoor, peep: CtaPeep, board: CtaBoard } as const;
export const CtaVariant: React.FC<{ v: keyof typeof MAPV }> = ({ v }) => { const f = useCurrentFrame(), { fps, width } = useVideoConfig(); const C = MAPV[v];
  return (<AbsoluteFill style={{ background: '#000' }}><div style={{ width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0' }}><C t={f / fps} /></div></AbsoluteFill>); };
