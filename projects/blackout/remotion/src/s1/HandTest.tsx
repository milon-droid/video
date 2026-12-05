// Сравнение кистей «было (v1) / стало (v2)» на героях сериала — кадры из серии + новые движения. Стоп-кадры, не ролик.
// HandsA / HandsB — листы 1080×1920: слева v1, справа v2.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { RigDefs, lightOf, Person, LOOKS, Who } from './rig';
import { CloseArm, HandVCtx, ArmSpec as ArmT } from './arm';
import { WatchFace } from './ui';

let VNEW = 5; // правая колонка: 4 — кисти пользователя (hand4), 3 — рисованные кисти (hand3), 2 — кодовые (hand2)
export type Row = { foc?: [number, number]; zoom?: number; lbl: string; who: Who; arms: [ArmT?, ArmT?]; hx?: number; expr?: any; y0?: number; close?: (id: string) => React.ReactNode };
const Cell: React.FC<{ r: Row; v: number; x: number; y: number; t: number; h: number }> = ({ r, v, x, y, t, h }) => (
  <HandVCtx.Provider value={v}>
    <svg x={x} y={y} width={540} height={h} viewBox={r.foc ? `${r.foc[0] - 270 / (r.zoom ?? 2)} ${r.foc[1] - h / 2 / (r.zoom ?? 2)} ${540 / (r.zoom ?? 2)} ${h / (r.zoom ?? 2)}` : `-270 ${r.y0 ?? 60} 540 ${h * 1.0}`}>
      <rect x={-270} y={-2000} width={540} height={4000} fill={v >= 2 ? '#EDE6DA' : '#E4DCCF'} />
      {r.close ? r.close('c' + v) : <Person who={r.who} x={0} y={0} s={.92} t={t} hx={r.hx ?? 0} expr={r.expr} arms={r.arms} />}
    </svg>
  </HandVCtx.Provider>);
const Sheet: React.FC<{ rows: Row[] }> = ({ rows }) => { const t = useCurrentFrame() / 30; const h = (1920 - 60) / rows.length;
  return (<AbsoluteFill style={{ background: '#d9d0c2' }}><svg width={1080} height={1920}><RigDefs />
    <text x={270} y={42} textAnchor="middle" fontFamily="Rubik" fontWeight={800} fontSize={34} fill="#5a4a40">БЫЛО</text>
    <text x={810} y={42} textAnchor="middle" fontFamily="Rubik" fontWeight={800} fontSize={34} fill="#2a6a3a">СТАЛО</text>
    {rows.map((r, i) => <g key={i}>
      <Cell r={r} v={1} x={0} y={60 + i * h} t={t} h={h - 6} /><Cell r={r} v={VNEW} x={540} y={60 + i * h} t={t} h={h - 6} />
      <rect x={0} y={60 + i * h} width={1080} height={44} fill="#000" opacity={.45} />
      <text x={540} y={60 + i * h + 32} textAnchor="middle" fontFamily="Rubik" fontWeight={700} fontSize={28} fill="#fff">{r.lbl}</text></g>)}
  </svg></AbsoluteFill>); };

const watchClose = (id: string) => { const lt = lightOf({}); return <g transform="translate(-60,330) scale(.42)">
  <CloseArm a={[-640, 10]} w={[330, -6]} r={190} cuff={.36} sleeve={LOOKS.alik.top} skin={LOOKS.alik.skin} pose="watch_check" view="back" flip={-1} lt={lt} id={id + 'a'} band="#5a3a20">
    <g transform="rotate(90) scale(.6)"><WatchFace t={1} mode={'time' as any} wrist={232} /></g></CloseArm>
  {(() => { // v5: тыкающая рука того же размера (r 190), кончик пальца — точно в экран часов (69,−2)
    const fa = -112, v = id.endsWith('1') ? 1 : 5, k = 190 / 28 * .92; const w = v === 5 ? wristForTip('watch_tap', k, 1, [69, -2], fa, -10) : [150, 70] as [number, number];
    const a: [number, number] = v === 5 ? [w[0] - Math.cos(fa / 57.3) * 900, w[1] - Math.sin(fa / 57.3) * 900] : [700, 520];
    return <CloseArm a={a} w={w} r={v === 5 ? 190 : 110} cuff={.5} sleeve={LOOKS.alik.top} skin={LOOKS.alik.skin} pose={v === 1 ? 'pinch' : 'watch_tap'} view="3q" flip={1} wrist={-10} lt={lt} id={id + 'b'} />; })()}</g>; };

export const ROWS_A: Row[] = [
  { foc: [-28, 335], zoom: 2.3, lbl: 'Бека держит телефон (кадр серии)', who: 'beka', y0: 120, arms: [{ hand: [-30, 360], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#cfe6ff', wrist: 10 }, { hand: [96, 545], pose: 'relaxed' }] },
  { foc: [40, 262], zoom: 2.1, lbl: 'Алик смотрит на часы (кадр серии)', who: 'alik', y0: 120, arms: [{ hand: [50, 270], pose: 'watch_check', view: 'back' }, { hand: [96, 545], pose: 'relaxed' }] },
  { lbl: 'Алик тыкает в часы, крупно (кадр серии)', who: 'alik', arms: [], close: watchClose },
  { foc: [205, 305], zoom: 2.1, lbl: 'Бека жмёт пульт на телевизор', who: 'beka', y0: 120, hx: .3, arms: [{ hand: [-90, 545], pose: 'relaxed' }, { hand: [230, 330], pose: 'remote_grip', item: 'remote', hint: [1, .5] }] },
];
export const HandsA: React.FC = () => <Sheet rows={ROWS_A} />;
export const ROWS_B: Row[] = [
  { foc: [215, 235], zoom: 1.9, lbl: 'Алик показывает на телевизор', who: 'alik', y0: 100, hx: .3, arms: [{ hand: [-96, 545], pose: 'relaxed' }, { hand: [270, 250], pose: 'tv_point', hint: [1, .3] }] },
  { foc: [0, 285], zoom: 1.9, lbl: 'Диас разглаживает одежду: начало', who: 'dias', y0: 140, arms: [{ hand: [-55, 300], pose: 'smooth_cloth', hint: [-1, .6] }, { hand: [55, 300], pose: 'smooth_cloth', hint: [1, .6] }] },
  { foc: [0, 490], zoom: 1.9, lbl: 'Диас разглаживает одежду: конец', who: 'dias', y0: 140, arms: [{ hand: [-80, 520], pose: 'smooth_cloth', hint: [-1, .4] }, { hand: [80, 520], pose: 'smooth_cloth', hint: [1, .4] }] },
  { foc: [80, 170], zoom: 1.25, lbl: 'Диас: рука на груди / машет', who: 'dias', y0: 40, expr: 'smile', arms: [{ hand: [-20, 300], pose: 'smooth_cloth', hint: [-1, .8] }, { hand: [190, 60], pose: 'wave', hint: [1, .6] }] },
  { foc: [-40, 340], zoom: 1.9, lbl: 'Бека: кружка / скрещённые руки', who: 'beka', y0: 120, arms: [{ hand: [-60, 330], pose: 'cup_grip', item: 'cup', hint: [-1, .8] }, { hand: [-40, 420], pose: 'relaxed', hint: [.3, 1] }] },
];

export const HandsB: React.FC = () => <Sheet rows={ROWS_B} />;
export const watchCloseKit = (id: string) => watchClose(id);

// крупно: позы кисти v1 | v2 | v2 тыльной/ладонью (для доводки формы)
import { Hand, Item, HandPose, ItemKind } from './arm';
import { Hand2 } from './hand2';
import { Hand4, hasSprite, wristForTip } from './hand4';
const IT: Partial<Record<HandPose, ItemKind>> = { phone_grip: 'phone', remote_grip: 'remote', cup_grip: 'cup', paper_grip: 'paper' };
const LIST: HandPose[] = ['phone_grip', 'remote_grip', 'paper_grip', 'cup_grip', 'smooth_cloth', 'wave', 'watch_tap', 'point_up'];
export const HandPoses: React.FC = () => { const lt = lightOf({}); const skin = LOOKS.beka.skin; const h = 1860 / LIST.length;
  return (<AbsoluteFill style={{ background: '#e9e2d6' }}><svg width={1080} height={1920}><RigDefs />
    {['v1', 'v2', 'v5'].map((s, j) => <text key={s} x={330 + j * 270} y={40} textAnchor="middle" fontFamily="Rubik" fontWeight={800} fontSize={30} fill="#333">{s}</text>)}
    {LIST.map((p, i) => <g key={p} transform={`translate(0,${60 + i * h})`}>
      <text x={20} y={h / 2} fontFamily="Rubik" fontWeight={700} fontSize={26} fill="#333">{p}</text>
      {[0, 1, 2].map(j => { const H: any = j === 0 ? Hand : j === 1 ? Hand2 : !hasSprite(p, 5) ? Hand2 : Hand4; const it = IT[p] ? <Item kind={IT[p]!} k={1.5} lt={lt} /> : undefined;
        return <g key={j} transform={`translate(${330 + j * 270},${h * .12}) rotate(${0})`} filter="url(#rimLit)">
          <H pose={p} flip={1} k={1.55} lt={lt} skin={skin} detail item={it} set={5} /><circle r={4} fill="red" /><line y2={-60} stroke="red" strokeWidth={2} /></g>; })}
    </g>)}
  </svg></AbsoluteFill>); };

// разглаживает одежду: обе ладони скользят по груди вниз (пальцы чуть прогибаются по форме тела), v1 | v2
export const SmoothClip: React.FC = () => { const f = useCurrentFrame(); const t = f / 30; const u = Math.min(1, Math.max(0, (t - .3) / 1.6)); const e = u * u * (3 - 2 * u);
  const y = 300 + e * 220, xo = 92 + e * 6, curl = Math.sin(e * Math.PI) * 10;
  const arms: [ArmT, ArmT] = [{ hand: [-xo, y], pose: 'smooth_cloth', hint: [-1, .5], curlAdd: curl, wrist: -8 }, { hand: [xo, y], pose: 'smooth_cloth', hint: [1, .5], curlAdd: curl, wrist: 8 }];
  return (<AbsoluteFill style={{ background: '#d9d0c2' }}><svg width={1080} height={1080}><RigDefs />
    {[1, 2].map(v => <HandVCtx.Provider key={v} value={v}><svg x={(v - 1) * 540} y={0} width={536} height={1080} viewBox="-175 190 350 700">
      <rect x={-300} y={0} width={600} height={1200} fill={v >= 2 ? '#EDE6DA' : '#E4DCCF'} />
      <Person who="dias" x={0} y={0} s={.92} t={t} arms={arms} expr="neutral" /></svg></HandVCtx.Provider>)}
    <text x={270} y={50} textAnchor="middle" fontFamily="Rubik" fontWeight={800} fontSize={40} fill="#5a4a40">БЫЛО</text>
    <text x={810} y={50} textAnchor="middle" fontFamily="Rubik" fontWeight={800} fontSize={40} fill="#2a6a3a">СТАЛО</text></svg></AbsoluteFill>); };
