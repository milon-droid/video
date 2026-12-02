// Сцены истории Стаббса (2.5D-слои). Все рисуются в кадре 1080×1920.
import React from 'react';
import { clamp, eio, eout, lerp, pop, rng } from './lib';
import { Svg } from './Stage';
import { Cat } from './Cat';

const spruce = (x: number, y: number, h: number, c: string, k: number) => (
  <g key={k} transform={`translate(${x},${y})`}>{[0, 1, 2, 3].map((i) => <polygon key={i} points={`${-h * (.32 - i * .06)},${-i * h * .22} 0,${-h * (.3 + i * .22)} ${h * (.32 - i * .06)},${-i * h * .22}`} fill={c} />)}<rect x={-5} y={0} width={10} height={h * .08} fill="#3a2a1e" /></g>);

export const Snow: React.FC<{ t: number; n?: number; seed?: number; big?: number; drift?: number }> = ({ t, n = 80, seed = 1, big = 1, drift = 30 }) => {
  const r = rng(seed); const ps = Array.from({ length: n }, () => ({ x: r() * 1500 - 200, y: r() * 2300, s: r(), p: r() * 6 }));
  return <Svg>{ps.map((p, i) => <circle key={i} cx={p.x + Math.sin(t * .8 + p.p) * 30 + t * drift} cy={(p.y + t * (60 + p.s * 90)) % 2300 - 200} r={(2 + p.s * 4) * big} fill="#fff" opacity={.6 + .4 * p.s} />)}</Svg>;
};

// ── Талкитна ──
export const TownSky: React.FC<{ t: number }> = ({ t }) => (
  <Svg>
    <defs><linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6d8fb8" /><stop offset=".6" stopColor="#c9d8e8" /><stop offset="1" stopColor="#f1d9c4" /></linearGradient></defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#tsky)" />
    <path d="M-400,1000 L-100,700 L80,800 L340,420 L520,620 L640,520 L900,760 L1100,640 L1480,1000 Z" fill="#f6f9fc" />
    <path d="M340,420 L400,520 L370,540 L340,480 L300,560 L280,540 Z M640,520 L690,600 L660,610 Z" fill="#c4d4e4" />
    <path d="M-400,1000 L-100,700 L80,800 L120,860 L-200,1000 Z" fill="#dfe9f2" />
  </Svg>
);
export const TownTrees: React.FC = () => <Svg>{Array.from({ length: 26 }, (_, i) => spruce(-300 + i * 70, 1100 + (i % 3) * 20, 220 + (i * 37) % 120, i % 2 ? '#24463c' : '#2e5547', i))}<rect x={-400} y={1110} width={1880} height={300} fill="#dfe9f2" /></Svg>;

const House: React.FC<{ x: number; w: number; h: number; c: string; name: string; lit: number }> = ({ x, w, h, c, name, lit }) => (
  <g transform={`translate(${x},1330)`}>
    <rect x={0} y={-h} width={w} height={h} fill={c} />
    {Array.from({ length: Math.floor(w / 22) }, (_, i) => <line key={i} x1={i * 22} x2={i * 22} y1={-h} y2={0} stroke="#000" opacity={.12} />)}
    <rect x={-10} y={-h - 30} width={w + 20} height={36} fill="#f6f9fc" />
    <rect x={w * .12} y={-h + 30} width={w * .76} height={56} rx={4} fill="#f3ead2" /><text x={w / 2} y={-h + 70} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={30} fill="#5a2a14">{name}</text>
    {[.15, .6].map((k) => <rect key={k} x={w * k} y={-h * .5} width={w * .25} height={h * .25} fill={lit ? '#ffd27a' : '#34465a'} stroke="#3a2414" strokeWidth={6} />)}
    <rect x={w * .4} y={-h * .32} width={w * .2} height={h * .32} fill="#3a2414" />
  </g>
);
export const TownStreet: React.FC<{ t: number }> = ({ t }) => (
  <Svg>
    <House x={-120} w={300} h={300} c="#8a4a2e" name="ROADHOUSE" lit={1} />
    <House x={220} w={360} h={360} c="#6b4a34" name="NAGLEY'S" lit={1} />
    <House x={620} w={300} h={280} c="#7a3a2e" name="BAR" lit={Math.sin(t * 9) > -.6 ? 1 : 0} />
    <House x={960} w={300} h={320} c="#5e5a4a" name="POST" lit={0} />
    <rect x={-400} y={1330} width={1880} height={700} fill="#eef3f8" />
    {[0, 1].map((k) => <path key={k} d={`M-400,${1420 + k * 40} C200,${1400 + k * 60} 800,${1460 + k * 40} 1480,${1430 + k * 50}`} stroke="#c8d4e0" strokeWidth={10} fill="none" />)}
  </Svg>
);
export const Moose: React.FC<{ t: number; x: number }> = ({ t, x }) => {
  const leg = (dx: number, ph: number) => <line x1={dx} y1={-120} x2={dx + Math.sin(t * 5 + ph) * 18} y2={0} stroke="#3a2416" strokeWidth={16} strokeLinecap="round" />;
  return (
    <Svg><g transform={`translate(${x},1470) scale(1.05)`}>
      {leg(-70, 0)}{leg(60, Math.PI)}
      <path d="M-110,-120 C-110,-190 -40,-210 40,-205 C100,-200 120,-170 120,-130 C110,-100 60,-95 0,-100 C-60,-98 -110,-100 -110,-120 Z" fill="#5a3a24" />
      <path d="M100,-180 L150,-230 C170,-240 200,-230 210,-200 C215,-180 200,-170 180,-170 L140,-150 Z" fill="#5a3a24" />
      <path d="M150,-232 C140,-280 170,-300 190,-290 C200,-270 230,-290 240,-270 C230,-250 200,-245 170,-236 Z" fill="#c9a272" />
      <path d="M150,-170 C150,-140 160,-130 150,-110" stroke="#5a3a24" strokeWidth={10} fill="none" />
      <circle cx={190} cy={-208} r={4} fill="#111" />
      {leg(-40, Math.PI)}{leg(90, 0)}
    </g></Svg>
  );
};
export const Candidates: React.FC<{ u: number }> = ({ u }) => (
  <Svg>
    {[0, 1, 2].map((i) => { const k = pop(clamp((u - i * .12) / .35)); const x = 150 + i * 300; const X = clamp((u - .5 - i * .1) / .2);
      return <g key={i} transform={`translate(${x},620) rotate(${(i - 1) * 4}) scale(${k})`}>
        <rect x={-120} y={-160} width={240} height={320} fill="#f3ead2" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,.35))' }} />
        <rect x={-100} y={-140} width={200} height={190} fill={['#9fb3c8', '#c8b49f', '#b3c89f'][i]} />
        <circle cx={0} cy={-80} r={40} fill="#e1b48f" /><path d="M-70,50 C-70,-10 70,-10 70,50 Z" fill="#3a4a6a" />
        <path d={['M-30,-90 L-10,-86 M10,-86 L30,-90', 'M-30,-84 L-10,-90 M10,-90 L30,-84', 'M-30,-88 L-10,-88 M10,-88 L30,-88'][i]} stroke="#222" strokeWidth={5} />
        <path d="M-16,-62 Q0,-70 16,-62" stroke="#222" strokeWidth={4} fill="none" />
        <text x={0} y={100} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={34} fill="#3a1d12">{['DALE', 'GARY', 'RANDY'][i]}</text>
        <text x={0} y={136} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={20} fill="#7a4a2e">FOR MAYOR</text>
        <g opacity={X}><line x1={-110} y1={-150} x2={110 * X - 110 + 110} y2={150 * X} stroke="#e02020" strokeWidth={18} strokeLinecap="round" /><line x1={110} y1={-150} x2={110 - 220 * X} y2={150 * X} stroke="#e02020" strokeWidth={18} strokeLinecap="round" /></g>
      </g>; })}
  </Svg>
);

// ── Бюллетени ──
export const Ballot: React.FC<{ big?: boolean; check?: number; name?: string }> = ({ big, check = 0, name }) => (
  <Svg w={520} h={680}>
    <rect x={0} y={0} width={520} height={680} rx={10} fill="#fbfaf5" />
    <rect x={0} y={0} width={520} height={110} rx={10} fill="#2c4a7a" /><text x={260} y={70} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={46} fill="#fff">OFFICIAL BALLOT</text>
    <text x={40} y={170} fontFamily="Mont" fontWeight={800} fontSize={30} fill="#333">MAYOR · TALKEETNA, AK</text>
    {['Dale', 'Gary', 'Randy'].map((n, i) => <g key={i}><rect x={40} y={210 + i * 90} width={54} height={54} fill="none" stroke="#333" strokeWidth={5} /><text x={120} y={250 + i * 90} fontFamily="Mont" fontWeight={700} fontSize={40} fill={big ? '#999' : '#333'}>{n}</text>
      {big && <line x1={110} y1={238 + i * 90} x2={300} y2={238 + i * 90} stroke="#c0392b" strokeWidth={6} />}</g>)}
    <rect x={40} y={480} width={54} height={54} fill="none" stroke="#333" strokeWidth={5} />
    <text x={120} y={522} fontFamily="Mont" fontWeight={900} fontSize={44} fill="#c0392b">{name ?? 'write-in: ______'}</text>
    {check > 0 && <g transform={`translate(67,507) scale(${pop(check)})`}><ellipse cx={0} cy={6} rx={22} ry={18} fill="#d37a2e" />{[-20, -6, 8, 22].map((x, i) => <ellipse key={i} cx={x} cy={-22 - (i === 1 || i === 2 ? 6 : 0)} rx={8} ry={10} fill="#d37a2e" />)}</g>}
  </Svg>
);

// ── Магазин ──
export const StoreBack: React.FC<{ t: number }> = ({ t }) => {
  const r = rng(8); const cans = Array.from({ length: 60 }, () => ({ c: ['#c0392b', '#2c6aa8', '#e7b83f', '#3f8f5a', '#e67e22', '#8e44ad'][Math.floor(r() * 6)], h: .6 + r() * .4 }));
  return (
    <Svg>
      <rect x={-400} y={-400} width={1880} height={2720} fill="#7a5236" />
      {[0, 1, 2, 3].map((row) => <g key={row}><rect x={-200} y={380 + row * 190} width={1480} height={16} fill="#4a2e1c" />
        {cans.slice(row * 15, row * 15 + 15).map((c, i) => <rect key={i} x={-180 + i * 96} y={380 + row * 190 - 120 * c.h} width={70} height={120 * c.h} rx={8} fill={c.c} />)}</g>)}
      <g transform="translate(540,190)"><rect x={-280} y={-60} width={560} height={120} rx={14} fill="#c0392b" /><text x={0} y={24} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={70} fill="#fff3dc">NAGLEY'S</text></g>
      <rect x={-400} y={-400} width={1880} height={2720} fill="url(#lamp)" />
    </Svg>
  );
};
export const Counter: React.FC<{ t: number }> = ({ t }) => (
  <Svg>
    <rect x={-200} y={1250} width={1480} height={800} fill="#5a3420" /><rect x={-200} y={1230} width={1480} height={40} fill="#8a5a36" />
    <g transform="translate(870,1230)"><rect x={-110} y={-170} width={220} height={170} rx={10} fill="#3a3f4a" /><rect x={-90} y={-150} width={180} height={60} fill="#8fd18a" opacity={.7} />
      <text x={0} y={-105} textAnchor="middle" fontFamily="JBM" fontWeight={700} fontSize={36} fill="#123">$0.00</text></g>
    <g transform="translate(200,1230)"><rect x={-60} y={-90} width={120} height={90} rx={8} fill="#f3ead2" /><text x={0} y={-36} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={20} fill="#c0392b">MAYOR'S</text><text x={0} y={-12} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={20} fill="#c0392b">OFFICE</text></g>
  </Svg>
);
export const Tourists: React.FC<{ t: number; u: number }> = ({ t, u }) => (
  <Svg>
    {[0, 1, 2, 3, 4].map((i) => { const x = 60 + i * 240, y = 1880 - (i % 2) * 60; const fl = (Math.floor((t + i * .37) * 3) % 4 === 0) && u > 0;
      return <g key={i} transform={`translate(${x},${y + Math.sin(t * 3 + i) * 6})`}>
        <circle cx={0} cy={-330} r={70} fill={['#2a2030', '#3a2a20', '#1a2a3a', '#2a3020', '#302020'][i]} />
        <path d="M-130,0 C-130,-200 -80,-260 0,-260 C80,-260 130,-200 130,0 Z" fill={['#c0392b', '#2c6aa8', '#e7b83f', '#3f8f5a', '#8e44ad'][i]} />
        <g transform={`translate(${i % 2 ? 40 : -30},-420) rotate(${(i - 2) * 6})`}><rect x={-50} y={-36} width={100} height={70} rx={10} fill="#222" /><circle cx={0} cy={0} r={22} fill="#556" />{fl && <circle cx={0} cy={0} r={90} fill="#fff" opacity={.9} style={{ filter: 'blur(10px)' }} />}</g>
      </g>; })}
  </Svg>
);

// ── Собака ──
export const DogShadow: React.FC<{ u: number }> = ({ u }) => {
  const k = eout(clamp(u / .4)); const jaw = Math.abs(Math.sin(u * 14)) * 20;
  return (
    <Svg>
      <g transform={`translate(${lerp(-700, -330, k)},${lerp(1500, 1330, k)}) scale(${lerp(1.5, 1.9, k)})`} opacity={.95}>
        <path d="M0,0 C20,-90 120,-140 220,-120 L330,-100 C370,-90 380,-60 360,-40 L250,-30 L250,-10 C200,0 60,40 0,0 Z" fill="#0a0506" />
        <path d={`M250,-30 L360,${-40 + jaw} L340,${-10 + jaw} L240,-4 Z`} fill="#0a0506" />
        {Array.from({ length: 5 }, (_, i) => <polygon key={i} points={`${270 + i * 18},-40 ${278 + i * 18},-22 ${286 + i * 18},-40`} fill="#f4f1ea" />)}
        <path d="M120,-130 L100,-200 L170,-140 Z" fill="#0a0506" /><circle cx={290} cy={-80} r={8} fill="#ff2a2a" />
      </g>
    </Svg>
  );
};

export const Cards: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const r = rng(77); const cs = Array.from({ length: 22 }, (_, i) => ({ x: r() * 1080, d: r() * 1.4, rot: r() * 60 - 30, c: ['#f7c6d0', '#cfe6f7', '#fff1b8', '#d4f0d0'][i % 4] }));
  return (
    <Svg>{cs.map((c, i) => { const v = u - c.d; if (v < 0) return null; const y = -300 + v * 900;
      return <g key={i} transform={`translate(${c.x + Math.sin(v * 3 + i) * 50},${Math.min(y, 1700 + (i % 5) * 40)}) rotate(${c.rot + v * 40 * (i % 2 ? 1 : -1) * (y < 1700 ? 1 : 0)})`}>
        <rect x={-90} y={-60} width={180} height={120} rx={8} fill={c.c} style={{ filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.25))' }} />
        <text x={0} y={-4} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={24} fill="#c0392b">GET WELL</text><text x={0} y={26} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={24} fill="#c0392b">MAYOR!</text>
      </g>; })}</Svg>
  );
};
export const VetBack: React.FC = () => (
  <Svg>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#bfe3df" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-400} y={-400 + i * 230} width={1880} height={4} fill="#9fcac5" />)}
    <g transform="translate(860,360)"><rect x={-70} y={-70} width={140} height={140} rx={20} fill="#fff" /><rect x={-18} y={-50} width={36} height={100} fill="#e74c3c" /><rect x={-50} y={-18} width={100} height={36} fill="#e74c3c" /></g>
    <rect x={-400} y={1250} width={1880} height={800} fill="#e8f2f1" /><rect x={-400} y={1240} width={1880} height={20} fill="#9fcac5" />
  </Svg>
);

// ── Порез бумагой ──
export const Finger: React.FC<{ t: number; u: number }> = ({ t, u }) => (
  <Svg>
    <defs><radialGradient id="spot" cx=".5" cy=".45" r=".5"><stop offset="0" stopColor="#3a3550" /><stop offset="1" stopColor="#0d0b14" /></radialGradient></defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#spot)" />
    <g transform={`translate(540,${1150 + Math.sin(t * 2) * 10}) rotate(-8)`}>
      <path d="M-90,500 L-90,-150 C-90,-260 90,-260 90,-150 L90,500 Z" fill="#e8b48f" />
      <path d="M-60,-200 C-60,-250 60,-250 60,-200 L60,-170 L-60,-170 Z" fill="#f6d6c4" />
      <g transform={`rotate(${-20}) scale(${pop(clamp((u - .3) / .4))})`}><rect x={-110} y={-60} width={220} height={60} rx={28} fill="#e7c08a" /><rect x={-40} y={-54} width={80} height={48} rx={8} fill="#f3dcb4" />
        {[-80, -60, 60, 80].map((x) => <circle key={x} cx={x} cy={-30} r={3} fill="#c49a64" />)}</g>
      <text x={150} y={-40} fontFamily="Mont" fontWeight={900} fontSize={40} fill="#ff5a5a" transform="rotate(8)">0.4 mm</text>
    </g>
  </Svg>
);

// ── Документ ──
export const Certificate: React.FC<{ t: number; stamp: number }> = ({ t, stamp }) => (
  <Svg>
    <rect x={-400} y={-400} width={1880} height={2720} fill="#20263a" />
    <g transform={`translate(540,900) rotate(${-2 + Math.sin(t) * .5})`}>
      <rect x={-400} y={-540} width={800} height={1080} fill="#f4ead2" style={{ filter: 'drop-shadow(0 20px 30px rgba(0,0,0,.5))' }} />
      <rect x={-370} y={-510} width={740} height={1020} fill="none" stroke="#b8902e" strokeWidth={8} /><rect x={-355} y={-495} width={710} height={990} fill="none" stroke="#b8902e" strokeWidth={2} />
      <text x={0} y={-400} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={54} fill="#3a2410">CERTIFICATE</text>
      <text x={0} y={-340} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={32} fill="#7a5a30">OF OFFICE</text>
      <text x={0} y={-200} textAnchor="middle" fontFamily="Mont" fontWeight={600} fontSize={30} fill="#3a2410">This certifies that</text>
      <text x={0} y={-110} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={80} fill="#c0392b">STUBBS</text>
      <text x={0} y={-30} textAnchor="middle" fontFamily="Mont" fontWeight={600} fontSize={30} fill="#3a2410">is the Honorable Mayor of</text>
      <text x={0} y={30} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={42} fill="#3a2410">TALKEETNA, ALASKA</text>
      <circle cx={-200} cy={330} r={90} fill="#c9a24a" /><circle cx={-200} cy={330} r={70} fill="none" stroke="#8a6418" strokeWidth={4} />
      <path d="M-200,300 C-215,285 -235,305 -220,320 L-200,340 L-180,320 C-165,305 -185,285 -200,300 Z" fill="#8a6418" />
      <path d="M60,360 C120,320 180,380 240,330" stroke="#2a2a6a" strokeWidth={4} fill="none" /><line x1={40} x2={300} y1={380} y2={380} stroke="#3a2410" strokeWidth={2} />
    </g>
    {stamp > 0 && <g transform={`translate(540,880) rotate(-14) scale(${lerp(2.4, 1, eout(clamp(stamp / .15)))})`} opacity={clamp(stamp / .1)} style={{ mixBlendMode: 'multiply' }}>
      <rect x={-420} y={-120} width={840} height={240} rx={20} fill="none" stroke="#d01e2a" strokeWidth={16} />
      <text x={0} y={-12} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={84} fill="#d01e2a" letterSpacing={4}>POSITION</text>
      <text x={0} y={80} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={84} fill="#d01e2a" letterSpacing={4}>DOES NOT EXIST</text>
    </g>}
  </Svg>
);

// ── Память ──
export const Memorial: React.FC<{ t: number; u: number }> = ({ t, u }) => (
  <Svg>
    <defs><linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0e1630" /><stop offset="1" stopColor="#3a4a7a" /></linearGradient>
      <radialGradient id="win" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffd27a" stopOpacity=".7" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient></defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#nsky)" />
    {Array.from({ length: 60 }, (_, i) => { const r = rng(i + 3); return <circle key={i} cx={r() * 1080} cy={r() * 900} r={1 + r() * 2.5} fill="#fff" opacity={.4 + .6 * Math.abs(Math.sin(t + i))} />; })}
    {/* северное сияние */}
    {[0, 1, 2].map((i) => <path key={i} d={`M-200,${300 + i * 60} C200,${150 + i * 70 + Math.sin(t + i) * 40} 600,${420 + i * 40} 1300,${220 + i * 60 + Math.cos(t * .8 + i) * 50}`} stroke={['#5fffb0', '#4fd9ff', '#b07aff'][i]} strokeWidth={70 - i * 15} fill="none" opacity={.18} style={{ filter: 'blur(18px)' }} />)}
    <rect x={120} y={900} width={840} height={600} fill="#4a2e1c" /><rect x={100} y={860} width={880} height={50} fill="#eef3f8" />
    <rect x={380} y={1080} width={320} height={260} fill="#ffd27a" /><rect x={380} y={1080} width={320} height={260} fill="url(#win)" transform="scale(1.6) translate(-200,-400)" />
    <line x1={540} y1={1080} x2={540} y2={1340} stroke="#4a2e1c" strokeWidth={10} /><line x1={380} y1={1210} x2={700} y2={1210} stroke="#4a2e1c" strokeWidth={10} />
    {/* силуэт кота в окне */}
    <g transform="translate(470,1335)" opacity={1 - clamp((u - 2) / 1.2)}><ellipse cx={0} cy={-50} rx={55} ry={50} fill="#1a0f0a" /><circle cx={0} cy={-120} r={40} fill="#1a0f0a" /><polygon points="-34,-140 -26,-180 -8,-150" fill="#1a0f0a" /><polygon points="34,-140 26,-180 8,-150" fill="#1a0f0a" /></g>
    <rect x={-400} y={1500} width={1880} height={600} fill="#dfe9f2" />
    <text x={540} y={1700} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={70} fill="#3a4a6a" opacity={clamp((u - .3) / .5)}>1997 – 2017</text>
  </Svg>
);
export { eio };
