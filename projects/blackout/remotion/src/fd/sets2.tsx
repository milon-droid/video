// филлер «Одна галочка»: остальные интерьеры на движке room3 — комната Диаса (ночь), актовый зал (выпускной), атриум КБТУ, кафе на Арбате.
import React from 'react';
import { picZ } from './room3';
import { Kilim, Lights, Dombra, Shelf, Calendar2020, Balloons, PunchTable, PhotoWall, Poster, Ficus, Banner, Ornament, BalloonArch, MicStand, Speaker, SlideScreen, Bouquets, ChairRow, DiscoSpots } from './decor';
import { El, V3, rect, box, group, quad, Face3 } from './room3';

const L0 = (f: Face3): Face3 => ({ ...f, layer: 0 });
const glow = (pts: V3[], c: string, o: number, blur = 20): Face3 => ({ k: 'f', pts, fill: c, o, blur, add: true, layer: 2 });

// ── комната Диаса, 14.02.2020, ночь: стол у окна, настольная лампа, ковёр на стене, шкаф, кровать ──
export const Bedroom = (t: number): El[] => { const W = 1.7, H = 2.7, D = 3.6; const E: El[] = [];
  const wall = '#6A5A7A', wallL = '#B89A70';
  E.push(L0(rect('y', 0, -W, W, 0, D, '#5A3A26', { tex: 'wood' })), L0(rect('y', H, -W, W, 0, D, '#2A2430')), L0(rect('x', -W, 0, D, 0, H, '#5E4E6A', { tex: 'wp' })), L0(rect('x', W, 0, D, 0, H, '#5E4E6A', { tex: 'wp' })), L0(rect('z', 0, -W, W, 0, H, '#4A3E56', { tex: 'wp' })));
  // задняя стена с окном (ночной город)
  E.push(L0(rect('z', D, -W, -.7, 0, H, wall, { tex: 'wp' })), L0(rect('z', D, .7, W, 0, H, wall, { tex: 'wp' })), L0(rect('z', D, -.7, .7, 0, .9, wall, { tex: 'wp' })), L0(rect('z', D, -.7, .7, 2.2, H, wall, { tex: 'wp' })));
  E.push(L0(rect('z', D + .25, -.7, .7, .9, 2.2, '#0E1430')));
  for (let i = 0; i < 26; i++) { const x = -.68 + ((i * 37) % 136) / 100, y = .95 + ((i * 53) % 90) / 100; E.push(L0(rect('z', D + .24, x, x + .04, y, y + .05, i % 3 ? '#FFD27A' : '#BFE0FF', { o: .8 }))); }
  E.push(L0(quad([-.7, .9, D + .23], [.7, .9, D + .23], [.7, 1.25, D + .23], [-.7, 1.1, D + .23], '#141A2E')));
  E.push(...box(-.72, .72, .86, .9, D, D + .25, { top: '#E8E4DC', front: '#CFCBC2', side: '#BDB9B0' }), L0(rect('z', D + .01, -.04, .04, .9, 2.2, '#D8D4CC')));
  E.push(L0(quad([-.7, 2.2, D - .02], [-.3, 2.2, D - .02], [-.35, .7, D - .02], [-.75, .7, D - .02], '#7A2A3A', { o: .9 })), L0(quad([.3, 2.2, D - .02], [.7, 2.2, D - .02], [.75, .7, D - .02], [.35, .7, D - .02], '#7A2A3A', { o: .9 })));
  // ковёр на левой стене: красный, орнамент
  E.push(L0(rect('x', -W + .01, .8, 2.6, .6, 2.2, '#8A1E24')), L0(rect('x', -W + .012, .95, 2.45, .75, 2.05, '#B8323A')));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const z = 1.1 + i * .38, y = .9 + j * .42; E.push(L0(quad([-W + .014, y + .17, z], [-W + .014, y, z + .14], [-W + .014, y - .17 + .34, z + .28], [-W + .014, y + .34, z + .14], '#E8C060', { o: .85 }))); }
  // 2D-декор (2026-12-13): за спиной Диаса — ковёр, домбра, гирлянда, полка с медалью, календарь с обведённым 14-м
  const W1 = (x0: number, y0: number, wm: number, wu: number, hu: number, node: React.ReactNode) => picZ(.03, x0, x0 + wm, y0, y0 + wm * hu / wu, wu, node, 1);
  E.push(W1(-.7, 1.05, 1.4, 900, 624, <Kilim />), W1(-1.65, 2.35, 3.3, 1600, 70, <Lights w={1600} t={t} />), W1(.95, .75, .55, 500, 620, <g transform="translate(250,500)"><Dombra /></g>),
    W1(-1.6, 1.55, .6, 600, 150, <g transform="translate(0,130)"><Shelf /></g>), W1(1.05, 1.62, .34, 300, 340, <Calendar2020 />));
  // кровать слева, шкаф справа
  E.push(group([-1.2, .3, 1.4], box(-W, -.8, 0, .45, .3, 2.4, { top: '#3A4A7A', front: '#2A3A6A', side: '#22305A' }).concat(box(-W, -.8, .45, .55, 2.0, 2.4, { top: '#E8E4F0', front: '#D8D4E0', side: '#C8C4D0' })) as any));
  E.push(group([1.4, 1, .8], box(1.1, W, 0, 2.2, .1, 1.5, { top: '#6A4A30', front: '#7A5838', side: '#6A4A30' }) as any));
  // стол у окна: учебники, обрезки красной бумаги, ножницы
  E.push(group([0, .5, D - .3], box(-.9, .9, .72, .76, D - .62, D, { top: '#B08A60', front: '#8A6A44', side: '#7A5A3A' }).concat(
    box(-.88, -.84, 0, .72, D - .6, D - .56, { top: '#5A4A3A', front: '#5A4A3A', side: '#4A3A2A' }), box(.84, .88, 0, .72, D - .6, D - .56, { top: '#5A4A3A', front: '#5A4A3A', side: '#4A3A2A' }),
    box(.45, .75, .76, .86, D - .4, D - .15, { top: '#3A6AB0', front: '#2A5A9A', side: '#2A4A8A' }), box(.47, .73, .86, .92, D - .38, D - .17, { top: '#C83A3A', front: '#A82A2A', side: '#982020' }),
    [rect('y', .762, -.5, -.2, D - .5, D - .3, '#D8283A'), rect('y', .762, -.15, -.02, D - .45, D - .36, '#E84050', { o: .9 }), rect('y', .762, .05, .25, D - .55, D - .4, '#F4F0E4'),
      quad([-.7, .763, D - .35], [-.6, .763, D - .42], [-.58, .763, D - .4], [-.68, .763, D - .33], '#C8C8D0')]) as any));
  // настольная лампа: тёплое пятно
  E.push(group([-.75, 1.0, D - .2], [...box(-.82, -.68, .76, .78, D - .27, D - .13, { top: '#2A2A30', front: '#222', side: '#1A1A1E' }), ...box(-.765, -.735, .78, 1.15, D - .215, D - .185, { top: '#333', front: '#2A2A2E', side: '#222' }),
    quad([-.85, 1.15, D - .3], [-.6, 1.15, D - .3], [-.65, 1.25, D - .2], [-.8, 1.25, D - .2], '#3A3A40'), quad([-.85, 1.15, D - .3], [-.6, 1.15, D - .3], [-.55, 1.12, D - .35], [-.9, 1.12, D - .35], '#FFE6A0')] as any));
  E.push(glow([[-.95, .77, D - .7], [.3, .77, D - .7], [.3, .77, D], [-.95, .77, D]], '#FFD27A', .35, 24), glow([[-1.4, 2.0, D - .05], [.2, 2.0, D - .05], [.2, .7, D - .05], [-1.4, .7, D - .05]], '#FFC870', .18, 40));
  return E; };

// ── актовый зал, выпускной 2024: сцена с бархатом, гирлянды, шары, паркет, цветные пятна ──
export const Hall = (t: number): El[] => { const W = 7, H = 5, D = 14; const E: El[] = [];
  E.push(L0(rect('y', 0, -W, W, 0, D, '#6A4426', { tex: 'wood' })));
  for (let x = -W; x < W; x += .5) E.push(L0(rect('y', .001, x, x + .02, 0, D, '#4A2E18', { o: .4 })));
  E.push(L0(rect('y', H, -W, W, 0, D, '#1A1420')), L0(rect('x', -W, 0, D, 0, H, '#3A2A3E', { tex: 'plaster' })), L0(rect('x', W, 0, D, 0, H, '#3A2A3E', { tex: 'plaster' })), L0(rect('z', 0, -W, W, 0, H, '#4A3850', { tex: 'plaster' })), L0(rect('z', D, -W, W, 0, H, '#2A1E2E')));
  // сцена и занавес
  E.push(group([0, .4, D - 1.5], box(-4.5, 4.5, 0, .8, D - 2.6, D, { top: '#5A3A22', front: '#4A2E1A', side: '#3E2616' }) as any));
  for (let i = 0; i < 18; i++) { const x = -4.5 + i * .5; E.push(L0(rect('z', D - .3, x, x + .5, .8, 4.6, i % 2 ? '#8A1420' : '#A81C2A'))); }
  E.push(L0(rect('z', D - .31, -1.8, 1.8, 3.02, 3.58, '#F4E8C8')));
  // гирлянды (лампочки) и шары
  for (let g = 0; g < 4; g++) for (let i = 0; i < 26; i++) { const x = -W + i * (2 * W / 25), z = 3 + g * 2.6, y = H - .5 - Math.sin(i / 25 * Math.PI) * .9; const on = .6 + .4 * Math.sin(t * 3 + i + g);
    E.push({ k: 'f', pts: [[x - .05, y - .05, z], [x + .05, y - .05, z], [x + .05, y + .05, z], [x - .05, y + .05, z]], fill: ['#FFD27A', '#FF9AC8', '#9AD8FF'][i % 3], o: on, layer: 0, blur: 1 }); }
  // v3 (разбор №5): провод гирлянд, флажки, крупные связки шаров, задняя стена — дверь со светом, стол с пуншем, шары
  for (let g = 0; g < 4; g++) { const z = 3 + g * 2.6; const yA = (x: number) => H - .5 - Math.sin((x + W) / (2 * W) * Math.PI) * .9;
    for (let i = 0; i < 28; i++) { const x0 = -W + i * (2 * W / 28), x1 = x0 + 2 * W / 28; E.push({ k: 'f', pts: [[x0, yA(x0), z], [x1, yA(x1), z], [x1, yA(x1) - .015, z], [x0, yA(x0) - .015, z]], fill: '#2A2230', layer: 0 } as any);
      if (i % 2 === 0) { const xm = (x0 + x1) / 2; E.push({ k: 'f', pts: [[x0 + .04, yA(x0) - .02, z], [x1 - .04, yA(x1) - .02, z], [xm, yA(xm) - .34, z]], fill: ['#E8C060', '#D84A7A', '#4AA8D8', '#F4F0E4'][(i / 2 + g) % 4], layer: 0, o: .95 } as any); } } }
  [[-5.6, 12.5, 7], [5.4, 12.3, 7], [-6.4, 6.5, 5], [6.4, 6, 5], [-5.5, .4, 6], [5.5, .4, 6], [-2.2, .3, 4], [2.2, .3, 4]].forEach(([bx, bz, n], q) => { for (let i = 0; i < n; i++) {
    const x = bx + Math.cos(i * 2.4) * .35, y = 2.2 + (i % 3) * .35 + Math.sin(t * 1.3 + i + q) * .04, z = bz + Math.sin(i * 2.4) * .2;
    E.push({ k: 'f', pts: Array.from({ length: 12 }, (_, j) => [x + Math.cos(j / 12 * 6.28) * .22, y + Math.sin(j / 12 * 6.28) * .27, z] as V3), fill: ['#E8C060', '#D84A7A', '#F4F0E4', '#4AA8D8', '#9A5AD8'][(i + q) % 5], stroke: '#00000030', sw: 1 } as any);
    E.push({ k: 'f', pts: [[x, y - .27, z], [x + .005, y - .27, z], [bx + .01, .9, bz], [bx, .9, bz]], fill: '#DDD', o: .6 } as any); } });
  E.push(L0(rect('z', .01, -.9, .9, 0, 2.4, '#F4D8A0')), L0(rect('z', .012, -.8, .8, .05, 2.3, '#FFE8B8')), L0(rect('z', .011, -.95, .95, 2.35, 2.45, '#5A4030')));
  E.push(...box(-4.4, -2.4, .75, .8, .3, 1.0, { top: '#F4F0E8', front: '#E8E0D4', side: '#D8D0C4' }), ...box(-4.35, -2.45, 0, .75, .32, .98, { top: '#E8E0D4', front: '#F0E8DC', side: '#D8D0C4' }));
  [-4.1, -3.8, -3.5, -3.2, -2.9, -2.7].forEach((x, i) => E.push(...box(x, x + .08, .8, .92, .55 + (i % 2) * .15, .63 + (i % 2) * .15, { top: '#F8F8F8', front: '#E8E8F0', side: '#D8D8E0' })));
  [[-5.5, 12], [-4.8, 12.4], [5.2, 12.2], [4.6, 11.9], [-6.2, 7], [6.2, 6]].forEach(([x, z], i) => { const y = 3.4 + (i % 3) * .3 + Math.sin(t * 1.5 + i) * .05;
    E.push({ k: 'f', pts: Array.from({ length: 10 }, (_, j) => [x + Math.cos(j / 10 * 6.28) * .25, y + Math.sin(j / 10 * 6.28) * .3, z] as V3), fill: i % 2 ? '#F4E8D0' : '#E8C060', layer: 0 }); });
  // цветные пятна света на полу
  [['#FF6AB0', -2, 7], ['#6AC8FF', 1.5, 5.5], ['#FFD27A', 3, 8.5]].forEach(([c, x, z], i) => { const dx = Math.sin(t * .8 + i * 2) * 1.2;
    E.push({ k: 'f', pts: Array.from({ length: 12 }, (_, j) => [(x as number) + dx + Math.cos(j / 12 * 6.28) * 1.1, .002, (z as number) + Math.sin(j / 12 * 6.28) * .8] as V3), fill: c as string, o: .3, blur: 18, add: true, layer: 0 }); });
  // 2D-декор (2026-12-13): задняя стена — фотостена «Түлектер 2024», стол с пуншем, шары, гирлянда, орнамент
  const H1 = (x0: number, y0: number, wm: number, wu: number, hu: number, node: React.ReactNode, z = .05) => picZ(z, x0, x0 + wm, y0, y0 + wm * hu / wu, wu, node, 1);
  E.push(H1(-2.8, 1.5, 2.7, 900, 520, <PhotoWall />), H1(-6, 3.6, 12, 4000, 60, <Ornament w={4000} />), H1(-6, 3.2, 12, 3000, 70, <Lights w={3000} t={t} />),
    H1(.4, 0, 2.4, 600, 280, <g transform="translate(300,280)"><PunchTable t={t} /></g>, .6), H1(-3.9, 0, 1.2, 300, 420, <g transform="translate(150,420)"><Balloons t={t} /></g>, .4),
    H1(3.0, 0, 1.2, 300, 420, <g transform="translate(150,420)"><Balloons t={t + 2} cs={['#E84A6A', '#F4C542', '#FFFFFF', '#E84A6A']} /></g>, .4),
    H1(-4.3, 0, 3.3, 1100, 340, <ChairRow />, .5), H1(-7, 0, 14, 1400, 500, <DiscoSpots w={1400} h={500} t={t} />, .04));
  // сцена «как класс» (2026-12-13): экран со слайдами 2013→2024, арка из шаров, микрофон, колонки, стол с букетами
  const S1 = (z: number, x0: number, y0: number, wm: number, wu: number, hu: number, node: React.ReactNode) => picZ(z, x0, x0 + wm, y0, y0 + wm * hu / wu, wu, node, -1);
  E.push(S1(D - .33, -1.2, 1.3, 3.0, 1200, 700, <SlideScreen t={t} />), S1(D - .4, -2.6, .8, 5.8, 1450, 1000, <BalloonArch w={1450} h={1000} t={t} />),
    S1(12.6, -1.1, .8, .4, 160, 640, <g transform="translate(60,635)"><MicStand /></g>), S1(12.3, -2.5, .8, .55, 200, 340, <g transform="translate(100,338)"><Speaker /></g>),
    S1(12.3, 2.4, .8, .55, 200, 340, <g transform="translate(100,338)"><Speaker /></g>), S1(10.9, 1.3, 0, 1.3, 540, 380, <g transform="translate(270,378)"><Bouquets /></g>));
  return E; };

// ── атриум КБТУ (сталинский корпус на Толе би): колонны, мраморная лестница, люстры, дневной свет ──
export const Atrium = (t: number): El[] => { const W = 8, H = 9, D = 22; const E: El[] = [];
  E.push(L0(rect('y', 0, -W, W, 0, D, '#C8BCA8', { tex: 'tile' })));
  for (let x = -W; x < W; x += 1.2) for (let z = 0; z < D; z += 1.2) if (((x + z) / 1.2) % 2 === 0) E.push(L0(rect('y', .001, x, x + 1.2, z, z + 1.2, '#B0A28C', { o: .6 })));
  E.push(L0(rect('y', H, -W, W, 0, D, '#E8E0D0')), L0(rect('x', -W, 0, D, 0, H, '#E4D8C2', { tex: 'plaster' })), L0(rect('x', W, 0, D, 0, H, '#E4D8C2', { tex: 'plaster' })), L0(rect('z', D, -W, W, 0, H, '#DCD0B8', { tex: 'plaster' })), L0(rect('z', 0, -W, W, 0, H, '#DCD0B8', { tex: 'plaster' })));
  // высокие окна в боковых стенах — дневной свет
  for (let z = 2; z < D - 2; z += 4) [-W, W].forEach(x => E.push(L0(rect('x', x * .999, z, z + 2, 2.5, 7.5, '#DCEEFA')), L0(rect('x', x * .998, z + .97, z + 1.03, 2.5, 7.5, '#F4F0E8')))
  );
  // лестница в глубине: ступени к галерее
  for (let i = 0; i < 14; i++) E.push(...box(-3, 3, i * .17, (i + 1) * .17, D - 6 + i * .28, D - 6 + (i + 1) * .28 + .3, { top: '#EDE6DA', front: '#D8CFC0', side: '#CFC6B6' }).map(L0));
  E.push(...box(-3, 3, 2.38, 2.5, D - 2.1, D, { top: '#EDE6DA', front: '#D8CFC0', side: '#CFC6B6' }).map(L0), L0(rect('z', D - .01, -3, 3, 2.5, 3.5, '#8A2A2A')));
  E.push(...box(-3.1, -3, 0, 3.4, D - 6, D, { top: '#B89A60', front: '#C8AA70', side: '#B89A60' }).map(L0), ...box(3, 3.1, 0, 3.4, D - 6, D, { top: '#B89A60', front: '#C8AA70', side: '#B89A60' }).map(L0));
  // колонны
  [-5.5, 5.5].forEach(x => [4, 9, 14].forEach(z => E.push(group([x, 4, z], [...box(x - .45, x + .45, 0, .5, z - .45, z + .45, { top: '#D8CCB4', front: '#CFC2A8', side: '#C0B49A' }), ...box(x - .35, x + .35, .5, 8.2, z - .35, z + .35, { top: '#F0E8D8', front: '#EDE4D0', side: '#DCD2BC' }), ...box(x - .5, x + .5, 8.2, 8.6, z - .5, z + .5, { top: '#D8CCB4', front: '#E4D8C0', side: '#CFC2A8' })] as any))));
  // люстры
  [[0, 6], [0, 13]].forEach(([x, z]) => E.push(group([x, 7.4, z], [...box(x - .6, x + .6, 7.1, 7.3, z - .6, z + .6, { top: '#C8A050', front: '#D8B060', side: '#B89040' }), glow([[x - 1.2, 7.0, z], [x + 1.2, 7.0, z], [x + 1.2, 7.6, z], [x - 1.2, 7.6, z]], '#FFF0C0', .5, 16)] as any)));
  // пятна солнца на полу
  for (let z = 2; z < D - 4; z += 4) E.push({ k: 'f', pts: [[-W, .003, z], [-W + 3.2, .003, z + .6], [-W + 3.2, .003, z + 2.6], [-W, .003, z + 2]], fill: '#FFF2D0', o: .35, add: true, layer: 0 });
  // v3 (разбор №7): купол — световой колодец, лучи солнца до пола, пятно; табло над галереей; доска объявлений; скамьи
  E.push(L0(rect('y', H - .01, -2, 2, 7, 11, '#FFF8E4')), { k: 'f', pts: Array.from({ length: 16 }, (_, j) => [Math.cos(j / 16 * 6.28) * 2.2, H - .02, 9 + Math.sin(j / 16 * 6.28) * 2.2] as V3), fill: 'none', stroke: '#C8A050', sw: 4, layer: 0 } as any);
  [[-1.6, 7.2], [-.4, 7.6], [.8, 7.3], [-1.2, 9.8], [1.4, 10.2]].forEach(([x, z], i) => { const w = .5 + (i % 2) * .3, o = .1 + .03 * Math.sin(t * .7 + i);
    E.push({ k: 'f', pts: [[x, H, z], [x + w, H, z], [x + w + 1.4, .01, z + 1.6], [x + 1.4, .01, z + 1.6]], fill: '#FFF4D0', o, add: true, blur: 18, layer: 2 } as any); });
  E.push({ k: 'f', pts: Array.from({ length: 14 }, (_, j) => [.6 + Math.cos(j / 14 * 6.28) * 2.2, .004, 10.6 + Math.sin(j / 14 * 6.28) * 1.6] as V3), fill: '#FFF2D0', o: .38, add: true, blur: 10, layer: 0 } as any);
  E.push(L0(rect('z', D - .02, -2.2, 2.2, 4.1, 5.3, '#1A1E2A')), L0(rect('z', D - .03, -2.1, 2.1, 4.2, 5.2, '#22304A')));
  E.push(L0(rect('x', -W + .01, 5.2, 7.6, 1.2, 2.4, '#8A6A44')), ...[[5.35, 1.4, '#F4E8C0'], [5.95, 1.7, '#C8E0F0'], [6.55, 1.35, '#F0C8C8'], [7.0, 1.8, '#FFF4D0'], [6.1, 1.3, '#E0F0C8']].map(([z, y, c]) => L0(rect('x', -W + .02, z as number, (z as number) + .45, y as number, (y as number) + .55, c as string))));
  [[-4.2, 7], [4.2, 11.5]].forEach(([x, z]) => E.push(...box(x - .25, x + .25, .42, .48, z - 1.2, z + 1.2, { top: '#8A6040', front: '#7A5434', side: '#6A4828' }), ...box(x - .22, x - .18, 0, .42, z - 1.1, z - 1.06, { top: '#333', front: '#333', side: '#222' }), ...box(x - .22, x - .18, 0, .42, z + 1.06, z + 1.1, { top: '#333', front: '#333', side: '#222' })));
  // 2D-декор (2026-12-13): афиши студенческой жизни на дальней стене, фикусы у колонн, орнамент; на ближней — стенд «Ашық есік күні»
  const A1 = (z: number, x0: number, y0: number, wm: number, wu: number, hu: number, node: React.ReactNode, f: 1 | -1) => picZ(z, x0, x0 + wm, y0, y0 + wm * hu / wu, wu, node, f);
  E.push(A1(D - .05, -2.6, 2.55, .7, 440, 620, <Poster title="IT FEST" sub="қазан · 2024" bg="#2A4A8A" />, -1), A1(D - .05, -1.4, 2.55, .7, 440, 620, <Poster title="HACKATHON" sub="48 сағат" bg="#D8483A" shape={1} />, -1),
    A1(D - .05, 1.6, 2.55, .7, 440, 620, <Poster title="ДЕБАТ" sub="клуб · сейсенбі" bg="#2A7A5A" shape={2} />, -1), A1(D - .05, 2.8, 2.55, .7, 440, 620, <Poster title="ROBOTICS" sub="лаборатория 204" bg="#6A3A8A" />, -1),
    A1(D - .04, -8, 6.6, 16, 4000, 60, <Ornament w={4000} c="#C8A050" bg="#1E3A6A" />, -1),
    A1(.05, -2.4, 2.75, 4.8, 1200, 260, <Banner w={1200} h={260} line1="АШЫҚ ЕСІК КҮНІ · КБТУ" line2="Қош келдіңдер, бірінші курс!" bg="#F4F0E6" c="#1E3A6A" />, 1),
    A1(.06, -1.3, 1.25, .62, 440, 620, <Poster title="IT FEST" sub="қазан · 2024" bg="#2A4A8A" />, 1), A1(.06, .55, 1.25, .62, 440, 620, <Poster title="ДЕБАТ" sub="клуб · сейсенбі" bg="#2A7A5A" shape={2} />, 1),
    A1(.06, -3.6, 0, 1.0, 200, 640, <g transform="translate(100,640)"><Ficus t={t} /></g>, 1), A1(.06, 2.6, 0, 1.0, 200, 640, <g transform="translate(100,640)"><Ficus t={t + 1} /></g>, 1),
    A1(D - 1, -5.6, 0, 1.0, 200, 640, <g transform="translate(100,640)"><Ficus t={t + 2} /></g>, -1), A1(D - 1, 4.6, 0, 1.0, 200, 640, <g transform="translate(100,640)"><Ficus t={t + 3} /></g>, -1));
  return E; };

// ── кафе на Арбате (Жибек Жолы), вечер, дождь: витрина и стеклянная дверь в глубине (Z=6), столик у окна ──
export const CafeIn = (t: number): El[] => { const W = 3, H = 3.2, D = 6; const E: El[] = [];
  E.push(L0(rect('y', 0, -W, W, 0, D + 3, '#4A3226', { tex: 'wood' })));
  for (let z = 0; z < D; z += .4) E.push(L0(rect('y', .001, -W, W, z, z + .015, '#2E1E16', { o: .5 })));
  E.push(L0(rect('y', H, -W, W, 0, D, '#2A1E18')), L0(rect('x', -W, 0, D, 0, H, '#7A5A44', { tex: 'brick' })), L0(rect('x', W, 0, D, 0, H, '#6A4A3A', { tex: 'brick' })), L0(rect('z', 0, -W, W, 0, H, '#5A3E30', { tex: 'brick' })));
  // кирпич на левой стене
  for (let y = .2; y < H; y += .22) for (let z = (y * 10) % 2 ? 0 : .2; z < D; z += .42) E.push(L0(rect('x', -W + .005, z, z + .38, y, y + .18, '#8A5A40', { o: .6 })));
  // улица за витриной: мокрый тротуар, огни, силуэты деревьев
  E.push(L0(rect('z', D + 3, -6, 6, -1, 5, '#141A2A')), L0(rect('y', -.01, -6, 6, D, D + 3, '#1E2432')));
  [[-2.4, '#FFB050'], [-.6, '#FFD27A'], [1.6, '#8AC8FF'], [2.8, '#FF8A6A']].forEach(([x, c], i) => { E.push(L0(rect('z', D + 2.9, (x as number) - .08, (x as number) + .08, 2.4, 2.6, c as string)), glow([[(x as number) - .7, 1.8, D + 2.8], [(x as number) + .7, 1.8, D + 2.8], [(x as number) + .7, 3.2, D + 2.8], [(x as number) - .7, 3.2, D + 2.8]], c as string, .35, 26),
    glow([[(x as number) - .15, .002, D + .6], [(x as number) + .15, .002, D + .6], [(x as number) + .25, .002, D + 2.6], [(x as number) - .25, .002, D + 2.6]], c as string, .35, 8)); });
  // витрина: рама, стекло со струйками дождя
  E.push(L0(rect('z', D, -W, W, 0, .5, '#3A2A20')), L0(rect('z', D, -W, W, 2.6, H, '#3A2A20')), ...[-W, -.2, .5, 1.5, W - .12].map(x => L0(rect('z', D - .01, x, x + .12, .5, 2.6, '#2A1E16'))));
  E.push(L0(rect('z', D - .02, -W, W, .5, 2.6, '#9AB8D8', { o: .08 })));
  for (let i = 0; i < 70; i++) { const x = -2.9 + ((i * 47) % 580) / 100, y0 = .6 + ((i * 31 + t * 60 * (1 + i % 3)) % 200) / 100, l = .06 + (i % 4) * .03;
    E.push(L0(rect('z', D - .025, x, x + .008, Math.min(2.5, y0), Math.min(2.55, y0 + l), '#CFE0F0', { o: .45 }))); }
  // дверь (X .5…1.5) с латунной ручкой
  E.push(L0(rect('z', D - .015, 1.32, 1.36, 1.0, 1.4, '#D8B060')));
  // вывеска изнутри (зеркально) — не пишем, только неон
  E.push(L0(rect('z', D - .03, -2.4, -1.0, 2.3, 2.45, '#FF6A8A', { o: .9 })), glow([[-2.6, 2.1, D - .05], [-.8, 2.1, D - .05], [-.8, 2.65, D - .05], [-2.6, 2.65, D - .05]], '#FF6A8A', .3, 14));
  // полки, лампы Эдисона
  E.push(...box(W - .3, W, 1.2, 1.24, 1, 4, { top: '#6A4A30', front: '#5A3A24', side: '#4A2E1C' }), ...box(W - .3, W, 1.8, 1.84, 1, 4, { top: '#6A4A30', front: '#5A3A24', side: '#4A2E1C' }));
  [[-1.5, 3.5], [0, 4.5], [1.5, 3], [-.8, 1.8]].forEach(([x, z]) => E.push(L0(rect('x', x, z - .005, z + .005, 2.5, H, '#111')), glow([[x - .3, 2.25, z], [x + .3, 2.25, z], [x + .3, 2.6, z], [x - .3, 2.6, z]], '#FFB860', .55, 10)));
  return E; };
// столик у витрины с двумя чашками (Аружан ждёт); phone — горит ли телефон на столе
export const CafeTable = (x: number, z: number, phone: number): El => group([x, .5, z], [...box(x - .4, x + .4, .74, .77, z - .4, z + .4, { top: '#D8C8B0', front: '#B8A890', side: '#A89880' }),
  ...box(x - .03, x + .03, 0, .74, z - .03, z + .03, { top: '#222', front: '#2A2A2A', side: '#1A1A1A' }),
  ...box(x - .25, x - .15, .77, .86, z - .1, z, { top: '#F4F0EA', front: '#EDE8E0', side: '#DCD6CC' }), ...box(x + .1, x + .2, .77, .86, z + .05, z + .15, { top: '#F4F0EA', front: '#EDE8E0', side: '#DCD6CC' }),
  rect('y', .772, x - .05, x + .05, z - .3, z - .12, phone > 0 ? '#BFE2FF' : '#111', { o: 1 }), ...(phone > 0 ? [glow([[x - .4, .78, z - .55], [x + .3, .78, z - .55], [x + .3, .78, z + .1], [x - .4, .78, z + .1]], '#BFE2FF', .3 * phone, 18)] : [])] as any);
