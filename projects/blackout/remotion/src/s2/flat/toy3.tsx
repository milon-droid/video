// 2026-12-18 правка автора (Шымкент): без асабы и без зала гостей. Только сцена с глубиной: LED-экран, фермы, колонки,
// певец у микрофона на стойке. Звук — запись автора «БАЖА — Айыптама мені» (assets/sfx/s2/baja-pre.wav: 9:10 → «сенің»;
// baja-post.wav: с 19:24, только голос певца — разделение demucs). Свет гаснет сразу после «сенің»; певец продолжает петь
// живьём, уже плохо; ответ — один столик гостей, которые негодуют, песня идёт дальше.
import React from 'react';
import { KShot, ToyTable } from './kzcities';
import { ShotP } from '../common2';
import { ease, lerp, hash } from '../kit';
import { Fig } from './street';

export const TY3 = { B: 2.2, OFF: 4.05, D: 6.4, END: 8.6 }; // 2026-12-18: «подсократи, не ускоряя» — живой голос 4,55 с
// микрофон на стойке: тренога, штанга, держатель, капсюль (по фото сценических стоек Shure/K&M — без логотипов)
const MicStand: React.FC<{ x: number; y: number; h: number; s: number; lit: number }> = ({ x, y, h, s, lit }) => { const m = lit ? '#2a2a30' : '#0a0a0c', c = lit ? '#b8bcc4' : '#1a1a1e';
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    {[-1, 0, 1].map(k => <line key={k} x1={0} y1={-40} x2={k * 90} y2={k ? 0 : 6} stroke={m} strokeWidth={8} strokeLinecap="round" />)}
    <rect x={-6} y={-h} width={12} height={h - 30} fill={m} /><rect x={-9} y={-h * .55} width={18} height={26} rx={4} fill={c} opacity={.6} />
    <rect x={-7} y={-h - 70} width={14} height={78} rx={6} fill="#111" /><path d="M-9,-h" fill="none" />
    <rect x={-13} y={-h - 160} width={26} height={96} rx={10} fill="#16161a" /><ellipse cx={0} cy={-h - 176} rx={22} ry={30} fill={c} /><ellipse cx={-6} cy={-h - 186} rx={7} ry={11} fill="#fff" opacity={lit ? .5 : .05} />
    {Array.from({ length: 4 }, (_, i) => <line key={i} x1={-20} y1={-h - 194 + i * 12} x2={20} y2={-h - 194 + i * 12} stroke="#5a5a62" strokeWidth={2} opacity={.7} />)}
  </g>; };
// колонка (линейный массив на стойке-треноге или сабвуфер): чёрный корпус с фаской, решётка, динамики, светодиод
const Speaker: React.FC<{ x: number; y: number; w: number; h: number; lit: number; t: number; woof?: number }> = ({ x, y, w, h, lit, t, woof = 2 }) => <g transform={`translate(${x},${y})`}>
  <rect x={-w / 2} y={-h} width={w} height={h} rx={10} fill="#141416" /><rect x={-w / 2 + 6} y={-h + 6} width={w - 12} height={h - 12} rx={6} fill="url(#tyGrill)" />
  <rect x={w / 2 - 10} y={-h + 8} width={10} height={h - 16} fill="#000" opacity={.45} /><rect x={-w / 2} y={-h} width={w} height={6} fill="#3a3a40" />
  {Array.from({ length: woof }, (_, i) => { const cy = -h + h * (i + .5) / woof, r = Math.min(w, h / woof) * .36, p = lit ? 1 + .03 * Math.sin(t * 40 + i) : 1;
    return <g key={i}><circle cx={0} cy={cy} r={r * 1.08} fill="#0a0a0c" /><circle cx={0} cy={cy} r={r * p} fill="url(#tyCone)" /><circle cx={0} cy={cy} r={r * .26} fill="#26262a" /></g>; })}
  <circle cx={-w / 2 + 16} cy={-14} r={4} fill={lit ? '#3aff6a' : '#103010'} /></g>;
export const KzToy3: React.FC<ShotP> = ({ t }) => { const c = TY3; const lit = t < c.OFF ? 1 : 0;
  const flick = t >= c.OFF && t < c.OFF + .25 ? (Math.sin(t * 140) > .2 ? .5 : 0) : 0; const L = Math.max(lit, flick);
  const sh = t < c.B ? 'A' : t < c.D ? 'B' : 'D';
  const phone = ease(t, c.OFF + .35, c.OFF + .7); // гости светят телефонами на певца
  const singing = true; // поёт всё время: до тьмы — под фонограмму, после — живьём (уже плохо)
  const bad = t > c.OFF + .3; const wob = bad ? Math.sin(t * 9) * 6 : 0;
  const defs = <defs>
    <linearGradient id="tyGrill" x1="0" x2="1"><stop offset="0" stopColor="#1e1e22" /><stop offset=".4" stopColor="#2c2c32" /><stop offset="1" stopColor="#101012" /></linearGradient>
    <radialGradient id="tyCone"><stop offset="0" stopColor="#3a3a40" /><stop offset=".7" stopColor="#18181c" /><stop offset="1" stopColor="#050506" /></radialGradient>
    <linearGradient id="tyFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a1e2a" /><stop offset="1" stopColor="#120c14" /></linearGradient>
    <linearGradient id="tyBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
    <linearGradient id="tyLed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2a0a4a" /><stop offset=".5" stopColor="#8a1a5a" /><stop offset="1" stopColor="#1a2a7a" /></linearGradient>
    <radialGradient id="tyPh"><stop offset="0" stopColor="#eaf2ff" stopOpacity=".7" /><stop offset="1" stopColor="#eaf2ff" stopOpacity="0" /></radialGradient>
    <filter id="tyHaze"><feGaussianBlur stdDeviation="18" /></filter></defs>;
  // сцена: задник LED, боковые фермы, потолочная ферма с «головами», пол сцены в перспективе, колонки по краям
  const stage = (k: number) => { const z = sh === 'A' ? 1.56 + .05 * t : 2.7 + .04 * (t - c.B); const cy = sh === 'A' ? 520 : 760;
    return <g transform={`translate(540,${sh === 'A' ? 480 : 820}) scale(${z}) translate(-540,-${cy})`}>
      <rect x={-300} y={-300} width={1680} height={2400} fill="#050407" />
      {/* задник LED с орнаментом и именами */}<g opacity={L}><rect x={170} y={520} width={740} height={420} fill="url(#tyLed)" />
        {Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283 + t * .5; return <path key={i} transform={`translate(${540 + Math.cos(a) * 280},${730 + Math.sin(a) * 150}) rotate(${a * 57.3})`} d="M0,0 C-20,-30 -50,-10 -36,10 C-26,24 -10,14 -14,4 M0,0 C20,-30 50,-10 36,10 C26,24 10,14 14,4" stroke="#f4d070" strokeWidth={5} fill="none" opacity={.5} />; })}
        <text x={540} y={700} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={64} fill="#fff" style={{ filter: 'drop-shadow(0 0 14px #ff9ad8)' } as any}>Әсел & Дәурен</text>
        <text x={540} y={756} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={30} letterSpacing={6} fill="#f4d070">ҮЙЛЕНУ ТОЙЫ</text></g>
      <rect x={170} y={520} width={740} height={420} fill="none" stroke="#1a1a1e" strokeWidth={8} />
      {flick > 0 && Array.from({ length: 10 }, (_, i) => <rect key={i} x={170} y={520 + i * 42} width={740} height={42} fill={hash(i + Math.floor(t * 30)) > .5 ? '#000' : '#fff'} opacity={.5} />)}
      {/* фермы: боковые башни и верхняя, решётка */}{[[120, 1], [960, -1]].map(([x], i) => <g key={i}><rect x={x - 24} y={380} width={48} height={720} fill="none" stroke={L ? '#8a8e96' : '#141418'} strokeWidth={5} />
        {Array.from({ length: 14 }, (_, j) => <path key={j} d={`M${x - 24},${380 + j * 51} L${x + 24},${431 + j * 51}`} stroke={L ? '#6a6e76' : '#101014'} strokeWidth={3} />)}</g>)}
      <rect x={96} y={380} width={888} height={40} fill="none" stroke={L ? '#8a8e96' : '#141418'} strokeWidth={5} />{Array.from({ length: 18 }, (_, j) => <path key={j} d={`M${96 + j * 49},380 L${145 + j * 49},420`} stroke={L ? '#6a6e76' : '#101014'} strokeWidth={3} />)}
      {/* лучи «голов» в дыму */}{L > 0 && [200, 380, 700, 880].map((x, i) => { const a = Math.sin(t * 1.3 + i * 1.7) * 18; return <g key={i}><rect x={x - 16} y={420} width={32} height={34} rx={6} fill="#222" />
        <path transform={`rotate(${a},${x},454)`} d={`M${x - 10},454 L${x - 120},1150 L${x + 120},1150 L${x + 10},454Z`} fill={['#c08aff', '#ff8ad8', '#8ad8ff', '#ffd08a'][i]} opacity={.14 * L} style={{ mixBlendMode: 'screen' } as any} /></g>; })}
      {/* пол сцены в перспективе, край с подсветкой, дым */}<path d="M150,940 L930,940 L1120,1130 L-40,1130Z" fill="url(#tyFloor)" />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={150 + i * 97.5} y1={940} x2={-40 + i * 145} y2={1130} stroke="#000" strokeWidth={2} opacity={.4} />)}
      {/* глянцевый пол зала: отражение экрана и лучей, дымка */}<rect x={-300} y={1170} width={1680} height={500} fill="#0c080e" /><ellipse cx={540} cy={1290} rx={520} ry={110} fill="#a02a7a" opacity={.28 * L} filter="url(#tyHaze)" />
      {L > 0 && [300, 540, 780].map((x, i) => <ellipse key={i} cx={x} cy={1240 + i % 2 * 30} rx={90} ry={18} fill={['#c08aff', '#ff8ad8', '#8ad8ff'][i]} opacity={.22} filter="url(#tyHaze)" />)}
      <rect x={-40} y={1130} width={1160} height={40} fill="#1a1218" /><rect x={-40} y={1130} width={1160} height={5} fill="#f4c070" opacity={.8 * L} />
      <ellipse cx={540} cy={1110} rx={620} ry={60} fill="#fff" opacity={.14 * L + .03} filter="url(#tyHaze)" />
      {/* мониторы на полу сцены */}{[400, 680].map((x, i) => <path key={i} d={`M${x - 50},1100 L${x + 50},1100 L${x + 40},1060 L${x - 40},1072Z`} fill="#121214" />)}
      {/* певец у стойки — поёт; после тьмы — живьём, шатается */}
      <Fig who="tamada" x={540 + wob * .3} y={1085} s={.3} t={t} yaw={0} seed={180} dark={L ? .12 : lerp(.85, .45, phone)} talk={singing} expr={bad ? 'focus' : 'grin'} look={bad ? [0, -.35] : [0, -.1]}
        arms={[{ hand: [22, 240], pose: 'fist', view: 'back', hint: [-1, .6] }, { hand: [118, 330], pose: 'relaxed', hint: [1, .3] }]} noTorch />
      <MicStand x={548} y={1088} h={402} s={.45} lit={L || phone > .5 ? 1 : 0} />
      {/* колонки: линейные массивы на треногах и сабы */}{[[250, 1], [830, -1]].map(([x], i) => <g key={i}><line x1={x} y1={1060} x2={x} y2={860} stroke="#1a1a1e" strokeWidth={8} /><Speaker x={x} y={868} w={84} h={190} lit={L} t={t} woof={2} />
        <Speaker x={x + (i ? 40 : -40)} y={1250} w={150} h={110} lit={L} t={t} woof={1} /></g>)}
      {/* свет телефонов из зала после тьмы */}{phone > 0 && <ellipse cx={540} cy={860} rx={260} ry={380} fill="url(#tyPh)" opacity={.7 * phone} />}
      <rect x={-300} y={-300} width={1680} height={2400} fill="#000" opacity={1 - Math.max(L, .1 + .5 * phone) * 1} />
    </g>; };
  const table = <g>{/* ответ зала: один столик, гости негодуют; свет — только телефоны */}
    <rect width={1080} height={1920} fill="#060508" />
    {/* зал тойханы в темноте (18.12, «фон дополни»): драпировки по стенам, люстры без света, дальние столы с силуэтами гостей,
        у многих в руках фонарики телефонов — от них блики на скатертях и лицах; на заднем плане тёмная сцена */}
    <defs><filter id="tyBg" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter></defs>
    <g filter="url(#tyBg)">{/* задний план в расфокусе */}
    {Array.from({ length: 14 }, (_, i) => <path key={'dr' + i} d={`M${i * 80 - 20},0 Q${i * 80 + 20},420 ${i * 80 - 10},860 L${i * 80 + 70},860 Q${i * 80 + 50},420 ${i * 80 + 60},0Z`} fill={i % 2 ? '#141018' : '#1a141e'} />)}
    <rect x={0} y={860} width={1080} height={1060} fill="#0a080c" />
    <g opacity={.8}><rect x={300} y={560} width={480} height={240} rx={6} fill="#0c0a10" stroke="#2a2030" strokeWidth={3} /><text x={540} y={700} textAnchor="middle" fontFamily="Int" fontWeight={900} fontSize={54} fill="#1e1624">Әсел & Дәурен</text></g>
    {[[170, 330, .9], [540, 290, 1.1], [910, 330, .9]].map(([x, y, k], i) => <g key={'ch' + i} transform={`translate(${x},${y}) scale(${k})`}><line x1={0} y1={-200} x2={0} y2={0} stroke="#2a2430" strokeWidth={3} />
      <path d="M-90,10 Q0,70 90,10 L70,40 Q0,90 -70,40Z" fill="#2a2430" />{Array.from({ length: 9 }, (_, j) => <path key={j} d={`M${-80 + j * 20},40 l-4,46 l8,0Z`} fill="#4a4250" opacity={.7} />)}
      </g>)}
    {/* дальние столы (18.12: «людей нормально, без фонарей»): обычные гости за столами в полутьме — оглядываются, переговариваются */}
    {[[0, 1000, .42, [['g1', -150, 'focus'], ['g4', 0, 'annoyed'], ['g6', 150, 'shock']], [180, 900]], [1, 1080, .5, [['g2', -170, 'annoyed'], ['groom', 0, 'shock'], ['g3', 170, 'focus']], [540]]].map(([r, ty, k, ppl, xs]: any) =>
      <g key={'row' + r}>{xs.map((tx: number, j: number) => <g key={j}>
        {ppl.map(([w, dx, ex]: any, i: number) => <Fig key={w + j} who={w} x={tx + dx * k * 1.6} y={ty + 40} s={k * .5} t={t + i + j} yaw={(dx > 0 ? -20 : dx < 0 ? 20 : 0) + Math.sin(t * 1.5 + i + j * 3) * 6} seed={330 + i + j * 5 + r * 20} dark={.3} expr={ex}
          look={[Math.sin(t * .9 + i + j) * .4, -.2]} talk={Math.sin(t * 3 + i * 2 + j) > .3} arms={[{ hand: [-70, 470], pose: 'relaxed', view: 'back', hint: [-1, .15] }, { hand: [70, 470], pose: 'relaxed', view: 'back', hint: [1, .15] }]} noTorch />)}
        <ToyTable x={tx} y={ty} s={k * .95} d={.3} noChairs />
        </g>)}</g>)}
    </g>
    {([['g3', 250, 1540, -25, 'annoyed', [{ hand: [-102, 540], pose: 'relaxed', view: 'back', hint: [-1, .1] }, { hand: [102, 540], pose: 'relaxed', view: 'back', hint: [1, .1] }]],
      ['g7', 540, 1500, 0, 'shock', [{ hand: [-102, 540], pose: 'relaxed', view: 'back', hint: [-1, .1] }, { hand: [102, 540], pose: 'relaxed', view: 'back', hint: [1, .1] }]],
      ['g5', 830, 1540, 25, 'annoyed', [{ hand: [-102, 540], pose: 'relaxed', view: 'back', hint: [-1, .1] }, { hand: [40, -10], pose: 'open_palm', view: 'back', hint: [1, .9] }]]] as any[]).map(([w, x, y, yaw, ex, arms], i) =>
      <Fig key={w} who={w} x={x} y={y} s={.62} t={t + i * .3} yaw={yaw + Math.sin(t * 2 + i) * 4} seed={300 + i} dark={.3} expr={ex} look={[(540 - x) / 900, -.25]} arms={arms} talk={i !== 1 && Math.sin(t * 3 + i * 2) > 0} noTorch />)}
    <ToyTable x={540} y={1400} s={1.4} d={.55} noChairs />
    {/* в зале темно: всё приглушено одинаково, ничего не «светится» */}<rect width={1080} height={1920} fill="#05040a" opacity={.5} />
    <rect x={0} y={1000} width={1080} height={920} fill="#05040a" opacity={.12} />
  </g>;
  return <KShot t={t} id={'toy3' + sh} hh={sh === 'D' ? 1.6 : bad ? 1.8 : .8}>{defs}{sh === 'D' ? table : stage(0)}</KShot>; };
