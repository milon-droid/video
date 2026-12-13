// филлер: класс 7 «Б» (Калкаман, 2019) — одна комната для всех школьных планов. Окна слева (X=-4), доска впереди (Z=10), дверь справа.
import React from 'react';
import { picZ } from './room3';
import { StateSymbols, Ornament, ClassStand, MathStand, Schedule, Banner, KzMap, Geranium, Aloe, Ficus, Spider, FlowerStand, Bin, Violets, Cactus } from './decor';
// рисунок по центру cx: wu×hu единиц (500 ед. = 1 м), низ на y0; facing 1 — смотрит в класс со стороны доски (задняя стена), -1 — к доске
const P = (z: number, cx: number, y0: number, wu: number, hu: number, node: React.ReactNode, facing: 1 | -1) =>
  picZ(z, cx - wu / 1000, cx + wu / 1000, y0, y0 + hu / 500, wu, <g transform={`translate(${wu / 2},${hu})`}>{node}</g>, facing);
const W0 = (z: number, x0: number, y0: number, wu: number, hu: number, node: React.ReactNode, facing: 1 | -1) => picZ(z, x0, x0 + wu / 500, y0, y0 + hu / 500, wu, node, facing);
const decorClass = (t: number) => [
  // стена с доской (видна из-за парт): госсимволы над доской, орнамент, «Алгебра» и цветы слева, расписание справа, герань на учительском столе
  W0(RD - .02, -4, 3.0, 4000, 60, <Ornament w={4000} />, -1), W0(RD - .02, -.95, 2.28, 950, 330, <StateSymbols />, -1),
  W0(RD - .02, -3.85, 1.45, 600, 480, <MathStand />, -1), W0(RD - .02, 2.5, 1.2, 420, 520, <Schedule />, -1),
  W0(RD - .02, -3.85, 2.55, 650, 190, <Banner w={650} h={190} line1="Ғылым таппай мақтанба" line2="— Абай" />, -1),
  P(RD - .4, -3.05, 0, 420, 620, <FlowerStand t={t} />, -1), P(RD - .3, -3.75, 0, 200, 640, <Ficus t={t} />, -1),
  P(8.95, 2.0, .78, 180, 230, <Geranium t={t} />, -1), P(8.95, 2.85, .78, 90, 140, <Violets />, -1),
  // задняя стена (видна от доски): орнамент, карта, стенд класса, лозунг, цветы на шкафу, фикус в углу, урна
  W0(.03, -4, 3.0, 4000, 60, <Ornament w={4000} />, 1), W0(.03, -.6, 1.12, 800, 550, <ClassStand />, 1),
  W0(.03, -3.9, 2.02, 700, 420, <KzMap />, 1), W0(.03, 1.55, 2.15, 600, 230, <Banner w={600} h={230} line1="Ғылым таппай" line2="мақтанба. — Абай" bg="#E8F0F8" c="#1E3A6A" />, 1),
  W0(.03, -2.35, 2.3, 1200, 200, <Banner w={1200} h={200} line1="ҚАЗАҚ ТІЛІ — МЕМЛЕКЕТТІК ТІЛ" bg="#FFF4D0" c="#8A2A26" />, 1),
  P(.25, 3.3, 2.0, 220, 230, <Spider t={t} />, 1), P(.25, 2.85, 2.0, 120, 160, <Cactus />, 1),
  P(.35, 3.8, 0, 200, 640, <Ficus t={t + 2} />, 1), P(.45, 1.3, 0, 200, 170, <Bin />, 1), P(.4, -3.8, 0, 160, 300, <Aloe />, 1),
];
import { El, V3, rect, box, group, quad, person, Face3, CamT, proj } from './room3';
import { Who } from '../s1/rig';

export const RW = 4, RH = 3.2, RD = 10;
// 2D (2026-12-13): тёплая палитра с.1 вместо бледно-зелёной
const WALL = '#E2C79C', WALL_D = '#C7A378', DADO = '#7A4A30', FLOOR = '#6A4430', CEIL = '#EFE4CC';
export const WINS: [number, number][] = [[1.6, 3.2], [4.2, 5.8], [6.8, 8.4]]; // окна по Z
const SUN: V3 = [1, -.78, .32]; // направление солнечных лучей (утро, слева-сверху)
const onFloor = (p: V3, y = 0): V3 => { const k = (p[1] - y) / -SUN[1]; return [p[0] + SUN[0] * k, y, p[2] + SUN[2] * k]; };

// аффинная привязка плоского рисунка к грани: o — левый верх, u — правый верх, v — левый низ (мир); w×h — размер рисунка
export const OnPlane: React.FC<{ cam: CamT; o: V3; u: V3; v: V3; w: number; h: number; children: React.ReactNode; op?: number }> = ({ cam, o, u, v, w, h, children, op = 1 }) => {
  const O = proj(cam, o), U = proj(cam, u), Vv = proj(cam, v); if (!O || !U || !Vv) return null;
  const a = (U[0] - O[0]) / w, b = (U[1] - O[1]) / w, c = (Vv[0] - O[0]) / h, d = (Vv[1] - O[1]) / h;
  return <g transform={`matrix(${a},${b},${c},${d},${O[0]},${O[1]})`} opacity={op}>{children}</g>; };

export type Kid = { who: Who; seat: [number, number, number]; pose?: 'sit' | 'stand'; props?: (back: boolean) => any; seed?: number; h?: number; face?: number; dx?: number };
export const COLS = [-2.3, 0, 2.3], ROWS = [2.6, 4.1, 5.6, 7.1];
export const seatPos = (c: number, r: number, side: number): V3 => [COLS[c] + (side ? .3 : -.3), 0, ROWS[r] - .28];

const desk = (c: number, r: number, t: number, extra: El[] = []): El => { const x0 = COLS[c] - .62, x1 = COLS[c] + .62, z0 = ROWS[r], z1 = ROWS[r] + .52;
  const top = { top: '#C9A77C', front: '#9A7550', side: '#8A6646' }; const leg = '#5A5E66';
  const f: El[] = [...box(x0, x1, .72, .76, z0, z1, top), rect('z', z1 - .02, x0 + .04, x1 - .04, .4, .72, '#8C6A48'),
    ...[[x0 + .05, z0 + .05], [x1 - .08, z0 + .05], [x0 + .05, z1 - .08], [x1 - .08, z1 - .08]].flatMap(([x, z]) => box(x, x + .03, 0, .72, z, z + .03, { top: leg, front: leg, side: '#44484E' })),
    // тетради и пенал на столешнице
    rect('y', .765, COLS[c] - .5, COLS[c] - .12, z0 + .1, z0 + .36, '#EEF1F4'), rect('y', .768, COLS[c] - .48, COLS[c] - .3, z0 + .12, z0 + .34, '#3A6AB0', { o: .9 }),
    rect('y', .765, COLS[c] + .14, COLS[c] + .5, z0 + .12, z0 + .38, '#F4F0E2'), ...extra];
  return group([COLS[c], .5, (z0 + z1) / 2], f as any); };
const chair = (p: V3): El => { const [x, , z] = p; const c = { top: '#B08A60', front: '#8E6A44', side: '#7A5A3A' }; const m = { top: '#4A4E56', front: '#4A4E56', side: '#3A3E44' };
  return group([x, .4, z - .1], [...box(x - .2, x + .2, .42, .45, z - .2, z + .18, c), ...box(x - .2, x + .2, .55, .85, z - .24, z - .21, c),
    ...[[-.18, -.18], [.15, -.18], [-.18, .15], [.15, .15]].flatMap(([dx, dz]) => box(x + dx, x + dx + .025, 0, .42, z + dz, z + dz + .025, m)), ...box(x - .18, x - .155, .42, .85, z - .23, z - .2, m), ...box(x + .155, x + .18, .42, .85, z - .23, z - .2, m)] as any); };

export const Classroom = (t: number, kids: Kid[], o: { sun?: number; extra?: El[]; stand?: El[] } = {}): El[] => {
  const sun = o.sun ?? 1; const E: El[] = [];
  // стены, пол, потолок (layer 0)
  E.push(rect('y', 0, -RW, RW, 0, RD, FLOOR, { layer: 0, tex: 'wood', texO: .9 }));
  for (let z = .5; z < RD; z += .9) E.push(quad([-RW, .001, z], [RW, .001, z], [RW, .001, z + .02], [-RW, .001, z + .02], '#5E3E28', { layer: 0, o: .5 }));
  E.push(rect('y', RH, -RW, RW, 0, RD, CEIL, { layer: 0 }));
  E.push(rect('z', RD, -RW, RW, 0, RH, WALL, { layer: 0, tex: 'plaster' }), rect('z', RD - .001, -RW, RW, 0, 1.3, DADO, { layer: 0, tex: 'wood', texO: .7 }), rect('z', 0, -RW, RW, 0, RH, WALL_D, { layer: 0, tex: 'plaster' }), rect('z', .001, -RW, RW, 0, 1.3, DADO, { layer: 0, tex: 'wood', texO: .7 }));
  // как в с.1: поручень над панелью, филёнки, плинтус, карниз под потолком (обе торцевые стены)
  ([[RD - .003, -1], [.003, 1]] as [number, number][]).forEach(([z, sd]) => { const zz = z - sd * .002;
    E.push(rect('z', zz, -RW, RW, 1.28, 1.36, '#A8774F', { layer: 0 }), rect('z', zz, -RW, RW, 1.255, 1.28, '#3E2416', { layer: 0, o: .7 }), rect('z', zz, -RW, RW, 0, .1, '#3A2418', { layer: 0 }), rect('z', zz, -RW, RW, RH - .12, RH, '#F4ECDA', { layer: 0 }), rect('z', zz, -RW, RW, RH - .145, RH - .12, '#7A5A40', { layer: 0, o: .45 }));
    for (let x = -RW + .12; x < RW - .5; x += .62) E.push(quad([x, 1.16, zz], [x + .5, 1.16, zz], [x + .5, .22, zz], [x, .22, zz], 'none', { layer: 0, stroke: '#4E2E1C', sw: 3, noShade: true })); });
  // свет плафонов на потолке и тёплое пятно на стенах
  [3, 6.5].forEach(z => [-1.6, 1.6].forEach(x => E.push({ k: 'f', pts: Array.from({ length: 12 }, (_, j) => [x + Math.cos(j / 12 * 6.28) * 1.3, RH - .004, z + Math.sin(j / 12 * 6.28) * .9] as V3), fill: '#FFF6DE', o: .35, blur: 20, add: true, layer: 0 } as Face3)));
  [[RD - .01, 1.2], [.01, -.6]].forEach(([z, x]) => E.push({ k: 'f', pts: Array.from({ length: 14 }, (_, j) => [x + Math.cos(j / 14 * 6.28) * 3.2, 2.5 + Math.sin(j / 14 * 6.28) * 1.4, z] as V3), fill: '#FFE6B8', o: .2, blur: 40, add: true, layer: 0 } as Face3));
  E.push(rect('x', RW, 0, RD, 0, RH, WALL_D, { layer: 0, tex: 'plaster' }), rect('x', RW - .001, 0, RD, 0, 1.3, '#6A3E28', { layer: 0 }));
  // левая стена с окнами: простенки
  const zs = [0, ...WINS.flat(), RD]; for (let i = 0; i < zs.length; i += 2) E.push(rect('x', -RW, zs[i], zs[i + 1], 0, RH, WALL, { layer: 0 }));
  WINS.forEach(([a, b]) => { E.push(rect('x', -RW, a, b, 0, .9, WALL, { layer: 0 }), rect('x', -RW, a, b, 2.9, RH, WALL, { layer: 0 }), rect('x', -RW + .001, a, b, 0, .9, DADO, { layer: 0 }));
    // за окном: небо, тополя, дом напротив
    E.push(rect('x', -RW - .3, a, b, .9, 2.9, '#CFE7F7', { layer: 0 }), quad([-RW - .29, .9, a], [-RW - .29, .9, b], [-RW - .29, 1.7, b], [-RW - .29, 1.9, a], '#E8DCC4', { layer: 0 }),
      quad([-RW - .28, .9, a + .2], [-RW - .28, .9, a + .9], [-RW - .28, 2.7, a + .6], [-RW - .28, 2.4, a + .3], '#6F9A5A', { layer: 0 }), quad([-RW - .28, .9, b - .7], [-RW - .28, .9, b - .1], [-RW - .28, 2.2, b - .3], [-RW - .28, 2.5, b - .6], '#86AE6A', { layer: 0 }));
    // откосы, рама, подоконник, тюль
    E.push(rect('y', .9, -RW - .3, -RW, a, b, '#F2F0EA', { layer: 0 }), rect('y', 2.9, -RW - .3, -RW, a, b, '#DCDAD2', { layer: 0 }), rect('z', a, -RW - .3, -RW, .9, 2.9, '#E6E4DC', { layer: 0 }), rect('z', b, -RW - .3, -RW, .9, 2.9, '#E6E4DC', { layer: 0 }));
    const m = (a + b) / 2; E.push(quad([-RW - .2, .9, m - .03], [-RW - .2, .9, m + .03], [-RW - .2, 2.9, m + .03], [-RW - .2, 2.9, m - .03], '#FAFAF6', { layer: 0 }), quad([-RW - .2, 1.9, a], [-RW - .2, 1.9, b], [-RW - .2, 1.95, b], [-RW - .2, 1.95, a], '#FAFAF6', { layer: 0 }));
    E.push(...box(-RW, -RW + .22, .86, .9, a - .1, b + .1, { top: '#F4F2EC', front: '#DAD8D0', side: '#CFCDC4' }));
    E.push(quad([-RW + .02, 2.95, a - .05], [-RW + .02, 2.95, a + .35], [-RW + .02, 1.0, a + .45], [-RW + .02, 1.0, a - .05], '#FFFFFF', { o: .55 }), quad([-RW + .02, 2.95, b - .35], [-RW + .02, 2.95, b + .05], [-RW + .02, 1.0, b + .05], [-RW + .02, 1.0, b - .45], '#FFFFFF', { o: .55 }));
    // цветок на подоконнике
    E.push(group([-RW + .1, 1, m], [...box(-RW + .04, -RW + .18, .9, 1.04, m + .25, m + .39, { top: '#7A3A20', front: '#A0522D', side: '#8A4424' }),
      quad([-RW + .11, 1.04, m + .32], [-RW + .3, 1.3, m + .1], [-RW + .14, 1.36, m + .3], [-RW + .1, 1.3, m + .5], '#4E8A3A'), quad([-RW + .11, 1.04, m + .32], [-RW + .2, 1.42, m + .45], [-RW + .1, 1.4, m + .6], [-RW + .05, 1.2, m + .4], '#62A048')] as any));
    // солнечные пятна на полу и луч в воздухе
    if (sun > 0) { const c = [[-RW, 2.9, a + .05], [-RW, 2.9, b - .05], [-RW, .9, b - .05], [-RW, .9, a + .05]] as V3[]; const fl = c.map(p => onFloor(p));
      E.push({ k: 'f', pts: fl, fill: '#FFE6A8', o: .42 * sun, add: true, layer: 0 } as Face3);
      E.push({ k: 'f', pts: [c[0], c[1], fl[1], fl[0]], fill: '#FFF1C8', o: .1 * sun, blur: 14, add: true, layer: 2 } as Face3, { k: 'f', pts: [c[3], c[2], fl[2], fl[3]], fill: '#FFF1C8', o: .08 * sun, blur: 14, add: true, layer: 2 } as Face3); } });
  // доска, портрет Абая, флаг, расписание
  E.push(...box(-2.3, 2.3, .85, 2.15, RD - .06, RD, { top: '#7A5636', front: '#6E4C30', side: '#5A3C24' }).map(f => ({ ...f, layer: 0 })), rect('z', RD - .065, -2.2, 2.2, .92, 2.08, '#2D5A44', { layer: 0 }),
    rect('z', RD - .066, -2.2, 2.2, .92, 2.08, '#ffffff', { layer: 0, o: .05 }), ...box(-2.3, 2.3, .82, .86, RD - .16, RD, { top: '#8A6646', front: '#6E4C30', side: '#5A3C24' }).map(f => ({ ...f, layer: 0 })));
  // правая стена: дверь, стенд, шкаф, лампы под потолком
  E.push(rect('x', RW - .002, 8.2, 9.3, 0, 2.1, '#C8B08A', { layer: 0 }), rect('x', RW - .003, 8.3, 9.2, .1, 2.0, '#B89A70', { layer: 0 }), rect('x', RW - .004, 9.0, 9.08, .95, 1.0, '#D8C070', { layer: 0 }));
  E.push(rect('x', RW - .002, 3.2, 6.6, 1.4, 2.4, '#C89A60', { layer: 0 }), ...[[3.4, 1.6, '#F4E8C0'], [4.4, 1.55, '#C8E0F0'], [5.5, 1.62, '#F0C8C8'], [3.9, 2.0, '#E0F0C8'], [5.0, 2.02, '#FFF4D0']].map(([z, y, c]) => rect('x', RW - .004, z as number, (z as number) + .7, y as number, (y as number) + .32, c as string, { layer: 0 })));
  E.push(...box(RW - .45, RW, 0, 1.9, .6, 2.4, { top: '#9A7A58', front: '#8A6A48', side: '#7A5A3A' }));
  [3, 6.5].forEach(z => [-1.6, 1.6].forEach(x => E.push(...box(x - .6, x + .6, RH - .05, RH, z - .08, z + .08, { top: '#DDD', front: '#F4F4F0', side: '#E8E8E4' }).map(f => ({ ...f, layer: 0 })))));
  // учительский стол
  E.push(group([2.4, .5, 8.9], box(1.6, 3.2, .72, .78, 8.6, 9.2, { top: '#9A6A40', front: '#7A5030', side: '#6A4428' }).concat(box(1.62, 3.18, 0, .72, 9.15, 9.2, { top: '#7A5030', front: '#6A4428', side: '#5A3820' }), [rect('y', .785, 2.0, 2.5, 8.7, 9.0, '#2A3A6A'), rect('y', .786, 2.7, 3.0, 8.75, 8.95, '#F0E8D8')]) as any));
  // детали (v2): часы над доской, глобус, рюкзаки у парт, вешалка с куртками, книжный шкаф сзади
  const ang = t * .5; E.push({ k: 'f', pts: Array.from({ length: 24 }, (_, j) => [3.0 + Math.cos(j / 24 * 6.28) * .26, 2.65 + Math.sin(j / 24 * 6.28) * .26, RD - .012] as V3), fill: '#F4F2EC', stroke: '#2A2A30', sw: 3, layer: 0 } as Face3,
    quad([3.0, 2.65, RD - .014], [3.0 + Math.sin(ang) * .2, 2.65 + Math.cos(ang) * .2, RD - .014], [3.0 + Math.sin(ang) * .2 + .01, 2.65 + Math.cos(ang) * .2, RD - .014], [3.01, 2.65, RD - .014], '#222', { layer: 0, stroke: '#222', sw: 2 }),
    quad([3.0, 2.65, RD - .014], [3.12, 2.72, RD - .014], [3.13, 2.71, RD - .014], [3.01, 2.64, RD - .014], '#222', { layer: 0, stroke: '#222', sw: 3 }));
  E.push(group([2.75, 1, 8.9], [{ k: 'f', pts: Array.from({ length: 16 }, (_, j) => [2.75 + Math.cos(j / 16 * 6.28) * .16, .98 + Math.sin(j / 16 * 6.28) * .16, 8.9] as V3), fill: '#3A7AC8' } as Face3,
    { k: 'f', pts: [[2.68, 1.02, 8.89], [2.78, 1.08, 8.89], [2.82, .95, 8.89], [2.72, .92, 8.89]], fill: '#5AA04A' } as Face3, ...box(2.73, 2.77, .78, .82, 8.88, 8.92, { top: '#8A6A3A', front: '#8A6A3A', side: '#6A4A2A' })] as any));
  [[0, 0, '#2A5A9A'], [1, 2, '#6A2A6A'], [2, 1, '#2A7A5A'], [0, 3, '#B8682A'], [2, 3, '#3A3A3A'], [1, 0, '#8A2A2A']].forEach(([c, r, col]) => { const x = COLS[c as number] + .64, z = ROWS[r as number] + .2;
    E.push(group([x, .4, z], [...box(x, x + .12, .3, .62, z - .14, z + .14, { top: col as string, front: col as string, side: '#00000055' }), rect('x', x + .121, z - .1, z + .1, .35, .5, '#00000033')] as any)); });
  for (let i = 0; i < 7; i++) { const x = -3.4 + i * .45; E.push(...box(x, x + .04, 1.7, 1.74, .01, .12, { top: '#888', front: '#999', side: '#777' }).map(f => ({ ...f, layer: 0 })), rect('z', .02 + i * .001, x - .14, x + .18, 1.0, 1.72, ['#3A4A6A', '#8A3A3A', '#4A6A3A', '#2A2A2A', '#7A6A4A', '#5A3A6A', '#3A6A7A'][i], { layer: 0 })); }
  E.push(...box(1.6, 3.6, 0, 2.0, .01, .4, { top: '#7A5A3A', front: '#8A6A48', side: '#6A4A2A' }));
  [.4, .9, 1.4].forEach(y => { for (let i = 0; i < 10; i++) { const x = 1.7 + i * .18; E.push(rect('z', .41, x, x + .14, y, y + .32 - (i % 3) * .05, ['#C83A3A', '#3A6AB0', '#E8C050', '#3A8A5A', '#E8E4DC'][i % 5])); } });
  // v3 (разбор «Глубже»: рисовка): тени парт и стульев на полу (мягкие, со сдвигом от окон), пятна штукатурки на стенах, потёртость линолеума в проходах
  COLS.forEach(c => ROWS.forEach(r => { const x0 = c - .66, x1 = c + .66, z0 = r - .05, z1 = r + .6;
    E.push({ k: 'f', pts: [[x0 + .12, .002, z0], [x1 + .3, .002, z0 + .08], [x1 + .3, .002, z1 + .1], [x0 + .12, .002, z1]], fill: '#1E120A', o: .32, blur: 8, layer: 0 } as Face3);
    [-.3, .3].forEach(dx => E.push({ k: 'f', pts: [[c + dx - .2, .002, r - .55], [c + dx + .3, .002, r - .5], [c + dx + .3, .002, r - .1], [c + dx - .2, .002, r - .12]], fill: '#1E120A', o: .22, blur: 6, layer: 0 } as Face3)); }));
  for (let i = 0; i < 26; i++) { const z = ((i * 37) % 97) / 97 * RD, y = .3 + ((i * 53) % 89) / 89 * 2.6, r = .25 + (i % 4) * .12, c = i % 2 ? '#FFFFFF' : '#2E3A2A';
    if (i % 3 === 0) E.push({ k: 'f', pts: Array.from({ length: 8 }, (_, j) => [RW - .005, y + Math.sin(j / 8 * 6.28) * r * .7, z + Math.cos(j / 8 * 6.28) * r] as V3), fill: c, o: .06, blur: 10, layer: 0 } as Face3);
    else { const x = -RW + ((i * 29) % 80) / 10; E.push({ k: 'f', pts: Array.from({ length: 8 }, (_, j) => [x + Math.cos(j / 8 * 6.28) * r, y + Math.sin(j / 8 * 6.28) * r * .7, RD - .004] as V3), fill: c, o: .05, blur: 10, layer: 0 } as Face3); } }
  [-1.15, 1.15].forEach(x => E.push({ k: 'f', pts: [[x - .25, .0015, 1.5], [x + .25, .0015, 1.5], [x + .3, .0015, 8.4], [x - .3, .0015, 8.4]], fill: '#9A6A44', o: .18, blur: 12, layer: 0 } as Face3));
  // 2D-декор (2026-12-13, «пустоватые комнаты»): как в казахстанской школе — госсимволы, ою-өрнек, стенды, цитата Абая, цветы
  E.push(...decorClass(t));
  // парты, стулья, дети
  COLS.forEach((_, c) => ROWS.forEach((__, r) => { E.push(desk(c, r, t)); [0, 1].forEach(sd => E.push(chair(seatPos(c, r, sd)))); }));
  kids.forEach(k => { const p = seatPos(k.seat[0], k.seat[1], k.seat[2]); const at: V3 = k.pose === 'stand' ? [p[0] + (k.dx || 0), 0, p[2] - .15] : [p[0] + (k.dx || 0), 0, p[2] + .08];
    E.push(person(k.who, at, { t, pose: k.pose === 'stand' ? 'stand' : 'sit', h: k.h ?? 1.55, face: k.face ?? 0, seed: k.seed, props: k.props })); });
  if (o.extra) E.push(...o.extra); if (o.stand) E.push(...o.stand);
  return E; };
