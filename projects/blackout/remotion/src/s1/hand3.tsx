// Кисть v3 (2026-12-05): нарисованные художником кисти Fluent Emoji (Microsoft, MIT), перекрашены под «Блэкаут»:
// кожа героя с cel-тенью, складки — тень кожи, контур — чернила сериала. Код только ставит кисть на запястье,
// поворачивает по предплечью, зеркалит под руку и вставляет предмет в кулак (за пальцами). Позы без рисунка — v1/v2.
// (Open Peeps не подошли: кожа там — одна заливка под всей фигурой, кисть от тела не отделяется.)
import React, { useId } from 'react';
import { mix } from '../anim';
import { Cel, LT } from './rig';
import type { HandPose } from './arm';
import A from './fluentHands.json';

type Asset = { base: string[]; crease: string[] };
const AS = A as unknown as Record<string, Asset>;
// рисунок: запястье [x,y] и направление пальцев dir (град., в координатах рисунка 32×32), ширина ладони, сторона (R — правая при flip=1)
type Geo = { a: string; wrist: [number, number]; dir: number; width: number; side: 1 | -1; grip?: { c: [number, number]; rot: number } };
const FIST: Geo = { a: 'raised_fist', wrist: [16, 30], dir: -90, width: 24, side: 1, grip: { c: [15, 14], rot: 90 } };
const MAP: Partial<Record<HandPose, Geo>> = {
  fist: FIST, phone_grip: FIST, remote_grip: FIST, cup_grip: FIST,
  tv_point: { a: 'backhand_index_pointing_right', wrist: [4, 21], dir: 0, width: 19, side: 1 },
  point_side: { a: 'backhand_index_pointing_right', wrist: [4, 21], dir: 0, width: 19, side: 1 },
  point_up: { a: 'index_pointing_up', wrist: [17, 30], dir: -90, width: 22, side: 1 },
  smooth_cloth: { a: 'raised_hand', wrist: [15, 30], dir: -90, width: 22, side: 1 },
  open_palm: { a: 'raised_hand', wrist: [15, 30], dir: -90, width: 22, side: 1 },
  wave: { a: 'waving_hand', wrist: [22, 29], dir: -125, width: 20, side: 1 },
  watch_tap: { a: 'pinching_hand', wrist: [12, 30], dir: -95, width: 22, side: 1 },
  pinch: { a: 'pinching_hand', wrist: [12, 30], dir: -95, width: 22, side: 1 },
};
export const hasPeep = (p: HandPose) => !!MAP[p];
export const Hand3: React.FC<{ pose: HandPose; flip: number; k: number; lt: LT; skin: string; item?: React.ReactNode }> = ({ pose, flip, k, lt, skin, item }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, ''); const g = MAP[pose]!; const a = AS[g.a];
  const s = 62 * k / g.width; const mir = g.side * flip; const R = (90 - g.dir) * Math.PI / 180;
  // точка хвата в системе кисти (та же матрица, что у рисунка)
  const toHand = ([x, y]: [number, number]) => { const dx = x - g.wrist[0], dy = y - g.wrist[1];
    return [mir * s * (dx * Math.cos(R) - dy * Math.sin(R)), s * (dx * Math.sin(R) + dy * Math.cos(R))]; };
  const ink = mix(lt.sh(skin), '#120814', .6), sw = 2.1 * k / s;
  const it = g.grip && item ? (() => { const [x, y] = toHand(g.grip.c); return <g transform={`translate(${x},${y}) rotate(${g.grip.rot * mir})`}>{item}</g>; })() : null;
  return (<g>
    {it}
    <g transform={`scale(${mir * s},${s}) rotate(${90 - g.dir}) translate(${-g.wrist[0]},${-g.wrist[1]})`}>
      {a.base.map((d, i) => <path key={'o' + i} d={d} fill="none" stroke={ink} strokeWidth={sw * 2} strokeLinejoin="round" />)}
      {a.base.map((d, i) => <Cel key={'b' + i} id={uid + 'b' + i} lt={lt} c={skin} d={d} off={1.1} />)}
      {a.crease.map((d, i) => <path key={'c' + i} d={d} fill={mix(lt.sh(skin), ink, .45)} />)}
    </g>
    {!g.grip && item}
  </g>);
};
