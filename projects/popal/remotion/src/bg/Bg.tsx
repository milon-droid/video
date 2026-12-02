// Фоны «ПОПАЛ»: все в координатах 1080×1920, градиенты + мягкий свет (без плоских кружков).
import React from 'react';
import { noise } from '../anim';

export const Glow: React.FC<{ x: number; y: number; r: number; c: string; o?: number; id: string }> = ({ x, y, r, c, o = 1, id }) => (<g opacity={o}>
  <defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity=".85" /><stop offset=".4" stopColor={c} stopOpacity=".35" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs>
  <circle cx={x} cy={y} r={r} fill={`url(#${id})`} /></g>);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// мягкие частицы: разного размера и яркости, радиальный градиент (не плоские кружки)
export const Motes: React.FC<{ n: number; t: number; c: string; seed: number; area?: [number, number, number, number]; vy?: number; size?: number }> = ({ n, t, c, seed, area = [0, 0, 1080, 1920], vy = -20, size = 10 }) => (<g>
  <defs><radialGradient id={`mote${seed}`}><stop offset="0" stopColor={c} stopOpacity=".9" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs>
  {Array.from({ length: n }, (_, i) => { const h = hash(i + seed * 13), h2 = hash(i * 7 + seed), r = size * (.5 + h2 * 1.6);
    const x = area[0] + h * area[2] + noise('m' + seed + i, t, .3) * 30, y = area[1] + ((hash(i * 3 + seed) * area[3] + vy * t * (.5 + h2)) % area[3] + area[3]) % area[3];
    return <circle key={i} cx={x} cy={y} r={r * 2} fill={`url(#mote${seed})`} opacity={.3 + .7 * hash(i * 11 + seed)} />; })}</g>);

// ───── Ночная улица мегаполиса ─────
export const Street: React.FC<{ t: number }> = ({ t }) => (<g>{/* v2 (2026-12-01): ночной мегаполис после дождя — дома с деталями, неон, туман, мокрый асфальт с отражениями */}
  <defs><linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070c24" /><stop offset=".55" stopColor="#24245a" /><stop offset="1" stopColor="#5a3a6a" /></linearGradient>
    <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#262a40" /><stop offset="1" stopColor="#0e1018" /></linearGradient>
    <linearGradient id="stFog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a6aa8" stopOpacity="0" /><stop offset="1" stopColor="#8a6aa8" stopOpacity=".45" /></linearGradient>
    <linearGradient id="stRefP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff5ad9" stopOpacity=".55" /><stop offset="1" stopColor="#ff5ad9" stopOpacity="0" /></linearGradient>
    <linearGradient id="stRefC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4ae0ff" stopOpacity=".5" /><stop offset="1" stopColor="#4ae0ff" stopOpacity="0" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#stSky)" />
  {/* дальний силуэт небоскрёбов в дымке */}
  {[[0, 300, 140], [130, 180, 120], [260, 340, 100], [520, 140, 150], [700, 260, 120], [860, 200, 160], [1000, 320, 100]].map(([x, y, w], i) => <rect key={'f' + i} x={x} y={y} width={w} height={1200} fill="#2a2a5a" opacity={.7} />)}
  {[[575, 140], [930, 200]].map(([x, y], i) => <circle key={i} cx={x} cy={y - 10} r={6} fill="#ff3a3a" opacity={Math.sin(t * 3 + i) > 0 ? 1 : .2} />)}
  {/* ближние дома с балконами, кондиционерами */}
  {[[-40, 520, 260, '#1a2044'], [200, 380, 220, '#1e254c'], [400, 600, 200, '#181e40'], [580, 300, 260, '#20284e'], [820, 480, 300, '#1a2044']].map(([x, y, w, c], i) => <g key={i}>
    <rect x={x as number} y={y as number} width={w as number} height={1400} fill={c as string} /><rect x={(x as number) + (w as number) - 18} y={y as number} width={18} height={1400} fill="#000" opacity={.25} />
    {Array.from({ length: 40 }, (_, j) => { const cx = (x as number) + 22 + (j % 5) * ((w as number) - 40) / 5, cy = (y as number) + 40 + Math.floor(j / 5) * 80; const on = hash(j + i * 50) > .45;
      return on ? <rect key={j} x={cx} y={cy} width={22} height={34} fill={hash(j * 3 + i) > .5 ? '#ffd27a' : '#8fd0ff'} opacity={.55 + .3 * hash(j)} /> : null; })}
    {[0, 1, 2].map(k => <g key={'ac' + k}><rect x={(x as number) + 20 + k * 60} y={(y as number) + 200 + k * 160} width={40} height={30} fill="#3a4060" /><rect x={(x as number) + 14 + k * 60} y={(y as number) + 236 + k * 160} width={70} height={8} fill="#2a2e48" /></g>)}</g>)}
  <rect x={0} y={500} width={1080} height={700} fill="url(#stFog)" />
  {/* неон */}
  <g transform="translate(110,860)"><rect x={-10} y={-10} width={300} height={110} rx={18} fill="#2a0f2a" stroke="#ff5ad9" strokeWidth={4} /><text x={140} y={70} fontSize={72} fontWeight={900} textAnchor="middle" fill="#ff5ad9" fontFamily="Mont" opacity={Math.sin(t * 17) > -.9 ? 1 : .3}>24/7</text></g>
  <g transform="translate(700,760)"><rect x={-10} y={-10} width={330} height={100} rx={18} fill="#0f1f2a" stroke="#4ae0ff" strokeWidth={4} /><text x={155} y={64} fontSize={62} fontWeight={900} textAnchor="middle" fill="#4ae0ff" fontFamily="Mont">NOODLES</text></g>
  <Glow x={260} y={900} r={340} c="#ff5ad9" o={.4} id="g1" /><Glow x={860} y={800} r={340} c="#4ae0ff" o={.35} id="g2" />
  {/* светофор */}
  <g transform="translate(70,1180)"><rect x={-8} y={-520} width={16} height={520} fill="#14151f" /><rect x={-30} y={-640} width={60} height={150} rx={12} fill="#14151f" />
    {[0, 1, 2].map(k => <circle key={k} cx={0} cy={-610 + k * 46} r={16} fill={k === 0 ? '#ff3a3a' : '#3a2a2a'} />)}<Glow x={0} y={-610} r={90} c="#ff3a3a" o={.5} id="stTL" /></g>
  {/* мокрая дорога: зебра, отражения неона и фонаря, лужи */}
  <rect x={0} y={1180} width={1080} height={740} fill="url(#road)" />
  <rect x={0} y={1160} width={1080} height={30} fill="#3a3c52" />
  <rect x={110} y={1190} width={300} height={500} fill="url(#stRefP)" /><rect x={690} y={1190} width={330} height={460} fill="url(#stRefC)" /><rect x={840} y={1190} width={60} height={600} fill="#ffd27a" opacity={.18} />
  {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${60 + i * 150},1260 L${150 + i * 150},1260 L${170 + i * 165},1900 L${40 + i * 165},1900 Z`} fill="#e8e8f0" opacity={.7} />)}
  {[[240, 1500, 160], [760, 1720, 200]].map(([x, y, w], i) => <g key={'pd' + i}><ellipse cx={x} cy={y} rx={w} ry={w * .18} fill="#1a1c34" opacity={.85} /><ellipse cx={x - w * .2} cy={y - 4} rx={w * .4} ry={w * .05} fill={i ? '#4ae0ff' : '#ff5ad9'} opacity={.5} />
    <ellipse cx={x} cy={y} rx={(t * 60 + i * 30) % w} ry={((t * 60 + i * 30) % w) * .18} fill="none" stroke="#cfd8ff" strokeWidth={2} opacity={.4 * (1 - ((t * 60 + i * 30) % w) / w)} /></g>)}
  {/* фонарь */}
  <rect x={948} y={600} width={14} height={580} fill="#14151f" /><path d="M955,600 Q955,560 900,560 L870,560" stroke="#14151f" strokeWidth={12} fill="none" /><rect x={840} y={556} width={60} height={22} rx={8} fill="#ffe8a8" />
  <Glow x={870} y={580} r={280} c="#ffd27a" o={.55} id="g3" />
  <path d="M870,578 L700,1180 L1040,1180 Z" fill="#ffd27a" opacity={.08} />
  <Motes n={24} t={t} c="#cfd8ff" seed={17} area={[0, 300, 1080, 1300]} vy={-10} size={5} />
</g>);

// ───── Вид снизу на курьера (v2, 2026-12-01): дома сходятся к небу, неон, фонарь, дождь ─────
export const StreetLow: React.FC<{ t: number }> = ({ t }) => (<g>
  <defs><linearGradient id="slSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2a6a" /><stop offset=".5" stopColor="#141a40" /><stop offset="1" stopColor="#070a1c" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#slSky)" />
  <Glow x={540} y={300} r={500} c="#8a6aff" o={.35} id="slG" />
  {[[-200, 260, 0], [880, 1300, 1], [120, 380, 2], [700, 960, 3]].map(([x0, x1, i]) => { const L = i % 2 === 0; const base = L ? x0 : x1, top = L ? x1 : x0;
    return <g key={i}><path d={L ? `M${x0},1920 L${x1},1920 L${x1 - 60 + i * 40},${200 + i * 60} L${x0 + 180 + i * 30},${160 + i * 40} Z` : `M${x0},1920 L${x1},1920 L${x1 - 300 - i * 20},${170 + i * 30} L${x0 - 120 + i * 10},${220 + i * 50} Z`} fill={i < 2 ? '#141a3a' : '#1c2450'} />
      {Array.from({ length: 30 }, (_, j) => { const u = (j % 6) / 6, v = Math.floor(j / 6) / 5; const yy = 1800 - v * 1400, k = 1 - v * .6;
        const xx = L ? (x0 + (x1 - x0) * u * k + (1 - k) * 200) : (x0 + (x1 - x0) * u * k - (1 - k) * 200); return hash(j + i * 31) > .45 ? <rect key={j} x={xx} y={yy} width={30 * k} height={50 * k} fill={hash(j * 7 + i) > .5 ? '#ffd27a' : '#8fd0ff'} opacity={.6} /> : null; })}</g>; })}
  <g transform="translate(150,980) rotate(14)"><rect x={-10} y={-10} width={240} height={90} rx={16} fill="#2a0f2a" stroke="#ff5ad9" strokeWidth={4} /><text x={110} y={58} fontSize={56} fontWeight={900} textAnchor="middle" fill="#ff5ad9" fontFamily="Mont">24/7</text></g>
  <Glow x={260} y={1020} r={300} c="#ff5ad9" o={.45} id="slN1" />
  <g transform="translate(860,700) rotate(-16)"><rect x={-10} y={-10} width={260} height={80} rx={16} fill="#0f1f2a" stroke="#4ae0ff" strokeWidth={4} /><text x={120} y={50} fontSize={44} fontWeight={900} textAnchor="middle" fill="#4ae0ff" fontFamily="Mont">NOODLES</text></g>
  <Glow x={960} y={720} r={260} c="#4ae0ff" o={.4} id="slN2" />
  <path d="M760,1920 L820,300" stroke="#0a0c18" strokeWidth={22} /><path d="M820,300 Q830,240 900,240" stroke="#0a0c18" strokeWidth={16} fill="none" /><rect x={880} y={232} width={70} height={26} rx={8} fill="#ffe8a8" />
  <Glow x={915} y={250} r={280} c="#ffd27a" o={.6} id="slL" />
  {Array.from({ length: 40 }, (_, i) => { const x = hash(i * 3) * 1080, y = ((hash(i * 5) * 1920 + t * 1400) % 1920); return <path key={i} d={`M${x},${y} l-6,40`} stroke="#cfd8ff" strokeWidth={2} opacity={.35} />; })}
</g>);

// ───── Белая пустота ─────
export const Void: React.FC<{ t: number }> = ({ t }) => (<g>
  <defs><radialGradient id="voidG" cx=".5" cy=".42"><stop offset="0" stopColor="#ffffff" /><stop offset=".6" stopColor="#eef0fa" /><stop offset="1" stopColor="#c9cce6" /></radialGradient></defs>
  <rect width={1080} height={1920} fill="url(#voidG)" />
  {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M540,820 L${540 + Math.cos(i / 14 * 6.283 + t * .05) * 1600},${820 + Math.sin(i / 14 * 6.283 + t * .05) * 1600}`} stroke="#ffffff" strokeWidth={60} opacity={.35} />)}
  <Motes n={26} t={t} c="#c8d4ff" seed={2} vy={-30} size={12} />
</g>);

// ───── Отдел перерождения v2 (2026-12-01): небесная канцелярия на закате над морем облаков ─────
const Cloud: React.FC<{ x: number; y: number; w: number; t: number; i: number; top?: string; mid?: string; bot?: string }> = ({ x, y, w, t, i, top = '#fff6e8', mid = '#f4d8e8', bot = '#b8a8d8' }) => { const dx = Math.sin(t * .2 + i) * 14;
  return (<g transform={`translate(${x + dx},${y})`}><ellipse cx={0} cy={w * .08} rx={w * .55} ry={w * .14} fill={bot} />
    {[[-.28, -.04, .26], [.05, -.12, .3], [.32, -.02, .24], [-.05, .02, .34]].map(([cx, cy, r], k) => <g key={k}><circle cx={cx * w} cy={cy * w} r={r * w} fill={mid} /><circle cx={cx * w - r * w * .15} cy={cy * w - r * w * .2} r={r * w * .8} fill={top} /></g>)}
    <ellipse cx={0} cy={w * .1} rx={w * .5} ry={w * .06} fill={bot} opacity={.6} /></g>); };
export const Hall: React.FC<{ t: number }> = ({ t }) => (<g>
  <defs><linearGradient id="hallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a5ab8" /><stop offset=".35" stopColor="#8ab0e8" /><stop offset=".6" stopColor="#ffd8b0" /><stop offset="1" stopColor="#ffe8c8" /></linearGradient>
    <linearGradient id="hallCol" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c8c0d8" /><stop offset=".35" stopColor="#fffaf2" /><stop offset=".7" stopColor="#e8dcd0" /><stop offset="1" stopColor="#a898b8" /></linearGradient>
    <linearGradient id="hallRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff4d0" stopOpacity=".55" /><stop offset="1" stopColor="#fff4d0" stopOpacity="0" /></linearGradient>
    <linearGradient id="hallFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6eee8" /><stop offset="1" stopColor="#d8c8d8" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#hallG)" />
  <Glow x={540} y={1050} r={700} c="#fff0c0" o={.55} id="hallSun" />
  {/* море облаков вдали */}
  {[[100, 1080, 380, 0], [480, 1050, 460, 1], [880, 1090, 400, 2], [300, 1140, 340, 3], [760, 1150, 360, 4]].map(([x, y, w, i]) => <Cloud key={i} x={x} y={y} w={w} t={t} i={i} />)}
  {/* жемчужные врата и очередь душ вдали */}
  <g transform="translate(540,1010)" opacity={.85}><path d="M-120,0 L-120,-200 Q0,-300 120,-200 L120,0" stroke="#fff6e0" strokeWidth={16} fill="none" /><path d="M-90,0 L-90,-180 M-50,0 L-50,-220 M-10,0 L-10,-232 M30,0 L30,-226 M70,0 L70,-200" stroke="#f0e0c0" strokeWidth={6} />
    <Glow x={0} y={-150} r={180} c="#fff6d0" o={.7} id="hallGate" /></g>
  {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`translate(${300 + i * 40 + Math.sin(t + i) * 3},${1060 + Math.sin(t * 2 + i) * 4}) scale(${.4 + i * .03})`} opacity={.7}><path d="M-20,0 Q-22,-50 0,-56 Q22,-50 20,0 L12,-8 L4,0 L-4,-8 L-12,0 Z" fill="#ffffff" /><ellipse cx={0} cy={-66} rx={12} ry={4} fill="none" stroke="#ffd86a" strokeWidth={3} /></g>)}
  {/* лучи */}
  {[0, 1, 2, 3].map(i => <path key={i} d={`M${380 + i * 110},0 L${150 + i * 260 + Math.sin(t * .3 + i) * 30},1500 L${240 + i * 260 + Math.sin(t * .3 + i) * 30},1500 L${430 + i * 110},0 Z`} fill="url(#hallRay)" opacity={.5 + .15 * Math.sin(t * .5 + i)} />)}
  {/* колоннада в перспективе: ближние большие, золотые капители */}
  {[[-40, 150, 200, 1500], [1120, 150, 200, 1500], [190, 90, 330, 1260], [890, 90, 330, 1260], [320, 54, 420, 1140], [760, 54, 420, 1140]].map(([x, w, top, bot], i) => <g key={i}>
    <rect x={x - w / 2} y={top} width={w} height={bot - top} fill="url(#hallCol)" />
    {[.2, .45, .7].map(k => <rect key={k} x={x - w / 2 + w * k} y={top} width={w * .05} height={bot - top} fill="#b8a8c8" opacity={.35} />)}
    <path d={`M${x - w * .75},${top} L${x + w * .75},${top} L${x + w * .55},${top + w * .3} L${x - w * .55},${top + w * .3} Z`} fill="#e8c060" stroke="#a87a20" strokeWidth={3} />
    <path d={`M${x - w * .7},${top + w * .1} Q${x},${top - w * .1} ${x + w * .7},${top + w * .1}`} stroke="#fff4c0" strokeWidth={Math.max(2, w * .04)} fill="none" />
    <rect x={x - w * .65} y={bot - w * .2} width={w * 1.3} height={w * .25} fill="#e8dcd0" stroke="#a898b8" strokeWidth={2} /></g>)}
  {/* золочёная табличка */}
  <g transform="translate(540,435)"><rect x={-370} y={-85} width={740} height={160} rx={24} fill="#1d2a5a" stroke="#e8c060" strokeWidth={8} /><rect x={-356} y={-71} width={712} height={132} rx={18} fill="none" stroke="#fff4c0" strokeWidth={2} opacity={.6} />
    <text x={0} y={-8} fontSize={52} fontWeight={900} textAnchor="middle" fill="#ffe8a0" fontFamily="Mont">ОТДЕЛ ПЕРЕРОЖДЕНИЯ</text>
    <text x={0} y={46} fontSize={34} fontWeight={700} textAnchor="middle" fill="#9fe3ff" fontFamily="Mont">ОЧЕРЕДЬ · ОКНА 1–999</text>
    <Glow x={0} y={0} r={420} c="#ffd86a" o={.25} id="hallPl" /></g>
  {/* облачный пол с отражением */}
  <rect x={0} y={1400} width={1080} height={520} fill="url(#hallFloor)" />
  {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${540 + (i - 2.5) * 60},1400 L${540 + (i - 2.5) * 420},1920`} stroke="#c8b8d0" strokeWidth={3} opacity={.5} />)}
  {Array.from({ length: 9 }, (_, i) => <Cloud key={'f' + i} x={i * 140 - 40} y={1440 + (i % 2) * 50} w={300} t={t} i={i + 7} top="#ffffff" mid="#f6eef4" bot="#d8c8e0" />)}
  <Motes n={30} t={t} c="#fff2c0" seed={2} area={[0, 200, 1080, 1300]} vy={-20} size={8} />
</g>);

// ───── Окно 3 v2: мраморная стойка, золотая рама, стекло, вид на облака в арке ─────
export const Counter: React.FC<{ t: number; flicker?: boolean }> = ({ t }) => (<g>
  <defs><linearGradient id="ctrW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8dcf0" /><stop offset="1" stopColor="#fff4ec" /></linearGradient>
    <linearGradient id="ctrSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a8ad8" /><stop offset=".6" stopColor="#ffc8a8" /><stop offset="1" stopColor="#ffe8c8" /></linearGradient>
    <linearGradient id="ctrGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity=".0" /><stop offset=".45" stopColor="#ffffff" stopOpacity=".0" /><stop offset=".5" stopColor="#ffffff" stopOpacity=".35" /><stop offset=".6" stopColor="#ffffff" stopOpacity=".0" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#ctrW)" />
  {/* мраморная стена с прожилками */}
  {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${-50 + i * 180},${200 + (i % 3) * 300} q120,80 60,240 t90,260`} stroke="#d0c0d8" strokeWidth={3} fill="none" opacity={.6} />)}
  {/* арка-окно с облаками за стойкой */}
  <path d="M90,1330 L90,560 Q540,180 990,560 L990,1330 Z" fill="url(#ctrSky)" />
  <Glow x={540} y={1000} r={480} c="#fff0c0" o={.6} id="ctrSun" />
  {[[200, 1080, 360, 0], [640, 1040, 420, 1], [900, 1120, 300, 2], [420, 1160, 320, 3]].map(([x, y, w, i]) => <Cloud key={i} x={x} y={y} w={w} t={t} i={i} />)}
  <rect x={90} y={560} width={900} height={770} fill="url(#ctrGlass)" />
  <path d="M90,1330 L90,560 Q540,180 990,560 L990,1330" stroke="#e8c060" strokeWidth={22} fill="none" /><path d="M110,1330 L110,566 Q540,206 970,566 L970,1330" stroke="#fff4c0" strokeWidth={4} fill="none" opacity={.8} />
  <path d="M540,330 L540,1330" stroke="#e8c060" strokeWidth={8} opacity={.6} />
  {/* табло номера */}
  <g transform="translate(540,410)"><rect x={-190} y={-52} width={380} height={104} rx={18} fill="#1d2a5a" stroke="#e8c060" strokeWidth={6} /><text x={0} y={22} fontSize={60} fontWeight={900} textAnchor="middle" fill="#ffd23f" fontFamily="Mont">ОКНО 3</text>
    <Glow x={0} y={0} r={260} c="#ffd23f" o={.3 * (.8 + .2 * Math.sin(t * 3))} id="ctrNum" /></g>
  {/* график на стене */}
  <g transform="translate(225,640) rotate(-3)"><rect x={-85} y={-50} width={170} height={220} rx={8} fill="#fffaf2" stroke="#c8b8a8" strokeWidth={4} /><circle cx={0} cy={-40} r={8} fill="#e5383b" />
    <text x={0} y={-2} fontSize={22} fontWeight={800} textAnchor="middle" fill="#3a4a6a" fontFamily="Mont">ГРАФИК</text>
    <text x={0} y={38} fontSize={19} fontWeight={600} textAnchor="middle" fill="#5a6a8a" fontFamily="Mont">ПН–ВС</text><text x={0} y={68} fontSize={19} fontWeight={600} textAnchor="middle" fill="#5a6a8a" fontFamily="Mont">ВЕЧНОСТЬ</text>
    <text x={0} y={108} fontSize={19} fontWeight={600} textAnchor="middle" fill="#e5383b" fontFamily="Mont">ОБЕД 13–14</text></g>
  <Motes n={20} t={t} c="#fff2c0" seed={4} area={[90, 500, 900, 800]} vy={-14} size={7} />
</g>);
export const Desk: React.FC = () => (<g>
  <defs><linearGradient id="deskTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffaf2" /><stop offset="1" stopColor="#e0d0d8" /></linearGradient>
    <linearGradient id="deskFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8dcd8" /><stop offset="1" stopColor="#b8a0b8" /></linearGradient></defs>
  <rect x={0} y={1240} width={1080} height={680} fill="url(#deskFront)" />
  {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${i * 260 - 60},1300 q120,140 40,320 t80,300`} stroke="#c8b0c8" strokeWidth={3} fill="none" opacity={.6} />)}
  <rect x={0} y={1222} width={1080} height={46} fill="url(#deskTop)" /><rect x={0} y={1266} width={1080} height={10} fill="#e8c060" /><rect x={0} y={1276} width={1080} height={6} fill="#a87a20" />
  {/* кружка v3 (2026-12-01, «чашка плоская»): цилиндр с тенью и бликом, кофе с пенкой, ручка с объёмом, пар; без надписей («best goddess убирай») */}
  <g transform="translate(820,1222)">
    <defs><linearGradient id="mugB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c8b8d8" /><stop offset=".25" stopColor="#ffffff" /><stop offset=".55" stopColor="#f0e8f4" /><stop offset="1" stopColor="#a898b8" /></linearGradient>
      <radialGradient id="mugC" cx=".4" cy=".4"><stop offset="0" stopColor="#c89a6a" /><stop offset=".6" stopColor="#7a4a2a" /><stop offset="1" stopColor="#4a2a14" /></radialGradient></defs>
    <ellipse cx={4} cy={2} rx={58} ry={12} fill="#6a4a7a" opacity={.3} />
    <path d="M40,-74 C84,-78 88,-20 44,-22" stroke="#a898b8" strokeWidth={16} fill="none" strokeLinecap="round" /><path d="M40,-74 C78,-76 80,-24 44,-26" stroke="#ffffff" strokeWidth={6} fill="none" opacity={.8} strokeLinecap="round" />
    <path d="M-44,-96 L-44,-6 Q-44,8 0,8 Q44,8 44,-6 L44,-96 Z" fill="url(#mugB)" />
    <ellipse cx={0} cy={-96} rx={44} ry={11} fill="#e0d4ea" /><ellipse cx={0} cy={-94} rx={38} ry={8} fill="url(#mugC)" /><ellipse cx={-10} cy={-96} rx={12} ry={3} fill="#f4dcc0" opacity={.7} />
    <path d="M-28,-86 L-28,-14" stroke="#fff" strokeWidth={7} opacity={.6} strokeLinecap="round" />
    <path d="M-44,-40 Q0,-30 44,-40" stroke="#e9c66a" strokeWidth={5} fill="none" />
    {[-14, 10].map((x, i) => <path key={i} d={`M${x},-110 q10,-18 0,-36 q-10,-18 0,-36`} stroke="#ffffff" strokeWidth={6} fill="none" opacity={.5} strokeLinecap="round" />)}</g>
  <g transform="translate(940,1222)"><path d="M-34,0 Q-34,-40 0,-44 Q34,-40 34,0 Z" fill="#e8c060" stroke="#a87a20" strokeWidth={3} /><circle cx={0} cy={-50} r={8} fill="#e8c060" /><rect x={-40} y={-4} width={80} height={8} rx={4} fill="#a87a20" /></g>
  <g transform="translate(200,1225)"><rect x={-70} y={-20} width={140} height={22} fill="#ffffff" transform="rotate(-6)" /><rect x={-66} y={-36} width={140} height={22} fill="#fffaf2" transform="rotate(4)" /><path d="M-40,-30 L40,-28" stroke="#c8b8c8" strokeWidth={3} transform="rotate(4)" /></g></g>);

// ───── Небо падения ─────
export const SkyFall: React.FC<{ t: number; speed?: number }> = ({ t, speed = 900 }) => (<g>
  <defs><linearGradient id="skyF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b55c9" /><stop offset=".6" stopColor="#c58ad6" /><stop offset="1" stopColor="#ffc1b8" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#skyF)" />
  {Array.from({ length: 10 }, (_, i) => { const y = ((hash(i) * 2600 - t * speed * (.6 + hash(i * 3))) % 2600 + 2600) % 2600 - 340;
    return <g key={i} opacity={.85}><ellipse cx={hash(i * 5) * 1080} cy={y} rx={260 + hash(i * 7) * 160} ry={90} fill="#ffffff" /><ellipse cx={hash(i * 5) * 1080 + 120} cy={y - 40} rx={160} ry={80} fill="#ffffff" /></g>; })}
  {Array.from({ length: 22 }, (_, i) => { const x = hash(i * 9) * 1080, y = ((hash(i * 4) * 1920 - t * speed * 2.2) % 1920 + 1920) % 1920; return <rect key={'s' + i} x={x} y={y} width={4} height={160} fill="#fff" opacity={.35} />; })}
</g>);

// ───── Эльдория: высокая панорама 1080×3600 (смотреть через сдвиг по y) ─────
export const Eldoria: React.FC<{ t: number; lightning?: number }> = ({ t, lightning = 0 }) => (<g>
  <defs><linearGradient id="elSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b46b8" /><stop offset=".35" stopColor="#a77ad8" /><stop offset=".6" stopColor="#f6b2c9" /><stop offset="1" stopColor="#ffd9b0" /></linearGradient>
    <linearGradient id="isl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6fbf7a" /><stop offset=".25" stopColor="#3f8a5a" /><stop offset=".3" stopColor="#8a6a50" /><stop offset="1" stopColor="#4a3440" /></linearGradient></defs>
  <rect width={1080} height={3600} fill="url(#elSky)" />
  {/* две луны днём */}
  <Glow x={290} y={420} r={260} c="#ffffff" o={.5} id="mg1" /><circle cx={290} cy={420} r={120} fill="#fff6ee" /><circle cx={250} cy={390} r={22} fill="#efe0e8" /><circle cx={320} cy={460} r={14} fill="#efe0e8" />
  <Glow x={820} y={260} r={150} c="#bfe8ff" o={.6} id="mg2" /><circle cx={820} cy={260} r={62} fill="#d9f2ff" /><circle cx={806} cy={250} r={10} fill="#c0e0f2" />
  {/* летающие острова с башнями и водопадами */}
  {[[230, 900, 1], [800, 1250, .8], [380, 1700, .6], [900, 760, .5]].map(([x, y, s], i) => <g key={i} transform={`translate(${x},${(y as number) + Math.sin(t * .8 + i) * 12}) scale(${s})`}>
    {/* остров v2 (2026-12-01): каменные пласты с подсветкой, корни, травяная шапка с бликом, замок, водопад с брызгами */}
    <path d="M-230,0 Q-120,-30 0,-34 Q120,-30 230,0 L170,70 L120,150 L60,230 L10,340 L-30,250 L-90,180 L-160,90 Z" fill={i === 3 ? "#2a1218" : "#6a4a5a"} />
    <path d="M-230,0 L-160,90 L-90,180 L-30,250 L10,340 L-10,200 L-60,120 L-120,50 Z" fill={i === 3 ? "#160a0e" : "#4a3048"} />
    {[[-150, 50, 140], [-40, 120, 120], [60, 70, 150]].map(([x, y, w], k) => <path key={k} d={`M${x},${y} l${w},10`} stroke="#8a6a7a" strokeWidth={6} opacity={.8} />)}
    {[[-120, 80], [-40, 200], [90, 140]].map(([x, y], k) => <path key={'rt' + k} d={`M${x},${y} q${-10 + k * 6},60 ${4},${120 + k * 20}`} stroke="#3a2a30" strokeWidth={5} fill="none" />)}
    <path d="M-236,2 Q-120,-46 0,-50 Q120,-46 236,2 Q200,22 160,14 Q100,30 40,16 Q-20,32 -80,16 Q-140,30 -200,16 Z" fill={i === 3 ? "#3a0c10" : "#4fae6a"} />{i === 3 && <>{/* v19: «почву демоническим сделай сразу» — выжженная земля, трещины с лавой, угли */}<path d="M-180,4 L-120,-18 L-90,2 M-30,-30 L10,-8 L60,-26 L110,-4 M140,-14 L190,4" stroke="#ff5a1a" strokeWidth={6} fill="none" strokeLinecap="round" opacity={.75 + .25 * Math.sin(t * 3)} /><path d="M-150,60 L-120,110 M40,90 L60,150 M120,40 L140,80" stroke="#ff3a1a" strokeWidth={5} opacity={.6} />{[-160, -60, 30, 130].map((x, k) => <circle key={k} cx={x} cy={-20 + (k % 2) * 12} r={6} fill="#ffb03a" opacity={.5 + .5 * Math.sin(t * 4 + k)} />)}</>}
    <path d="M-200,-10 Q-100,-40 0,-42 Q80,-40 140,-28" stroke={i === 3 ? "#ff7a3a" : "#b8ffb8"} strokeWidth={6} fill="none" opacity={.6} strokeLinecap="round" />
    {i !== 3 && <>{/* v16: на верхнем острове вместо светлого замка — замок Короля демонов */}
    {/* замок на острове v2 (2026-12-01, «плоский замок… на небесах — глаз режет»): башни-цилиндры (градиент свет→тень), конусы с тенью, стена с зубцами, окна-огоньки, флажки */}
    <defs><linearGradient id={`isT${i}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c8b8f0" /><stop offset=".35" stopColor="#ffffff" /><stop offset=".7" stopColor="#d8ccf4" /><stop offset="1" stopColor="#8a7ac8" /></linearGradient>
      <linearGradient id={`isC${i}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a6ae0" /><stop offset=".45" stopColor="#6b4ac9" /><stop offset="1" stopColor="#3a1a8a" /></linearGradient></defs>
    <path d="M-110,-30 L-110,-120 L110,-120 L110,-30 Z" fill={`url(#isT${i})`} /><path d="M60,-120 L110,-120 L110,-30 L60,-30 Z" fill="#6a5aa8" opacity={.35} />
    {Array.from({ length: 9 }, (_, k) => <rect key={'bt' + k} x={-110 + k * 25} y={-136} width={14} height={18} fill={`url(#isT${i})`} />)}
    <path d="M-20,-30 L-20,-80 Q0,-100 20,-80 L20,-30 Z" fill="#4a3a7a" />
    {[[-90, -230, 34, .8], [0, -300, 48, 1.2], [90, -210, 30, .7]].map(([x, top, w, k], j) => <g key={'tw' + j}>
      <rect x={x - w / 2} y={top} width={w} height={-30 - top} fill={`url(#isT${i})`} />
      <ellipse cx={x} cy={top} rx={w / 2 + 6} ry={7} fill="#b8a8e8" />
      <path d={`M${x - w / 2 - 10},${top} L${x},${top - 110 * k} L${x + w / 2 + 10},${top} Q${x},${top + 10} ${x - w / 2 - 10},${top} Z`} fill={`url(#isC${i})`} />
      <path d={`M${x},${top - 110 * k} L${x - w / 4},${top}`} stroke="#fff" strokeWidth={3} opacity={.35} />
      {[0, 1].map(r => <rect key={r} x={x - 5} y={top + 26 + r * 50} width={10} height={18} rx={5} fill="#ffd27a" opacity={.7 + .3 * Math.sin(t * 3 + j + r)} />)}
      <path d={`M${x},${top - 110 * k} L${x},${top - 140 * k} L${x + 22 + Math.sin(t * 5 + j) * 4},${top - 132 * k} L${x},${top - 124 * k}`} fill="#ff5a8a" stroke="#6b4ac9" strokeWidth={2} /></g>)}
    <Glow x={0} y={-170} r={110} c="#ffd27a" o={.45} id={`islW${i}`} /></>}
    <path d={`M150,10 L176,10 L${180 + Math.sin(t * 3) * 4},400 L146,400 Z`} fill="#bfefff" opacity={.7} /><rect x={156} y={10} width={8} height={390} fill="#ffffff" opacity={.85} />
    {[0, 1, 2].map(k => <circle key={'sp' + k} cx={163 + Math.sin(t * 5 + k * 2) * 18} cy={400 - ((t * 60 + k * 20) % 50)} r={8} fill="#ffffff" opacity={.5} />)}</g>)}
  {/* v15 (2026-12-01, «фон Эльдории плоский, особенно замок дьявола»): облака слоями, 3 плана гор с дымкой и снегом,
      замок с гранями (свет/тень), башни, зубцы, окна-огни, череп быка над воротами, лава у подножия, грозовая воронка */}
  {[[150, 1150, 1.2, .55], [760, 1520, 1.0, .5], [300, 1880, 1.5, .45]].map(([x, y, s, o], i) => <g key={'cl' + i} transform={`translate(${(x as number) + Math.sin(t * .3 + i) * 20},${y}) scale(${s})`} opacity={o as number}>
    {[[-120, 0, 110], [-20, -40, 130], [100, -10, 100], [190, 10, 70], [-210, 14, 70]].map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r} fill="#fff0f6" />)}<rect x={-280} y={0} width={540} height={60} fill="#fff0f6" /><path d="M-280,40 L260,40" stroke="#e0b8d8" strokeWidth={30} /></g>)}
  <path d="M0,2120 L120,1900 L230,2010 L360,1820 L520,2000 L640,1860 L760,1980 L900,1800 L1080,1960 L1080,2400 L0,2400 Z" fill="#b8a8e0" opacity={.7} />
  <path d="M360,1820 L330,1880 L360,1870 L390,1890 Z M900,1800 L870,1860 L905,1850 L930,1870 Z M120,1900 L100,1940 L130,1935 Z" fill="#fbf6ff" />
  <path d="M0,2200 L160,1990 L300,2120 L470,1930 L620,2110 L780,1960 L1080,2180 L1080,2400 L0,2400 Z" fill="#8c79c4" />
  <path d="M160,1990 L230,2080 L300,2120 Z M470,1930 L560,2040 L620,2110 Z M780,1960 L900,2060 L1080,2180 Z" fill="#6a5aa8" />
  <path d="M160,1990 L195,2040 L222,2016 M470,1930 L505,1990 L535,1960" stroke="#f6f0ff" strokeWidth={8} fill="none" strokeLinecap="round" />
  <rect x={0} y={2080} width={1080} height={220} fill="#e8d0f0" opacity={.25} />
  {/* замок Короля демонов — v16: «на самый верх летающих островов, далеко и мелко» — на верхнем острове, в дымке */}
  <g transform={`translate(900,${742 + Math.sin(t * .8 + 3) * 12}) scale(.26)`} opacity={.9}>
    <DemonCastle t={t} lightning={lightning} />
  </g>
  {/* холмы с переходом и дальний лес */}
  <path d="M0,2300 Q270,2200 540,2290 Q800,2370 1080,2260 L1080,2600 L0,2600 Z" fill="#6aa86e" />
  {Array.from({ length: 22 }, (_, i) => <path key={'ft' + i} d={`M${i * 52 - 20},${2300 + Math.sin(i) * 30} l26,-70 l26,70 Z`} fill="#4a8a5e" opacity={.8} />)}
  <path d="M0,2360 Q300,2300 540,2350 Q820,2400 1080,2330" stroke="#a8e0a0" strokeWidth={8} fill="none" opacity={.5} />
  {/* грибы-гиганты и лес */}
  {[[120, 2560, 1.2], [960, 2620, 1], [700, 2500, .6]].map(([x, y, s], i) => <g key={i} transform={`translate(${x},${y}) scale(${s})`}><rect x={-26} y={-260} width={52} height={260} fill="#f4e6d0" /><path d="M-150,-250 Q0,-420 150,-250 Q0,-210 -150,-250 Z" fill={i % 2 ? '#e5383b' : '#ff7ad9'} />
    {[-80, 0, 70].map(cx => <ellipse key={cx} cx={cx} cy={-300} rx={16} ry={10} fill="#fff" opacity={.9} />)}</g>)}
  <rect x={0} y={2560} width={1080} height={1040} fill="#4f9e64" />
  {Array.from({ length: 11 }, (_, i) => <PaintTree key={i} x={i * 104 - 10} y={2640 + (i % 3) * 30} h={300 + (i % 3) * 60} t={t} i={i} far={0} />)}
  {/* пруд внизу */}
  <ellipse cx={540} cy={3300} rx={460} ry={130} fill="#4fb3c9" /><ellipse cx={540} cy={3290} rx={380} ry={90} fill="#7fd6e6" opacity={.6} />
</g>);

// ───── Пруд в лесу Эльдории (средний план) ─────
// живописное дерево: ствол + 3 яруса кроны, контровой свет справа, качание (far 0 — близко, 1 — далеко в дымке)
export const PaintTree: React.FC<{ x: number; y: number; h: number; t: number; i: number; far?: number; hue?: 'green' | 'pink' }> = ({ x, y, h, t, i, far = 0, hue = 'green' }) => {
  const sw = Math.sin(t * 1.1 + i) * 6 * (1 - far), P = hue === 'pink' ? ['#b04a8a', '#d86aa8', '#ffc0e0'] : far > .5 ? ['#5a8a8a', '#7aaa9a', '#c8f0d8'] : ['#1f6a46', '#2f8a5a', '#9affc0'];
  return (<g opacity={1 - far * .3}><path d={`M${x - h * .045},${y} Q${x - h * .02},${y - h * .3} ${x - h * .02},${y - h * .55} L${x + h * .02},${y - h * .55} Q${x + h * .02},${y - h * .3} ${x + h * .05},${y} Z`} fill={far > .5 ? '#4a5a5a' : '#4a3226'} />
    {[0, 1, 2].map(k => { const cx = x + sw * k, cy = y - h * (.5 + k * .17), rx = h * (.3 - k * .06), ry = h * (.16 - k * .02);
      return <g key={k}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={P[0]} /><ellipse cx={cx - rx * .2} cy={cy - ry * .25} rx={rx * .75} ry={ry * .7} fill={P[1]} />
        <path d={`M${cx + rx * .2},${cy - ry * .9} Q${cx + rx},${cy - ry * .5} ${cx + rx * .95},${cy + ry * .2}`} stroke={P[2]} strokeWidth={Math.max(3, h * .018)} fill="none" opacity={.55} strokeLinecap="round" /></g>; })}</g>); };

export const Pond: React.FC<{ t: number; dark?: number }> = ({ t, dark = 0 }) => (<g>{/* v2 (2026-12-01): глубина, свет, дымка, отражения, кувшинки, пыльца */}
  <defs><linearGradient id="pSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a5ac8" /><stop offset=".5" stopColor="#e8a8c8" /><stop offset="1" stopColor="#ffe0b8" /></linearGradient>
    <linearGradient id="pWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0c8d8" /><stop offset=".25" stopColor="#7ad0e0" /><stop offset="1" stopColor="#1f6a8a" /></linearGradient>
    <linearGradient id="pGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6ab872" /><stop offset="1" stopColor="#2f6a40" /></linearGradient>
    <linearGradient id="pHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe0e8" stopOpacity="0" /><stop offset="1" stopColor="#ffe0e8" stopOpacity=".6" /></linearGradient>
    <linearGradient id="pRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff6d0" stopOpacity=".45" /><stop offset="1" stopColor="#fff6d0" stopOpacity="0" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#pSky)" />
  <Glow x={820} y={330} r={260} c="#fff6ee" o={.5} id="pM1" /><circle cx={820} cy={330} r={70} fill="#fff6ee" opacity={.95} /><circle cx={300} cy={260} r={34} fill="#d9f2ff" opacity={.9} />
  {[[200, 520, 1], [760, 600, .8]].map(([x, y, k], i) => <g key={i} transform={`translate(${x + (t * 10 * k) % 120},${y}) scale(${k})`}><ellipse rx={200} ry={40} fill="#f6c8dc" opacity={.8} /><ellipse cx={-50} cy={-24} rx={120} ry={46} fill="#fad8e6" opacity={.85} /><ellipse cy={18} rx={170} ry={14} fill="#ffe8c8" opacity={.8} /></g>)}
  {/* дальние холмы и лес в дымке */}
  <path d="M0,960 Q300,840 560,920 Q820,990 1080,880 L1080,1200 L0,1200 Z" fill="#9ac8a8" />
  {[60, 200, 330, 470, 640, 780, 930, 1060].map((x, i) => <PaintTree key={'f' + i} x={x} y={1000 + (i % 2) * 20} h={260 + (i % 3) * 40} t={t} i={i} far={1} />)}
  <rect y={700} width={1080} height={480} fill="url(#pHaze)" />
  {/* грибы-великаны */}
  {[[90, 1060, 1.1], [980, 1090, 1.3], [760, 1000, .7]].map(([x, y, s], i) => <g key={i} transform={`translate(${x},${y}) scale(${s})`}><path d="M-22,0 Q-16,-120 -16,-220 L16,-220 Q16,-120 22,0 Z" fill="#f4e6d0" /><path d="M-20,-200 L20,-200 L14,-60 L-14,-60 Z" fill="#d8c8b0" opacity={.5} />
    <path d="M-140,-210 Q0,-370 140,-210 Q0,-176 -140,-210 Z" fill={i ? '#e85ac0' : '#d8283b'} /><path d="M-140,-210 Q0,-180 140,-210 Q0,-196 -140,-210 Z" fill="#5a1a3a" opacity={.4} />
    {[[-60, -260], [20, -300], [70, -240]].map(([cx, cy], k) => <ellipse key={k} cx={cx} cy={cy} rx={18} ry={12} fill="#fff" opacity={.85} />)}
    <path d="M40,-330 Q110,-300 130,-230" stroke="#fff" strokeWidth={6} fill="none" opacity={.45} strokeLinecap="round" /></g>)}
  {/* ближний лес */}
  {[[-20, 1180, 640], [150, 1160, 520], [900, 1170, 580], [1060, 1190, 660]].map(([x, y, h], i) => <PaintTree key={'n' + i} x={x} y={y} h={h} t={t} i={i + 9} far={0} />)}
  {/* лучи */}
  {[0, 1, 2].map(i => <path key={i} d={`M${700 + i * 110},0 L${380 + i * 170 + Math.sin(t * .4 + i) * 20},1400 L${460 + i * 180 + Math.sin(t * .4 + i) * 20},1400 L${760 + i * 110},0 Z`} fill="url(#pRay)" opacity={.45 + .15 * Math.sin(t * .6 + i * 2)} />)}
  <rect x={0} y={1120} width={1080} height={800} fill="url(#pGround)" />
  {/* пруд: берег, отражение неба, блики, кувшинки, круги */}
  <ellipse cx={540} cy={1440} rx={650} ry={250} fill="#3a5a3a" />
  <ellipse cx={540} cy={1430} rx={620} ry={230} fill="url(#pWater)" />
  {[[-1, 300], [1, 780]].map(([sd, x]) => <path key={x} d={`M${x},1300 l${sd * 20},120`} stroke="#fff" strokeWidth={6} opacity={.0} />)}
  {Array.from({ length: 6 }, (_, i) => <path key={'h' + i} d={`M${260 + i * 110 + Math.sin(t + i) * 10},${1380 + (i % 3) * 40} l${50 + (i % 2) * 30},0`} stroke="#fff" strokeWidth={5} opacity={.35 + .25 * Math.sin(t * 2 + i)} strokeLinecap="round" />)}
  {[[200, 1480, 0], [880, 1500, 1], [330, 1560, 2], [760, 1380, 3]].map(([x, y, i]) => <g key={'l' + i} transform={`translate(${x},${y + Math.sin(t * 1.5 + i) * 3})`}><path d="M0,0 m-44,0 a44,18 0 1,0 88,0 a44,18 0 1,0 -88,0 M0,0 L40,-6 L38,6 Z" fill="#3f9a52" /><path d="M-30,-4 Q0,-14 30,-4" stroke="#7ad08a" strokeWidth={4} fill="none" />
    {i % 2 === 0 && <g transform="translate(-6,-12)"><ellipse rx={10} ry={14} fill="#ffc0e0" /><ellipse cx={-10} cy={4} rx={8} ry={10} fill="#ff9ad0" /><ellipse cx={10} cy={4} rx={8} ry={10} fill="#ff9ad0" /></g>}</g>)}
  {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={540} cy={1430} rx={120 + ((t * 80 + i * 120) % 600)} ry={(40 + ((t * 80 + i * 120) % 600) * .35)} fill="none" stroke="#e8fbff" strokeWidth={4} opacity={.45 * (1 - ((t * 80 + i * 120) % 600) / 600)} />)}
  {[[-70, 1260], [1150, 1280]].map(([x, y], i) => <ellipse key={'st' + i} cx={x} cy={y + 200} rx={200} ry={60} fill="#6a7a6a" />)}
  {/* камыш на переднем плане + пыльца */}
  {Array.from({ length: 16 }, (_, i) => { const x = i * 72, h = 160 + hash(i) * 140, sw = Math.sin(t * 2 + i) * 6; return <g key={'r' + i}><path d={`M${x},1920 Q${x + sw},${1920 - h * .6} ${x + sw * 2},${1920 - h}`} stroke="#1f4a2a" strokeWidth={14} fill="none" strokeLinecap="round" />
    {i % 4 === 1 && <ellipse cx={x + sw * 2} cy={1920 - h - 20} rx={10} ry={30} fill="#6a4228" />}</g>; })}
  <Motes n={30} t={t} c="#fff6d0" seed={33} area={[0, 500, 1080, 1100]} vy={-12} size={7} />
  {dark > 0 && <rect width={1080} height={1920} fill="#1a0a20" opacity={dark} />}
</g>);

// ───── Тронный зал Короля демонов ─────
export const Throne: React.FC<{ t: number }> = ({ t }) => { /* v2 (2026-12-01): зал в перспективе, колонны вглубь, знамёна, цепи, лучи, трон из шипов и черепов, лава в трещинах, дым */
  const fl = (i: number) => .75 + .25 * Math.sin(t * 9 + i * 1.7) * Math.sin(t * 5.3 + i);
  const col = (x: number, w: number, top: number, bot: number, i: number, sd: number) => (<g key={`${i}${sd}`}>
    <rect x={x - w / 2} y={top} width={w} height={bot - top} fill={`url(#thCol)`} stroke="#07020a" strokeWidth={4} />
    <rect x={x - w / 2 + (sd < 0 ? w * .72 : 0)} y={top} width={w * .28} height={bot - top} fill="#ff5a2a" opacity={.16} />
    <rect x={x - w * .62} y={top - w * .25} width={w * 1.24} height={w * .3} fill="#1a0c18" stroke="#07020a" strokeWidth={3} />
    {/* знамя с печатью рогов */}
    <path d={`M${x - w * .42},${top + w * .2} L${x + w * .42},${top + w * .2} L${x + w * .42},${top + (bot - top) * .48} L${x},${top + (bot - top) * .42 + Math.sin(t * 1.6 + i) * 6} L${x - w * .42},${top + (bot - top) * .48} Z`} fill="#5a0812" stroke="#07020a" strokeWidth={3} />
    <path d={`M${x - w * .22},${top + (bot - top) * .22} Q${x},${top + (bot - top) * .3} ${x + w * .22},${top + (bot - top) * .22} M${x - w * .14},${top + (bot - top) * .27} L${x - w * .28},${top + (bot - top) * .15} M${x + w * .14},${top + (bot - top) * .27} L${x + w * .28},${top + (bot - top) * .15}`} stroke="#d6a23a" strokeWidth={Math.max(2, w * .04)} fill="none" />
    {/* факел */}
    <Glow x={x + sd * w * .55} y={top + (bot - top) * .58} r={w * 1.6} c="#ff6a1f" o={.55 * fl(i)} id={`thT${i}${sd}`} />
    <path d={`M${x + sd * w * .55 - w * .12},${top + (bot - top) * .6} Q${x + sd * w * .55},${top + (bot - top) * .6 - w * (.45 + .1 * Math.sin(t * 11 + i))} ${x + sd * w * .55 + w * .12},${top + (bot - top) * .6} Z`} fill="#ffc04a" />
  </g>);
  return (<g>
    <defs><linearGradient id="thG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#07020a" /><stop offset=".55" stopColor="#2a0814" /><stop offset="1" stopColor="#5a1210" /></linearGradient>
      <linearGradient id="thCol" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#120812" /><stop offset=".5" stopColor="#2a1626" /><stop offset="1" stopColor="#0c050c" /></linearGradient>
      <linearGradient id="thFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a0810" /><stop offset="1" stopColor="#3a0e0e" /></linearGradient>
      <linearGradient id="thRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff3a2a" stopOpacity=".35" /><stop offset="1" stopColor="#ff3a2a" stopOpacity="0" /></linearGradient>
      <linearGradient id="thFog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a0a14" stopOpacity="0" /><stop offset="1" stopColor="#6a1a1a" stopOpacity=".75" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#thG)" />
    {/* дальняя стена: арка с кровавой луной */}
    <path d="M300,1100 L300,520 Q540,250 780,520 L780,1100 Z" fill="#12040a" />
    <Glow x={540} y={560} r={330} c="#ff2a1a" o={.55} id="thMoonG" /><circle cx={540} cy={560} r={120} fill="#b8141a" /><circle cx={505} cy={530} r={120} fill="#e83a24" opacity={.35} />
    {/* лучи сверху */}
    {[0, 1, 2].map(i => <path key={i} d={`M${420 + i * 90},300 L${300 + i * 160 + Math.sin(t * .4 + i) * 20},1700 L${380 + i * 170 + Math.sin(t * .4 + i) * 20},1700 L${450 + i * 90},300 Z`} fill="url(#thRay)" opacity={.5 + .2 * Math.sin(t * .7 + i * 2)} />)}
    {/* пол в перспективе: плиты и трещины лавы */}
    <path d="M0,1920 L0,1180 L1080,1180 L1080,1920 Z" fill="url(#thFloor)" />
    {[-5, -3, -1, 1, 3, 5].map(k => <path key={k} d={`M${540 + k * 40},1180 L${540 + k * 260},1920`} stroke="#07020a" strokeWidth={4} opacity={.7} />)}
    {[1240, 1330, 1460, 1640].map((y, i) => <path key={y} d={`M0,${y} L1080,${y}`} stroke="#07020a" strokeWidth={3 + i} opacity={.6} />)}
    {[[180, 1500, 360, 1560, 300, 1700], [760, 1420, 900, 1520, 1000, 1480], [520, 1700, 600, 1800, 700, 1760]].map((c, i) => <g key={i}>
      <path d={`M${c[0]},${c[1]} L${c[2]},${c[3]} L${c[4]},${c[5]}`} stroke="#ff7a2a" strokeWidth={8} fill="none" opacity={fl(i + 5)} strokeLinejoin="round" />
      <path d={`M${c[0]},${c[1]} L${c[2]},${c[3]} L${c[4]},${c[5]}`} stroke="#ffd06a" strokeWidth={3} fill="none" strokeLinejoin="round" /></g>)}
    {/* колонны вглубь (дальние меньше) */}
    {[[150, 150, 240, 1720], [290, 90, 420, 1380], [380, 56, 560, 1240]].map(([x, w, top, bot], i) => [-1, 1].map(sd => col(sd < 0 ? x : 1080 - x, w, top, bot, i, sd)))}
    {/* цепи */}
    {[260, 820].map((x, i) => <g key={x}>{Array.from({ length: 14 }, (_, j) => <ellipse key={j} cx={x + Math.sin(t * .9 + i) * j * 1.6} cy={j * 34} rx={j % 2 ? 6 : 12} ry={18} fill="none" stroke="#2a2430" strokeWidth={6} />)}</g>)}
    {/* трон: шипастая спинка, черепа, руны */}
    <path d="M250,1500 L280,640 L340,760 L380,470 L450,640 L540,380 L630,640 L700,470 L740,760 L800,640 L830,1500 Z" fill="#0c0408" stroke="#2a0e18" strokeWidth={6} strokeLinejoin="round" />
    <path d="M330,1500 L350,780 L540,700 L730,780 L750,1500 Z" fill="#240a14" />
    {[[380, 470], [540, 380], [700, 470]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y + 40})`}><circle r={26} fill="#d8ccb8" /><ellipse cx={-9} cy={-2} rx={7} ry={8} fill="#1a0408" /><ellipse cx={9} cy={-2} rx={7} ry={8} fill="#1a0408" />
      <circle cx={-9} cy={-2} r={3} fill="#ff3a1a" opacity={fl(i + 9)} /><circle cx={9} cy={-2} r={3} fill="#ff3a1a" opacity={fl(i + 9)} /><path d="M-10,16 L10,16" stroke="#1a0408" strokeWidth={4} /></g>)}
    {[0, 1, 2, 3, 4].map(i => <text key={i} x={540} y={820 + i * 90} textAnchor="middle" fontSize={40} fill="#ff4a1a" opacity={.35 + .35 * fl(i + 12)} fontFamily="serif">{'ᚠᛉᚦᛟᛞ'[i]}</text>)}
    {/* лава внизу и дым */}
    <rect x={0} y={1700} width={1080} height={220} fill="#ff4a10" />
    {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={(i * 140 + t * 36) % 1260 - 90} cy={1740 + (i % 3) * 50} rx={100} ry={18} fill="#ffd26a" opacity={.6} />)}
    <Glow x={540} y={1760} r={760} c="#ff4a1f" o={.5} id="lavaG" />
    <rect x={0} y={1300} width={1080} height={620} fill="url(#thFog)" />
    {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={(i * 300 + t * 22 * (i % 2 ? 1 : -1)) % 1400 - 160} cy={1560 + (i % 3) * 70} rx={320} ry={60} fill="#5a1a1e" opacity={.28} />)}
    <Motes n={34} t={t} c="#ffb04a" seed={7} area={[0, 700, 1080, 1200]} vy={-70} size={6} />
  </g>); };

// ───── Развилка на закате ─────
export const Crossroads: React.FC<{ t: number }> = ({ t }) => (<g>
  <defs><linearGradient id="crS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a3a8a" /><stop offset=".5" stopColor="#ff8a6a" /><stop offset=".72" stopColor="#ffd08a" /><stop offset="1" stopColor="#ffd08a" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#crS)" />
  <Glow x={540} y={1100} r={520} c="#fff0b0" o={.7} id="sun" /><circle cx={540} cy={1100} r={130} fill="#fff1c0" />
  <circle cx={250} cy={420} r={50} fill="#fff6ee" opacity={.85} /><circle cx={860} cy={330} r={26} fill="#d9f2ff" opacity={.85} />
  <path d="M0,1150 Q300,1080 540,1130 Q780,1180 1080,1090 L1080,1920 L0,1920 Z" fill="#6a8a5a" />
  <path d="M0,1100 L120,1040 L260,1110 L0,1160 Z M1080,1080 L940,1020 L800,1100 L1080,1140 Z" fill="#4a5a6a" opacity={.7} />
  {/* дорога-развилка */}
  <path d="M470,1920 L520,1180 L560,1180 L610,1920 Z" fill="#c9a77a" />
  <path d="M500,1260 Q300,1200 0,1250 L0,1320 Q300,1260 500,1320 Z" fill="#c9a77a" /><path d="M580,1260 Q780,1200 1080,1240 L1080,1310 Q780,1260 580,1320 Z" fill="#c9a77a" />
  {Array.from({ length: 12 }, (_, i) => { const x = i * 95, h = 60 + hash(i) * 40; return <path key={i} d={`M${x},1920 Q${x + 6 + Math.sin(t * 2 + i) * 6},${1920 - h} ${x + 14},${1920 - h * 1.6}`} stroke="#3f6a3a" strokeWidth={10} fill="none" />; })}
</g>);

// ───── Квартира Макса ночью: окно с городом, лампа, диван, свет экрана ─────
export const Apartment: React.FC<{ t: number }> = ({ t }) => (<g>{/* v2 (2026-12-01): уютная аниме-комната ночью — лунный луч, боке города, тёплая лампа, бардак холостяка */}
  <defs><linearGradient id="apW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e1e3a" /><stop offset="1" stopColor="#34284a" /></linearGradient>
    <linearGradient id="apWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a1030" /><stop offset=".7" stopColor="#2a2a6a" /><stop offset="1" stopColor="#5a3a7a" /></linearGradient>
    <linearGradient id="apBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b8d0ff" stopOpacity=".28" /><stop offset="1" stopColor="#b8d0ff" stopOpacity="0" /></linearGradient>
    <linearGradient id="apFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2034" /><stop offset="1" stopColor="#160f20" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#apW)" />
  {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 80} y={0} width={40} height={1280} fill="#ffffff" opacity={.025} />)}
  {/* окно: город боке, луна, рама, шторы */}
  <rect x={120} y={300} width={560} height={640} fill="url(#apWin)" />
  <Glow x={560} y={400} r={200} c="#d8e8ff" o={.5} id="apMoonG" /><circle cx={560} cy={400} r={40} fill="#fff6ee" />
  {[[150, 640, 90], [250, 540, 110], [370, 690, 90], [470, 580, 120], [600, 660, 70]].map(([x, y, w], i) => <g key={i}><rect x={x} y={y} width={w} height={940 - y} fill="#141a40" />
    {Array.from({ length: 12 }, (_, j) => hash(i * 20 + j) > .5 ? <rect key={j} x={x + 10 + (j % 3) * (w - 20) / 3} y={y + 16 + Math.floor(j / 3) * 46} width={14} height={22} fill={hash(j + i) > .7 ? '#8fd0ff' : '#ffd27a'} opacity={.75} /> : null)}</g>)}
  {Array.from({ length: 14 }, (_, i) => <circle key={'b' + i} cx={140 + hash(i * 3) * 520} cy={760 + hash(i * 5) * 170} r={10 + hash(i) * 16} fill={i % 3 ? '#ffb86a' : '#ff6ad9'} opacity={.35 + .2 * Math.sin(t * 2 + i)} />)}
  <path d="M400,300 L400,940 M120,620 L680,620" stroke="#2a2440" strokeWidth={16} /><rect x={110} y={290} width={580} height={660} fill="none" stroke="#3a3256" strokeWidth={22} />
  <rect x={96} y={936} width={608} height={26} rx={6} fill="#4a3e66" />
  {[-1, 1].map(sd => <path key={sd} d={sd < 0 ? `M60,260 L180,260 Q${150 + Math.sin(t * .8) * 8},600 ${170 + Math.sin(t * .8) * 10},980 L50,980 Z` : `M620,260 L740,260 L750,980 L${630 + Math.sin(t * .8 + 1) * 10},980 Q${650 + Math.sin(t * .8) * 8},600 620,260 Z`} fill="#5a3a6a" />)}
  <rect x={40} y={244} width={730} height={20} rx={10} fill="#2a2036" />
  {/* лунный луч на пол */}
  <path d="M130,940 L670,940 L840,1920 L-60,1920 Z" fill="url(#apBeam)" />
  {/* плакаты */}
  <g transform="translate(780,330) rotate(4)"><rect x={0} y={0} width={150} height={210} fill="#ff5a8a" /><circle cx={75} cy={80} r={40} fill="#ffd23f" /><rect x={20} y={150} width={110} height={16} fill="#1a1030" /><rect x={20} y={176} width={70} height={10} fill="#1a1030" /></g>
  {/* настенные часы (три часа ночи) и полка */}
  <g transform="translate(900,640)"><circle r={74} fill="#f4efe6" stroke="#2a2440" strokeWidth={12} />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-3} y={-64} width={6} height={12} fill="#2a2440" transform={`rotate(${i * 30})`} />)}
    <path d="M0,0 L0,-42" stroke="#2a2a3a" strokeWidth={8} strokeLinecap="round" /><path d="M0,0 L34,0" stroke="#2a2a3a" strokeWidth={9} strokeLinecap="round" />
    <path d="M0,0 L0,54" stroke="#e5383b" strokeWidth={4} transform={`rotate(${t * 36})`} /><circle r={7} fill="#2a2a3a" /></g>
  <rect x={740} y={800} width={290} height={16} rx={6} fill="#4a3a5a" />
  <g transform="translate(790,800)"><path d="M-26,0 L26,0 L20,-50 L-20,-50 Z" fill="#c26a4a" /><path d="M0,-50 Q-30,-110 -10,-140 M0,-50 Q30,-100 20,-130 M0,-50 Q0,-120 4,-150" stroke="#4f9e64" strokeWidth={10} fill="none" strokeLinecap="round" /></g>
  <g transform="translate(930,800)"><rect x={-50} y={-70} width={22} height={70} fill="#5a8ad8" /><rect x={-26} y={-62} width={20} height={62} fill="#ffd23f" /><rect x={-4} y={-74} width={24} height={74} fill="#e5383b" /><rect x={22} y={-56} width={18} height={56} fill="#7dffb0" transform="rotate(12 22 0)" /></g>
  {/* лампа: тёплый круг */}
  <rect x={980} y={900} width={14} height={400} fill="#1a1a2a" /><path d="M930,900 L1044,900 L1010,820 L964,820 Z" fill="#ffd27a" />
  <Glow x={987} y={940} r={520} c="#ffb060" o={.6} id="apL" />
  {/* пол, ковёр, диван */}
  <rect x={0} y={1280} width={1080} height={640} fill="url(#apFloor)" />
  {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M0,${1300 + i * 80} L1080,${1300 + i * 80}`} stroke="#120c18" strokeWidth={3} opacity={.6} />)}
  <ellipse cx={540} cy={1760} rx={520} ry={120} fill="#5a2a4a" /><ellipse cx={540} cy={1760} rx={470} ry={96} fill="none" stroke="#8a4a6a" strokeWidth={8} />
  <path d="M60,1560 L60,1280 Q60,1200 150,1200 L930,1200 Q1020,1200 1020,1280 L1020,1560 Z" fill="#4a3a6e" />
  <path d="M80,1280 Q80,1222 150,1222 L930,1222 Q1000,1222 1000,1280" stroke="#6a5a92" strokeWidth={10} fill="none" />
  <rect x={40} y={1360} width={1000} height={240} rx={40} fill="#5e4a86" /><rect x={40} y={1360} width={1000} height={40} rx={20} fill="#7a68a6" />
  <path d="M540,1370 L540,1590" stroke="#4a3a6e" strokeWidth={6} />
  <rect x={120} y={1300} width={160} height={110} rx={30} fill="#ff8aa6" transform="rotate(-10 200 1355)" />
  {/* бардак: коробка пиццы, банки */}
  <g transform="translate(820,1720) rotate(-8)"><rect x={-110} y={-24} width={220} height={40} fill="#d8b07a" stroke="#8a6a3a" strokeWidth={4} /><circle cx={0} cy={-4} r={12} fill="#e5383b" /></g>
  {[[300, 1700, 20], [360, 1730, -70]].map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y}) rotate(${r})`}><rect x={-18} y={-50} width={36} height={60} rx={8} fill={i ? '#7dffb0' : '#4ac0ff'} /><rect x={-18} y={-30} width={36} height={14} fill="#14121c" /></g>)}
</g>);

// ───── Кухня, открытый холодильник ─────
export const Fridge: React.FC<{ t: number; open: number }> = ({ t, open }) => (<g>{/* v2 (2026-12-01): ночная кухня, плитка, посуда; свет холодильника конусом, иней, магниты */}
  <defs><linearGradient id="frWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14142a" /><stop offset="1" stopColor="#262238" /></linearGradient>
    <linearGradient id="frBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#a8b0c4" /><stop offset=".3" stopColor="#e8ecf4" /><stop offset="1" stopColor="#b8c0d0" /></linearGradient>
    <linearGradient id="frIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d8e8f8" /></linearGradient>
    <linearGradient id="frCone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d8ecff" stopOpacity=".45" /><stop offset="1" stopColor="#d8ecff" stopOpacity="0" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#frWall)" />
  {/* плитка */}
  {Array.from({ length: 12 }, (_, r) => Array.from({ length: 10 }, (_, c) => <rect key={`${r}${c}`} x={720 + c * 70 - (r % 2) * 35} y={700 + r * 70} width={66} height={66} fill="#2a2a44" opacity={.6} />))}
  {/* столешница, раковина, посуда, кран */}
  <rect x={730} y={1330} width={400} height={40} fill="#3a3650" /><rect x={730} y={1370} width={400} height={560} fill="#221e32" />
  {[0, 1].map(i => <rect key={i} x={760 + i * 170} y={1420} width={140} height={200} rx={10} fill="none" stroke="#3a3650" strokeWidth={6} />)}
  <g transform="translate(900,1330)">{[0, 1, 2, 3].map(i => <ellipse key={i} cx={(i % 2) * 20} cy={-10 - i * 14} rx={70} ry={14} fill={i % 2 ? '#e8e0d8' : '#d8d0c8'} stroke="#8a8078" strokeWidth={3} />)}<path d="M60,-70 L110,-120" stroke="#c8c8d0" strokeWidth={8} /></g>
  <g transform="translate(1040,1330)"><path d="M0,0 L0,-140 Q0,-180 -40,-180 L-60,-180" stroke="#8a90a8" strokeWidth={14} fill="none" /></g>
  <rect x={0} y={1500} width={1080} height={420} fill="#1a1626" />
  {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${i * 220 - 100},1500 L${i * 260 - 300},1920`} stroke="#120e1c" strokeWidth={4} />)}
  {/* холодильник */}
  <rect x={170} y={260} width={560} height={1300} rx={30} fill="url(#frBody)" stroke="#5a6070" strokeWidth={6} />
  <rect x={190} y={290} width={520} height={1240} rx={20} fill={open > 0 ? 'url(#frIn)' : '#c8ccd8'} />
  {open > 0 && <g opacity={open}>
    <path d="M700,300 L1080,120 L1080,1920 L700,1530 Z" fill="url(#frCone)" />
    <path d="M190,1530 L710,1530 L900,1920 L0,1920 Z" fill="#d8ecff" opacity={.12} />
    <Glow x={450} y={800} r={900} c="#e6f4ff" o={.75} id="frG" />
    {[560, 860, 1160].map(y => <g key={y}><rect x={200} y={y} width={500} height={12} fill="#b8c8d8" /><rect x={200} y={y + 12} width={500} height={6} fill="#ffffff" opacity={.7} /></g>)}
    {Array.from({ length: 10 }, (_, i) => <path key={'fr' + i} d={`M${200 + i * 52},300 l10,24 l12,-18`} stroke="#ffffff" strokeWidth={4} fill="none" opacity={.6} />)}
    <g transform="translate(330,830)"><ellipse cx={0} cy={0} rx={40} ry={30} fill="#f2e04a" stroke="#b8a020" strokeWidth={3} /><ellipse cx={-10} cy={-8} rx={12} ry={6} fill="#fff" opacity={.5} /><path d="M38,-6 l14,-6" stroke="#6a9a3a" strokeWidth={5} /></g>
    <g transform="translate(560,1130)"><rect x={-22} y={-90} width={44} height={90} rx={10} fill="#e5383b" /><rect x={-10} y={-110} width={20} height={22} fill="#ffd23f" /><rect x={-22} y={-60} width={44} height={20} fill="#fff" opacity={.8} /></g>
    <text x={450} y={1300} fontSize={30} fontWeight={800} textAnchor="middle" fill="#9aa8b8" fontFamily="Mont">…и всё</text>
  </g>}
  {/* дверца с магнитами */}
  <g transform={`translate(730,290) scale(${1 - open * .82},1)`}><rect x={-540} y={0} width={540} height={1240} rx={20} fill="url(#frBody)" stroke="#5a6070" strokeWidth={5} /><rect x={-60} y={300} width={22} height={300} rx={11} fill="#8a90a0" />
    {[[-440, 120, '#ff5a8a'], [-360, 180, '#ffd23f'], [-460, 260, '#4ac0ff']].map(([x, y, c], i) => <g key={i}><rect x={x as number} y={y as number} width={60} height={46} rx={8} fill={c as string} /><rect x={(x as number) - 40} y={(y as number) + 50} width={120} height={90} fill="#fffaf0" transform={`rotate(${(i - 1) * 4} ${x} ${y})`} /></g>)}</g>
</g>);

// ───── Земли демонов: багровое небо, чёрные пики, реки лавы, замок с черепом быка ─────
export const HellLand: React.FC<{ t: number; lightning?: number }> = ({ t, lightning = 0 }) => (<g>
  <defs><linearGradient id="hlS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a0408" /><stop offset=".5" stopColor="#6a0e14" /><stop offset=".8" stopColor="#c8381a" /><stop offset="1" stopColor="#ff7a2a" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#hlS)" />
  <circle cx={760} cy={420} r={110} fill="#ff5a3a" opacity={.85} /><Glow x={760} y={420} r={320} c="#ff3a1a" o={.5} id="hmoon" />
  <path d="M0,1100 L120,780 L220,980 L330,640 L460,960 L560,720 L700,1000 L820,700 L960,960 L1080,760 L1080,1300 L0,1300 Z" fill="#14060a" />
  {/* замок с черепом быка */}
  <g transform="translate(540,1080)"><Glow x={0} y={-200} r={420} c="#ff2a2a" o={.4 + lightning * .4} id="hcg" />
    <path d="M-220,60 L-220,-260 L-170,-260 L-170,-380 L-140,-460 L-110,-380 L-110,-260 L-40,-260 L-40,-480 L0,-580 L40,-480 L40,-260 L110,-260 L110,-380 L140,-460 L170,-380 L170,-260 L220,-260 L220,60 Z" fill="#0a0306" />
    <g transform="translate(0,-150)"><path d="M-60,-30 C-130,-50 -170,-110 -170,-160 C-140,-110 -100,-80 -50,-70 Z M60,-30 C130,-50 170,-110 170,-160 C140,-110 100,-80 50,-70 Z" fill="#e8dcc0" />
      <path d="M-50,-80 Q0,-100 50,-80 L40,40 Q0,70 -40,40 Z" fill="#e8dcc0" /><ellipse cx={-20} cy={-30} rx={12} ry={16} fill="#ff3a1a" /><ellipse cx={20} cy={-30} rx={12} ry={16} fill="#ff3a1a" /></g>
    {lightning > 0 && <path d="M0,-580 L-50,-760 L10,-740 L-40,-960" stroke="#ff8a8a" strokeWidth={10} fill="none" opacity={lightning} />}</g>
  {/* реки лавы */}
  <path d="M0,1300 L1080,1300 L1080,1920 L0,1920 Z" fill="#1a0a0c" />
  <path d="M-40,1920 C200,1700 300,1560 520,1420 C700,1310 860,1330 1120,1280 L1120,1360 C880,1400 720,1400 560,1500 C380,1620 300,1760 140,1920 Z" fill="#ff5a1a" />
  <path d="M60,1920 C240,1720 340,1590 540,1470 C700,1380 860,1370 1120,1330" stroke="#ffd26a" strokeWidth={14} fill="none" opacity={.6 + .3 * Math.sin(t * 3)} />
  <Glow x={540} y={1500} r={700} c="#ff4a1a" o={.45} id="hlava" />
  <Motes n={30} t={t} c="#ffb04a" seed={9} area={[0, 600, 1080, 1300]} vy={-70} size={7} />
</g>);

// ───── Развилка: только две дороги — к эльфийкам (лес) и к дракону (гора) ─────
export const Fork: React.FC<{ t: number }> = ({ t }) => { /* v2 (2026-12-01, «развилка слабая по рисовке»): живописный закат, глубина в 5 слоёв, лес эльфиек и вулкан дракона */
  const tree = (x: number, y: number, h: number, i: number, far: number) => { const sw = Math.sin(t * 1.1 + i) * 6 * (1 - far);
    const c1 = far > .5 ? '#3a7a6a' : '#1f6a46', c2 = far > .5 ? '#5aa08a' : '#2f8a5a', c3 = far > .5 ? '#8ad0b0' : '#6adf9a';
    return (<g key={`${x}${y}`} opacity={1 - far * .25}><path d={`M${x - h * .04},${y} L${x - h * .02},${y - h * .55} L${x + h * .02},${y - h * .55} L${x + h * .04},${y} Z`} fill={far > .5 ? '#3a4a4a' : '#3a2a22'} />
      {[0, 1, 2].map(k => <path key={k} d={`M${x - h * (.26 - k * .06) + sw * k},${y - h * (.36 + k * .2)} Q${x + sw * (k + 1)},${y - h * (.78 + k * .2)} ${x + h * (.26 - k * .06) + sw * k},${y - h * (.36 + k * .2)} Q${x + sw * k},${y - h * (.3 + k * .2)} ${x - h * (.26 - k * .06) + sw * k},${y - h * (.36 + k * .2)} Z`} fill={k === 1 ? c2 : c1} />)}
      <path d={`M${x + h * .05 + sw},${y - h * .9} Q${x + h * .18 + sw},${y - h * .7} ${x + h * .2 + sw},${y - h * .5}`} stroke={c3} strokeWidth={Math.max(3, h * .02)} fill="none" opacity={.7} strokeLinecap="round" /></g>); };
  const fire = .7 + .3 * Math.sin(t * 6) * Math.sin(t * 3.7);
  return (<g>
    <defs><linearGradient id="fkS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1a5a" /><stop offset=".35" stopColor="#8a4a8a" /><stop offset=".55" stopColor="#ff8a6a" /><stop offset=".68" stopColor="#ffc88a" /><stop offset="1" stopColor="#ffe0a8" /></linearGradient>
      <linearGradient id="fkRoad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8c890" /><stop offset="1" stopColor="#a8784a" /></linearGradient>
      <linearGradient id="fkGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7aa86a" /><stop offset="1" stopColor="#2f5a32" /></linearGradient>
      <linearGradient id="fkVolc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1418" /><stop offset="1" stopColor="#5a2a2a" /></linearGradient>
      <linearGradient id="fkHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd0a0" stopOpacity="0" /><stop offset="1" stopColor="#ffd0a0" stopOpacity=".55" /></linearGradient>
      <radialGradient id="fkRay" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff4d0" stopOpacity=".5" /><stop offset="1" stopColor="#fff4d0" stopOpacity="0" /></radialGradient></defs>
    <rect width={1080} height={1920} fill="url(#fkS)" />
    {/* солнце и лучи */}
    <g transform={`rotate(${t * 3} 540 1000)`}>{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M540,1000 L${540 + Math.cos(i * .628) * 1300},${1000 + Math.sin(i * .628) * 1300} L${540 + Math.cos(i * .628 + .12) * 1300},${1000 + Math.sin(i * .628 + .12) * 1300} Z`} fill="#fff0c8" opacity={.1} />)}</g>
    <Glow x={540} y={1000} r={560} c="#fff0b0" o={.65} id="fkSun" /><circle cx={540} cy={1000} r={110} fill="#fff4cc" />
    {/* облака с подсветкой снизу */}
    {[[170, 520, 1], [820, 430, .8], [420, 300, .7], [960, 690, .6]].map(([x, y, k], i) => { const dx = (t * 14 * k) % 200; return <g key={i} transform={`translate(${x + dx},${y}) scale(${k})`}>
      <ellipse cx={0} cy={0} rx={190} ry={46} fill="#b87aa8" /><ellipse cx={-60} cy={-28} rx={110} ry={50} fill="#c88ab0" /><ellipse cx={70} cy={-22} rx={120} ry={44} fill="#c48aac" />
      <ellipse cx={0} cy={22} rx={170} ry={18} fill="#ffc09a" opacity={.8} /></g>; })}
    {/* дракон в небе (силуэт) */}
    <g transform={`translate(${880 - (t * 30) % 400},${380 + Math.sin(t * 1.5) * 20}) scale(.55)`} opacity={.85}>
      <path d={`M0,0 Q-60,-10 -120,10 L-60,0 Q-20,${-90 - Math.sin(t * 5) * 50} 40,${-120 - Math.sin(t * 5) * 60} Q20,-30 60,-10 Q120,-40 170,-20 Q130,0 90,10 Q40,20 0,0 Z`} fill="#2a1020" /></g>
    {/* дальние слои: эльфийская башня слева, горы справа — дымка */}
    <path d="M150,1180 L160,760 Q175,720 190,760 L200,1180 Z" fill="#6aa8a0" opacity={.75} /><path d="M140,770 L175,690 L210,770 Z" fill="#7dd8c0" opacity={.8} />
    <Glow x={175} y={720} r={90} c="#7dffd0" o={.8} id="fkTw" />
    <path d="M560,1180 L700,860 L760,920 L860,600 L930,700 L1000,640 L1120,1180 Z" fill="url(#fkVolc)" />
    <path d="M840,630 L860,600 L880,630 Q860,640 840,630 Z" fill="#ff6a1a" opacity={fire} />
    {[[860, 640, 760, 1000], [870, 650, 930, 960]].map(([x1, y1, x2, y2], i) => <path key={i} d={`M${x1},${y1} Q${(x1 + x2) / 2 + 20},${(y1 + y2) / 2} ${x2},${y2}`} stroke="#ff7a1a" strokeWidth={9} fill="none" opacity={fire} strokeLinecap="round" />)}
    <Glow x={860} y={640} r={200} c="#ff5a1a" o={.6 * fire} id="fkCr" />
    {Array.from({ length: 6 }, (_, i) => { const k = (t * .3 + i / 6) % 1; return <ellipse key={i} cx={862 + Math.sin(i * 2 + t) * 30 + k * 60} cy={600 - k * 420} rx={40 + k * 110} ry={30 + k * 70} fill="#4a3a44" opacity={.5 * (1 - k)} />; })}
    {/* пещера с глазами */}
    <path d="M820,1060 Q880,960 960,1060 Z" fill="#0c0406" /><Glow x={890} y={1035} r={70} c="#ffb020" o={.5} id="fkCv" />
    {[-1, 1].map(sd => <ellipse key={sd} cx={890 + sd * 18} cy={1036} rx={9} ry={4} fill="#ffd23f" opacity={Math.sin(t * .8) > -.7 ? 1 : 0} />)}
    <rect y={760} width={1080} height={440} fill="url(#fkHaze)" />
    {/* средний слой: лес эльфиек слева с фонарями и аркой */}
    {[[30, 1200, 520, 1], [120, 1190, 460, 2], [250, 1200, 400, 3], [330, 1190, 330, 4]].map(([x, y, h, i]) => tree(x, y, h, i, .2))}
    <path d="M200,1200 L200,1060 Q260,990 320,1060 L320,1200" stroke="#d8f0e0" strokeWidth={14} fill="none" /><path d="M200,1090 Q260,1020 320,1090" stroke="#7dffb0" strokeWidth={5} fill="none" opacity={.8} />
    {[[205, 1090], [315, 1090]].map(([x, y], i) => <g key={i}><Glow x={x} y={y} r={60} c="#bfffd8" o={.7 + .3 * Math.sin(t * 3 + i)} id={`fkL${i}`} /><circle cx={x} cy={y} r={9} fill="#eafff2" /></g>)}
    <Motes n={26} t={t} c="#c8ffd8" seed={71} area={[0, 760, 480, 520]} vy={-14} size={7} />
    {/* правый средний: скалы, кости у дороги */}
    <path d="M700,1200 L760,1110 L830,1140 L900,1080 L1080,1120 L1080,1220 Z" fill="#3a2226" />
    <g transform="translate(980,1215)"><path d="M-40,0 Q0,-40 40,0" stroke="#e8dcc8" strokeWidth={10} fill="none" /><circle cx={-50} cy={-6} r={16} fill="#e8dcc8" /><ellipse cx={-54} cy={-8} rx={4} ry={5} fill="#2a1418" /></g>
    {/* земля и две дороги в перспективе */}
    <path d="M0,1180 Q540,1150 1080,1180 L1080,1920 L0,1920 Z" fill="url(#fkGround)" />
    <path d="M440,1920 L515,1430 L565,1430 L640,1920 Z" fill="url(#fkRoad)" />
    <path d="M515,1440 Q380,1320 240,1205 L285,1196 Q420,1300 548,1410 Z" fill="url(#fkRoad)" /><path d="M565,1440 Q700,1320 850,1205 L805,1196 Q680,1300 532,1410 Z" fill="url(#fkRoad)" />
    <path d="M500,1920 L535,1440 M580,1920 L548,1440" stroke="#8a5a32" strokeWidth={5} opacity={.5} />
    {/* указатель */}
    <g transform="translate(540,1430)"><rect x={-9} y={-250} width={18} height={250} fill="#6a4228" stroke="#2a1408" strokeWidth={3} />
      <g transform={`rotate(${-8 + Math.sin(t * 1.4) * 1.5} 0 -200)`}><path d="M-10,-226 L-170,-226 L-200,-196 L-170,-166 L-10,-166 Z" fill="#8a5a32" stroke="#2a1408" strokeWidth={4} /><text x={-100} y={-184} textAnchor="middle" fontSize={44}>🌿</text></g>
      <g transform={`rotate(${7 + Math.sin(t * 1.2) * 1.5} 0 -140)`}><path d="M10,-160 L170,-160 L200,-130 L170,-100 L10,-100 Z" fill="#8a5a32" stroke="#2a1408" strokeWidth={4} /><text x={100} y={-118} textAnchor="middle" fontSize={44}>🔥</text></g></g>
    {/* передний план: камни, трава, цветы — глубина */}
    <ellipse cx={90} cy={1880} rx={160} ry={70} fill="#3a4a3a" /><ellipse cx={70} cy={1860} rx={120} ry={40} fill="#5a6a5a" />
    <ellipse cx={1010} cy={1900} rx={180} ry={80} fill="#3a2a2a" /><ellipse cx={990} cy={1874} rx={130} ry={40} fill="#5a4040" />
    {Array.from({ length: 22 }, (_, i) => { const x = i * 52 + hash(i) * 30, h = 70 + hash(i + 3) * 60; return <path key={i} d={`M${x},1920 Q${x + 8 + Math.sin(t * 2 + i) * 8},${1920 - h} ${x + 18},${1920 - h * 1.5}`} stroke={i % 3 ? '#2f5a2a' : '#4a7a3a'} strokeWidth={9} fill="none" strokeLinecap="round" />; })}
    {[150, 330, 760, 930].map((x, i) => <g key={x} transform={`translate(${x},${1760 + (i % 2) * 40})`}><circle r={10} fill={i < 2 ? '#bfffd8' : '#ffb04a'} /><circle r={4} fill="#fff" /></g>)}
  </g>); };

// v16: замок Короля демонов отдельным компонентом (Эльдория — вдали на верхнем острове; земли демонов — крупно)
export const DemonCastle: React.FC<{ t: number; lightning?: number }> = ({ t, lightning = 0 }) => (<g>
    <defs><linearGradient id="dcL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a1830" /><stop offset="1" stopColor="#1a0814" /></linearGradient>
      <linearGradient id="dcD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e0a18" /><stop offset="1" stopColor="#0c040a" /></linearGradient>
      <radialGradient id="dcStorm"><stop offset="0" stopColor="#ff3a4a" stopOpacity=".6" /><stop offset=".5" stopColor="#6a1030" stopOpacity=".5" /><stop offset="1" stopColor="#2a0a20" stopOpacity="0" /></radialGradient></defs>
    {/* грозовая воронка над замком */}
    <ellipse cx={0} cy={-460} rx={330} ry={110} fill="url(#dcStorm)" />
    {[0, 1, 2].map(k => <ellipse key={k} cx={0} cy={-460 + k * 18} rx={260 - k * 70} ry={70 - k * 18} fill="none" stroke="#4a1030" strokeWidth={22 - k * 5} opacity={.7} transform={`rotate(${t * (20 + k * 15)} 0 ${-460 + k * 18}) scale(1,1)`} strokeDasharray="120 60" />)}
    <Glow x={0} y={-120} r={330} c="#ff2a3a" o={.35 + lightning * .5} id="cg" />
    {/* утёс */}
    <path d="M-230,60 L-190,-10 L-120,-30 L120,-30 L200,-10 L250,60 L180,160 L-170,160 Z" fill="#2a1424" /><path d="M120,-30 L200,-10 L250,60 L180,160 L90,160 Z" fill="#14060e" />
    {/* лава в трещинах и река у подножия */}
    <path d="M-150,60 L-110,120 L-60,100 L-20,150 M60,40 L100,110 L150,90" stroke="#ff6a1a" strokeWidth={6} fill="none" opacity={.6 + .4 * Math.sin(t * 3)} />
    <path d="M-260,160 Q0,130 260,160 L260,190 Q0,170 -260,190 Z" fill="#ff5a1a" opacity={.85} /><Glow x={0} y={170} r={240} c="#ff6a1a" o={.5} id="dcLava" />
    {/* стены: светлая грань + тёмная грань (объём) */}
    <path d="M-150,-30 L-150,-150 L60,-150 L60,-30 Z" fill="url(#dcL)" /><path d="M60,-30 L60,-150 L120,-130 L120,-30 Z" fill="url(#dcD)" />
    {Array.from({ length: 8 }, (_, i) => <rect key={'bt' + i} x={-150 + i * 27} y={-170} width={16} height={22} fill="#3a1830" />)}
    {/* башни: цилиндр (градиент) + конус + флаг */}
    {[[-150, -330, 40, 1], [-60, -470, 52, 1.25], [60, -360, 44, 1.1], [130, -270, 34, .9]].map(([x, top, w, k], i) => <g key={'tw' + i}>
      <rect x={x - w / 2} y={top} width={w} height={-30 - top} fill="url(#dcL)" /><rect x={x + w / 6} y={top} width={w / 3} height={-30 - top} fill="#0c040a" opacity={.7} />
      <path d={`M${x - w / 2 - 12},${top} L${x},${top - 120 * k} L${x + w / 2 + 12},${top} Z`} fill="#2a0a1a" /><path d={`M${x},${top - 120 * k} L${x + w / 2 + 12},${top} L${x + 4},${top} Z`} fill="#10040a" />
      <path d={`M${x},${top - 120 * k} L${x},${top - 160 * k} L${x + 34 + Math.sin(t * 6 + i) * 6},${top - 150 * k} L${x},${top - 140 * k}`} fill="#c8101e" stroke="#2a0a1a" strokeWidth={2} />
      {[0, 1, 2].map(r => <rect key={r} x={x - 6} y={top + 30 + r * 60} width={12} height={22} rx={6} fill="#ff7a2a" opacity={.6 + .4 * Math.sin(t * 4 + i + r)} />)}</g>)}
    {/* ворота с черепом быка: рога, светящиеся глаза */}
    <path d="M-60,-30 L-60,-100 Q-20,-140 20,-100 L20,-30 Z" fill="#0a0206" /><path d="M-40,-30 L-40,-90 M-20,-30 L-20,-104 M0,-30 L0,-90" stroke="#3a1830" strokeWidth={4} />
    <g transform="translate(-20,-168)"><path d="M-40,0 Q-90,-20 -100,-70 Q-70,-30 -30,-24 Z M40,0 Q90,-20 100,-70 Q70,-30 30,-24 Z" fill="#e8dcc8" /><path d="M-34,-20 Q0,-40 34,-20 L24,30 Q0,44 -24,30 Z" fill="#d8ccb8" />
      <circle cx={-14} cy={-4} r={7} fill="#ff2a2a" /><circle cx={14} cy={-4} r={7} fill="#ff2a2a" /><Glow x={0} y={-4} r={50} c="#ff2a2a" o={.6} id="dcEye" /></g>
    {/* мост */}
    <path d="M-240,60 L-150,-20 L-140,-10 L-230,70 Z" fill="#1a0a14" />
    {lightning > 0 && <path d="M-60,-590 L-100,-700 L-60,-690 L-90,-860" stroke="#ff9aa8" strokeWidth={8} fill="none" opacity={lightning} />}
</g>);
