// Сезон 2 «МиСайд»: Мита v3 (2026-12-19) — по 3D-модели игры (Sketchfab, вид спереди) и кадрам трейлера, в стиле сериала.
// Отзыв: «Мита огромная, толще Бобика, голова особенно; в игре милее, сексуальнее, причёска другая».
// Пропорции модели: ~5,3 головы в рост, голова маленькая, длинные ноги, узкая талия, укороченный свитер, пышная юбка.
// Масштаб: s=1 → рост 760 (Бобик 740), ширина головы с волосами ≈ 120 (у Бобика ≈ 270), плечи ≈ 130 (у Бобика ≈ 290).
// Начало координат — между ступнями.
import React from 'react';
import { clamp, blink } from '../anim';

export const MITA_DIM = { height: 790, headW: 124, shoulderW: 132 }; // для автопроверки пропорций (scripts/s2-propcheck.mjs)
export type MitaExpr = 'cute' | 'happy' | 'creepy' | 'crazy' | 'shock' | 'pout' | 'shy';
export type MitaPose = 'down' | 'wave' | 'pray' | 'behind' | 'beckon' | 'reach' | 'point' | 'hip';
type A = [number, number];
const POSE: Record<MitaPose, { L: A; R: A }> = {
  down: { L: [-.1, -.04], R: [.1, .04] },
  wave: { L: [-.1, -.04], R: [2.55, 3.05] },
  pray: { L: [.26, 2.86], R: [-.26, -2.86] },
  behind: { L: [.2, .45], R: [-.2, -.45] },
  beckon: { L: [-.1, -.04], R: [.38, 2.6] },
  reach: { L: [-1.42, -1.55], R: [1.42, 1.55] },
  point: { L: [-.1, -.04], R: [1.35, 1.48] },
  hip: { L: [-.5, 1.45], R: [.1, .04] },
};
const pt = (x: number, y: number, a: number, l: number): [number, number] => [x + Math.sin(a) * l, y + Math.cos(a) * l];
const HAIR = '#2b3478', HAIRL = '#4656b8', HAIRD = '#161c4a', SKIN = '#fde6d8', SKIN2 = '#f3cdbb', SKIND = '#e2ad98',
  RED = '#d8423e', RED2 = '#b02c30', REDL = '#f07a6c', BLUE = '#3d5cc0', BLUE2 = '#2a4296', BLUEL = '#7a98ec';

const seg = (p: [number, number], q: [number, number], w1: number, w2: number, c: string, k: string) => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d;
  return <g key={k}><path d={`M${p[0] + nx * w1 / 2},${p[1] + ny * w1 / 2} L${q[0] + nx * w2 / 2},${q[1] + ny * w2 / 2} L${q[0] - nx * w2 / 2},${q[1] - ny * w2 / 2} L${p[0] - nx * w1 / 2},${p[1] - ny * w1 / 2} Z`} fill={c} />
    <circle cx={q[0]} cy={q[1]} r={w2 / 2} fill={c} /><circle cx={p[0]} cy={p[1]} r={w1 / 2} fill={c} /></g>; };
const across = (p: [number, number], q: [number, number], k: number, w: number) => { const m = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const nx = -(q[1] - p[1]) / d * w / 2, ny = (q[0] - p[0]) / d * w / 2; return `M${m[0] + nx},${m[1] + ny} L${m[0] - nx},${m[1] - ny}`; };

export const Mita: React.FC<{ x: number; y: number; s?: number; t: number; expr?: MitaExpr; pose?: MitaPose; mouth?: number; knife?: boolean;
  look?: [number, number]; tilt?: number; flip?: boolean; blush?: number; headTilt?: number }> =
  ({ x, y, s = 1, t, expr = 'cute', pose = 'down', mouth = 0, knife = false, look = [0, 0], tilt = 0, flip = false, blush = .7, headTilt = 0 }) => {
  const P = POSE[pose], br = Math.sin(t * 1.8) * 2, sw = Math.sin(t * 1.2) * 3;
  const wv = pose === 'wave' ? Math.sin(t * 9) * .25 : 0, bk = pose === 'beckon' ? Math.sin(t * 6) * .3 : 0;
  const HX = 0, HY = -676 + br, HS = .56; // голова: центр лица, масштаб (лицо рисуется в единицах ~±85)
  const dark = expr === 'creepy' || expr === 'crazy';

  // ── руки: пышный рукав, манжета-резинка с двумя светлыми полосами, кисть с пальцами ──
  const arm = (sd: number, front: boolean) => {
    const behind = pose === 'behind'; if (behind === front) return null;
    const [a1, a2] = sd < 0 ? P.L : P.R; const sh: [number, number] = [sd * 54, -586 + br];
    const el = pt(sh[0], sh[1], a1 + (sd > 0 ? wv * .3 : 0), 104), hd = pt(el[0], el[1], a2 + (sd > 0 ? wv + bk : 0), 100);
    const cuff = pt(el[0], el[1], a2 + (sd > 0 ? wv + bk : 0), 78);
    return (<g key={`${sd}${front}`}>
      {seg(sh, el, 34, 32, RED, 'u')}{seg(el, cuff, 32, 40, RED, 'f')}
      <path d={across(sh, el, .5, 4)} stroke={RED2} strokeWidth={0} />
      {seg(el, cuff, 8, 10, RED2, 'fs')}{/* складка рукава */}
      <path d={across(el, cuff, .62, 38)} stroke={REDL} strokeWidth={4} strokeLinecap="round" /><path d={across(el, cuff, .78, 39)} stroke={REDL} strokeWidth={4} strokeLinecap="round" />
      {seg(cuff, pt(cuff[0], cuff[1], Math.atan2(hd[0] - el[0], hd[1] - el[1]), 10), 34, 28, RED2, 'c')}
      <g transform={`translate(${hd[0]},${hd[1]}) rotate(${-Math.atan2(hd[0] - el[0], hd[1] - el[1]) * 57.3})`}>
        <path d="M-9,-6 Q-12,10 -7,20 L-3,26 Q0,29 3,26 L7,20 Q12,10 9,-6 Z" fill={SKIN} />
        <path d="M-4,12 L-4,24 M0,13 L0,27 M4,12 L4,24" stroke={SKIND} strokeWidth={1.6} />
        <path d={`M${sd > 0 ? 9 : -9},0 q${sd * 6},8 ${sd * 2},14`} stroke={SKIN} strokeWidth={6} strokeLinecap="round" />
        {knife && sd > 0 && <g transform="translate(0,20)"><rect x={-4} y={-4} width={8} height={28} rx={3} fill="#3a2a22" /><path d="M-5,24 L5,24 L3,92 Q0,104 -4,92 Z" fill="#e4eaf2" /><path d="M1,28 L2,90" stroke="#fff" strokeWidth={2} /></g>}
      </g></g>); };

  // ── глаза: крупные, мягкие, внешний уголок опущен; ирис лилово-синий, светлый низ, 2 блика ──
  const lid = clamp(Math.max(expr === 'creepy' ? .45 : expr === 'shy' ? .38 : expr === 'shock' ? 0 : .18, 1 - blink(t, 33)));
  const eye = (sd: number) => {
    const cx = sd * 37, cy = 10, id = `mE${sd}${expr}`;
    if (expr === 'happy') return <g key={sd}><path d={`M${cx - 26},${cy + 6} Q${cx},${cy - 20} ${cx + 26},${cy + 6}`} stroke={HAIRD} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={`M${cx + sd * 24},${cy + 4} l${sd * 8},6`} stroke={HAIRD} strokeWidth={4} strokeLinecap="round" /></g>;
    const rI = expr === 'shock' ? 14 : dark ? 13 : 21, pup = dark ? 3.5 : 8, ix = cx + look[0] * 8, iy = cy + 4 + look[1] * 6;
    const shape = `M${cx - sd * 29},${cy - 4} Q${cx - sd * 4},${cy - 32} ${cx + sd * 30},${cy - 2} Q${cx + sd * 30},${cy + 24} ${cx + sd * 2},${cy + 30} Q${cx - sd * 26},${cy + 26} ${cx - sd * 29},${cy - 4} Z`;
    return (<g key={sd}><clipPath id={id}><path d={shape} /></clipPath><path d={shape} fill="#fffaf8" />
      <g clipPath={`url(#${id})`}>
        <ellipse cx={ix} cy={iy} rx={rI} ry={rI * 1.22} fill={expr === 'crazy' ? 'url(#mIrisR)' : 'url(#mIris)'} />
        <ellipse cx={ix} cy={iy - rI * .55} rx={rI * .95} ry={rI * .5} fill="#1a1440" opacity={.45} />{/* тень века на ирисе */}
        <ellipse cx={ix} cy={iy + 2} rx={pup * .75} ry={pup * 1.15} fill="#120a30" />
        <ellipse cx={ix} cy={iy + rI * .62} rx={rI * .6} ry={rI * .28} fill="#d8ccff" opacity={dark ? .15 : .55} />
        {!dark && <><ellipse cx={ix - 7} cy={iy - 9} rx={6.5} ry={8} fill="#fff" /><circle cx={ix + 8} cy={iy + 9} r={3.2} fill="#fff" opacity={.9} /></>}
        <rect x={cx - 34} y={cy - 36} width={68} height={62 * lid} fill={SKIN} /></g>
      {/* верхнее веко с ресницами и стрелкой вниз у внешнего уголка */}
      <path d={`M${cx - sd * 30},${cy - 2} Q${cx - sd * 4},${cy - 34 + lid * 32} ${cx + sd * 31},${cy}`} stroke={HAIRD} strokeWidth={6.5} fill="none" strokeLinecap="round" />
      <path d={`M${cx + sd * 30},${cy} l${sd * 9},8 M${cx + sd * 24},${cy - 10 + lid * 10} l${sd * 10},-4`} stroke={HAIRD} strokeWidth={3.5} strokeLinecap="round" />
      <path d={`M${cx - sd * 22},${cy - 30} Q${cx},${cy - 40} ${cx + sd * 24},${cy - 26}`} stroke={SKIND} strokeWidth={2} fill="none" opacity={.8} />{/* складка века */}
      <path d={`M${cx - sd * 8},${cy + 30} Q${cx + sd * 10},${cy + 30} ${cx + sd * 24},${cy + 22}`} stroke="#b88a9a" strokeWidth={2.4} fill="none" />{/* нижние ресницы */}
      {/* тонкие брови, «домиком» — мягкое лицо */}
      <path d={expr === 'shock' ? `M${cx - 18},${cy - 58} Q${cx},${cy - 66} ${cx + 18},${cy - 56}` : expr === 'pout' ? `M${cx - sd * 18},${cy - 44} L${cx + sd * 18},${cy - 52}`
        : dark ? `M${cx - sd * 18},${cy - 50} Q${cx},${cy - 52} ${cx + sd * 20},${cy - 44}` : `M${cx - sd * 18},${cy - 54} Q${cx - sd * 2},${cy - 58} ${cx + sd * 20},${cy - 48}`} stroke={HAIR} strokeWidth={3.2} fill="none" strokeLinecap="round" />
    </g>); };
  const m = clamp(mouth);
  const mouthEl = dark
    ? <><path d={`M-26,56 Q0,${80 + m * 8} 26,56 Q0,62 -26,56 Z`} fill="#4a1020" /><path d="M-22,57 Q0,63 22,57 L20,62 Q0,68 -20,62 Z" fill="#fff" /><path d="M-14,60 l3,7 l3,-6 M8,60 l3,7 l3,-6" fill="#fff" /></>
    : expr === 'shock' ? <ellipse cx={0} cy={64} rx={7} ry={10} fill="#8a3040" />
    : expr === 'pout' ? <path d="M-8,64 Q0,59 8,64" stroke="#c0566a" strokeWidth={3.5} fill="none" strokeLinecap="round" />
    : m > .08 ? <><path d={`M-13,58 Q0,${56 + m * 3} 13,58 Q0,${64 + m * 14} -13,58 Z`} fill="#b8404e" /><ellipse cx={0} cy={61 + m * 7} rx={6} ry={2.5 + m * 2} fill="#f08a96" /></>
    : <path d="M-11,59 Q0,67 11,59" stroke="#c0566a" strokeWidth={3.6} fill="none" strokeLinecap="round" />;

  // ── волосы: хвосты (в координатах тела) ──
  const tail = (sd: number) => {
    const ax = HX + sd * 50, ay = HY + 26; // резинка за ухом
    return (<g key={'t' + sd}>
      <path d={`M${ax - sd * 4},${ay} C${ax + sd * 26},${ay + 40} ${sd * (72 + sw)},-570 ${sd * (68 + sw)},-520 C${sd * (66 + sw)},-500 ${sd * (62 + sw)},-486 ${sd * (58 + sw)},-476
        C${sd * (58 + sw)},-500 ${sd * 56},-540 ${sd * 52},-570 C${sd * 48},-600 ${ax - sd * 2},${ay + 30} ${ax - sd * 10},${ay + 8} Z`} fill="url(#mHairV)" />
      <path d={`M${ax + sd * 6},${ay + 20} C${sd * 68},-600 ${sd * (68 + sw)},-550 ${sd * (62 + sw)},-490`} stroke={HAIRL} strokeWidth={2.5} fill="none" opacity={.8} />
      <path d={`M${ax},${ay + 26} C${sd * 58},-596 ${sd * (60 + sw)},-540 ${sd * (58 + sw)},-486`} stroke={HAIRD} strokeWidth={2} fill="none" opacity={.6} />
      {/* голубая резинка-«цветок» */}
      {[0, 1, 2, 3, 4, 5].map(k => <ellipse key={k} cx={ax + Math.cos(k * 1.05) * 7} cy={ay + Math.sin(k * 1.05) * 6} rx={6} ry={5} fill="#bfe4ff" stroke="#7ab4e4" strokeWidth={1.2} />)}
    </g>); };

  return (<g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <defs>
      <linearGradient id="mIris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24205e" /><stop offset=".45" stopColor="#5248b8" /><stop offset="1" stopColor="#a898f2" /></linearGradient>
      <radialGradient id="mIrisR" cx=".5" cy=".6"><stop offset="0" stopColor="#ffd0d0" /><stop offset=".5" stopColor="#ff2a3a" /><stop offset="1" stopColor="#5a0010" /></radialGradient>
      <linearGradient id="mHairV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3442a0" /><stop offset=".5" stopColor={HAIR} /><stop offset="1" stopColor={HAIRD} /></linearGradient>
      <linearGradient id="mHairH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={HAIRD} /><stop offset=".5" stopColor="#36449e" /><stop offset="1" stopColor={HAIRD} /></linearGradient>
      <linearGradient id="mSw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#b8302f" /><stop offset=".35" stopColor="#e0504a" /><stop offset=".7" stopColor="#d8423e" /><stop offset="1" stopColor="#a82a2c" /></linearGradient>
      <linearGradient id="mSkin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={SKIN2} /><stop offset=".45" stopColor={SKIN} /><stop offset="1" stopColor={SKIN2} /></linearGradient>
      <linearGradient id="mSock" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#a82a30" /><stop offset=".4" stopColor="#e2504c" /><stop offset=".6" stopColor="#d8423e" /><stop offset="1" stopColor="#962228" /></linearGradient>
      <radialGradient id="mBlush"><stop offset="0" stopColor="#ff7a9a" stopOpacity=".75" /><stop offset="1" stopColor="#ff7a9a" stopOpacity="0" /></radialGradient>
    </defs>
    <ellipse cx={0} cy={4} rx={92} ry={13} fill="#000" opacity={.2} />
    <g transform={`rotate(${tilt} 0 -400)`}>
      {/* длинные волосы сзади: узкой массой до поясницы */}
      <path d={`M${HX - 46},${HY - 30} C${HX - 60},-610 ${-52 - sw},-520 ${-44 - sw},-470 L${44 + sw},-470 C${52 + sw},-520 ${HX + 60},-610 ${HX + 46},${HY - 30} Z`} fill={HAIRD} />
      {arm(-1, false)}{arm(1, false)}
      {/* ноги: бедро → колено → икра → щиколотка (вид спереди модели) */}
      {[-1, 1].map(sd => { const o = (x0: number) => sd * x0;
        const thigh = `M${o(4)},-370 C${o(2)},-300 ${o(6)},-230 ${o(10)},-180 C${o(6)},-140 ${o(8)},-90 ${o(15)},-40 L${o(17)},-14 L${o(33)},-14 C${o(34)},-60 ${o(44)},-120 ${o(38)},-180 C${o(48)},-240 ${o(58)},-300 ${o(56)},-370 Z`;
        return <g key={sd}>
          <path d={thigh} fill="url(#mSkin)" />
          <path d={`M${o(4)},-292 C${o(6)},-240 ${o(8)},-200 ${o(10)},-180 C${o(6)},-140 ${o(8)},-90 ${o(15)},-40 L${o(17)},-14 L${o(33)},-14 C${o(34)},-60 ${o(44)},-120 ${o(38)},-180 C${o(46)},-230 ${o(53)},-270 ${o(55)},-292 Z`} fill="url(#mSock)" />
          <path d={`M${o(4)},-290 L${o(55)},-290 M${o(5)},-278 L${o(54)},-278`} stroke="#f8d2c8" strokeWidth={5} />
          <path d={`M${o(24)},-170 q${o(4)},-8 ${o(10)},-2`} stroke="#ff8a80" strokeWidth={3} fill="none" opacity={.7} />{/* блик колена */}
          <path d={`M${o(30)},-150 C${o(36)},-110 ${o(32)},-70 ${o(26)},-40`} stroke="#ff8a7a" strokeWidth={4} fill="none" opacity={.45} />
          <path d={`M${o(36)},-360 C${o(44)},-330 ${o(46)},-310 ${o(46)},-296`} stroke="#fff" strokeWidth={4} fill="none" opacity={.35} />
          {/* туфли мэри-джейн: носок, ремешок с пуговкой, подошва */}
          <path d={`M${o(12)},-18 Q${o(24)},-30 ${o(37)},-18 Q${o(43)},-4 ${o(31)},2 L${o(12)},2 Q${o(6)},-6 ${o(12)},-18 Z`} fill={BLUE} />
          <path d={`M${o(13)},-12 L${o(38)},-12`} stroke={BLUE2} strokeWidth={3.5} /><circle cx={o(33)} cy={-12} r={2.5} fill="#e8eef8" />
          <path d={`M${o(11)},2 L${o(33)},2`} stroke="#1a2a60" strokeWidth={4} strokeLinecap="round" /><path d={`M${o(20)},-14 q${o(8)},-6 ${o(14)},0`} stroke={BLUEL} strokeWidth={2.5} fill="none" />
        </g>; })}
      {/* юбка: пышная, складки чередуются светом/тенью, светлая полоса по подолу */}
      {Array.from({ length: 10 }, (_, i) => { const u0 = i / 10, u1 = (i + 1) / 10, wT = 44, wB = 92, yT = -448, yB = -342 + Math.sin(i * 1.7) * 2;
        const xT = (u: number) => -wT + 2 * wT * u, xB = (u: number) => -wB + 2 * wB * u;
        return <path key={i} d={`M${xT(u0)},${yT} L${xT(u1)},${yT} L${xB(u1)},${yB} L${xB(u0)},${yB} Z`} fill={i % 2 ? BLUE2 : BLUE} />; })}
      <path d="M-92,-346 Q0,-336 92,-346 L92,-340 Q0,-330 -92,-340 Z" fill={BLUEL} />
      <path d="M-44,-448 L44,-448 L50,-420 Q0,-414 -50,-420 Z" fill="#000" opacity={.12} />{/* тень от свитера */}
      <rect x={-45} y={-462} width={90} height={16} rx={5} fill="#2c449a" /><circle cx={0} cy={-454} r={6} fill="#e0e8f4" stroke="#8a9ab8" strokeWidth={1.5} />
      <path d="M-34,-462 L-34,-446 M34,-462 L34,-446" stroke="#22387e" strokeWidth={3} />
      {/* голый животик: узкая полоска между свитером и юбкой */}
      <path d="M-40,-476 Q0,-470 40,-476 L44,-462 L-44,-462 Z" fill="url(#mSkin)" />
      {/* свитер: широкий вырез, шов «Y», бюст (тени), укороченный, две полосы по низу, приспущен с плеч */}
      <path d={`M-56,${-590 + br} C-66,-560 -62,-520 -50,-500 C-46,-490 -44,-482 -46,-472 L46,-472 C44,-482 46,-490 50,-500 C62,-520 66,-560 56,${-590 + br}
        C44,${-596 + br} 36,${-590 + br} 30,${-582 + br} Q0,${-566 + br} -30,${-582 + br} C-36,${-590 + br} -44,${-596 + br} -56,${-590 + br} Z`} fill="url(#mSw)" />
      <path d="M-40,-528 Q-22,-516 -4,-524 Q0,-520 4,-524 Q22,-516 40,-528 L40,-520 Q22,-508 0,-512 Q-22,-508 -40,-520 Z" fill={RED2} opacity={.35} />{/* под грудью */}
      <path d={`M-22,${-576 + br} L0,-546 L22,${-576 + br} M0,-546 L0,-474`} stroke={REDL} strokeWidth={3} fill="none" opacity={.9} />
      <path d="M-47,-490 L47,-490 M-46,-480 L46,-480" stroke={REDL} strokeWidth={4} />
      <path d="M-50,-500 C-46,-490 -44,-482 -46,-472 L-36,-472 C-38,-486 -40,-496 -44,-506 Z" fill={RED2} opacity={.5} />
      {/* шея, ключицы, плечи */}
      <path d={`M-12,${HY + 50} L-13,${-588 + br} Q-30,${-590 + br} -30,${-582 + br} Q0,${-566 + br} 30,${-582 + br} Q30,${-590 + br} 13,${-588 + br} L12,${HY + 50} Z`} fill={SKIN} />
      <path d={`M-12,${HY + 54} Q0,${HY + 66} 12,${HY + 54} L12,${HY + 64} Q0,${HY + 74} -12,${HY + 64} Z`} fill={SKIND} opacity={.55} />{/* тень от подбородка */}
      <path d={`M-26,${-584 + br} Q-14,${-582 + br} -5,${-586 + br} M26,${-584 + br} Q14,${-582 + br} 5,${-586 + br}`} stroke={SKIND} strokeWidth={2} fill="none" />
      {/* чокер: красная лента, бант сбоку с хвостиками */}
      <rect x={-13} y={HY + 56} width={26} height={8} rx={3} fill={RED} /><path d={`M-13,${HY + 57} L13,${HY + 57}`} stroke={REDL} strokeWidth={1.5} />
      <g transform={`translate(13,${HY + 60})`}><path d="M0,0 l12,-8 l2,14 Z M0,0 l-2,-11 l-9,7 Z" fill={RED} stroke={RED2} strokeWidth={1.5} /><circle cx={0} cy={0} r={3.4} fill={RED2} />
        <path d="M0,2 L8,22 L12,19 Z M0,2 L-2,20 L3,20 Z" fill={RED} /></g>
      {tail(-1)}{tail(1)}
      {arm(-1, true)}{arm(1, true)}
      {knife && pose === 'behind' && <g transform="translate(62,-480) rotate(28)"><path d="M-4,0 L4,0 L3,70 Q0,80 -3,70 Z" fill="#e4eaf2" /><path d="M1,4 L2,68" stroke="#fff" strokeWidth={2} /></g>}
      {/* ── голова ── */}
      <g transform={`translate(${HX},${HY}) rotate(${headTilt}) scale(${HS})`}>
        {/* лицо: мягкий V-овал */}
        <path d="M-80,-18 C-82,-92 -44,-112 0,-112 C44,-112 82,-92 80,-18 C78,30 52,72 14,96 Q0,102 -14,96 C-52,72 -78,30 -80,-18 Z" fill={SKIN} />
        <path d="M-74,8 C-68,44 -44,74 -14,94" stroke={SKIN2} strokeWidth={8} fill="none" opacity={.7} />
        <path d="M-80,-40 Q0,-20 80,-40 L80,-70 Q0,-50 -80,-70 Z" fill={SKIND} opacity={.35} />{/* тень от чёлки */}
        {eye(-1)}{eye(1)}
        <path d="M-2,34 Q3,42 -3,46" stroke="#d89a8a" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        {mouthEl}
        <g opacity={dark ? .2 : blush}><ellipse cx={-50} cy={40} rx={24} ry={13} fill="url(#mBlush)" /><ellipse cx={50} cy={40} rx={24} ry={13} fill="url(#mBlush)" />
          {[-1, 1].map(sd => <path key={sd} d={`M${sd * 50 - 10},36 l4,7 M${sd * 50},35 l4,7 M${sd * 50 + 10},36 l4,7`} stroke="#ff6a8a" strokeWidth={2} />)}</g>
        {dark && <path d="M-90,-70 L90,-70 L88,32 Q0,40 -88,32 Z" fill="#24102c" opacity={.52} />}
        {expr === 'crazy' && [-1, 1].map(sd => <circle key={sd} cx={sd * 37} cy={12} r={14} fill="#ff2a3a" opacity={.3} />)}
        {/* тонкие пряди у лица — до подбородка/плеч */}
        {[-1, 1].map(sd => <g key={'sl' + sd}><path d={`M${sd * 74},-70 C${sd * 94},-10 ${sd * 94},50 ${sd * (86 + sw)},100 L${sd * (78 + sw)},96 C${sd * 82},50 ${sd * 80},0 ${sd * 64},-60 Z`} fill="url(#mHairV)" />
          <path d={`M${sd * 66},-60 C${sd * 80},0 ${sd * 82},40 ${sd * 76},80 L${sd * 72},76 C${sd * 74},40 ${sd * 72},0 ${sd * 60},-56 Z`} fill={HAIRD} opacity={.8} /></g>)}
        {/* масса волос на макушке */}
        <path d="M-96,-6 C-112,-110 -58,-150 2,-148 C62,-150 114,-110 96,-6 C92,-44 84,-80 60,-100 Q0,-118 -60,-100 C-84,-80 -92,-44 -96,-6 Z" fill="url(#mHairH)" />
        {/* чёлка: острые пряди разной длины, пробор чуть вправо, одна прядь между глаз */}
        {[[-92, -90, -70, 6, 0], [-74, -104, -44, -28, 1], [-50, -112, -26, -14, 0], [-30, -116, -4, -34, 1], [-10, -118, 8, 4, 0], [14, -116, 22, -30, 1], [32, -112, 46, -16, 0], [54, -104, 66, -26, 1], [74, -92, 90, 8, 0]].map(([x0, y0, x1, yE, k], i) =>
          <path key={i} d={`M${x0 - 14},${y0} Q${(x0 + x1) / 2 - 10},${(y0 + yE) / 2} ${(x0 + x1) / 2 + (i === 4 ? 6 : 0)},${yE} Q${(x0 + x1) / 2 + 8},${(y0 + yE) / 2} ${x1 + 14},${y0} Z`} fill={k ? HAIR : '#2f3a88'} />)}
        
        <path d="M-60,-124 Q-14,-142 40,-130" stroke={HAIRL} strokeWidth={5} fill="none" opacity={.55} strokeLinecap="round" />
        <path d="M-40,-96 L-34,-60 M22,-98 L26,-66 M58,-90 L62,-60" stroke={HAIRL} strokeWidth={2.5} opacity={.5} />
        {/* хохолок */}
        <path d="M10,-148 C20,-180 52,-176 44,-150" stroke={HAIR} strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* ободок: красный, с бликом по верху */}
        <path d="M-94,-60 Q-80,-150 0,-150 Q80,-150 94,-60" stroke={RED} strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M-84,-82 Q-66,-142 0,-143 Q66,-142 84,-82" stroke={REDL} strokeWidth={3} fill="none" opacity={.8} />
        {/* две красные заколки над правым глазом (слева для зрителя) */}
        <path d="M-74,-56 L-46,-74 M-76,-42 L-48,-60" stroke="#e03a32" strokeWidth={7} strokeLinecap="round" /><path d="M-70,-60 L-52,-72" stroke="#ffb4a8" strokeWidth={2} />
      </g>
    </g>
  </g>); };
