// «Блэкаут» с.2 v15: подъезд по-настоящему — марш 9 ступеней, межэтажная площадка с окном, перила с балясинами,
// соседний марш уходит вниз за перилами. Фонари светят ВПЕРЁД, под ноги. Сосед заводит генератор — лампочка, соседи в дверях.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { Person, Who } from '../../s1/rig';
import { ShotP, Frame2, tk } from '../common2';
import { VO_AT } from '../timeline.mjs';
import { P, Cam, ease, lerp, clamp, handheld, InWorld, hash } from '../kit';
import { Light, Floor, WallZ, WallX, Flight, Window, AptDoor, lum, shade, Q } from './stairwell';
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
  const L: Light[] = ppl.flatMap(q => [{ X: q.X, Y: q.Y - 20, Z: q.Z - 120, r: q.torch ? 520 : 340, k: q.torch ? 1.8 : 1.1 }]);
  L.push({ X: 100, Y: 40, Z: 60, r: 460, k: .5 }, { X: 0, Y: -200, Z: 500, r: 420, k: .45 }); // луна из окна
  const p = P(c);
  return <AbsoluteFill><Frame2 bg="#000" id="st4"><g transform={`translate(${hx},${hy})`}>
    <rect width={1080} height={1920} fill="#020205" />
    {/* верхняя площадка и стена с дверями */}
    <WallZ c={c} L={L} x0={-260} x1={260} Z={620} y0={0} top={-300} seed={5} /><AptDoor c={c} L={L} x0={-200} Z={618} no="47" col="#4a2a1c" /><AptDoor c={c} L={L} x0={110} Z={618} no="48" col="#3a2418" />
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
        <InWorld c={c} who={q.w} X={q.X} Z={q.Z} Y={q.Y} t={t} walk={q.Z > 150 ? 1 : 0} sp={1.5} ph={q.i * .3} seed={q.i + 1} dark={.3} expr={q.w === 'alish' ? 'focus' : 'worried'} look={[0, .4]} talk={tk(q.w, T)}
          phone={q.torch ? 0 : 1} rimId="rimCold" arms={q.torch ? [{ hand: [140, 380], pose: 'fist', hint: [1, .6] }, undefined] : undefined} />
        {/* луч вперёд-вниз: из руки на ступени перед собой */}
        <path d={`M${hand[0]},${hand[1]} L${pool[0] - (q.torch ? 200 : 120) * pool[2]},${pool[1]} L${pool[0] + (q.torch ? 200 : 120) * pool[2]},${pool[1]}Z`} fill="#fff4dc" opacity={q.torch ? .16 : .09} style={{ filter: 'blur(5px)' }} />
        <ellipse cx={pool[0]} cy={pool[1]} rx={(q.torch ? 160 : 100) * pool[2]} ry={(q.torch ? 50 : 30) * pool[2]} fill="#fff4dc" opacity={q.torch ? .3 : .15} style={{ filter: 'blur(10px)' }} />
        <circle cx={hand[0]} cy={hand[1]} r={(q.torch ? 12 : 8) * hand[2]} fill="#fff" /></g>; })}
    {/* перила ближнего марша поверх (ближе к камере, чем люди) уже в Flight; затемнение углов */}
    <rect width={1080} height={1920} fill="#05060c" opacity={.2} />
  </g></Frame2></AbsoluteFill>; };

// ── СОСЕДИ: тот же 4-й этаж; щиток, искривший в глазке с.1, ещё дымится. Из 47-й выходит сосед со свечой, соседка сверху — с телефоном ──
export const Neigh: React.FC<ShotP> = ({ t, T }) => { const g = vo('gen', T, t), ws = vo('ws', T, t);
  // 2026-12-17 (разбор: «источник опасности не занимает место в кадре»): одна камера — сначала деталь щитка (искра, дым), потом отъезд на площадку
  if (t < g - .1) { const [hx, hy] = handheld(t, 3, 'ng'); const zk = ease(t, 1.15, 2.3); const c: Cam = { x: lerp(150, -30, zk), y: lerp(-150, -150, zk), z: lerp(150, -90 + t * 20, zk), f: 650, cy: lerp(980, 900, zk) };
    const L: Light[] = [{ X: 60, Y: -120, Z: 120, r: 380, k: 1.3, warm: true }, { X: -200, Y: -130, Z: 140, r: 260 * ease(t, 1.9, 2.3), k: .9 * ease(t, 1.9, 2.3), warm: true }, { X: 150, Y: -150, Z: 230, r: 200, k: .9 * (t > .5 && t < .9 ? 2 - (t - .5) * 3 : .35) }];
    const p = P(c); const cd = p(-170, -110, 150);
    return <AbsoluteFill><Frame2 bg="#000" id="ng"><g transform={`translate(${hx},${hy})`}><LandingSet c={c} L={L} t={t} neighbor={ease(t, 1.5, 2.0)} />
      {/* удар-кадр: искра в щитке — вспышка, разлёт, смещённые контуры (2–3 таких кадра на серию, не больше) */}{(() => { const q = p(158, -160, 261); const sk = t > .5 && t < .9 ? 1 - (t - .5) / .4 : 0; if (!sk) return null;
        return <g>{Array.from({ length: 12 }, (_, i) => { const an = i * 2.4 + hash(i) * .8, r = (1 - sk) * 260 * q[2] / 5 + 20; return <line key={i} x1={q[0]} y1={q[1]} x2={q[0] + Math.cos(an) * r} y2={q[1] + Math.sin(an) * r} stroke="#fff1b0" strokeWidth={5} opacity={sk} />; })}
          <circle cx={q[0]} cy={q[1]} r={90 * sk + 20} fill="#fff6d0" opacity={.8 * sk} style={{ filter: 'blur(18px)' }} /></g>; })()}
      {t > 1.9 && <InWorld c={c} who="dad" X={-170} Z={150} t={t} dark={.35} seed={7} expr="worried" look={[.4, -.15]} talk={tk('gen', T)} rimId="rimCold"
        arms={[{ hand: [90, 300], pose: 'fist', hint: [1, .5], item: <g><rect x={-10} y={-90} width={20} height={80} fill="#f4ecd8" /><path d="M0,-90 q-8,-14 0,-30 q8,16 0,30" fill="#ffd27a" /></g>, itemUpright: true }, { hand: [-90, 540], pose: 'relaxed' }]} />}
      {t > 1.9 && <circle cx={cd[0] + 60} cy={cd[1]} r={260} fill="#ffcf7a" opacity={.12 * ease(t, 1.9, 2.3)} style={{ filter: 'blur(40px)', mixBlendMode: 'screen' } as any} />}
      {/* луч фонаря Алихана — на щиток */}{(() => { const q = p(30, -150, 260); return <path d={`M760,1900 L${q[0] - 120},${q[1]} L${q[0] + 120},${q[1]}Z`} fill="#fff4dc" opacity={.08} style={{ filter: 'blur(10px)' }} />; })()}
    </g></Frame2></AbsoluteFill>; }
  if (t < ws - .1) { const k = t - g + .1; return <AbsoluteFill><Close t={k} T={T} who="dad" expr="worried" look={[.4, -.2]} s={2.3} y={600} x={540} push={.12} key2="ngd" tw="gen" ots={null} bgEl={<SBG t={t} warm={1} x={-60} />}
    arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [180, 140 + Math.sin(k * 8) * 20], pose: 'point_side', hint: [1, .2] }]} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 30% 70%, rgba(255,200,120,.25) 0%, rgba(0,0,0,0) 55%)', mixBlendMode: 'screen' }} /></AbsoluteFill>; }
  const k = t - ws + .1; const end = vo('n5t', T, t) - .05; // v18: соседка договаривает, под «Они тоже ничего не понимали» — Нурс у щитка
  if (t < end) return <AbsoluteFill><Close t={k} T={T} who="mama" expr="worried" look={[.35, -.05]} s={2.3} y={600} x={540} push={.12} key2="ngw" tw="neib" ots={null} bgEl={<SBG t={t} warm={.7} x={60} />}
    arms={[{ hand: [-150, 140], pose: 'phone_grip', item: 'phone', hint: [-1, .4] }, { hand: [96, 545], pose: 'relaxed' }]} /></AbsoluteFill>;
  // Нурсултан смотрит на дымящийся щиток — и отводит глаза
  const kk = t - end; return <AbsoluteFill><Close t={kk} T={T} who="alish" expr="worried" look={kk < .5 ? [.45, -.25] : [-.55, .25]} s={2.3} y={620} x={520} push={.15} key2="ngn" ots={null} bgEl={<SBG t={t} warm={.6} x={80} />} /></AbsoluteFill>; };

// ── v18 СПУСК (2026-12-15: «бери кадр по-другому: видны деревянные ноги и что они не спускаются»; «тёмная часть дома непонятна»):
// камера сверху-сзади на площадке 4-го этажа (дверь 47 слева, как в глазке с.1), четверо спиной уходят вниз по маршу —
// головы опускаются ступенька за ступенькой, фонари бьют вперёд на ступени. Пустой черноты нет: обе стены, потолок,
// пролёт между маршами с нижним маршем и окно на межэтажной площадке.
const stepY5 = (Z: number) => clamp((Z - 250) / 28, 0, 9) * 16 + clamp((Z - 502) / 1e3, 0, 1) * 0;
const HER5: [Who, number, number, boolean][] = [['alik', 60, 0, true], ['beka', 140, .4, false], ['dias', 50, .8, false], ['alish', 130, 1.2, false]];
export const Stairs5: React.FC<ShotP> = ({ t, T }) => { const [hx, hy] = handheld(t, 3, 'st5');
  const c: Cam = { x: 70, y: -270, z: -70 + ease(t, 0, 3.4) * 150, f: 900, cy: 470 };
  const ppl = HER5.map(([w, X, d, torch], i) => { const Z = lerp(120, 560, clamp((t - d) / 3.0)); return { w, X, Z, Y: stepY5(Z), torch, i }; });
  const L: Light[] = ppl.map(q => ({ X: q.X, Y: q.Y - 20, Z: q.Z + 120, r: q.torch ? 420 : 260, k: q.torch ? 1.6 : .9 }));
  L.push({ X: 0, Y: 40, Z: 690, r: 380, k: .55 }, { X: 60, Y: -150, Z: 0, r: 300, k: .3 }, { X: 40, Y: -230, Z: 150 + t * 60, r: 380, k: .45 }); // луна из окна; отсвет на площадке; отсвет фонарей на потолке
  const p = P(c);
  return <AbsoluteFill><Frame2 bg="#000" id="st5"><g transform={`translate(${hx},${hy})`}>
    <rect width={1080} height={1920} fill="#07080b" />
    {/* потолок над площадкой и маршем */}
    {Array.from({ length: 8 }, (_, i) => { const z0 = Math.max(c.z + 15, -40 + i * 92.5), z1 = -40 + (i + 1) * 92.5; return z1 > z0 ? <Q key={'ce' + i} c={c} L={L} pts={[[-240, -280, z0], [210, -280, z0], [210, -280, z1], [-240, -280, z1]]} col="#5e5a52" /> : null; })}
    {/* дальняя стена межэтажной площадки с окном */}
    <WallZ c={c} L={L} x0={-240} x1={210} Z={700} y0={144} top={-280} seed={7} />
    {/* v20b («подъезд пустоват; в рефе окно красивое и провод сверху», реф marsh-okno.jpg): окно большое, низ — по границе зелёной краски */}
    <Window c={c} L={L} x0={-165} Z={699} y0={-8} w={310} h={238} />
    {/* левая стена: у площадки — дверь 47; ниже — стена пролёта до нижнего марша */}
    <WallX c={c} L={L} X={-240} z0={-150} z1={250} />
    <WallX c={c} L={L} X={-240} z0={250} z1={700} y0={304} y1={144} />
    <AptDoor c={c} L={L} side X={-238} z0={20} no="47" col="#3b2418" x0={0} Z={0} />
    {/* нижний марш в пролёте (уходит к нам и вниз), межэтажная площадка */}
    <Flight c={c} L={L} x0={-240} x1={-20} z0={474} y0={160} n={9} dz={-28} dy={16} railSide={1} />
    <Floor c={c} L={L} x0={-240} x1={210} z0={502} z1={700} Y={144} />
    {/* правая стена вдоль марша */}
    <WallX c={c} L={L} X={210} z0={-150} z1={250} />
    <WallX c={c} L={L} X={210} z0={250} z1={502} y0={0} y1={144} top={-280} />
    <WallX c={c} L={L} X={210} z0={502} z1={700} y0={144} top={-280} />
    {/* наш марш вниз и площадка 4-го этажа */}
    <Flight c={c} L={L} x0={-20} x1={210} z0={250} y0={0} n={9} dz={28} dy={16} railSide={-1} />
    <Floor c={c} L={L} x0={-240} x1={210} z0={-150} z1={250} Y={0} />
    {/* провод по потолку вдоль дальней стены и вниз по правому углу, со скобами — как в рефе */}
    {(() => { const pts: [number, number, number][] = [[-240, -270, 696], [196, -270, 696], [204, -262, 696], [204, -262, 600], [204, -262, 300], [204, -262, -150]];
      const sc = pts.map(q => p(...q)); const d = sc.map((q, i) => `${i ? 'L' : 'M'}${q[0]},${q[1]}`).join(' ');
      const dn = [p(204, -262, 690), p(204, -40, 690)];
      return <g fill="none" strokeLinecap="round"><path d={d} stroke="#16161a" strokeWidth={Math.max(2, 5 * sc[0][2])} /><path d={`M${dn[0][0]},${dn[0][1]} L${dn[1][0]},${dn[1][1]}`} stroke="#16161a" strokeWidth={Math.max(2, 5 * dn[0][2])} />
        {[-180, -100, -20, 60, 140].map(X => { const q = p(X, -270, 696); return <rect key={X} x={q[0] - 3} y={q[1] - 4} width={6} height={8} fill="#3a3a40" />; })}
        {[520, 360, 200, 40].map(Z => { const q = p(204, -262, Z); return <rect key={Z} x={q[0] - 4 * q[2]} y={q[1] - 5 * q[2]} width={8 * q[2]} height={10 * q[2]} fill="#3a3a40" />; })}</g>; })()}
    {/* v20b: верхний марш над головой убран (просьба пользователя «убери часть лестницы сверху») */}
    {/* герои спиной: дальние раньше */}
    {[...ppl].sort((a, b) => b.Z - a.Z).map(q => { const hand = p(q.X + 25, q.Y - 105, q.Z + 20), pool = p(q.X, stepY5(q.Z + 120) - 2, q.Z + 120);
      return <g key={q.w}>
        <path d={`M${hand[0]},${hand[1]} L${pool[0] - (q.torch ? 150 : 90) * pool[2]},${pool[1]} L${pool[0] + (q.torch ? 150 : 90) * pool[2]},${pool[1]}Z`} fill="#fff4dc" opacity={q.torch ? .16 : .09} style={{ filter: 'blur(5px)' }} />
        <ellipse cx={pool[0]} cy={pool[1]} rx={(q.torch ? 140 : 90) * pool[2]} ry={(q.torch ? 50 : 32) * pool[2]} fill="#fff4dc" opacity={q.torch ? .32 : .16} style={{ filter: 'blur(10px)' }} />
        <InWorld c={c} who={q.w} X={q.X} Z={q.Z} Y={q.Y} t={t} walk={1} sp={1.6} ph={q.i * .3} seed={q.i + 1} dark={.45} back rimId="rimCold" />
      </g>; })}
    {/* виньетка */}
    <rect width={1080} height={1920} fill="url(#st5v)" />
    <defs><radialGradient id="st5v" cx="50%" cy="45%" r="70%"><stop offset="55%" stopColor="#000" stopOpacity={0} /><stop offset="100%" stopColor="#000" stopOpacity={.6} /></radialGradient></defs>
  </g></Frame2></AbsoluteFill>; };
