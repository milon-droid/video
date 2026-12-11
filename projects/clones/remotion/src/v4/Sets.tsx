// Фоны и вставки v4: Большой зал, Шанхай, сцена награды, спортзал, лучи, ТВ, видеослот, FaceTime, карта Азии, мысль-пузырь, опрос.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, getStaticFiles, staticFile } from 'remotion';
import WM from './worldmap.json';
import { clamp, eout, pop, rng } from './lib';

const has = (f: string) => getStaticFiles().some((x) => x.name === f);

// ── Большой зал Хогвартса: окна, парящие свечи, столы, флаги ──
export const GreatHall: React.FC<{ t: number; warm?: number }> = ({ t, warm = 1 }) => {
  const r = rng(7); const candles = Array.from({ length: 34 }, () => ({ x: r() * 1080, y: 160 + r() * 620, s: .5 + r() * .7, p: r() * 6 }));
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="gh-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0b1030" /><stop offset=".6" stopColor="#2a1a3a" /><stop offset="1" stopColor="#5a3420" /></linearGradient>
        <radialGradient id="gh-glow" cx=".5" cy=".55" r=".6"><stop offset="0" stopColor="#ffb85a" stopOpacity={.45 * warm} /><stop offset="1" stopColor="#ffb85a" stopOpacity="0" /></radialGradient>
        <linearGradient id="gh-table" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a4a26" /><stop offset="1" stopColor="#3a1f0e" /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#gh-sky)" />
      {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={(i * 397) % 1080} cy={(i * 211) % 700} r={1 + (i % 3)} fill="#fff" opacity={.3 + .3 * Math.sin(t * 2 + i)} />)}
      {/* стены и окна */}
      {[-1, 1].map((m) => <g key={m}>
        <path d={m < 0 ? 'M0,0 L200,0 L320,1100 L0,1300 Z' : 'M1080,0 L880,0 L760,1100 L1080,1300 Z'} fill="#3b2b26" />
        {[0, 1, 2].map((i) => { const x = m < 0 ? 40 + i * 70 : 1040 - i * 70; const y = 260 + i * 230; const w = 70 - i * 12, h = 230 - i * 40;
          return <g key={i}><path d={`M${x - w / 2},${y + h} L${x - w / 2},${y} Q${x},${y - w * .9} ${x + w / 2},${y} L${x + w / 2},${y + h} Z`} fill="#ffcf7a" opacity={.55 * warm} /><path d={`M${x},${y - w * .5} L${x},${y + h} M${x - w / 2},${y + h * .45} L${x + w / 2},${y + h * .45}`} stroke="#3b2b26" strokeWidth={5} /></g>; })}
      </g>)}
      {/* флаги факультетов */}
      {[['#8a1420', '#e0b43a', 300], ['#1a5a2a', '#c0c4c8', 470], ['#1a2e6a', '#b08a4a', 610], ['#c8a018', '#1a1a1a', 780]].map(([c, s, x], i) => <g key={i} transform={`translate(${x},120) rotate(${Math.sin(t * 1.4 + i) * 1.5})`}><path d="M-48,0 L48,0 L48,260 L0,300 L-48,260 Z" fill={c as string} stroke={s as string} strokeWidth={6} /><circle cx={0} cy={130} r={26} fill={s as string} opacity={.8} /></g>)}
      <rect width={1080} height={1920} fill="url(#gh-glow)" />
      {/* свечи */}
      {candles.map((c, i) => { const fy = Math.sin(t * 1.2 + c.p) * 10; const fl = .8 + .2 * Math.sin(t * 13 + c.p * 3);
        return <g key={i} transform={`translate(${c.x},${c.y + fy}) scale(${c.s})`}><circle cy={-38} r={26} fill="#ffcf6a" opacity={.25 * fl} /><rect x={-7} y={-26} width={14} height={50} rx={3} fill="#f4ecd8" /><path d={`M0,-46 Q${7 * fl},-34 0,-26 Q${-7 * fl},-34 0,-46 Z`} fill="#ffd76a" /></g>; })}
      {/* пол и столы в перспективе */}
      <path d="M0,1180 L1080,1180 L1080,1920 L0,1920 Z" fill="#2a1c14" />
      {[-1, 1].map((m) => <g key={m}><path d={`M${540 + m * 40},1180 L${540 + m * 160},1180 L${540 + m * 620},1920 L${540 + m * 150},1920 Z`} fill="url(#gh-table)" stroke="#1a0e06" strokeWidth={4} />
        {Array.from({ length: 7 }, (_, i) => { const k = i / 6; const y = 1200 + k * k * 680; const x = 540 + m * (100 + k * 280); return <g key={i}><ellipse cx={x} cy={y} rx={14 + k * 40} ry={6 + k * 14} fill="#c9a24a" /><ellipse cx={x + m * (30 + k * 80)} cy={y - 6} rx={8 + k * 20} ry={10 + k * 22} fill="#e8b23a" opacity={.8} /></g>; })}</g>)}
    </svg>
  );
};

// ── ночной Шанхай: Жемчужина, Цзинь Мао, Шанхайская башня ──
export const Shanghai: React.FC<{ t: number; y?: number }> = ({ t, y = 0 }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    <defs><linearGradient id="sh-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a0f2e" /><stop offset=".55" stopColor="#3a1f5a" /><stop offset="1" stopColor="#ff7a4a" /></linearGradient>
      <linearGradient id="sh-tw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#4a6a9a" /><stop offset=".5" stopColor="#9ab8e0" /><stop offset="1" stopColor="#2a3a6a" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#sh-sky)" />
    <g transform={`translate(0,${y})`}>
      {Array.from({ length: 26 }, (_, i) => { const h = 300 + ((i * 137) % 420); const x = i * 44 - 20; return <g key={i}><rect x={x} y={1500 - h} width={40} height={h + 500} fill={i % 2 ? '#1a1a3a' : '#22224a'} />{Array.from({ length: Math.floor(h / 40) }, (_, j) => <rect key={j} x={x + 8 + (j % 2) * 14} y={1500 - h + 16 + j * 40} width={8} height={12} fill="#ffd76a" opacity={((i * 7 + j * 3) % 5) > 1 ? .7 : .1} />)}</g>; })}
      {/* Жемчужина */}
      <g transform="translate(170,0)"><path d="M-6,500 L6,500 L14,1500 L-14,1500 Z" fill="#9a7ab0" /><circle cy={620} r={44} fill="#ff4a8a" /><circle cy={1050} r={70} fill="#ff4a8a" /><path d="M-60,1500 L-8,1100 M60,1500 L8,1100" stroke="#9a7ab0" strokeWidth={14} /></g>
      {/* Цзинь Мао */}
      <g transform="translate(560,0)"><path d="M-70,1500 L-70,700 L-50,640 L-40,560 L-24,480 L0,380 L24,480 L40,560 L50,640 L70,700 L70,1500 Z" fill="url(#sh-tw)" stroke="#0a1030" strokeWidth={4} />{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M-70,${720 + i * 36} L70,${720 + i * 36}`} stroke="#0a1030" strokeWidth={2} opacity={.5} />)}<path d="M0,380 L0,300" stroke="#cfe0ff" strokeWidth={6} /></g>
      {/* Шанхайская башня */}
      <g transform="translate(860,0)"><path d="M-90,1500 C-90,1000 -60,500 -20,300 L40,280 C60,500 90,1000 90,1500 Z" fill="#5a7aaa" stroke="#0a1030" strokeWidth={4} /><path d="M-20,300 C10,700 40,1100 60,1500" stroke="#bcd4ff" strokeWidth={6} fill="none" opacity={.6} /></g>
      <rect x={0} y={1500} width={1080} height={420} fill="#0a0a1e" />
      {Array.from({ length: 18 }, (_, i) => <rect key={i} x={(i * 211 + t * 120) % 1200 - 60} y={1540 + (i % 4) * 30} width={50} height={4} fill="#ffd76a" opacity={.5} />)}
    </g>
  </svg>
);

// ── сцена с прожектором (награда) ──
export const AwardStage: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    <defs><radialGradient id="aw-bg" cx=".5" cy=".4" r=".8"><stop offset="0" stopColor="#3a1a5a" /><stop offset="1" stopColor="#07040f" /></radialGradient>
      <linearGradient id="aw-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6d0" stopOpacity=".7" /><stop offset="1" stopColor="#fff6d0" stopOpacity="0" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#aw-bg)" />
    {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 263) % 1080} cy={(i * 157) % 1300} r={2 + (i % 4) * 2} fill={['#ffd23f', '#ff4a8a', '#4fd9ff'][i % 3]} opacity={.3 + .3 * Math.sin(t * 3 + i)} />)}
    {[-1, 1].map((m) => <path key={m} d={`M${540 + m * 520},-20 L${540 + m * 120 + Math.sin(t) * 30},1500 L${540 + m * 360 + Math.sin(t) * 30},1500 L${540 + m * 560},-20 Z`} fill="url(#aw-beam)" opacity={.5} />)}
    <path d="M140,-20 L320,1500 L760,1500 L940,-20 Z" fill="url(#aw-beam)" opacity={.35} />
    <ellipse cx={540} cy={1500} rx={520} ry={90} fill="#2a1a3a" stroke="#ffd23f" strokeWidth={6} />
    <rect x={0} y={1500} width={1080} height={420} fill="#120a1e" />
    <ellipse cx={540} cy={1500} rx={300} ry={50} fill="#fff6d0" opacity={.25} />
  </svg>
);

// ── спортзал ──
export const Gym: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    <defs><linearGradient id="gy-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2f3a" /><stop offset="1" stopColor="#14171e" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#gy-w)" />
    {[0, 1, 2].map((i) => <rect key={i} x={120 + i * 300} y={100} width={240} height={40} rx={10} fill="#e8f0ff" opacity={.8 + .1 * Math.sin(t * 9 + i)} />)}
    <rect x={0} y={1460} width={1080} height={460} fill="#1a1a1a" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 90} y={1460} width={88} height={460} fill={i % 2 ? '#202020' : '#1a1a1a'} />)}
    <rect x={40} y={260} width={1000} height={760} rx={10} fill="#0e1118" opacity={.6} />
    <text x={540} y={700} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={170} fill="#fff" opacity={.06} letterSpacing={10}>NO DAYS OFF</text>
    {/* гантели на стойке */}
    {Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${150 + i * 150},1400)`}><rect x={-50} y={-10} width={100} height={20} fill="#888" /><rect x={-60} y={-30} width={26} height={60} rx={6} fill="#333" /><rect x={34} y={-30} width={26} height={60} rx={6} fill="#333" /></g>)}
  </svg>
);

// ── лучи (золото / фон за персонажем) ──
export const Rays: React.FC<{ t: number; c1?: string; c2?: string; cx?: number; cy?: number }> = ({ t, c1 = '#ffb21f', c2 = '#ff7a1a', cx = 540, cy = 900 }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    <rect width={1080} height={1920} fill={c2} />
    <g transform={`translate(${cx},${cy}) rotate(${t * 12})`}>{Array.from({ length: 16 }, (_, i) => <path key={i} d="M0,0 L-160,-2200 L160,-2200 Z" fill={c1} transform={`rotate(${i * 22.5})`} />)}</g>
    <circle cx={cx} cy={cy} r={520} fill="#fff3c0" opacity={.25} style={{ filter: 'blur(60px)' }} />
  </svg>
);

// ── видеослот: живой клип, если файл лежит в public/vid, иначе обложка с наездом и плашкой ASSET ──
export const VidSlot: React.FC<{ t: number; at: number; dur: number; file: string; poster: string; asset: string; x?: number; y?: number; w?: number; h?: number; rot?: number; label?: string; live?: boolean; start?: number }> = ({ t, at, dur, file, poster, asset, x = 540, y = 760, w = 820, h = 600, rot = -2, label = 'LIVE', live = true, start = 0 }) => {
  const u = t - at; if (u < -.05 || u > dur) return null; const k = pop(clamp(u / .4)); const o = clamp((dur - u) / .2);
  const real = has(`vid/${file}`);
  return (
    <div style={{ position: 'absolute', left: x - w / 2 - 22, top: y - h / 2 - 22, width: w + 44, height: h + 44, opacity: o, transform: `scale(${.6 + .4 * k}) rotate(${rot}deg)`, background: '#0d0d12', borderRadius: 34, boxShadow: '0 30px 60px rgba(0,0,0,.6), 0 0 0 6px #fff', padding: 22 }}>
      <div style={{ position: 'relative', width: w, height: h, borderRadius: 18, overflow: 'hidden', background: '#000' }}>
        {real ? <OffthreadVideo src={staticFile(`vid/${file}`)} startFrom={Math.round(start * 30)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <Img src={staticFile(poster)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + u * .04}) translateX(${Math.sin(u * 2) * 8}px)` }} />}
        <div style={{ position: 'absolute', left: 18, top: 16, display: 'flex', gap: 10, alignItems: 'center' }}>
          {live && <span style={{ fontFamily: 'Mont', fontWeight: 900, fontSize: 30, color: '#fff', background: '#e8202a', padding: '2px 14px', borderRadius: 8 }}>● {label}</span>}
          {!live && <span style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 26, color: '#fff', background: 'rgba(0,0,0,.6)', padding: '4px 12px', borderRadius: 8 }}>{label}</span>}
        </div>
        {!real && <div style={{ position: 'absolute', right: 14, bottom: 12, fontFamily: 'JBM', fontWeight: 800, fontSize: 20, color: '#ffd23f', background: 'rgba(0,0,0,.65)', padding: '3px 10px', borderRadius: 6 }}>{asset}</div>}
        {/* полоса прогресса */}
        <div style={{ position: 'absolute', left: 0, bottom: 0, height: 8, width: `${clamp(u / dur) * 100}%`, background: '#e8202a' }} />
      </div>
    </div>
  );
};

// ── FaceTime-звонок ──
export const FaceTime: React.FC<{ t: number; at: number; dur: number; src: string; name: string; children?: React.ReactNode }> = ({ t, at, dur, src, name, children }) => {
  const u = t - at; if (u < -.05 || u > dur) return null; const k = eout(clamp(u / .35));
  const s = Math.floor(u); const tm = `00:${String(12 + s).padStart(2, '0')}`;
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - k) * 1920}px)` }}>
      <Img src={staticFile(src)} style={{ position: 'absolute', width: 1080, height: 1920, objectFit: 'cover', objectPosition: '50% 30%', filter: 'brightness(.9)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 360, background: 'linear-gradient(rgba(0,0,0,.65),transparent)' }} />
      <div style={{ position: 'absolute', top: 120, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 800, fontSize: 52, color: '#fff' }}>{name}</div>
      <div style={{ position: 'absolute', top: 186, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 600, fontSize: 34, color: '#ddd' }}>FaceTime · {tm}</div>
      {children}
      <div style={{ position: 'absolute', bottom: 120, width: '100%', display: 'flex', justifyContent: 'center', gap: 60 }}>
        {['#3a3a3c', '#3a3a3c', '#ff3b30'].map((c, i) => <div key={i} style={{ width: 120, height: 120, borderRadius: 60, background: c, opacity: .9 }} />)}
      </div>
    </AbsoluteFill>
  );
};

// ── карта Азии с метками тура ──
const proj = (lon: number, lat: number) => [452.5 + lon * 2.627, 287.9 - lat * 3.258];
export const TOUR: [string, number, number][] = [['JAPAN', 139.7, 35.7], ['S. KOREA', 127, 37.5], ['CHINA', 121.5, 31.2], ['PHILIPPINES', 121, 14.6], ['VIETNAM', 105.8, 21], ['THAILAND', 100.5, 13.7], ['MALAYSIA', 101.7, 3.1], ['SINGAPORE', 103.8, 1.3], ['INDONESIA', 106.8, -6.2], ['CAMBODIA', 104.9, 11.6], ['MONGOLIA', 106.9, 47.9], ['INDIA', 77.2, 28.6], ['AUSTRALIA', 151.2, -33.9]];
export const AsiaMap: React.FC<{ t: number; u: number; per: number }> = ({ t, u, per }) => {
  const [x0, y0, vw, vh] = [600, 100, 260, 350];
  const pts = TOUR.map(([n, lo, la]) => [n, ...proj(lo, la)] as [string, number, number]);
  const shown = Math.min(TOUR.length, Math.floor(u / per) + 1);
  return (
    <svg width={1080} height={1920} viewBox={`${x0} ${y0 - 60} ${vw} ${vh * 1920 / 1080 * .82}`} style={{ position: 'absolute' }} preserveAspectRatio="xMidYMid slice">
      <rect x={0} y={0} width={960} height={600} fill="#0b2036" />
      {Array.from({ length: 30 }, (_, i) => <line key={i} x1={x0 + i * 10} y1={0} x2={x0 + i * 10} y2={600} stroke="#163a5a" strokeWidth={.3} />)}
      <path d={WM.land} fill="#2b5f86" stroke="#0b2238" strokeWidth={.6} />
      {pts.slice(0, shown).map(([n, x, y], i) => { const kk = pop(clamp((u - i * per) / .3)); const prev = i ? pts[i - 1] : null;
        return <g key={n}>
          {prev && <path d={`M${prev[1]},${prev[2]} Q${(prev[1] + x) / 2 + 8},${(prev[2] + y) / 2 - 14} ${x},${y}`} stroke="#ffd23f" strokeWidth={1.4} fill="none" strokeDasharray="3 2" />}
          <g transform={`translate(${x},${y}) scale(${kk})`}><circle r={5 + 2 * Math.sin(t * 8 + i)} fill="#ff3b5c" opacity={.35} /><circle r={3} fill="#ff3b5c" stroke="#fff" strokeWidth={.8} />
            <text x={5} y={-4} fontFamily="Mont" fontWeight={900} fontSize={7.5} fill="#fff" stroke="#000" strokeWidth={1.6} paintOrder="stroke fill">{n}</text></g></g>; })}
    </svg>
  );
};

// ── мысль-пузырь ──
export const Thought: React.FC<{ x: number; y: number; w: number; h: number; k: number; children: React.ReactNode }> = ({ x, y, w, h, k, children }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    {[[-w * .32, h * .62, 22], [-w * .22, h * .5, 34]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#fff" stroke="#111" strokeWidth={6} />)}
    <path d={`M${-w / 2},0 C${-w / 2},${-h * .55} ${-w * .2},${-h / 2} 0,${-h / 2} C${w * .2},${-h / 2} ${w / 2},${-h * .55} ${w / 2},0 C${w / 2},${h * .45} ${w * .2},${h * .4} 0,${h * .4} C${-w * .2},${h * .4} ${-w / 2},${h * .45} ${-w / 2},0 Z`} fill="#fff" stroke="#111" strokeWidth={7} />
    {children}
  </g>
);

// ── опрос-призыв: CLONE vs BUILT DIFFERENT ──
export const Poll: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const k = eout(clamp(u / .35)); const a = clamp((u - .6) / 1.2) * 48, b = clamp((u - .6) / 1.2) * 52;
  const row = (txt: string, v: number, c: string, i: number) => <div key={i} style={{ position: 'relative', height: 120, borderRadius: 60, background: '#1d1f2b', border: '6px solid #fff', overflow: 'hidden', margin: '22px 0', transform: `translateX(${(1 - clamp((u - .2 - i * .15) / .3)) * (i ? 1 : -1) * 1100}px)` }}>
    <div style={{ position: 'absolute', inset: 0, width: `${v}%`, background: c }} />
    <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 40px', fontFamily: 'Mont', fontWeight: 900, fontSize: 52, color: '#fff', textShadow: '0 4px 0 rgba(0,0,0,.5)' }}><span>{txt}</span><span>{Math.round(v)}%</span></div></div>;
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: 300, transform: `translateY(${(1 - k) * -600}px)` }}>
      <div style={{ textAlign: 'center', fontFamily: 'JBM', fontWeight: 800, fontSize: 34, color: '#ffd23f', letterSpacing: 4 }}>THE VERDICT</div>
      {row('🧪 CLONE', a, '#7b4dff', 0)}{row('💪 BUILT DIFFERENT', b, '#e8202a', 1)}
      <div style={{ textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: 40, color: '#fff', opacity: clamp((u - 1.6) / .3), transform: `scale(${1 + .05 * Math.sin(t * 6)})` }}>💬 vote in the comments</div>
    </div>
  );
};

// ── вырезка-«кукла» из фото: живёт в нарисованном мире (подпрыгивание, сквош, тень, шляпа волшебника) ──
export const WizHat: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 1.05} viewBox="-100 -190 200 210" style={{ position: 'absolute', overflow: 'visible' }}>
    <path d="M-60,0 C-40,-60 -20,-140 30,-180 C10,-120 20,-60 60,0 Z" fill="#2a2140" stroke="#fff" strokeWidth={7} strokeLinejoin="round" />
    <path d="M-60,0 C-40,-60 -20,-140 30,-180 C10,-120 20,-60 60,0 Z" fill="#2a2140" stroke="#111" strokeWidth={3} />
    <ellipse cx={0} cy={2} rx={96} ry={20} fill="#2a2140" stroke="#111" strokeWidth={3} />
    <path d="M-52,-10 Q0,6 54,-10 L56,-26 Q0,-10 -54,-26 Z" fill="#a3121c" />
    {[[-10, -90], [18, -130], [-24, -50]].map(([x, y], i) => <path key={i} transform={`translate(${x},${y}) scale(.6)`} d="M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4 Z" fill="#ffd23f" />)}
  </svg>
);
export const Cut: React.FC<{ t: number; src: string; at: number; x: number; y: number; h: number; ar: number; rot?: number; flip?: boolean; hat?: [number, number, number]; bob?: number; out?: number; from?: 'pop' | 'left' | 'right' | 'up' | 'drop' }> = ({ t, src, at, x, y, h, ar, rot = 0, flip, hat, bob = 1, out = 99, from = 'pop' }) => {
  const u = t - at; if (u < 0 || t > out) return null; const k = pop(clamp(u / .45)); const e = eout(clamp(u / .35));
  const w = h * ar; const sq = 1 + .06 * Math.sin(u * 7) * bob * Math.exp(-u * .3) ; const by = -Math.abs(Math.sin(u * 4.2)) * 14 * bob;
  const dx = from === 'left' ? (1 - e) * -1200 : from === 'right' ? (1 - e) * 1200 : 0; const dy = from === 'up' ? (1 - e) * 1400 : from === 'drop' ? (1 - e) * -1500 : 0;
  const sc = from === 'pop' ? k : 1;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h, width: w, height: h, transformOrigin: '50% 100%', transform: `translate(${dx}px,${dy + by}px) rotate(${rot + Math.sin(u * 2.3) * 2 * bob}deg) scale(${sc * (flip ? -1 : 1) / sq},${sc * sq})` }}>
      <div style={{ position: 'absolute', left: '10%', right: '10%', bottom: -18, height: 36, borderRadius: '50%', background: 'rgba(0,0,0,.35)', filter: 'blur(8px)' }} />
      <Img src={staticFile(`cut/${src}`)} style={{ width: '100%', height: '100%', filter: 'drop-shadow(0 14px 18px rgba(0,0,0,.45))' }} />
      {hat && <div style={{ position: 'absolute', left: hat[0] * w - hat[2] / 2, top: hat[1] * h - hat[2], transform: `rotate(${Math.sin(u * 3) * 4 - 8}deg)` }}><WizHat w={hat[2]} /></div>}
    </div>
  );
};
