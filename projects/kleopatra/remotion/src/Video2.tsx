// v2 «TIME IS BROKEN»: 9 фактов по нарастающей. Тайминги — F, мозг-метр — BRAIN.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, H, W, clamp, eio, eout, lerp, pop, rng, ss } from './lib';
import { Grain, Phrase, hills } from './Video';
import { PaperDefs, Pyramid, Workers, Palm } from './Paper';
import { Aztec, Mammoth, Oxford } from './Figures';
import { Brain, BrickHall, Cathedral, Chalk, Cinema, Fax, Guillotine, Lamp, Match, Phone, Shark, Stego, Tree, TRex, You } from './Facts';

export const F = [0, 6.2, 11.6, 17.0, 23.0, 28.2, 33.4, 38.6, 43.6, 51.6, 56.6];
export const DUR2 = Math.round(F[10] * FPS);
const BRAIN = [[3.6, .1], [9.3, .2], [14.0, .32], [21.6, .44], [25.3, .54], [30.6, .64], [35.8, .74], [40.8, .84], [47.0, 1]] as const;
const IMPACTS = [.25, 4.6, 9.3, 14.0, 21.6, 25.3, 30.6, 35.8, 40.8, 46.3, 47.0];
const shake = (t: number) => IMPACTS.reduce((a, c) => a + (t >= c ? Math.exp(-(t - c) * 14) : 0), 0);

const Bg: React.FC<{ t: number; a: string; b: string }> = ({ t, a, b }) => {
  const r = rng(5); const scraps = Array.from({ length: 16 }, () => ({ x: r() * W, y: r() * H, s: 30 + r() * 60, rot: r() * 360, z: .3 + r() * .7, c: r() }));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${a} 0%, ${b} 85%)` }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {scraps.map((p, i) => <rect key={i} x={(p.x + t * 14 * p.z) % (W + 100) - 50} y={(p.y - t * 22 * p.z + H * 2) % (H + 100) - 50} width={p.s} height={p.s * .7} rx={3}
          transform={`rotate(${p.rot + t * 20 * p.z} ${(p.x + t * 14 * p.z) % (W + 100) - 50} ${(p.y - t * 22 * p.z + H * 2) % (H + 100) - 50})`} fill="#fff6e4" opacity={.12 + .1 * p.z} />)}
      </svg>
    </AbsoluteFill>
  );
};

const Stamp: React.FC<{ t: number; text?: string; x: number; y: number; col?: string; rot?: number }> = ({ t, text = 'OLDER', x, y, col = '#c0392b', rot = -14 }) => {
  if (t < 0) return null; const k = clamp(t / .18); const s = lerp(2.6, 1, eout(k));
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: k, border: `8px solid ${col}`, borderRadius: 14, padding: '2px 22px 6px',
    fontFamily: 'Mont', fontWeight: 900, fontSize: 74, color: col, letterSpacing: 4, whiteSpace: 'nowrap', background: col === '#e7b83f' ? 'rgba(20,16,30,.85)' : 'rgba(255,246,228,.35)', mixBlendMode: col === '#e7b83f' ? 'normal' : 'multiply' }}>{text}</div>;
};

// 3D-карточка
const Card: React.FC<{ t: number; t0: number; x: number; side: number; bg: string; art: React.ReactNode; big: string; cap: string; stampAt?: number }> = ({ t, t0, x, side, bg, art, big, cap, stampAt }) => {
  const u = t - t0; if (u < 0) return null; const k = pop(clamp(u / .55));
  const ry = lerp(side * 85, 0, clamp(k)) + Math.sin(t * 1.3 + side) * 5; const rx = 4 + Math.sin(t * 1.1) * 2;
  return (
    <div style={{ position: 'absolute', left: x, top: 600, width: 440, height: 680, transform: `perspective(1400px) rotateY(${ry}deg) rotateX(${rx}deg) translateY(${(1 - clamp(k)) * 80}px)`, transformOrigin: side < 0 ? 'left center' : 'right center',
      background: '#fff6e4', borderRadius: 12, boxShadow: '0 14px 0 rgba(90,45,20,.16), 0 30px 50px rgba(60,25,10,.32)' }}>
      <svg width={440} height={420} style={{ position: 'absolute', top: 20 }}><PaperDefs /><rect x={20} y={0} width={400} height={400} rx={8} fill={bg} />
        <clipPath id={'cc' + x}><rect x={20} y={0} width={400} height={400} rx={8} /></clipPath><g clipPath={`url(#cc${x})`} filter="url(#pp)">{art}</g></svg>
      <div style={{ position: 'absolute', top: 444, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: 104, color: '#3a1d12', letterSpacing: -2 }}>{big}</div>
      <div style={{ position: 'absolute', top: 580, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: 32, color: '#7a4a2e' }}>{cap}</div>
      {stampAt !== undefined && <Stamp t={t - stampAt} x={220} y={300} />}
    </div>
  );
};

// линейка-дуэль внизу: два года и разница
const DuelRuler: React.FC<{ t: number; t0: number; gapAt: number; label: string }> = ({ t, t0, gapAt, label }) => {
  const g = pop(clamp((t - gapAt) / .4));
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <g opacity={clamp(g)} transform={`translate(540,1400) scale(${g})`}>
        <rect x={-(label.length * 15 + 50)} y={-44} width={(label.length * 15 + 50) * 2} height={80} rx={40} fill="#3a1d12" />
        <text x={0} y={12} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={46} fill="#fff3dc">{label}</text>
      </g>
    </svg>
  );
};

const Hud: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  let v = 0; for (const [tt, vv] of BRAIN) if (t >= tt) v = vv; let pv = 0; for (const [tt, vv] of BRAIN) if (t >= tt - .5 && t < tt) pv = 1 - (tt - t) / .5;
  const bump = BRAIN.reduce((a, [tt]) => a + (t >= tt ? Math.exp(-(t - tt) * 8) : 0), 0);
  const prev = BRAIN.filter(([tt]) => t >= tt).length > 1 ? BRAIN.filter(([tt]) => t >= tt).slice(-2)[0][1] : 0;
  const shown = lerp(prev, v, clamp((t - (BRAIN.filter(([tt]) => t >= tt).slice(-1)[0]?.[0] ?? 0)) / .4)); void pv;
  const col = shown > .8 ? '#c0392b' : shown > .5 ? '#e67e22' : '#2f8f6a';
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 150, background: '#3a1d12', color: '#fff3dc', fontFamily: 'Mont', fontWeight: 900, fontSize: 40, padding: '6px 20px 8px', borderRadius: 10, transform: `rotate(-3deg) scale(${1 + .15 * Math.exp(-((t - F[n - 1]) % 999) * 6)})` }}>FACT {n}/9</div>
      <div style={{ position: 'absolute', right: 50, top: 140, width: 360, height: 84, background: 'rgba(255,246,228,.92)', borderRadius: 42, boxShadow: '0 8px 20px rgba(60,25,10,.25)', transform: `scale(${1 + bump * .12})` }}>
        <svg width={90} height={84} style={{ position: 'absolute', left: 6, top: 0 }}><g transform="translate(46,50) scale(.85)"><Brain v={shown} t={t} /></g></svg>
        <div style={{ position: 'absolute', left: 96, top: 22, width: 150, height: 40, borderRadius: 20, background: '#e9d9bd', overflow: 'hidden' }}><div style={{ width: `${shown * 100}%`, height: '100%', background: col, borderRadius: 20 }} /></div>
        <div style={{ position: 'absolute', right: 14, top: 24, fontFamily: 'Mont', fontWeight: 900, fontSize: 30, color: col }}>{Math.round(shown * 100)}%</div>
      </div>
    </>
  );
};

// переход-разрыв бумаги
const Tear: React.FC<{ t: number }> = ({ t }) => {
  const c = F.slice(1, 10).find((b) => Math.abs(t - b) < .3); if (c === undefined) return null;
  const u = (t - c + .3) / .6; const x = lerp(W + 60, -1500, eio(u));
  const r = rng(Math.round(c * 10)); const edge = Array.from({ length: 30 }, (_, i) => `${(r() * 40).toFixed(0)},${i * 70}`);
  const path = `M${edge[0]} ${edge.map((e) => 'L' + e).join(' ')} L40,2000 L1400,2000 L1400,0 Z`;
  return <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}><g transform={`translate(${x},0)`}><path d={path} fill="#f4e3c4" style={{ filter: 'drop-shadow(-12px 0 16px rgba(60,25,10,.35))' }} />
    <path d={path} transform="translate(1380,0) scale(-1,1)" fill="#f4e3c4" /></g></svg>;
};

const S1: React.FC<{ t: number }> = ({ t }) => {
  const mx = (ma: number) => 990 - ma * 5.5; const G = 1300;
  const z = lerp(1.75, 1, eio(clamp((t - 1.9) / 1.2))); const fx = lerp(757, 540, eio(clamp((t - 1.9) / 1.2))), fy = lerp(1110, 960, eio(clamp((t - 1.9) / 1.2)));
  const roar = ss(.15, .3, t) * (1 - ss(1.1, 1.5, t));
  const br = (a: number, b: number, y: number, col: string, txt: string, at: number) => { const k = eout(clamp((t - at) / .5)); if (k <= 0) return null;
    const x0 = mx(a), x1 = lerp(mx(a), mx(b), k);
    return <g><rect x={x0} y={y - 10} width={x1 - x0} height={20} rx={6} fill={col} /><rect x={x0 - 4} y={y - 30} width={8} height={60} fill={col} /><rect x={x1 - 4} y={y - 30} width={8} height={60} fill={col} />
      <text x={(x0 + mx(b)) / 2} y={y + 70} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={44} fill={col} opacity={clamp((t - at - .3) / .3)}>{txt}</text></g>; };
  return (
    <AbsoluteFill>
      <Bg t={t} a="#fde3bd" b="#f2a76e" />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <PaperDefs />
        <g transform={`translate(540,960) scale(${z}) translate(${-fx},${-fy})`}>
          <g filter="url(#ppS)"><path d="M620,1300 L760,980 L800,1000 L860,960 L1000,1300 Z" fill="#c9875a" opacity={.6} /><circle cx={812} cy={940} r={30 + 10 * Math.sin(t * 2)} fill="#e9e2d6" opacity={.5} /></g>
          <g filter="url(#ppS)"><path d={hills(4, -100, 1200, 160, 90)} transform={`translate(0,${G})`} fill="#e6ad6e" /></g>
          {[60, 400, 900].map((x, i) => <g key={i} transform={`translate(${x},${G}) scale(.7)`} filter="url(#pp)"><Palm h={240} t={t} s={i} /></g>)}
          <g transform={`translate(${mx(150)},${G}) scale(.42)`} filter="url(#pp)"><Stego t={t} /></g>
          <g transform={`translate(${mx(67)},${G}) scale(.62)`} filter="url(#pp)"><TRex t={t} roar={roar} /></g>
          <g transform={`translate(${mx(0)},${G}) scale(.8)`} filter="url(#pp)"><You t={t} /></g>
          <rect x={-200} y={G} width={1500} height={90} fill="#6b3f28" filter="url(#pp)" />
          {[150, 100, 66, 0].map((m) => <g key={m}><line x1={mx(m)} x2={mx(m)} y1={G + 10} y2={G + 40} stroke="#fff3dc" strokeWidth={4} />
            <text x={mx(m)} y={G + 75} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={26} fill="#fff3dc">{m === 0 ? 'NOW' : `${m}M yrs ago`}</text></g>)}
          {br(150, 67, 1480, '#c0392b', '~80 million years', 3.0)}
          {br(67, 0, 1600, '#2c6aa8', '~66 million years', 3.6)}
        </g>
      </svg>
      <Phrase text="*T. rex* lived closer in time to *you*…" t={t - .1} dur={2.5} y={420} size={78} />
      <Phrase text="…than to *Stegosaurus.*" t={t - 2.6} dur={F[1] - 2.6} y={420} size={84} />
      <Stamp t={t - 4.6} text="CLOSER" x={830} y={1500} col="#2c6aa8" rot={-8} />
    </AbsoluteFill>
  );
};

const Duel: React.FC<{ t: number; i: number; bgA: string; bgB: string; l: [string, React.ReactNode, string, string]; r: [string, React.ReactNode, string, string]; stamp: number; text: string; gap: string; accent?: string }> = ({ t, i, bgA, bgB, l, r, stamp, text, gap }) => (
  <AbsoluteFill>
    <Bg t={t} a={bgA} b={bgB} />
    <Card t={t} t0={F[i] + .15} x={70} side={-1} bg={l[0]} art={l[1]} big={l[2]} cap={l[3]} stampAt={stamp} />
    <Card t={t} t0={F[i] + .5} x={570} side={1} bg={r[0]} art={r[1]} big={r[2]} cap={r[3]} />
    <DuelRuler t={t} t0={F[i] + .3} gapAt={stamp + .3} label={gap} />
    <Phrase text={text} t={t - F[i] - .05} dur={F[i + 1] - F[i] - .05} y={420} size={76} />
  </AbsoluteFill>
);

const S3: React.FC<{ t: number }> = ({ t }) => {
  const u = t - F[2]; const sp = rng(42); const snow = Array.from({ length: 80 }, () => ({ x: sp() * W, y: sp() * 960, z: .3 + sp() * .7 }));
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <PaperDefs />
        <defs><linearGradient id="egS2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2a76e" /><stop offset="1" stopColor="#fde3bd" /></linearGradient>
          <linearGradient id="snS2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fc0de" /><stop offset="1" stopColor="#e9f2fa" /></linearGradient></defs>
        <g transform={`translate(${-u * 8},0)`}>
          <rect x={-100} width={W + 200} height={960} fill="url(#egS2)" />
          <circle cx={820} cy={300} r={80} fill="#ffe1a0" filter="url(#ppS)" />
          <g filter="url(#pp)" transform="translate(520,900)"><Pyramid w={640} build={.78 + u * .015} />
            <polygon points="-340,0 -20,-300 20,-300 -280,0" fill="#d49a5e" /><g transform={`translate(${-160 + u * 14},${-150 - u * 13})`}><rect x={-30} y={-48} width={60} height={42} fill="#e8b97c" /><g transform="translate(-140,0)"><Workers t={t} n={5} /></g></g></g>
          <rect x={-100} y={900} width={W + 200} height={60} fill="#c98a52" />
        </g>
        <g transform={`translate(${u * 8},0)`}>
          <rect x={-100} y={960} width={W + 200} height={960} fill="url(#snS2)" />
          <g filter="url(#ppS)"><path d={hills(21, -100, 1300, 220, 160)} transform="translate(0,1560)" fill="#dce9f4" /></g>
          <g filter="url(#pp)" transform={`translate(${lerp(-60, 600, clamp(u / 5.4))},1720)`}><Mammoth t={t} /></g>
          <g filter="url(#pp)"><path d={hills(33, -100, 1300, 160, 50)} transform="translate(0,1760)" fill="#f7fbff" /></g>
        </g>
        {snow.map((p, i) => <circle key={i} cx={(p.x + u * 30 * p.z) % W} cy={960 + (p.y + u * 120 * p.z) % 960} r={2 + p.z * 4} fill="#fff" />)}
        <line x1={0} x2={W} y1={960} y2={960} stroke="#fff6e4" strokeWidth={14} filter="url(#pp)" />
      </svg>
      <div style={{ position: 'absolute', top: 960, width: '100%', textAlign: 'center', transform: 'translateY(-50%)' }}>
        <span style={{ background: '#3a1d12', color: '#fff3dc', fontFamily: 'Mont', fontWeight: 900, fontSize: 60, padding: '6px 30px 10px', borderRadius: 12 }}>~2560 BC</span></div>
      <div style={{ position: 'absolute', left: 60, top: 1030, fontFamily: 'Mont', fontWeight: 800, fontSize: 32, color: '#2c4a6a', opacity: ss(.4, .8, u) }}>EGYPT ↑ · ↓ WRANGEL ISLAND, ARCTIC</div>
      <Phrase text="While they built the pyramids…" t={u - .1} dur={2.3} y={420} size={74} />
      <Phrase text="*woolly* *mammoths* were still alive." t={u - 2.4} dur={F[3] - F[2] - 2.4} y={1240} size={74} accent="#2c6aa8" rot={1.2} />
    </AbsoluteFill>
  );
};

const S4: React.FC<{ t: number }> = ({ t }) => {
  const u = t - F[3]; const roll = eio(clamp((u - 1.0) / 2.6)); const yr = Math.round(lerp(-2560, 1311, roll));
  const rise = ss(3.3, 4.4, u); const jump = clamp((u - 4.5) / .6);
  const crownX = lerp(320, 800, eio(jump)), crownY = lerp(870, 520, eio(jump)) - Math.sin(jump * Math.PI) * 220;
  return (
    <AbsoluteFill>
      <Bg t={t} a="#fde3bd" b="#e9a96e" />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <PaperDefs />
        <g filter="url(#ppS)"><path d={hills(9, -100, 1200, 200, 80)} transform="translate(0,1330)" fill="#e6ad6e" /></g>
        <g filter="url(#pp)" transform="translate(320,1330)"><Pyramid w={480} /></g>
        <g filter="url(#pp)" transform="translate(800,1330) scale(.62)"><Cathedral rise={rise} /></g>
        <rect x={0} y={1330} width={W} height={590} fill="#c98a52" filter="url(#pp)" />
        <line x1={60} x2={1020} y1={1330 - 307} y2={1330 - 307} stroke="#3a1d12" strokeWidth={3} strokeDasharray="12 10" opacity={.6} />
        <text x={70} y={1330 - 320} fontFamily="Mont" fontWeight={800} fontSize={30} fill="#3a1d12">146 m</text>
        {rise > .9 && <g><line x1={600} x2={1020} y1={1330 - 223 - 260 - 30} y2={1330 - 223 - 260 - 30} stroke="#c0392b" strokeWidth={3} strokeDasharray="12 10" /><text x={880} y={1330 - 530} fontFamily="Mont" fontWeight={800} fontSize={30} fill="#c0392b">160 m</text></g>}
        <g transform={`translate(${crownX},${crownY}) scale(${1 + .1 * Math.sin(t * 6)})`} filter="url(#pp)">
          <polygon points="-50,20 -60,-30 -28,0 0,-44 28,0 60,-30 50,20" fill="#e7b83f" /><circle cx={0} cy={-46} r={7} fill="#c0392b" /></g>
      </svg>
      <div style={{ position: 'absolute', top: 640, width: '100%', textAlign: 'center', opacity: ss(.8, 1.1, u) }}>
        <span style={{ background: '#3a1d12', color: '#fff3dc', fontFamily: 'Mont', fontWeight: 900, fontSize: 84, padding: '4px 34px 10px', borderRadius: 14, display: 'inline-block', transform: `scale(${roll > 0 && roll < 1 ? 1.04 : 1})` }}>{yr < 0 ? `${-yr} BC` : `AD ${yr}`}</span></div>
      <Phrase text="The Great Pyramid was the *tallest* building on Earth…" t={u - .05} dur={2.7} y={420} size={70} />
      <Phrase text="…for *3,800* *years.*" t={u - 2.8} dur={F[4] - F[3] - 2.8} y={420} size={92} />
      <Stamp t={u - 4.6} text="FINALLY" x={800} y={1500} col="#2c6aa8" rot={-6} />
    </AbsoluteFill>
  );
};

const S9: React.FC<{ t: number }> = ({ t }) => {
  const u = t - F[8]; const drop = clamp((u - 2.55) / .15); const cine = u > 2.8;
  const flash = clamp(1 - Math.abs(u - 2.75) / .12);
  const boom = clamp((u - 3.4) / 1.2);
  return (
    <AbsoluteFill>
      {!cine ? <>
        <Bg t={t} a="#d9d3cf" b="#7d6f6a" />
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}><PaperDefs />
          <g transform={`translate(540,1360) scale(${lerp(1.1, 1.3, u / 2.8)})`} filter="url(#pp)"><Guillotine drop={drop} /></g>
          <g transform="translate(540,1360)" filter="url(#ppS)"><path d="M-300,0 L300,0 L340,60 L-340,60 Z" fill="#5a3420" /></g></svg>
        <div style={{ position: 'absolute', top: 1500, width: '100%', textAlign: 'center' }}><span style={{ background: '#3a1d12', color: '#fff3dc', fontFamily: 'Mont', fontWeight: 900, fontSize: 70, padding: '4px 30px 8px', borderRadius: 12 }}>FRANCE</span></div>
        <Phrase text="France was still using the *guillotine*…" t={u - .05} dur={2.75} y={420} size={78} />
      </> : <>
        <Bg t={t} a="#2a2140" b="#0d0b16" />
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}><PaperDefs />
          <g transform={`translate(540,1500) scale(${lerp(1.5, 1.4, (u - 2.8) / 5)})`} filter="url(#ppS)"><Cinema t={t} /></g>
          {/* табло с лампочками */}
          <g transform="translate(540,1200)"><rect x={-240} y={-90} width={480} height={150} rx={16} fill="#c0392b" filter="url(#pp)" />
            {Array.from({ length: 22 }, (_, i) => { const a = i / 22; const x = a < .5 ? -230 + a * 2 * 460 : 230 - (a - .5) * 2 * 460; const y = a < .5 ? -80 : 50; return <circle key={i} cx={x} cy={y} r={7} fill="#ffe08a" opacity={(Math.floor(t * 10) + i) % 3 ? 1 : .3} />; })}
            <text x={0} y={20} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={110} fill="#fff3dc">1977</text></g>
          {/* взрыв мозга: бумажное конфетти */}
          {boom > 0 && Array.from({ length: 50 }, (_, i) => { const r = rng(i + 9); const a = r() * Math.PI * 2, v = 300 + r() * 700; const x = 880 + Math.cos(a) * v * boom, y = 180 + Math.sin(a) * v * boom + 900 * boom * boom;
            return <rect key={i} x={x} y={y} width={16} height={10} fill={['#c0392b', '#e7b83f', '#2c6aa8', '#f3a0b4', '#fff6e4'][i % 5]} transform={`rotate(${i * 40 + boom * 600} ${x} ${y})`} opacity={1 - boom * .6} />; })}
        </svg>
        <Stamp t={u - 4.8} text="SAME YEAR" x={540} y={960} col="#e7b83f" rot={-8} />
        <Phrase text="…the year *Star* *Wars* came out." t={u - 2.85} dur={F[9] - F[8] - 2.85} y={420} size={80} accent="#e7b83f" />
      </>}
      <AbsoluteFill style={{ background: '#fff', opacity: flash * .9 }} />
    </AbsoluteFill>
  );
};

const End: React.FC<{ t: number }> = ({ t }) => {
  const u = t - F[9]; const k = pop(clamp(u / .6)); const draw = clamp((u - .1) / .8);
  const icons = ['T. rex', 'shark', 'mammoth', 'pyramid', 'Oxford', 'Harvard', 'fax', 'lighter', '1977'];
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 42%, #fde3bd 0%, #e9a96e 85%)' }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}><PaperDefs />
        <g transform={`translate(540,520) scale(${k * .85})`}>
          <g filter="url(#pp)"><rect x={-380} y={-170} width={760} height={340} rx={170} fill="#e7b83f" /><rect x={-350} y={-140} width={700} height={280} rx={140} fill="#fff6e4" /><rect x={390} y={-170} width={34} height={340} rx={8} fill="#e7b83f" /></g>
          <text x={0} y={44} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={150} fill="#3a1d12" fillOpacity={draw} stroke="#3a1d12" strokeWidth={3} strokeDasharray={1600} strokeDashoffset={1600 * (1 - draw)}>glean.</text>
        </g>
      </svg>
      {icons.map((s, i) => { const kk = pop(clamp((u - .5 - i * .07) / .35)); const x = 110 + (i % 3) * 300, y = 800 + Math.floor(i / 3) * 150;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 260, height: 120, transform: `scale(${kk}) rotate(${(i % 2 ? 2 : -2)}deg)`, background: '#fff6e4', borderRadius: 12, boxShadow: '0 8px 16px rgba(60,25,10,.25)', display: 'flex', alignItems: 'center', gap: 14, padding: '0 18px', boxSizing: 'border-box' }}>
          <span style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 56, color: '#c0392b' }}>{i + 1}</span><span style={{ fontFamily: 'Mont', fontWeight: 800, fontSize: 34, color: '#3a1d12' }}>{s}</span></div>; })}
      <Phrase text="Which one broke your *brain?*" t={u - 1.2} dur={10} y={1340} size={76} />
      <div style={{ position: 'absolute', top: 1450, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: 44, color: '#3a1d12', opacity: ss(1.7, 2.0, u) }}>drop the number in the comments ↓</div>
    </AbsoluteFill>
  );
};

export const Video2: React.FC = () => {
  const t = useCurrentFrame() / FPS; const n = F.findIndex((b, i) => t >= b && t < F[i + 1]) + 1;
  let s: React.ReactNode;
  if (n === 1) s = <S1 t={t} />;
  else if (n === 2) s = <Duel t={t} i={1} bgA="#d9eef5" bgB="#8fc1d6" text="*Sharks* are older than *trees.*" gap="~15 million years earlier" stamp={9.3}
    l={['#2c6a8f', <g transform="translate(210,230) scale(.8)"><Shark t={t} /></g>, '~400M', 'shark lineage, years ago']}
    r={['#cfe3b4', <g transform="translate(220,395) scale(.75)"><Tree grow={clamp((t - 6.8) / 1.6)} t={t} /></g>, '~385M', 'first trees, years ago']} />;
  else if (n === 3) s = <S3 t={t} />;
  else if (n === 4) s = <S4 t={t} />;
  else if (n === 5) s = <Duel t={t} i={4} bgA="#fbe6c4" bgB="#efc08c" text="*Oxford* is older than the *Aztec* *Empire.*" gap="332 years older" stamp={25.3}
    l={['#bcd3e6', <g transform="translate(220,380) scale(.95)"><Oxford w={280} /></g>, '1096', 'Oxford: first classes']}
    r={['#f4c27f', <g transform="translate(220,385) scale(.95)"><Aztec w={300} /></g>, '1428', 'Aztec Empire founded']} />;
  else if (n === 6) s = <Duel t={t} i={5} bgA="#f4e6d0" bgB="#d9b98e" text="*Harvard* is older than *calculus.*" gap="~30 years older" stamp={30.6}
    l={['#e8d7b5', <g transform="translate(220,380)"><BrickHall w={320} /></g>, '1636', 'Harvard founded']}
    r={['#cfe0d6', <g transform="translate(220,400) scale(.95)"><Chalk t={t} draw={clamp((t - 29.0) / 1.4)} apple={clamp((t - 30.0) / .5) ** 2} /></g>, '1666', 'Newton invents calculus']} />;
  else if (n === 7) s = <Duel t={t} i={6} bgA="#e8eef2" bgB="#b9c7d2" text="The *fax* machine is older than the *telephone.*" gap="33 years older" stamp={35.8}
    l={['#dfe8ef', <g transform="translate(220,370)"><Fax t={t} print={clamp((t - 34.0) / 1.6)} /></g>, '1843', 'first fax patent']}
    r={['#f3e1c4', <g transform="translate(200,390) scale(.9)"><Phone t={t} ring={t > 34.4 ? 1 : 0} /></g>, '1876', 'telephone patent']} />;
  else if (n === 8) s = <Duel t={t} i={7} bgA="#fbe1c8" bgB="#e5986a" text="The *lighter* was invented before the *match.*" gap="3 years earlier" stamp={40.8}
    l={['#3a2a30', <g transform="translate(200,385)"><Lamp t={t} fire={ss(39.3, 39.6, t)} /></g>, '1823', 'first lighter']}
    r={['#3a2a30', <g transform="translate(220,390)"><Match t={t} fire={ss(40.1, 40.3, t)} /></g>, '1826', 'friction match']} />;
  else if (n === 9) s = <S9 t={t} />;
  else s = <End t={t} />;
  const sh = shake(t);
  return (
    <AbsoluteFill style={{ background: '#f2b27a', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 90) * 14 * sh}px,${Math.cos(t * 77) * 14 * sh}px)` }}>{s}</AbsoluteFill>
      {n <= 9 && <Hud t={t} n={n} />}
      <Tear t={t} />
      <Grain />
    </AbsoluteFill>
  );
};
