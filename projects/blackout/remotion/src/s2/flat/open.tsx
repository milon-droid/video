// «Блэкаут» с.2 v15 (2026-12-15, отзыв пользователя): начало серии заново —
// нарезка главных моментов → клиффхэнгер с.1 (стук, лица пацанов) → заставка на звук двери → вид от двери в подъезд на Нурсултана →
// карточка-характеристика. Подъезд — одна модель (stairwell.tsx) на все планы.
import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from 'remotion';
import '../../fonts';
import { FT } from '../../fd/ftext';
import { Hud } from '../../s1/ui';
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

// ── 1. РЕКАП С.1 живыми кадрами: новости → самолёт → тряска → грозы → город гаснет → письмо Аружан → стук → глазок (лампа искрит, тень) ──
const REC = [1.5, 1.0, 1.3, 1.1, 1.1, 1.4, 1.3, 3.2]; // истребитель · город · КБТУ · нет сети · город гаснет · мама не отвечает · стук · глазок
export const Cold: React.FC<ShotP> = ({ t }) => { let a = 0; let i = 0; for (; i < REC.length - 1; i++) { if (t < a + REC[i]) break; a += REC[i]; } const k = t - a;
  const last = i === REC.length - 1; const fl = last ? 0 : 1 - ease(k, 0, .1);
  return <AbsoluteFill style={{ background: '#000' }}>
    {REC.map((d, j) => { const f0 = Math.round(REC.slice(0, j).reduce((x, y) => x + y, 0) * 30); return <Sequence key={j} from={f0} durationInFrames={Math.round(d * 30)}>
      <AbsoluteFill style={{ transform: `scale(${j === i ? 1.02 + .025 * k : 1})`, filter: j < REC.length - 1 ? 'saturate(.8) contrast(1.05)' : undefined }}><OffthreadVideo src={staticFile(`s2/recap/c${j + 1}.mp4`)} muted style={{ width: 1080, height: 1920 }} /></AbsoluteFill></Sequence>; })}
    <AbsoluteFill style={{ background: '#fff6e4', opacity: fl * .45, mixBlendMode: 'screen' }} />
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
  {/* потолок и аварийная лампа (сгорела, решётка) */}
  {(() => { const a = p(-40, -280, 150), b = p(40, -266, 150); const v = lum(L, 0, -270, 150); return <g><rect x={a[0]} y={a[1]} width={b[0] - a[0]} height={b[1] - a[1]} rx={4 * a[2]} fill="#1b1a18" />
    <rect x={a[0] + 4 * a[2]} y={a[1] + 3 * a[2]} width={b[0] - a[0] - 8 * a[2]} height={b[1] - a[1] - 6 * a[2]} rx={3 * a[2]} fill={lamp > 0 ? '#ffe9b0' : shade('#4a4538', v + .1)} />
    {Array.from({ length: 5 }, (_, i) => { const x = a[0] + (b[0] - a[0]) * (i + .5) / 5; return <line key={i} x1={x} y1={a[1]} x2={x} y2={b[1]} stroke="#111" strokeWidth={Math.max(1, 1.5 * a[2])} />; })}</g>; })()}
</g>; };

export const Door: React.FC<ShotP> = ({ t, T }) => { const [hx, hy] = handheld(t, 4, 'dr'); const br = Math.sin(t * 7.5);
  const c: Cam = { ...DOORCAM, z: DOORCAM.z + ease(t, .2, 3) * 40 };
  const beam = { X: lerp(-10, -25, ease(t, 0, 1)), Y: -120, Z: 40 };
  const L: Light[] = [{ X: beam.X, Y: -110, Z: beam.Z, r: 360, k: 1.4, warm: true }, { X: 20, Y: -120, Z: -100, r: 600, k: .7 }, { X: 150, Y: 70, Z: 420, r: 260, k: .45 }];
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

// ── 4. ЗНАКОМСТВО «как перед боем»: колокол, сверху луч-софит, на передний план въезжают канаты ринга, подпись как у ринг-анонсера:
//    «В КРАСНОМ УГЛУ — НУРСУЛТАН». На реплику Диаса канаты уходят — снова тёмный подъезд ──
export const Tag8: React.FC<ShotP> = ({ t, T }) => { const c: Cam = { x: -10, y: -150, z: -150 + ease(t, 0, 3.4) * 50, f: 900, cy: 960 }; const [hx, hy] = handheld(t, 2.5, 'tg8');
  const back = ease(t, vo('d1', T, t) - .3, vo('d1', T, t) + .1); const ring = ease(t, .1, .45) * (1 - back);
  const L: Light[] = [{ X: -20, Y: -260, Z: 40, r: 300, k: 1.2 + ring * .8, warm: true }, { X: 150, Y: 70, Z: 420, r: 260, k: .4 }];
  return <AbsoluteFill><Frame2 bg="#000" id="tg"><g transform={`translate(${hx},${hy})`}><LandingSet c={c} L={L} t={t} />
    <rect width={1080} height={1920} fill="#000" opacity={ring * .55} />
    {/* софит сверху, как над рингом */}<path d="M440,0 L640,0 L900,1700 L180,1700Z" fill="#fff4d8" opacity={ring * .14} style={{ filter: 'blur(18px)' }} />
    <InWorld c={c} who="alish" X={-20} Z={35} t={t} expr={tk('dias', T) ? 'smile' : 'focus'} talk={tk('alish', T)} look={tk('dias', T) ? [-.35, 0] : [0, .05]} dark={.25 - ring * .1} seed={3} rimId="rimCold"
      arms={[{ hand: [-110, 520], pose: 'relaxed' }, { hand: [120, 330], pose: 'fist', hint: [1, .3] }]} /></g>
    {/* канаты ринга на переднем плане (красный угол) */}
    {[0, 1, 2].map(i => { const y = 1180 + i * 170; const sl = (1 - ring) * (i % 2 ? 1200 : -1200); return <g key={i} transform={`translate(${sl},0)`} opacity={ring}>
      <path d={`M-40,${y} Q540,${y + 30} 1120,${y - 10}`} stroke="#000" strokeWidth={34} fill="none" opacity={.4} transform="translate(0,14)" />
      <path d={`M-40,${y} Q540,${y + 30} 1120,${y - 10}`} stroke="#c8242a" strokeWidth={30} fill="none" /><path d={`M-40,${y - 8} Q540,${y + 22} 1120,${y - 18}`} stroke="#ff6a5a" strokeWidth={6} fill="none" opacity={.6} /></g>; })}
    <g opacity={ring}><rect x={0} y={1120} width={70} height={600} fill="#c8242a" transform={`translate(${(1 - ring) * -120},0)`} /><rect x={8} y={1120} width={54} height={600} fill="#e8402e" opacity={.5} transform={`translate(${(1 - ring) * -120},0)`} /></g>
    {/* подпись ринг-анонсера */}<g opacity={ring} transform={`translate(${(1 - ring) * -80},0)`}>
      <FT mw={500} x={70} y={250} fontFamily="JBM" fontWeight={800} fontSize={30} letterSpacing={6} fill="#ff5a4a">В КРАСНОМ УГЛУ</FT>
      <FT mw={940} x={66} y={350} fontFamily="Unb" fontWeight={900} fontSize={92} fill="#fff">НУРСУЛТАН</FT>
      <rect x={70} y={378} width={180} height={8} fill="#c8242a" /><FT mw={900} x={70} y={432} fontFamily="Int" fontWeight={700} fontSize={30} fill="#d8d4cc">экс-КМС по боксу · 11 «Б» · КБТУ</FT></g>
  </Frame2></AbsoluteFill>; };

// ── 4б. СУМКА: вставка — расстёгнутая спортивная сумка в луче фонаря: красные потёртые перчатки, бинты, медаль «КМС» ──
export const Gloves: React.FC<ShotP> = ({ t }) => { const z = 1 + .07 * ease(t, 0, 2.4); const bx = lerp(-200, 260, ease(t, 0, 1.6)); const zip = ease(t, 1.5, 2.2);
  return <AbsoluteFill style={{ background: '#050505' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <defs><radialGradient id="glB" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff1d0" stopOpacity=".55" /><stop offset="1" stopColor="#fff1d0" stopOpacity="0" /></radialGradient>
      <clipPath id="glIn"><path d="M130,1000 Q540,520 950,1000 Q540,1480 130,1000Z" /></clipPath></defs>
    <g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
      {/* плитка прихожей, сумка */}<rect width={1080} height={1920} fill="#2a241e" />{Array.from({ length: 6 }, (_, i) => <line key={i} x1={0} y1={300 + i * 300} x2={1080} y2={260 + i * 300} stroke="#1a1612" strokeWidth={6} />)}
      <path d="M50,1000 Q40,610 540,560 Q1040,610 1030,1000 Q1040,1400 540,1450 Q40,1400 50,1000Z" fill="#1c2230" />{[-1, 1].map(d => <path key={d} d={`M60,${1000 + d * 330} Q540,${1000 + d * 470} 1020,${1000 + d * 330}`} stroke="#11151e" strokeWidth={10} fill="none" />)}
      {/* ручки и логотип */}<path d="M300,600 Q540,380 780,600" stroke="#11151e" strokeWidth={34} fill="none" /><rect x={430} y={1330} width={220} height={60} rx={10} fill="#d0442a" />
      <g clipPath="url(#glIn)"><rect x={100} y={500} width={900} height={1000} fill="#07080c" />
        {/* бинты */}<g transform="translate(300,1150)"><circle r={110} fill="#e8e4da" /><circle r={70} fill="#d0ccc0" /><circle r={30} fill="#b8b4a8" /><path d="M100,40 Q240,80 330,30" stroke="#e8e4da" strokeWidth={50} fill="none" /></g>
        {/* перчатки: красные, потёртые, со шнуровкой */}{[[600, 820, -18], [430, 900, 24]].map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y}) rotate(${r})`}>
          <path d="M-150,-60 Q-170,-220 0,-240 Q170,-230 160,-40 Q150,120 40,150 L-60,150 Q-150,120 -150,-60Z" fill="#a8201c" /><path d="M-150,-10 Q-230,-30 -220,-110 Q-200,-170 -140,-140" fill="#8a1a18" />
          <path d="M-60,-200 Q20,-220 90,-180" stroke="#d84a40" strokeWidth={14} fill="none" opacity={.6} /><ellipse cx={30} cy={-60} rx={70} ry={40} fill="#6a1210" opacity={.5} />
          <rect x={-80} y={110} width={140} height={60} rx={14} fill="#f0e8dc" />{[0, 1, 2].map(j => <line key={j} x1={-50 + j * 40} y1={120} x2={-30 + j * 40} y2={160} stroke="#8a8478" strokeWidth={5} />)}</g>)}
        {/* медаль на ленте */}<g transform="translate(760,1200) rotate(12)"><path d="M-40,-160 L0,-40 L40,-160" stroke="#2a5aa8" strokeWidth={34} fill="none" /><circle r={70} fill="#c8a040" /><circle r={52} fill="#a8842a" />
          <FT mw={100} y={14} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={38} fill="#5a4410">КМС</FT><circle cx={-24} cy={-30} r={10} fill="#fff" opacity={Math.max(0, Math.sin(t * 3)) * .8} /></g>
      </g>
      {/* края молнии: зубчики по обеим губам; к концу губы смыкаются — он прячет */}
      {[-1, 1].map(d => <path key={d} d={`M130,1000 Q540,${1000 + d * 480 * (1 - zip * .97)} 950,1000`} stroke="#c8c8d0" strokeWidth={14} strokeDasharray="8 8" fill="none" />)}
      <path d={`M130,1000 Q540,${1000 - 480 * (1 - zip * .97)} 950,1000 Q540,520 130,1000Z`} fill="#1c2230" opacity={zip > 0 ? 1 : 0} />
      <path d={`M130,1000 Q540,${1000 + 480 * (1 - zip * .97)} 950,1000 Q540,1480 130,1000Z`} fill="#1c2230" opacity={zip > 0 ? 1 : 0} />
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
const Tape: React.FC<{ x: number; y: number; r: number; w?: number }> = ({ x, y, r, w = 120 }) => <rect x={x - w / 2} y={y - 18} width={w} height={36} fill="#e8dcb8" opacity={.85} transform={`rotate(${r} ${x} ${y})`} />;
const GloveDoodle: React.FC<{ x: number; y: number; s?: number; col?: string }> = ({ x, y, s = 1, col = '#c8242a' }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-34,-6 Q-38,-46 0,-50 Q38,-48 36,-8 Q34,24 12,30 L-14,30 Q-34,24 -34,-6Z" fill={col} /><path d="M-34,6 Q-54,2 -52,-16 Q-48,-30 -34,-24" fill={col} stroke="#00000033" strokeWidth={2} />
  <rect x={-18} y={28} width={32} height={14} rx={3} fill="#f1ede4" stroke="#8a8478" strokeWidth={2} /><path d="M-14,-30 Q4,-38 20,-30" stroke="#fff" strokeWidth={4} fill="none" opacity={.5} /></g>;
export const TagFig2: React.FC<{ v: 'D' | 'E' | 'F' | 'G'; k?: number }> = ({ v, k = 1 }) => <g opacity={k} transform={`translate(790,${v === 'G' ? 400 : 380}) rotate(${v === 'E' ? -3 : 5}) scale(${.85 + .15 * k})`}>
  {v === 'D' && <g>{/* D — наклейка как у Алихана + перчатка-рисунок, приклеена скотчем */}
    <rect x={-230} y={-95} width={470} height={190} fill="#000" opacity={.35} transform="translate(8,10)" /><rect x={-230} y={-95} width={470} height={190} fill="#f1ede4" />
    <GloveDoodle x={180} y={20} s={1.1} /><Tape x={-150} y={-95} r={-12} />
    <FT mw={300} x={-205} y={-22} fontFamily="Unb" fontWeight={900} fontSize={44} fill="#1d4f9a">НУРСУЛТАН</FT><rect x={-195} y={-8} width={110} height={6} fill="#d0302a" />
    <FT mw={300} x={-195} y={34} fontFamily="Int" fontWeight={700} fontSize={23} fill="#3a3a40">бьёт первым,</FT>
    <FT mw={300} x={-195} y={64} fontFamily="Int" fontWeight={700} fontSize={23} fill="#3a3a40">рассказывает последним</FT></g>}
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
