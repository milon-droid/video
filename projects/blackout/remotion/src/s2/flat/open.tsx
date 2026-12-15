// «Блэкаут» с.2 v15 (2026-12-15, отзыв пользователя): начало серии заново —
// нарезка главных моментов → клиффхэнгер с.1 (стук, лица пацанов) → заставка на звук двери → вид от двери в подъезд на Нурсултана →
// карточка-характеристика. Подъезд — одна модель (stairwell.tsx) на все планы.
import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from 'remotion';
import '../../fonts';
import { FT } from '../../fd/ftext';
import { Hud, WHO_COL } from '../../s1/ui';
import { Who } from '../../s1/rig';
import { Back } from '../../s1/ShotsB';
import { ShotP, Frame2, tk } from '../common2';
import { SHOT, VO_AT } from '../timeline.mjs';
import { Close, Hook2 } from '../ShotsA2';
import * as G from '../ShotsG2';
import * as Fl from './Shots';
import { P, Cam, ease, lerp, clamp, hash, handheld, InWorld } from '../kit';
import { Light, Floor, WallZ, WallX, Flight, Window, Panel, AptDoor, lum, shade, Q } from './stairwell';

const vo = (id: string, T: number, t: number) => VO_AT(id) - (T - t);

// ── 1. РЕКАП С.1 живыми кадрами: новости → самолёт → тряска → грозы → город гаснет → письмо Аружан → стук → глазок (лампа искрит, тень) ──
// v18 (2026-12-15, «хук с заставкой сократить до 10 секунд»): рекап 6.1 с, без отдельного клипа стука (стук — следующим кадром)
const REC = [.8, .5, .6, .7, .7, 1.2, 2.15]; // истребитель · город · КБТУ · нет сети · город гаснет · мама не отвечает · глазок
const CLIP = [1, 2, 3, 4, 5, 6, 8], CL0 = [0, 0, 0, 0, 0, 0, .5]; // номер клипа c*.mp4 и сдвиг начала, с
export const Cold: React.FC<ShotP> = ({ t }) => { let a = 0; let i = 0; for (; i < REC.length - 1; i++) { if (t < a + REC[i]) break; a += REC[i]; } const k = t - a;
  const last = i === REC.length - 1; const fl = last ? 0 : 1 - ease(k, 0, .1);
  return <AbsoluteFill style={{ background: '#000' }}>
    {REC.map((d, j) => { const f0 = Math.round(REC.slice(0, j).reduce((x, y) => x + y, 0) * 30); return <Sequence key={j} from={f0} durationInFrames={Math.round(d * 30)}>
      <AbsoluteFill style={{ transform: `scale(${j === i ? 1.02 + .025 * k : 1})`, filter: j < REC.length - 1 ? 'saturate(.8) contrast(1.05)' : undefined }}><OffthreadVideo src={staticFile(`s2/recap/c${CLIP[j]}.mp4`)} startFrom={Math.round(CL0[j] * 30)} muted style={{ width: 1080, height: 1920 }} /></AbsoluteFill></Sequence>; })}
    <AbsoluteFill style={{ background: '#fff6e4', opacity: fl * .45, mixBlendMode: 'screen' }} />
  </AbsoluteFill>; };

// ── 2. СТУК: на каждый удар — лицо (Бека, Диас, Алихан) в свете фонаря; потом закрытая дверь, голос из-за неё ──
const FACES: [Who, [number, number]][] = [['beka', [.45, -.05]], ['dias', [-.4, 0]], ['alik', [.35, .05]]];
export const Knock: React.FC<ShotP> = ({ t, T, dur }) => { const HITS = [.05, .45, .85]; // v18: короче, только лица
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
// площадка 4-го этажа — та же, что в глазке с.1: дальняя стена со щитком (дверца открыта, провода, копоть) и трафаретом «ЭТАЖ 4»,
// аварийная лампа под потолком (сгорела), слева дверь 47 (дерматин), справа — лестница вниз с деревянными перилами
export const BurntPanel: React.FC<{ c: Cam; L: Light[]; x0: number; Z: number; t: number; smoke?: number }> = ({ c, L, x0, Z, t, smoke = 1 }) => { const p = P(c);
  const a = p(x0, -200, Z - 1), b = p(x0 + 80, -100, Z - 1); const w = b[0] - a[0], h = b[1] - a[1]; const v = lum(L, x0 + 40, -150, Z);
  return <g><path d={`M${a[0] - w * .2},${a[1]} Q${a[0] + w * .4},${a[1] - h * 1.6} ${a[0] + w * 1.1},${a[1] - h * 2.2} L${a[0] + w * .9},${a[1]}Z`} fill="#0a0806" opacity={.55} />
    <rect x={a[0]} y={a[1]} width={w} height={h} fill={shade('#5a5a54', v)} stroke="#141412" strokeWidth={Math.max(1, 3 * a[2])} />
    <rect x={a[0] + w * .08} y={a[1] + h * .1} width={w * .84} height={h * .8} fill={shade('#2a2a28', v)} />
    {Array.from({ length: 4 }, (_, i) => <rect key={i} x={a[0] + w * (.14 + i * .2)} y={a[1] + h * .25} width={w * .12} height={h * .3} rx={2} fill={i === 2 ? '#0a0806' : shade('#d8d4c8', v)} />)}
    {/* обгоревший автомат, оплавленный провод */}<ellipse cx={a[0] + w * .6} cy={a[1] + h * .4} rx={w * .18} ry={h * .25} fill="#000" opacity={.7} />
    <path d={`M${a[0] + w * .2},${a[1]} Q${a[0]},${a[1] - h * .9} ${a[0] - w * .5},${a[1] - h * 1.4} M${a[0] + w * .7},${a[1]} Q${a[0] + w * .9},${a[1] - h} ${a[0] + w * 1.5},${a[1] - h * 1.5} M${a[0] + w * .5},${b[1]} Q${a[0] + w * .55},${b[1] + h * .4} ${a[0] + w * .3},${b[1] + h * .9}`} stroke="#0c0c0b" strokeWidth={Math.max(1, 4 * a[2])} fill="none" />
    {/* дверца щитка открыта к нам */}<path d={`M${b[0]},${a[1]} L${b[0] + w * .45},${a[1] + h * .08} L${b[0] + w * .45},${b[1] + h * .05} L${b[0]},${b[1]}Z`} fill={shade('#4a4a44', v)} />
    {/* искорка и дым */}{Math.sin(t * 11) > .93 && <circle cx={a[0] + w * .6} cy={a[1] + h * .4} r={6 * a[2]} fill="#fff3c0" />}
    {smoke > 0 && [0, 1, 2, 3].map(i => { const k = ((t * .35 + i / 4) % 1); return <ellipse key={i} cx={a[0] + w * (.5 + k * .4)} cy={a[1] - k * h * 2.4} rx={w * (.2 + k * .5)} ry={h * (.12 + k * .3)} fill="#8a8a88" opacity={(1 - k) * .18 * smoke} style={{ filter: 'blur(8px)' }} />; })}</g>; };
// v19 (2026-12-15: «подъезд на этом кадре пустоватый»): жилые следы — объявления на скотче, кабель к щитку под потолком,
// облупленная краска, надписи маркером, коврик у 47-й, мешок с мусором в углу, банка-пепельница на перилах
export const LandingDetails: React.FC<{ c: Cam; L: Light[] }> = ({ c, L }) => { const p = P(c); const v = (X: number, Y: number, Z: number) => lum(L, X, Y, Z);
  const quad = (pts: number[][]) => pts.map(q => p(q[0], q[1], q[2])).map(q => q[0] + ',' + q[1]).join(' ');
  return <g>
    {/* облупленная краска на зелёной панели дальней стены */}{[[-200, -60, 30], [-70, -30, 22], [30, -90, 18]].map(([x, y, r], i) => { const a = p(x, y, 261); return <path key={'pl' + i} d={`M${a[0] - r * a[2]},${a[1]} q${r * .6 * a[2]},${-r * .9 * a[2]} ${r * 1.4 * a[2]},${-r * .2 * a[2]} q${r * .7 * a[2]},${r * .5 * a[2]} ${r * .2 * a[2]},${r * .9 * a[2]} q${-r * .9 * a[2]},${r * .5 * a[2]} ${-r * 1.6 * a[2]},${-r * .7 * a[2]}Z`} fill={shade('#a8a092', v(x, y, 261) * .8)} opacity={.75} />; })}
    {/* объявления на скотче */}{[[28, -105, -4, 40, 52], [72, -98, 5, 34, 44], [-200, -125, 2, 50, 30]].map(([x, y, r, w, h], i) => { const a = p(x, y, 260), b = p(x + w, y + h, 260); const lv = v(x + w / 2, y, 260);
      return <g key={'ad' + i} transform={`rotate(${r} ${a[0]} ${a[1]})`}><rect x={a[0]} y={a[1]} width={b[0] - a[0]} height={b[1] - a[1]} fill={shade(i === 2 ? '#e8d27a' : '#e8e4da', lv + .1)} />
        {[.25, .45, .65, .8].map((f, j) => <rect key={j} x={a[0] + (b[0] - a[0]) * .12} y={a[1] + (b[1] - a[1]) * f} width={(b[0] - a[0]) * (j === 0 ? .76 : .6)} height={Math.max(1, 2.5 * a[2])} fill={shade('#3a3a3a', lv + .1)} />)}
        <rect x={a[0] + (b[0] - a[0]) * .35} y={a[1] - 4 * a[2]} width={(b[0] - a[0]) * .3} height={9 * a[2]} fill="#d8d0a8" opacity={.55} /></g>; })}
    {/* надписи маркером */}{(() => { const a = p(-215, -60, 261); return <path d={`M${a[0]},${a[1]} l${14 * a[2]},${-18 * a[2]} l${10 * a[2]},${16 * a[2]} l${12 * a[2]},${-20 * a[2]} m${10 * a[2]},${4 * a[2]} q${12 * a[2]},${-14 * a[2]} ${20 * a[2]},${2 * a[2]} q${-8 * a[2]},${14 * a[2]} ${-18 * a[2]},${6 * a[2]}`} stroke="#141414" strokeWidth={Math.max(1, 2.5 * a[2])} fill="none" opacity={.7} />; })()}
    {/* кабель от щитка под потолком */}{(() => { const a = p(150, -200, 260), b = p(150, -272, 260), d = p(-236, -272, 260), e = p(-236, -272, 40); return <path d={`M${a[0]},${a[1]} L${b[0]},${b[1]} L${d[0]},${d[1]} L${e[0]},${e[1]}`} stroke="#101012" strokeWidth={Math.max(2, 4 * a[2])} fill="none" />; })()}
    {(() => { const a = p(60, -272, 260), b = p(-120, -272, 260); return [0, 1, 2, 3].map(i => { const x = a[0] + (b[0] - a[0]) * i / 3; return <rect key={'cl' + i} x={x - 3 * a[2]} y={a[1] - 3 * a[2]} width={6 * a[2]} height={8 * a[2]} fill="#c8c0ae" opacity={.4} />; }); })()}
    {/* коврик у 47-й */}<polygon points={quad([[-236, 0, 95], [-170, 0, 95], [-170, 0, 175], [-236, 0, 175]])} fill={shade('#5a2a22', v(-200, 0, 135) + .05)} />
    <polygon points={quad([[-230, 0, 101], [-176, 0, 101], [-176, 0, 169], [-230, 0, 169]])} fill="none" stroke={shade('#8a4a32', v(-200, 0, 135))} strokeWidth={2} />
    {/* мешок с мусором в углу у щитка */}{(() => { const a = p(-215, 0, 240); const s = a[2]; const lv = v(-215, -20, 240);
      return <g><ellipse cx={a[0]} cy={a[1]} rx={34 * s} ry={8 * s} fill="#000" opacity={.4} /><path d={`M${a[0] - 30 * s},${a[1]} Q${a[0] - 36 * s},${a[1] - 50 * s} ${a[0] - 6 * s},${a[1] - 60 * s} L${a[0] - 2 * s},${a[1] - 72 * s} L${a[0] + 8 * s},${a[1] - 60 * s} Q${a[0] + 36 * s},${a[1] - 46 * s} ${a[0] + 30 * s},${a[1]}Z`} fill={shade('#1c1e24', lv + .25)} />
        <path d={`M${a[0] - 14 * s},${a[1] - 44 * s} q${10 * s},${8 * s} ${24 * s},${-4 * s}`} stroke={shade('#5a6070', lv + .2)} strokeWidth={2 * s} fill="none" /></g>; })()}
  </g>; };
export const LandingSet: React.FC<{ c: Cam; L: Light[]; t: number; neighbor?: number; lamp?: number }> = ({ c, L, t, neighbor = 0, lamp = 0 }) => { const p = P(c); return <g>
  <rect width={1080} height={1920} fill="#030306" />
  {/* лестница вниз справа: марш уходит от нас, за ним — тёмный пролёт */}
  <WallX c={c} L={L} X={238} z0={30} z1={300} y0={0} y1={144} top={-280} />
  <Flight c={c} L={L} x0={62} x1={236} z0={40} y0={0} n={9} dz={28} dy={16} railSide={-1} />
  <WallZ c={c} L={L} x0={-238} x1={238} Z={262} seed={2} />
  {(() => { const q = p(-150, -175, 261); return <FT mw={120 * q[2]} x={q[0]} y={q[1]} fontFamily="Int" fontWeight={800} fontSize={Math.max(8, 26 * q[2])} fill={shade('#2a2620', .9)} opacity={.6} transform={`rotate(-3 ${q[0]} ${q[1]})`}>ЭТАЖ 4</FT>; })()}
  <BurntPanel c={c} L={L} x0={110} Z={262} t={t} />
  <WallX c={c} L={L} X={-238} z0={0} z1={262} /><AptDoor c={c} L={L} side X={-236} z0={90} no="47" col="#3b2418" open={neighbor} x0={0} Z={0} />
  <Floor c={c} L={L} x0={-240} x1={62} z0={0} z1={262} />
  <LandingDetails c={c} L={L} />
  {/* потолок (2026-12-15: «где потолок?» — его не было): побелка с потёками и трещиной над площадкой и над маршем */}
  {[[-240, 238, 0, 262], [62, 238, -20, 300]].map(([x0, x1, z0, z1], i) => <Q key={'ce' + i} c={c} L={L} pts={[[x0, -280, z0], [x1, -280, z0], [x1, -280, z1], [x0, -280, z1]]} col="#5e5a52" />)}
  {(() => { const a = p(-180, -280, 40), b = p(60, -280, 200), d = p(150, -280, 120); return <path d={`M${a[0]},${a[1]} Q${d[0]},${d[1]} ${b[0]},${b[1]}`} stroke="#3a362e" strokeWidth={2} fill="none" opacity={.6} />; })()}
  {/* потолок и аварийная лампа (сгорела, решётка) */}
  {(() => { const a = p(-40, -280, 150), b = p(40, -266, 150); const v = lum(L, 0, -270, 150); return <g><rect x={a[0]} y={a[1]} width={b[0] - a[0]} height={b[1] - a[1]} rx={4 * a[2]} fill="#1b1a18" />
    <rect x={a[0] + 4 * a[2]} y={a[1] + 3 * a[2]} width={b[0] - a[0] - 8 * a[2]} height={b[1] - a[1] - 6 * a[2]} rx={3 * a[2]} fill={lamp > 0 ? '#ffe9b0' : shade('#4a4538', v + .1)} />
    {Array.from({ length: 5 }, (_, i) => { const x = a[0] + (b[0] - a[0]) * (i + .5) / 5; return <line key={i} x1={x} y1={a[1]} x2={x} y2={b[1]} stroke="#111" strokeWidth={Math.max(1, 1.5 * a[2])} />; })}</g>; })()}
</g>; };

export const Door: React.FC<ShotP> = ({ t, T }) => { const [hx, hy] = handheld(t, 4, 'dr'); const br = Math.sin(t * 7.5);
  const c: Cam = { ...DOORCAM, z: DOORCAM.z + ease(t, .2, 3) * 40 };
  const beam = { X: lerp(-10, -25, ease(t, 0, 1)), Y: -120, Z: 40 };
  // v18 («свет горит, когда открыл дверь»): света в подъезде нет — только фонарь Беки из-за камеры, пятно на Нурсе; потолок и дальняя стена почти в темноте
  const L: Light[] = [{ X: beam.X, Y: -80, Z: beam.Z - 10, r: 300, k: 1.2 }, { X: -40, Y: -130, Z: 200, r: 260, k: .45 }, { X: 0, Y: -90, Z: -140, r: 260, k: .25 }]; // фонарь на Нурсе + его отсвет на стене за ним
  const p = P(c); const nurs = p(-20, 0, 35);
  return <AbsoluteFill><Frame2 bg="#000" id="dr"><g transform={`translate(${hx},${hy})`}>
    <LandingSet c={c} L={L} t={t} />
    <InWorld c={c} who="alish" X={-20} Z={35} t={t} expr={t > 1.6 ? 'worried' : 'shock'} talk={tk('alish', T)} look={[0, .05]} dark={.35} seed={3} rimId="rimCold" lean={br * 1.2}
      arms={[{ hand: [-110, 520], pose: 'relaxed' }, { hand: [120, 330], pose: 'fist', hint: [1, .3] }]} />
    {(() => { const s = nurs[2] * 175 / 1130; return <g>
      {/* сумка — во вставке Gloves */}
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

// ── 4. ЗНАКОМСТВО (выбран вариант D): Нурсултан в дверях, справа сверху прилетает наклейка с пластырем — как у героев с.1 ──
export const Tag8: React.FC<ShotP> = ({ t, T }) => { const c: Cam = { x: -10, y: -150, z: -150 + ease(t, 0, 3.4) * 40, f: 900, cy: 960 }; const [hx, hy] = handheld(t, 2.5, 'tg8');
  const L: Light[] = [{ X: -20, Y: -80, Z: 30, r: 300, k: 1.2 }, { X: -40, Y: -130, Z: 200, r: 260, k: .45 }, { X: 0, Y: -90, Z: -140, r: 260, k: .25 }]; // v18: только фонарь Беки
  const k = ease(t, .3, .55);
  return <AbsoluteFill><Frame2 bg="#000" id="tg"><g transform={`translate(${hx},${hy})`}><LandingSet c={c} L={L} t={t} />
    <InWorld c={c} who="alish" X={-20} Z={35} t={t} expr={tk('dias', T) ? 'worried' : 'focus'} talk={tk('alish', T)} look={tk('dias', T) ? [.25, .12] : [0, .05]} dark={.25} seed={3} rimId="rimCold"
      arms={[{ hand: [-110, 520], pose: 'relaxed' }, { hand: [120, 330], pose: 'fist', hint: [1, .3] }]} /></g>
    {/* v19: глубина — мы смотрим из квартиры: косяк двери по краям и плечи ребят на переднем плане (в расфокусе) */}
    <g style={{ filter: 'blur(6px)' }}><rect x={-20} y={0} width={110} height={1920} fill="#2a1a12" /><rect x={84} y={0} width={14} height={1920} fill="#4a3020" />
      <rect x={1000} y={0} width={100} height={1920} fill="#24160e" /><rect x={988} y={0} width={14} height={1920} fill="#3e2818" />
      <g opacity={.97}><Back who="dias" x={90} y={1760} s={1.45} t={t} turn={.2} /><Back who="beka" x={1010} y={1800} s={1.55} t={t} turn={-.3} /></g></g>
    <g transform={`translate(${(1 - k) * 120},${(1 - k) * -60})`}><TagFig2 v="D" k={k} /></g>
  </Frame2></AbsoluteFill>; };

// ── 4б. СУМКА: вставка — расстёгнутая спортивная сумка в луче фонаря: красные потёртые перчатки, бинты, медаль «КМС» ──
export const Gloves: React.FC<ShotP> = ({ t }) => { const z = 1 + .07 * ease(t, 0, 2.4); const bx = lerp(-200, 260, ease(t, 0, 1.6)); const zip = ease(t, 1.5, 2.2);
  return <AbsoluteFill style={{ background: '#050505' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <defs><radialGradient id="glB" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff1d0" stopOpacity=".55" /><stop offset="1" stopColor="#fff1d0" stopOpacity="0" /></radialGradient>
      <clipPath id="glIn"><path d="M130,1000 Q540,520 950,1000 Q540,1480 130,1000Z" /></clipPath></defs>
    <g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
      {/* плитка прихожей, сумка */}<rect width={1080} height={1920} fill="#2a241e" />{Array.from({ length: 6 }, (_, i) => <line key={i} x1={0} y1={300 + i * 300} x2={1080} y2={260 + i * 300} stroke="#1a1612" strokeWidth={6} />)}
      <path d="M30,1000 Q10,560 540,500 Q1070,560 1050,1000 Q1070,1460 540,1500 Q10,1460 30,1000Z" fill="#1c2230" /><path d="M120,780 Q300,700 480,760 M620,1300 Q800,1350 960,1260" stroke="#2a3244" strokeWidth={12} fill="none" opacity={.8} />{/* раздутые бока — вещей больше, чем места */}{[-1, 1].map(d => <path key={d} d={`M60,${1000 + d * 330} Q540,${1000 + d * 470} 1020,${1000 + d * 330}`} stroke="#11151e" strokeWidth={10} fill="none" />)}
      {/* ручки и логотип */}<path d="M300,600 Q540,380 780,600" stroke="#11151e" strokeWidth={34} fill="none" /><rect x={430} y={1330} width={220} height={60} rx={10} fill="#d0442a" />
      <g clipPath="url(#glIn)"><rect x={100} y={500} width={900} height={1000} fill="#07080c" />
        {/* v20b (просьба: «сумка набита бытовым — будто ушёл из дома, а не с тренировки»): вещи плотно, друг на друге */}
        {/* стопка одежды: свитер, футболки */}{['#5a6a4a', '#8a3a3a', '#3a4a6a', '#c8b89a'].map((c, i) => <g key={'cl' + i} transform={`translate(${250 + i * 18},${640 + i * 62}) rotate(${-8 + i * 5})`}>
          <rect x={-170} y={-38} width={360} height={76} rx={24} fill={c} /><path d="M-150,0 Q10,14 170,-2" stroke="#000" strokeWidth={5} opacity={.25} fill="none" /></g>)}
        {/* полотенце в полоску */}<g transform="translate(700,700) rotate(14)"><rect x={-190} y={-70} width={380} height={140} rx={40} fill="#e8d8b0" />{[-120, -60, 0, 60, 120].map(x => <rect key={x} x={x - 8} y={-70} width={16} height={140} fill="#c86a3a" opacity={.8} />)}</g>
        {/* тапочки */}{[0, 1].map(i => <g key={'sl' + i} transform={`translate(${770 + i * 70},${1010 + i * 30}) rotate(${-30 + i * 14})`}><ellipse rx={56} ry={120} fill="#3a5a8a" /><ellipse cy={-40} rx={52} ry={50} fill="#4a6a9a" /><path d="M-50,-50 Q0,-90 50,-50" stroke="#2a4a7a" strokeWidth={10} fill="none" /></g>)}
        {/* банка тушёнки */}<g transform="translate(560,1060) rotate(-8)"><rect x={-70} y={-90} width={140} height={180} rx={12} fill="#b8bcc4" /><rect x={-70} y={-50} width={140} height={90} fill="#c8342a" /><ellipse cy={-90} rx={70} ry={18} fill="#d8dce2" />
          <FT mw={120} y={8} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={26} fill="#fff">ТУШЁНКА</FT></g>
        {/* лапша-стакан */}<g transform="translate(380,1100) rotate(10)"><path d="M-70,-90 L70,-90 L54,90 L-54,90Z" fill="#f2c23a" /><rect x={-74} y={-104} width={148} height={22} rx={6} fill="#e8e4da" /><path d="M-40,-30 Q0,-60 40,-30 Q0,0 -40,-30" fill="#d8402a" /></g>
        {/* зубная щётка и паста */}<g transform="translate(250,960) rotate(-28)"><rect x={-140} y={-10} width={240} height={20} rx={10} fill="#3ab0d8" /><rect x={100} y={-16} width={50} height={32} rx={6} fill="#f4f4f4" /></g>
        <g transform="translate(300,1010) rotate(-12)"><rect x={-120} y={-24} width={220} height={48} rx={14} fill="#f4f4f4" /><rect x={-120} y={-24} width={70} height={48} rx={10} fill="#2a6ad8" /></g>
        {/* документы в обложке */}<g transform="translate(470,860) rotate(6)"><rect x={-90} y={-62} width={180} height={124} rx={8} fill="#1e4a8a" /><circle r={24} fill="#d8b040" opacity={.8} /></g>
        {/* зарядка с проводом */}<g transform="translate(640,880)"><rect x={-30} y={-30} width={60} height={60} rx={10} fill="#f0f0f0" /><path d="M30,0 Q120,-20 110,60 Q90,130 0,110 Q-80,90 -60,160" stroke="#f0f0f0" strokeWidth={9} fill="none" /></g>
        {/* носки рулоном */}<g transform="translate(830,840)"><ellipse rx={48} ry={36} fill="#7a7a82" /><ellipse rx={30} ry={22} fill="#9a9aa2" /></g>
        {/* одна перчатка сверху — он боксёр, но сумка не спортивная */}<g transform="translate(600,1260) rotate(-22) scale(.8)">
          <path d="M-150,-60 Q-170,-220 0,-240 Q170,-230 160,-40 Q150,120 40,150 L-60,150 Q-150,120 -150,-60Z" fill="#a8201c" /><path d="M-150,-10 Q-230,-30 -220,-110 Q-200,-170 -140,-140" fill="#8a1a18" />
          <rect x={-80} y={110} width={140} height={60} rx={14} fill="#f0e8dc" /></g>
      </g>
      {/* края молнии: зубчики по обеим губам; к концу губы смыкаются — он прячет */}
      {[-1, 1].map(d => <path key={d} d={`M130,1000 Q540,${1000 + d * 480 * (1 - zip * .97)} 950,1000`} stroke="#c8c8d0" strokeWidth={14} strokeDasharray="8 8" fill="none" />)}
      <path d={`M130,1000 Q540,${1000 - 480 * (1 - zip * .97)} 950,1000 Q540,520 130,1000Z`} fill="#1c2230" opacity={zip > 0 ? 1 : 0} />
      <path d={`M130,1000 Q540,${1000 + 480 * (1 - zip * .97)} 950,1000 Q540,1480 130,1000Z`} fill="#1c2230" opacity={zip > 0 ? 1 : 0} />
      {/* вещи вылезают через край: рукав свитера свисает наружу, полотенце горкой над молнией — сумка набита до отказа */}
      <g opacity={1 - ease(zip, .2, .7)}><path d="M250,860 Q300,780 380,800 Q330,900 300,1060 Q280,1160 230,1180 Q190,1170 200,1120 Q240,1000 250,860Z" fill="#5a6a4a" /><path d="M200,1110 Q215,1140 232,1180" stroke="#4a5a3a" strokeWidth={22} fill="none" />
        <path d="M560,770 Q640,660 760,690 Q840,720 820,800 Q700,760 600,800Z" fill="#e8d8b0" />{[620, 690, 760].map(x => <path key={x} d={`M${x},${700 + (x - 620) * .1} L${x - 20},${790}`} stroke="#c86a3a" strokeWidth={14} />)}</g>
      {zip > .6 && <g opacity={ease(zip, .6, 1)}><path d="M600,990 L700,930 L720,1010Z" fill="#e8d8b0" /><rect x={640} y={950} width={12} height={60} fill="#c86a3a" transform="rotate(-30 646 980)" /><path d="M380,1000 Q360,940 300,950 Q250,960 260,900" stroke="#f0f0f0" strokeWidth={9} fill="none" /></g>}{/* не закрывается до конца: торчит полотенце и провод */}
      <ellipse cx={540 + bx} cy={1000} rx={520} ry={420} fill="url(#glB)" style={{ mixBlendMode: 'screen' } as any} />
    </g></svg></AbsoluteFill>; };

// ── варианты «фигурки над головой» для знакомства (2026-12-15, просьба: «просто фигурку, что будет выше него», 3 варианта) ──
// A — наклейка-перчатка · B — чемпионский пояс · C — табличка раунда («как у ринг-гёрл»)
export const TagFig: React.FC<{ v: 'A' | 'B' | 'C'; k?: number }> = ({ v, k = 1 }) => <g opacity={k} transform={`translate(540,640) rotate(${v === "B" ? 0 : -5}) scale(${.85 + .15 * k})`}>
  {v === 'A' && <g>{/* перчатка-плашка: бумага, вырезанная по контуру перчатки */}
    <path d="M-250,-80 Q-260,-190 -110,-200 L170,-200 Q270,-190 270,-70 Q275,60 170,90 L-120,90 Q-200,85 -230,30 Q-330,20 -320,-60 Q-310,-130 -240,-110Z" fill="#000" opacity={.35} transform="translate(8,10)" />
    <path d="M-250,-80 Q-260,-190 -110,-200 L170,-200 Q270,-190 270,-70 Q275,60 170,90 L-120,90 Q-200,85 -230,30 Q-330,20 -320,-60 Q-310,-130 -240,-110Z" fill="#c8242a" />
    <path d="M-120,90 L170,90 L170,150 L-120,150Z" fill="#f1ede4" />{[0, 1, 2, 3].map(i => <line key={i} x1={-80 + i * 70} y1={98} x2={-60 + i * 70} y2={142} stroke="#8a8478" strokeWidth={6} />)}
    <FT mw={440} x={-200} y={-80} fontFamily="Unb" fontWeight={900} fontSize={62} fill="#fff">НУРСУЛТАН</FT>
    <FT mw={440} x={-198} y={0} fontFamily="Int" fontWeight={800} fontSize={30} fill="#ffd8cc">бьёт первым.</FT>
    <FT mw={440} x={-198} y={44} fontFamily="Int" fontWeight={800} fontSize={30} fill="#ffd8cc">рассказывает последним.</FT></g>}
  {v === 'B' && <g>{/* чемпионский пояс: кожаный ремень, золотая бляха с именем */}
    <path d="M-500,-40 Q0,-70 500,-40 L500,60 Q0,30 -500,60Z" fill="#000" opacity={.35} transform="translate(0,12)" />
    <path d="M-500,-40 Q0,-70 500,-40 L500,60 Q0,30 -500,60Z" fill="#1a1a1e" />{[-1, 1].map(d => <g key={d}>{[0, 1, 2].map(i => <circle key={i} cx={d * (330 + i * 60)} cy={8} r={20} fill="#c8a040" stroke="#8a6a20" strokeWidth={4} />)}</g>)}
    <path d="M-230,-150 L230,-150 Q290,-40 230,150 L-230,150 Q-290,-40 -230,-150Z" fill="#c8a040" stroke="#8a6a20" strokeWidth={8} />
    <path d="M-200,-120 L200,-120 Q250,-40 200,120 L-200,120 Q-250,-40 -200,-120Z" fill="#e0bc58" />
    <FT mw={360} x={0} y={-60} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={24} letterSpacing={4} fill="#6a4c10">ЭКС-КМС · БОКС</FT>
    <FT mw={380} x={0} y={20} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={58} fill="#3a2a08">НУРСУЛТАН</FT>
    <FT mw={360} x={0} y={78} textAnchor="middle" fontFamily="Int" fontWeight={800} fontSize={26} fill="#6a4c10">чемпион по молчанию</FT></g>}
  {v === 'C' && <g>{/* табличка раунда: белая карточка на ручке, как между раундами */}
    <rect x={-14} y={150} width={28} height={200} fill="#2a2a2e" />
    <rect x={-250} y={-200} width={500} height={360} rx={18} fill="#000" opacity={.35} transform="translate(8,10)" /><rect x={-250} y={-200} width={500} height={360} rx={18} fill="#f4f2ec" />
    <rect x={-250} y={-200} width={500} height={70} rx={18} fill="#c8242a" /><FT mw={440} x={0} y={-150} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={30} letterSpacing={6} fill="#fff">РАУНД 2</FT>
    <FT mw={440} x={0} y={-40} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={62} fill="#16181e">НУРСУЛТАН</FT>
    <FT mw={440} x={0} y={20} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={28} fill="#5a5e66">одноклассник Диаса · КБТУ</FT>
    <FT mw={440} x={0} y={110} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={40} fill="#c8242a">экс-КМС 🥊</FT></g>}
</g>;
export const TagVar: React.FC<{ v: 'A' | 'B' | 'C' }> = ({ v }) => { const t = 1.5; const c: Cam = { x: -10, y: -150, z: -110, f: 900, cy: 960 };
  const L: Light[] = [{ X: -20, Y: -200, Z: 40, r: 320, k: 1.4, warm: true }, { X: 150, Y: 70, Z: 420, r: 260, k: .4 }];
  return <AbsoluteFill><Frame2 bg="#000" id={'tv' + v}><LandingSet c={c} L={L} t={t} />
    <InWorld c={c} who="alish" X={-20} Z={35} t={t} expr="focus" look={[0, .05]} dark={.25} seed={3} rimId="rimCold" arms={[{ hand: [-110, 520], pose: 'relaxed' }, { hand: [120, 330], pose: 'fist', hint: [1, .3] }]} />
    <TagFig v={v} /></Frame2></AbsoluteFill>; };

// ── v2 вариантов (2026-12-15: «ещё варианты, справа сверху, не перекрывать время; пояс хороший, но не под стиль»):
// в стиле наклеек с.1 (бумага, синее имя, красная черта) + боксёрский предмет. Правый верх: x 560…1030, y 210…560 — ниже и правее HUD.
// пластырь (2026-12-15: «пластырь вместо жёлтой приклеенной штуки») — телесный, подушечка посередине, дырочки
const Tape: React.FC<{ x: number; y: number; r: number; w?: number }> = ({ x, y, r, w = 130 }) => <g transform={`rotate(${r} ${x} ${y})`}>
  <rect x={x - w / 2} y={y - 20} width={w} height={40} rx={20} fill="#d9a77e" /><rect x={x - w * .17} y={y - 14} width={w * .34} height={28} rx={5} fill="#f0dcc8" />
  {[-1, 1].map(d => [0, 1, 2].map(i => <circle key={d + '' + i} cx={x + d * (w * .3 + (i % 2) * 10)} cy={y - 8 + i * 8} r={2.2} fill="#b8855c" />))}
  <rect x={x - w / 2} y={y - 20} width={w} height={10} rx={5} fill="#fff" opacity={.15} /></g>;
const GloveDoodle: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = '#c8242a' }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-34,-6 Q-38,-46 0,-50 Q38,-48 36,-8 Q34,24 12,30 L-14,30 Q-34,24 -34,-6Z" fill={col} /><path d="M-34,6 Q-54,2 -52,-16 Q-48,-30 -34,-24" fill={col} stroke="#00000033" strokeWidth={2} />
  <rect x={-18} y={28} width={32} height={14} rx={3} fill="#f1ede4" stroke="#8a8478" strokeWidth={2} /><path d="M-14,-30 Q4,-38 20,-30" stroke="#fff" strokeWidth={4} fill="none" opacity={.5} /></g>;
export const TagFig2: React.FC<{ v: 'D' | 'E' | 'F' | 'G'; k?: number }> = ({ v, k = 1 }) => <g opacity={k} transform={`translate(790,${v === 'G' ? 400 : 380}) rotate(${v === 'E' ? -3 : 5}) scale(${.85 + .15 * k})`}>
  {v === 'D' && <g>{/* D — наклейка как у Алихана + перчатка; имя — цветом его субтитров; пластырь */}
    <defs><linearGradient id="tgP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fbf8f1" /><stop offset=".55" stopColor="#efe9dc" /><stop offset="1" stopColor="#d9d1c0" /></linearGradient>
      <linearGradient id="tgC" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9c0ae" /><stop offset="1" stopColor="#f6f1e6" /></linearGradient></defs>
    <path d="M-230,-95 L240,-95 L240,55 L200,95 L-230,95Z" fill="#000" opacity={.45} transform="translate(10,14)" style={{ filter: 'blur(6px)' }} />
    <path d="M-230,-95 L240,-95 L240,55 L200,95 L-230,95Z" fill="url(#tgP)" />
    {/* бледные канаты ринга на бумаге */}{[-40, 0, 40].map((y, i) => <path key={i} d={`M-230,${y + 30} L240,${y - 10}`} stroke={i === 1 ? '#3a6ad0' : '#d03a2a'} strokeWidth={10} opacity={.07} />)}
    {/* волокна и залом */}{[[-200, -70, -120, -66], [-40, 80, 60, 76], [120, -80, 200, -84]].map(([a, b, c, d], i) => <path key={i} d={`M${a},${b} L${c},${d}`} stroke="#b8ae98" strokeWidth={1.5} opacity={.5} />)}
    <path d="M-60,-95 L-80,95" stroke="#fff" strokeWidth={2} opacity={.5} /><path d="M-58,-95 L-78,95" stroke="#b8ae98" strokeWidth={1} opacity={.5} />
    {/* загнутый уголок */}<path d="M240,55 L200,95 L208,62Z" fill="url(#tgC)" /><path d="M240,55 L208,62 L200,95" fill="none" stroke="#a89e88" strokeWidth={1.5} />
    <GloveDoodle x={180} y={20} s={1.1} col={WHO_COL.alish} /><Tape x={-150} y={-95} r={-12} />
    <FT mw={300} x={-205} y={-22} fontFamily="Unb" fontWeight={900} fontSize={44} fill={WHO_COL.alish} stroke="#7a1a12" strokeWidth={1.5}>НУРСУЛТАН</FT><rect x={-205} y={-8} width={110} height={6} fill="#1a1c22" />
    <FT mw={300} x={-205} y={34} fontFamily="Int" fontWeight={700} fontSize={24} fill="#3a3a40">одноклассник Диаса · қандас</FT>
    <FT mw={300} x={-205} y={70} fontFamily="Int" fontWeight={900} fontSize={26} fill="#1a1c22">молчун.</FT></g>}
  {v === 'E' && <g>{/* E — боксёрский бинт: имя маркером на белой ленте, лента скручивается в рулончик */}
    <path d="M-230,-40 L190,-52 L196,40 L-224,52Z" fill="#000" opacity={.35} transform="translate(8,10)" />
    <path d="M-230,-40 L190,-52 L196,40 L-224,52Z" fill="#f4f1ea" />{Array.from({ length: 9 }, (_, i) => <line key={i} x1={-210 + i * 46} y1={-44} x2={-206 + i * 46} y2={46} stroke="#d8d2c4" strokeWidth={3} />)}
    <g transform="translate(212,-6)"><circle r={58} fill="#e8e4da" stroke="#c8c2b4" strokeWidth={3} /><circle r={36} fill="#d8d2c4" /><circle r={14} fill="#bcb6a8" /></g>
    <FT mw={360} x={-200} y={14} fontFamily="Mont" fontWeight={900} fontSize={50} fill="#1d4f9a" transform="rotate(-2)">НУРСУЛТАН</FT>
    <rect x={-210} y={62} width={300} height={40} fill="#c8242a" transform="rotate(-2)" /><FT mw={280} x={-198} y={90} fontFamily="Int" fontWeight={800} fontSize={22} fill="#fff" transform="rotate(-2)">экс-КМС · держит удар</FT></g>}
  {v === 'F' && <g>{/* F — абонемент секции бокса: имя, печать «КМС», дырокол отметок, скотч */}
    <rect x={-210} y={-120} width={420} height={240} rx={10} fill="#000" opacity={.35} transform="translate(8,10)" /><rect x={-210} y={-120} width={420} height={240} rx={10} fill="#f6efd8" />
    <rect x={-210} y={-120} width={420} height={50} rx={10} fill="#1d4f9a" /><FT mw={380} x={-190} y={-86} fontFamily="JBM" fontWeight={800} fontSize={20} letterSpacing={2} fill="#fff">СЕКЦИЯ БОКСА · АБОНЕМЕНТ</FT>
    <FT mw={270} x={-190} y={-22} fontFamily="Unb" fontWeight={900} fontSize={40} fill="#16181e">НУРСУЛТАН</FT>
    <FT mw={250} x={-190} y={14} fontFamily="Int" fontWeight={700} fontSize={21} fill="#5a5e66">11 «Б» · КБТУ</FT>
    {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={-178 + i * 30} cy={70} r={10} fill={i < 6 ? '#3a3a40' : 'none'} stroke="#3a3a40" strokeWidth={2} />)}
    <FT mw={200} x={-190} y={104} fontFamily="Int" fontWeight={700} fontSize={16} fill="#8a8478">последняя отметка — сегодня</FT>
    <g transform="translate(145,55) rotate(-14) scale(.8)" opacity={.85}><circle r={58} fill="none" stroke="#c8242a" strokeWidth={6} /><circle r={46} fill="none" stroke="#c8242a" strokeWidth={2} /><FT mw={80} x={0} y={12} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={34} fill="#c8242a">КМС</FT></g>
    <Tape x={150} y={-120} r={14} w={100} /></g>}
  {v === 'G' && <g>{/* G — груша на цепи, на ней наклейка с именем; груша чуть качается */}
    <line x1={0} y1={-215} x2={0} y2={-170} stroke="#6a6c70" strokeWidth={6} strokeDasharray="10 6" />
    <rect x={-110} y={-170} width={220} height={330} rx={90} fill="#000" opacity={.35} transform="translate(8,10)" /><rect x={-110} y={-170} width={220} height={330} rx={90} fill="#8a2018" />
    <rect x={-110} y={-140} width={220} height={20} fill="#6a1610" /><rect x={-110} y={110} width={220} height={20} fill="#6a1610" /><path d="M-70,-150 Q-90,0 -70,140" stroke="#b8392e" strokeWidth={14} fill="none" opacity={.6} />
    <rect x={-150} y={-60} width={300} height={130} fill="#f1ede4" transform="rotate(-6)" />
    <FT mw={260} x={-130} y={-6} fontFamily="Unb" fontWeight={900} fontSize={40} fill="#1d4f9a" transform="rotate(-6)">НУРСУЛТАН</FT><rect x={-130} y={6} width={90} height={5} fill="#d0302a" transform="rotate(-6)" />
    <FT mw={260} x={-130} y={44} fontFamily="Int" fontWeight={700} fontSize={21} fill="#3a3a40" transform="rotate(-6)">держит удар. и секреты</FT></g>}
</g>;
export const TagVar2: React.FC<{ v: 'D' | 'E' | 'F' | 'G' }> = ({ v }) => { const t = 1.5; const c: Cam = { x: -10, y: -150, z: -110, f: 900, cy: 960 };
  const L: Light[] = [{ X: -20, Y: -200, Z: 40, r: 320, k: 1.4, warm: true }, { X: 150, Y: 70, Z: 420, r: 260, k: .4 }];
  return <AbsoluteFill><Frame2 bg="#000" id={'tw' + v}><LandingSet c={c} L={L} t={t} />
    <InWorld c={c} who="alish" X={-20} Z={35} t={t} expr="focus" look={[0, .05]} dark={.25} seed={3} rimId="rimCold" arms={[{ hand: [-110, 520], pose: 'relaxed' }, { hand: [120, 330], pose: 'fist', hint: [1, .3] }]} />
    <TagFig2 v={v} /></Frame2><Hud t={t} clock="20:05" net={0} flash={false} /></AbsoluteFill>; };
