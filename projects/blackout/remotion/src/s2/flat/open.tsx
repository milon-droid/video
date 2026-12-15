// «Блэкаут» с.2 v15 (2026-12-15, отзыв пользователя): начало серии заново —
// нарезка главных моментов → клиффхэнгер с.1 (стук, лица пацанов) → заставка на звук двери → вид от двери в подъезд на Нурсултана →
// карточка-характеристика. Подъезд — одна модель (stairwell.tsx) на все планы.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { Who } from '../../s1/rig';
import { Back } from '../../s1/ShotsB';
import { ShotP, Frame2, tk } from '../common2';
import { SHOT, VO_AT } from '../timeline.mjs';
import { Close, Hook2 } from '../ShotsA2';
import * as G from '../ShotsG2';
import * as Fl from './Shots';
import { P, Cam, ease, lerp, clamp, hash, handheld, InWorld } from '../kit';
import { Light, Floor, WallZ, WallX, Flight, Window, Panel, AptDoor, lum, shade } from './stairwell';

const vo = (id: string, T: number, t: number) => VO_AT(id) - (T - t);

// ── 1. НАРЕЗКА СЕРИИ: 7 ударных моментов по 0,8–1,3 с, на стыке — вспышка и толчок камеры; в конце — чёрный и «20:05» ──
const CUTS: [string, React.FC<any>, number | ((T0: number) => number), number][] = [
  ['jet', Fl.Jet3, .55, 1.0], ['dogs', Fl.Dogs3, .25, .8], ['cradle', Fl.Cradle3, 1.7, .8], ['rob', Fl.Rob3, .7, .8],
  ['babu', Fl.Babu3, () => VO_AT('bb1') - SHOT.babu.a - .05, .8], ['truck', Fl.Truck3, 1.55, 1.3], ['know', G.Know, .5, .9]];
export const Cold: React.FC<ShotP> = ({ t }) => { let a = 0; let i = 0; for (; i < CUTS.length; i++) { if (t < a + CUTS[i][3]) break; a += CUTS[i][3]; }
  if (i >= CUTS.length) { const k = t - a; return <AbsoluteFill style={{ background: '#000', alignItems: 'center', justifyContent: 'center', display: 'flex' }}>
    <div style={{ fontFamily: 'JBM', fontWeight: 800, fontSize: 40, letterSpacing: 8, color: '#e5383b', opacity: ease(k, .15, .4) }}>20:05</div>
    <div style={{ position: 'absolute', top: 1010, fontFamily: 'Int', fontWeight: 700, fontSize: 30, letterSpacing: 4, color: 'rgba(255,255,255,.55)', opacity: ease(k, .3, .6) }}>ЗА ЧАС ДО ЭТОГО</div></AbsoluteFill>; }
  const [id, Comp, off, d] = CUTS[i]; const k = t - a; const tt = (typeof off === 'function' ? off(0) : off) + k;
  const punch = 1 + .06 * (1 - ease(k, 0, .25)) + .03 * k; const fl = 1 - ease(k, 0, .12);
  return <AbsoluteFill style={{ background: '#000' }}>
    <AbsoluteFill style={{ transform: `scale(${punch})`, transformOrigin: '540px 900px', filter: 'saturate(.85) contrast(1.08)' }}><Comp t={tt} T={SHOT[id].a + tt} dur={d} /></AbsoluteFill>
    <AbsoluteFill style={{ background: '#fff6e4', opacity: fl * .7, mixBlendMode: 'screen' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.6) 100%)' }} />
    {/* полоски «плёнки» — это кадры из будущего серии */}<div style={{ position: 'absolute', left: 60, top: 130, fontFamily: 'JBM', fontWeight: 800, fontSize: 26, letterSpacing: 4, color: '#e5383b', opacity: .85 }}>◉ В ЭТОЙ СЕРИИ</div>
  </AbsoluteFill>; };

// ── 2. СТУК: на каждый удар — лицо (Бека, Диас, Алихан) в свете фонаря; потом закрытая дверь, голос из-за неё ──
const FACES: [Who, [number, number]][] = [['beka', [.45, -.05]], ['dias', [-.4, 0]], ['alik', [.35, .05]]];
export const Knock: React.FC<ShotP> = ({ t, T, dur }) => { const HITS = [.05, .6, 1.15];
  const i = HITS.filter(h => h <= t).length - 1;
  if (t < 1.65 && i >= 0) { const [w, lk] = FACES[i]; const k = t - HITS[i]; const sh = Math.max(0, 1 - k * 7);
    return <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 90) * 14 * sh}px,${Math.cos(t * 70) * 9 * sh}px)` }}>
      <Close t={k + 1} T={T} who={w} expr={i === 2 ? 'focus' : 'shock'} look={lk} s={2.7} y={560} x={540} push={.12} key2={'kn' + i} ots={null} bg={[1300 + i * 250, 900]}
        arms={w === 'beka' ? [{ hand: [180, 200], pose: 'fist', hint: [1, .4], item: <G.TorchItem on={1} />, itemUpright: true }, { hand: [-96, 545], pose: 'relaxed' }] : undefined} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 35%, rgba(255,236,200,.18) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%)' }} /></AbsoluteFill>; }
  const k = t - 1.65; return <Hook2 t={.4 + k * .75} T={T} dur={dur} />; };

// ── 3. ОТ ДВЕРИ: дверь открыта, через проём — площадка подъезда; Нурсултан в луче фонаря Беки: грязь на коленях,
//    спортивная сумка с перчатками на плече, тяжело дышит; на переднем плане — спины пацанов ──
export const GymBag: React.FC<{ x: number; y: number; s: number; dark?: number }> = ({ x, y, s, dark = .5 }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-150,-300 Q-60,-120 40,-40" stroke="#121418" strokeWidth={14} fill="none" />
  <path d="M-30,-40 Q-40,-110 60,-112 L230,-112 Q300,-110 290,-40 L290,60 Q290,96 250,96 L10,96 Q-30,96 -30,60Z" fill={shade('#1e2430', 1 - dark)} />
  <path d="M-10,-60 L270,-60" stroke={shade('#c8c8d0', 1 - dark)} strokeWidth={6} strokeDasharray="14 10" /><rect x={90} y={-20} width={80} height={36} rx={8} fill={shade('#d0442a', 1 - dark)} />
  {/* боксёрские перчатки висят на шнурках */}{[0, 1].map(i => <g key={i} transform={`translate(${230 + i * 40},${70}) rotate(${8 - i * 14})`}>
    <line x1={0} y1={0} x2={0} y2={60} stroke="#c8c0b0" strokeWidth={4} />
    <path d="M-34,60 Q-40,150 0,160 Q44,156 40,86 Q36,52 0,56 Q-30,56 -34,60Z" fill={shade('#a8201c', 1 - dark * .9)} /><path d="M-34,110 Q-58,104 -54,80 Q-48,64 -32,72" fill={shade('#8a1a18', 1 - dark * .9)} />
    <rect x={-30} y={128} width={64} height={22} rx={6} fill={shade('#e8e0d0', 1 - dark)} /></g>)}</g>;

export const DOORCAM: Cam = { x: -10, y: -150, z: -150, f: 900, cy: 900 };
export const LandingSet: React.FC<{ c: Cam; L: Light[]; t: number; neighbor?: number }> = ({ c, L, t, neighbor = 0 }) => <g>
  <rect width={1080} height={1920} fill="#030306" />
  {/* межэтажная площадка внизу и стена с окном (за маршем, справа) */}
  <WallZ c={c} L={L} x0={70} x1={240} Z={440} y0={144} top={-150} seed={4} /><Window c={c} L={L} x0={100} Z={438} y0={60} w={110} h={130} />
  <Floor c={c} L={L} x0={70} x1={230} z0={292} z1={440} Y={144} />
  <WallX c={c} L={L} X={235} z0={30} z1={440} y0={0} y1={144} top={-280} />
  <Flight c={c} L={L} x0={70} x1={232} z0={40} y0={0} n={9} dz={28} dy={16} railSide={-1} />
  {/* площадка: дальняя стена с дверью 13 и щитком, левая стена с дверью 14 */}
  <WallZ c={c} L={L} x0={-235} x1={70} Z={262} seed={2} /><AptDoor c={c} L={L} x0={-205} Z={260} no="13" open={neighbor} col="#3a2a24" /><Panel c={c} L={L} x0={-70} Z={262} />
  <WallX c={c} L={L} X={-235} z0={0} z1={262} /><AptDoor c={c} L={L} side X={-233} z0={70} no="14" col="#5a3020" x0={0} Z={0} />
  <Floor c={c} L={L} x0={-240} x1={80} z0={0} z1={280} />
  {/* потолок и провод с мёртвой лампочкой */}{(() => { const p = P(c); const a = p(-40, -280, 140), b = p(-40, -250, 140); return <g><line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#111" strokeWidth={2 * a[2]} /><circle cx={b[0]} cy={b[1] + 5 * b[2]} r={6 * b[2]} fill={shade('#8a8a80', lum(L, -40, -250, 140))} /></g>; })()}
</g>;

export const Door: React.FC<ShotP> = ({ t, T }) => { const [hx, hy] = handheld(t, 4, 'dr'); const br = Math.sin(t * 7.5);
  const c: Cam = { ...DOORCAM, z: DOORCAM.z + ease(t, .2, 3) * 40 };
  const beam = { X: lerp(-10, -25, ease(t, 0, 1)), Y: -120, Z: 110 };
  const L: Light[] = [{ X: beam.X, Y: -110, Z: beam.Z, r: 360, k: 1.4, warm: true }, { X: 20, Y: -120, Z: -100, r: 600, k: .7 }, { X: 150, Y: 70, Z: 420, r: 260, k: .45 }];
  const p = P(c); const nurs = p(-25, 0, 120);
  return <AbsoluteFill><Frame2 bg="#000" id="dr"><g transform={`translate(${hx},${hy})`}>
    <LandingSet c={c} L={L} t={t} />
    <InWorld c={c} who="alish" X={-25} Z={120} t={t} expr={t > 1.6 ? 'worried' : 'shock'} talk={tk('alish', T)} look={[0, .05]} dark={.35} seed={3} rimId="rimCold" lean={br * 1.2}
      arms={[{ hand: [-110, 520], pose: 'relaxed' }, { hand: [120, 330], pose: 'fist', hint: [1, .3] }]} />
    {(() => { const s = nurs[2] * 175 / 1130; return <g>
      <GymBag x={nurs[0] + 45 * nurs[2]} y={nurs[1] - 96 * nurs[2] * .19} s={nurs[2] * .19} dark={.3} />
      {/* грязь на коленях и пар изо рта */}{[-1, 1].map(d => <ellipse key={d} cx={nurs[0] + d * 34 * s} cy={nurs[1] - 230 * s} rx={30 * s} ry={22 * s} fill="#4a3a26" opacity={.7} />)}
      {[0, 1].map(i => { const a = ((t * .9 + i * .5) % 1); return <ellipse key={i} cx={nurs[0] + 20 * s + a * 40 * s} cy={nurs[1] - 870 * s - a * 50 * s} rx={(30 + a * 60) * s} ry={(18 + a * 30) * s} fill="#dfe8f5" opacity={(1 - a) * .3} style={{ filter: 'blur(6px)' }} />; })}</g>; })()}
    {/* луч Беки: пятно на Нурсултане */}<ellipse cx={nurs[0]} cy={nurs[1] - 280} rx={260} ry={420} fill="#fff1d0" opacity={.1} style={{ filter: 'blur(40px)', mixBlendMode: 'screen' } as any} />
    {/* проём квартиры: косяки, полотно двери открыто внутрь (слева), стены прихожей */}
    {(() => { const fl = p(-48, 0, -20), fr = p(48, 0, -20), tl = p(-48, -205, -20), tr = p(48, -205, -20);
      const hinge = p(-48, 0, -20), ht = p(-48, -205, -20), e = p(-30, 0, -108), et = p(-30, -205, -108);
      return <g><path d={`M0,0 L1080,0 L1080,1920 L0,1920Z M${tl[0]},${tl[1]} L${fl[0]},${fl[1]} L${fr[0]},${fr[1]} L${tr[0]},${tr[1]}Z`} fill="#0b0908" fillRule="evenodd" />
        <path d={`M${tl[0] - 26},${tl[1] - 26} L${tr[0] + 26},${tr[1] - 26} L${tr[0] + 26},${fr[1]} L${tr[0]},${fr[1]} L${tr[0]},${tr[1]} L${tl[0]},${tl[1]} L${tl[0]},${fl[1]} L${tl[0] - 26},${fl[1]}Z`} fill="#2a1e16" />
        <path d={`M${hinge[0]},${hinge[1]} L${ht[0]},${ht[1]} L${et[0]},${et[1]} L${e[0]},${e[1]}Z`} fill="#3a1e14" />{Array.from({ length: 10 }, (_, i) => { const q = p(-40, -30 - i * 18, -60); return <circle key={i} cx={q[0]} cy={q[1]} r={3} fill="#a8804a" opacity={.6} />; })}
        <rect x={0} y={fl[1]} width={1080} height={1920 - fl[1]} fill="#0e0b09" /></g>; })()}
    {/* пацаны спиной на переднем плане; Бека светит */}
    <g opacity={.95}><Back who="dias" x={120} y={1640} s={1.3} t={t} turn={.15} /><Back who="beka" x={900} y={1700} s={1.45} t={t} turn={tk('beka', T) ? -.5 : -.25} /></g>
    <path d="M980,1560 L620,1080 L470,1100Z" fill="#fff1d0" opacity={.07} style={{ filter: 'blur(20px)' }} />
  </g></Frame2></AbsoluteFill>; };

// ── 4. КАРТОЧКА-ХАРАКТЕРИСТИКА: Нурсултан крупно в дверях; карточка как у бойца перед боем ──
const Glove: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`}><path d="M-16,-6 Q-20,30 0,34 Q22,32 20,0 Q18,-16 0,-15 Q-14,-15 -16,-6Z" fill="#d0302a" /><path d="M-16,12 Q-28,8 -26,-4 Q-22,-12 -14,-8" fill="#a8201c" /><rect x={-14} y={24} width={30} height={10} rx={3} fill="#f0e8dc" /></g>;
const Row: React.FC<{ y: number; k: number; icon: React.ReactNode; a: string; b: string }> = ({ y, k, icon, a, b }) => <g transform={`translate(${(1 - k) * -60},${y})`} opacity={k}>
  <g transform="translate(40,0)">{icon}</g><text x={84} y={-2} fontFamily="Mont" fontWeight={800} fontSize={34} fill="#fff">{a}</text>
  <text x={84} y={34} fontFamily="Int" fontWeight={600} fontSize={25} fill="#b8bcc8">{b}</text></g>;
export const Tag8: React.FC<ShotP> = ({ t, T }) => { const c: Cam = { x: -20, y: -150, z: -40 + ease(t, 0, 3.8) * 25, f: 900, cy: 1000 }; const [hx, hy] = handheld(t, 3, 'tg8');
  const L: Light[] = [{ X: -20, Y: -130, Z: 60, r: 360, k: 1.4, warm: true }, { X: 150, Y: 70, Z: 420, r: 260, k: .45 }];
  const k0 = ease(t, .15, .45), r = (a: number) => ease(t, a, a + .25);
  return <AbsoluteFill><Frame2 bg="#000" id="tg"><g transform={`translate(${hx},${hy})`}><LandingSet c={c} L={L} t={t} />
    <InWorld c={c} who="alish" X={-15} Z={150} t={t} expr="worried" talk={tk('alish', T)} look={[-.25, .05]} dark={.3} seed={3} rimId="rimCold"
      arms={[{ hand: [-110, 520], pose: 'relaxed' }, { hand: [120, 330], pose: 'fist', hint: [1, .3] }]} /></g>
    <rect width={1080} height={1920} fill="#05060c" opacity={k0 * .35} />
    {/* карточка */}<g transform={`translate(${40 + (1 - k0) * -500},150)`} opacity={k0}>
      <rect x={0} y={0} width={700} height={560} rx={22} fill="#0c0e14" opacity={.92} stroke="#2a2e38" strokeWidth={3} /><rect x={0} y={0} width={16} height={560} rx={8} fill="#d0302a" />
      <text x={40} y={58} fontFamily="JBM" fontWeight={800} fontSize={24} letterSpacing={4} fill="#e5383b">◉ ИЗ МЕТРО · 20:05</text>
      <text x={38} y={140} fontFamily="Unb" fontWeight={900} fontSize={78} fill="#fff">НУРСУЛТАН</text>
      <Row y={210} k={r(.9)} icon={<Glove x={0} y={-12} s={1.1} />} a="Бывший боксёр" b="КМС · бросил после травмы, но тренируется" />
      <Row y={300} k={r(1.4)} icon={<g transform="translate(0,-12)"><path d="M-22,-4 L0,-16 L22,-4 L0,8Z" fill="#7fb2ff" /><path d="M-12,2 L-12,14 Q0,22 12,14 L12,2" fill="#5a8ad8" /></g>} a="КБТУ" b="учится вместе с пацанами" />
      <Row y={390} k={r(1.9)} icon={<g transform="translate(0,-12)"><rect x={-18} y={-16} width={36} height={30} rx={4} fill="#ffd27a" /><text x={0} y={8} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={18} fill="#1a1a20">11</text></g>} a="Одноклассник Диаса" b="11 «Б», за одной партой" />
      <g opacity={r(2.3)}><line x1={40} y1={470} x2={660} y2={470} stroke="#2a2e38" strokeWidth={2} />
        <text x={40} y={515} fontFamily="Int" fontWeight={700} fontSize={26} fill="#8a90a0">Удар держит. На вопросы —</text><text x={420} y={515} fontFamily="Int" fontWeight={800} fontSize={26} fill="#ffc65a">уходит в защиту.</text></g>
    </g></Frame2></AbsoluteFill>; };
