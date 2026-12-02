// Фишки поверх сцен: табло STUBBS vs YOU, досье, плашки-факты, полоска здоровья, карточка-представление, глитч.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, eio, eout, lerp, pop } from './lib';

const ink = { WebkitTextStroke: '8px #000', paintOrder: 'stroke fill' } as const;

// ── табло ──
export type Row = { at: number; label: string; a: string; b: string };
export const Scoreboard: React.FC<{ t: number; rows: Row[]; show: number; y?: number; final?: number }> = ({ t, rows, show, y = 150, final = 0 }) => {
  if (show <= 0) return null;
  const vis = rows.filter((r) => t >= r.at); const score = vis.length;
  const k = eout(show);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: y, transform: `translateY(${(1 - k) * -400}px) rotate(${-1.5 + Math.sin(t * 2) * .3}deg)`, background: 'linear-gradient(#1b1d29,#10111a)', border: '6px solid #ffd23f', borderRadius: 26, padding: '16px 22px 18px', boxShadow: '0 16px 0 rgba(0,0,0,.45)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Mont', fontWeight: 900, color: '#fff' }}>
        <span style={{ fontSize: 44, color: '#ffd23f' }}>STUBBS</span>
        <span style={{ textAlign: 'center', display: 'inline-block' }}><span style={{ display: 'block', fontFamily: 'JBM', fontWeight: 800, fontSize: 22, color: '#ff6b6b', letterSpacing: 3 }}>{score ? `ROUND ${score} · FIGHT` : 'FIGHT'}</span><span style={{ fontSize: 64, transform: `scale(${1 + .3 * Math.exp(-Math.max(0, t - (vis[vis.length - 1]?.at ?? -9)) * 6)})`, display: 'inline-block' }}>{score} : 0</span></span>
        <span style={{ fontSize: 44, color: '#ff6b6b' }}>YOU</span>
      </div>
      {vis.map((r, i) => { const kk = pop(clamp((t - r.at) / .35));
        return <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 150px 1fr', alignItems: 'center', marginTop: 10, opacity: clamp(kk * 2), transform: `scale(${.8 + .2 * kk})` }}>
          <span style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 32, color: '#7dffa5', textAlign: 'left' }}>✓ {r.a}</span>
          <span style={{ fontFamily: 'JBM', fontWeight: 700, fontSize: 22, color: '#aab', textAlign: 'center', textTransform: 'uppercase' }}>{r.label}</span>
          <span style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 32, color: '#ff6b6b', textAlign: 'right' }}>{r.b} ✗</span></div>; })}
      {final > 0 && <div style={{ textAlign: 'center', marginTop: 10, fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: '#ffd23f', transform: `scale(${pop(final)})` }}>FLAWLESS VICTORY</div>}
    </div>
  );
};

// ── плашка-факт ──
export const Tag: React.FC<{ t: number; at: number; dur: number; title: string; text: string; x?: number; y?: number; col?: string; rot?: number; side?: 1 | -1 }> = ({ t, at, dur, title, text, x = 60, y = 300, col = '#ffd23f', rot = -3, side = -1 }) => {
  const u = t - at; if (u < 0 || u > dur) return null; const k = eout(clamp(u / .3)), o = clamp((dur - u) / .2);
  const typed = text.slice(0, Math.floor(clamp((u - .15) / .5) * text.length));
  return (
    <div style={{ position: 'absolute', left: x, top: y, maxWidth: 620, transform: `translateX(${(1 - k) * side * 700}px) rotate(${rot}deg)`, opacity: o, background: '#111', border: `5px solid ${col}`, borderRadius: 16, padding: '12px 22px 16px', boxShadow: '0 10px 0 rgba(0,0,0,.4)' }}>
      <div style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 26, color: col, letterSpacing: 2 }}>{title}</div>
      <div style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: '#fff', lineHeight: 1.1, minHeight: 44 }}>{typed}<span style={{ opacity: Math.sin(t * 20) > 0 ? 1 : 0 }}>▌</span></div>
    </div>
  );
};

// ── большая цифра ──
export const BigNum: React.FC<{ t: number; at: number; dur: number; from: number; to: number; pre?: string; post: string; y?: number; col?: string }> = ({ t, at, dur, from, to, pre = '', post, y = 700, col = '#ffd23f' }) => {
  const u = t - at; if (u < 0 || u > dur) return null; const v = Math.round(lerp(from, to, eio(clamp(u / .7)))); const o = clamp((dur - u) / .15);
  return (
    <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', opacity: o, transform: `scale(${pop(clamp(u / .3))}) rotate(-4deg)` }}>
      <div style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 190, color: col, lineHeight: .95, ...ink, WebkitTextStroke: '14px #000' }}>{pre}{v.toLocaleString('en-US')}</div>
      <div style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 56, color: '#fff', ...ink }}>{post}</div>
    </div>
  );
};

// ── досье ──
export const Dossier: React.FC<{ t: number; at: number; dur: number; rows: [string, string][]; title?: string }> = ({ t, at, dur, rows, title = 'CASE FILE: STUBBS' }) => {
  const u = t - at; if (u < 0 || u > dur) return null; const k = eout(clamp(u / .35)); const o = clamp((dur - u) / .2);
  return (
    <div style={{ position: 'absolute', left: 70, top: 240, width: 620, transform: `translate(${(1 - k) * -800}px,0) rotate(${-5 + 2 * k}deg)`, opacity: o }}>
      <div style={{ width: 240, height: 50, background: '#d9b26a', borderRadius: '14px 14px 0 0' }} />
      <div style={{ background: '#e8c787', padding: '24px 28px 26px', borderRadius: '0 14px 14px 14px', boxShadow: '0 18px 30px rgba(0,0,0,.5)' }}>
        <div style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 32, color: '#5a2a10', borderBottom: '3px solid #5a2a10', paddingBottom: 8, marginBottom: 10 }}>{title}</div>
        {rows.map(([a, b], i) => { const kk = clamp((u - .3 - i * .22) / .2);
          return <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JBM', fontWeight: 700, fontSize: 30, color: '#3a1d0a', opacity: kk, margin: '6px 0' }}><span>{a}</span><span style={{ color: '#a01818', fontWeight: 800 }}>{b}</span></div>; })}
      </div>
      <div style={{ position: 'absolute', right: -20, top: 30, width: 28, height: 110, border: '7px solid #aab', borderRadius: 14, transform: 'rotate(12deg)' }} />
    </div>
  );
};

// ── полоска здоровья ──
export const HpBar: React.FC<{ t: number; show: number; v: number; label: string; col?: string; y?: number }> = ({ t, show, v, label, y = 200 }) => {
  if (show <= 0) return null; const c = v < .3 ? '#ff3b3b' : v < .6 ? '#ffb02e' : '#3bff7a';
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: y, opacity: show, transform: `translateY(${(1 - show) * -60}px)` }}>
      <div style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: '#fff', ...ink, marginBottom: 6 }}>{label}</div>
      <div style={{ height: 46, background: '#222', border: '6px solid #000', borderRadius: 10, overflow: 'hidden', transform: `translateX(${v < .3 ? Math.sin(t * 60) * 4 : 0}px)` }}>
        <div style={{ width: `${v * 100}%`, height: '100%', background: `linear-gradient(${c},#0006)` }} /></div>
    </div>
  );
};

// ── карточка-представление (как в файтинге) ──
export const Intro: React.FC<{ t: number; at: number; dur: number; name: string; lines: string[]; col?: string; side?: 1 | -1; y?: number }> = ({ t, at, dur, name, lines, col = '#ffd23f', side = 1, y = 1090 }) => {
  const u = t - at; if (u < 0 || u > dur) return null; const k = eout(clamp(u / .25)), o = clamp((dur - u) / .2);
  return (
    <div style={{ position: 'absolute', top: y, left: 0, right: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: -40, right: -40, top: 0, height: 210, background: col, transform: `skewY(-6deg) translateX(${(1 - k) * side * 1200}px)`, boxShadow: '0 12px 0 #000' }} />
      <div style={{ position: 'relative', padding: '18px 70px', transform: `skewY(-6deg) translateX(${(1 - eout(clamp((u - .08) / .25))) * side * -900}px)` }}>
        <div style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 92, color: '#111', lineHeight: 1 }}>{name}</div>
        {lines.map((l, i) => <div key={i} style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 30, color: '#111', opacity: clamp((u - .2 - i * .12) / .15) }}>{l}</div>)}
      </div>
    </div>
  );
};

// ── мини-карта мира с пинами туристов ──
export const WorldPins: React.FC<{ t: number; at: number; dur: number }> = ({ t, at, dur }) => {
  const u = t - at; if (u < 0 || u > dur) return null; const k = eout(clamp(u / .3)); const o = clamp((dur - u) / .2);
  const pins = [[150, 120], [300, 110], [420, 90], [470, 150], [600, 110], [690, 170], [740, 120], [330, 220], [560, 240], [130, 90], [520, 70]];
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 230, height: 330, background: '#0d2236', border: '5px solid #7fd0ff', borderRadius: 20, opacity: o, transform: `scale(${.8 + .2 * k})`, overflow: 'hidden' }}>
      <svg width={960} height={330}>
        {[[80, 60, 240, 150], [300, 50, 200, 120], [430, 50, 330, 160], [340, 180, 110, 110], [650, 210, 120, 70], [110, 200, 90, 100]].map(([x, y, w, h], i) => <ellipse key={i} cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} fill="#1f4a6b" />)}
        <circle cx={150} cy={95} r={14} fill="#ffd23f" /><text x={172} y={88} fontFamily="Mont" fontWeight={900} fontSize={24} fill="#ffd23f">TALKEETNA</text>
        {pins.map(([x, y], i) => { const kk = clamp((u - .3 - i * .12) / .2); return <g key={i} opacity={kk}><line x1={x} y1={y} x2={150} y2={95} stroke="#ff6b6b" strokeWidth={2} strokeDasharray="6 6" strokeDashoffset={-t * 40} /><circle cx={x} cy={y} r={8 * kk} fill="#ff6b6b" /></g>; })}
      </svg>
      <div style={{ position: 'absolute', right: 20, bottom: 12, fontFamily: 'JBM', fontWeight: 800, fontSize: 26, color: '#7fd0ff' }}>VISITORS: FROM EVERYWHERE</div>
    </div>
  );
};

export const Glitch: React.FC<{ t: number; at: number; dur?: number }> = ({ t, at, dur = .35 }) => {
  const u = t - at; if (u < 0 || u > dur) return null; const k = 1 - u / dur;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: 8 }, (_, i) => <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: ((i * 263 + Math.floor(t * 60) * 97) % 1920), height: 20 + (i * 37) % 80, background: i % 2 ? 'rgba(255,0,80,.35)' : 'rgba(0,255,230,.3)', transform: `translateX(${Math.sin(t * 90 + i) * 80 * k}px)`, mixBlendMode: 'screen' }} />)}
      <AbsoluteFill style={{ background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 3px, transparent 3px 6px)', opacity: k }} />
    </AbsoluteFill>
  );
};

// ── FLAWLESS VICTORY (отсылка к Mortal Kombat): градиент красный→жёлтый, чёрная обводка, белая кайма, серая тень ──
export const Flawless: React.FC<{ t: number; at: number; dur: number; y?: number; d2?: number }> = ({ t, at, dur, y = 980, d2 = 0 }) => {
  const u = t - at; if (u < 0 || u > dur) return null;
  const k = clamp(u / .16); const s = lerp(2.6, 1, eout(k)) * (1 + .03 * Math.sin(u * 9)); const o = clamp((dur - u) / .2);
  const line = (txt: string, yy: number, g: string, fs: number) => (
    <g>
      {[5, 4, 3, 2, 1].map((d) => <text key={d} x={540 - d * 7} y={yy - d * 7} textAnchor="middle" fontFamily="Alfa" fontSize={fs} fill="#9b9b9b" stroke="#9b9b9b" strokeWidth={10} strokeLinejoin="round" opacity={.55} />)}
      {[5, 4, 3, 2, 1].map((d) => <text key={'t' + d} x={540 - d * 7} y={yy - d * 7} textAnchor="middle" fontFamily="Alfa" fontSize={fs} fill="#a9a9a9" stroke="#8a8a8a" strokeWidth={10} strokeLinejoin="round" opacity={.55}>{txt}</text>)}
      <text x={540} y={yy} textAnchor="middle" fontFamily="Alfa" fontSize={fs} fill="none" stroke="#fff" strokeWidth={30} strokeLinejoin="round">{txt}</text>
      <text x={540} y={yy} textAnchor="middle" fontFamily="Alfa" fontSize={fs} fill={`url(#${g})`} stroke="#000" strokeWidth={12} strokeLinejoin="round" paintOrder="stroke fill">{txt}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: 'none' }}>
      {u < .12 && <AbsoluteFill style={{ background: '#fff', opacity: (1 - u / .12) * .7 }} />}
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="fvA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff3a1e" /><stop offset=".6" stopColor="#e8301c" /><stop offset="1" stopColor="#ff8a1a" /></linearGradient>
          <linearGradient id="fvB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff8a1a" /><stop offset=".55" stopColor="#ffb21e" /><stop offset="1" stopColor="#ffe03a" /></linearGradient>
        </defs>
        <g transform={`translate(540,${y}) scale(${s}) rotate(${-2 + Math.sin(u * 3) * .8}) translate(-540,${-y})`}>
          {line('FLAWLESS', y - 20, 'fvA', 150)}
          {u >= d2 && <g transform={`translate(540,${y + 100}) scale(${lerp(1.8, 1, eout(clamp((u - d2) / .14)))}) translate(-540,${-y - 100})`}>{line('VICTORY', y + 140, 'fvB', 150)}</g>}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
