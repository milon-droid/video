// Интерфейсы обычной жизни v15 (2026-12-01, «интерфейсы тоже везде меняй, в обычной жизни другой, в другом мире другой, и шрифты»):
// смартфон — белые карточки, мягкие тени, шрифт Inter, оранжевый акцент приложения доставки «ШАВА.EXPRESS».
// Другой мир (тот свет, Эльдория) — rpgPanel/Unbounded в Ui.tsx. Не смешивать.
import React from 'react';
import { clamp, spr, out, win, lerp } from '../anim';

export const APP = 'Int', ORANGE = 'linear-gradient(135deg,#ff9a3a,#ff4a3a)';
const card: React.CSSProperties = { position: 'absolute', fontFamily: APP, background: 'rgba(255,255,255,.96)', borderRadius: 34, boxShadow: '0 18px 50px rgba(10,10,30,.45), 0 2px 0 rgba(255,255,255,.6) inset', color: '#14121c' };
const Icon: React.FC<{ s?: number }> = ({ s = 74 }) => <div style={{ width: s, height: s, borderRadius: s * .26, background: ORANGE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * .56, boxShadow: '0 4px 10px rgba(255,80,40,.4)' }}>🌯</div>;

// пуш-уведомление сверху (выезжает пружиной, чуть покачивается)
export const Push: React.FC<{ t: number; t0: number; t1?: number; x?: number; y?: number; w?: number; title: string; body: React.ReactNode }> = ({ t, t0, t1 = 99, x = 70, y = 300, w = 940, title, body }) => {
  if (t < t0) return null; const k = spr(t, t0, { damping: 13 }), o = clamp((t1 - t) / .2);
  return (<div style={{ ...card, left: x, top: y, width: w, padding: '22px 26px', display: 'flex', gap: 22, alignItems: 'center', transform: `translateY(${(1 - k) * -260}px)`, opacity: o, backdropFilter: 'blur(10px)' }}>
    <Icon /><div style={{ flex: 1 }}><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 600, color: '#8a8a9a' }}><span>ШАВА.EXPRESS</span><span>сейчас</span></div>
      <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.15 }}>{title}</div><div style={{ fontSize: 32, fontWeight: 600, color: '#4a4a5a', lineHeight: 1.2 }}>{body}</div></div></div>); };

// экран приложения доставки в телефоне: статус-бар, карта с маршрутом и курьером, заказ, ETA
export const DeliveryApp: React.FC<{ t: number; t0: number; x: number; y: number; s?: number }> = ({ t, t0, x, y, s = 1 }) => { if (t < t0) return null;
  const k = spr(t, t0, { damping: 12 }), r = out(win(t, t0 + .3, t0 + 1.6)), step = t - t0;
  return (<div style={{ position: 'absolute', left: x, top: y, width: 500, transform: `scale(${k * s}) rotate(-3deg)`, transformOrigin: '0 100%', background: '#0a0a10', borderRadius: 64, padding: 14, boxShadow: '0 40px 80px rgba(0,0,0,.6)', fontFamily: APP }}>
    <div style={{ background: '#f6f6fa', borderRadius: 52, overflow: 'hidden', height: 860, position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '18px 36px 6px', fontSize: 24, fontWeight: 700 }}><span>03:00</span><span style={{ width: 120, height: 30, background: '#0a0a10', borderRadius: 20 }} /><span>▮▮▮ 12%</span></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '8px 26px' }}><Icon s={58} /><div><div style={{ fontSize: 30, fontWeight: 900 }}>ШАВА.EXPRESS</div><div style={{ fontSize: 20, fontWeight: 600, color: '#8a8a9a' }}>доставка 24/7 · ★ 4.9</div></div></div>
      {/* карта */}
      <svg width={472} height={330} style={{ display: 'block' }}><rect width={472} height={330} fill="#e6ecf2" />
        {[40, 120, 210, 290].map(v => <rect key={v} x={0} y={v} width={472} height={18} fill="#fff" />)}{[60, 190, 330, 420].map(v => <rect key={v} x={v} y={0} width={18} height={330} fill="#fff" />)}
        <rect x={250} y={140} width={60} height={50} rx={8} fill="#b8e0c0" /><rect x={90} y={230} width={80} height={40} rx={8} fill="#c8d4f0" />
        <path d="M69,300 L69,129 L339,129 L339,49 L429,49" stroke="#ff6a3a" strokeWidth={8} fill="none" strokeDasharray={`${r * 700} 700`} strokeLinecap="round" />
        <circle cx={429} cy={49} r={16} fill="#2ecc71" stroke="#fff" strokeWidth={5} />
        {(() => { const u = r * .85, pts = [[69, 300], [69, 129], [339, 129], [339, 49]]; let d = u * 520, px = 69, py = 300; for (let i = 0; i < 3; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay); if (d <= L) { px = ax + (bx - ax) * d / L; py = ay + (by - ay) * d / L; break; } d -= L; px = bx; py = by; }
          return <g><circle cx={px} cy={py} r={30} fill="#ff6a3a" opacity={.25} /><circle cx={px} cy={py} r={20} fill="#ff6a3a" stroke="#fff" strokeWidth={5} /><text x={px} y={py + 7} fontSize={20} textAnchor="middle">🛵</text></g>; })()}</svg>
      <div style={{ padding: '18px 26px' }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: '#8a8a9a' }}>КУРЬЕР В ПУТИ</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}><span style={{ fontSize: 76, fontWeight: 900, lineHeight: 1 }}>{Math.max(1, 15 - Math.floor(step * 2))}</span><span style={{ fontSize: 34, fontWeight: 700 }}>мин</span></div>
        <div style={{ height: 12, background: '#e0e0ea', borderRadius: 6, margin: '10px 0 16px' }}><div style={{ width: `${20 + r * 60}%`, height: 12, background: ORANGE, borderRadius: 6 }} /></div>
        {[['🌯', 'Шавуха XXL', '× 1'], ['🥤', 'Кола', 'нет в наличии']].map(([e, a, b], i) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 30, fontWeight: 700, padding: '6px 0', opacity: clamp((step - .4 - i * .3) / .2) }}><span>{e}</span><span style={{ flex: 1 }}>{a}</span><span style={{ color: i ? '#e5383b' : '#8a8a9a', fontSize: i ? 22 : 30 }}>{b}</span></div>)}
        <div style={{ marginTop: 14, background: ORANGE, color: '#fff', borderRadius: 24, textAlign: 'center', fontSize: 32, fontWeight: 900, padding: '14px 0' }}>✓ ЗАКАЗ ПРИНЯТ</div></div></div></div>); };
