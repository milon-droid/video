// «Блэкаут» с.2 v15: подъезд по-настоящему — марш 9 ступеней, межэтажная площадка с окном, перила с балясинами,
// соседний марш уходит вниз за перилами. Фонари светят ВПЕРЁД, под ноги. Сосед заводит генератор — лампочка, соседи в дверях.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { Person, Who } from '../../s1/rig';
import { ShotP, Frame2, tk } from '../common2';
import { VO_AT } from '../timeline.mjs';
import { P, Cam, ease, lerp, clamp, handheld, InWorld, hash } from '../kit';
import { Light, Floor, WallZ, WallX, Flight, Window, AptDoor, lum, shade } from './stairwell';
import { Close } from '../ShotsA2';
import { LandingSet } from './open';
const SBG: React.FC<{ t: number; warm: number; x?: number }> = ({ t, warm, x = 0 }) => <g style={{ filter: 'blur(9px)' }}><LandingSet c={{ x, y: -160, z: -120, f: 760, cy: 900 }} t={t} L={[{ X: 60, Y: -250, Z: 120, r: 420 * warm, k: 1.3 * warm, warm: true }, { X: -100, Y: -120, Z: 0, r: 200, k: .4 }]} /></g>;

const vo = (id: string, T: number, t: number) => VO_AT(id) - (T - t);

// ── СПУСК: камера на межэтажной площадке смотрит вверх по маршу; четверо спускаются к нам, свет — на ступени перед собой ──
const stepY = (Z: number) => clamp((400 - Z) / 28, 0, 9) * 16; // марш: верх Z=400 (Y=0) → низ Z=148 (Y=144)
const HER: [Who, number, number, boolean][] = [['alik', 20, 0, true], ['beka', -30, .55, false], ['dias', 25, 1.1, false], ['alish', -20, 1.6, false]];
export const Stairs4: React.FC<ShotP> = ({ t, T }) => { const [hx, hy] = handheld(t, 4, 'st4');
  const c: Cam = { x: 30, y: 144 - 165, z: -40 + ease(t, 0, 3.2) * 30, f: 860, cy: 1180 };
  const ppl = HER.map(([w, X, d, torch], i) => { const Z = lerp(560, 150, clamp((t - d) / 3.4)); return { w, X, Z, Y: stepY(Z), torch, i }; });
  const L: Light[] = ppl.flatMap(q => [{ X: q.X, Y: q.Y - 20, Z: q.Z - 120, r: q.torch ? 420 : 260, k: q.torch ? 1.4 : .8 }]);
  L.push({ X: 100, Y: 40, Z: 60, r: 380, k: .35 }, { X: 0, Y: -200, Z: 500, r: 300, k: .25 }); // луна из окна
  const p = P(c);
  return <AbsoluteFill><Frame2 bg="#000" id="st4"><g transform={`translate(${hx},${hy})`}>
    <rect width={1080} height={1920} fill="#020205" />
    {/* верхняя площадка и стена с дверями */}
    <WallZ c={c} L={L} x0={-260} x1={260} Z={620} y0={0} top={-300} seed={5} /><AptDoor c={c} L={L} x0={-200} Z={618} no="9" col="#4a2a1c" /><AptDoor c={c} L={L} x0={110} Z={618} no="10" col="#3a2418" />
    <Floor c={c} L={L} x0={-260} x1={260} z0={400} z1={620} Y={0} />
    {/* правая стена вдоль марша (ступенчатый низ), окно сзади-справа даёт лунный свет */}
    <WallX c={c} L={L} X={110} z0={148} z1={620} y0={144} y1={0} top={-300} />
    {/* соседний марш за перилами: уходит вниз от нас */}
    <Flight c={c} L={L} x0={-260} x1={-110} z0={150} y0={160} n={9} dz={28} dy={16} railSide={1} />
    <Flight c={c} L={L} x0={-90} x1={110} z0={400} y0={0} n={9} dz={-28} dy={16} railSide={-1} />
    <Floor c={c} L={L} x0={-260} x1={110} z0={-60} z1={150} Y={144} />
    {/* герои: дальние раньше */}
    {[...ppl].sort((a, b) => b.Z - a.Z).map(q => { const hand = p(q.X + 30, q.Y - 100, q.Z - 25), pool = p(q.X, stepY(q.Z - 110) - 2, q.Z - 110);
      return <g key={q.w}>
        <InWorld c={c} who={q.w} X={q.X} Z={q.Z} Y={q.Y} t={t} walk={q.Z > 150 ? 1 : 0} sp={1.5} ph={q.i * .3} seed={q.i + 1} dark={.5} expr={q.w === 'alish' ? 'focus' : 'worried'} look={[0, .4]} talk={tk(q.w, T)}
          phone={q.torch ? 0 : 1} rimId="rimCold" arms={q.torch ? [{ hand: [140, 380], pose: 'fist', hint: [1, .6] }, undefined] : undefined} />
        {/* луч вперёд-вниз: из руки на ступени перед собой */}
        <path d={`M${hand[0]},${hand[1]} L${pool[0] - (q.torch ? 200 : 120) * pool[2]},${pool[1]} L${pool[0] + (q.torch ? 200 : 120) * pool[2]},${pool[1]}Z`} fill="#fff4dc" opacity={q.torch ? .16 : .09} style={{ filter: 'blur(5px)' }} />
        <ellipse cx={pool[0]} cy={pool[1]} rx={(q.torch ? 160 : 100) * pool[2]} ry={(q.torch ? 50 : 30) * pool[2]} fill="#fff4dc" opacity={q.torch ? .3 : .15} style={{ filter: 'blur(10px)' }} />
        <circle cx={hand[0]} cy={hand[1]} r={(q.torch ? 12 : 8) * hand[2]} fill="#fff" /></g>; })}
    {/* перила ближнего марша поверх (ближе к камере, чем люди) уже в Flight; затемнение углов */}
    <rect width={1080} height={1920} fill="#05060c" opacity={.2} />
  </g></Frame2></AbsoluteFill>; };

// ── СОСЕДИ: сосед дёргает шнур генератора (2 раза — глохнет, 3-й — завёлся) → лампочка загорается, соседи выглядывают ──
const Generator: React.FC<{ x: number; y: number; s: number; on: number; t: number }> = ({ x, y, s, on, t }) => { const j = on ? Math.sin(t * 90) * 2 : 0;
  return <g transform={`translate(${x + j},${y}) scale(${s})`}>
    <ellipse cx={0} cy={10} rx={170} ry={20} fill="#000" opacity={.5} />
    <rect x={-150} y={-180} width={300} height={190} rx={10} fill="none" stroke="#1a1a1c" strokeWidth={14} />
    <rect x={-130} y={-160} width={150} height={150} rx={12} fill="#c8352a" /><rect x={20} y={-150} width={100} height={130} rx={8} fill="#2a2c30" />
    <circle cx={-55} cy={-85} r={44} fill="#1a1a1c" /><circle cx={-55} cy={-85} r={30} fill="#3a3c40" />{Array.from({ length: 8 }, (_, i) => <line key={i} x1={-55} y1={-85} x2={-55 + 30 * Math.cos(i)} y2={-85 + 30 * Math.sin(i)} stroke="#1a1a1c" strokeWidth={4} />)}
    <rect x={30} y={-130} width={80} height={30} rx={4} fill="#d8d0c0" /><text x={70} y={-109} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={18} fill="#2a2a30">220V</text>
    {on > 0 && [0, 1, 2].map(i => { const a = (t * 1.2 + i / 3) % 1; return <circle key={i} cx={140 + a * 60} cy={-140 - a * 120} r={14 + a * 40} fill="#8a8a90" opacity={(1 - a) * .3} style={{ filter: 'blur(8px)' }} />; })}</g>; };
export const Neigh: React.FC<ShotP> = ({ t, T }) => { const PULL = [.1, .4]; const on = t > .72 ? 1 : 0; const blink = t > .72 && t < 1.0 ? (Math.sin(t * 60) > 0 ? .4 : 1) : on;
  const g = vo('gen', T, t), ws = vo('ws', T, t);
  // три плана: общий (шнур, лампа) 0–1.5 · соседка в дверях щурится 1.5–2.6 · сосед гордо + пацаны проходят 2.6–3.6
  if (t < 1.5) { const [hx, hy] = handheld(t, 3, 'ng'); const c: Cam = { x: 0, y: -140, z: -320 + t * 12, f: 880, cy: 980 };
    const L: Light[] = [{ X: 30, Y: -260, Z: 150, r: 420 * blink, k: 1.3 * blink, warm: true }, { X: 220, Y: -110, Z: 20, r: 200, k: .5 }]; const p = P(c);
    const pull = Math.max(...PULL.map(a => t > a && t < a + .3 ? Math.sin((t - a) / .3 * Math.PI) : 0), t > .62 && t < .9 ? Math.sin((t - .62) / .28 * Math.PI) : 0);
    const bulb = p(30, -250, 150); const gen = p(-60, 0, 100);
    return <AbsoluteFill><Frame2 bg="#000" id="ng"><g transform={`translate(${hx},${hy})`}><rect width={1080} height={1920} fill="#020204" />
      <WallZ c={c} L={L} x0={-260} x1={260} Z={300} seed={7} /><AptDoor c={c} L={L} x0={-220} Z={298} no="5" col="#3a2418" open={ease(t, 1.0, 1.4)} /><AptDoor c={c} L={L} x0={130} Z={298} no="6" col="#4a2a1c" />
      <WallX c={c} L={L} X={-262} z0={-100} z1={300} /><Floor c={c} L={L} x0={-262} x1={260} z0={-100} z1={300} />
      {/* провод от генератора к патрону, лампочка */}<path d={`M${gen[0] + 120},${gen[1] - 60} Q${bulb[0] + 200},${bulb[1] + 300} ${bulb[0]},${bulb[1] - 40}`} stroke="#0c0c0e" strokeWidth={4} fill="none" />
      <circle cx={bulb[0]} cy={bulb[1]} r={22} fill={on ? (blink > .5 ? '#fff4c8' : '#a89060') : '#5a5a54'} />
      {on > 0 && <circle cx={bulb[0]} cy={bulb[1]} r={420} fill="#ffcf7a" opacity={.22 * blink} style={{ filter: 'blur(60px)', mixBlendMode: 'screen' } as any} />}
      <Generator x={gen[0]} y={gen[1]} s={gen[2] * .19} on={on} t={t} />
      {/* сосед на корточках, дёргает шнур правой рукой */}
      <InWorld c={c} who="dad" X={0} Z={110} t={t} pose="crouch" dark={on ? .3 : .85} seed={7} expr={on ? 'grin' : 'focus'} look={[-.5, .3]} talk={tk('gen', T)} rimId="rimCold"
        arms={[{ hand: [-120 - pull * 40, lerp(420, 180, pull)], pose: 'fist', hint: [-1, .2] }, { hand: [-60, 520], pose: 'relaxed' }]} />
      {(() => { const h = p(60 - 70 - pull * 25, -70 + pull * 60 - 60, 110); return <line x1={gen[0] - 20} y1={gen[1] - 60} x2={h[0]} y2={h[1]} stroke="#e8e0d0" strokeWidth={2} />; })()}
      {/* соседка из 5-й выглядывает на свет */}{t > 1.0 && <InWorld c={c} who="mama" X={-175} Z={290} t={t} dark={.35} seed={8} expr="worried" look={[.4, 0]} rimId="rimCold" />}
    </g></Frame2></AbsoluteFill>; }
  if (t < 2.6) { const k = t - 1.5; return <AbsoluteFill><Close t={k} T={T} who="mama" expr={tk('woman', T) ? 'worried' : 'shock'} look={[.35, -.05]} s={2.3} y={600} x={540} push={.12} key2="ngw" ots={null} bgEl={<SBG t={t} warm={1} x={-60} />}
    arms={[{ hand: [-150, 140], pose: 'phone_grip', item: 'phone', hint: [-1, .4] }, { hand: [96, 545], pose: 'relaxed' }]} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 80% 20%, rgba(255,200,120,.28) 0%, rgba(0,0,0,0) 60%)', mixBlendMode: 'screen' }} /></AbsoluteFill>; }
  // соседи в тёплом свете смотрят друг на друга; Нурсултан проходит последним, отворачивается от света
  const k = t - 2.6; return <AbsoluteFill><Close t={k} T={T} who="alish" expr="worried" look={[-.6, .25]} s={2.2} y={640} x={lerp(640, 480, ease(k, 0, 1))} push={.1} key2="ngn" ots={null} bgEl={<SBG t={t} warm={1} x={80} />} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 95% 30%, rgba(255,200,120,.35) 0%, rgba(0,0,0,0) 55%)', mixBlendMode: 'screen' }} /></AbsoluteFill>; };
