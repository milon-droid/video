// Кисть v4 (2026-12-05): рисованные кисти пользователя (assets/hands/sheet1/2.webp), нарезка — scripts/cut-hands.py.
// Рукав с рисунка срезан (его рисует риг цветом героя). Кожа перекрашивается под героя фильтром (умножение каналов),
// предмет рисунка (телефон) — отдельный слой без перекраски. Предмет рига (пульт, кружка, бумага) — за пальцами, в точке хвата.
import React, { useId } from 'react';
import { staticFile } from 'remotion';
import type { LT } from './rig';
import type { HandPose } from './arm';
import S from './handSprites.json';

type Sp = { tip?: [number, number]; w: number; h: number; wrist: [number, number]; ang: number; width: number; obj: boolean; skin: [number, number, number] };
const SP = S as unknown as Record<string, Sp>;
// grip — точка хвата в пикселях рисунка, rot — поворот предмета (град.) в системе рисунка; front — предмет поверх кисти (миска на ладони)
type Use = { n: string; bend?: number; sc?: number; grip?: { c: [number, number]; rot: number; front?: boolean; upright?: boolean }; noObj?: boolean; noItem?: boolean; cupHandle?: boolean | [number, number]; up?: boolean; mx?: boolean };
const MAP: Partial<Record<HandPose, Use>> = {
  relaxed: { n: 'relaxed' }, fist: { n: 'fist' }, open_palm: { n: 'open5' }, stop: { n: 'stop' }, presenting: { n: 'presenting' },
  point_up: { n: 'point_up' }, point_side: { n: 'point_flat' }, point_down: { n: 'point_b' }, thumbs_up: { n: 'thumbs_up' }, hip_rest: { n: 'fist_flat' },
  tv_point: { n: 'point_flat', bend: -45 }, wave: { n: 'wave' }, pinch: { n: 'pinch' }, watch_tap: { n: 'point_flat' },
  phone_grip: { n: 'phone_cam', noItem: true, sc: 1.25, up: true }, phone_tap: { n: 'phone_tap', noItem: true, up: true },
  smooth_cloth: { n: 'relaxed' },
  remote_grip: { n: 'fist_side', grip: { c: [88, 55], rot: -29 } },
  cup_grip: { n: 'fist_side2', grip: { c: [84, 52], rot: 0, upright: true }, cupHandle: true },
  paper_grip: { n: 'pinch', grip: { c: [120, 58], rot: 0 } },
  bowl_support: { n: 'palm_up2', grip: { c: [80, 28], rot: 0, front: true, upright: true } },
  watch_check: { n: 'watch_reach' },
};
// v5 — лист 3 (кисти героев, реквизит — сериальный: предмет рига в точке нарисованного предмета)
const MAP5: Partial<Record<HandPose, Use>> = {
  relaxed: { n: 'd_hang' }, fist: { n: 'b_fist' }, open_palm: { n: 'd_stop' }, stop: { n: 'a_stop' }, presenting: { n: 'd_present' },
  point_up: { n: 'a_point_up' }, point_down: { n: 'a_point_down' }, point_side: { n: 'd_point' }, tv_point: { n: 'd_point', bend: -45 },
  thumbs_up: { n: 'thumbs_up' }, hip_rest: { n: 'fist_flat' }, wave: { n: 'b_wave' }, pinch: { n: 'a_pinch' }, watch_tap: { n: 'd_point' },
  smooth_cloth: { n: 'd_smooth' }, watch_check: { n: 'a_watch_fist' },
  phone_grip: { n: 'b_phone', grip: { c: [159, 91], rot: 188 }, up: true }, phone_tap: { n: 'b_phone', grip: { c: [159, 91], rot: 188 }, up: true },
  remote_grip: { n: 'b_remote2', bend: -55, grip: { c: [134, 48], rot: 64 } },
  cup_grip: { n: 'b_mug', grip: { c: [141, 63], rot: 0, upright: true }, mx: true, cupHandle: [-50, 4] },
  paper_grip: { n: 'b_paper', grip: { c: [155, 11], rot: -5 } },
  bowl_support: { n: 'b_palm_up', grip: { c: [120, 30], rot: 0, front: true, upright: true } },
};
const PALM = 85; // ширина ладони на листе, px
export const hasSprite = (p: HandPose, set = 4) => !!(set === 5 ? MAP5 : MAP)[p];
const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const Hand4: React.FC<{ pose: HandPose; flip: number; k: number; lt: LT; skin: string; item?: React.ReactNode; abs?: number; set?: number; ghost?: boolean }> = ({ pose, flip, k, lt, skin, item, abs = 0, set = 4, ghost }) => {
  const uid = 'h4' + useId().replace(/[^a-zA-Z0-9]/g, ''); const u = (set === 5 ? MAP5 : MAP)[pose]!; const g = SP[u.n];
  // up: телефон камерой вверх — если после поворота верх рисунка смотрит вниз, зеркалим кисть на другую сторону предплечья
  const th = (90 - g.ang + (u.bend ?? 0)) / 57.3; if (u.up && (flip * Math.sin(th) * Math.sin(abs / 57.3) - Math.cos(th) * Math.cos(abs / 57.3)) > 0) flip = -flip;
  const s = 62 * k / PALM * (u.sc ?? 1); const [r, gg, b] = hex(lt.lit ? lt.lit(skin) : skin); const [r0, g0, b0] = g.skin;
  // кружка за ручку: корпус — в ту сторону кадра, куда смотрят пальцы; ручка — к кулаку
  const cupAt = ([dx, dy]: [number, number]) => { const th = (90 - g.ang + (u.bend ?? 0)) / 57.3, A = abs / 57.3;
    const sg = Math.sign(Math.cos(A) * flip * Math.cos(th) - Math.sin(A) * Math.sin(th)) || 1;
    return <g transform={`translate(${flip * sg * -dx * k},${dy * k}) scale(${flip * (sg > 0 ? -1 : 1)},1)`}>{item}</g>; };
  const it = item && !u.noItem ? (u.grip ? <g transform={`translate(${u.grip.c[0]},${u.grip.c[1]}) rotate(${u.grip.upright ? -abs * flip - (90 - g.ang + (u.bend ?? 0)) : u.grip.rot}) scale(${(u.mx && !Array.isArray(u.cupHandle) ? -1 : 1) / s},${1 / s})`}>{Array.isArray(u.cupHandle) ? cupAt(u.cupHandle) : u.cupHandle ? <g transform={`translate(${-64 * k},${6 * k})`}>{item}</g> : item}</g> : null) : null;
  return (<g>
    <defs><filter id={uid} colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values={`${r / r0} 0 0 0 0  0 ${gg / g0} 0 0 0  0 0 ${b / b0} 0 0  0 0 0 1 0`} />
      {/* контур не добавляем: его даёт общий фильтр фигуры (rimLit: dilate 2.2, #0c0a14) — у кисти тот же, что у тела */}
      </filter></defs>
    <g transform={`scale(${flip * s},${s}) rotate(${90 - g.ang + (u.bend ?? 0)}) translate(${-g.wrist[0]},${-g.wrist[1]})`}>
      {!u.grip?.front && it}
      {g.obj && !u.noObj && !ghost && <image href={staticFile(`hands/${u.n}.obj.png`)} width={g.w} height={g.h} />}
      <image opacity={ghost ? 0 : 1} href={staticFile(`hands/${u.n}.png`)} width={g.w} height={g.h} filter={`url(#${uid})`} />
      {u.grip?.front && it}
    </g>
    {item && !u.grip && !u.noItem && item}
  </g>);
};

// кончик пальца → где должно быть запястье (для касаний: палец ровно в точку). fa — угол предплечья (град.), wrist — доворот кисти
export const wristForTip = (pose: HandPose, k: number, flip: number, tip: [number, number], fa: number, wrist = 0, set = 5): [number, number] => {
  const u = (set === 5 ? MAP5 : MAP)[pose]; if (!u) return tip; const g = SP[u.n]; if (!g.tip) return tip;
  const s = 62 * k / PALM * (u.sc ?? 1); const th = (90 - g.ang + (u.bend ?? 0)) / 57.3, ph = (fa - 90 + wrist) / 57.3;
  const dx = g.tip[0] - g.wrist[0], dy = g.tip[1] - g.wrist[1]; const lx = flip * s * (dx * Math.cos(th) - dy * Math.sin(th)), ly = s * (dx * Math.sin(th) + dy * Math.cos(th));
  return [tip[0] - (lx * Math.cos(ph) - ly * Math.sin(ph)), tip[1] - (lx * Math.sin(ph) + ly * Math.cos(ph))]; };
