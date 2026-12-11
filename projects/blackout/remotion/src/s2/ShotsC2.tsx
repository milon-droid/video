// с.2 v4 (2026-12-06, отзыв на v3): улицы с разными событиями — Байтурсынова (тревога: не дозвониться, ищут людей),
// Абая (такси хамит на зебре), Назарбаева у Арбата (грабёж, мигалки, бабушку грабят → бегом по зебре → самосвал).
// Все люди — по тротуару; на дорогу — только по зебре. Подложки — 3D (plates.ts), люди — риг с.1.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Who } from '../s1/rig';
import { Frame2, tk, ShotP } from './common2';
import { VO_AT } from './timeline.mjs';
import { P, Cam, ease, clamp, lerp, hash, InWorld, Walker, Car, HeadBeam, handheld, shake } from './kit';
import { Street3D } from './sets2';
import { PLATES, loc, A_RB, A_BB, BABU_XZ } from './plates';
import { Close } from './ShotsA2';
import { MapShot2 } from './Map2';
import { Depth, Freeze, Truck } from './ShotsB2';
import { PlateImg } from './sets2';

const OUT = (w: Who) => (w === 'dias' ? 'jacket' : undefined) as any;
const Glow: React.FC<{ x: number; y: number; r: number; col: string; o: number }> = ({ x, y, r, col, o }) => <circle cx={x} cy={y} r={r} fill={col} opacity={o} style={{ filter: `blur(${Math.max(4, r * .35)}px)`, mixBlendMode: 'screen' } as any} />;
// экран телефона в руке прохожего: светится, освещает лицо снизу
const PhoneUp: React.FC<{ c: Cam; X: number; Z: number; h?: number }> = ({ c, X, Z, h = -175 }) => { const [x, y, k] = P(c)(X, h, Z); if (k <= 0) return null;
  return <g><rect x={x - 9 * k} y={y - 16 * k} width={18 * k} height={32 * k} rx={3 * k} fill="#cfe6ff" /><Glow x={x} y={y} r={60 * k} col="#9fd0ff" o={.35} /></g>; };

export const MapS: React.FC<ShotP & { id: string }> = ({ t, dur, id }) => <MapShot2 id={id} t={t} dur={dur} />;

// ── УЛИЦА 1. Байтурсынова: четверо идут вниз по тротуару (камера пятится), вокруг — тревога: не дозвониться, ищут ребёнка ──
export const Worry: React.FC<ShotP> = ({ t, T }) => { const c = PLATES.worry.cam(t);
  const pair = (w: Who, X: number, d: number, i: number) => ({ z: c.z + d, el: <InWorld key={w} c={c} who={w} X={X} Z={c.z + d} t={t} walk={1} ph={i * .37} seed={i + 1} dark={.62} outfit={OUT(w)}
    expr={tk(w, T) ? 'worried' : 'neutral'} look={[i % 2 ? -.4 : .4, 0]} phone={w === 'beka' ? 1 : 0} /> });
  const WZ = PLATES.worry.cam(0).z + 820, SZ = PLATES.worry.cam(0).z + 1150;
  const woman = { z: WZ, el: <g key="wm"><InWorld c={c} who="c1" X={-330} Z={WZ} t={t} seed={7} dark={.55} expr="worried" talk={tk('woman', T)} look={[.5, -.1]}
    arms={[{ hand: [-40, 170], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#cfe6ff' }, { hand: [-96, 545], pose: 'relaxed' }]} /><PhoneUp c={c} X={-350} Z={WZ} h={-160} /></g> };
  const searcher = { z: SZ, el: <g key="sr"><InWorld c={c} who="alish" X={40} Z={SZ} t={t} seed={8} dark={.5} expr="worried" talk={tk('alish', T)} hx={Math.sin(t * 1.3) * .6}
    arms={[{ hand: [150, -30], pose: 'phone_grip', item: 'phoneScreen', itemOn: 1, glow: '#ffe0d0' }, { hand: [-90, 540], pose: 'relaxed' }]} /><PhoneUp c={c} X={65} Z={SZ} h={-215} /></g> };
  const far = Array.from({ length: 14 }, (_, i) => { const other = i % 3 !== 0; const X = other ? 1900 + hash(i + 3) * 380 : -380 + hash(i + 5) * 300; const Z = 900 + hash(i + 7) * 5200;
    return { z: Z, el: <g key={'f' + i}><Walker c={c} X={X} Z={Z} t={t} seed={i + 20} phone={i % 2 === 0} dir={hash(i) > .5 ? 1 : -1} /></g> }; });
  // v5: машина с включёнными фарами у бордюра, вокруг — кучка людей слушает радио (живой тёплый свет)
  const C0 = PLATES.worry.cam(0).z; const car = { z: C0 + 1700, el: <g key="rc"><HeadBeam c={c} X={560} Z={C0 + 1700} id="wr" len={1500} o={1.2} /><Car c={c} X={560} Z={C0 + 1700} col="#7a3a2a" t={t} id="wr" on={1} /></g> };
  const group = ([['c2', 330, 1580], ['c3', 420, 1450], ['c1', 250, 1500]] as [Who, number, number][]).map(([w, X, d], i) => ({ z: C0 + d, el: <InWorld key={'g' + i} c={c} who={w} X={X} Z={C0 + d} t={t} seed={40 + i} dark={.5} expr="worried" look={[.8, .1]} back={i === 1} /> }));
  return (<AbsoluteFill><Frame2 bg="#05070e" id="wr"><Street3D id="worry" t={t} bright={1.35}>
    <Depth items={[...far, car, ...group, woman, searcher, pair('alik', -250, 420, 2), pair('dias', -230, 270, 0), pair('beka', -40, 300, 1)]} />
  </Street3D></Frame2></AbsoluteFill>); };

// ── Абая после такси: «Света нет, а машины едут» — «У машин свой ток. Пока.» ──
export const Cars: React.FC<ShotP> = ({ t, T, dur }) => { const a6 = VO_AT('a6') - (T - t) - .1;
  return t < a6 ? <Close t={t} T={T} who="alish" expr="worried" look={[.55, 0]} s={1.9} bg={[1300, 900]} key2="ca1" out />
    : <Close t={t} T={T} who="alik" expr="neutral" look={[-.5, .1]} s={1.9} bg={[1700, 900]} lt={a6} key2="ca2" out />; };

// ── УЛИЦА 3. Назарбаева у Арбата: магазин на углу разбит, тащат коробки, полиция с мигалками — не успевает ──
const Box: React.FC<{ c: Cam; X: number; Z: number; h?: number; w?: number; col?: string }> = ({ c, X, Z, h = -105, w = 46, col = '#8a6a3a' }) => { const [x, y, k] = P(c)(X, h, Z); if (k <= 0) return null;
  return <g><rect x={x - w * k / 2} y={y - w * .7 * k / 2} width={w * k} height={w * .7 * k} fill={col} stroke="#3a2a14" strokeWidth={1.5} /><line x1={x - w * k / 2} y1={y} x2={x + w * k / 2} y2={y} stroke="#c8a870" strokeWidth={2 * k} /></g>; };
export const Rob: React.FC<ShotP> = ({ t, T }) => { const c = PLATES.rob.cam(t); const p = P(c); const [jx, jy] = handheld(t, 3, 'rb');
  const blink = Math.sin(t * 18) > 0; const L = (x: number, z: number) => loc(A_RB, x, z);
  // витрина на южной стене углового дома (Гоголя), x 124…139 м: стена z = −213.5 + (x − 43.2)·0.082
  const wz = (x: number) => -213.5 + (x - 43.2) * .082 - .15; const W0 = L(135, wz(135)), W1 = L(118, wz(118));
  const q = (a: number[], y: number) => p(a[0], y, a[1]); const pts = (a: number[][]) => a.map(v => v[0].toFixed(1) + ',' + v[1].toFixed(1)).join(' ');
  const win = [q(W0, -10), q(W1, -10), q(W1, -300), q(W0, -300)], sg = [q(W0, -330), q(W1, -330), q(W1, -420), q(W0, -420)];
  const door = L(131, wz(131)); const pc = [-400, 1550], cop = [-180, 1300];
  const looters = [{ w: 'c3' as Who, t0: .1, to: [-170, 820] }, { w: 'thief' as Who, t0: 1.0, to: [120, 900] }, { w: 'c4' as Who, t0: 2.0, to: [-40, 1000] }, { w: 'c1' as Who, t0: 3.0, to: [260, 760] }];
  const items = looters.map((Lt, i) => { if (t < Lt.t0) return null; const k = clamp((t - Lt.t0) / 1.8); const X = lerp(door[0], Lt.to[0], k), Z = lerp(door[1] + 60, Lt.to[1], k);
    return { z: Z, el: <g key={'l' + i}><InWorld c={c} who={Lt.w} X={X} Z={Z} t={t} walk={k < 1 ? 1.4 : 0} sp={3.2} seed={i + 30} dark={.55} expr="annoyed" back={Lt.to[1] > door[1]}
      arms={[{ hand: [-60, 330], pose: 'fist' }, { hand: [60, 330], pose: 'fist' }]} /><Box c={c} X={X} Z={Z - 30} col={i % 2 ? '#3a6a9a' : '#8a6a3a'} /></g> }; }).filter(Boolean) as { z: number; el: React.ReactNode }[];
  const crowd = Array.from({ length: 7 }, (_, i) => { const a = L(60 + hash(i + 40) * 50, -210.5 - hash(i + 41) * 2.5); return { z: a[1], el: <Walker key={'cw' + i} c={c} X={a[0]} Z={a[1]} t={t} seed={i + 50} run={i % 3 === 0 ? 1 : 0} dir={hash(i) > .5 ? 1 : -1} /> }; });
  const copE = { z: cop[1], el: <InWorld key="cop" c={c} who="c2" X={cop[0]} Z={cop[1]} t={t} seed={9} dark={.5} expr="annoyed" talk={Math.sin(t * 5) > .3} look={[.6, 0]}
    arms={[{ hand: [260, 200], pose: 'point_side', hint: [1, .1] }, { hand: [-60, 170], pose: 'fist' }]} /> };
  const heroes = (['dias', 'beka'] as Who[]).map((w, i) => ({ z: c.z + 230 + i * 30, el: <InWorld key={w} c={c} who={w} X={i ? 150 : -120} Z={c.z + 230 + i * 30} t={t} seed={i + 1} dark={.8} back outfit={OUT(w)} talk={tk(w, T)} /> }));
  return (<AbsoluteFill><Frame2 bg="#05070e" id="rb"><g transform={`translate(${jx},${jy})`}><Street3D id="rob" t={t} bright={1.1}>
    <polygon points={pts(win)} fill="#07080c" stroke="#9aa6c0" strokeWidth={3} />
    {Array.from({ length: 12 }, (_, i) => { const a = win[0], b = win[1]; const x = lerp(a[0], b[0], hash(i + 1)), y = lerp(win[3][1], a[1], hash(i + 2)); return <path key={'sh' + i} d={`M${x},${y} l${(hash(i + 3) - .5) * 70},${hash(i + 4) * 60} l${(hash(i + 5) - .5) * 50},${-hash(i + 6) * 40}Z`} fill="#c8d4ea" opacity={.5} />; })}
    <polygon points={pts(sg)} fill="#1e3a2a" stroke="#d8c890" strokeWidth={2} />
    {Array.from('ПРОДУКТЫ 24').map((ch, i, A) => { const f = (i + .5) / A.length, F = (i + 1.5) / A.length, at = (u: number, a: number[], b: number[]) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
      const bt = at(f, sg[1], sg[0]), tp = at(f, sg[2], sg[3]), b2 = at(F, sg[1], sg[0]); const h = Math.abs(tp[1] - bt[1]);
      return <text key={'sg' + i} transform={`translate(${(bt[0] + tp[0]) / 2},${(bt[1] + tp[1]) / 2 + h * .28}) rotate(${Math.atan2(b2[1] - bt[1], b2[0] - bt[0]) * 180 / Math.PI + (b2[0] < bt[0] ? 180 : 0)})`} fill="#e8dca0" fontSize={h * .7} fontWeight={900} textAnchor="middle" fontFamily="Inter">{ch}</text>; })}
    {Array.from({ length: 26 }, (_, i) => { const a = L(124 + hash(i + 60) * 15, wz(130) - .4 - hash(i + 61) * 3); const [x, y, k] = p(a[0], 0, a[1]); return <rect key={'g' + i} x={x} y={y} width={7 * k} height={3 * k} fill={i % 2 ? (blink ? '#ff8a8a' : '#cfe0ff') : '#e8eef8'} opacity={.85} />; })}
    <Depth items={[...crowd, ...items, copE, { z: pc[1], el: <Car key="pol" c={c} X={pc[0]} Z={pc[1]} col="#e8eaee" police t={t} id="rb" front={false} on={1} /> }, ...heroes]} />
  </Street3D>
    {(() => { const [x, y, k] = p(pc[0], -170, pc[1] + 200); return <><Glow x={x - 30 * k} y={y} r={520 * k} col="#ff2a2a" o={blink ? .55 : .1} /><Glow x={x + 30 * k} y={y} r={520 * k} col="#3a7aff" o={blink ? .1 : .55} />
      <rect width={1080} height={1920} fill={blink ? '#ff2a40' : '#2a5aff'} opacity={.08} style={{ mixBlendMode: 'screen' } as any} /></>; })()}
  </g></Frame2></AbsoluteFill>); };

// ── через дорогу: молодой вырывает сумку у бабушки; герои (спиной, на переднем плане) замечают — Диас кричит ──
export const Babu: React.FC<ShotP> = ({ t, T }) => { const d6 = VO_AT('d6') - (T - t) - .1;
  if (t >= d6) return <Close t={t} T={T} who="dias" expr="shock" look={[.6, -.1]} s={1.95} bg={[1500, 900]} outfit="jacket" lt={d6} key2="bbd" out
    arms={[{ hand: [-90, 540], pose: 'relaxed' }, { hand: [300, 120], pose: 'point_side', hint: [1, -.3] }]} />;
  const c = PLATES.babu.cam(t); const [BX, BZ] = loc(A_BB, ...BABU_XZ); const yank = ease(t, .25, .5), run = ease(t, .7, 2.4), fall = ease(t, .45, .8);
  const bag = (X: number, Z: number) => { const [x, y, k] = P(c)(X, -85, Z); return <g><rect x={x - 16 * k} y={y - 12 * k} width={32 * k} height={26 * k} rx={4 * k} fill="#7a2a2a" /><path d={`M${x - 10 * k},${y - 12 * k} Q${x},${y - 34 * k} ${x + 10 * k},${y - 12 * k}`} stroke="#3a1414" strokeWidth={3 * k} fill="none" /></g>; };
  const tx = lerp(BX + 90, BX + 90 + 900, run); const [sx, sy] = shake(t, .3, .5, 5);
  return (<AbsoluteFill><Frame2 bg="#05070e" id="bb"><g transform={`translate(${sx},${sy})`}><Street3D id="babu" t={t} bright={1.35}>
    <Depth items={[
      { z: BZ, el: <g key="bab"><InWorld c={c} who="babu" X={BX - fall * 20} Z={BZ} t={t} seed={3} dark={.4} expr="shock" talk={tk('babu', T)} look={[.6, 0]} lean={-fall * .2} pose={fall > .6 ? 'crouch' : 'stand'}
        arms={[{ hand: [lerp(120, 220, yank), lerp(330, 240, yank)], pose: yank < .5 ? 'fist' : 'open_palm', hint: [1, 0] }, { hand: [-90, 520], pose: 'relaxed' }]} />{yank < .5 && bag(BX + 60, BZ - 20)}</g> },
      { z: BZ - 30, el: <g key="th"><InWorld c={c} who="thief" X={tx} Z={BZ - 30} t={t} walk={run > 0 && run < 1 ? 1.5 : 0} sp={3.4} seed={4} dark={.4} expr="annoyed" look={[.6, 0]}
        arms={[{ hand: [-160, 320], pose: 'fist', hint: [-1, 0] }, { hand: [90, 520], pose: 'fist' }]} />{yank >= .5 && bag(tx - 50, BZ - 50)}</g> },
    ]} />
  </Street3D></g></Frame2></AbsoluteFill>); };

// ── бегом через Назарбаева по зебре — к нам (камера на том краю зебры) ──
export const Run: React.FC<ShotP> = ({ t, T }) => { const c = PLATES.run.cam(t); const [jx, jy] = handheld(t, 7, 'rn');
  const H: [Who, number, number][] = [['dias', -60, 0], ['beka', 120, .15], ['alik', -200, .25], ['alish', 230, .35]];
  return (<AbsoluteFill><Frame2 bg="#05070e" id="rn"><g transform={`translate(${jx},${jy})`}><Street3D id="run" t={t} bright={1.3}>
    <Depth items={H.map(([w, X, d], i) => { const Z = lerp(450 + d * 160, 60 + d * 90, ease(t, 0, 1.5)); return { z: Z, el: <InWorld key={w} c={c} who={w} X={X} Z={Z} t={t} walk={1.6} sp={3.4} ph={i * .3} seed={i + 1} dark={.6} outfit={OUT(w)} expr="worried" /> }; })} />
  </Street3D></g></Frame2></AbsoluteFill>); };

// ── табличка улицы (синяя, как в Алматы): первые 2 с плана ──
export const STREET_SIGN: Record<string, [string, string]> = { bait: ['БАЙТҰРСЫНҰЛЫ КӨШЕСІ', 'улица Байтурсынова'], abay: ['АБАЙ ДАҢҒЫЛЫ', 'проспект Абая'], gogol: ['ГОГОЛЬ КӨШЕСІ', 'улица Гоголя'], naz: ['НАЗАРБАЕВ ДАҢҒЫЛЫ', 'проспект Назарбаева'], yard: ['ДВОР · АБАЯ 101', 'выход из подъезда'], stop: ['ОСТАНОВКА', 'проспект Абая · Дворец спорта'] }; // v8 п.37: подписи мест
export const StreetSign: React.FC<{ k: string; t: number }> = ({ k, t }) => { const o = ease(t, 0, .25) * (1 - ease(t, 2.2, 2.5)); if (o <= 0) return null; const [a, b] = STREET_SIGN[k];
  return (<div style={{ position: 'absolute', left: 60, top: 150, padding: '14px 26px', borderRadius: 10, background: '#1f4fa8', border: '4px solid #f2f4f8', boxShadow: '0 8px 24px rgba(0,0,0,.5)', opacity: o, transform: `translateX(${(1 - ease(t, 0, .3)) * -60}px)`, fontFamily: 'Inter', color: '#fff' }}>
    <div style={{ fontSize: 40, fontWeight: 900, letterSpacing: 1 }}>{a}</div><div style={{ fontSize: 28, fontWeight: 700, opacity: .9 }}>{b}</div></div>); };

// ── 0. ХУК-ФЛЕШФОРВАРД: секунда из кульминации (фары, «Диас! Беги!») → перемотка → «38 МИНУТ НАЗАД» ──
export const FF: React.FC<ShotP> = ({ t, T, dur }) => { const rw = ease(t, 1.15, 1.45); const cardO = ease(t, 1.2, 1.3);
  return (<AbsoluteFill style={{ background: '#000' }}>
    <AbsoluteFill style={{ transform: `translateY(${Math.sin(t * 90) * 30 * rw}px) scaleY(${1 + rw * .08})`, filter: `saturate(${1 - rw * .7}) contrast(${1 + rw * .4})` }}><Freeze t={.9 + t * .9 - rw * 1.2} T={T} dur={dur} /></AbsoluteFill>
    {/* полосы перемотки (как на кассете) */}{rw > 0 && Array.from({ length: 7 }, (_, i) => { const y = ((hash(i) * 1920 + t * 2600 * (1 + hash(i + 3))) % 2100) - 90; return <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: y, height: 14 + hash(i + 5) * 40, background: 'rgba(255,255,255,.55)', filter: 'blur(3px)', opacity: rw }} />; })}
    <AbsoluteFill style={{ background: '#05070e', opacity: cardO * .88 }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', opacity: cardO, fontFamily: 'Unb', fontWeight: 900, color: '#f4f1ea' }}>
      <div style={{ fontSize: 40, letterSpacing: 8, color: '#e5383b' }}>◀◀ 20:42 → 20:04</div>
      <div style={{ fontSize: 92, marginTop: 18, lineHeight: 1.05 }}>38 МИНУТ<br />НАЗАД</div></div>
  </AbsoluteFill>); };

// ── ЗВОНОК АРУЖАН: экран Диаса на улице — «Вызов…» → «Нет сети» ──
export const DCall: React.FC<ShotP> = ({ t }) => { const [hx, hy] = handheld(t, 3, 'dc'); const fail = t > 1.9; const ring = (t * 1.4) % 1;
  const st = fail ? 'Нет сети · вызов не удался' : 'Вызов' + '...'.slice(0, 1 + Math.floor(t * 3) % 3);
  return (<AbsoluteFill style={{ background: '#03050b' }}>
    <AbsoluteFill style={{ filter: 'blur(16px) brightness(.9)', transform: 'scale(1.15)' }}><svg width={1080} height={1920}><PlateImg id="worry" t={2} /></svg></AbsoluteFill>
    <div style={{ position: 'absolute', left: 170 + hx, top: 230 + hy, width: 740, height: 1500, borderRadius: 90, background: '#0b0f1a', border: '14px solid #1c2130', boxShadow: '0 40px 80px rgba(0,0,0,.7), 0 0 160px rgba(120,160,255,.25)', overflow: 'hidden', transform: `rotate(-3deg) scale(${1 + .04 * ease(t, 0, 2.5)})` }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 25%, #3a2a4a 0%, #0b0f1a 70%)' }} />
      <div style={{ position: 'absolute', top: 40, left: 50, right: 50, display: 'flex', justifyContent: 'space-between', fontFamily: 'Int', fontWeight: 700, fontSize: 30, color: '#e9eef3' }}><span>20:14</span><span style={{ color: '#ff6b6b' }}>✕ нет сети</span></div>
      <div style={{ position: 'absolute', top: 260, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        {!fail && [0, 1].map(i => { const a = (ring + i * .5) % 1; return <div key={i} style={{ position: 'absolute', top: 110 - a * 110, width: 220 + a * 220, height: 220 + a * 220, marginTop: 0, borderRadius: '50%', border: '4px solid #ff8ab0', opacity: (1 - a) * .7 }} />; })}
        <div style={{ position: 'relative', top: 110, width: 220, height: 220, borderRadius: 110, background: 'linear-gradient(135deg,#ff8ab0,#b04a8a)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Unb', fontWeight: 900, fontSize: 110, color: '#fff' }}>А</div></div>
      <div style={{ position: 'absolute', top: 640, left: 0, right: 0, textAlign: 'center', fontFamily: 'Unb', fontWeight: 900, fontSize: 72, color: '#fff' }}>Аружан ❤</div>
      <div style={{ position: 'absolute', top: 740, left: 0, right: 0, textAlign: 'center', fontFamily: 'Int', fontWeight: 700, fontSize: 38, color: fail ? '#ff6b6b' : '#c8d2f0' }}>{st}</div>
      <div style={{ position: 'absolute', top: 820, left: 0, right: 0, textAlign: 'center', fontFamily: 'JBM', fontWeight: 700, fontSize: 28, color: '#7a86a8' }}>попытка 14</div>
      <div style={{ position: 'absolute', bottom: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}><div style={{ width: 170, height: 170, borderRadius: 85, background: '#e5383b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, color: '#fff', transform: `rotate(135deg) scale(${fail ? 1 + .1 * Math.sin(t * 20) : 1})` }}>✆</div></div>
    </div>
  </AbsoluteFill>); };

// ── КУЛЬМИНАЦИЯ (v5): самосвал ↔ лица героев в свете фар — склейки 0,3–0,7 с, свет растёт ──
const CUTS: [number, number, Who | null][] = [[0, .8, null], [.8, 1.15, 'dias'], [1.15, 1.85, null], [1.85, 2.15, 'beka'], [2.15, 2.6, null], [2.6, 2.85, 'alish'], [2.85, 9, null]];
export const TruckCut: React.FC<ShotP> = ({ t, T, dur }) => { const [, , w] = CUTS.find(([a, b]) => t >= a && t < b) || CUTS[0]; const L = clamp(t / 3.2);
  if (!w) return <Truck t={t} T={T} dur={dur} />;
  return (<AbsoluteFill><Close t={t} T={T} who={w} expr="shock" look={[0, -.1]} s={2.1} bg={[1500, 900]} outfit={w === 'dias' ? 'jacket' : undefined} key2="tc" out ots={null} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, rgba(255,246,220,${.12 + L * .33}) 0%, rgba(255,240,200,${.05 + L * .15}) 45%, rgba(0,0,0,0) 80%)`, mixBlendMode: 'screen' }} /></AbsoluteFill>); };
