// Кабинет мэра: стена с окном на Денали, флаги, кресло (разворот в 3D), стол с табличкой, передний план.
import React from 'react';
import { clamp, eio, rng } from './lib';
import { Cam, Layer, Svg } from './Stage';
import { Cat } from './Cat';

const snow = (() => { const r = rng(3); return Array.from({ length: 50 }, () => ({ x: r(), y: r(), s: r() })); })();

const Flag: React.FC<{ x: number; t: number; ak?: boolean }> = ({ x, t, ak }) => {
  const wave = (i: number) => Math.sin(t * 2.4 + i * .6) * 10;
  const pts = (y0: number) => Array.from({ length: 9 }, (_, i) => `${x + 8 + i * 26},${y0 + wave(i) + i * 3}`).join(' ');
  return (
    <g>
      <rect x={x - 6} y={480} width={12} height={760} fill="#8a6a2e" /><circle cx={x} cy={474} r={14} fill="#e7b83f" />
      <clipPath id={'fl' + x}><polygon points={`${pts(500)} ${Array.from({ length: 9 }, (_, i) => `${x + 8 + (8 - i) * 26},${720 + wave(8 - i) + (8 - i) * 3}`).join(' ')}`} /></clipPath>
      <g clipPath={`url(#fl${x})`}>
        {ak ? <><rect x={x} y={480} width={240} height={280} fill="#14327a" />
          {[[40, 640], [70, 630], [100, 640], [125, 620], [150, 610], [178, 625], [175, 655]].map(([a, b], i) => <circle key={i} cx={x + a} cy={b + 6} r={7} fill="#f2c94c" />)}
          <circle cx={x + 200} cy={540} r={11} fill="#f2c94c" /></>
          : <>{Array.from({ length: 13 }, (_, i) => <rect key={i} x={x} y={480 + i * 20} width={240} height={10} fill="#b22234" />)}<rect x={x} y={480} width={240} height={10} fill="#b22234" />
            {Array.from({ length: 13 }, (_, i) => <rect key={'w' + i} x={x} y={490 + i * 20} width={240} height={10} fill="#f4f1ea" />)}
            <rect x={x} y={480} width={110} height={130} fill="#3c3b6e" />{Array.from({ length: 12 }, (_, i) => <circle key={'s' + i} cx={x + 14 + (i % 4) * 26} cy={500 + Math.floor(i / 4) * 34} r={4} fill="#fff" />)}</>}
        <rect x={x} y={470} width={260} height={300} fill="url(#flShade)" />
      </g>
    </g>
  );
};

export const OfficeBack: React.FC<{ t: number }> = ({ t }) => (
  <Svg>
    <defs>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a3420" /><stop offset=".6" stopColor="#6e4128" /><stop offset="1" stopColor="#3e2416" /></linearGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fc3ea" /><stop offset="1" stopColor="#e8f3fb" /></linearGradient>
      <linearGradient id="flShade" x1="0" y1="0" x2="1" y2="0">{Array.from({ length: 9 }, (_, i) => <stop key={i} offset={i / 8} stopColor="#000" stopOpacity={.08 + .12 * Math.max(0, Math.sin(i * 1.3 + t * 2.4))} />)}</linearGradient>
      <radialGradient id="lamp" cx=".78" cy=".35" r=".6"><stop offset="0" stopColor="#ffd59a" stopOpacity=".45" /><stop offset="1" stopColor="#ffd59a" stopOpacity="0" /></radialGradient>
    </defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#wall)" />
    {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-400 + i * 86} y={-400} width={4} height={2720} fill="#2e180c" opacity={.35} />)}
    {/* окно */}
    <g>
      <rect x={300} y={180} width={480} height={560} rx={8} fill="#3a2214" />
      <rect x={320} y={200} width={440} height={520} fill="url(#sky)" />
      <path d="M320,600 L430,430 L480,470 L560,330 L640,450 L700,410 L760,520 L760,720 L320,720 Z" fill="#f4f8fc" />
      <path d="M560,330 L600,390 L585,400 L560,370 L540,398 Z" fill="#c9dcea" />
      <path d="M320,650 C420,630 520,660 760,640 L760,720 L320,720 Z" fill="#6b8f9e" />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${340 + i * 62},720 L${355 + i * 62},640 L${370 + i * 62},720 Z`} fill="#2f5a4a" />)}
      {snow.map((p, i) => <circle key={i} cx={320 + ((p.x * 440 + t * 20 * p.s) % 440)} cy={200 + ((p.y * 520 + t * 60 * (.4 + p.s)) % 520)} r={1.5 + p.s * 2.5} fill="#fff" />)}
      <rect x={536} y={200} width={8} height={520} fill="#3a2214" /><rect x={320} y={456} width={440} height={8} fill="#3a2214" />
    </g>
    {/* рамка «работник месяца» */}
    <g transform="translate(830,300) rotate(3)"><rect x={0} y={0} width={180} height={220} fill="#c9a24a" /><rect x={12} y={12} width={156} height={150} fill="#f3ead2" />
      <path d="M90,60 C70,40 50,70 70,90 L90,110 L110,90 C130,70 110,40 90,60 Z" fill="#d37a2e" />
      <text x={90} y={190} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={18} fill="#3a1d12">EMPLOYEE OF</text><text x={90} y={210} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={18} fill="#3a1d12">THE MONTH ×240</text></g>
    <Flag x={60} t={t} /><Flag x={860} t={t + 1} ak />
    <rect x={-400} y={1100} width={1880} height={30} fill="#2e180c" />
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#lamp)" />
  </Svg>
);

// лучи из окна (поверх фона, «экран»)
export const Rays: React.FC<{ t: number }> = ({ t }) => (
  <Svg style={{ mixBlendMode: 'screen' }}>
    <defs><linearGradient id="ray" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff1d0" stopOpacity=".35" /><stop offset="1" stopColor="#fff1d0" stopOpacity="0" /></linearGradient></defs>
    {[0, 1, 2].map((i) => <polygon key={i} points={`${340 + i * 140},210 ${420 + i * 140},210 ${700 + i * 200},1300 ${520 + i * 200},1300`} fill="url(#ray)" opacity={.6 + .3 * Math.sin(t * .8 + i)} style={{ filter: 'blur(12px)' }} />)}
  </Svg>
);

const ChairBack: React.FC = () => (
  <Svg>
    <defs><radialGradient id="lea" cx=".4" cy=".3" r=".9"><stop offset="0" stopColor="#8a2c26" /><stop offset=".6" stopColor="#5e1a17" /><stop offset="1" stopColor="#2e0b0a" /></radialGradient></defs>
    <path d="M300,1180 L300,520 C300,400 380,360 540,360 C700,360 780,400 780,520 L780,1180 Z" fill="url(#lea)" />
    <path d="M330,1160 L330,540 C330,430 400,395 540,395 C680,395 750,430 750,540 L750,1160" stroke="#2a0908" strokeWidth={4} fill="none" strokeDasharray="10 8" opacity={.6} />
    <ellipse cx={460} cy={480} rx={90} ry={40} fill="#fff" opacity={.08} />
  </Svg>
);

const ChairFront: React.FC<{ t: number; u: number; cat?: Record<string, unknown> }> = ({ t, u, cat }) => (
  <Svg>
    <path d="M300,1180 L300,520 C300,400 380,360 540,360 C700,360 780,400 780,520 L780,1180 Z" fill="url(#lea)" />
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={380 + (i % 4) * 107} cy={470 + Math.floor(i / 4) * 110} r={8} fill="#2e0b0a" />)}
    <g transform="translate(540,720) scale(1.18)"><Cat id={String((cat && cat.id) || "hk")} t={t} lid={.42 - .2 * clamp((u - .2) / .3) + .25 * clamp((u - 1.0) / .3)} look={[0, .1]} turn={Math.sin(t * .8) * .12} tilt={-4 + 4 * clamp(u / .6)} smirk={.8} {...cat} /></g>
    <path d="M250,1000 C250,940 300,930 330,960 L330,1180 L250,1180 Z" fill="#4a1512" /><path d="M830,1000 C830,940 780,930 750,960 L750,1180 L830,1180 Z" fill="#4a1512" />
  </Svg>
);

export const Chair: React.FC<{ t: number; spin: number; u: number; cat?: Record<string, unknown> }> = ({ t, spin, u, cat }) => {
  const a = 180 * eio(clamp(spin)) + (spin > 0 && spin < 1 ? 0 : 0);
  return (
    <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${180 - a}deg)`, transformOrigin: '540px 900px' }}>
      <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}><ChairBack /></div>
      <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden' }}><ChairFront t={t} u={u} cat={cat} /></div>
    </div>
  );
};

export const Desk: React.FC<{ t: number; slam: number }> = ({ t, slam }) => {
  const b = slam > 0 ? Math.exp(-slam * 9) * Math.sin(slam * 40) * 10 : 0;
  return (
    <Svg>
      <defs><linearGradient id="dsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a4a2a" /><stop offset="1" stopColor="#3a2012" /></linearGradient>
        <linearGradient id="dtop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a36a3e" /><stop offset="1" stopColor="#7a4a2a" /></linearGradient>
        <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe7a0" /><stop offset=".5" stopColor="#d4a440" /><stop offset="1" stopColor="#8a6418" /></linearGradient></defs>
      <polygon points="-120,1180 1200,1180 1260,1270 -180,1270" fill="url(#dtop)" />
      <rect x={-180} y={1270} width={1440} height={800} fill="url(#dsk)" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M-180,${1320 + i * 70} C200,${1300 + i * 70} 600,${1345 + i * 70} 1260,${1315 + i * 70}`} stroke="#2a160c" strokeWidth={2} fill="none" opacity={.35} />)}
      {/* лапы на столе */}
      <g transform={`translate(0,${b * .3})`}>
        <ellipse cx={420} cy={1205} rx={52} ry={26} fill="#f3a24c" /><ellipse cx={660} cy={1205 + b} rx={52} ry={26} fill="#f3a24c" />
        {[400, 420, 440, 640, 660, 680].map((x, i) => <line key={i} x1={x} y1={1196 + (i > 2 ? b : 0)} x2={x} y2={1214 + (i > 2 ? b : 0)} stroke="#b8571d" strokeWidth={3} />)}
      </g>
      {/* табличка */}
      <g transform={`translate(540,${1245 - Math.abs(b)})`}><polygon points="-190,0 190,0 170,-70 -170,-70" fill="#2a160c" /><rect x={-165} y={-66} width={330} height={60} rx={4} fill="url(#brass)" />
        <text x={0} y={-24} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={34} fill="#3a2410" letterSpacing={2}>MAYOR STUBBS</text></g>
      {/* кружка, бумаги, молоток */}
      <g transform="translate(150,1230)"><rect x={-40} y={-80} width={80} height={90} rx={10} fill="#f4f1ea" /><path d="M40,-60 C70,-60 70,-20 40,-20" stroke="#f4f1ea" strokeWidth={12} fill="none" />
        <text x={0} y={-38} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={14} fill="#b22234">WORLD'S</text><text x={0} y={-20} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={14} fill="#b22234">BEST MAYOR</text>
        {[0, 1, 2].map((i) => { const u = (t * .6 + i / 3) % 1; return <path key={i} d={`M${-10 + i * 10},${-90 - u * 80} q10,-15 0,-30`} stroke="#fff" strokeWidth={5} fill="none" opacity={(1 - u) * .5} />; })}</g>
      <g transform="translate(900,1230) rotate(-6)"><rect x={-90} y={-30} width={180} height={34} fill="#f3ead2" /><rect x={-84} y={-44} width={170} height={34} fill="#fffaf0" transform="rotate(4)" /></g>
      <g transform={`translate(800,1210) rotate(${-20 + (slam > 0 ? 20 * Math.exp(-slam * 6) : 0)})`}><rect x={-10} y={-100} width={20} height={110} rx={6} fill="#5a3420" /><rect x={-50} y={-130} width={100} height={46} rx={12} fill="#7a4a2a" /></g>
    </Svg>
  );
};

export const Dust: React.FC<{ t: number }> = ({ t }) => {
  const r = rng(11); const ps = Array.from({ length: 40 }, () => ({ x: r() * 1080, y: r() * 1920, s: r() }));
  return <Svg>{ps.map((p, i) => <circle key={i} cx={(p.x + Math.sin(t * .5 + i) * 30) % 1080} cy={(p.y - t * 12 * p.s + 1920) % 1920} r={2 + p.s * 5} fill="#ffe7b8" opacity={.25 + .3 * p.s} />)}</Svg>;
};

export const officeCam = (t: number): Cam => ({ x: Math.sin(t * .7) * 10, y: -20 + t * 6, z: 40 + t * 70, ry: Math.sin(t * .5) * 1.5, focus: 0, dof: .012 });
export { Layer };
