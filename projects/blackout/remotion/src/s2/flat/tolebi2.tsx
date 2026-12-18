// «Блэкаут» с.2 ч.4 — «tolebi» v2 (2026-12-18). Автор: «с рисовкой проблемы, слои; знаки можно SVG; машина не вылезла и стоит
// у сетки вдоль; много некачественной недетальной рисовки». Было: одноточечная перспектива, машина влипла в сетку, автобусы плоские
// и наползают друг на друга, знак-самоделка, раскоп — коричневое пятно.
// Стало: улица фронтально слоями, как Абая в ч.2 (тот же мир): небо-эталон → дальний город → дома Толе би (сталинки, окна тёмные),
// карагачи → дальние полосы (машины стоят, фары) → посередине стройка LRT: бетонные блоки, сетка-рабица оранжевая секциями,
// за ней отвалы грунта и экскаватор (ночью не работает) → ближние полосы: два автобуса в пробке, машины с аварийками →
// ближний тротуар: знак 5.19.1 «Пешеходный переход» по ГОСТ-геометрии, люди с телефонами (свет вниз).
import React from 'react';
import { ShotP } from '../common2';
import { ease, lerp, hash } from '../kit';
import { Layer, Cam2, Haze, Lamp, Crowd, Fig, massWho, Curb, Road, laneY } from './street';
import { Tree2, Car2, Bld, BusYutong, CARCOL, CARKIND } from './street2';
import { NightSky } from './moon';
import { ABAY } from './sets';
import { Shot, NearWalk2 } from './v24';

const ly = (u: number) => ABAY.road0 + laneY(u) * (ABAY.road1 - ABAY.road0);
const MED = ly(.5); // разделительная — здесь идёт стройка

// знак 5.19.1: синий квадрат с белой каймой, белый треугольник, чёрный пешеход на «зебре» (пропорции по ГОСТ Р 52290)
export const Sign5191: React.FC<{ x: number; y: number; s?: number; side?: 1 | -1 }> = ({ x, y, s = 1, side = 1 }) =>
  <g transform={`translate(${x},${y}) scale(${s * side},${s})`}>
    <rect x={-50} y={-50} width={100} height={100} rx={6} fill="#f4f4f0" />
    <rect x={-45} y={-45} width={90} height={90} rx={4} fill="#1a4fa8" />
    <path d="M0,-39 L38,33 L-38,33Z" fill="#f4f4f0" strokeLinejoin="round" stroke="#f4f4f0" strokeWidth={3} />
    {[-22, -10, 2, 14].map((zx, i) => <path key={i} d={`M${zx},29 L${zx + 7},29 L${zx + 4},21 L${zx - 3},21Z`} fill="#141414" />)}
    <circle cx={2} cy={-17} r={4.6} fill="#141414" />
    <path d="M1,-12 L-3,2 L-11,17 M-3,2 L6,16 M0,-9 L9,-2 L13,3 M0,-9 L-8,-3 L-12,2" stroke="#141414" strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    {/* блик ночью от телефона снизу и грязь по краю */}
    <rect x={-50} y={-50} width={100} height={100} rx={6} fill="url(#tb2SignSh)" />
  </g>;

// секции временного ограждения стройки: оранжевая сетка в раме, бетонные «ноги», мигалки выключены
const FenceRow: React.FC<{ base: number; h: number; x0: number; x1: number; w: number; t: number }> = ({ base, h, x0, x1, w, t }) => {
  const n = Math.ceil((x1 - x0) / w);
  return <g>{Array.from({ length: n }, (_, i) => { const x = x0 + i * w; const sag = Math.sin(i * 1.7 + t * 1.3) * 1.5;
    return <g key={i}>
      <rect x={x + 3} y={base - h} width={w - 6} height={h - 10} fill="url(#tb2Mesh)" />
      <rect x={x + 3} y={base - h + sag} width={w - 6} height={4} fill="#d2622a" />
      <rect x={x} y={base - h - 4} width={5} height={h - 4} fill="#9aa0a8" /><rect x={x + w - 5} y={base - h - 4} width={5} height={h - 4} fill="#7a8088" />
      <rect x={x - 12} y={base - 14} width={30} height={14} rx={2} fill="#8a8a8e" /><rect x={x - 12} y={base - 14} width={30} height={3} fill="#b0b0b4" />
      {i % 3 === 1 && <g><rect x={x + w / 2 - 34} y={base - h * .62} width={68} height={30} fill="#f2f2ee" /><rect x={x + w / 2 - 34} y={base - h * .62} width={68} height={30} fill="none" stroke="#c8262a" strokeWidth={3} />
        <path d={`M${x + w / 2 - 24},${base - h * .62 + 22} L${x + w / 2},${base - h * .62 + 6} L${x + w / 2 + 24},${base - h * .62 + 22}Z`} fill="none" stroke="#c8262a" strokeWidth={3} /></g>}
    </g>; })}</g>; };

// экскаватор на стройке (стоит, ковш опущен): объём — свет луны слева сверху, тень справа
const Excavator: React.FC<{ x: number; base: number; s: number }> = ({ x, base, s }) => <g transform={`translate(${x},${base}) scale(${s})`}>
  <ellipse cx={0} cy={4} rx={190} ry={14} fill="#000" opacity={.45} />
  <rect x={-170} y={-60} width={340} height={56} rx={26} fill="#26262a" />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={-160 + i * 38} y={-58} width={20} height={8} fill="#3a3a40" />)}
  <circle cx={-140} cy={-32} r={20} fill="#3a3a40" /><circle cx={140} cy={-32} r={20} fill="#3a3a40" />
  <rect x={-120} y={-150} width={230} height={90} rx={8} fill="#d8a420" /><rect x={-120} y={-150} width={230} height={14} fill="#f0c850" />
  <rect x={40} y={-150} width={70} height={90} fill="#000" opacity={.25} />
  <path d="M-110,-150 L-110,-250 Q-110,-262 -98,-262 L-20,-262 L0,-150Z" fill="#c8961c" /><path d="M-100,-250 L-28,-250 L-10,-160 L-100,-160Z" fill="#101824" />
  <path d="M-100,-250 L-60,-250 L-90,-180 L-100,-180Z" fill="#9ab0d8" opacity={.18} />
  <path d="M60,-140 L230,-330 L250,-312 L90,-120Z" fill="#d8a420" /><path d="M86,-122 L246,-316 L250,-312 L90,-120Z" fill="#8a6a10" />
  <path d="M236,-324 L330,-170 L306,-158 L222,-300Z" fill="#c8961c" />
  <path d="M300,-168 L350,-110 L300,-92 L280,-150Z" fill="#3a3a40" /><path d="M300,-92 L350,-110 L344,-100 L306,-86Z" fill="#6a6a70" />
  <line x1={120} y1={-170} x2={220} y2={-290} stroke="#2a2a30" strokeWidth={8} />
</g>;

const FAR = Array.from({ length: 9 }, (_, i) => ({ x: -320 + i * 190 + hash(i + 3) * 50, lane: 1 + (i % 2), kind: CARKIND[(i * 5 + 2) % CARKIND.length], col: CARCOL[(i * 7 + 1) % CARCOL.length] }));
const NEAR = [{ x: 820, lane: 4, kind: CARKIND[1], col: CARCOL[3], hz: true }, { x: 1180, lane: 5, kind: CARKIND[4], col: CARCOL[0] }, { x: -80, lane: 5, kind: CARKIND[2], col: CARCOL[5], hz: true }];

export const Tolebi2: React.FC<ShotP> = ({ t }) => { const k = ease(t, 0, 2.2); const cam: Cam2 = { x: lerp(120, 200, k), z: lerp(1.5, 1.58, k), y: 230 };
  return <Shot t={t} id="tb2">
    <defs><pattern id="tb2Mesh" width={14} height={14} patternUnits="userSpaceOnUse"><rect width={14} height={14} fill="#0a0c14" opacity={.35} />
        <path d="M0,0 L14,14 M14,0 L0,14" stroke="#e8742a" strokeWidth={1.8} opacity={.9} /></pattern>
      <linearGradient id="tb2SignSh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".12" /><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".35" /></linearGradient>
      <radialGradient id="tb2Mound" cx=".5" cy=".2" r=".8"><stop offset="0" stopColor="#5a4a3c" /><stop offset="1" stopColor="#2a221c" /></radialGradient></defs>
    <Layer cam={cam} p={.05}><NightSky t={t} id="tb2Sky" moon={[820, 280]} /></Layer>
    <Layer cam={cam} p={.22}>
      {[[-380, 160, 460], [-150, 120, 540], [120, 180, 400], [400, 130, 580], [640, 120, 450], [900, 170, 520], [1160, 140, 420]].map(([x, w, h], i) => <g key={i}>
        <rect x={x} y={1000 - h} width={w} height={h} fill="#141c36" /><rect x={x} y={1000 - h} width={w * .12} height={h} fill="#2a3458" opacity={.5} /></g>)}
      <Haze y0={520} y1={1000} o={.65} /></Layer>
    <Layer cam={cam} p={.42}>
      <Bld x={-660} base={1000} w={560} fl={5} col="#c9b79a" seed={31} t={t} fh={74} lit={0} stalin shop={{ l1: 'ГАСТРОНОМ', bg: '#3a2a1a' }} />
      <Bld x={-80} base={1000} w={600} fl={5} col="#b8a084" seed={33} t={t} fh={74} lit={0} stalin />
      <Bld x={540} base={1000} w={520} fl={5} col="#c9b79a" seed={35} t={t} fh={74} lit={0} stalin shop={{ l1: 'ОПТИКА', bg: '#1a3a5a' }} />
      <Bld x={1080} base={1000} w={480} fl={9} col="#a89a8a" seed={37} t={t} fh={60} lit={0} />
      {[-520, -300, -60, 180, 420, 700, 960, 1200].map((x, i) => <Tree2 key={i} x={x} base={1008} s={.46 + (i % 2) * .06} t={t} seed={i * 7 + 3} leaves={.3} dark={.15} />)}
      {[-420, 300, 1000].map((x, i) => <Lamp key={i} x={x} base={1004} s={.62} />)}
      <Crowd y0={996} y1={1010} n={12} t={t} s0={.08} s1={.092} seed={61} dark={.75} mix phones={false} />
      <Haze y0={720} y1={1012} o={.32} /></Layer>
    <Layer cam={cam} p={.7}>
      <Curb y={ABAY.road0 - 20} /><Road y0={ABAY.road0} y1={ABAY.road1} lanes={3} />
      {FAR.map((c, i) => <Car2 key={'f' + i} x={c.x} y={ly((c.lane + .85) / 6)} s={.4 + c.lane * .05} dir={-1} col={c.col} kind={c.kind} t={t} brake={1} beam={.5} dark={.2} />)}
      {/* стройка LRT посередине: отвал, экскаватор, бетонные блоки и сетка — всё на одной линии основания MED */}
      <path d={`M-500,${MED + 4} Q-200,${MED - 70} 60,${MED - 30} Q300,${MED - 90} 560,${MED - 40} Q820,${MED - 80} 1100,${MED - 20} Q1400,${MED - 60} 1600,${MED + 4}Z`} fill="url(#tb2Mound)" />
      <Excavator x={680} base={MED - 6} s={.36} />
      <FenceRow base={MED + 8} h={118} x0={-520} x1={1640} w={150} t={t} />
      {NEAR.slice(0, 1).map((c, i) => <Car2 key={'n' + i} x={c.x} y={ly((c.lane + .85) / 6)} s={.4 + c.lane * .05} dir={1} col={c.col} kind={c.kind} t={t} brake={1} beam={.5} hazard={c.hz} dark={.2} />)}
      <BusYutong x={250} y={ly(4.85 / 6) + 6} s={.6} t={t} no="99" doors={0} ppl={0} dark={.15} />
      {NEAR.slice(1).map((c, i) => <Car2 key={'m' + i} x={c.x} y={ly((c.lane + .85) / 6)} s={.4 + c.lane * .05} dir={1} col={c.col} kind={c.kind} t={t} brake={1} beam={.5} hazard={c.hz} dark={.2} />)}
    </Layer>
    <NearWalk2 t={t} cam={cam} trees={[-140, 1080]} />
    <Layer cam={cam} p={1}>
      <g><rect x={918} y={1100} width={10} height={300} fill="#8a8e96" /><rect x={924} y={1100} width={4} height={300} fill="#000" opacity={.3} /><Sign5191 x={923} y={1080} s={.82} /></g>
      <Crowd y0={1380} y1={1440} n={7} t={t} s0={.19} s1={.22} seed={63} mix phones={false} skip={x => x > 860 && x < 990} />
      <Fig who={massWho(733)} x={150} y={1500} s={.26} t={t} walk={1} phone={1} beam="down" beamDx={70} seed={71} dark={.55} />
      <Fig who={massWho(734)} x={740} y={1520} s={.27} t={t} expr="worried" seed={72} phone={1} noTorch dark={.5} />
    </Layer>
  </Shot>; };
