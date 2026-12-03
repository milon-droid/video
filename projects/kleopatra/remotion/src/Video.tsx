// CLEOPATRA: лента времени в бумажной диораме. Тайминги — T, годы — gap()/X().
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, H, W, clamp, eio, eout, lerp, pop, rng, smooth, ss } from './lib';
import { Astronaut, Castle, Colosseum, Flag, Lander, Obelisk, Palm, PaperDefs, Pyramid, Ship, Train, Workers } from './Paper';
import { Aztec, Cleo, CleoHead, Mammoth, Oxford } from './Figures';

export const T = { s2: 2.6, s3: 4.6, s3a: 8.0, s4: 9.0, s4a: 12.3, s5: 13.4, s6: 17.0, s6b: 19.0, s7: 21.4, s8: 25.2, end: 29.0 };
export const DUR = Math.round(T.end * FPS);
export const Y = { pyr: -2560, cleo: -69, moon: 1969, oxf: 1096, azt: 1428 };
// годы между событиями (нулевого года нет)
export const gap = (a: number, b: number) => b - a - (a < 0 && b > 0 ? 1 : 0);
const X = (y: number) => y + 2700; // мир: 1 px = 1 год
const fmtY = (y: number) => (y < 0 ? `${Math.round(-y)} BC` : `AD ${Math.round(y)}`);
const fmtN = (n: number) => Math.round(n).toLocaleString('en-US');
const GROUND = 1330; const Z0 = 1.25;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };
const ramp = (stops: [number, string][], y: number) => { for (let i = 0; i < stops.length - 1; i++) { const [y0, c0] = stops[i], [y1, c1] = stops[i + 1]; if (y <= y1) return mix(c0, c1, (y - y0) / (y1 - y0)); } return stops[stops.length - 1][1]; };
const SKY_T: [number, string][] = [[-3000, '#f2a76e'], [-200, '#f4b77e'], [600, '#9cc6e0'], [1700, '#86b4d8'], [1930, '#1a2244'], [3000, '#0d1230']];
const SKY_B: [number, string][] = [[-3000, '#fde3bd'], [-200, '#fbe6c4'], [600, '#e6f1ee'], [1700, '#dcebef'], [1930, '#38406c'], [3000, '#2a3158']];
const GRD: [number, string][] = [[-3000, '#e4ad6c'], [0, '#dca16a'], [500, '#a5b46e'], [1500, '#8fae6b'], [1880, '#8d9c78'], [1935, '#b8b6b4'], [3000, '#cbc9c6']];
const GRD2: [number, string][] = [[-3000, '#c98a52'], [0, '#c08550'], [500, '#7d9a58'], [1500, '#6c8f52'], [1880, '#6e7f60'], [1935, '#8f8d8b'], [3000, '#a3a19e']];

// камера: год в центре и зум
const cam = (t: number) => {
  if (t < T.s3) return { y: Y.pyr + (t - T.s2) * 12, z: Z0 };
  if (t < T.s4) return { y: lerp(Y.pyr + 24, Y.cleo, eio((t - T.s3) / (T.s3a - T.s3))), z: Z0 };
  if (t < T.s5) return { y: lerp(Y.cleo, Y.moon, eio((t - T.s4) / (T.s4a - T.s4))), z: Z0 };
  const k = eio((t - T.s5) / 1.3); return { y: lerp(Y.moon, (Y.pyr + Y.moon) / 2, k), z: lerp(Z0, .21, k) };
};

export const Phrase: React.FC<{ text: string; t: number; dur: number; y?: number; size?: number; accent?: string; rot?: number }> = ({ text, t, dur, y = 470, size = 76, accent = '#c0392b', rot = -1.5 }) => {
  if (t < 0 || t > dur) return null;
  const k = pop(clamp(t / .4)), out = clamp((t - dur + .18) / .18); const words = text.split(' ');
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `translateY(-50%) rotate(${rot}deg) scale(${(.7 + .3 * k) * (1 - out * .2)})`, opacity: clamp(k * 3) * (1 - out) }}>
      <div style={{ maxWidth: 900, background: '#fff6e4', padding: '18px 34px 22px', borderRadius: 6, boxShadow: '0 10px 0 rgba(90,45,20,.18), 0 18px 30px rgba(60,25,10,.28)', textAlign: 'center',
        fontFamily: 'Mont', fontWeight: 900, fontSize: size, lineHeight: 1.08, color: '#3a1d12', letterSpacing: -1 }}>
        {words.map((w, i) => { const kk = clamp((t - .08 - i * .06) / .25); const a = w.startsWith('*');
          return <span key={i} style={{ display: 'inline-block', margin: '0 .13em', opacity: kk > 0 ? 1 : 0, transform: `translateY(${(1 - pop(kk)) * 24}px)`, color: a ? accent : undefined }}>{w.replace(/\*/g, '')}</span>; })}
      </div>
    </div>
  );
};

export const Grain = () => (
  <svg width={W} height={H} style={{ position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: .22, pointerEvents: 'none' }}>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves={3} seed={7} /><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .35  0 0 0 .9 0" /></filter>
    <rect width={W} height={H} filter="url(#grain)" />
  </svg>
);

export const hills = (seed: number, x0: number, x1: number, step: number, amp: number): string => { const r = rng(seed); const pts: [number, number][] = [];
  for (let x = x0; x <= x1; x += step) pts.push([x, -amp * (.35 + r() * .65)]); return smooth(pts) + ` L${x1},400 L${x0},400 Z`; };
const FAR = hills(3, -2000, 9000, 260, 230), MID = hills(8, -2000, 9000, 180, 120), FRONT = hills(13, -3000, 12000, 240, 60);
const TUFTS = (() => { const r = rng(77); return Array.from({ length: 70 }, (_, i) => ({ x: -400 + i * 95 + r() * 60, y: 230 + r() * 260, s: .6 + r() * .8, k: r() < .35 ? 1 : 0 })); })();
const PALMS = [-2380, -2120, -1900, -1640, -1500, -1100, -900, -620, -400, -230, -150, 140, 260];
const snowP = (() => { const r = rng(42); return Array.from({ length: 90 }, () => ({ x: r() * W, y: r() * 960, z: .3 + r() * .7, s: r() * 6 })); })();

const Timeline: React.FC<{ t: number }> = ({ t }) => {
  const c = cam(t); const z = c.z; const cx = X(c.y);
  const sx = (y: number) => 540 + (X(y) - cx) * z;
  const lay = (f: number) => `translate(540,${GROUND}) scale(${z}) translate(${-cx * f},0)`;
  const at = (y: number, f = 1) => X(y) * f;
  const grad = (id: string, stops: [number, string][], f: number) => (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={at(-3000, f)} x2={at(3000, f)} y1={0} y2={0}>
      {stops.map(([y, col], i) => <stop key={i} offset={clamp((y + 3000) / 6000)} stopColor={col} />)}
    </linearGradient>
  );
  const sky = (k: number) => [ramp(SKY_T, c.y), ramp(SKY_B, c.y)][k];
  const night = ss(1850, 1960, c.y) * (1 - ss(T.s5, T.s5 + .8, t));
  // скобки
  const e1 = t >= T.s3a ? Y.cleo : Math.min(c.y, Y.cleo); const e2 = t >= T.s4a ? Y.moon : Math.min(Math.max(c.y, Y.cleo), Y.moon);
  const b1r = X(e1); const g1 = gap(Y.pyr, e1);
  const b2r = X(e2); const g2 = gap(Y.cleo, e2);
  const by = 1560;
  const bracket = (x0: number, x1: number, col: string, label: string, show: number, dy = 0) => show > 0 && x1 > x0 + 4 ? (
    <g opacity={show}>
      <rect x={x0} y={by - 11} width={x1 - x0} height={22} rx={6} fill={col} filter="url(#ppS)" />
      <rect x={x0 - 3} y={by - 34} width={8} height={68} rx={3} fill={col} /><rect x={x1 - 5} y={by - 34} width={8} height={68} rx={3} fill={col} />
      <text x={(x0 + x1) / 2 < 230 ? Math.max(x1 - 10, 330) : Math.min((x0 + x1) / 2, Math.max(x0 + 10, 750) + 0)} textAnchor={(x0 + x1) / 2 < 230 ? 'end' : (x0 + x1) / 2 > 750 && x0 > 600 ? 'start' : 'middle'} opacity={clamp((x1 - x0 - 120) / 160) * clamp((x1 - 300) / 120)} y={by + 92 + dy} fontFamily="Mont" fontWeight={900} fontSize={z < .5 ? 54 : 64} fill={col} stroke="#fff6e4" strokeWidth={10} paintOrder="stroke">{label}</text>
    </g>) : null;
  const flying = (t > T.s3 && t < T.s3a) || (t > T.s4 && t < T.s4a);
  const tick = z > .5 ? 100 : 500, lab = z > .5 ? 500 : 1000;
  const ticks: React.ReactNode[] = [];
  for (let y = -3000; y <= 2100; y += tick) { const x = sx(y); if (x < -60 || x > W + 60) continue; const big = y % lab === 0;
    ticks.push(<g key={y}><line x1={x} x2={x} y1={GROUND + 18} y2={GROUND + (big ? 52 : 36)} stroke="#fff3dc" strokeWidth={big ? 5 : 3} />
      {big && <text x={x} y={GROUND + 92} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={28} fill="#fff3dc">{y === 0 ? '0' : y < 0 ? `${-y} BC` : `${y}`}</text>}</g>); }
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <PaperDefs />
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky(0)} /><stop offset="1" stopColor={sky(1)} /></linearGradient>
          {grad('gF', GRD.map(([y, col]) => [y, mix(col, '#ffffff', .25)] as [number, string]), 1)}{grad('gM', GRD, 1)}{grad('gG', GRD, 1)}{grad('gFr', GRD2, 1)}
        </defs>
        <rect width={W} height={H} fill="url(#sky)" />
        {/* звёзды ночью */}
        {night > 0 && Array.from({ length: 60 }, (_, i) => { const r = rng(i + 1); return <circle key={i} cx={r() * W} cy={r() * 1000} r={1 + r() * 2.5} fill="#fff" opacity={night * (.4 + .6 * Math.abs(Math.sin(t * 2 + i)))} />; })}
        {/* солнце → Земля */}
        <g filter="url(#ppS)">
          <circle cx={850} cy={760} r={100} fill="#ffe1a0" opacity={1 - night} />
          <g opacity={night} transform="translate(840,740) scale(.9)"><circle r={95} fill="#3d7cc9" /><path d="M-60,-40 C-30,-70 10,-40 -10,-10 C-30,20 -70,0 -60,-40 Z M20,10 C50,0 70,30 50,60 C30,70 10,40 20,10 Z" fill="#6aa864" /><path d="M-80,30 C-40,60 40,70 80,20" stroke="#fff" strokeWidth={10} fill="none" opacity={.6} /></g>
        </g>
        <g transform={lay(.35)} filter="url(#ppS)"><path d={FAR} transform="scale(.35,1)" fill="url(#gF)" /></g>
        <g transform={lay(.65)} filter="url(#ppS)"><path d={MID} transform="scale(.65,1)" fill="url(#gM)" /></g>
        {/* ориентиры */}
        <g transform={lay(1)}>
          <g filter="url(#pp)">
            <g transform={`translate(${at(-2700)},0)`}><Pyramid w={320} lit="#ebbd80" dark="#bf7f4a" /></g>
            <g transform={`translate(${at(-2420)},0)`}><Pyramid w={260} lit="#ebbd80" dark="#bf7f4a" /></g>
            <g transform={`translate(${at(Y.pyr)},0)`}><Pyramid w={540} build={t < T.s3 ? .86 + .02 * (t - T.s2) : 1} /></g>
            {t < T.s3 + 1 && <g transform={`translate(${at(Y.pyr) - 260},-10)`}><polygon points="0,10 380,-300 420,-300 60,10" fill="#d49a5e" />
              <g transform={`translate(${200 + (t - T.s2) * 6},${-160 - (t - T.s2) * 5})`}><rect x={-28} y={-46} width={56} height={40} fill="#e8b97c" /><g transform="translate(-130,0)"><Workers t={t} /></g></g></g>}
            {PALMS.map((y, i) => <g key={y} transform={`translate(${at(y)},4) scale(${.8 + (i % 3) * .2})`}><Palm h={230} t={t} s={i} /></g>)}
            <g transform={`translate(${at(-1800)},0)`}><Obelisk h={230} /></g><g transform={`translate(${at(-1250)},0)`}><Obelisk h={280} /></g>
            <g transform={`translate(${at(80) + 120},0)`}><Colosseum w={340} /></g>
            <g transform={`translate(${at(Y.cleo)},${-574 * .7 + 6}) scale(.7)`}><Cleo t={t} /></g>
            <g transform={`translate(${at(1000)},0)`}><Castle w={290} /></g>
            <g transform={`translate(${at(1492)},6)`}><Ship w={270} t={t} /></g>
            <g transform={`translate(${at(1680) + clamp(t - 9, 0, 4) * 15},0)`}><Train w={300} t={t} /></g>
            <g transform={`translate(${at(Y.moon) - 30},0)`}><Lander w={250} /></g>
            <g transform={`translate(${at(Y.moon) + 170},0)`}><Flag h={190} /></g>
            <g transform={`translate(${at(Y.moon) + 110},0)`}><Astronaut h={150} t={t} wave={ss(T.s4a - .2, T.s4a + .3, t)} /></g>
          </g>
          <rect x={at(-3000)} y={-4} width={7000} height={300} fill="url(#gG)" />
        </g>
        {/* полоса-линейка */}
        <rect x={0} y={GROUND + 10} width={W} height={100} fill="#6b3f28" filter="url(#pp)" />
        {ticks}
        <g transform={lay(1.35)} filter="url(#pp)"><path d={FRONT} transform={`translate(0,${200}) scale(1.35,1)`} fill="url(#gFr)" />
          {TUFTS.map((q, i) => { const x = q.x * 1.35 * 1.2; 
            return q.k ? <ellipse key={i} cx={x} cy={q.y} rx={46 * q.s} ry={24 * q.s} fill="#4a2a18" opacity={.18} /> :
              <path key={i} d={`M${x - 30 * q.s},${q.y} Q${x - 26 * q.s},${q.y - 50 * q.s} ${x - 10 * q.s},${q.y - 70 * q.s} Q${x - 6 * q.s},${q.y - 30 * q.s} ${x},${q.y - 80 * q.s} Q${x + 8 * q.s},${q.y - 30 * q.s} ${x + 22 * q.s},${q.y - 60 * q.s} Q${x + 24 * q.s},${q.y - 20 * q.s} ${x + 30 * q.s},${q.y} Z`} fill="#000" opacity={.16} />; })}
        </g>
        {/* общий план: метки событий */}
        {z < .6 && [[Y.pyr, 'pyr'], [Y.cleo, 'cleo'], [Y.moon, 'moon']].map(([yy, k], i) => { const o = ss(.6, .3, z); const x = sx(yy as number);
          return <g key={i} transform={`translate(${x},${1080}) scale(${o})`} filter="url(#pp)"><circle r={95} fill="#fff6e4" /><circle r={82} fill={k === 'moon' ? '#141a36' : '#f7c48a'} />
            <clipPath id={'mk' + i}><circle r={82} /></clipPath><g clipPath={`url(#mk${i})`}>
            {k === 'pyr' && <g transform="translate(0,52)"><Pyramid w={150} /></g>}
            {k === 'cleo' && <g transform="translate(-14,26) scale(.62)"><CleoHead t={t} /></g>}
            {k === 'moon' && <g><rect x={-90} y={30} width={180} height={60} fill="#c9c7c4" /><g transform="translate(-10,40)"><Lander w={80} /></g></g>}</g>
            <polygon points="-16,92 16,92 0,140" fill="#fff6e4" /></g>; })}
        {bracket(sx(Y.pyr), lerp(sx(Y.pyr), 540 + (b1r - cx) * z, 1), '#c0392b', `${fmtN(g1)} years`, ss(T.s3, T.s3 + .3, t))}
        {bracket(sx(Y.cleo), 540 + (b2r - cx) * z, '#2c6aa8', `${fmtN(g2)} years`, ss(T.s4, T.s4 + .3, t), z < .5 ? 0 : 0)}
      </svg>
      {/* счётчик года */}
      {t < T.s5 + .5 && <div style={{ position: 'absolute', top: 175, width: '100%', textAlign: 'center', opacity: 1 - ss(T.s5, T.s5 + .5, t) }}>
        <div style={{ display: 'inline-block', background: '#3a1d12', color: '#fff3dc', fontFamily: 'Mont', fontWeight: 900, fontSize: 92, padding: '6px 40px 10px', borderRadius: 14,
          boxShadow: '0 10px 24px rgba(40,15,5,.35)', transform: `scale(${1 + (flying ? .04 * Math.sin(t * 40) : 0)})` }}>{fmtY(c.y)}</div>
      </div>}
      {flying && <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(255,240,220,.0), rgba(255,240,220,.18) 50%, rgba(255,240,220,0))', opacity: .6 }} />}
    </AbsoluteFill>
  );
};

const Hook: React.FC<{ t: number }> = ({ t }) => {
  const k1 = pop(clamp((t - .35) / .45)), k2 = pop(clamp((t - 1.55) / .45));
  const card = (y: number, k: number, child: React.ReactNode, label: string, col: string) => (
    <g transform={`translate(800,${y}) scale(${k}) rotate(${(1 - k) * 20})`} opacity={clamp(k * 2)}>
      <g filter="url(#pp)"><circle r={175} fill="#fff6e4" /><circle r={158} fill={col} /></g>
      <clipPath id={'hc' + y}><circle r={158} /></clipPath><g clipPath={`url(#hc${y})`} filter="url(#ppS)">{child}</g>
      <text y={225} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={44} fill="#3a1d12">{label}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 40% 55%, #fde3bd 0%, #f2b27a 75%)' }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <PaperDefs />
        <g filter="url(#pp)" transform={`translate(${300 + t * 8},${1080}) scale(${3.9 + t * .06})`}><CleoHead t={t} /></g>
        {card(780, k1, <g><rect x={-200} y={-200} width={400} height={400} fill="#141a36" />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={-130 + i * 50} cy={-110 + (i % 3) * 30} r={3} fill="#fff" />)}
          <circle cx={70} cy={-70} r={34} fill="#3d7cc9" /><path d="M-200,60 Q 0,20 200,60 L200,200 L-200,200 Z" fill="#c9c7c4" /><g transform="translate(-40,80)"><Lander w={110} /></g><g transform="translate(60,84)"><Astronaut h={90} t={t} wave={1} /></g></g>, '1969', '#141a36')}
        {card(1290, k2, <g><rect x={-200} y={-200} width={400} height={400} fill="#f7c48a" /><circle cx={70} cy={-70} r={40} fill="#ffe1a0" /><path d="M-200,80 L200,80 L200,200 L-200,200 Z" fill="#e4ad6c" /><g transform="translate(0,82)"><Pyramid w={260} /></g></g>, '2560 BC', '#f7c48a')}
        {/* «ближе — дальше»: пунктир-нить от лица до карточек */}
        <path d={`M560,${960} Q 640,870 ${lerp(560, 640, k1)},${lerp(960, 820, k1)}`} stroke="#3a1d12" strokeWidth={5} strokeDasharray="10 12" fill="none" opacity={k1 > .1 ? .6 : 0} />
      </svg>
      <Phrase text="Cleopatra lived closer to the *Moon* *landing*" t={t - .05} dur={1.5} y={400} />
      <Phrase text="…than to the *pyramids.*" t={t - 1.55} dur={T.s2 - 1.55} y={400} size={86} />
    </AbsoluteFill>
  );
};

const Split: React.FC<{ t: number }> = ({ t }) => {
  const u = t - T.s6;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <PaperDefs />
        <defs><linearGradient id="egS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2a76e" /><stop offset="1" stopColor="#fde3bd" /></linearGradient>
          <linearGradient id="snS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fc0de" /><stop offset="1" stopColor="#e9f2fa" /></linearGradient></defs>
        {/* Египет */}
        <rect width={W} height={960} fill="url(#egS)" />
        <circle cx={820} cy={260} r={90} fill="#ffe1a0" filter="url(#ppS)" />
        <g filter="url(#ppS)"><path d={hills(5, -100, 1200, 200, 120)} transform="translate(0,880)" fill="#efc48c" /></g>
        <g filter="url(#pp)" transform={`translate(${520 - u * 10},880)`}><Pyramid w={620} build={.8 + u * .015} />
          <polygon points="-330,0 -10,-310 30,-310 -270,0" fill="#d49a5e" /><g transform={`translate(${-150 + u * 14},${-150 - u * 13})`}><rect x={-30} y={-48} width={60} height={42} fill="#e8b97c" /><g transform="translate(-140,0)"><Workers t={t} n={5} /></g></g></g>
        <rect y={880} width={W} height={80} fill="#c98a52" filter="url(#pp)" />
        {/* остров Врангеля */}
        <rect y={960} width={W} height={960} fill="url(#snS)" />
        <path d="M0,1120 L1080,1080 L1080,1250 L0,1250 Z" fill="#b9d3ea" opacity={.6} />
        <g filter="url(#ppS)"><path d={hills(21, -100, 1200, 220, 160)} transform="translate(0,1560)" fill="#dce9f4" /></g>
        <g filter="url(#pp)" transform={`translate(${lerp(-100, 640, clamp(u / 4.4))},1700) scale(.95)`}><Mammoth t={t} /></g>
        <g filter="url(#pp)"><path d={hills(33, -100, 1200, 160, 50)} transform="translate(0,1740)" fill="#f7fbff" /></g>
        {snowP.map((p, i) => <circle key={i} cx={(p.x + Math.sin(t + p.s) * 20 + u * 30 * p.z) % W} cy={960 + (p.y + u * 120 * p.z) % 960} r={2 + p.z * 4} fill="#fff" opacity={.9} />)}
        <line x1={0} x2={W} y1={960} y2={960} stroke="#fff6e4" strokeWidth={14} filter="url(#pp)" />
      </svg>
      <div style={{ position: 'absolute', top: 960, width: '100%', textAlign: 'center', transform: 'translateY(-50%)' }}>
        <span style={{ background: '#3a1d12', color: '#fff3dc', fontFamily: 'Mont', fontWeight: 900, fontSize: 64, padding: '6px 34px 10px', borderRadius: 12 }}>2560 BC</span>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1010, fontFamily: 'Mont', fontWeight: 800, fontSize: 34, color: '#2c4a6a', opacity: ss(.4, .8, u) }}>EGYPT ↑ · ↓ WRANGEL ISLAND</div>
      <Phrase text="While they built the pyramids…" t={u - .1} dur={T.s6b - T.s6} y={430} size={72} />
      <Phrase text="*woolly* *mammoths* were still alive." t={u - 2.0} dur={T.s7 - T.s6b} y={1230} size={74} accent="#2c6aa8" rot={1.2} />
    </AbsoluteFill>
  );
};

const Cards: React.FC<{ t: number }> = ({ t }) => {
  const u = t - T.s7;
  const card = (x: number, d: number, child: React.ReactNode, year: string, name: string, col: string) => { const k = eout(clamp((u - d) / .45)); const b = pop(clamp((u - d) / .6));
    return (
      <div style={{ position: 'absolute', left: x, top: 640, width: 440, height: 700, transform: `translateY(${(1 - k) * -1300}px) rotate(${(x < 500 ? -3 : 3) * b}deg)`, background: '#fff6e4', borderRadius: 10, boxShadow: '0 14px 0 rgba(90,45,20,.16), 0 24px 40px rgba(60,25,10,.3)' }}>
        <svg width={440} height={420} style={{ position: 'absolute', top: 20 }}><PaperDefs /><rect x={20} y={0} width={400} height={400} rx={6} fill={col} /><g filter="url(#pp)" transform="translate(220,370)">{child}</g></svg>
        <div style={{ position: 'absolute', top: 450, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: 110, color: '#3a1d12' }}>{year}</div>
        <div style={{ position: 'absolute', top: 590, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: 34, color: '#7a4a2e' }}>{name}</div>
      </div>);
  };
  const win = ss(1.6, 2.0, u);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #fbe6c4 0%, #efc08c 80%)' }}>
      {card(60, .15, <Oxford w={260} />, '1096', 'Oxford: first classes', '#bcd3e6')}
      {card(580, .55, <g transform="scale(.9)"><Aztec w={300} /></g>, '1428', 'Aztec Empire founded', '#f4c27f')}
      <div style={{ position: 'absolute', left: 60, top: 1380, width: 440, textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: 54, color: '#c0392b', transform: `scale(${pop(win)})`, opacity: win }}>332 years older</div>
      <Phrase text="*Oxford* is older than the *Aztec* *Empire.*" t={u - .05} dur={T.s8 - T.s7} y={400} size={76} />
    </AbsoluteFill>
  );
};

const End: React.FC<{ t: number }> = ({ t }) => {
  const u = t - T.s8; const k = pop(clamp(u / .6)); const draw = clamp((u - .1) / .9);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 42%, #fde3bd 0%, #e9a96e 85%)' }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <PaperDefs />
        <g transform={`translate(540,760) scale(${k})`}>
          <g filter="url(#pp)">
            <rect x={-380} y={-170} width={760} height={340} rx={170} fill="#e7b83f" />
            <rect x={-350} y={-140} width={700} height={280} rx={140} fill="#fff6e4" />
            <rect x={390} y={-170} width={34} height={340} rx={8} fill="#e7b83f" />
          </g>
          <rect x={-366} y={-156} width={732} height={312} rx={156} fill="none" stroke="#c48f22" strokeWidth={5} strokeDasharray="14 10" strokeDashoffset={-u * 30} />
          <text x={0} y={44} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={150} fill="#3a1d12" fillOpacity={draw} stroke="#3a1d12" strokeWidth={3} strokeDasharray={1600} strokeDashoffset={1600 * (1 - draw)}>glean.</text>
        </g>
        {[[150, 1060, <Pyramid key="p" w={170} />], [540, 1080, <g key="m" transform="scale(.32)"><Mammoth t={t} walk={0} /></g>], [930, 1060, <g key="a"><Astronaut h={120} t={t} wave={1} /></g>]].map(([x, y, el], i) => (
          <g key={i} filter="url(#pp)" transform={`translate(${x},${y}) scale(${pop(clamp((u - .6 - i * .15) / .4))})`}>{el as React.ReactNode}</g>))}
      </svg>
      <Phrase text="Which one broke your *brain?*" t={u - 1.1} dur={10} y={1300} size={80} />
      <div style={{ position: 'absolute', top: 1440, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: 44, color: '#3a1d12', opacity: ss(1.6, 1.9, u) }}>tell us in the comments ↓</div>
    </AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const cuts = [T.s2, T.s6, T.s7, T.s8]; const dc = Math.min(...cuts.map((c) => Math.abs(t - c))); const whip = clamp(1 - dc / .1);
  let scene: React.ReactNode;
  if (t < T.s2) scene = <Hook t={t} />;
  else if (t < T.s6) scene = <>
    <Timeline t={t} />
    <Phrase text="Sounds wrong? Let's *measure.*" t={t - T.s2 - .1} dur={T.s3 - T.s2 - .1} y={420} />
    <Phrase text="*Cleopatra* is born." t={t - T.s3a} dur={T.s4 - T.s3a} y={420} />
    <Phrase text="*Moon* landing." t={t - T.s4a} dur={T.s5 - T.s4a} y={420} accent="#2c6aa8" />
    <Phrase text="To her, the pyramids were *ancient* history." t={t - T.s5 - 1.1} dur={T.s6 - T.s5 - 1.1} y={420} size={72} />
  </>;
  else if (t < T.s7) scene = <Split t={t} />;
  else if (t < T.s8) scene = <Cards t={t} />;
  else scene = <End t={t} />;
  return (
    <AbsoluteFill style={{ background: '#f2b27a', overflow: 'hidden' }}>
      <AbsoluteFill style={{ filter: whip > 0 ? `blur(${whip * 9}px)` : undefined, transform: `scale(${1 + whip * .05})` }}>{scene}</AbsoluteFill>
      <Grain />
    </AbsoluteFill>
  );
};
