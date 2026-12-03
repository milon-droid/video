// MIKE — нарисованные сцены (2.5D-слои): ферма и топор, рентген, отчёт учёных, разворот журнала, набережная с балаганом,
// бухгалтерия, весы и письма, телефон «Seen», мотель, фестиваль.
import React from 'react';
import { Mike } from './Mike';
import { FlyHead } from './World';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { W, H, clamp, eio, eout, lerp, pop, rng, smooth } from './lib';
import { Layer, Stage, Svg } from './Stage';
import { ARCH, GOLD, INK, PAPER, Print, RED } from './Film';

// ── курица-силуэт (рисованная, белая) ──
export const Hen: React.FC<{ x: number; y: number; s?: number; head?: boolean; step?: number; col?: string }> = ({ x, y, s = 1, head = true, step = 0, col = '#f4efe4' }) => {
  const a = Math.sin(step) * 14;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d={`M-10,40 L${-14 + a * .4},120 M10,40 L${16 - a * .4},120`} stroke="#d9a441" strokeWidth={9} strokeLinecap="round" fill="none" />
      <path d="M-110,-30 C-150,-90 -120,-130 -90,-110 C-60,-70 -40,-60 -10,-60 C30,-60 60,-80 70,-110 L92,-100 C100,-40 80,30 20,48 C-40,62 -100,30 -110,-30 Z" fill={col} stroke={INK} strokeWidth={5} />
      <path d="M-60,-20 C-30,10 10,12 30,-8" stroke="#bcb3a2" strokeWidth={6} fill="none" />
      {head ? <><circle cx={86} cy={-122} r={24} fill={col} stroke={INK} strokeWidth={5} /><path d="M106,-122 L128,-114 L106,-108 Z" fill="#e2a72e" /><path d="M72,-142 C74,-160 84,-158 86,-146 C90,-162 100,-158 98,-142 Z" fill={RED} /><circle cx={92} cy={-126} r={4} fill={INK} /></>
        : <ellipse cx={82} cy={-106} rx={16} ry={8} fill="#5a1d14" stroke={INK} strokeWidth={4} />}
    </g>
  );
};

// ── ферма и топор ──
export const Farm: React.FC<{ t: number; u: number; swing: number }> = ({ t, u, swing }) => {
  const sw = clamp((u - swing) / .22); const ang = lerp(-75, 28, eio(sw)) + (sw >= 1 ? Math.sin((u - swing) * 40) * 3 * Math.exp(-(u - swing) * 6) : 0);
  const cam = { x: 0, y: lerp(-40, 40, clamp(u / 4)), z: lerp(0, 180, eio(clamp(u / 4))), rz: sw >= 1 ? Math.sin(u * 60) * 2 * Math.exp(-(u - swing) * 8) : 0, focus: 0, dof: .015 };
  return (
    <AbsoluteFill style={{ filter: 'sepia(.25) saturate(1.15) contrast(1.05)' }}>
      <Stage cam={cam} bg="#c9a978">
        <Layer z={-900}><Svg><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fb4c4" /><stop offset=".7" stopColor="#f1d3a1" /></linearGradient></defs>
          <rect x={-400} y={-400} width={1900} height={1500} fill="url(#sky)" /><circle cx={760} cy={720} r={90} fill="#fff3d0" opacity={.9} />
          <path d="M-400,1000 L-100,760 L150,900 L420,700 L700,880 L1000,720 L1500,980 L1500,1200 L-400,1200 Z" fill="#8f7a64" /></Svg></Layer>
        <Layer z={-450}><Svg><rect x={-400} y={980} width={1900} height={1200} fill="#7c6a4c" />
          <g transform="translate(120,560)"><path d="M0,420 L0,170 L170,40 L340,170 L340,420 Z" fill="#7a2f22" stroke={INK} strokeWidth={6} /><path d="M-20,180 L170,20 L360,180" stroke={INK} strokeWidth={14} fill="none" />
            <rect x={120} y={250} width={100} height={170} fill="#4a1c14" stroke={INK} strokeWidth={5} /><path d="M120,250 L220,420 M220,250 L120,420" stroke="#d8c3a0" strokeWidth={6} /></g>
          {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${560 + i * 120},${1000 - i * 6} C${600 + i * 120},${900 - i * 6} ${640 + i * 120},${900 - i * 6} ${680 + i * 120},${1000 - i * 6}`} fill="#3f5a2e" />)}</Svg></Layer>
        <Layer z={-180}><Svg>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-300 + i * 150} y={1020} width={18} height={150} fill="#5b4430" stroke={INK} strokeWidth={4} />)}
          <rect x={-300} y={1050} width={1800} height={14} fill="#6b5238" stroke={INK} strokeWidth={3} /><rect x={-300} y={1110} width={1800} height={14} fill="#6b5238" stroke={INK} strokeWidth={3} /></Svg></Layer>
        <Layer z={0}><Svg><rect x={-400} y={1250} width={1900} height={900} fill="#8a7253" />
          <ellipse cx={540} cy={1330} rx={230} ry={60} fill="#6a4c30" stroke={INK} strokeWidth={6} /><rect x={310} y={1330} width={460} height={190} fill="#7b5a3a" stroke={INK} strokeWidth={6} />
          <ellipse cx={540} cy={1330} rx={230} ry={60} fill="#a98559" stroke={INK} strokeWidth={6} />{[60, 110, 160].map((r) => <ellipse key={r} cx={540} cy={1330} rx={r * 1.1} ry={r * .28} fill="none" stroke="#7b5a3a" strokeWidth={3} />)}
          <g transform="translate(470,1336) scale(.62)"><Mike id="fm" t={t} head={sw < 1} peck={sw < 1 ? Math.max(0, Math.sin(t * 5)) * .5 : 0} squash={sw >= 1 ? Math.exp(-(u - swing) * 6) : 0} /></g>
          {sw >= 1 && <FlyHead u={u - swing} x={600} y={940} />}</Svg></Layer>
        <Layer z={260} noBlur><Svg><g transform={`translate(980,560) rotate(${ang})`}>
          <path d="M-30,0 C-40,200 -36,420 -20,620 L22,620 C14,420 12,200 20,0 Z" fill="#7a4a24" stroke={INK} strokeWidth={6} />
          <path d="M-30,560 L-260,520 C-300,600 -300,700 -250,770 L-20,690 Z" fill="#9aa4ad" stroke={INK} strokeWidth={7} /><path d="M-250,770 C-300,700 -300,600 -260,520" stroke="#fff" strokeWidth={6} fill="none" opacity={.8} />
          <path d="M-40,-20 C-80,40 -60,120 -10,140 L40,130 C70,60 40,-10 -40,-20 Z" fill="#c98f6a" stroke={INK} strokeWidth={6} /></g>
          {sw > .3 && sw < 1 && <path d="M700,500 A520,520 0 0 1 560,1180" stroke="#fff" strokeWidth={40} fill="none" opacity={.35} />}</Svg></Layer>
      </Stage>
    </AbsoluteFill>
  );
};

// ── рентген-схема у шеи (поверх фото в рентген-фильтре) ──
export const XRAY = 'grayscale(1) invert(1) brightness(.75) sepia(1) hue-rotate(160deg) saturate(2.6) contrast(1.3)';
export const XrayHud: React.FC<{ t: number; u: number; x: number; y: number; k: number[] }> = ({ t, u, x, y, k }) => {
  const glow = (c: string) => ({ filter: `drop-shadow(0 0 10px ${c}) drop-shadow(0 0 22px ${c})` });
  const lab = (on: number, lx: number, ly: number, ax: number, ay: number, text: string, c: string) => on > 0 && (
    <g opacity={clamp(on * 3)}><path d={`M${ax},${ay} L${lx},${ly}`} stroke={c} strokeWidth={4} /><circle cx={ax} cy={ay} r={8} fill={c} />
      <rect x={lx - (lx < x ? 360 : 0)} y={ly - 40} width={360} height={74} rx={10} fill="rgba(0,20,30,.8)" stroke={c} strokeWidth={3} />
      <text x={lx - (lx < x ? 342 : -18)} y={ly + 10} fontFamily="JBM" fontWeight={800} fontSize={34} fill={c}>{text}</text></g>);
  const scan = (u * 520) % 1400;
  return (
    <Svg>
      <rect x={0} y={scan + 200} width={W} height={6} fill="#7ff" opacity={.35} />
      <g opacity={clamp(k[0] * 3)} style={glow('#ff5a7a')}><path d={smooth([[x - 14, y + 20], [x - 6, y + 90], [x + 4, y + 170], [x - 10, y + 260]])} stroke="#ff5a7a" strokeWidth={14} fill="none" strokeLinecap="round" /></g>
      <g opacity={clamp(k[1] * 3)} style={glow('#7dffb0')}><ellipse cx={x + 4} cy={y + 34} rx={30} ry={22} fill="#7dffb0" opacity={.9} /><path d={`M${x + 4},${y + 50} L${x + 6},${y + 120}`} stroke="#7dffb0" strokeWidth={12} /></g>
      <g opacity={clamp(k[2] * 3)} style={glow('#ffd23f')}><path d={`M${x + 40},${y + 20} C${x + 70},${y} ${x + 82},${y + 40} ${x + 60},${y + 60}`} stroke="#ffd23f" strokeWidth={10} fill="none" /></g>
      {lab(k[1], x - 120, y - 150, x + 4, y + 34, 'BRAIN STEM ½', '#7dffb0')}
      {lab(k[2], x + 120, y - 30, x + 66, y + 40, 'EAR ×1', '#ffd23f')}
      {lab(k[0], x - 140, y + 330, x - 8, y + 220, 'JUGULAR: MISSED', '#ff5a7a')}
    </Svg>
  );
};

// ── рентген «тебя» в понедельник ──
export const XrayYou: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const k = eout(clamp(u / .35)); const p = 2 + Math.round(Math.abs(Math.sin(u * 3)) * 2);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #0b3a4a, #020b10 70%)' }}>
      <Svg><g transform={`translate(540,${820}) scale(${lerp(.8, 1, k)})`} style={{ filter: 'drop-shadow(0 0 14px #5ff)' }} opacity={k}>
        <path d="M-230,60 C-250,-200 -120,-330 10,-330 C170,-330 260,-200 240,-20 C232,60 200,120 190,180 L230,240 L190,260 L180,330 C170,370 120,380 60,370 L50,470 L-160,470 L-170,330 C-230,260 -225,160 -230,60 Z" fill="none" stroke="#9ff" strokeWidth={8} />
        <path d="M-180,-60 C-180,-230 -60,-290 20,-290 C140,-290 200,-210 200,-80 C200,0 140,30 0,30 C-120,30 -180,10 -180,-60 Z" fill="none" stroke="#5cc" strokeWidth={4} strokeDasharray="12 10" opacity={.7} />
        <circle cx={10} cy={-140} r={16 + Math.sin(u * 8) * 2} fill="#ff5a7a" style={{ filter: 'drop-shadow(0 0 16px #ff5a7a)' }} />
        <text x={0} y={-360} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={44} fill="#9ff">SUBJECT: YOU · MONDAY</text></g>
        <g transform="translate(140,1240)" opacity={clamp((u - .3) * 3)}><rect width={800} height={64} rx={12} fill="none" stroke="#9ff" strokeWidth={5} />
          <rect x={8} y={8} width={784 * p / 100 + 6} height={48} rx={8} fill="#ff5a7a" /><text x={400} y={-24} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={40} fill="#9ff">BRAIN ACTIVITY: {p}%</text></g>
      </Svg>
    </AbsoluteFill>
  );
};

// ── отчёт университета ──
export const Report: React.FC<{ t: number; u: number; k: number }> = ({ t, u, k }) => {
  const kk = eout(clamp(k)); if (k <= 0) return null;
  const rows: [string, string][] = [['SUBJECT', 'ROOSTER "MIKE"'], ['AGE', '~6 MONTHS'], ['BRAIN STEM', 'MOSTLY INTACT'], ['HEAD', '']];
  return (
    <div style={{ position: 'absolute', left: 110, top: 330, width: 860, padding: '40px 46px', background: PAPER, boxShadow: '0 40px 70px rgba(0,0,0,.6)', transform: `translateY(${(1 - kk) * 1400}px) rotate(${-3 + (1 - kk) * 10}deg)`,
      fontFamily: 'JBM', color: INK }}>
      <div style={{ fontFamily: 'Corm', fontSize: 50, textAlign: 'center', borderBottom: `4px double ${INK}`, paddingBottom: 10 }}>UNIVERSITY OF UTAH</div>
      <div style={{ fontWeight: 800, fontSize: 30, textAlign: 'center', margin: '12px 0 24px', letterSpacing: 4 }}>EXAMINATION REPORT · 1945</div>
      {rows.map(([a, b], i) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 36, fontWeight: 700, margin: '14px 0', opacity: clamp((u - .25 - i * .22) * 5) }}><span>{a}:</span><span>{b || '—'}</span></div>)}
    </div>
  );
};

// ── разворот журнала 1945 ──
export const Spread: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const k = eout(clamp(u / .5)); const cam = { x: lerp(80, -40, eio(clamp(u / 3))), y: lerp(160, 0, eio(clamp(u / 3))), z: lerp(-300, 120, eio(clamp(u / 3))), rx: lerp(30, 12, k), rz: -6, focus: 0, dof: .01 };
  const flash = [.35, .7, 1.05, 1.5].map((f) => Math.exp(-Math.max(0, u - f) * 9) * (u >= f ? 1 : 0)).reduce((a, b) => Math.max(a, b), 0);
  return (
    <>
      <Stage cam={cam} bg="#2b2118">
        <Layer z={-200}><Svg><rect x={-500} y={-500} width={2100} height={2900} fill="#3a2c20" />{Array.from({ length: 14 }, (_, i) => <rect key={i} x={-500} y={-500 + i * 210} width={2100} height={6} fill="#2a1f16" />)}</Svg></Layer>
        <Layer z={0}><div style={{ position: 'absolute', left: 70, top: 380, width: 940, height: 1180, background: '#f3ecdc', boxShadow: '0 50px 80px rgba(0,0,0,.6)', padding: 40, boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'JBM', fontWeight: 800, fontSize: 24, color: '#555', borderBottom: '3px solid #222', paddingBottom: 8 }}><span>LIFE</span><span>OCT. 22, 1945</span></div>
          <div style={{ fontFamily: 'Corm', fontSize: 68, lineHeight: 1.0, color: '#111', margin: '22px 0 20px' }}>Beheaded Chicken Lives Normally After Freak Decapitation by Ax</div>
          <div style={{ display: 'flex', gap: 20 }}>
            <div style={{ flex: 1, height: 640, overflow: 'hidden', position: 'relative' }}><Img src={staticFile('img/DQH2vr.jpg')} style={{ position: 'absolute', width: '100%', filter: ARCH }} /></div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ height: 310, overflow: 'hidden', position: 'relative' }}><Img src={staticFile('img/0QEz4r.jpg')} style={{ position: 'absolute', width: '100%', top: -40, filter: ARCH }} /></div>
              {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ height: 14, background: '#bbb', width: `${[96, 88, 92, 70, 95, 90, 84, 93, 60][i]}%` }} />)}
            </div>
          </div>
        </div></Layer>
      </Stage>
      <AbsoluteFill style={{ background: '#fff', opacity: flash * .75 }} />
    </>
  );
};

// ── набережная Лонг-Бич: балаган, очередь моряков, счётчик ──
const Sailor: React.FC<{ x: number; y: number; s: number; t: number; i: number }> = ({ x, y, s, t, i }) => {
  const b = Math.sin(t * 6 + i) * 4;
  return (
    <g transform={`translate(${x},${y + b}) scale(${s})`}>
      <path d="M-34,0 L-40,-150 C-40,-190 40,-190 40,-150 L34,0 Z" fill={i % 3 ? '#1e2a4a' : '#24335a'} stroke={INK} strokeWidth={4} />
      <path d="M-40,-160 L0,-120 L40,-160" fill="#f2f2f2" stroke={INK} strokeWidth={3} />
      <circle cx={0} cy={-205} r={30} fill={['#e0b48e', '#c98f6a', '#8d5a3c', '#f0c9a4'][i % 4]} stroke={INK} strokeWidth={4} />
      <path d="M-34,-226 C-30,-250 30,-250 34,-226 Z" fill="#fff" stroke={INK} strokeWidth={4} /><rect x={-36} y={-230} width={72} height={10} rx={4} fill="#fff" stroke={INK} strokeWidth={3} />
    </g>
  );
};
export const Boardwalk: React.FC<{ t: number; u: number; cnt: number; coin: number }> = ({ t, u, cnt, coin }) => {
  const cam = { x: lerp(-120, 80, eio(clamp(u / 7))), y: lerp(40, -20, clamp(u / 7)), z: lerp(-160, 120, eio(clamp(u / 7))), focus: 0, dof: .012 };
  const bulbs = (n: number, x0: number, x1: number, y: number) => Array.from({ length: n }, (_, i) => <circle key={i} cx={lerp(x0, x1, i / (n - 1))} cy={y + Math.sin(i / (n - 1) * Math.PI) * 30} r={10} fill={(Math.floor(t * 6) + i) % 3 ? '#ffe9a6' : '#ff9e4a'} style={{ filter: 'drop-shadow(0 0 8px #ffcf6a)' }} />);
  const people = Math.min(14, Math.floor(cnt / 600 * 14));
  return (
    <>
      <Stage cam={cam} bg="#1b2238">
        <Layer z={-900}><Svg><defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2f5a" /><stop offset=".55" stopColor="#e8875a" /><stop offset=".72" stopColor="#f6c07a" /></linearGradient></defs>
          <rect x={-500} y={-500} width={2100} height={1500} fill="url(#dusk)" /><rect x={-500} y={980} width={2100} height={500} fill="#2c4d6e" />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-400 + i * 210 + Math.sin(t + i) * 20} y={1000 + i * 16} width={120} height={4} fill="#ffd9a0" opacity={.5} />)}
          <g transform="translate(980,930)"><path d="M-260,40 L220,40 L180,90 L-230,90 Z" fill="#3a4250" /><rect x={-150} y={-30} width={180} height={70} fill="#4a5262" /><rect x={-60} y={-110} width={30} height={80} fill="#4a5262" /><rect x={20} y={-90} width={24} height={60} fill="#4a5262" /></g></Svg></Layer>
        <Layer z={-380}><Svg><rect x={-500} y={1080} width={2100} height={60} fill="#6b4a2c" />{Array.from({ length: 16 }, (_, i) => <rect key={i} x={-480 + i * 130} y={1140} width={22} height={300} fill="#4a321c" />)}
          {[0, 1, 2].map((i) => <g key={i}><rect x={-260 + i * 620} y={700} width={10} height={380} fill="#333" /><circle cx={-255 + i * 620} cy={700} r={20} fill="#ffe9a6" style={{ filter: 'drop-shadow(0 0 20px #ffcf6a)' }} /></g>)}</Svg></Layer>
        <Layer z={-120}><Svg>
          <path d="M140,1260 L140,640 L540,420 L940,640 L940,1260 Z" fill="#b8261d" stroke={INK} strokeWidth={8} />
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${140 + i * 160},1260 L${140 + i * 160},${640 - (i < 3 ? i : 5 - i) * 70} L${220 + i * 160},${640 - (i < 3 ? i + .5 : 4.5 - i) * 70} L${220 + i * 160},1260 Z`} fill="#f3e4c8" opacity={.9} />)}
          <rect x={170} y={640} width={740} height={250} fill="#f6e7c4" stroke={INK} strokeWidth={8} />
          <text x={540} y={720} textAnchor="middle" fontFamily="Alfa" fontSize={64} fill={RED}>★ MIRACLE MIKE ★</text>
          <text x={540} y={790} textAnchor="middle" fontFamily="Alfa" fontSize={40} fill={INK}>THE HEADLESS WONDER CHICKEN</text>
          <text x={540} y={856} textAnchor="middle" fontFamily="Osw" fontWeight={700} fontSize={46} fill={RED}>ALIVE! · SEE IT · 25¢</text>
          {bulbs(11, 160, 920, 610)}
          <rect x={430} y={960} width={220} height={300} fill="#1a1010" stroke={INK} strokeWidth={6} /><path d="M430,960 L540,1260 L650,960" fill="#e8c27a" opacity={.25} />
          <g transform="translate(830,1110)"><rect x={-90} y={-120} width={180} height={150} fill={GOLD} stroke={INK} strokeWidth={6} /><text x={0} y={-58} textAnchor="middle" fontFamily="Osw" fontWeight={700} fontSize={38} fill={INK}>TICKETS</text>
            <text x={0} y={0} textAnchor="middle" fontFamily="Alfa" fontSize={54} fill={RED}>25¢</text></g></Svg></Layer>
        <Layer z={120}><Svg><rect x={-500} y={1420} width={2100} height={900} fill="#7a5634" />{Array.from({ length: 18 }, (_, i) => <rect key={i} x={-500} y={1440 + i * 40} width={2100} height={4} fill="#5c3f24" />)}
          {Array.from({ length: people }, (_, i) => <Sailor key={i} x={360 - i * 95 + (i % 2) * 30} y={1480 + (i % 3) * 30} s={1.05 - (i % 3) * .06} t={t} i={i} />)}</Svg></Layer>
      </Stage>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center' }}>
        <span style={{ display: 'inline-block', background: INK, color: GOLD, border: `5px solid ${GOLD}`, borderRadius: 14, padding: '8px 26px', fontFamily: 'JBM', fontWeight: 800, fontSize: 40 }}>
          VISITORS TODAY: <span style={{ color: '#fff', fontSize: 58 }}>{String(Math.round(cnt)).padStart(3, '0')}</span></span></div>
      {coin > 0 && coin < 1.3 && <div style={{ position: 'absolute', left: 540, top: 520, width: 300, height: 300, marginLeft: -150, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #fff6c8, #d6a630 60%, #8a6414)',
        border: '8px solid #6b4c10', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Alfa', fontSize: 110, color: '#5a3d08',
        transform: `translateY(${-Math.sin(clamp(coin / 1.1) * Math.PI) * 220}px) rotateY(${coin * 1080}deg) scale(${pop(clamp(coin / .3))})`, opacity: clamp((1.3 - coin) * 5) }}>25¢</div>}
    </>
  );
};

// ── бухгалтерия: доска расчёта ──
export const Ledger: React.FC<{ t: number; u: number; k: number[] }> = ({ t, u, k }) => {
  const money = Math.round(lerp(0, 75000, eout(clamp(k[2] / .9))));
  const row = (i: number, a: string, b: string, big = false) => <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '18px 0', opacity: clamp(k[i] * 4), transform: `translateX(${(1 - eout(clamp(k[i] * 2))) * -200}px)` }}>
    <span style={{ fontFamily: 'JBM', fontWeight: 700, fontSize: 40, color: '#d9e3d0' }}>{a}</span><span style={{ fontFamily: big ? 'Alfa' : 'JBM', fontWeight: 800, fontSize: big ? 86 : 52, color: big ? GOLD : '#fff' }}>{b}</span></div>;
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 30%, #2f4a3a, #142019 80%)' }}>
      <div style={{ position: 'absolute', left: 70, right: 70, top: 420, transform: 'scale(1.18)', transformOrigin: '50% 0', padding: '40px 50px', border: '14px solid #6b4a2c', borderRadius: 10, background: 'linear-gradient(#24372b,#1b2b21)', boxShadow: 'inset 0 0 60px rgba(0,0,0,.6), 0 30px 60px rgba(0,0,0,.5)' }}>
        <div style={{ fontFamily: 'Marker', fontSize: 58, color: '#f4f0e0', textAlign: 'center', marginBottom: 10 }}>MIKE'S PAYCHECK</div>
        {row(0, '600 × $0.25', '$150 / day')}
        {row(1, '× 30 days', '$4,500 / mo')}
        {row(2, "TODAY'S MONEY ≈", `$${money.toLocaleString('en-US')}`, true)}
        <div style={{ textAlign: 'right', fontFamily: 'JBM', fontWeight: 700, fontSize: 30, color: '#9fb39a', opacity: clamp(k[2] * 3) }}>PER MONTH · ESTIMATE</div>
      </div>
    </AbsoluteFill>
  );
};

// ── «должностная инструкция» поверх фото ──
export const JobCard: React.FC<{ k: number }> = ({ k }) => k <= 0 ? null : (
  <div style={{ position: 'absolute', left: 90, top: 300, width: 560, padding: '22px 30px', background: PAPER, boxShadow: '0 30px 50px rgba(0,0,0,.55)', transform: `rotate(-4deg) scale(${pop(clamp(k / .4))})`, fontFamily: 'JBM', color: INK }}>
    <div style={{ fontWeight: 800, fontSize: 30, letterSpacing: 3, borderBottom: `3px solid ${INK}`, paddingBottom: 6 }}>JOB DESCRIPTION</div>
    <div style={{ fontWeight: 800, fontSize: 44, marginTop: 14 }}>1. STAND.</div><div style={{ fontWeight: 800, fontSize: 44, opacity: clamp((k - .5) * 4) }}>2. NO HEAD.</div>
  </div>
);

// ── весы: 2,5 → 8 фунтов ──
export const Scale: React.FC<{ t: number; u: number; k: number }> = ({ t, u, k }) => {
  const lb = lerp(2.5, 8, eio(clamp(k))); const a = lerp(-120, 120, (lb - 0) / 10);
  return (
    <Svg><g transform="translate(540,880)">
      <rect x={-260} y={-40} width={520} height={360} rx={40} fill="#c9c2b2" stroke={INK} strokeWidth={8} /><circle cx={0} cy={140} r={140} fill="#f4efe2" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 11 }, (_, i) => { const aa = (lerp(-120, 120, i / 10) - 90) * Math.PI / 180; return <g key={i}><line x1={Math.cos(aa) * 110} y1={140 + Math.sin(aa) * 110} x2={Math.cos(aa) * 128} y2={140 + Math.sin(aa) * 128} stroke={INK} strokeWidth={5} />
        <text x={Math.cos(aa) * 88} y={150 + Math.sin(aa) * 88} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={22} fill={INK}>{i}</text></g>; })}
      <line x1={0} y1={140} x2={Math.cos((a - 90) * Math.PI / 180) * 118} y2={140 + Math.sin((a - 90) * Math.PI / 180) * 118} stroke={RED} strokeWidth={9} strokeLinecap="round" /><circle cx={0} cy={140} r={14} fill={INK} />
      <rect x={-300} y={-70} width={600} height={40} rx={12} fill="#a59f90" stroke={INK} strokeWidth={6} />
      <text x={0} y={380} textAnchor="middle" fontFamily="Alfa" fontSize={90} fill={GOLD} stroke={INK} strokeWidth={10} paintOrder="stroke">{lb.toFixed(1)} LB</text></g></Svg>
  );
};

// ── мешки писем ──
export const Mail: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const r = rng(11);
  const L = Array.from({ length: 26 }, (_, i) => ({ x: r() * 1080, d: r() * .9, rot: r() * 360, sp: .7 + r() * .6, s: .7 + r() * .6 }));
  return (
    <Svg>{[0, 1, 2].map((i) => { const k = eout(clamp((u - i * .25) / .35)); return <g key={i} transform={`translate(${220 + i * 320},${lerp(-400, 1500 - (i % 2) * 40, k)})`}>
      <path d="M-130,0 C-160,-180 -110,-300 -60,-320 L60,-320 C110,-300 160,-180 130,0 C80,30 -80,30 -130,0 Z" fill="#c2a77a" stroke={INK} strokeWidth={7} /><path d="M-60,-320 L-40,-350 L40,-350 L60,-320" fill="none" stroke={INK} strokeWidth={7} />
      <text x={0} y={-130} textAnchor="middle" fontFamily="Osw" fontWeight={700} fontSize={46} fill={INK}>U.S. MAIL</text></g>; })}
      {L.map((l, i) => { const uu = u - l.d; if (uu < 0) return null; const y = -100 + uu * 900 * l.sp;
        return <g key={i} transform={`translate(${l.x + Math.sin(uu * 3 + i) * 40},${y}) rotate(${l.rot + uu * 200}) scale(${l.s})`}><rect x={-60} y={-40} width={120} height={80} fill="#f6f0e0" stroke={INK} strokeWidth={4} /><path d="M-60,-40 L0,8 L60,-40" fill="none" stroke={INK} strokeWidth={4} /><rect x={30} y={-32} width={22} height={26} fill={RED} /></g>; })}
    </Svg>
  );
};

// ── телефон: «прочитано» ──
export const SeenPhone: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const k1 = pop(clamp((u - .1) / .35)), k2 = clamp((u - .7) / .2);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, #2a2d44, #0d0e18 80%)' }}>
      <Svg><g transform={`translate(540,${1000 + Math.sin(t * 1.3) * 8}) rotate(${-4 + Math.sin(t * .9) * 1.5})`}>
        <rect x={-250} y={-480} width={500} height={960} rx={64} fill="#111" /><rect x={-228} y={-458} width={456} height={916} rx={50} fill="#f2f2f7" />
        <rect x={-228} y={-458} width={456} height={130} rx={50} fill="#e9e9ef" /><circle cx={0} cy={-380} r={34} fill="#bbb" /><text x={0} y={-312} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={26} fill="#111">crush ❤️</text>
        <g transform={`translate(100,120) scale(${k1})`}><rect x={-150} y={-46} width={260} height={92} rx={40} fill="#0a84ff" /><text x={-20} y={14} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={40} fill="#fff">hey 🙂</text></g>
        <text x={200} y={206} textAnchor="end" fontFamily="Mont" fontWeight={700} fontSize={28} fill="#8e8e93" opacity={k2}>Seen 21:47</text>
        <g opacity={clamp((u - 1.2) * 3)}><text x={0} y={330} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={26} fill="#aaa">· · · no reply · · ·</text></g>
      </g></Svg>
    </AbsoluteFill>
  );
};

// ── мотель ночью + сцена балагана со шприцем ──
export const Motel: React.FC<{ t: number; u: number; stage: number }> = ({ t, u, stage }) => {
  const r = rng(Math.floor(t * 12)); const neon = r() > .12 ? 1 : .2;
  const cam = { x: lerp(0, 30, clamp(u / 4)), y: 0, z: lerp(0, 160, eio(clamp(u / 4))), focus: 0, dof: .014 };
  if (stage > 0) {
    const k = eout(clamp(stage / .5));
    return (
      <AbsoluteFill style={{ background: '#050505' }}>
        <Svg><defs><radialGradient id="spot" cx=".5" cy=".3" r=".7"><stop offset="0" stopColor="#ffe9b0" stopOpacity=".55" /><stop offset="1" stopColor="#ffe9b0" stopOpacity="0" /></radialGradient></defs>
          <path d={`M440,-50 L640,-50 L${980},1500 L${100},1500 Z`} fill="url(#spot)" opacity={k} />
          <ellipse cx={540} cy={1340} rx={360} ry={70} fill="#1a1410" opacity={k} /><rect x={220} y={1180} width={640} height={160} fill="#2a1b12" stroke="#000" strokeWidth={6} opacity={k} /><path d="M220,1180 L860,1180 L800,1120 L280,1120 Z" fill="#5a1d14" opacity={k} />
          <g transform={`translate(540,1110) rotate(-14) scale(${lerp(.6, 1, k)})`} opacity={k}><rect x={-150} y={-16} width={220} height={32} rx={8} fill="#dfe8ee" stroke="#222" strokeWidth={4} /><rect x={-100} y={-12} width={110} height={24} fill="#c8475a" opacity={.6} />
            <rect x={70} y={-6} width={70} height={12} fill="#aaa" stroke="#222" strokeWidth={3} /><rect x={-180} y={-30} width={30} height={60} rx={4} fill="#dfe8ee" stroke="#222" strokeWidth={4} /><line x1={140} y1={0} x2={200} y2={0} stroke="#ccc" strokeWidth={3} /></g>
          <text x={540} y={980} textAnchor="middle" fontFamily="Marker" fontSize={72} fill={GOLD} opacity={clamp((stage - .5) * 3)} transform="rotate(-5 540 980)">FORGOT THIS.</text></Svg>
      </AbsoluteFill>
    );
  }
  return (
    <Stage cam={cam} bg="#070a14">
      <Layer z={-800}><Svg><rect x={-500} y={-500} width={2100} height={2900} fill="#0b1024" />{Array.from({ length: 40 }, (_, i) => { const q = rng(i + 5); return <circle key={i} cx={q() * 1600 - 260} cy={q() * 900 - 200} r={q() * 2.5 + .5} fill="#fff" opacity={.4 + .5 * Math.abs(Math.sin(t * 2 + i))} />; })}
        <path d="M-500,1100 L-100,980 L200,1050 L600,940 L1000,1040 L1600,960 L1600,1300 L-500,1300 Z" fill="#141a2c" /></Svg></Layer>
      <Layer z={-250}><Svg><rect x={-200} y={1000} width={1500} height={420} fill="#2a2a3a" stroke="#000" strokeWidth={6} />
        {Array.from({ length: 7 }, (_, i) => <g key={i}><rect x={-140 + i * 200} y={1120} width={110} height={170} fill={i === 3 ? '#ffcc66' : '#1a1a26'} stroke="#000" strokeWidth={5} opacity={i === 3 ? .55 + .1 * Math.sin(t * 5) : 1} />
          <text x={-85 + i * 200} y={1100} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={26} fill="#666">{i + 1}</text></g>)}
        <rect x={-300} y={1420} width={1700} height={500} fill="#15151d" /></Svg></Layer>
      <Layer z={60} noBlur><Svg><g transform="translate(250,380)"><rect x={-12} y={160} width={24} height={600} fill="#333" />
        <rect x={-180} y={-30} width={420} height={200} rx={20} fill="#140a0a" stroke="#333" strokeWidth={6} />
        <text x={30} y={100} textAnchor="middle" fontFamily="Osw" fontWeight={700} fontSize={110} fill="#ff3b5c" opacity={neon} style={{ filter: neon > .5 ? 'drop-shadow(0 0 16px #ff3b5c)' : undefined }}>MOTEL</text>
        <text x={30} y={150} textAnchor="middle" fontFamily="Osw" fontWeight={700} fontSize={36} fill="#7fd6ff" style={{ filter: 'drop-shadow(0 0 10px #7fd6ff)' }}>VACANCY</text></g></Svg></Layer>
    </Stage>
  );
};

// ── пульс → прямая ──
export const Pulse: React.FC<{ t: number; u: number; flat: number }> = ({ t, u, flat }) => {
  const pts: [number, number][] = []; for (let x = 0; x <= 1080; x += 8) { const ph = (x / 1080) * 4 + u * 1.6; const fr = ph % 1; const amp = x / 1080 + .0 < flat ? 0 : 1;
    const y = fr > .45 && fr < .5 ? -120 : fr > .5 && fr < .55 ? 80 : 0; pts.push([x, 1640 + y * amp * (1 - clamp(flat))]); }
  return <Svg><polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#7dffb0" strokeWidth={6} style={{ filter: 'drop-shadow(0 0 10px #7dffb0)' }} opacity={.9} /></Svg>;
};

// ── фестиваль: флажки, фото-полароиды, счётчик ──
export const Festival: React.FC<{ t: number; u: number; k: number[]; cnt: number }> = ({ t, u, k, cnt }) => {
  const cols = [RED, GOLD, '#2d7dd2', '#f4efe4', '#3aa55d'];
  const flags = (y: number, ph: number) => Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${i * 90 - 20},${y + Math.sin(i / 12 * Math.PI) * 50} l70,0 l-35,${70 + Math.sin(t * 4 + i + ph) * 6} Z`} fill={cols[i % 5]} stroke={INK} strokeWidth={3} />);
  const conf = rng(3);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#7cc4f2, #f8e3a8)' }}>
      <Svg>{flags(90, 0)}{flags(300, 2)}
        {Array.from({ length: 50 }, (_, i) => { const x = conf() * 1080, sp = 200 + conf() * 300, d = conf() * 2; const y = ((u + d) * sp) % 2100 - 100; return <rect key={i} x={x + Math.sin(u * 3 + i) * 30} y={y} width={16} height={9} fill={cols[i % 5]} transform={`rotate(${u * 300 + i * 40} ${x} ${y})`} />; })}</Svg>
      <Print id="u4" x={330} y={780} w={470} rot={-6} k={k[0]} note="5K · MAY 30" />
      <Print id="u2" x={780} y={830} w={400} rot={7} k={k[1]} note="HAPPY B-DAY MIKE" />
      <Print id="u3" x={330} y={1260} w={360} rot={4} k={k[2]} note="headless & proud" />
      <Print id="u1" x={760} y={1270} w={470} rot={-5} k={k[3]} note="RIPLEY'S MUSEUM" />
      {cnt > 0 && <div style={{ position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', transform: `scale(${pop(clamp(cnt * 3))})` }}>
        <span style={{ display: 'inline-block', background: RED, color: '#fff', border: `6px solid ${INK}`, borderRadius: 18, padding: '6px 30px', fontFamily: 'Alfa', fontSize: 84, boxShadow: '0 12px 0 rgba(0,0,0,.35)' }}>
          {Math.round(lerp(0, 17000, eout(clamp(cnt / .8)))).toLocaleString('en-US')} PEOPLE</span></div>}
    </AbsoluteFill>
  );
};
