// Фоны: толща воды (лучи, морской снег, боке) и риф (дно в перспективе, каустика, кораллы, рыбы). cx/cy — параллакс камеры.
import React from 'react';
import { H, W, rng, smooth } from './lib';

const snow = (() => { const r = rng(11); return Array.from({ length: 140 }, () => ({ x: r() * W, y: r() * H, z: .2 + r() * .8, s: r() * 6.28 })); })();
const bok = (() => { const r = rng(23); return Array.from({ length: 14 }, () => ({ x: r() * W, y: r() * H, r: 30 + r() * 70, s: r() * 6.28 })); })();
const wrap = (v: number, m: number) => ((v % m) + m) % m;

export const Rays: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => (
  <g style={{ mixBlendMode: 'screen' }} opacity={o}>
    <defs><linearGradient id="rayG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bff4ff" stopOpacity=".42" /><stop offset="1" stopColor="#bff4ff" stopOpacity="0" /></linearGradient></defs>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = 80 + i * 160 + 40 * Math.sin(t * .4 + i * 1.7); const w = 50 + 40 * Math.sin(i * 2.3) + 18 * Math.sin(t * .7 + i);
      return <polygon key={i} points={`${x - w / 2},-40 ${x + w / 2},-40 ${x + w * 2.2 + 160},${H * .9} ${x - w * 1.6 + 160},${H * .9}`} fill="url(#rayG)" style={{ filter: 'blur(14px)' }} opacity={.55 + .45 * Math.sin(t * .9 + i * 2)} />; })}
  </g>
);

export const Particles: React.FC<{ t: number; cx?: number; cy?: number; n?: number }> = ({ t, cx = 0, cy = 0, n = 140 }) => (
  <g>
    {snow.slice(0, n).map((p, i) => { const x = wrap(p.x - cx * p.z + Math.sin(t * .6 + p.s) * 14, W + 40) - 20; const y = wrap(p.y - cy * p.z - t * 22 * p.z, H + 40) - 20;
      return <circle key={i} cx={x} cy={y} r={1 + p.z * 2.6} fill="#d8f6ff" opacity={.25 + .45 * p.z} />; })}
    {bok.map((b, i) => { const x = wrap(b.x - cx * 1.6 + Math.sin(t * .3 + b.s) * 30, W + 300) - 150; const y = wrap(b.y - cy * 1.6 - t * 14, H + 300) - 150;
      return <circle key={'b' + i} cx={x} cy={y} r={b.r} fill="#9be9ff" opacity={.07} style={{ filter: 'blur(10px)' }} />; })}
  </g>
);

export const OpenWater: React.FC<{ t: number; cx?: number; cy?: number }> = ({ t, cx = 0, cy = 0 }) => (
  <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <linearGradient id="owG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a9cc9" /><stop offset=".35" stopColor="#0f5f93" /><stop offset=".75" stopColor="#06305c" /><stop offset="1" stopColor="#020f24" /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#owG)" />
    {/* поверхность-блики */}
    <g transform={`translate(${-cx * .2},${-cy * .2})`} opacity={.5}>
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={smooth(Array.from({ length: 12 }, (_, k) => [k * 120 - 120, 40 + i * 18 + 10 * Math.sin(k * 1.3 + t * 1.5 + i)] as [number, number]))} stroke="#dffaff" strokeWidth={3 - i * .25} fill="none" opacity={.5 - i * .05} />)}
    </g>
    <Rays t={t} />
    {/* дальние скалы */}
    <g transform={`translate(${-cx * .3},${-cy * .3})`} style={{ filter: 'blur(5px)' }}>
      <path d={`M-200,${H} L-200,1520 C 0,1400 120,1480 260,1430 C 380,1390 470,1470 600,1450 C 760,1420 860,1350 1000,1410 C 1120,1460 1250,1400 1300,1420 L1300,${H} Z`} fill="#052646" opacity={.9} />
      <path d={`M-200,${H} L-200,1700 C 100,1620 300,1690 520,1660 C 760,1630 900,1700 1300,1640 L1300,${H} Z`} fill="#031a33" />
    </g>
    <Particles t={t} cx={cx} cy={cy} />
  </svg>
);

const corals = (() => { const r = rng(5); return Array.from({ length: 30 }, (_, i) => ({ x: -200 + r() * 1900, d: r(), k: i % 5, h: 120 + r() * 180, s: r() * 6.28 })); })();
const fishes = (() => { const r = rng(9); return Array.from({ length: 18 }, () => ({ x: r(), y: r(), s: .6 + r() * .6, p: r() * 6.28 })); })();

const Fan: React.FC<{ h: number; c: string; t: number; s: number }> = ({ h, c, t, s }) => {
  const br: string[] = []; const go = (x: number, y: number, a: number, l: number, d: number) => {
    if (d > 4 || l < 8) return; const sw = Math.sin(t * 1.2 + s + d) * .05;
    const x2 = x + Math.cos(a + sw) * l, y2 = y + Math.sin(a + sw) * l; br.push(`M${x.toFixed(1)},${y.toFixed(1)}L${x2.toFixed(1)},${y2.toFixed(1)}`);
    go(x2, y2, a - .35, l * .72, d + 1); go(x2, y2, a + .35, l * .72, d + 1);
  };
  go(0, 0, -Math.PI / 2, h * .34, 0);
  return <path d={br.join('')} stroke={c} strokeWidth={6} strokeLinecap="round" fill="none" />;
};

export const Reef: React.FC<{ t: number; cx?: number; cy?: number; horizon?: number }> = ({ t, cx = 0, cy = 0, horizon = 980 }) => {
  const hz = horizon - cy * .5;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="rfW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3fb6d6" /><stop offset=".6" stopColor="#1a7fae" /><stop offset="1" stopColor="#0e5f8e" /></linearGradient>
        <linearGradient id="rfS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2f8fa6" /><stop offset=".35" stopColor="#79b4a8" /><stop offset="1" stopColor="#c7b58a" /></linearGradient>
        <radialGradient id="rfFog" cx=".5" cy="0" r="1"><stop offset="0" stopColor="#7fdcf2" stopOpacity=".7" /><stop offset="1" stopColor="#7fdcf2" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#rfW)" />
      <Rays t={t} o={.8} />
      {/* дальние рифы в дымке */}
      <g transform={`translate(${-cx * .25},0)`} opacity={.55} style={{ filter: 'blur(4px)' }}>
        <path d={`M-300,${hz + 10} C -150,${hz - 120} 0,${hz - 60} 120,${hz - 140} C 240,${hz - 210} 330,${hz - 80} 470,${hz - 110} C 620,${hz - 150} 700,${hz - 40} 850,${hz - 130} C 980,${hz - 200} 1150,${hz - 90} 1400,${hz - 60} L1400,${hz + 20} L-300,${hz + 20} Z`} fill="#2a8db0" />
      </g>
      {/* фон-стайка рыб */}
      <g transform={`translate(${-cx * .35},0)`}>
        {fishes.map((f, i) => { const x = ((f.x * 1600 + t * 60 * f.s) % 1700) - 300; const y = hz - 380 + f.y * 260 + Math.sin(t * 2 + f.p) * 10;
          return <g key={i} transform={`translate(${x},${y}) scale(${f.s})`} opacity={.55}><path d="M0,0 C 14,-10 34,-8 44,0 C 34,8 14,10 0,0 Z M44,0 L58,-9 L56,0 L58,9 Z" fill="#1f6f93" /></g>; })}
      </g>
      {/* дно */}
      <path d={`M-100,${hz} C 300,${hz - 14} 700,${hz + 10} 1200,${hz - 6} L1200,${H} L-100,${H} Z`} fill="url(#rfS)" />
      {/* каустика на дне */}
      <g opacity={.35} style={{ mixBlendMode: 'screen' }}>
        {Array.from({ length: 14 }, (_, i) => { const yy = hz + 30 + i * i * 6.5; const amp = 4 + i * 1.4;
          return <path key={i} d={smooth(Array.from({ length: 14 }, (_, k) => [k * 95 - 120 - cx * (.4 + i * .06), yy + amp * Math.sin(k * 1.9 + t * 2.2 + i * 1.3)] as [number, number]))} stroke="#fff8d8" strokeWidth={2 + i * .35} fill="none" />; })}
      </g>
      <rect x={0} y={hz - 300} width={W} height={420} fill="url(#rfFog)" opacity={.55} />
      {/* кораллы, губки, водоросли */}
      {corals.map((c, i) => { const depth = .3 + c.d * .7; const x = c.x - cx * (.4 + depth); const y = hz + 20 + depth * 260; const sc = .5 + depth * .8;
        const col = ['#ff7aa8', '#ffb36b', '#b78cff', '#5fe0c0'][c.k];
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${sc})`} opacity={.55 + depth * .45}>
            {c.k === 0 && <Fan h={c.h * 1.5} c={col} t={t} s={c.s} />}
            {c.k === 1 && [0, 1, 2].map((j) => { const hh = c.h * (.45 + j * .14), bx = -38 + j * 34, lean = (j - 1) * 10;
              return <g key={j}><path d={`M${bx - 14},0 C ${bx - 18},${-hh * .5} ${bx - 20 + lean},${-hh * .8} ${bx - 17 + lean},${-hh} L${bx + 17 + lean},${-hh} C ${bx + 20 + lean},${-hh * .8} ${bx + 18},${-hh * .5} ${bx + 14},0 Z`} fill={col} />
                <path d={`M${bx - 6},-4 C ${bx - 8},${-hh * .5} ${bx - 8 + lean},${-hh * .8} ${bx - 8 + lean},${-hh + 6}`} stroke="#ffe0b8" strokeWidth={5} fill="none" opacity={.45} />
                <ellipse cx={bx + lean} cy={-hh} rx={17} ry={7} fill="#7a3418" /></g>; })}
            {c.k === 2 && <g><path d={`M${-c.h * .5},0 C ${-c.h * .55},${-c.h * .5} ${c.h * .5},${-c.h * .55} ${c.h * .5},0 Z`} fill={col} />
              {Array.from({ length: 7 }, (_, j) => <path key={j} d={`M${-c.h * .4 + j * c.h * .13},-4 Q ${-c.h * .35 + j * c.h * .13},${-c.h * .3} ${-c.h * .28 + j * c.h * .1},${-c.h * .4}`} stroke="#5a2f9a" strokeWidth={3} fill="none" opacity={.5} />)}</g>}
            {c.k === 4 && <g><ellipse cx={0} cy={-c.h * .18} rx={c.h * .42} ry={c.h * .22} fill="#2e6f80" /><ellipse cx={-c.h * .12} cy={-c.h * .28} rx={c.h * .2} ry={c.h * .08} fill="#7fc3c9" opacity={.5} />
              <ellipse cx={0} cy={0} rx={c.h * .46} ry={c.h * .06} fill="#0d3d55" opacity={.35} /></g>}
            {c.k === 3 && [0, 1, 2, 3].map((j) => <path key={j} d={`M${-30 + j * 20},0 Q ${-40 + j * 20 + 30 * Math.sin(t * 1.4 + j + c.s)},${-c.h * .6} ${-30 + j * 20 + 20 * Math.sin(t * 1.4 + j + c.s + 1)},${-c.h * 1.2}`} stroke={col} strokeWidth={10} strokeLinecap="round" fill="none" />)}
          </g>
        ); })}
      <Particles t={t} cx={cx} cy={cy} n={70} />
      <g style={{ filter: 'blur(9px)' }} opacity={.9}>
        <g transform={`translate(${-60 - cx * 1.6 % 1400},${H - 40}) scale(1.7)`}><Fan h={300} c="#c24a7a" t={t} s={1} /></g>
        <g transform={`translate(${1500 - cx * 1.6 % 1400},${H}) scale(2)`}><Fan h={260} c="#d9733f" t={t} s={2} /></g>
      </g>
    </svg>
  );
};
