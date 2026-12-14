// с.2 в 2D: метро (воспоминание Нурсултана), тоннель в разрезе, подъезд «Абая 101» — фронтально, без точки схода.
// Детали с фото: вагоны метро Алматы — светло-серые стены, синие сиденья вдоль бортов, поручни из нержавейки, над окнами — схема 1-й линии;
// подъезд старого дома — низ стен зелёной масляной краской, верх побелка, синие почтовые ящики, двери обиты дерматином, деревянный поручень.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { RigDefs } from '../../s1/rig';
import { ShotP, tk } from '../common2';
import { VO_AT } from '../timeline.mjs';
import { ease, lerp, clamp, handheld, shake, hash } from '../kit';
import { FDefs, Fig, Layer, Cam2 } from './street';

const vo = (id: string, T: number, t: number) => VO_AT(id) - (T - t);
const Box: React.FC<{ t: number; id: string; sh?: [number, number]; children: React.ReactNode; hh?: number }> = ({ t, id, sh = [0, 0], children, hh = 3 }) => { const [hx, hy, hr] = handheld(t, hh, id);
  return <AbsoluteFill style={{ background: '#04050a' }}><svg viewBox="0 0 1080 1920" width="100%" height="100%"><RigDefs /><FDefs />
    <g transform={`translate(${hx + sh[0]},${hy + sh[1]}) rotate(${hr} 540 960)`}>{children}</g></svg></AbsoluteFill>; };
const STATIONS = ['Райымбек батыр', 'Жібек жолы', 'Алмалы', 'Абай', 'Байқоңыр', 'М. Әуезов театры', 'Алатау', 'Сайран', 'Мәскеу'];

// ── МЕТРО: вагон поперёк, тормоз у «Байқоңыр» — все качнулись, свет мигнул и погас, остались телефоны ──
export const Metro3: React.FC<ShotP> = ({ t }) => { const br = ease(t, .1, .5); const lurch = Math.sin(clamp((t - .1) / .7) * Math.PI) * (t > .1 ? 1 : 0);
  const off = t > 1.9 || (t > 1.5 && Math.sin(t * 50) > 0); const L = off ? 0 : 1; const sp = lerp(1, 0, br); const [sx, sy] = shake(t, .1, .7, 18);
  const cam: Cam2 = { z: lerp(1.0, 1.08, t / 3.5), y: 60 };
  const seat = 1500, floor = 1720;
  return <Box t={t} id="mt" sh={[sx, sy]}>
    <Layer cam={cam} p={1}>
      <rect x={-100} y={300} width={1280} height={1500} fill={L ? '#c9ccd0' : '#2a2c34'} />
      <rect x={-100} y={300} width={1280} height={110} fill={L ? '#e8eaec' : '#1a1c22'} /><rect x={-100} y={400} width={1280} height={8} fill={L ? '#fffbe8' : '#22242a'} />
      {/* схема 1-й линии над окнами */}
      <rect x={30} y={450} width={1020} height={90} rx={8} fill={L ? '#f4f6f8' : '#24262c'} /><line x1={70} y1={480} x2={1010} y2={480} stroke="#d8262a" strokeWidth={8} opacity={L ? 1 : .35} />
      {STATIONS.map((n, i) => { const x = 70 + i * 117.5; const cur = n === 'Байқоңыр'; return <g key={n} opacity={L ? 1 : .35}><circle cx={x} cy={480} r={cur ? 13 : 9} fill={cur ? '#d8262a' : '#fff'} stroke="#d8262a" strokeWidth={4} />
        <text x={x} y={522} textAnchor="middle" fontFamily="Int" fontWeight={cur ? 800 : 600} fontSize={cur ? 17 : 13} fill="#1a1c22">{n}</text></g>; })}
      {/* окна: тоннель несётся, на тормозе встаёт */}
      {[0, 1, 2].map(i => { const wx = 60 + i * 340; return <g key={i}><rect x={wx} y={580} width={280} height={330} rx={30} fill="#06070a" />
        <g clipPath={`url(#mw${i})`}><defs><clipPath id={`mw${i}`}><rect x={wx} y={580} width={280} height={330} rx={30} /></clipPath></defs>
          {[0, 1, 2, 3].map(k => <line key={k} x1={wx - 400} x2={wx + 700} y1={640 + k * 22} y2={640 + k * 22} stroke="#2a2a2e" strokeWidth={5} />)}
          {Array.from({ length: 4 }, (_, k) => { const x = wx + ((k * 300 - t * 2600 * sp - br * 300) % 1200 + 1200) % 1200 - 400; return <rect key={k} x={x} y={600} width={14} height={300} fill="#3a3a40" />; })}
          {L > 0 && <rect x={wx} y={580} width={280} height={330} fill="#fff" opacity={.06} />}</g>
        <rect x={wx} y={580} width={280} height={330} rx={30} fill="none" stroke={L ? '#9aa0a8' : '#3a3c44'} strokeWidth={10} /></g>; })}
      {/* сиденья и поручни */}
      <rect x={-100} y={seat - 100} width={1280} height={90} rx={20} fill={L ? '#2a5aa8' : '#16264a'} /><rect x={-100} y={seat - 10} width={1280} height={40} rx={10} fill={L ? '#1e4a8a' : '#101c38'} />
      <rect x={-100} y={seat + 30} width={1280} height={floor - seat - 30} fill={L ? '#a8acb2' : '#1e2026'} />
      <rect x={-100} y={floor} width={1280} height={300} fill={L ? '#6a6e76' : '#121318'} />{Array.from({ length: 12 }, (_, i) => <line key={i} x1={-100 + i * 120} y1={floor} x2={-160 + i * 120} y2={floor + 300} stroke="#000" strokeOpacity={.15} />)}
      {[180, 540, 900].map(x => <rect key={x} x={x - 8} y={300} width={16} height={floor - 300} fill={L ? '#d8dce2' : '#3a3c44'} />)}
      <rect x={-100} y={1000} width={1280} height={14} fill={L ? '#d8dce2' : '#3a3c44'} />
      {/* пассажиры: сидят, стоят у поручня; на тормозе качает по ходу */}
      {([['babu', 140, 1], ['g2', 300, -1], ['dad', 880, 1], ['g4', 1010, -1]] as const).map(([w, x, d], i) => <Fig key={w} who={w as any} x={x + lurch * 40} y={floor + 100} s={.52} t={t} lean={lurch * 16} dark={L ? .25 : .85} seed={i + 30} expr={lurch > .3 ? 'shock' : 'neutral'} look={[lurch * .4, 0]}
        arms={[{ hand: [d * 40, -260], pose: 'fist', hint: [d, .3] }, { hand: [-d * 90, 540], pose: 'relaxed' }]} phone={(off && i % 2 === 0 ? 1 : 0) as any} />)}
      {([['c1', 400, -1], ['wash', 760, 1]] as const).map(([w, x, d], i) => <Fig key={w} who={w as any} x={x + lurch * 50} y={floor + 140} s={.6} t={t} lean={lurch * 18} dark={L ? .2 : .85} seed={i + 40} expr={lurch > .3 ? 'shock' : 'neutral'}
        arms={[{ hand: [d * 40, -260], pose: 'fist', hint: [d, .3] }, { hand: [-d * 90, 540], pose: 'relaxed' }]} phone={(off ? -d : 0) as any} />)}
      <Fig who="alish" x={560 + lurch * 40} y={floor + 220} s={.72} t={t} lean={lurch * 16} dark={L ? .2 : .8} seed={2} expr={off ? 'focus' : 'neutral'} look={[lurch * .5 - .1, 0]}
        arms={[{ hand: [-60, 380], pose: 'fist', hint: [-1, .5] }, { hand: [60, -280], pose: 'fist', hint: [1, .3] }]} />
      {off && <rect x={-100} y={300} width={1280} height={1800} fill="#000" opacity={.35} />}
    </Layer>
    {t > 1.5 && t < 1.95 && <rect width={1080} height={1920} fill="#fff" opacity={Math.sin(t * 60) > 0 ? .08 : 0} />}
  </Box>; };

// ── ТОННЕЛЬ в разрезе: свет гаснет весь, загораются телефоны, люди цепочкой идут по путям; Нурсултан впереди, рука в кармане ──
export const Tunnel3: React.FC<ShotP> = ({ t }) => { const dark = t > .7; const cam: Cam2 = { x: lerp(-60, 260, ease(t, 1.2, 5.2)), z: 1.05 };
  const ph = (i: number) => t > 1 + i * .25; const rail = 1560;
  return <Box t={t} id="tn">
    <Layer cam={cam} p={.9}>
      <rect x={-600} y={300} width={2400} height={1500} fill="#1a1b20" />
      <path d="M-600,420 Q540,250 1800,420 L1800,300 L-600,300Z" fill="#0c0d10" />
      {Array.from({ length: 22 }, (_, i) => <g key={i}><rect x={-600 + i * 120} y={300} width={6} height={1260} fill="#0c0d10" opacity={.8} />{[0, 1, 2, 3].map(k => <circle key={k} cx={-597 + i * 120} cy={500 + k * 300} r={5} fill="#2a2b30" />)}</g>)}
      {[0, 1, 2, 3, 4].map(k => <path key={k} d={`M-600,${700 + k * 26} Q540,${716 + k * 26} 1800,${700 + k * 26}`} stroke="#0a0a0c" strokeWidth={9 - k} fill="none" />)}
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-560 + i * 210} y={690} width={10} height={140} fill="#2a2b30" />)}
      {!dark && [0, 1, 2, 3].map(i => <g key={i}><rect x={-400 + i * 600} y={560} width={60} height={30} rx={6} fill="#ffe0a0" /><circle cx={-370 + i * 600} cy={575} r={200} fill="url(#fWarm)" opacity={.6} /></g>)}
      <rect x={-600} y={rail} width={2400} height={300} fill="#141417" />{Array.from({ length: 40 }, (_, i) => <rect key={i} x={-600 + i * 62} y={rail + 26} width={40} height={16} fill="#2a2420" />)}
      <rect x={-600} y={rail + 10} width={2400} height={12} fill="#5a5a60" /><rect x={-600} y={rail + 50} width={2400} height={10} fill="#4a4a50" /><rect x={-600} y={rail - 40} width={2400} height={14} fill="#3a3a40" />
      {/* хвост поезда слева: последний вагон стоит, торцевая дверь открыта */}
      <rect x={-640} y={820} width={600} height={720} rx={30} fill="#b8bcc2" /><rect x={-640} y={1080} width={600} height={30} fill="#2a5aa8" /><rect x={-170} y={900} width={110} height={600} fill="#06070a" stroke="#6a6e76" strokeWidth={6} />
      {[-560, -420].map(x => <rect key={x} x={x} y={900} width={110} height={150} rx={12} fill="#06070a" />)}
      {dark && <rect x={-600} y={300} width={2400} height={1500} fill="#000" opacity={.55} />}
      {(['dad', 'g4', 'c1', 'babu', 'g2', 'alish'] as const).map((w, i) => { const x = lerp(-60, 860, clamp((t - 1.1) / 4.2)) + i * 180 - 200 + (w === 'alish' ? 120 : 0); const lit = ph(i);
        return <g key={w}>{lit && <ellipse cx={x + 100} cy={rail + 20} rx={150} ry={22} fill="url(#fCold)" opacity={.5} />}<Fig who={w} x={x} y={rail - 26} s={w === 'alish' ? .62 : .52} t={t} m={t > 1.1 ? 'walk' : 'idle'} yaw={80} phone={lit && w !== 'alish' ? 1 : 0} torch={lit && w === 'alish' ? 0 : 0} dark={lit ? .55 : .9} seed={i + 3}
          expr={w === 'alish' ? 'focus' : 'worried'} look={[.6, .1]} arms={w === 'alish' ? [{ hand: [-80, 430], pose: 'fist', hint: [-1, .5] }, { hand: [150, 160], pose: 'phone_grip', item: 'phone', itemOn: lit ? 1 : 0, hint: [1, .4], glow: '#dff0ff' }] : undefined} /></g>; })}
    </Layer>
    {t > .55 && t < .75 && <rect width={1080} height={1920} fill="#000" opacity={.6} />}
  </Box>; };

// ── ПОДЪЕЗД: лестница в разрезе (марш вниз влево, площадка, марш вниз вправо); соседи со свечами; женщина трясёт телефоном ──
const Flight: React.FC<{ x0: number; y0: number; x1: number; y1: number; n?: number; near?: boolean; rail?: boolean }> = ({ x0, y0, x1, y1, n = 10, near, rail }) => { const dx = (x1 - x0) / n, dy = (y1 - y0) / n;
  const saw = Array.from({ length: n }, (_, i) => `L${x0 + dx * i},${y0 + dy * (i + 1)} L${x0 + dx * (i + 1)},${y0 + dy * (i + 1)}`).join(' ');
  return <g><path d={`M${x0},${y0} ${saw} L${x1},${y1 + 90} L${x0},${y0 + 90}Z`} fill={near ? '#6a6660' : '#605c56'} /><path d={`M${x0},${y0 + 90} L${x1},${y1 + 90}`} stroke="#3a3834" strokeWidth={10} /><path d={`M${x0},${y0} ${saw}`} stroke="#8a8680" strokeWidth={4} fill="none" />
    {(near || rail) && <g>{Array.from({ length: n + 1 }, (_, i) => <rect key={i} x={x0 + dx * i - 3} y={y0 + dy * i - 150} width={6} height={150} fill="#2a2a2e" />)}<path d={`M${x0},${y0 - 150} L${x1},${y1 - 150}`} stroke="#6a3a1a" strokeWidth={16} strokeLinecap="round" /></g>}</g>; };
const Door: React.FC<{ x: number; y: number; no: string; open?: number; c?: string }> = ({ x, y, no, open = 0, c = '#5a2a1a' }) => <g>
  <rect x={x} y={y - 300} width={150} height={300} fill="#120c08" /><rect x={x} y={y - 300} width={150 * (1 - open * .7)} height={300} fill={c} />
  {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={x + 20 + (i % 3) * 50 * (1 - open * .7)} cy={y - 270 + Math.floor(i / 3) * 70} r={4} fill="#c8a060" opacity={.7} />)}
  <rect x={x + 40} y={y - 330} width={70} height={24} rx={3} fill="#e8e0d0" /><text x={x + 75} y={y - 312} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={18} fill="#2a2a30">{no}</text></g>;
export const Stairs3: React.FC<ShotP> = ({ t, T }) => { const ws = vo('ws', T, t); const cam: Cam2 = { y: lerp(-300, 260, ease(t, 0, 5.6)), z: 1.18, x: lerp(80, -40, t / 5.6) };
  const walk = (i: number) => { const k = clamp((t - i * .6) / 3.8); return k < .55 ? { x: lerp(960, 380, k / .55), y: lerp(880, 1300, k / .55) } : { x: lerp(380, 820, (k - .55) / .45), y: lerp(1300, 1720, (k - .55) / .45) }; };
  return <Box t={t} id="st">
    <Layer cam={cam} p={1}>
      <rect x={-100} y={0} width={1280} height={2400} fill="#d8d2c0" /><rect x={-100} y={0} width={1280} height={2400} filter="url(#fNoise)" opacity={.6} />
      {[880, 1300, 1720].map(y => <rect key={y} x={-100} y={y - 260} width={1280} height={260} fill="#2e5a4a" />)}{[880, 1300, 1720].map(y => <rect key={'b' + y} x={-100} y={y - 264} width={1280} height={6} fill="#1e3a30" />)}
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${hash(i) * 1000},${200 + hash(i + 3) * 1700} l40,-10 l20,30 l-50,6z`} fill="#a8a290" opacity={.6} />)}
      {/* окно на площадке: луна, тёмный двор */}
      <rect x={420} y={420} width={260} height={320} fill="#0c1430" stroke="#c8c2b0" strokeWidth={14} /><line x1={550} y1={420} x2={550} y2={740} stroke="#c8c2b0" strokeWidth={8} /><circle cx={620} cy={500} r={22} fill="#dfe4f0" opacity={.8} />
      <path d="M420,420 L680,740" stroke="#fff" strokeOpacity={.05} strokeWidth={60} />
      <Door x={820} y={880} no="12" /><Door x={60} y={1300} no="8" open={1} c="#3a2418" /><Door x={880} y={1720} no="4" open={ease(t, ws - 1, ws - .5)} />
      {/* почтовые ящики внизу */}
      <rect x={250} y={1500} width={300} height={140} fill="#2a5a9a" />{Array.from({ length: 10 }, (_, i) => <rect key={i} x={260 + (i % 5) * 58} y={1510 + Math.floor(i / 5) * 66} width={50} height={56} fill="#3a6aaa" stroke="#1a3a6a" strokeWidth={3} />)}
      <Flight x0={1080} y0={880} x1={420} y1={1300} rail /><rect x={-100} y={1300} width={520} height={90} fill="#5a5650" /><Flight x0={420} y0={1300} x1={1080} y1={1720} near /><rect x={-100} y={1720} width={1280} height={600} fill="#5a5650" />
      <rect x={-100} y={880} width={1180} height={0} />
      {/* сосед со свечой у 8-й квартиры */}
      <Fig who="dad" x={250} y={1300} s={.42} t={t} dark={.6} seed={7} expr="worried" look={[.4, 0]} rim="rimLit" arms={[{ hand: [80, 300], pose: 'fist', hint: [1, .5], item: <g><rect x={-10} y={-90} width={20} height={80} fill="#f4ecd8" /><path d="M0,-90 q-8,-14 0,-30 q8,16 0,30" fill="#ffd27a" /></g> }, { hand: [-90, 540], pose: 'relaxed' }]} />
      <circle cx={290} cy={1060} r={240} fill="url(#fWarm)" opacity={.7} />
      {/* женщина у 4-й: трясёт телефоном */}
      {t > ws - 1 && <Fig who="mama" x={960} y={1720} s={.46} t={t} dark={.55} seed={8} talk={tk('woman', T)} expr="worried" look={[-.5, 0]} arms={[{ hand: [-160 + Math.sin(t * 22) * 20, 150], pose: 'phone_grip', item: 'phone', itemOn: 1, hint: [-1, .4], glow: '#dff0ff' }, { hand: [90, 540], pose: 'relaxed' }]} />}
      {(['alik', 'dias', 'beka', 'alish'] as const).map((w, i) => { const p = walk(i); return <Fig key={w} who={w} x={p.x} y={p.y + 8} s={.5} t={t} walk={1} torch={w === 'alik' ? 1 : 0} phone={w === 'beka' ? -1 : 0} outfit={w === 'dias' ? 'jacket' : undefined} seed={i} dark={.55}
        look={[p.x > 600 ? -.4 : .4, .3]} back={false} expr={w === 'alish' ? 'focus' : 'worried'} />; })}
      <rect x={-100} y={0} width={1280} height={2400} fill="#0a0c18" opacity={.3} />
      <circle cx={walk(0).x + 100} cy={walk(0).y - 200} r={420} fill="url(#fCold)" opacity={.45} style={{ mixBlendMode: 'screen' } as any} />
    </Layer>
  </Box>; };
