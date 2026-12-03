// Слои поверх кадра: субтитры, табло СИЛА/ЗДОРОВЬЕ/АУРА, окно системы, инфо-стенд закона мира, бирки, звуковые слова,
// штамп, карточка выбора, финальная плашка, зерно и виньетка.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, FONT, DISPLAY, SUB, MONO, WHO_COL } from '../theme';
import { clamp, lerp, out, spr, win } from '../anim';

// Свет персонажей (v14, 2026-12-01, «перерисуй всё» до уровня Короля/развилки): тушевой контур + контровая кромка со стороны света
// (сверху-справа) + мягкая собственная тень снизу-слева. Цвет кромки и тени — по сцене (prop light/shade у Frame).
export const LitDefs: React.FC<{ light?: string; shade?: string; k?: number }> = ({ light = '#fff0cc', shade = '#2a1448', k = 1 }) => (<defs>
  <filter id="charLit" x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius={3.2} result="dil" /><feFlood floodColor="#160c1c" result="ink" /><feComposite in="ink" in2="dil" operator="in" result="outline" />
    <feOffset in="SourceAlpha" dx={-9} dy={7} result="o1" /><feComposite in="SourceAlpha" in2="o1" operator="out" result="rimA" /><feGaussianBlur in="rimA" stdDeviation={1.6} result="rimB" />
    <feFlood floodColor={light} floodOpacity={.75 * k} /><feComposite in2="rimB" operator="in" result="rimC" /><feComposite in="rimC" in2="SourceAlpha" operator="in" result="rim" />
    <feOffset in="SourceAlpha" dx={22} dy={-16} result="o2" /><feComposite in="SourceAlpha" in2="o2" operator="out" result="shA" /><feGaussianBlur in="shA" stdDeviation={7} result="shB" />
    <feFlood floodColor={shade} floodOpacity={.42 * k} /><feComposite in2="shB" operator="in" result="shC" /><feComposite in="shC" in2="SourceAlpha" operator="in" result="sh" />
    <feMerge><feMergeNode in="outline" /><feMergeNode in="SourceGraphic" /><feMergeNode in="sh" /><feMergeNode in="rim" /></feMerge></filter>
  {/* v21 (2026-12-02, «лицо не делай грязным»): Person — собственная тень только ниже подбородка (y > −505 в координатах Person) */}
  <filter id="charLitP" x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius={3.2} result="dil" /><feFlood floodColor="#160c1c" result="ink" /><feComposite in="ink" in2="dil" operator="in" result="outline" />
    <feOffset in="SourceAlpha" dx={-9} dy={7} result="o1" /><feComposite in="SourceAlpha" in2="o1" operator="out" result="rimA" /><feGaussianBlur in="rimA" stdDeviation={1.6} result="rimB" />
    <feFlood floodColor={light} floodOpacity={.75 * k} /><feComposite in2="rimB" operator="in" result="rimC" /><feComposite in="rimC" in2="SourceAlpha" operator="in" result="rim" />
    <feOffset in="SourceAlpha" dx={22} dy={-16} result="o2" /><feComposite in="SourceAlpha" in2="o2" operator="out" result="shA" /><feGaussianBlur in="shA" stdDeviation={7} result="shB" />
    <feFlood x={-3000} y={-505} width={6000} height={4000} floodColor={shade} floodOpacity={.42 * k} /><feComposite in2="shB" operator="in" result="shC" /><feComposite in="shC" in2="SourceAlpha" operator="in" result="sh" />
    <feMerge><feMergeNode in="outline" /><feMergeNode in="SourceGraphic" /><feMergeNode in="sh" /><feMergeNode in="rim" /></feMerge></filter></defs>);
export const Frame: React.FC<{ children: React.ReactNode; bg?: string; style?: React.CSSProperties; light?: string; shade?: string }> = ({ children, bg = '#000', style, light, shade }) =>
  <AbsoluteFill style={{ background: bg, ...style }}><svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}><LitDefs light={light} shade={shade} />{children}</svg></AbsoluteFill>;
export const Cam: React.FC<{ z?: number; fx?: number; fy?: number; dx?: number; dy?: number; rot?: number; children: React.ReactNode }> = ({ z = 1, fx = 540, fy = 960, dx = 0, dy = 0, rot = 0, children }) =>
  <g transform={`translate(${fx + dx},${fy + dy}) rotate(${rot}) scale(${z}) translate(${-fx},${-fy})`}>{children}</g>;
const stroke = (w: number, c = '#14121c') => `${w}px ${c}`;

// ───── субтитры: 1–2 строки, слова загораются по голосу, акцент жёлтым; у говорящих в кадре — бирка имени ─────
export type Word = { text: string; t: number; accent: boolean };
export type Phrase = { who: string; a: number; b: number; words: Word[] };
export const Captions: React.FC<{ t: number; caps: Phrase[]; names: Record<string, string>; top?: number }> = ({ t, caps, names, top = 1290 }) => {
  /* v14 (2026-12-01, «и субтитры, и фонт»): Rubik, слова выскакивают по голосу с пружиной, акцент — золото со свечением, двойная обводка, имя — игровая плашка */
  const p = caps.find(q => t >= q.a && t < q.b); if (!p) return null; const fa = out(win(t, p.a - .02, p.a + .12)); const col = WHO_COL[p.who] || C.text;
  const name = p.who !== 'zk' && p.who !== 'max' && !(p as any).noName ? names[p.who] : null;
  return (<div style={{ position: 'absolute', left: 50, width: 880, top, transform: `translate(0,-50%) translateY(${(1 - fa) * 16}px)`, opacity: fa, textAlign: 'center' }}>
    {name && <div style={{ display: 'inline-block', position: 'relative', marginBottom: 12, padding: '7px 22px', borderRadius: 10, ...rpgPanel(col), color: col, fontFamily: DISPLAY, fontWeight: 800, fontSize: 26, letterSpacing: 2, textShadow: `0 0 12px ${col}` }}>{name}</div>}
    <div style={{ fontFamily: SUB, fontWeight: 900, fontSize: 74, lineHeight: 1.1, textTransform: 'uppercase', letterSpacing: .5, wordSpacing: 8 }}>
      {p.words.map((w, i) => { const on = t >= w.t, k = spr(t, w.t, { damping: 9, stiffness: 260 }); return (<React.Fragment key={i}>{i > 0 && ' '}<span style={{ display: 'inline-block', color: !on ? 'rgba(230,232,240,.5)' : w.accent ? '#ffd23f' : col,
        WebkitTextStroke: stroke(13), paintOrder: 'stroke fill', transform: on ? `translateY(${(1 - k) * 10}px) scale(${lerp(w.accent ? 1.3 : 1.12, 1, k)})` : undefined,
        textShadow: on && w.accent ? '0 0 22px rgba(255,190,40,.75), 0 6px 0 #14121c, 0 8px 16px rgba(0,0,0,.6)' : '0 6px 0 #14121c, 0 8px 16px rgba(0,0,0,.6)' }}>{w.text}</span></React.Fragment>); })}</div></div>); };
export const BottomShade: React.FC = () => <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(10,8,20,.42) 78%, rgba(10,8,20,.55) 100%)' }} />;

// ───── табло героя ─────
export type Stats = { str: number; hp: number; aura: number; hit: number; gain: number; loss: number; hpBar?: number; strGain?: number; strAt?: number; hpGain?: number; hpAt?: number; auraFrom?: number; auraAt?: number };
// ───── RPG-интерфейс v2 (2026-12-01, «интерфейс тоже можно получше»): стекло, светящаяся рамка, уголки, блик ─────
export const rpgPanel = (col: string, extra: React.CSSProperties = {}): React.CSSProperties => ({ background: `linear-gradient(160deg, rgba(48,36,86,.9) 0%, rgba(16,12,32,.94) 55%, rgba(10,8,22,.96) 100%)`,
  border: `2.5px solid ${col}`, boxShadow: `0 0 22px ${col}66, inset 0 0 26px ${col}22, inset 0 2px 0 rgba(255,255,255,.18), 0 10px 30px rgba(0,0,0,.45)`, overflow: 'hidden', ...extra });
export const Corners: React.FC<{ col: string; sz?: number }> = ({ col, sz = 22 }) => (<>{[[0, 0], [1, 0], [0, 1], [1, 1]].map(([r, b], i) => <div key={i} style={{ position: 'absolute', width: sz, height: sz,
  [r ? 'right' : 'left']: 6, [b ? 'bottom' : 'top']: 6, borderColor: col, borderStyle: 'solid', borderWidth: 0, [b ? 'borderBottomWidth' : 'borderTopWidth']: 4, [r ? 'borderRightWidth' : 'borderLeftWidth']: 4, filter: `drop-shadow(0 0 6px ${col})` } as React.CSSProperties} />)}</>);
export const Shine: React.FC<{ t: number; period?: number; ph?: number }> = ({ t, period = 3.2, ph = 0 }) => { const k = ((t + ph) % period) / .7; if (k > 1) return null;
  return <div style={{ position: 'absolute', top: -20, bottom: -20, width: 90, left: `${-20 + k * 130}%`, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.28), rgba(255,255,255,0))', transform: 'skewX(-20deg)', pointerEvents: 'none' }} />; };

export const Hud: React.FC<{ t: number; st: Stats; t0: number }> = ({ t, st, t0 }) => {
  const plate = (i: number, icon: string, label: string, val: string, col: string, extra?: React.ReactNode, flashCol?: string, flashK = 0, shakeK = 0) => {
    const k = spr(t, t0 + i * .95, { damping: 11, stiffness: 140 }); const sx = Math.sin(t * 70) * 10 * shakeK;
    return (<div key={i} style={{ position: 'absolute', top: 205, left: 64 + i * 322, width: 300, height: 132, borderRadius: 18, ...rpgPanel(col), ...(flashK > 0 ? { background: `color-mix(in srgb, ${flashCol} ${Math.round(flashK * 70)}%, rgba(20,16,36,.9))`, boxShadow: `0 0 ${40 * flashK}px ${flashCol}` } : {}), transform: `translate(${sx}px, ${(1 - k) * -260}px) scale(${lerp(.6, 1, k)})`, opacity: clamp(k * 2), boxSizing: 'border-box', padding: '12px 18px', fontFamily: FONT, color: C.text, overflow: 'visible' }}>
      <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: 1.5, color: col, fontFamily: DISPLAY, display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ fontSize: 30 }}>{icon}</span>{label}</div>
      <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.05, fontFamily: FONT, textShadow: `0 0 18px ${col}88` }}>{val}</div>{extra}<Corners col={col} sz={16} /><Shine t={t} period={5} ph={i * .4} /></div>); };
  const aK = st.auraAt != null ? clamp((t - st.auraAt) / .45) : 1, auraShow = Math.round(lerp(st.auraFrom ?? st.aura, st.aura, aK));
  const gainK = clamp(1 - (t - st.gain) / .7), lossK = clamp(1 - (t - st.loss) / .7), hitK = clamp(1 - (t - st.hit) / .5);
  const pop = (txt: string, col: string, t1: number) => { const k = (t - t1) / 1.1; if (k < 0 || k > 1) return null; return <div style={{ position: 'absolute', right: 6, top: 60 - k * 70, fontSize: 44, fontWeight: 900, color: col, opacity: 1 - k * k, WebkitTextStroke: stroke(6), paintOrder: 'stroke fill', fontFamily: FONT }}>{txt}</div>; };
  return (<>{plate(0, '⚔', 'СИЛА', String(st.str), '#ff8a5a', pop(`+${st.strGain ?? 1}`, C.green, st.strAt ?? st.gain), C.green, st.str > 1 ? clamp(1 - (t - (st.strAt ?? st.gain)) / .7) : 0)}
    {plate(1, '❤', 'ЗДОРОВЬЕ', String(st.hp), '#ff4a6a', st.hpAt != null ? pop(`+${st.hpGain}`, C.green, st.hpAt) : st.hpBar != null && <div style={{ position: 'absolute', left: 120, right: 18, top: 78, height: 18, borderRadius: 9, background: 'rgba(255,255,255,.15)' }}><div style={{ width: `${(st.hpBar ?? 1) * 100}%`, height: '100%', borderRadius: 9, background: (st.hpBar ?? 1) < .35 ? C.red : '#ff4a6a' }} /></div>, st.hpAt != null ? C.green : C.red, st.hpAt != null ? clamp(1 - (t - st.hpAt) / .7) : hitK, st.hpAt != null ? 0 : hitK)}
    {plate(2, '✦', 'АУРА', String(auraShow), C.gold, <>{st.auraAt != null && st.aura > (st.auraFrom ?? 0) && pop(`+${st.aura - (st.auraFrom ?? 0)}`, C.gold, st.auraAt)}{st.auraAt != null && st.aura < (st.auraFrom ?? 0) && pop(`${st.aura - (st.auraFrom ?? 0)}`, C.red, st.auraAt)}</>, st.aura >= (st.auraFrom ?? 0) ? C.gold : C.red, Math.max(st.aura > 0 ? gainK * (st.gain === st.auraAt || st.gain > -1 ? 1 : 0) : 0, lossK), lossK)}</>); };

// ───── окно «системы» (голограмма) ─────
export const SysWindow: React.FC<{ t: number; t0: number; title: string; sub?: string; y?: number; col?: string }> = ({ t, t0, title, sub, y = 760, col = C.teal }) => {
  const k = out(win(t, t0, t0 + .35)), sc = spr(t, t0, { damping: 13 }); if (t < t0) return null;
  return (<div style={{ position: 'absolute', left: 90, width: 900, top: y, transform: `scale(${lerp(.7, 1, sc)},${lerp(.05, 1, k)})`, opacity: k, borderRadius: 18, ...rpgPanel(col, { background: 'linear-gradient(160deg, rgba(14,60,86,.88), rgba(8,22,40,.92))' }), padding: '26px 30px', fontFamily: FONT, color: '#e8fbff', textAlign: 'center' }}><Corners col={col} /><Shine t={t} />
    <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 6, color: col }}>◆ СИСТЕМА ◆</div><div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.1, marginTop: 6, fontFamily: DISPLAY, textShadow: `0 0 20px ${col}` }}>{title}</div>
    {sub && <div style={{ fontSize: 34, fontWeight: 700, marginTop: 8, opacity: .9 }}>{sub}</div>}</div>); };

// ───── инфо-стенд «Закон вселенной» ─────
export type StandLine = { t: number; icon?: string; text: string; col?: string; big?: boolean };
export const InfoStand: React.FC<{ t: number; num: string; title: string; lines: StandLine[]; art?: React.ReactNode; col?: string; top?: number }> = ({ t, num, title, lines, art, col = C.teal, top = 420 }) => {
  const k = spr(t, 0, { damping: 13, stiffness: 120 });
  return (<AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 38%, ${col}33 0%, #1a1438 35%, #0a0818 75%)` }}>
    <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: .25 }}>{Array.from({ length: 30 }, (_, i) => <path key={i} d={`M0,${i * 70 + (t * 20) % 70} L1080,${i * 70 + (t * 20) % 70}`} stroke={col} strokeWidth={1} />)}</svg>
    <div style={{ position: 'absolute', left: 70, width: 940, top, transform: `translateY(${(1 - k) * 120}px) scale(${lerp(.9, 1, k)})`, opacity: clamp(k * 1.5), borderRadius: 26, ...rpgPanel(col), padding: '28px 40px 36px', fontFamily: FONT, color: C.text }}><Corners col={col} sz={30} /><Shine t={t} period={4} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}><div style={{ background: col, color: '#10122a', fontWeight: 900, fontSize: 30, padding: '8px 18px', borderRadius: 12, letterSpacing: 2 }}>{num}</div>
        <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 4, color: col }}>ЗАКОНЫ МИРА</div></div>
      <div style={{ fontWeight: 800, fontSize: 54, lineHeight: 1.1, marginTop: 18, textTransform: 'uppercase', fontFamily: DISPLAY }}>{title}</div>
      {art && <div style={{ height: 380, marginTop: 20, position: 'relative' }}><svg viewBox="0 0 860 380" width="860" height="380" style={{ position: 'absolute', inset: 0 }}>{art}</svg></div>}
      <div style={{ marginTop: 18 }}>{lines.map((l, i) => { const kk = out(win(t, l.t, l.t + .3)); return (<div key={i} style={{ display: 'flex', gap: 18, alignItems: 'center', marginTop: 16, opacity: kk, transform: `translateX(${(1 - kk) * -60}px)` }}>
        {l.icon && <div style={{ fontSize: 46, width: 64, textAlign: 'center', color: l.col || col }}>{l.icon}</div>}<div style={{ fontSize: l.big ? 50 : 42, fontWeight: l.big ? 900 : 800, lineHeight: 1.15, color: l.col || C.text }}>{l.text}</div></div>); })}</div></div></AbsoluteFill>); };

// ───── бирка-ярлык ─────
export const Tag: React.FC<{ t: number; t0: number; x: number; y: number; title: string; sub?: string; col?: string; tx?: number; ty?: number; w?: number; k2?: number }> = ({ t, t0, x, y, title, sub, col = C.red, tx, ty, w = 560, k2 = 1 }) => {
  const k = out(win(t, t0, t0 + .3)); if (t < t0) return null;
  return (<>{tx != null && <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}><path d={`M${x + 20},${y + 40} L${tx},${ty}`} stroke={col} strokeWidth={5} strokeDasharray={`${k * 600} 600`} /><circle cx={tx} cy={ty} r={10 * k} fill={col} /></svg>}
    <div style={{ position: 'absolute', left: x, top: y, width: w, transformOrigin: '0 0', transform: `translateX(${(1 - k) * -40}px) scale(${k2})`, opacity: k, ...rpgPanel(col), borderLeft: `10px solid ${col}`, borderRadius: 12, padding: '12px 20px', fontFamily: FONT, color: C.text }}><Shine t={t} period={4} ph={1} />
      <div style={{ fontSize: 38, fontWeight: 800, lineHeight: 1.1, fontFamily: DISPLAY }}>{title}</div>{sub && <div style={{ fontSize: 30, fontWeight: 800, color: col, marginTop: 4 }}>{sub}</div>}</div></>); };

// ───── звуковое слово и штамп ─────
export const Onomato: React.FC<{ t: number; t0: number; x: number; y: number; text: string; col?: string; size?: number; rot?: number; dur?: number }> = ({ t, t0, x, y, text, col = C.yellow, size = 150, rot = -8, dur = 1.1 }) => {
  if (t < t0 || t > t0 + dur) return null; const k = spr(t, t0, { damping: 8, stiffness: 220 }), o = clamp((t0 + dur - t) / .2);
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${k})`, opacity: o, fontFamily: DISPLAY, fontWeight: 900, fontSize: size * .82, color: col, WebkitTextStroke: stroke(15), paintOrder: 'stroke fill', textShadow: `0 10px 0 #14121c, 0 0 34px ${col}aa`, whiteSpace: 'nowrap' }}>{text}</div>; }; /* v14: Unbounded, свечение */
export const Stamp: React.FC<{ t: number; t0: number; text: string; sub?: string; col?: string; y?: number; size?: number; rot?: number }> = ({ t, t0, text, sub, col = C.yellow, y = 820, size = 230, rot = -6 }) => {
  if (t < t0) return null; const k = out(win(t, t0, t0 + .22)), sc = lerp(3, 1, k), bl = (1 - k) * 12;
  return (<div style={{ position: 'absolute', left: 0, width: 1080, top: y, textAlign: 'center', transform: `rotate(${rot}deg) scale(${sc})`, opacity: clamp(k * 2), filter: `blur(${bl}px)` }}>
    <div style={{ display: 'inline-block', fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, color: col, WebkitTextStroke: stroke(22), paintOrder: 'stroke fill', textShadow: '0 16px 0 #14121c' }}>{text}</div>
    {sub && <div style={{ marginTop: 18 }}><span style={{ background: '#ffd23f', color: '#14121c', fontFamily: FONT, fontWeight: 900, fontSize: 54, padding: '8px 28px', borderRadius: 10 }}>{sub}</span></div>}</div>); };
export const Flash: React.FC<{ t: number; t0: number; dur?: number; col?: string }> = ({ t, t0, dur = .25, col = '#fff' }) => { const k = clamp(1 - (t - t0) / dur); if (t < t0 || k <= 0) return null; return <AbsoluteFill style={{ background: col, opacity: k }} />; };

// ───── карточка выбора ─────
export const Choice: React.FC<{ t: number; left: { title: string; sub: string; col: string; art: React.ReactNode; size?: number }; right: { title: string; sub: string; col: string; art: React.ReactNode; size?: number }; center?: React.ReactNode }> = ({ t, left, right, center }) => {
  const kl = spr(t, .15, { damping: 12 }), kr = spr(t, .4, { damping: 12 }), pulse = .5 + .5 * Math.sin(t * 6);
  const half = (side: 0 | 1, o: typeof left, k: number) => (<div style={{ position: 'absolute', top: 0, bottom: 0, left: side ? 540 : 0, width: 540, overflow: 'hidden', transform: `translateX(${(1 - k) * (side ? 560 : -560)}px)` }}>
    <svg viewBox="0 0 540 1920" width="540" height="1920" style={{ position: 'absolute', inset: 0 }}>{o.art}</svg>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1020, height: 330, background: 'linear-gradient(180deg, rgba(8,6,16,0), rgba(8,6,16,.78) 30%, rgba(8,6,16,.78) 70%, rgba(8,6,16,0))' }} />{/* v15b: подложка — акцент на текстах */}
    <div style={{ position: 'absolute', left: 30, right: 30, top: 1090, textAlign: 'center', fontFamily: FONT }}>
      <div style={{ display: 'inline-block', background: o.col, color: '#14121c', fontWeight: 900, fontSize: 30, padding: '6px 16px', borderRadius: 10 }}>{side ? 'ВАРИАНТ Б' : 'ВАРИАНТ А'}</div>
      <div style={{ fontWeight: 900, fontSize: o.size ?? 54, lineHeight: 1.0, color: '#fff', fontFamily: DISPLAY, WebkitTextStroke: stroke(12), paintOrder: 'stroke fill', marginTop: 10, whiteSpace: 'nowrap', transform: `scale(${1 + pulse * .04})`, filter: `drop-shadow(0 0 18px ${o.col})` }}>{o.title}</div>
      <div style={{ fontWeight: 800, fontSize: 32, color: o.col, marginTop: 8, WebkitTextStroke: stroke(6), paintOrder: 'stroke fill' }}>{o.sub}</div></div></div>);
  return (<AbsoluteFill style={{ background: '#14121c' }}>{half(0, left, kl)}{half(1, right, kr)}
    <div style={{ position: 'absolute', left: 528, top: 0, width: 24, height: 1920, background: 'linear-gradient(180deg, #ffd23f, #fff, #ffd23f)', boxShadow: '0 0 30px #ffd23f', transform: `scaleY(${out(win(t, .5, .9))})` }} />
    <div style={{ position: 'absolute', left: 540, top: 600, transform: `translate(-50%,-50%) scale(${spr(t, .7, { damping: 9 })})`, width: 150, height: 150, borderRadius: 75, background: '#ffd23f', border: '8px solid #14121c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 50, color: '#14121c' }}>ИЛИ</div>
    {center}</AbsoluteFill>); };

export const EndCard: React.FC<{ t: number }> = ({ t }) => { const k = out(win(t, 0, .35)), k2 = out(win(t, .35, .7));
  return (<AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, #3a2a6a, #120e22 75%)' }}>
    <div style={{ position: 'absolute', top: 640, left: 60, width: 960, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 1.02, color: C.yellow, WebkitTextStroke: stroke(14), paintOrder: 'stroke fill', opacity: k, transform: `scale(${lerp(1.25, 1, k)})` }}>СЕРИЯ 2</div>
    <div style={{ position: 'absolute', top: 760, left: 60, width: 960, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.1, color: '#fff', opacity: k2 }}>ПО ВАШЕМУ ВЫБОРУ</div>
    <div style={{ position: 'absolute', top: 920, left: 60, width: 960, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 46, color: C.teal, opacity: out(win(t, .7, 1.0)) }}>ПИШИ В КОММЕНТАХ 👇</div></AbsoluteFill>); };

export const PartSticker: React.FC<{ t: number; t0: number; t1: number }> = ({ t, t0, t1 }) => { if (t < t0 || t > t1) return null; const k = spr(t, t0, { damping: 10 });
  return (<div style={{ position: 'absolute', left: 96, top: 380, rotate: '-4deg', scale: String(k), background: '#ffd23f', padding: '10px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 46, color: '#14121c', boxShadow: '0 8px 20px rgba(0,0,0,.45)' }}>СЕРИЯ 1</div>); };

export const Post: React.FC<{ t: number }> = ({ t }) => (<AbsoluteFill style={{ pointerEvents: 'none' }}>
  <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: .1 }}><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} seed={Math.floor(t * 30) % 97} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#grain)" /></svg>
  <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.28) 100%)' }} /></AbsoluteFill>);
export { MONO };
