// Сезон 2 «МиСайд»: Мита в стиле сериала (плоский вектор, мягкий свет) по образу из игры:
// тёмно-синие длинные волосы с прядями у лица, красный ободок, заколки, красный свитер с полосами на рукавах,
// красный чокер с бантом, синяя юбка в складку, красные гольфы выше колена. Начало координат — между ступнями, s=1 ≈ 720 px.
import React from 'react';
import { clamp } from '../anim';
import { blink } from '../anim';

export type MitaExpr = 'cute' | 'happy' | 'creepy' | 'crazy' | 'shock' | 'pout';
export type MitaPose = 'down' | 'wave' | 'pray' | 'behind' | 'beckon' | 'reach' | 'point';
type A = [number, number];
const POSE: Record<MitaPose, { L: A; R: A }> = {
  down: { L: [-.12, -.05], R: [.12, .05] },
  wave: { L: [-.12, -.05], R: [2.5, 3.0] },
  pray: { L: [.3, 2.75], R: [-.3, -2.75] },
  behind: { L: [.18, .5], R: [-.18, -.5] },
  beckon: { L: [-.12, -.05], R: [.35, 2.6] },
  reach: { L: [-1.45, -1.6], R: [1.45, 1.6] },
  point: { L: [-.12, -.05], R: [1.35, 1.5] },
};
const pt = (x: number, y: number, a: number, l: number): [number, number] => [x + Math.sin(a) * l, y + Math.cos(a) * l];
const HAIR = '#26306e', HAIR2 = '#3a4aa8', HAIRD = '#141a44', SKIN = '#fbe1d2', SKIND = '#eec0aa', RED = '#d4363a', REDD = '#9c2026', BLUE = '#3552a8', BLUED = '#233a80';

export const Mita: React.FC<{ x: number; y: number; s?: number; t: number; expr?: MitaExpr; pose?: MitaPose; mouth?: number; knife?: boolean;
  look?: [number, number]; tilt?: number; flip?: boolean; dark?: number; blush?: number }> =
  ({ x, y, s = 1, t, expr = 'cute', pose = 'down', mouth = 0, knife = false, look = [0, 0], tilt = 0, flip = false, dark = 0, blush = .6 }) => {
  const P = POSE[pose], br = Math.sin(t * 1.8) * 3, sw = Math.sin(t * 1.2) * 4;
  const wv = pose === 'wave' ? Math.sin(t * 9) * .25 : 0, bk = pose === 'beckon' ? Math.sin(t * 6) * .3 : 0;
  const HY = -566 + br; // центр головы (голова ×1.32 — пропорции как у Бобика)
  const arm = (sd: number, front: boolean) => {
    const [a1, a2] = sd < 0 ? P.L : P.R; const sh: [number, number] = [sd * 60, -428 + br];
    const el = pt(sh[0], sh[1], a1 + (sd > 0 ? wv * .3 : 0), 98), hd = pt(el[0], el[1], a2 + (sd > 0 ? wv + bk : 0), 90);
    const behind = pose === 'behind'; if (behind === front) return null;
    const seg = (p: [number, number], q: [number, number], w1: number, w2: number, c: string) => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d;
      return <><path d={`M${p[0] + nx * w1 / 2},${p[1] + ny * w1 / 2} L${q[0] + nx * w2 / 2},${q[1] + ny * w2 / 2} L${q[0] - nx * w2 / 2},${q[1] - ny * w2 / 2} L${p[0] - nx * w1 / 2},${p[1] - ny * w1 / 2} Z`} fill={c} />
        <circle cx={q[0]} cy={q[1]} r={w2 / 2} fill={c} /><circle cx={p[0]} cy={p[1]} r={w1 / 2} fill={c} /></>; };
    // полосы на рукаве (две тёмные пары у локтя и у манжеты)
    const band = (p: [number, number], q: [number, number], k: number) => { const m: [number, number] = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d * 22, ny = (q[0] - p[0]) / d * 22;
      return <path d={`M${m[0] + nx},${m[1] + ny} L${m[0] - nx},${m[1] - ny}`} stroke="#ee8a80" strokeWidth={6} strokeLinecap="round" />; };
    return (<g key={`${sd}${front}`}>{seg(sh, el, 38, 34, RED)}{seg(el, hd, 34, 38, RED)}{band(el, hd, .62)}{band(el, hd, .74)}
      <circle cx={hd[0]} cy={hd[1] + 4} r={19} fill={SKIN} /><path d={`M${hd[0] - 10},${hd[1] + 12} q10,10 20,0`} stroke={SKIND} strokeWidth={4} fill="none" />
      {knife && sd > 0 && <g transform={`translate(${hd[0]},${hd[1]}) rotate(${-20})`}><rect x={-7} y={-6} width={14} height={46} rx={4} fill="#3a2a22" />
        <path d="M-9,40 L9,40 L5,150 Q0,170 -6,150 Z" fill="#dfe6ee" /><path d="M2,44 L4,148" stroke="#fff" strokeWidth={3} opacity={.8} /></g>}
    </g>); };
  const lid = clamp(Math.max(expr === 'creepy' ? .42 : expr === 'shock' ? 0 : .22, 1 - blink(t, 33)));
  const eye = (sd: number) => {
    const cx = sd * 40, cy = 8, id = `mE${sd}${expr}`; const iris = expr === 'crazy' ? 'url(#mIrisR)' : 'url(#mIris)';
    if (expr === 'happy') return <path key={sd} d={`M${cx - 26},${cy + 6} Q${cx},${cy - 22} ${cx + 26},${cy + 6}`} stroke={HAIRD} strokeWidth={7} fill="none" strokeLinecap="round" />;
    const rIr = expr === 'shock' ? 15 : expr === 'creepy' || expr === 'crazy' ? 12 : 23, pup = expr === 'creepy' || expr === 'crazy' ? 4 : 10;
    const shape = `M${cx - 31},${cy - 2} Q${cx - 2},${cy - 34} ${cx + 31},${cy - 4} Q${cx + 30},${cy + 26} ${cx},${cy + 30} Q${cx - 30},${cy + 26} ${cx - 31},${cy - 2} Z`;
    return (<g key={sd}><clipPath id={id}><path d={shape} /></clipPath><path d={shape} fill="#fffaf6" />
      <g clipPath={`url(#${id})`}><ellipse cx={cx + look[0] * 10} cy={cy + 2 + look[1] * 8} rx={rIr} ry={rIr * 1.25} fill={iris} />
        <ellipse cx={cx + look[0] * 10} cy={cy + 6 + look[1] * 8} rx={pup * .8} ry={pup * 1.2} fill="#140c34" />
        {expr !== 'creepy' && expr !== 'crazy' && <><circle cx={cx - 7} cy={cy - 9} r={7} fill="#fff" /><circle cx={cx + 8} cy={cy + 12} r={3.5} fill="#fff" opacity={.85} /></>}
        <rect x={cx - 34} y={cy - 38} width={68} height={66 * lid} fill={SKIN} /></g>
      {/* верхнее веко: мягкая дуга, внешний уголок опущен (как у Миты) */}
      <path d={`M${cx - sd * 31},${cy - 4} Q${cx - sd * 4},${cy - 36 + lid * 34} ${cx + sd * 32},${cy + 2}`} stroke={HAIRD} strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d={`M${cx + sd * 30},${cy} l${sd * 9},7`} stroke={HAIRD} strokeWidth={4} strokeLinecap="round" />
      <path d={`M${cx - sd * 14},${cy + 28} Q${cx},${cy + 32} ${cx + sd * 18},${cy + 26}`} stroke="#c89aa8" strokeWidth={2.5} fill="none" />
      {/* тонкие мягкие брови */}
      <path d={expr === 'shock' ? `M${cx - 20},${cy - 56} Q${cx},${cy - 66} ${cx + 20},${cy - 56}` : expr === 'pout' ? `M${cx - sd * 20},${cy - 48} L${cx + sd * 18},${cy - 56}` : `M${cx - sd * 20},${cy - 50} Q${cx},${cy - 58} ${cx + sd * 22},${cy - 50}`} stroke={HAIR} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    </g>); };
  const m = clamp(mouth);
  const mouthEl = expr === 'creepy' || expr === 'crazy'
    ? <><path d={`M-34,52 Q0,${86 + m * 10} 34,52 Q0,60 -34,52 Z`} fill="#4a1020" /><path d="M-30,54 Q0,62 30,54 L28,60 Q0,68 -28,60 Z" fill="#fff" /><path d="M-18,58 l4,9 l4,-8 M10,58 l4,9 l4,-8" fill="#fff" /></>
    : expr === 'shock' ? <ellipse cx={0} cy={64} rx={9} ry={12} fill="#7a2a3a" />
    : expr === 'pout' ? <path d="M-10,64 Q0,58 10,64" stroke="#b04a5a" strokeWidth={4} fill="none" strokeLinecap="round" />
    : m > .08 ? <path d={`M-15,58 Q0,${56 + m * 4} 15,58 Q0,${66 + m * 16} -15,58 Z`} fill="#b03a4c" />
    : <path d="M-14,58 Q0,68 14,58" stroke="#b04a5a" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
  return (<g filter="url(#charLit)" transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <defs>
      <radialGradient id="mIris" cx=".5" cy=".85" r=".8"><stop offset="0" stopColor="#e4dcff" /><stop offset=".45" stopColor="#8a78e8" /><stop offset="1" stopColor="#3a2c8a" /></radialGradient>
      <radialGradient id="mIrisR" cx=".5" cy=".6"><stop offset="0" stopColor="#ffd0d0" /><stop offset=".5" stopColor="#ff2a3a" /><stop offset="1" stopColor="#6a0010" /></radialGradient>
      <linearGradient id="mHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={HAIR2} /><stop offset=".35" stopColor={HAIR} /><stop offset="1" stopColor={HAIRD} /></linearGradient>
      <linearGradient id="mSweater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e4484a" /><stop offset="1" stopColor="#b82a30" /></linearGradient>
      <linearGradient id="mSkirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4466c0" /><stop offset="1" stopColor={BLUED} /></linearGradient>
      <linearGradient id="mSock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d8383e" /><stop offset="1" stopColor="#8a1c22" /></linearGradient>
      <linearGradient id="mShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a0a2a" stopOpacity=".6" /><stop offset=".7" stopColor="#1a0a2a" stopOpacity=".35" /><stop offset="1" stopColor="#1a0a2a" stopOpacity="0" /></linearGradient>
    </defs>
    <ellipse cx={0} cy={4} rx={110} ry={16} fill="#000" opacity={.22} />
    <g transform={`rotate(${tilt} 0 -380)`}>
      {/* затылок (короткая масса за головой; длинные волосы — два низких хвоста спереди) */}
      <path d={`M-112,${HY - 50} C-150,${HY + 40} -130,${HY + 110} -96,${HY + 126} L96,${HY + 126} C130,${HY + 110} 150,${HY + 40} 112,${HY - 50} Z`} fill="url(#mHair)" />
      {arm(-1, false)}{arm(1, false)}
      {/* ноги: бедро → колено → икра → щиколотка; красные гольфы выше колена, туфли */}
      {[-1, 1].map(sd => { const L = (k: number) => [[sd * 34 - 23, -262], [sd * 30 - 17, -126], [sd * 30 - 18, -78], [sd * 28 - 12, -14]][k], R = (k: number) => [[sd * 34 + 23, -262], [sd * 30 + 17, -126], [sd * 30 + 19, -80], [sd * 28 + 12, -14]][k];
        const leg = (k0: number) => `M${L(k0)[0]},${L(k0)[1]} ${[1, 2, 3].filter(k => k > k0).map(k => `L${L(k)[0]},${L(k)[1]}`).join(' ')} L${R(3)[0]},${R(3)[1]} ${[2, 1, 0].filter(k => k >= k0).map(k => `L${R(k)[0]},${R(k)[1]}`).join(' ')} Z`;
        return <g key={sd}>
        <path d={leg(0)} fill={SKIN} />
        <path d={`M${sd * 32 - 20},-176 L${L(1)[0]},${L(1)[1]} L${L(2)[0]},${L(2)[1]} L${L(3)[0]},${L(3)[1]} L${R(3)[0]},${R(3)[1]} L${R(2)[0]},${R(2)[1]} L${R(1)[0]},${R(1)[1]} L${sd * 32 + 20},-176 Z`} fill="url(#mSock)" />
        <path d={`M${sd * 32 - 20},-170 L${sd * 32 + 20},-170 M${sd * 32 - 20},-156 L${sd * 32 + 20},-156`} stroke="#f6c8c0" strokeWidth={5} />
        <path d={`M${sd * 28 - 18},-4 Q${sd * 28},-26 ${sd * 28 + 20},-4 Q${sd * 28 + 24},6 ${sd * 28},6 Q${sd * 28 - 22},6 ${sd * 28 - 18},-4 Z`} fill="#3552a8" /><path d={`M${sd * 28 - 14},-14 L${sd * 28 + 14},-14`} stroke="#233a80" strokeWidth={5} />
      </g>; })}
      {/* юбка в складку */}
      <path d="M-62,-336 L62,-336 L112,-236 Q0,-224 -112,-236 Z" fill="url(#mSkirt)" />
      {[-80, -40, 0, 40, 80].map(px => <path key={px} d={`M${px * .55},-334 L${px},-238`} stroke={BLUED} strokeWidth={4} opacity={.8} />)}
      <path d="M-118,-240 Q0,-228 118,-240" stroke="#5a7ad8" strokeWidth={4} fill="none" />
      <rect x={-62} y={-342} width={124} height={20} rx={6} fill="#26408e" /><circle cx={0} cy={-332} r={8} fill="#dfe6ee" stroke="#8a9ab0" strokeWidth={2} />
      {/* свитер: широкий вырез (ключицы), шов буквой Y, две светлые полосы по низу; укороченный */}
      <path d={`M-66,${-438 + br} Q-78,-384 -60,-336 L60,-336 Q78,-384 66,${-438 + br} Q40,${-432 + br} 32,${-418 + br} Q0,${-398 + br} -32,${-418 + br} Q-40,${-432 + br} -66,${-438 + br} Z`} fill="url(#mSweater)" />
      <path d={`M-26,${-404 + br} L0,-376 L26,${-404 + br} M0,-376 L0,-340`} stroke="#ee7a72" strokeWidth={4} fill="none" opacity={.8} />
      <path d="M-66,-360 L66,-360 M-63,-348 L63,-348" stroke="#ee8a80" strokeWidth={5} />
      {/* шея и ключицы; чокер — красная лента, бант сбоку */}
      <path d={`M-19,${-480 + br} L-21,${-430 + br} Q-36,${-430 + br} -34,${-418 + br} Q0,${-400 + br} 34,${-418 + br} Q36,${-430 + br} 21,${-430 + br} L19,${-480 + br} Z`} fill={SKIN} />
      <path d={`M-30,${-422 + br} Q-14,${-418 + br} -4,${-424 + br} M30,${-422 + br} Q14,${-418 + br} 4,${-424 + br}`} stroke={SKIND} strokeWidth={3} fill="none" />
      <rect x={-21} y={-466 + br} width={42} height={12} rx={5} fill={RED} />
      <g transform={`translate(22,${-460 + br})`}><path d="M0,0 l18,-12 l2,22 Z M0,0 l-4,-16 l-12,10 Z" fill={RED} stroke={REDD} strokeWidth={2} /><circle cx={0} cy={0} r={5} fill={REDD} />
        <path d="M0,2 L10,34 L16,30 Z M0,2 L-4,32 L3,32 Z" fill={RED} /></g>
      {arm(-1, true)}{arm(1, true)}
      {knife && pose === 'behind' && <g transform="translate(88,-340) rotate(24)"><path d="M-8,0 L8,0 L5,120 Q0,140 -6,120 Z" fill="#dfe6ee" /><path d="M2,4 L4,118" stroke="#fff" strokeWidth={3} opacity={.8} /></g>}
      <g transform={`translate(0,${HY}) scale(1.32)`}>
        {/* лицо */}
        <path d="M-82,-10 C-86,-88 -44,-112 0,-112 C44,-112 86,-88 82,-10 C80,34 52,74 14,92 Q0,98 -14,92 C-52,74 -80,34 -82,-10 Z" fill={SKIN} />
        <path d="M-76,10 C-70,48 -46,76 -18,88" stroke={SKIND} strokeWidth={6} fill="none" opacity={.6} />
        {eye(-1)}{eye(1)}
        <path d="M-3,30 Q2,38 -4,44" stroke="#dca08e" strokeWidth={4} fill="none" strokeLinecap="round" />
        {mouthEl}
        <g opacity={expr === 'creepy' || expr === 'crazy' ? .25 : blush}><ellipse cx={-54} cy={38} rx={18} ry={9} fill="#ff8aa6" /><ellipse cx={54} cy={38} rx={18} ry={9} fill="#ff8aa6" />
          {[-1, 1].map(sd => <path key={sd} d={`M${sd * 54 - 10},34 l5,8 M${sd * 54},33 l5,8 M${sd * 54 + 10},34 l5,8`} stroke="#ff6a8a" strokeWidth={2.5} />)}</g>
        {/* тень на глазах у жуткой Миты */}
        {(expr === 'creepy' || expr === 'crazy') && <path d="M-92,-60 L92,-60 L90,34 Q0,40 -90,34 Z" fill="#2a1430" opacity={.5} />}
        {expr === 'crazy' && [-1, 1].map(sd => <circle key={sd} cx={sd * 38} cy={8} r={16} fill="#ff2a3a" opacity={.35} />)}
        {/* чёлка: лохматые острые пряди, пробор набок, пара прядей падает на лицо */}
        <path d="M-100,6 C-112,-100 -56,-140 4,-136 C64,-138 112,-96 100,6 C96,-24 88,-40 76,-46 L66,-12 C60,-30 52,-40 42,-46 L26,-8 C22,-28 14,-40 4,-48 L-14,-14 C-16,-32 -24,-42 -34,-48 L-52,-6 C-56,-28 -64,-40 -76,-46 C-88,-30 -96,-14 -100,6 Z" fill="url(#mHair)" />
        <path d="M-40,-50 C-34,-30 -30,-14 -34,2 L-26,-18 C-26,-30 -30,-42 -32,-50 Z" fill={HAIR} />
        <path d="M50,-48 C58,-28 60,-12 58,4 L50,-14 C50,-28 48,-40 44,-48 Z" fill={HAIR} />
        <path d="M-58,-110 Q-14,-128 34,-118" stroke="#6a7ae0" strokeWidth={8} fill="none" opacity={.6} strokeLinecap="round" />
        {/* тонкие пряди у лица до подбородка */}
        {[-1, 1].map(sd => <path key={sd} d={`M${sd * 86},-40 C${sd * 98},10 ${sd * 94},60 ${sd * 84},110 L${sd * 74},104 C${sd * 82},60 ${sd * 84},10 ${sd * 74},-40 Z`} fill="url(#mHair)" />)}
        {/* два низких хвоста: из-за ушей, голубые резинки-цветы, лежат спереди на плечах до талии */}
        {[-1, 1].map(sd => <g key={'tw' + sd}>
          <path d={`M${sd * 96},40 C${sd * 146},80 ${sd * (136 + sw)},130 ${sd * (118 + sw)},190 C${sd * (112 + sw)},208 ${sd * (100 + sw)},220 ${sd * (90 + sw)},226 C${sd * (96 + sw)},190 ${sd * 100},120 ${sd * 76},50 Z`} fill="url(#mHair)" />
          <path d={`M${sd * 108},60 C${sd * 126},110 ${sd * (120 + sw)},160 ${sd * (106 + sw)},205`} stroke="#4a5ab8" strokeWidth={4} fill="none" opacity={.7} />
          {[0, 1, 2, 3, 4].map(k => <circle key={k} cx={sd * 100 + Math.cos(k * 1.26) * 12} cy={58 + Math.sin(k * 1.26) * 11} r={8.5} fill="#a8d8ff" stroke="#6aa8e0" strokeWidth={2} />)}
        </g>)}
        {/* ободок и заколки */}
        <path d="M-98,-58 Q0,-152 98,-58" stroke={RED} strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d="M-90,-70 Q0,-148 90,-70" stroke="#ff8a7a" strokeWidth={3} fill="none" opacity={.7} />
        <path d="M-78,-50 L-50,-70 M-80,-36 L-52,-56" stroke="#e8483a" strokeWidth={8} strokeLinecap="round" /><path d="M-74,-54 L-56,-66" stroke="#ffb0a0" strokeWidth={2.5} />
      </g>
    </g>
  </g>); };
