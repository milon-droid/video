// Текст фразами (слова выскакивают), выноски, монитор ЭКГ
import React from 'react';
import { clamp, eout, pop, smooth } from './lib';

// Фраза: слова по очереди; *слово* — акцентный цвет. t — сек от начала фразы, out — сек до конца (уход).
export const Phrase: React.FC<{ text: string; t: number; dur: number; y?: number; size?: number; accent?: string; per?: number }> = ({ text, t, dur, y = 1290, size = 92, accent = '#5fe3ff', per = .09 }) => {
  if (t < 0 || t > dur) return null;
  const out = clamp((t - (dur - .2)) / .2);
  const words = text.split(' ');
  return (<>
    <div style={{ position: 'absolute', left: -100, right: -100, top: y - size * 1.6, height: size * 3.2, background: 'radial-gradient(ellipse at center, rgba(1,12,30,.62) 0%, rgba(1,12,30,0) 68%)', opacity: 1 - out }} />
    <div style={{ position: 'absolute', left: 70, right: 70, top: y, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: size, lineHeight: 1.08, color: '#fff', letterSpacing: -1, opacity: 1 - out }}>
      {words.map((w, i) => { const k = clamp((t - i * per) / .35); const a = w.startsWith('*'); const ww = w.replace(/\*/g, '');
        return <span key={i} style={{ display: 'inline-block', margin: '0 .14em', opacity: k > 0 ? 1 : 0, transform: `translateY(${(1 - pop(k)) * 40}px) scale(${.6 + .4 * pop(k)})`, color: a ? accent : '#fff',
          textShadow: '0 4px 0 rgba(0,20,50,.55), 0 10px 30px rgba(0,10,30,.6)' }}>{ww}</span>; })}
    </div></>
  );
};

// Выноска: линия от точки к подписи
export const Callout: React.FC<{ t: number; x: number; y: number; tx: number; ty: number; label: string; color?: string }> = ({ t, x, y, tx, ty, label, color = '#7fe8ff' }) => {
  if (t < 0) return null; const k = eout(t / .4), k2 = clamp((t - .25) / .3);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <circle cx={x} cy={y} r={10 * k} fill="none" stroke={color} strokeWidth={4} />
        <line x1={x} y1={y} x2={x + (tx - x) * k} y2={y + (ty - y) * k} stroke={color} strokeWidth={4} />
      </svg>
      <div style={{ position: 'absolute', left: tx, top: ty, transform: `translate(-50%,-50%) scale(${.7 + .3 * pop(k2)})`, opacity: k2,
        fontFamily: 'JBM', fontWeight: 700, fontSize: 38, color: '#062038', background: color, padding: '8px 18px', borderRadius: 12, whiteSpace: 'nowrap', boxShadow: `0 0 24px ${color}88` }}>{label}</div>
    </>
  );
};

// ЭКГ: amp(t) — 1 бьётся, 0 — прямая. beats при периоде p.
const ecg = (u: number) => { const x = ((u % 1) + 1) % 1;
  return -Math.exp(-((x - .2) ** 2) / .002) * 12 + Math.exp(-((x - .36) ** 2) / .0002) * 18 - Math.exp(-((x - .4) ** 2) / .00025) * 90 + Math.exp(-((x - .44) ** 2) / .0003) * 30 - Math.exp(-((x - .66) ** 2) / .004) * 18; };

export const Ecg: React.FC<{ t: number; amp: (t: number) => number; show: number; x?: number; y?: number; p?: number; label?: string }> = ({ t, amp, show, x = 60, y = 200, p = .72, label = 'MAIN HEART' }) => {
  if (show <= 0) return null;
  const w = 560, h = 200, span = 2.4; const pts: [number, number][] = [];
  for (let i = 0; i <= 120; i++) { const tt = t - span + span * i / 120; pts.push([20 + (w - 40) * i / 120, h * .58 + ecg(tt / p + .1) * amp(tt)]); }
  const a = amp(t); const dead = a < .2; const col = dead ? '#ff4d6a' : '#5fffb0';
  const bpm = Math.round(60 / p * a);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: show, transform: `scale(${.85 + .15 * eout(show)})`, transformOrigin: 'left top',
      background: 'rgba(3,22,40,.72)', border: `3px solid ${col}`, borderRadius: 24, boxShadow: `0 0 30px ${col}55, inset 0 0 30px ${col}22`, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 22, top: 12, fontFamily: 'JBM', fontWeight: 700, fontSize: 26, color: col, letterSpacing: 2 }}>{label}</div>
      <div style={{ position: 'absolute', right: 22, top: 8, fontFamily: 'JBM', fontWeight: 800, fontSize: 40, color: col }}>{dead ? '0' : bpm} <span style={{ fontSize: 22 }}>BPM</span></div>
      <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={i * 50} x2={i * 50} y1={0} y2={h} stroke={col} opacity={.08} />)}
        <path d={smooth(pts)} stroke={col} strokeWidth={5} fill="none" style={{ filter: `drop-shadow(0 0 6px ${col})` }} />
      </svg>
    </div>
  );
};
