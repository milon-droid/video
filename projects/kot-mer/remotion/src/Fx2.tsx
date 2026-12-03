// Фишки v3: настоящая карта мира, 9 жизней кота, шторка смены героя (кот ↔ ты).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp, eio, eout, lerp } from './lib';
import WM from './worldmap.json';

// ── карта мира (Natural Earth, без Антарктиды): Аляска подсвечена, туристы летят дугами в Талкитну ──
export const WorldMap: React.FC<{ t: number; at: number; dur: number }> = ({ t, at, dur }) => {
  const u = t - at; if (u < 0 || u > dur) return null; const k = eout(clamp(u / .3)); const o = clamp((dur - u) / .2);
  const [tx, ty] = WM.talkeetna as number[]; const cs = Object.entries(WM.cities as Record<string, number[]>);
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: 210, height: 560, background: 'linear-gradient(#0b2238,#06182a)', border: '6px solid #7fd0ff', borderRadius: 24, opacity: o, transform: `scale(${.8 + .2 * k}) rotate(-1.5deg)`, overflow: 'hidden', boxShadow: '0 16px 0 rgba(0,0,0,.4)' }}>
      <svg width={968} height={548} viewBox="-4 -30 968 548">
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={-10} x2={970} y1={i * 90 + 20} y2={i * 90 + 20} stroke="#13395a" strokeWidth={2} />)}
        <path d={WM.land} fill="#2b5f86" stroke="#0b2238" strokeWidth={1} />
        <path d={WM.alaska} fill="#ffd23f" stroke="#fff" strokeWidth={2} opacity={.75 + .25 * Math.sin(t * 6)} />
        {cs.map(([n, [x, y]], i) => { const kk = clamp((u - .35 - i * .1) / .45); const mx = (x + tx) / 2, my = Math.min(y, ty) - 90 - Math.abs(x - tx) * .12;
          return <g key={n} opacity={clamp((u - .35 - i * .1) / .1)}>
            <path d={`M${x},${y} Q${mx},${my} ${tx},${ty}`} stroke="#ff6b6b" strokeWidth={3} fill="none" strokeDasharray={`${900 * kk} 900`} strokeLinecap="round" />
            <circle cx={x} cy={y} r={7} fill="#ff6b6b" />
            {i < 6 && <text x={x + 10} y={y + 22} fontFamily="JBM" fontWeight={800} fontSize={18} fill="#ffb3b3">{n.toUpperCase()}</text>}</g>; })}
        <circle cx={tx} cy={ty} r={12 + 10 * Math.abs(Math.sin(t * 5))} fill="none" stroke="#ffd23f" strokeWidth={4} />
        <circle cx={tx} cy={ty} r={9} fill="#ffd23f" />
        <g transform={`translate(${tx + 18},${ty - 30})`}><rect x={-6} y={-30} width={196} height={40} rx={8} fill="#ffd23f" /><text x={92} y={-2} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={26} fill="#111">TALKEETNA</text></g>
      </svg>
      <div style={{ position: 'absolute', left: 24, bottom: 14, fontFamily: 'JBM', fontWeight: 800, fontSize: 28, color: '#7fd0ff' }}>THE WHOLE WORLD → ALASKA. FOR A CAT.</div>
    </div>
  );
};

// ── 9 жизней кота (вместо полоски здоровья) ──
export const Lives: React.FC<{ t: number; show: number; n: number; label: string; y?: number }> = ({ t, show, n, label, y = 170 }) => {
  if (show <= 0) return null; const low = n <= 1;
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: y, opacity: show, transform: `translateY(${(1 - show) * -80}px)`, background: 'rgba(10,10,14,.85)', border: `5px solid ${low ? '#ff3b3b' : '#ffd23f'}`, borderRadius: 22, padding: '12px 18px 14px' }}>
      <div style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: low ? '#ff5a5a' : '#ffd23f', textAlign: 'center', transform: `translateX(${low ? Math.sin(t * 60) * 5 : 0}px)` }}>{label}</div>
      <svg width={960} height={100} viewBox="0 0 960 100" style={{ display: 'block', marginTop: 4 }}>
        {Array.from({ length: 9 }, (_, i) => { const alive = i < n; const x = 50 + i * 107;
          return <g key={i} transform={`translate(${x},55) scale(${alive ? 1 + (low && i === 0 ? .15 * Math.abs(Math.sin(t * 8)) : 0) : .85})`} opacity={alive ? 1 : .4}>
            <path d="M-34,-12 L-30,-46 L-10,-26 L10,-26 L30,-46 L34,-12 C38,18 18,36 0,36 C-18,36 -38,18 -34,-12 Z" fill={alive ? '#f3a24c' : '#555'} stroke="#000" strokeWidth={4} />
            {alive ? <><circle cx={-12} cy={2} r={5} fill="#111" /><circle cx={12} cy={2} r={5} fill="#111" /><path d="M-5,14 L5,14 L0,19 Z" fill="#e8858c" /></>
              : <path d="M-18,-8 L18,24 M18,-8 L-18,24" stroke="#ff3b3b" strokeWidth={7} strokeLinecap="round" />}
          </g>; })}
      </svg>
    </div>
  );
};

// ── смена героя: кот ↔ ты. Цветная шторка закрывает экран (под ней склейка), сжимается в косую плашку с подписью, уезжает ──
export const Switch: React.FC<{ t: number; at: number; text: string; you?: boolean }> = ({ t, at, text, you }) => {
  const u = t - at + .28; if (u < 0 || u > 1.25) return null;
  const inn = eout(clamp(u / .28)), out = eio(clamp((u - .85) / .35));
  const x = (1 - inn) * 1400 - out * 1500; const bg = you ? '#ff4b5c' : '#ffd23f'; const fg = you ? '#fff' : '#111';
  const h = lerp(2600, 300, eout(clamp((u - .3) / .32))); const top = 940 - h / 2;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: -300, right: -300, top: top - 22, height: h + 44, background: '#000', transform: `translateX(${x * 1.1}px) skewY(-8deg)` }} />
      <div style={{ position: 'absolute', left: -300, right: -300, top, height: h, background: bg, transform: `translateX(${x}px) skewY(-8deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <span style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: Math.min(104, 1500 / text.length), color: fg, letterSpacing: -2, transform: `translateX(${(1 - inn) * 300 - u * 30}px) skewY(8deg) rotate(-8deg)`, whiteSpace: 'nowrap' }}>{text}</span>
      </div>
    </AbsoluteFill>
  );
};
