// MIKE v2 — 2.5D-миры с нарисованным Майком (как CAT MAYOR): сцена-балаган (хук), двор на рассвете, кормление пипеткой,
// лаборатория, стол с деньгами, весы, дорога-тур, мешки писем, фестиваль. Архивные фото — вставками ArchiveCard.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { W, H, clamp, eio, eout, lerp, pop, rng } from './lib';
import { Cam, Layer, Stage, Svg } from './Stage';
import { Mike, MikeHead } from './Mike';
import { ARCH, GOLD, INK, RED, SZ } from './Film';

const Vig: React.FC<{ a?: number }> = ({ a = .55 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,${a}) 100%)` }} />;

// ── вставка-доказательство: настоящее фото влетает полароидом ──
export const ArchiveCard: React.FC<{ id: string; u: number; dur?: number; x?: number; y?: number; w?: number; rot?: number; label?: string; side?: 1 | -1 }> = ({ id, u, dur = 1.8, x = 700, y = 560, w = 430, rot = 6, label = 'REAL PHOTO · 1945', side = 1 }) => {
  if (u < 0 || u > dur) return null; const [iw, ih] = SZ[id]; const h = w * ih / iw;
  const kin = eout(clamp(u / .22)); const out = eio(clamp((u - dur + .25) / .25));
  const dx = (1 - kin) * 900 * side + out * 1100 * side; const r = rot + (1 - kin) * 25 * side - out * 20 * side;
  return (
    <div style={{ position: 'absolute', left: x - w / 2 - 20 + dx, top: y - h / 2 - 20, width: w + 40, height: h + 104, background: '#f7f2e6', boxShadow: '0 30px 60px rgba(0,0,0,.55)', transform: `rotate(${r}deg) scale(${1 + (1 - kin) * .3})` }}>
      <div style={{ position: 'absolute', left: 20, top: 20, width: w, height: h, overflow: 'hidden' }}><Img src={staticFile(`img/${id}.jpg`)} style={{ width: w, height: h, filter: ARCH }} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 22, textAlign: 'center', fontFamily: 'Marker', fontSize: 38, color: RED }}>{label}</div>
      <div style={{ position: 'absolute', left: '50%', top: -24, width: 160, height: 50, marginLeft: -80, background: 'rgba(235,225,190,.85)', transform: 'rotate(-5deg)' }} />
    </div>
  );
};

// ── крупное слово/число с ударом ──
export const Slam: React.FC<{ text: string; u: number; dur?: number; y?: number; size?: number; col?: string; rot?: number; sub?: string }> = ({ text, u, dur = 1.4, y = 520, size = 170, col = GOLD, rot = -6, sub }) => {
  if (u < 0 || u > dur) return null; const k = clamp(u / .12); const o = 1 - clamp((u - dur + .15) / .15);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', transform: `translateY(-50%) rotate(${rot}deg) scale(${lerp(2.4, 1, eout(k)) * (1 + Math.exp(-u * 8) * .05)})`, opacity: o * clamp(k * 2) }}>
      <span style={{ fontFamily: 'Alfa', fontSize: size, color: col, WebkitTextStroke: '16px #000', paintOrder: 'stroke fill', lineHeight: 1, textShadow: '0 14px 0 rgba(0,0,0,.4)' }}>{text}</span>
      {sub && <div style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: size * .32, color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill' }}>{sub}</div>}
    </div>
  );
};

const bills = (u: number, seed = 7, n = 22) => { const r = rng(seed);
  return Array.from({ length: n }, (_, i) => { const x = r() * 1300 - 110, d = r() * .8, sp = 500 + r() * 400, rot = r() * 360; const uu = u - d; if (uu < 0) return null; const y = -200 + uu * sp;
    return <g key={i} transform={`translate(${x + Math.sin(uu * 3 + i) * 60},${y}) rotate(${rot + uu * 160}) scale(${.9 + (i % 3) * .2})`}><rect x={-80} y={-36} width={160} height={72} rx={6} fill="#8fc070" stroke="#2f4a22" strokeWidth={5} /><circle r={22} fill="none" stroke="#2f4a22" strokeWidth={4} /><text y={12} textAnchor="middle" fontFamily="Alfa" fontSize={34} fill="#2f4a22">$</text></g>; }); };

// ── ХУК: балаган, занавес, прожектор, Майк в цилиндре на тумбе, деньги ──
export const ShowStage: React.FC<{ t: number; u: number; money: number }> = ({ t, u, money }) => {
  const cam: Cam = { x: Math.sin(u * 1.3) * 12, y: lerp(60, -10, eio(clamp(u / 2.5))), z: lerp(-120, 220, eio(clamp(u / 2.6))), rz: Math.sin(u * 1.1) * .8, focus: 0, dof: .016 };
  const curtain = (side: number) => <path d={side < 0 ? 'M-400,-300 L380,-300 C300,200 360,900 250,2300 L-400,2300 Z' : 'M1480,-300 L700,-300 C780,200 720,900 830,2300 L1480,2300 Z'} fill="url(#curt)" />;
  return (
    <>
      <Stage cam={cam} bg="#140707">
        <Layer z={-800}><Svg><rect x={-500} y={-500} width={2100} height={2900} fill="#1d0b0b" />
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-500 + i * 160} y={-500} width={70} height={2900} fill="#2a0f0f" />)}
          <text x={540} y={420} textAnchor="middle" fontFamily="Alfa" fontSize={110} fill={GOLD} opacity={.85} style={{ filter: 'drop-shadow(0 0 18px #f2c14e)' }}>MIRACLE MIKE</text>
          {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={100 + i * 59} cy={300 + Math.sin(i / 15 * Math.PI) * -60} r={13} fill={(Math.floor(t * 8) + i) % 2 ? '#ffe9a6' : '#ff9e4a'} style={{ filter: 'drop-shadow(0 0 10px #ffcf6a)' }} />)}</Svg></Layer>
        <Layer z={-300}><Svg><defs><radialGradient id="spot1" cx=".5" cy="0" r="1"><stop offset="0" stopColor="#fff2c8" stopOpacity=".6" /><stop offset="1" stopColor="#fff2c8" stopOpacity="0" /></radialGradient></defs>
          <path d="M440,-300 L640,-300 L980,1700 L100,1700 Z" fill="url(#spot1)" /><ellipse cx={540} cy={1560} rx={420} ry={80} fill="#fff2c8" opacity={.18} /></Svg></Layer>
        <Layer z={0}><Svg><rect x={-500} y={1520} width={2100} height={900} fill="#3a1c10" /><rect x={-500} y={1520} width={2100} height={16} fill="#6b3a20" />
          <path d="M330,1540 L750,1540 L720,1300 L360,1300 Z" fill="#7a1d18" stroke={INK} strokeWidth={6} /><rect x={340} y={1270} width={400} height={40} fill={GOLD} stroke={INK} strokeWidth={6} />
          <g transform="translate(500,1270) scale(1.05)"><Mike id="hk" t={t} hat={clamp(u / .5)} proud={1} flap={money > 0 && money < 1.2 ? .5 : 0} /></g></Svg></Layer>
        <Layer z={200} noBlur><Svg>{money > 0 && bills(money, 7, 26)}</Svg></Layer>
        <Layer z={350} noBlur><Svg><defs><linearGradient id="curt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5e0d0d" /><stop offset=".5" stopColor="#a3201a" /><stop offset="1" stopColor="#5e0d0d" /></linearGradient></defs>
          {curtain(-1)}{curtain(1)}</Svg></Layer>
      </Stage><Vig a={.6} />
    </>
  );
};

// ── двор на рассвете: курятник, рыжие куры, Майк идёт без головы ──
export const Yard: React.FC<{ t: number; u: number; peck: number }> = ({ t, u, peck }) => {
  const mx = lerp(-120, 520, eio(clamp(u / 2.4)));
  const cam: Cam = { x: lerp(-260, 40, eio(clamp(u / 2.6))), y: 0, z: lerp(0, 160, eio(clamp(u / 4))), focus: 0, dof: .014 };
  const pk = peck > 0 ? (Math.sin(peck * 9) > 0 ? 1 : .2) : 0;
  return (
    <>
      <Stage cam={cam} bg="#f3c88e">
        <Layer z={-900}><Svg><defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fa7d6" /><stop offset=".55" stopColor="#f7c48a" /><stop offset=".8" stopColor="#ffdca8" /></linearGradient></defs>
          <rect x={-600} y={-500} width={2300} height={1700} fill="url(#dawn)" /><circle cx={820} cy={880} r={130} fill="#fff1c4" style={{ filter: 'drop-shadow(0 0 60px #ffd88a)' }} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={820 - 6} y={880} width={12} height={900} fill="#fff1c4" opacity={.12} transform={`rotate(${i * 30 + t * 4} 820 880)`} />)}
          <path d="M-600,1060 L-200,860 L200,1000 L560,880 L900,1010 L1300,900 L1700,1040 L1700,1300 L-600,1300 Z" fill="#a58c74" /></Svg></Layer>
        <Layer z={-450}><Svg><rect x={-600} y={1080} width={2300} height={1200} fill="#8f7754" />
          <g transform="translate(-80,700)"><path d="M0,420 L0,190 L170,60 L340,190 L340,420 Z" fill="#8a3324" stroke={INK} strokeWidth={6} /><rect x={120} y={260} width={100} height={160} fill="#4a1c14" /></g>
          <g transform="translate(660,860)"><rect x={0} y={60} width={320} height={200} fill="#b08a5a" stroke={INK} strokeWidth={6} /><path d="M-20,70 L160,-20 L340,70 Z" fill="#6b3a20" stroke={INK} strokeWidth={6} />
            <rect x={120} y={140} width={80} height={120} fill="#2a1a10" /><path d="M110,260 L210,260 L250,330 L70,330 Z" fill="#9a7448" stroke={INK} strokeWidth={4} /></g></Svg></Layer>
        <Layer z={-150}><Svg>{[[-200, 0], [120, 2], [980, 4], [1240, 1]].map(([x, ph], i) => <g key={i} transform={`translate(${x},1330) scale(.55) scale(${i % 2 ? -1 : 1},1)`}><Mike id={`hen${i}`} t={t} head coat="brown" peck={Math.max(0, Math.sin(t * 4 + ph)) * .9} /></g>)}
          {Array.from({ length: 40 }, (_, i) => { const q = rng(i + 3); return <ellipse key={i} cx={q() * 1900 - 400} cy={1350 + q() * 300} rx={6} ry={3} fill="#e6c35a" />; })}</Svg></Layer>
        <Layer z={60}><Svg><rect x={-600} y={1500} width={2300} height={900} fill="#9c8360" />
          <g transform={`translate(${mx},1560) scale(.95)`}><Mike id="yd" t={t} walk={u < 2.4 ? u * 10 : undefined} peck={pk * .9} /></g></Svg></Layer>
        <Layer z={300} noBlur><Svg>{Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-300 + i * 300},2000 C${-260 + i * 300},1700 ${-200 + i * 300},1700 ${-170 + i * 300},2000 Z`} fill="#5d7a3a" />)}</Svg></Layer>
      </Stage><Vig a={.45} />
    </>
  );
};

// ── кормление: стол, Майк крупно, рука с пипеткой ──
export const Feed: React.FC<{ t: number; u: number; drops: number }> = ({ t, u, drops }) => {
  const cam: Cam = { x: lerp(-40, 60, eio(clamp(u / 3))), y: lerp(40, -80, eio(clamp(u / 3))), z: lerp(80, 420, eio(clamp(u / 3.2))), focus: 0, dof: .02 };
  const hy = lerp(-500, 0, eout(clamp(u / .6))); const sq = drops > 0 ? Math.max(0, Math.sin(drops * 7)) : 0;
  return (
    <>
      <Stage cam={cam} bg="#2b211a">
        <Layer z={-700}><Svg><rect x={-600} y={-600} width={2300} height={3100} fill="#3b2c20" />
          <rect x={60} y={200} width={360} height={460} fill="#6d8fa8" stroke={INK} strokeWidth={10} /><path d="M240,200 L240,660 M60,430 L420,430" stroke={INK} strokeWidth={10} />
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-600} y={900 + i * 60} width={2300} height={4} fill="#2e2219" />)}
          <g transform="translate(760,520)"><rect x={-90} y={-60} width={180} height={120} rx={10} fill="#e9e1cc" stroke={INK} strokeWidth={5} /><text x={0} y={14} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={30} fill={INK}>MILK</text></g></Svg></Layer>
        <Layer z={-100}><Svg><rect x={-600} y={1380} width={2300} height={1200} fill="#7d5a3c" /><rect x={-600} y={1380} width={2300} height={18} fill="#9a7350" />
          {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M-600,${1440 + i * 50} C0,${1430 + i * 50} 600,${1460 + i * 50} 1700,${1440 + i * 50}`} stroke="#6b4a30" strokeWidth={3} fill="none" />)}
          <g transform="translate(470,1420) scale(1.25)"><Mike id="fd" t={t} squash={sq * .4} /></g></Svg></Layer>
        <Layer z={180} noBlur><Svg><g transform={`translate(${780 + Math.sin(t * 3) * 6},${200 + hy + sq * 16}) rotate(-28)`}>
          <rect x={-18} y={0} width={36} height={300} rx={14} fill="#dfeef5" opacity={.9} stroke="#555" strokeWidth={4} /><rect x={-14} y={140} width={28} height={150} fill="#f6f1e2" opacity={.9} />
          <path d="M-18,300 L0,380 L18,300 Z" fill="#dfeef5" stroke="#555" strokeWidth={4} /><rect x={-30} y={-90} width={60} height={100} rx={26} fill="#c0392b" stroke={INK} strokeWidth={5} />
          <path d="M-120,-160 C-140,-60 -90,0 -20,-20 L40,-30 C110,-60 140,-140 120,-220 Z" fill="#e8b48f" stroke={INK} strokeWidth={5} />
          <path d="M-40,-60 C-10,-90 30,-80 40,-40" stroke="#c98f6a" strokeWidth={6} fill="none" /></g>
          {drops > 0 && [0, .35, .7].map((d, i) => { const uu = ((drops - d) % 1.05 + 1.05) % 1.05; if (drops < d || uu > .45) return null;
            return <ellipse key={i} cx={640 - uu * 60} cy={520 + uu * 220} rx={12} ry={18} fill="#fbf6ea" stroke="#bbb" strokeWidth={2} opacity={1 - uu * 1.6} />; })}</Svg></Layer>
      </Stage><Vig a={.5} />
    </>
  );
};

// ── лаборатория Университета Юты ──
export const Lab: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const cam: Cam = { x: lerp(120, -60, eio(clamp(u / 3))), y: 0, z: lerp(0, 220, eio(clamp(u / 3))), ry: lerp(-3, 2, clamp(u / 3)), focus: 0, dof: .015 };
  const mg = [540 + Math.sin(u * 2.2) * 160, 1120 + Math.cos(u * 1.7) * 90];
  return (
    <>
      <Stage cam={cam} bg="#cfd8d6">
        <Layer z={-700}><Svg><rect x={-600} y={-600} width={2300} height={3100} fill="#b9c7c4" /><rect x={-600} y={1120} width={2300} height={30} fill="#8fa19d" />
          {[0, 1, 2].map((r) => <g key={r}><rect x={-200} y={360 + r * 230} width={1480} height={20} fill="#6b5238" />
            {Array.from({ length: 11 }, (_, i) => { const c = ['#4fd9ff', '#7dffa5', '#ff6b9a', '#ffd23f'][(i + r) % 4]; const hh = 80 + ((i * 7 + r * 3) % 5) * 22;
              return <g key={i} transform={`translate(${-150 + i * 135},${360 + r * 230})`}><rect x={-22} y={-hh} width={44} height={hh} rx={10} fill="#e6f2f0" opacity={.6} stroke="#55706b" strokeWidth={3} />
                <rect x={-18} y={-hh * .55} width={36} height={hh * .55 - 4} rx={8} fill={c} opacity={.75 + .2 * Math.sin(t * 3 + i)} /></g>; })}</g>)}
          <text x={540} y={250} textAnchor="middle" fontFamily="Corm" fontSize={70} fill="#3b4a47">UNIVERSITY OF UTAH · 1945</text></Svg></Layer>
        <Layer z={-120}><Svg><rect x={-100} y={1340} width={1280} height={60} fill="#e9eeec" stroke="#55706b" strokeWidth={6} /><rect x={-100} y={1400} width={1280} height={700} fill="#8fa19d" />
          <g transform="translate(470,1345) scale(.95)"><Mike id="lb" t={t} /></g></Svg></Layer>
        <Layer z={200} noBlur><Svg><g transform={`translate(${mg[0]},${mg[1]}) rotate(-30)`}><circle r={110} fill="#bfe6ff" opacity={.25} stroke="#222" strokeWidth={16} /><rect x={-16} y={110} width={32} height={200} rx={14} fill="#5a3a1e" stroke={INK} strokeWidth={5} /></g></Svg></Layer>
      </Stage><Vig a={.45} />
    </>
  );
};

// ── стол с деньгами: Майк пересчитывает выручку ──
export const MoneyDesk: React.FC<{ t: number; u: number; rain: number; fat?: number }> = ({ t, u, rain, fat = 0 }) => {
  const cam: Cam = { x: Math.sin(u * 1.4) * 10, y: lerp(-30, 30, clamp(u / 4)), z: lerp(0, 160, eio(clamp(u / 4))), focus: 0, dof: .014 };
  return (
    <>
      <Stage cam={cam} bg="#1d2a22">
        <Layer z={-600}><Svg><rect x={-600} y={-600} width={2300} height={3100} fill="#24352b" />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={-600 + i * 280} y={-600} width={120} height={3100} fill="#2b3f33" />)}
          <g transform="translate(540,560)"><circle r={150} fill="#f3e9cf" stroke="#6b4a2c" strokeWidth={14} /><line x1={0} y1={0} x2={Math.cos(t * 2) * 110} y2={Math.sin(t * 2) * 110} stroke={INK} strokeWidth={8} /><line x1={0} y1={0} x2={Math.cos(t * .3) * 70} y2={Math.sin(t * .3) * 70} stroke={INK} strokeWidth={10} /></g></Svg></Layer>
        <Layer z={-100}><Svg><g transform="translate(560,1330) scale(.9)"><Mike id="md" t={t} hat={1} fat={fat} flap={Math.max(0, Math.sin(t * 6)) * .4} proud={.6} /></g></Svg></Layer>
        <Layer z={120}><Svg><rect x={-300} y={1300} width={1680} height={90} fill="#6b4a2c" stroke={INK} strokeWidth={6} /><rect x={-300} y={1390} width={1680} height={700} fill="#4a321c" />
          {Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${80 + i * 140},1300)`}>{Array.from({ length: 3 + (i * 5) % 6 }, (_, j) => <rect key={j} x={-55} y={-22 - j * 22} width={110} height={20} rx={4} fill={j % 2 ? '#7fb062' : '#8fc070'} stroke="#2f4a22" strokeWidth={3} />)}</g>)}</Svg></Layer>
        <Layer z={260} noBlur><Svg>{rain > 0 && bills(rain, 13, 24)}</Svg></Layer>
      </Stage><Vig a={.5} />
    </>
  );
};

// ── весы: Майк толстеет ──
export const ScaleWorld: React.FC<{ t: number; u: number; k: number }> = ({ t, u, k }) => {
  const lb = lerp(2.5, 8, eio(clamp(k))); const a = lerp(-120, 120, lb / 10);
  const cam: Cam = { x: 0, y: lerp(0, 40, clamp(u / 2)), z: lerp(0, 140, eio(clamp(u / 2))), focus: 0, dof: .012 };
  return (
    <>
      <Stage cam={cam} bg="#2a2019">
        <Layer z={-500}><Svg><rect x={-600} y={-600} width={2300} height={3100} fill="#3a2c20" /><rect x={-600} y={1400} width={2300} height={1000} fill="#2a1f16" /></Svg></Layer>
        <Layer z={0}><Svg><g transform="translate(540,1330)">
          <rect x={-300} y={0} width={600} height={50} rx={14} fill="#a59f90" stroke={INK} strokeWidth={6} /><rect x={-240} y={50} width={480} height={300} rx={30} fill="#c9c2b2" stroke={INK} strokeWidth={7} />
          <circle cx={0} cy={200} r={120} fill="#f4efe2" stroke={INK} strokeWidth={7} />
          {Array.from({ length: 11 }, (_, i) => { const aa = (lerp(-120, 120, i / 10) - 90) * Math.PI / 180; return <g key={i}><line x1={Math.cos(aa) * 92} y1={200 + Math.sin(aa) * 92} x2={Math.cos(aa) * 110} y2={200 + Math.sin(aa) * 110} stroke={INK} strokeWidth={5} />
            <text x={Math.cos(aa) * 72} y={208 + Math.sin(aa) * 72} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={20} fill={INK}>{i}</text></g>; })}
          <line x1={0} y1={200} x2={Math.cos((a - 90) * Math.PI / 180) * 100} y2={200 + Math.sin((a - 90) * Math.PI / 180) * 100} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          <g transform="translate(-30,0) scale(.85)"><Mike id="sc" t={t} fat={clamp(k)} squash={Math.max(0, Math.sin(k * 14)) * .3 * (1 - clamp(k))} /></g></g></Svg></Layer>
      </Stage><Vig a={.5} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontFamily: 'Alfa', fontSize: 130, color: GOLD, WebkitTextStroke: '14px #000', paintOrder: 'stroke fill' }}>{lb.toFixed(1)} LB</div>
    </>
  );
};

// ── тур: Майк в кабриолете, мимо летят указатели городов ──
export const Road: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const cam: Cam = { x: 0, y: Math.sin(t * 20) * 3, z: 60, focus: 0, dof: .016 };
  const signs: [string, number][] = [['SALT LAKE CITY', 0], ['LONG BEACH', .55], ['PHOENIX', 1.1]];
  return (
    <>
      <Stage cam={cam} bg="#f0b070">
        <Layer z={-900}><Svg><defs><linearGradient id="des" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5aa0d8" /><stop offset=".7" stopColor="#f6c98e" /></linearGradient></defs>
          <rect x={-600} y={-600} width={2300} height={1900} fill="url(#des)" /><circle cx={300} cy={600} r={100} fill="#fff3c4" />
          {[0, 1, 2, 3].map((i) => { const x = ((i * 620 - u * 120) % 2480 + 2480) % 2480 - 700; return <path key={i} d={`M${x},1150 L${x + 200},820 L${x + 330},900 L${x + 520},1150 Z`} fill="#b86a3c" />; })}</Svg></Layer>
        <Layer z={-300}><Svg><rect x={-600} y={1150} width={2300} height={1300} fill="#d9a46a" />
          {signs.map(([n, d], i) => { const x = 1500 - (u - d) * 1500; if (x < -700 || x > 1800) return null; return <g key={i} transform={`translate(${x},1000)`}><rect x={-8} y={0} width={16} height={240} fill="#555" /><rect x={-200} y={-90} width={400} height={110} rx={10} fill="#1f6b3a" stroke="#fff" strokeWidth={6} />
            <text x={0} y={-18} textAnchor="middle" fontFamily="Osw" fontWeight={700} fontSize={50} fill="#fff">{n}</text></g>; })}
          {[0, 1, 2, 3, 4].map((i) => { const x = ((i * 300 - u * 400) % 1500 + 1500) % 1500 - 300; return <g key={i} transform={`translate(${x},1180)`}><rect x={-6} y={0} width={12} height={60} fill="#3f7a3a" /><rect x={-26} y={14} width={20} height={10} fill="#3f7a3a" /></g>; })}</Svg></Layer>
        <Layer z={0}><Svg><rect x={-600} y={1380} width={2300} height={300} fill="#4a4a4f" />{[0, 1, 2, 3, 4, 5].map((i) => { const x = ((i * 300 - u * 1300) % 1800 + 1800) % 1800 - 400; return <rect key={i} x={x} y={1520} width={160} height={16} fill="#f2e27a" />; })}
          <g transform={`translate(520,${1400 + Math.sin(t * 22) * 4})`}>
            <g transform="translate(-60,-170) scale(.55)"><Mike id="rd" t={t} hat={1} flap={.25} proud={1} /></g>
            <path d="M-300,-40 C-290,-120 -180,-140 -100,-140 L150,-140 C220,-140 280,-100 310,-40 L320,40 L-310,40 Z" fill="#c8202a" stroke={INK} strokeWidth={7} />
            <path d="M-80,-140 L-40,-220 L40,-220" fill="none" stroke="#bfe6ff" strokeWidth={8} />
            {[-190, 190].map((x) => <g key={x} transform={`translate(${x},40) rotate(${t * 900})`}><circle r={62} fill="#222" /><circle r={28} fill="#ccc" /><rect x={-4} y={-58} width={8} height={116} fill="#999" /></g>)}</g></Svg></Layer>
      </Stage><Vig a={.4} />
    </>
  );
};

// ── мешки писем засыпают Майка ──
export const MailWorld: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const r = rng(11); const L = Array.from({ length: 30 }, () => ({ x: r() * 1080, d: r() * .9, rot: r() * 360, sp: .7 + r() * .6, s: .7 + r() * .6 }));
  return (
    <>
      <Stage cam={{ x: 0, y: 0, z: lerp(0, 120, clamp(u / 2)), focus: 0, dof: .012 }} bg="#2a2219">
        <Layer z={-400}><Svg><rect x={-600} y={-600} width={2300} height={3100} fill="#3a2c20" /><rect x={-600} y={1450} width={2300} height={900} fill="#2a1f16" />
          <g transform="translate(200,520)"><rect x={0} y={0} width={240} height={160} fill="#1d4fa0" stroke={INK} strokeWidth={6} /><text x={120} y={95} textAnchor="middle" fontFamily="Osw" fontWeight={700} fontSize={44} fill="#fff">MAIL</text></g></Svg></Layer>
        <Layer z={0}><Svg><g transform="translate(540,1480) scale(.8)"><Mike id="ml" t={t} flap={.3} /></g>
          {[0, 1, 2, 3].map((i) => { const k = eout(clamp((u - i * .22) / .3)); return <g key={i} transform={`translate(${[260, 820, 420, 680][i]},${lerp(-500, [1500, 1500, 1460, 1440][i], k)}) rotate(${[-8, 6, -3, 10][i]})`}>
            <path d="M-130,0 C-160,-180 -110,-300 -60,-320 L60,-320 C110,-300 160,-180 130,0 C80,30 -80,30 -130,0 Z" fill="#c2a77a" stroke={INK} strokeWidth={7} /><path d="M-60,-320 L-40,-350 L40,-350 L60,-320" fill="none" stroke={INK} strokeWidth={7} />
            <text x={0} y={-130} textAnchor="middle" fontFamily="Osw" fontWeight={700} fontSize={46} fill={INK}>U.S. MAIL</text></g>; })}</Svg></Layer>
        <Layer z={220} noBlur><Svg>{L.map((l, i) => { const uu = u - l.d; if (uu < 0) return null; const y = -100 + uu * 900 * l.sp;
          return <g key={i} transform={`translate(${l.x + Math.sin(uu * 3 + i) * 40},${y}) rotate(${l.rot + uu * 200}) scale(${l.s})`}><rect x={-60} y={-40} width={120} height={80} fill="#f6f0e0" stroke={INK} strokeWidth={4} /><path d="M-60,-40 L0,8 L60,-40" fill="none" stroke={INK} strokeWidth={4} /><path d="M20,-10 C24,-24 44,-24 40,-8 L30,4 L20,-8 Z" fill={RED} /></g>; })}</Svg></Layer>
      </Stage><Vig a={.5} />
    </>
  );
};

// ── фестиваль: улица Фруиты, флажки, толпа, статуя Майка ──
export const Fest: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const cols = [RED, GOLD, '#2d7dd2', '#f4efe4', '#3aa55d'];
  const cam: Cam = { x: lerp(-80, 60, eio(clamp(u / 5))), y: 0, z: lerp(-60, 200, eio(clamp(u / 5))), focus: 0, dof: .014 };
  const flags = (y: number, ph: number) => Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${i * 90 - 200},${y + Math.sin(i / 15 * Math.PI) * 60} l70,0 l-35,${70 + Math.sin(t * 4 + i + ph) * 8} Z`} fill={cols[i % 5]} stroke={INK} strokeWidth={3} />);
  const q = rng(5);
  return (
    <>
      <Stage cam={cam} bg="#8cc8f0">
        <Layer z={-900}><Svg><rect x={-600} y={-600} width={2300} height={1900} fill="#8cc8f0" />
          <path d="M-600,1050 L-300,760 L-100,820 L200,640 L420,760 L700,600 L1000,780 L1300,680 L1700,900 L1700,1300 L-600,1300 Z" fill="#c2643a" /></Svg></Layer>
        <Layer z={-450}><Svg>{[[-250, 520, '#d9b48a'], [180, 600, '#c98f6a'], [640, 560, '#e0c79a'], [1050, 620, '#b9775a']].map(([x, h, c], i) => <g key={i}>
          <rect x={+x} y={1300 - +h} width={400} height={+h} fill={String(c)} stroke={INK} strokeWidth={6} />{[0, 1, 2].map((j) => <rect key={j} x={+x + 40 + j * 120} y={1300 - +h + 80} width={70} height={110} fill="#3a4a5a" />)}</g>)}
          <rect x={-600} y={1300} width={2300} height={1000} fill="#9a9a9a" /></Svg></Layer>
        <Layer z={-250}><Svg>{flags(560, 0)}{flags(760, 2)}</Svg></Layer>
        <Layer z={-80}><Svg><g transform="translate(540,1330)"><rect x={-170} y={0} width={340} height={120} fill="#7a6a5a" stroke={INK} strokeWidth={6} /><text x={0} y={78} textAnchor="middle" fontFamily="Osw" fontWeight={700} fontSize={48} fill={GOLD}>MIKE · 1945</text>
          <g transform="translate(-20,0) scale(.85)" style={{ filter: 'grayscale(1) sepia(1) hue-rotate(-20deg) saturate(2.2) brightness(.62) contrast(1.4)' }}><Mike id="st" t={0} proud={1} /></g></g></Svg></Layer>
        <Layer z={150}><Svg>{Array.from({ length: 22 }, (_, i) => { const x = i * 70 - 300 + q() * 40, h = 220 + q() * 80, b = Math.abs(Math.sin(t * 7 + i)) * 26;
          return <g key={i} transform={`translate(${x},${1900 - b})`}><rect x={-34} y={-h} width={68} height={h} rx={30} fill={['#2a2f45', '#3b2a45', '#45302a', '#2a4538'][i % 4]} /><circle cx={0} cy={-h - 30} r={36} fill={['#e0b48e', '#8d5a3c', '#f0c9a4', '#c98f6a'][i % 4]} />
            {i % 3 === 0 && <path d={`M-30,${-h - 50} L0,${-h - 130} L30,${-h - 50} Z`} fill={cols[i % 5]} />}{i % 4 === 1 && <path d={`M30,${-h + 20} L90,${-h - 120}`} stroke="#ddd" strokeWidth={8} />}</g>; })}</Svg></Layer>
        <Layer z={300} noBlur><Svg>{Array.from({ length: 50 }, (_, i) => { const x = q() * 1400 - 160, sp = 200 + q() * 300, d = q() * 2; const y = ((u + d) * sp) % 2200 - 140; return <rect key={i} x={x + Math.sin(u * 3 + i) * 30} y={y} width={18} height={10} fill={cols[i % 5]} transform={`rotate(${u * 300 + i * 40} ${x} ${y})`} />; })}</Svg></Layer>
      </Stage><Vig a={.35} />
    </>
  );
};

// голова, улетающая после топора
export const FlyHead: React.FC<{ u: number; x: number; y: number }> = ({ u, x, y }) => {
  if (u < 0 || u > 1.6) return null; const k = clamp(u / .9);
  return <Svg><g transform={`translate(${x + k * 380},${y - Math.sin(k * Math.PI) * 420 + (u > .9 ? 0 : 0)}) rotate(${u * 900}) scale(1.35)`}><MikeHead id="fh" x /></g></Svg>;
};
export { Vig };
