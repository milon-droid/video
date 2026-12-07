// V7f-2: три варианта CTA (отдельно от серии, на выбор пользователя). Бирки и тексты — как в серии (CtaTags).
// Правка: «без отдельного экрана»: CTA продолжает финальный кадр «КТО-ТО СТУЧИТ» (End) —
//   door  — надпись с кровью уменьшается и уезжает наверх, бирки падают на нитках прямо поверх двери;
//   board — то же, но дверь становится доской дела: бирки и переписка приколоты к двери, красные нитки;
//   peep  — после надписи камера наезжает в глазок двери и проходит сквозь него: пустой подъезд, поверх бирки.
// Свет переходит с бирки на бирку, как фокус в тройном экране.
import React from 'react';
import '../fonts';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, io, lerp, win } from '../anim';
import { CtaTags, CTA_ITEMS, Peep, End } from './ShotsC';

export const CT = 2.0; // конец кадра «КТО-ТО СТУЧИТ» (третий удар 1.12 + кровь стекает)
export const CTA_T = 5.15; // V7f-2: «ровно 3:00» — свет по биркам быстрее (было 6.4) // длина CTA от первой бирки
export const LEAD = { door: .35, board: .35, peep: 1.25 } as const; // переход: надпись уезжает / наезд в глазок
export const ctaVDur = (v: keyof typeof LEAD) => CT + LEAD[v] + CTA_T;
const FOC_AT = [1.4, 2.3, 3.2], ALL_AT = 4.1;
export const focus = (t: number) => {
  if (t < FOC_AT[0] - .2) return [1, 1, 1];
  const all = ease(t, ALL_AT - .2, ALL_AT + .2);
  return [0, 1, 2].map(i => { const on = ease(t, FOC_AT[i] - .18, FOC_AT[i] + .18) * (1 - (i < 2 ? ease(t, FOC_AT[i + 1] - .18, FOC_AT[i + 1] + .18) : 0)); return Math.max(on, all); });
};
// световое пятно: едет к той бирке, что в фокусе
export const Spot: React.FC<{ t: number; col?: string }> = ({ t, col = '255,214,150' }) => {
  const f = focus(t); const sum = f[0] + f[1] + f[2]; const y = sum ? f.reduce((s, v, i) => s + v * (CTA_ITEMS[i].y + 95), 0) / sum : 920;
  const all = ease(t, ALL_AT - .2, ALL_AT + .2), k = win(t, FOC_AT[0] - .3, FOC_AT[0]);
  return <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: k,
    background: `radial-gradient(ellipse ${lerp(620, 900, all)}px ${lerp(330, 1100, all)}px at 540px ${lerp(y, 920, all)}px, rgba(${col},.30), rgba(${col},0) 70%)`, mixBlendMode: 'screen' }} />;
};
const Soon: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: 1760, textAlign: 'center', fontFamily: 'Unb', fontWeight: 800, fontSize: 36, color: '#e5383b', letterSpacing: 6, opacity: win(t, ALL_AT, ALL_AT + .3), textShadow: '0 0 18px rgba(0,0,0,.9)' }}>БЛЭКАУТ · ЧАСТЬ 2 СКОРО</div>);

// ── A. Поверх двери: надпись уезжает наверх заголовком, дверь притухает, бирки падают на нитках ──
const OnDoor: React.FC<{ t: number }> = ({ t }) => { const tt = t - CT - LEAD.door; const k = ease(t, CT, CT + LEAD.door + .1, io);
  return (<AbsoluteFill style={{ background: '#000' }}>
    <End t={t} T={t} dur={9} cta={k} ctaMode />
    <AbsoluteFill style={{ background: 'rgba(0,0,0,.5)', opacity: k }} />
    {tt > -.2 && <><Spot t={tt} /><CtaTags t={tt} foc={focus(tt)} /><Soon t={tt} /></>}
  </AbsoluteFill>); };

// ── C. Дверь — доска дела: бирки и переписка приколоты к двери, связаны красной нитью ──
export const Note: React.FC<{ x: number; y: number; r: number; w: number; t: number; at: number; children: React.ReactNode }> = ({ x, y, r, w, t, at, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `rotate(${r}deg) scale(${lerp(1.15, 1, ease(t, at, at + .25))})`, opacity: ease(t, at, at + .2), boxShadow: '0 10px 24px rgba(0,0,0,.7)' }}>{children}
    <div style={{ position: 'absolute', left: '50%', top: -12, width: 26, height: 26, marginLeft: -13, borderRadius: 13, background: 'radial-gradient(circle at 35% 35%, #ffd36a, #a3780e 70%)', boxShadow: '0 4px 6px rgba(0,0,0,.6)' }} /></div>);
export const Bubble: React.FC<{ text: string[]; out?: boolean; st?: string }> = ({ text, out, st }) => (
  <div style={{ background: '#17212b', padding: '16px 18px', fontFamily: 'Int', fontSize: 28, color: '#e9eef3', lineHeight: 1.25 }}>
    <div style={{ background: out ? '#2b5278' : '#182533', borderRadius: 18, padding: '12px 16px' }}>{text.map((l, i) => <div key={i}>{l}</div>)}
      {st && <div style={{ marginTop: 6, fontSize: 22, color: '#ff6b6b', fontWeight: 700 }}>{st}</div>}</div></div>);
export const OnBoard: React.FC<{ t: number }> = ({ t }) => { const tt = t - CT - LEAD.board; const k = ease(t, CT, CT + LEAD.board + .1, io);
  const thread = (x1: number, y1: number, x2: number, y2: number, at: number) => { const q = ease(tt, at, at + .4); return <line x1={x1} y1={y1} x2={lerp(x1, x2, q)} y2={lerp(y1, y2, q)} stroke="#c3141e" strokeWidth={4} opacity={.85} />; };
  return (<AbsoluteFill style={{ background: '#000' }}>
    <End t={t} T={t} dur={9} cta={k} ctaMode />
    <AbsoluteFill style={{ background: 'rgba(0,0,0,.38)', opacity: k }} />
    {tt > -.2 && <>
      {/* фото: Алматы во тьме (полароид) */}
      <Note x={40} y={70} r={-6} w={250} t={tt} at={.8}><div style={{ background: '#e8e4da', padding: '12px 12px 44px' }}>
        <Img src={staticFile('v6/city-blackout.jpg')} style={{ width: 226, height: 190, objectFit: 'cover', display: 'block', filter: 'contrast(1.1) brightness(1.2)' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontFamily: 'JBM', fontWeight: 800, fontSize: 22, color: '#2a1d10' }}>АЛМАТЫ · 20:03</div></div></Note>
      <Note x={600} y={600} r={4} w={420} t={tt} at={.4}><Bubble text={['Не выходи из дома.']} /></Note>
      <Note x={60} y={1085} r={-4} w={440} t={tt} at={.65}><Bubble text={['Мы видели, что идёт', 'с запада']} /></Note>
      <Note x={60} y={1580} r={-3} w={420} t={tt} at={.9}><Bubble out text={['Ты мне очень нравишься']} st="✕ не доставлено" /></Note>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {thread(810, 600, 280, 1085, .7)}{thread(280, 1085, 270, 1580, .95)}{thread(810, 600, 165, 70, 1.15)}</svg>
      <Spot t={tt} /><CtaTags t={tt} foc={focus(tt)} pin /><Soon t={tt} /></>}
  </AbsoluteFill>); };

// ── B. Наезд в глазок: камера летит в глазок двери (540,640), за ним — пустой подъезд «рыбьим глазом» ──
const ZOOM = .85; // наезд до глазка; дальше вид из глазка раскрывается (Peep: круг растёт 0….8)
const OnPeep: React.FC<{ t: number }> = ({ t }) => { const z = t - CT; const tt = t - CT - LEAD.peep;
  const zk = ease(z, 0, ZOOM, (x: number) => x * x * x); const sc = Math.exp(lerp(0, Math.log(40), zk));
  const pt0 = z - ZOOM; const pt = pt0 < .95 ? Math.max(0, pt0) : .95 + .15 * (.5 + .5 * Math.sin((pt0 - .95) * .9 - Math.PI / 2));
  const dx = Math.sin(pt0 * .7) * 12 + Math.sin(pt0 * 1.9) * 4, dy = Math.cos(pt0 * .55) * 9 - 9, zz = lerp(1.02, 1.08, ease(pt0, 0, 7, io));
  return (<AbsoluteFill style={{ background: '#000' }}>
    {z < ZOOM + .05 && <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: '540px 640px' }}><End t={t} T={t} dur={9} cta={ease(z, 0, .4, io)} ctaMode /></AbsoluteFill>}
    {z < ZOOM + .05 && <AbsoluteFill style={{ background: '#000', opacity: ease(z, ZOOM - .25, ZOOM) }} />}
    {pt0 >= 0 && <AbsoluteFill style={{ transform: `translate(${dx}px,${dy}px) scale(${zz})`, transformOrigin: '540px 900px' }}><Peep t={pt} T={0} dur={5} /></AbsoluteFill>}
    {pt0 >= 0 && <AbsoluteFill style={{ background: 'rgba(0,0,0,.4)', opacity: ease(tt, -.3, .2) }} />}
    {tt > -.2 && <><Spot t={tt} col="220,230,255" /><CtaTags t={tt} foc={focus(tt)} /><Soon t={tt} /></>}
  </AbsoluteFill>); };

const MAPV = { door: OnDoor, peep: OnPeep, board: OnBoard } as const;
export const CtaVariant: React.FC<{ v: keyof typeof MAPV }> = ({ v }) => { const f = useCurrentFrame(), { fps, width } = useVideoConfig(); const C = MAPV[v];
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}><C t={f / fps} /></div></AbsoluteFill>); };
