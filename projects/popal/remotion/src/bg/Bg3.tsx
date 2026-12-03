// Фоны серии 2 v3 (2026-12-02, «качество картины должно соответствовать первой серии»): три слоя глубины, свет за героями,
// жизнь на фоне. Координаты как у Bg2 (горизонт ≈ 1180–1250, земля под ногами 1600–1760), поэтому планы не двигаются.
import React from 'react';
import { noise } from '../anim';
import { Glow, Motes } from './Bg';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// дерево с объёмом: ствол градиентом, корни, кора, крона из трёх тонов (тень / основной / блик), контровой свет
const Tree: React.FC<{ x: number; y: number; s: number; t: number; i: number; pal: [string, string, string, string, string]; rim?: string; flip?: boolean }> = ({ x, y, s, t, i, pal, rim = '#e8fff0', flip }) => {
  const [bark, barkD, leafD, leaf, leafL] = pal, sw = Math.sin(t * .7 + i) * 4;
  return (<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <defs><linearGradient id={`trk${i}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={barkD} /><stop offset=".55" stopColor={bark} /><stop offset="1" stopColor={barkD} /></linearGradient></defs>
    <path d="M-80,0 C-60,-260 -70,-620 -34,-1060 L34,-1060 C70,-620 60,-260 80,0 L170,36 Q60,10 30,30 Q0,6 -40,34 Q-90,8 -170,36 Z" fill={`url(#trk${i})`} />
    <path d="M-150,-640 Q-90,-700 -40,-660 M60,-800 Q140,-880 200,-850" stroke={bark} strokeWidth={26} fill="none" strokeLinecap="round" />
    {[-300, -520, -780].map((yy, k) => <path key={k} d={`M${-20 + k * 8},${yy} q14,-40 0,-80`} stroke={barkD} strokeWidth={6} fill="none" opacity={.7} />)}
    <path d="M40,-1040 C66,-640 60,-280 76,-6" stroke={rim} strokeWidth={6} fill="none" opacity={.35} />
    <g transform={`rotate(${sw} 0 -1100)`}>
      {[[-210, -1120, 230], [200, -1160, 220], [0, -1330, 270], [-110, -960, 170], [130, -960, 160]].map(([cx, cy, r], k) => <circle key={'d' + k} cx={cx} cy={cy + 18} r={r} fill={leafD} />)}
      {[[-200, -1140, 210], [190, -1180, 200], [0, -1350, 250], [-110, -980, 150], [130, -980, 140]].map(([cx, cy, r], k) => <circle key={'m' + k} cx={cx} cy={cy} r={r} fill={leaf} />)}
      {[[-240, -1200, 110], [150, -1250, 100], [-40, -1430, 130], [-150, -1020, 70]].map(([cx, cy, r], k) => <circle key={'l' + k} cx={cx} cy={cy} r={r} fill={leafL} opacity={.75} />)}
      <path d="M-240,-1330 Q0,-1640 240,-1330" stroke={rim} strokeWidth={10} fill="none" opacity={.3} />
    </g></g>);
};

// гриб-фонарь со свечением
const Shroom: React.FC<{ x: number; y: number; s: number; c: string; t: number; i: number }> = ({ x, y, s, c, t, i }) => (<g transform={`translate(${x},${y}) scale(${s})`}>
  <defs><radialGradient id={`shC${i}`} cx=".5" cy=".75" r=".8"><stop offset="0" stopColor="#ffffff" /><stop offset=".35" stopColor={c} /><stop offset="1" stopColor={c} stopOpacity=".75" /></radialGradient></defs>
  <Glow x={0} y={-250} r={300} c={c} o={.45 + .2 * Math.sin(t * 2 + i)} id={`shG${i}`} />
  <path d="M-26,0 Q-34,-130 -18,-250 L18,-250 Q34,-130 26,0 Z" fill="#f4ecdc" /><path d="M8,-250 Q24,-130 22,0" stroke="#d8cbb4" strokeWidth={10} fill="none" />
  <path d="M-160,-236 Q-140,-420 0,-430 Q140,-420 160,-236 Q0,-196 -160,-236 Z" fill={`url(#shC${i})`} />
  {[[-80, -320, 16], [10, -380, 12], [80, -300, 18], [-20, -280, 10]].map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r} fill="#fff" opacity={.9} />)}
</g>);

// ───── Лес эльфиек v3 (день): сиреневое небо, две луны, острова, три слоя деревьев, лучи, тропа, грибы, домик в кроне, бабочки ─────
export const ElfForest: React.FC<{ t: number; dim?: number }> = ({ t, dim = 0 }) => (<g>
  <defs><linearGradient id="ef3S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a4ac8" /><stop offset=".35" stopColor="#b49ae8" /><stop offset=".62" stopColor="#d8f4e4" /><stop offset="1" stopColor="#a8e8c0" /></linearGradient>
    <linearGradient id="ef3Ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbe0" stopOpacity=".6" /><stop offset="1" stopColor="#fffbe0" stopOpacity="0" /></linearGradient>
    <linearGradient id="ef3Fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8fff4" stopOpacity="0" /><stop offset=".6" stopColor="#e8fff4" stopOpacity=".55" /><stop offset="1" stopColor="#e8fff4" stopOpacity="0" /></linearGradient>
    <linearGradient id="ef3G" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7cc88a" /><stop offset=".3" stopColor="#4fa266" /><stop offset="1" stopColor="#2f7046" /></linearGradient>
    <linearGradient id="ef3P" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8d0a0" /><stop offset="1" stopColor="#b08a5a" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#ef3S)" />
  {/* две луны днём и летающий остров с водопадом — далеко, сквозь просвет крон */}
  <Glow x={700} y={330} r={220} c="#ffffff" o={.5} id="ef3m" /><circle cx={700} cy={330} r={70} fill="#fff8f0" /><circle cx={684} cy={318} r={12} fill="#e8dcf0" opacity={.6} /><circle cx={820} cy={250} r={30} fill="#e0f4ff" opacity={.9} />
  <g transform={`translate(${420 + Math.sin(t * .3) * 10},${560 + Math.sin(t * .8) * 10}) scale(.42)`} opacity={.75}>
    <path d="M-160,0 Q0,-30 160,0 L100,80 L20,200 L-60,110 Z" fill="#8a6aa8" /><path d="M-166,2 Q0,-44 166,2 Q80,20 0,10 Q-80,24 -166,2 Z" fill="#7cc88a" />
    {[-90, -20, 60].map((tx, k) => <circle key={k} cx={tx} cy={-40 - k * 6} r={30 + k * 6} fill="#5a9a78" />)}
    <path d={`M120,8 L136,8 L${140 + Math.sin(t * 3) * 4},300 L116,300 Z`} fill="#f0fbff" opacity={.75} /></g>
  {/* дальний слой: туманные стволы */}
  {Array.from({ length: 9 }, (_, i) => { const x = i * 135 - 30 + hash(i) * 40, h = 640 + hash(i * 2) * 200; return <g key={'f' + i} opacity={.42}>
    <rect x={x - 18} y={1220 - h} width={36} height={h} fill="#8a84c0" /><circle cx={x} cy={1220 - h} r={110 + hash(i * 3) * 50} fill="#9ab8c8" /><circle cx={x + 40} cy={1250 - h} r={70} fill="#a8c8d0" /></g>; })}
  <rect x={0} y={950} width={1080} height={360} fill="url(#ef3Fog)" />
  {/* лучи сквозь кроны */}
  {[[160, .9], [480, .7], [800, 1]].map(([x, o], i) => <path key={'r' + i} d={`M${x - 50},0 L${x + 50},0 L${x + 300},1600 L${x - 80},1600 Z`} fill="url(#ef3Ray)" opacity={(o as number) * (.55 + .35 * Math.sin(t * .8 + i * 1.7))} />)}
  {/* средний слой: деревья с объёмом и домик в кроне */}
  <Tree x={300} y={1230} s={.5} t={t} i={11} pal={['#8a6a5a', '#5a4038', '#3f8a62', '#5aae78', '#9ae0a8']} />
  <Tree x={790} y={1220} s={.46} t={t} i={12} pal={['#8a6a5a', '#5a4038', '#3f8a62', '#5aae78', '#9ae0a8']} flip />
  <g transform="translate(790,790)"><path d="M-70,0 L70,0 L58,-90 L-58,-90 Z" fill="#8a5a3a" /><path d="M-86,-90 L0,-160 L86,-90 Z" fill="#c86a8a" />
    <rect x={-18} y={-66} width={36} height={44} rx={18} fill="#ffe08a" opacity={.85 + .15 * Math.sin(t * 3)} /><Glow x={0} y={-44} r={110} c="#ffd27a" o={.5} id="ef3h" />
    <path d={`M-70,0 Q-140,${60 + Math.sin(t) * 6} -230,30`} stroke="#6a4a2a" strokeWidth={5} fill="none" /></g>
  {/* земля: луг уходит вдаль, тропа к нам */}
  <path d="M0,1200 Q300,1150 560,1190 Q820,1230 1080,1170 L1080,1920 L0,1920 Z" fill="url(#ef3G)" />
  <path d="M480,1200 Q560,1196 600,1204 Q700,1400 820,1920 L220,1920 Q420,1400 480,1200 Z" fill="url(#ef3P)" opacity={.85} />
  {Array.from({ length: 14 }, (_, i) => { const q = hash(i * 7), y = 1240 + q * 600, w = 6 + q * 22; return <ellipse key={'st' + i} cx={300 + hash(i) * 480 + (y - 1240) * (hash(i) - .5) * .7} cy={y} rx={w} ry={w * .45} fill="#c8a878" opacity={.6} />; })}
  <Shroom x={210} y={1310} s={.5} c="#7dffd0" t={t} i={0} /><Shroom x={880} y={1340} s={.42} c="#c8a0ff" t={t} i={1} /><Shroom x={640} y={1236} s={.24} c="#ff9ad8" t={t} i={2} />
  {/* цветы на лугу, качаются */}
  {Array.from({ length: 34 }, (_, i) => { const x = hash(i * 3) * 1080, y = 1230 + hash(i * 5) * 420, s = .5 + (y - 1230) / 420, onPath = Math.abs(x - 540) < 80 + (y - 1200) * .35; if (onPath) return null;
    return <g key={'fl' + i} transform={`translate(${x},${y}) rotate(${Math.sin(t * 2 + i) * 6}) scale(${s})`}><path d="M0,0 l0,-22" stroke="#2f7a4a" strokeWidth={3} /><circle cx={0} cy={-24} r={7} fill={['#ffd23f', '#ff8ac8', '#ffffff', '#c8a8ff'][i % 4]} /><circle cx={0} cy={-24} r={2.5} fill="#fff6c0" /></g>; })}
  {/* ближний слой: огромные стволы по краям кадра, тёмные, с контровым светом */}
  <Tree x={-60} y={1500} s={1.15} t={t} i={13} pal={['#6a4a3a', '#3a2620', '#2a6a4a', '#3f8a5e', '#7ad09a']} rim="#fff6c8" />
  <Tree x={1140} y={1540} s={1.25} t={t} i={14} pal={['#6a4a3a', '#3a2620', '#2a6a4a', '#3f8a5e', '#7ad09a']} rim="#fff6c8" flip />
  {/* лианы с цветами, фонарики */}
  {[[150, 0, 520], [960, 0, 460]].map(([x, y, h], i) => <g key={'v' + i}><path d={`M${x},${y} Q${x + 30 + Math.sin(t * .9 + i) * 16},${y + h / 2} ${x + Math.sin(t * .9 + i) * 24},${y + h}`} stroke="#3f8a5e" strokeWidth={8} fill="none" />
    {[.3, .55, .8].map((q, k) => <circle key={k} cx={x + 20 * Math.sin(q * 3) + Math.sin(t * .9 + i) * 18 * q} cy={y + h * q} r={11} fill={['#ff8ac8', '#ffd23f', '#c8a8ff'][k]} />)}
    <g transform={`translate(${x + Math.sin(t * .9 + i) * 24},${y + h + 20})`}><Glow x={0} y={0} r={80} c="#ffe08a" o={.5 + .2 * Math.sin(t * 3 + i)} id={`ef3l${i}`} /><ellipse cx={0} cy={0} rx={16} ry={20} fill="#fff2c0" /></g></g>)}
  {/* бабочки и светлячки */}
  {Array.from({ length: 4 }, (_, i) => { const x = 160 + ((i * 260 + t * 40 * (i % 2 ? 1 : -1)) % 900 + 900) % 900, y = 1050 + Math.sin(t * 1.7 + i * 2) * 90 + i * 40, f = Math.abs(Math.sin(t * 15 + i));
    return <g key={'b' + i} transform={`translate(${x},${y})`}><ellipse cx={-9} cy={0} rx={11 * f + 2} ry={13} fill={['#ff8ac8', '#ffd23f', '#8ad8ff', '#c8a8ff'][i]} /><ellipse cx={9} cy={0} rx={11 * f + 2} ry={13} fill={['#ff8ac8', '#ffd23f', '#8ad8ff', '#c8a8ff'][i]} /><rect x={-1.5} y={-9} width={3} height={18} fill="#2a1a3a" /></g>; })}
  {Array.from({ length: 14 }, (_, i) => { const u = (t * .12 + hash(i * 9)) % 1, x = hash(i) * 1080 + Math.sin(t + i) * 40, y = 300 + u * 1300; return <ellipse key={'lf' + i} cx={x} cy={y} rx={10} ry={5} fill={i % 3 ? '#9ae0a8' : '#ffc8e0'} opacity={.8} transform={`rotate(${t * 160 + i * 40} ${x} ${y})`} />; })}
  <Motes n={34} t={t} c="#e8fff4" seed={71} area={[0, 300, 1080, 1400]} vy={-25} size={9} />
  {/* трава на переднем плане */}
  {Array.from({ length: 24 }, (_, i) => { const x = i * 47 + hash(i) * 20, h = 80 + hash(i * 4) * 90; return <path key={'g' + i} d={`M${x - 8},1920 Q${x + Math.sin(t * 2 + i) * 10},${1920 - h} ${x + 4 + Math.sin(t * 2 + i) * 16},${1920 - h * 1.5} Q${x + 6},${1920 - h * .6} ${x + 10},1920 Z`} fill={i % 2 ? '#2a6a42' : '#357a4c'} />; })}
  {dim > 0 && <rect width={1080} height={1920} fill="#10142a" opacity={dim} />}
</g>);

// костёр-факел на шесте
const Torch: React.FC<{ x: number; y: number; s?: number; t: number; i: number }> = ({ x, y, s = 1, t, i }) => (<g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-8} y={-260} width={16} height={260} fill="#3a2418" /><path d="M-30,-270 L30,-270 L18,-250 L-18,-250 Z" fill="#5a3a24" />
  <Glow x={0} y={-310} r={220} c="#ff8a2a" o={.55 + .2 * Math.sin(t * 11 + i)} id={`tch${i}`} />
  {[-1, 0, 1].map(k => <path key={k} d={`M${k * 14 - 18},-268 Q${k * 12 + noise('tc' + i + k, t, 4) * 14},${-340 - Math.abs(Math.sin(t * 9 + k + i)) * 40} ${k * 14 + 18},-268 Z`} fill={k ? '#ff7a1a' : '#ffd04a'} />)}
</g>);

// ───── Лагерь бесов v3 (ночь): багровое небо, луна с кратерами, два слоя мёртвого леса в тумане, шатёр-череп, частокол с черепами, факелы, дым ─────
export const ImpCamp: React.FC<{ t: number; dark?: number }> = ({ t, dark = 0 }) => (<g>
  <defs><linearGradient id="ic3S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c0620" /><stop offset=".45" stopColor="#2a1240" /><stop offset=".72" stopColor="#5a1a34" /><stop offset="1" stopColor="#8a2a2a" /></linearGradient>
    <linearGradient id="ic3G" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a2a2a" /><stop offset=".25" stopColor="#3a1e22" /><stop offset="1" stopColor="#1a0c12" /></linearGradient>
    <linearGradient id="ic3Fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c86a8a" stopOpacity="0" /><stop offset=".6" stopColor="#c86a8a" stopOpacity=".35" /><stop offset="1" stopColor="#c86a8a" stopOpacity="0" /></linearGradient>
    <linearGradient id="ic3T" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3a0e16" /><stop offset=".5" stopColor="#7a2030" /><stop offset="1" stopColor="#3a0e16" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#ic3S)" />
  {Array.from({ length: 50 }, (_, i) => <circle key={i} cx={hash(i) * 1080} cy={hash(i * 3) * 760} r={1.2 + hash(i * 5) * 2.6} fill="#fff" opacity={.3 + .6 * Math.abs(Math.sin(t * 1.6 + i))} />)}
  <Glow x={810} y={300} r={330} c="#ffb0c8" o={.45} id="ic3m" /><circle cx={810} cy={300} r={96} fill="#ffe4ec" />
  {[[780, 280, 18], [840, 320, 12], [800, 340, 9], [834, 262, 7]].map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r} fill="#f0c8d4" />)}
  <circle cx={240} cy={420} r={40} fill="#c8e0ff" opacity={.85} />
  {/* летучие мыши через луну */}
  {[0, 1, 2].map(i => { const x = ((t * 70 + i * 260) % 1400) - 160, y = 360 + i * 60 + Math.sin(t * 4 + i) * 20, w = Math.sin(t * 18 + i) * 14;
    return <path key={'bt' + i} d={`M${x - 26},${y + w} Q${x - 12},${y - 10} ${x},${y} Q${x + 12},${y - 10} ${x + 26},${y + w} Q${x + 10},${y + 4} ${x},${y + 8} Q${x - 10},${y + 4} ${x - 26},${y + w} Z`} fill="#140818" />; })}
  {/* дальний мёртвый лес */}
  {Array.from({ length: 10 }, (_, i) => { const x = i * 120 - 20, h = 360 + hash(i + 3) * 260; return <g key={'df' + i} opacity={.6}>
    <path d={`M${x - 10},1230 L${x - 4},${1230 - h} L${x + 4},${1230 - h} L${x + 10},1230 Z`} fill="#2a1430" />
    <path d={`M${x},${1230 - h * .7} l-50,-60 M${x},${1230 - h * .5} l46,-70 M${x - 30},${1230 - h * .8} l-20,-40`} stroke="#2a1430" strokeWidth={8} strokeLinecap="round" /></g>; })}
  <rect x={0} y={1000} width={1080} height={300} fill="url(#ic3Fog)" />
  {/* ближний мёртвый лес — крупнее и темнее */}
  {[[60, 1.0], [1010, 1.1]].map(([x, s], i) => <g key={'nf' + i} transform={`translate(${x},1260) scale(${(i ? -1 : 1) * (s as number)},${s})`}>
    <path d="M-40,0 C-30,-300 -50,-600 -10,-900 L14,-900 C40,-600 30,-300 44,0 Z" fill="#160a18" />
    <path d="M0,-600 Q90,-700 150,-820 M0,-460 Q-90,-540 -170,-560 M10,-760 Q60,-840 40,-940" stroke="#160a18" strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d="M24,-890 C46,-600 36,-300 40,-10" stroke="#ff7a4a" strokeWidth={5} fill="none" opacity={.35} /></g>)}
  {/* дым от костра */}
  {[0, 1, 2, 3].map(i => { const q = (t * .15 + i / 4) % 1; return <circle key={'sm' + i} cx={540 + Math.sin(q * 5 + i) * 60} cy={1150 - q * 700} r={60 + q * 140} fill="#6a4a5a" opacity={.22 * (1 - q)} />; })}
  {/* шатёр главного беса: полосатый, с черепом быка и флагом */}
  <g transform="translate(540,1250)">
    <path d="M-300,0 L0,-460 L300,0 Z" fill="url(#ic3T)" />
    {[-1, 1].map(sd => <path key={sd} d={`M0,-460 L${sd * 150},0 L${sd * 200},0 Z`} fill="#2a0a10" opacity={.55} />)}
    <path d="M-70,0 L0,-310 L70,0 Z" fill="#120406" /><Glow x={0} y={-60} r={120} c="#ff6a1a" o={.5 + .15 * Math.sin(t * 7)} id="ic3tent" />
    <path d="M0,-460 L0,-570 L80,-540 L0,-510" fill="#e5383b" stroke="#3a1a1a" strokeWidth={4} transform={`skewY(${Math.sin(t * 3) * 4})`} />
    <g transform="translate(0,-350)"><path d="M-80,-20 Q-110,-70 -70,-90 Q-60,-50 -40,-30 Z M80,-20 Q110,-70 70,-90 Q60,-50 40,-30 Z" fill="#f2e6c8" />
      <ellipse cx={0} cy={0} rx={44} ry={50} fill="#f2e6c8" /><circle cx={-16} cy={-6} r={11} fill="#2a1414" /><circle cx={16} cy={-6} r={11} fill="#2a1414" />
      <circle cx={-16} cy={-6} r={4} fill="#ff3a1a" opacity={.7 + .3 * Math.sin(t * 5)} /><circle cx={16} cy={-6} r={4} fill="#ff3a1a" opacity={.7 + .3 * Math.sin(t * 5)} /><path d="M-14,30 L14,30" stroke="#2a1414" strokeWidth={5} /></g></g>
  {/* частокол с черепами */}
  {Array.from({ length: 12 }, (_, i) => { const x = i * 96 + 10; if (x > 200 && x < 880) return null; return <g key={'pk' + i}><path d={`M${x - 14},1290 L${x - 14},${1150 - (i % 3) * 20} L${x},${1120 - (i % 3) * 20} L${x + 14},${1150 - (i % 3) * 20} L${x + 14},1290 Z`} fill="#4a2e22" />
    {i % 2 === 0 && <g transform={`translate(${x},${1100 - (i % 3) * 20})`}><circle r={18} fill="#efe2c2" /><circle cx={-6} cy={-2} r={4.5} fill="#2a1414" /><circle cx={6} cy={-2} r={4.5} fill="#2a1414" /></g>}</g>; })}
  {/* земля */}
  <path d="M0,1230 Q540,1190 1080,1240 L1080,2700 L0,2700 Z" fill="url(#ic3G)" />
  <Glow x={540} y={1500} r={800} c="#ff6a1a" o={.42 + .08 * Math.sin(t * 9)} id="ic3Fire" />
  {Array.from({ length: 10 }, (_, i) => { const x = hash(i * 11) * 1080, y = 1300 + hash(i * 13) * 500; return <g key={'bn' + i} transform={`translate(${x},${y}) rotate(${hash(i) * 180})`} opacity={.8}><rect x={-26} y={-4} width={52} height={8} rx={4} fill="#d8c8a8" /><circle cx={-26} cy={-4} r={6} fill="#d8c8a8" /><circle cx={-26} cy={4} r={6} fill="#d8c8a8" /><circle cx={26} cy={-4} r={6} fill="#d8c8a8" /><circle cx={26} cy={4} r={6} fill="#d8c8a8" /></g>; })}
  <Torch x={60} y={1360} s={.9} t={t} i={0} /><Torch x={1020} y={1380} s={.95} t={t} i={1} />
  {/* тотемы-черепа быка */}
  {[230, 850].map((x, i) => <g key={'tt' + i} transform={`translate(${x},1290)`}><rect x={-12} y={-230} width={24} height={230} fill="#3a2418" />
    <g transform="translate(0,-250)"><path d="M-46,-6 Q-70,-44 -40,-58 Q-36,-28 -22,-16 Z M46,-6 Q70,-44 40,-58 Q36,-28 22,-16 Z" fill="#efe2c2" /><ellipse rx={30} ry={34} fill="#efe2c2" />
      <circle cx={-11} cy={-4} r={7} fill="#ff3a1a" opacity={.6 + .4 * Math.sin(t * 6 + i)} /><circle cx={11} cy={-4} r={7} fill="#ff3a1a" opacity={.6 + .4 * Math.sin(t * 6 + i)} /></g></g>)}
  <Motes n={26} t={t} c="#ffb04a" seed={81} area={[0, 900, 1080, 900]} vy={-80} size={6} />
  {dark > 0 && <rect width={1080} height={1920} fill="#05030a" opacity={dark} />}
</g>);

// ───── Деревня эльфиек ночью v3: северное сияние, две луны, домики в кронах с тёплыми окнами, мостик, гирлянды, светлячки ─────
export const ElfNight: React.FC<{ t: number; pink?: number }> = ({ t, pink = 0 }) => (<g>
  <defs><linearGradient id="en3S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1030" /><stop offset=".55" stopColor="#1e2c5a" /><stop offset="1" stopColor="#3a3a6a" /></linearGradient>
    <linearGradient id="en3A" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5affc0" stopOpacity="0" /><stop offset=".5" stopColor="#5affc0" stopOpacity=".45" /><stop offset="1" stopColor="#b08aff" stopOpacity="0" /></linearGradient>
    <linearGradient id="en3G" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a4a4a" /><stop offset="1" stopColor="#14202a" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#en3S)" />
  {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={hash(i + 9) * 1080} cy={hash(i * 3 + 9) * 820} r={1.2 + hash(i * 5) * 2.6} fill="#fff" opacity={.35 + .55 * Math.abs(Math.sin(t * 1.6 + i))} />)}
  {[0, 1].map(k => <path key={'au' + k} d={`M-100,${260 + k * 120} Q270,${140 + Math.sin(t * .6 + k) * 60 + k * 100} 540,${280 + k * 80} T1180,${200 + k * 110}`} stroke="url(#en3A)" strokeWidth={90 - k * 30} fill="none" opacity={.7} />)}
  <Glow x={260} y={330} r={320} c="#d8e8ff" o={.4} id="en3m" /><circle cx={260} cy={330} r={90} fill="#fff6ee" /><circle cx={240} cy={312} r={16} fill="#e8e0f0" opacity={.6} /><circle cx={830} cy={250} r={40} fill="#d9f2ff" />
  {/* дальние кроны */}
  {Array.from({ length: 8 }, (_, i) => <g key={'fc' + i} opacity={.55}><rect x={i * 150 - 12} y={900} width={24} height={360} fill="#1a2a40" /><circle cx={i * 150} cy={880 + (i % 2) * 40} r={130} fill="#1e3448" /></g>)}
  {/* деревья с домиками и мостик между ними */}
  <Tree x={120} y={1300} s={1.0} t={t} i={21} pal={['#3a2e3a', '#221822', '#1a3a3a', '#24484a', '#3a6a6a']} rim="#a8d8ff" />
  <Tree x={960} y={1320} s={1.1} t={t} i={22} pal={['#3a2e3a', '#221822', '#1a3a3a', '#24484a', '#3a6a6a']} rim="#a8d8ff" flip />
  <path d={`M200,780 Q540,${880 + Math.sin(t) * 6} 880,720`} stroke="#5a3a2a" strokeWidth={8} fill="none" /><path d={`M200,800 Q540,${900 + Math.sin(t) * 6} 880,740`} stroke="#6a4a30" strokeWidth={14} fill="none" strokeDasharray="10 8" />
  {Array.from({ length: 9 }, (_, i) => { const q = (i + 1) / 10, x = 200 + 680 * q, y = 780 + (1 - (2 * q - 1) ** 2) * 100 - q * 60 + 30; return <g key={'gl' + i}><Glow x={x} y={y} r={40} c={['#ffd27a', '#ff9ad8', '#9affd8'][i % 3]} o={.6 + .3 * Math.sin(t * 3 + i)} id={`en3g${i}`} /><circle cx={x} cy={y} r={8} fill="#fff2c0" /></g>; })}
  {[[120, 820], [960, 760]].map(([x, y], i) => <g key={'hs' + i} transform={`translate(${x},${y})`}><path d="M-110,0 L110,0 L90,-150 L-90,-150 Z" fill="#5a3a2a" /><path d="M-130,-150 L0,-270 L130,-150 Z" fill="#7a3a5a" />
    <rect x={-34} y={-116} width={68} height={76} rx={34} fill="#ffcf6a" opacity={.85 + .15 * Math.sin(t * 4 + i)} /><path d="M0,-116 L0,-40 M-34,-78 L34,-78" stroke="#5a3a2a" strokeWidth={5} /><Glow x={0} y={-80} r={180} c="#ffb04a" o={.55} id={`en3w${i}`} /></g>)}
  <path d="M0,1250 Q540,1200 1080,1260 L1080,2700 L0,2700 Z" fill="url(#en3G)" />
  {Array.from({ length: 22 }, (_, i) => <path key={'gr' + i} d={`M${i * 52},1920 Q${i * 52 + Math.sin(t * 2 + i) * 8},${1840 - hash(i) * 60} ${i * 52 + 10},${1800 - hash(i) * 80}`} stroke="#1a3030" strokeWidth={14} fill="none" strokeLinecap="round" />)}
  {Array.from({ length: 16 }, (_, i) => { const x = hash(i * 7) * 1080 + Math.sin(t * .8 + i) * 50, y = 900 + hash(i * 3) * 800 + Math.cos(t * .9 + i) * 40, o = .5 + .5 * Math.sin(t * 3 + i * 2);
    return <g key={'ff' + i}><Glow x={x} y={y} r={28} c="#d8ff8a" o={o * .6} id={`en3f${i}`} /><circle cx={x} cy={y} r={4} fill="#f4ffc8" opacity={o} /></g>; })}
  {pink > 0 && <><rect width={1080} height={1920} fill="#ff4ab0" opacity={pink * .18} /><Glow x={760} y={1100} r={700} c="#ff6ad0" o={pink * .6} id="en3Pink" /></>}
</g>);
