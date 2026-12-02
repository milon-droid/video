// OCTOPUS: монтаж по раскадровке plan.md. Все тайминги — в T.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, H, W, clamp, eio, eout, lerp, pop, ss } from './lib';
import { Octopus, mantleXY } from './Octopus';
import { OpenWater, Reef, Particles } from './Ocean';
import { Callout, Ecg, Phrase } from './Ui';

export const T = { s1: 0, s2: 2.2, s3: 5.2, s4: 8.6, s5: 12.0, s5b: 12.7, s5c: 13.9, s6: 16.0, s6b: 18.0, s7: 20.0, s8: 24.0, end: 27.0 };
export const DUR = Math.round(T.end * FPS);

const Oct: React.FC<{ x: number; y: number; s: number; r?: number; blur?: number } & React.ComponentProps<typeof Octopus>> = ({ x, y, s, r = 0, blur = 0, ...p }) => (
  <svg width={W} height={H} style={{ position: 'absolute', inset: 0, filter: blur ? `blur(${blur}px)` : undefined, overflow: 'visible' }}>
    <defs><linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4fdfff" stopOpacity="0" /><stop offset="1" stopColor="#4fdfff" stopOpacity=".45" /></linearGradient></defs>
    <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}><Octopus {...p} /></g>
  </svg>
);

// главное сердце: бьётся всегда, кроме рывка (12.6–17.9) — по сценарию
const mainAmp = (t: number) => (t < T.s5 + .6 ? 1 : t < T.s7 + 1.0 ? 0 : ss(T.s7 + 1.0, T.s7 + 1.4, t));

const Vignette = () => <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,8,25,.55) 100%)' }} />;

const Molecule: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0) return null; const k = pop(clamp(t / .5)), k2 = pop(clamp((t - .35) / .5));
  const card = (x: number, kk: number, title: string, atom: string, col: string, glow: string, two: boolean) => (
    <div style={{ position: 'absolute', left: x, top: 470, width: 430, height: 470, transform: `scale(${kk})`, opacity: clamp(kk), background: 'rgba(4,24,48,.78)', border: `3px solid ${col}`, borderRadius: 32, boxShadow: `0 0 40px ${glow}66` }}>
      <div style={{ textAlign: 'center', fontFamily: 'JBM', fontWeight: 800, fontSize: 40, color: col, marginTop: 24, letterSpacing: 3 }}>{title}</div>
      <svg width={430} height={300} style={{ position: 'absolute', top: 90 }}>
        <polygon points="215,40 345,150 215,260 85,150" fill="none" stroke={col} strokeWidth={4} opacity={.5} />
        {[[215, 40], [345, 150], [215, 260], [85, 150]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={18} fill="#1d3b5c" stroke={col} strokeWidth={3} />)}
        {two ? <>
          <circle cx={165} cy={150} r={46} fill={glow} style={{ filter: `drop-shadow(0 0 18px ${glow})` }} /><circle cx={265} cy={150} r={46} fill={glow} style={{ filter: `drop-shadow(0 0 18px ${glow})` }} />
          <text x={165} y={165} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={42} fill="#031a30">{atom}</text><text x={265} y={165} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={42} fill="#031a30">{atom}</text>
        </> : <>
          <circle cx={215} cy={150} r={58} fill={glow} style={{ filter: `drop-shadow(0 0 18px ${glow})` }} />
          <text x={215} y={168} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={54} fill="#2a0410">{atom}</text>
        </>}
      </svg>
      <div style={{ position: 'absolute', bottom: 26, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: 36, color: '#fff' }}>{two ? 'copper → blue' : 'iron → red'}</div>
    </div>
  );
  return <>{card(70, k, 'YOU', 'Fe', '#ff8a9a', '#ff3355', false)}{card(580, k2, 'OCTOPUS', 'Cu', '#7fe8ff', '#3d9bff', true)}</>;
};

const Gauge: React.FC<{ t: number; v: number; label: string }> = ({ t, v, label }) => {
  const k = pop(clamp(t / .4)); if (t < 0) return null;
  const a = -120 + 240 * v;
  return (
    <div style={{ position: 'absolute', left: 640, top: 220, width: 380, height: 300, transform: `scale(${k})`, transformOrigin: 'center', background: 'rgba(3,22,40,.75)', border: '3px solid #ffb36b', borderRadius: 26 }}>
      <div style={{ fontFamily: 'JBM', fontWeight: 700, fontSize: 26, color: '#ffb36b', textAlign: 'center', marginTop: 12, letterSpacing: 2 }}>{label}</div>
      <svg width={380} height={240} style={{ position: 'absolute', top: 40 }}>
        <path d="M70,190 A120,120 0 0 1 310,190" stroke="#2f5878" strokeWidth={22} fill="none" />
        <path d="M250,85 A120,120 0 0 1 310,190" stroke="#ff4d6a" strokeWidth={22} fill="none" />
        <g transform={`translate(190,190) rotate(${a})`}><line x1={0} y1={0} x2={0} y2={-105} stroke="#fff" strokeWidth={7} strokeLinecap="round" /></g>
        <circle cx={190} cy={190} r={14} fill="#fff" />
      </svg>
    </div>
  );
};

const Battery: React.FC<{ t: number; v: number }> = ({ t, v }) => {
  if (t < 0) return null; const k = pop(clamp(t / .4)); const col = v < .3 ? '#ff4d6a' : v < .6 ? '#ffc54d' : '#5fffb0';
  return (
    <div style={{ position: 'absolute', left: 660, top: 240, transform: `scale(${k})`, fontFamily: 'JBM', fontWeight: 700, fontSize: 28, color: col, letterSpacing: 2 }}>
      ENERGY
      <div style={{ marginTop: 10, width: 320, height: 110, border: `5px solid ${col}`, borderRadius: 18, padding: 10, position: 'relative' }}>
        <div style={{ width: `${v * 100}%`, height: '100%', background: col, borderRadius: 8, boxShadow: `0 0 20px ${col}` }} />
        <div style={{ position: 'absolute', right: -22, top: 32, width: 14, height: 36, background: col, borderRadius: 4 }} />
      </div>
    </div>
  );
};

// пузырьковый след
const Trail: React.FC<{ t: number; pts: (u: number) => [number, number]; t0: number }> = ({ t, pts, t0 }) => (
  <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
    {Array.from({ length: 40 }, (_, i) => { const u = t - i * .03; if (u < t0) return null; const [x, y] = pts(u); const age = (t - u);
      return <circle key={i} cx={x + Math.sin(i * 7.1) * 30 * age * 3} cy={y + age * 60} r={6 + (i % 5) * 4 + age * 30} fill="none" stroke="#d8f6ff" strokeWidth={3} opacity={clamp(.8 - age * 1.2)} />; })}
  </svg>
);

const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const w = 1080; const pts: string[] = []; const n = 200; const drawn = clamp(t / 1.2);
  for (let i = 0; i <= n * .56 * drawn; i++) { const x = i / n * w; const u = x / w;
    const pk = [0.1, 0.24, 0.38].reduce((acc, c, j) => acc + Math.exp(-((u - c) ** 2) / .00012) * (j === 2 ? -260 : -170) + Math.exp(-((u - c - .02) ** 2) / .00012) * 90, 0);
    pts.push(`${x.toFixed(1)},${(700 + pk).toFixed(1)}`); }
  const word = clamp((t - .9) / .9);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, #0b3d6e 0%, #041a36 60%, #020a18 100%)' }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <polyline points={pts.join(' ')} fill="none" stroke="#4fb0ff" strokeWidth={9} strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 10px #2f7dff) drop-shadow(0 0 30px #2f7dff)' }} />
        {[0.1, 0.24, 0.38].map((c, j) => { const k = pop(clamp((t - c * 1.2 - .1) / .35)); const big = j === 2;
          return <g key={j} transform={`translate(${c * w},${big ? 400 : 490}) scale(${k * (big ? 2.4 : 1.6)})`}><path d="M0,14 C-22,0 -26,-16 -14,-24 C-6,-29 0,-24 0,-18 C0,-24 6,-29 14,-24 C26,-16 22,0 0,14 Z" fill={big ? '#ff3d6e' : '#ff7aa0'} style={{ filter: 'drop-shadow(0 0 8px #ff2f6d)' }} /></g>; })}
        <text x={612} y={738} textAnchor="start" fontFamily="Mont" fontWeight={900} fontSize={108} fill="#7fd0ff" fillOpacity={word} stroke="#bfe8ff" strokeWidth={3} strokeDasharray={1400} strokeDashoffset={1400 * (1 - word)} style={{ filter: 'drop-shadow(0 0 14px #2f7dff)' }}>glean.</text>
      </svg>
      <Phrase text="3 hearts. Still *single?*" t={t - 1.4} dur={5} y={1060} size={96} accent="#ff7aa0" />
      <div style={{ position: 'absolute', top: 1260, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 700, fontSize: 46, color: '#bfe8ff', opacity: clamp((t - 2.1) / .3) }}>like it &amp; tell us in the comments</div>
    </AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  // «вжух» на склейках
  const cuts = [T.s2, T.s4, T.s5b, T.s5c, T.s6, T.s7, T.s8]; const dc = Math.min(...cuts.map((c) => Math.abs(t - c)));
  const whip = clamp(1 - dc / .1);
  let scene: React.ReactNode = null;

  if (t < T.s2) { // 1: глаз → отъезд, рентген-скан, 3 сердца
    const u = t - T.s1; const k = eio(u / 1.3);
    const s = lerp(3.4, 0.86, k); const fx = lerp(136, 0, k), fy = lerp(-78, -180, k);
    scene = <>
      <OpenWater t={t} cx={k * 60} cy={k * 40} />
      <Oct id="o1" t={t} x={540 - fx * s} y={lerp(860, 1000, k) - fy * s + (fy < 0 ? 0 : 0)} s={s} xray={1} xrayY={lerp(-540, 700, ss(.55, 1.9, u))} scanLine={u > .5 && u < 1.95} look={[.3, 0]} />
      <Phrase text="This animal has *3* *hearts.*" t={u - .15} dur={T.s2 - .15} y={1320} />
    </>;
  } else if (t < T.s3) { // 2: наезд в рентген, выноски
    const u = t - T.s2; const s = lerp(1.7, 1.95, eout(u / 3)); const fy = -190;
    const hx = (lx: number, ly: number): [number, number] => { const [a, b] = mantleXY(lx, ly, t); return [540 + a * s, 820 + (b - fy) * s]; };
    const bL = hx(-80, -150), bR = hx(80, -150), m = hx(0, -215);
    scene = <>
      <OpenWater t={t} cx={60} cy={40 + u * 6} />
      <Oct id="o2" t={t} x={540} y={820 - fy * s} s={s} xray={1} hlHearts={u < 1.5 ? 1 : 2} look={[.3, 0]} />
      <Callout t={u - .15} x={bL[0]} y={bL[1]} tx={250} ty={1130} label="GILL HEART" />
      <Callout t={u - .3} x={bR[0]} y={bR[1]} tx={830} ty={1130} label="GILL HEART" />
      <Callout t={u - 1.55} x={m[0]} y={m[1]} tx={540} ty={330} label="BODY HEART" color="#ff8aaa" />
      <Phrase text="*2* pump blood to the gills." t={u - .1} dur={1.45} y={1340} size={84} />
      <Phrase text="*1* pumps it everywhere else." t={u - 1.55} dur={3 - 1.55} y={1340} size={84} accent="#ff8aaa" />
    </>;
  } else if (t < T.s4) { // 3: голубая кровь, молекула
    const u = t - T.s3; const k = eio(u / .9); const s = lerp(1.95, .95, k); const fy = lerp(-190, -60, k);
    const mol = u - 1.7; const dim = ss(1.6, 2.0, u);
    scene = <>
      <OpenWater t={t} cx={60} cy={60} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${dim * 380}px) scale(${1 - dim * .25})`, opacity: 1 - dim * .35 }}>
        <Oct id="o3" t={t} x={540} y={820 - fy * s} s={s} xray={1} blood={ss(.1, .6, u)} look={[.3, 0]} />
      </div>
      <Molecule t={mol} />
      <Phrase text="And its blood is *blue.*" t={u - .15} dur={1.55} y={1320} />
      <Phrase text="*Copper*, not iron." t={mol - .3} dur={T.s4 - T.s3 - 1.4} y={1100} />
    </>;
  } else if (t < T.s5b) { // 4: риф, идёт по дну, ЭКГ; 5a: сжимается перед рывком
    const u = t - T.s4; const s = .62; const x = 250 + u * 70; const gy = 1500; const y = 1180 + 10 * Math.sin(u * 5);
    const pre = ss(T.s5, T.s5b, t);
    scene = <>
      <Reef t={t} cx={u * 40} />
      <Oct id="o4" t={t} x={x} y={y + pre * 40} s={s} walk={1 - pre} squeeze={pre} groundY={(gy - y) / s} look={[1, .3]} />
      <Ecg t={t} amp={mainAmp} show={ss(T.s4 + .3, T.s4 + .7, t)} />
      <Phrase text="But here's the *weird* part." t={u - .5} dur={T.s5 - T.s4 - .3} y={560} />
    </>;
  } else if (t < T.s5c) { // 5b: рывок по диагонали, сердце встаёт
    const u = t - T.s5b; const path = (v: number): [number, number] => { const q = eout(clamp(v / 1.1)); return [lerp(860, 420, q), lerp(1560, 760, q)]; };
    const [x, y] = path(u);
    scene = <div style={{ position: 'absolute', inset: 0, transform: `translate(${Math.sin(t * 60) * 6 * (1 - u)}px,${Math.cos(t * 50) * 6 * (1 - u)}px)` }}>
      <OpenWater t={t} cx={200 + u * 300} cy={-u * 500} />
      <Trail t={u} t0={0} pts={(v) => { const [a, b] = path(v); return [a + 120, b + 300]; }} />
      <Oct id="o5" t={t} x={x} y={y} s={.85} r={-38} jet={1} blur={u < .35 ? 4 : 0} />
      <Ecg t={t} amp={mainAmp} show={1} />
      <Phrase text="Every time it *jets…*" t={u - .05} dur={T.s5c - T.s5b} y={1380} />
    </div>;
  } else if (t < T.s6) { // 5c: рентген — главное сердце серое, флэтлайн
    const u = t - T.s5c; const s = lerp(1.9, 2.15, eout(u / 2)); const fy = -200;
    scene = <>
      <OpenWater t={t} cx={500} cy={-500} />
      <Oct id="o5c" t={t} x={540} y={900 - fy * s} s={s} xray={1} mainHeart={0} squeeze={.5 + .5 * Math.sin(u * 8) ** 2} jet={.4} />
      <Ecg t={t} amp={mainAmp} show={1} />
      <Phrase text="its main heart *STOPS.*" t={u - .1} dur={T.s6 - T.s5c} y={1380} accent="#ff4d6a" size={96} />
    </>;
  } else if (t < T.s6b) { // 6: давление сжимает
    const u = t - T.s6; const sq = Math.pow(Math.abs(Math.sin(u * 3.2)), 3);
    scene = <>
      <OpenWater t={t} cx={540} cy={-560} />
      <Oct id="o6" t={t} x={500} y={1260} s={1.25} xray={1} mainHeart={0} squeeze={sq} jet={.3} />
      <Gauge t={u - .1} v={.55 + .4 * sq} label="PRESSURE" />
      <Phrase text="The jet *squeezes* it shut." t={u - .1} dur={2} y={1500} accent="#ffb36b" />
    </>;
  } else if (t < T.s7) { // 6b: выдыхается
    const u = t - T.s6b; const y = 900 + u * 60 + 15 * Math.sin(u * 4);
    scene = <>
      <OpenWater t={t} cx={560} cy={-560 + u * 40} />
      <Oct id="o6b" t={t} x={540} y={y} s={.8} r={-10 + 6 * Math.sin(u * 2)} tired={ss(0, 1.2, u)} jet={lerp(.6, .1, u / 2)} look={[0, .8]} />
      <Battery t={u - .05} v={lerp(.8, .08, eio(u / 1.7))} />
      <Phrase text="Swimming *wears* *it* *out.*" t={u - .1} dur={2} y={1500} accent="#ffc54d" />
    </>;
  } else if (t < T.s8) { // 7: приземлился, идёт, сердце снова бьётся
    const u = t - T.s7; const land = eout(clamp(u / .8)); const s = .62; const gy = 1500;
    const y = lerp(700, 1180, land) + 10 * Math.sin(u * 5) * land; const x = 380 + u * 55;
    scene = <>
      <Reef t={t} cx={300 + u * 40} />
      <Oct id="o7" t={t} x={x} y={y} s={s} walk={ss(.4, 1, u)} jet={1 - ss(0, .7, u)} groundY={(gy - y) / s} look={[1, 0]} />
      <Ecg t={t} amp={mainAmp} show={1} />
      <Phrase text="So octopuses would rather…" t={u - .25} dur={2} y={560} size={80} />
      <Phrase text="*walk.*" t={u - 2.2} dur={T.s8 - T.s7 - 2.2} y={560} size={170} accent="#5fffb0" />
    </>;
  } else {
    scene = <EndCard t={t - T.s8} />;
  }

  return (
    <AbsoluteFill style={{ background: '#02101f', overflow: 'hidden' }}>
      <AbsoluteFill style={{ filter: whip > 0 ? `blur(${whip * 10}px) brightness(${1 + whip * .6})` : undefined, transform: `scale(${1 + whip * .06})` }}>{scene}</AbsoluteFill>
      {t < T.s8 && <Vignette />}
    </AbsoluteFill>
  );
};
export { Particles };
