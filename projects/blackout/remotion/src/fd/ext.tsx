// филлер v2: экстерьеры на движке room3 — школьный двор (Калкаман), корпус КБТУ (Толе би), Арбат снаружи кафе.
import React from 'react';
import { picZ } from './room3';
import { Banner, TireBed, Bench, FlagPole, GateSign, AppleTree, Bikes, NoticeBoard, Hoop } from './decor';
import { El, V3, rect, box, group, quad, Face3, CamT } from './room3';
import { OnPlane } from './classroom';

const L0 = (f: Face3): Face3 => ({ ...f, layer: 0 });
const glow = (pts: V3[], c: string, o: number, blur = 20): Face3 => ({ k: 'f', pts, fill: c, o, blur, add: true, layer: 2 });
const poly = (c: V3, rx: number, ry: number, n: number, fill: string, x: Partial<Face3> = {}, wob = 0, seed = 0): Face3 =>
  ({ k: 'f', pts: Array.from({ length: n }, (_, j) => { const a = j / n * 6.283; const w = 1 + wob * Math.sin(j * 2.7 + seed); return [c[0] + Math.cos(a) * rx * w, c[1] + Math.sin(a) * ry * w, c[2]] as V3; }), fill, ...x });
// тополь: ствол + высокая крона из трёх слоёв (листья желтеют осенью)
export const poplar = (x: number, z: number, h: number, t: number, col = ['#5E7A3A', '#7A8A3A', '#A89A3A'], seed = 0): El => { const sw = Math.sin(t * 1.3 + seed) * .12;
  return group([x, h / 2, z], [L0(rect('z', z, x - .12, x + .12, 0, h * .4, '#4A3A2E')), poly([x + sw * .5, h * .62, z], h * .16, h * .38, 14, col[0], {}, .12, seed),
    poly([x + sw * .8 - .3, h * .7, z - .05], h * .11, h * .26, 12, col[1], {}, .15, seed + 1), poly([x + sw + .25, h * .58, z - .1], h * .09, h * .22, 12, col[2], { o: .9 }, .15, seed + 2)] as any); };
const mountains = (z: number, snow = true): Face3[] => { const peaks: [number, number][] = [[-160, 60], [-90, 95], [-20, 75], [50, 110], [130, 80], [200, 65]];
  return peaks.flatMap(([x, h], i) => [L0(quad([x - 90, -2, z], [x, h, z], [x + 90, -2, z], [x, -2, z], i % 2 ? '#5A6A8A' : '#4E5E80')),
    ...(snow ? [L0(quad([x - 22, h - 22 * h / 90, z - .5], [x, h, z - .5], [x + 22, h - 22 * h / 90, z - .5], [x, h - 30, z - .5], '#E8EEF4'))] : [])]); };

// ── школьный двор, Калкаман: трёхэтажная школа, крыльцо, забор с воротами, тополя, горы, лужи ──
export const SchoolYard = (t: number, o: { wet?: number; dawn?: number } = {}): El[] => { const E: El[] = []; const wet = o.wet ?? 1; const Z = 30;
  E.push(...mountains(400));
  E.push(L0(rect('y', 0, -60, 60, -10, 120, wet ? '#4A4E54' : '#6A6A66', { tex: 'asph' })));
  // школа: фасад, окна по этажам, крыльцо с козырьком
  E.push(L0(rect('z', Z, -22, 22, 0, 11, '#C8B89A', { tex: 'plaster' })), L0(rect('z', Z - .01, -22, 22, 0, 1.2, '#8A7A6A')), L0(rect('z', Z - .02, -22, 22, 10.6, 11.2, '#A89880')));
  for (let f = 0; f < 3; f++) for (let i = 0; i < 14; i++) { const x = -20.5 + i * 3, y = 1.8 + f * 3.1; if (Math.abs(x + .8) < 2.5 && f === 0) continue;
    const lit = o.dawn ? (i * 7 + f) % 5 === 0 : false; E.push(L0(rect('z', Z - .02, x, x + 1.7, y, y + 1.9, lit ? '#FFD890' : wet ? '#5A6A7A' : '#8AA8C0')), L0(rect('z', Z - .03, x + .82, x + .88, y, y + 1.9, '#E8E4DC')), L0(rect('z', Z - .03, x - .08, x + 1.78, y - .1, y, '#E8E4DC'))); }
  E.push(...box(-3.5, 2, 0, .45, Z - 3, Z, { top: '#9A9A96', front: '#8A8A86', side: '#7A7A76' }).map(L0), ...box(-3.2, 1.7, 3.2, 3.4, Z - 2.8, Z, { top: '#6A6A70', front: '#5A5A60', side: '#4A4A50' }).map(L0),
    ...[-3, 1.4].flatMap(x => box(x, x + .25, .45, 3.2, Z - 2.7, Z - 2.45, { top: '#E8E4DC', front: '#DCD8D0', side: '#C8C4BC' }).map(L0)), L0(rect('z', Z - .04, -1.6, .2, .45, 2.8, '#5A3A26')));
  E.push(L0(rect('z', Z - .05, -3.4, 1.9, 3.5, 4.3, '#1E5A9A')));
  // забор с воротами на Z=14
  for (let x = -30; x <= 30; x += .35) { if (Math.abs(x) < 1.8) continue; E.push(L0(rect('z', 14, x, x + .05, 0, 1.7, '#2A3A4A'))); }
  E.push(L0(rect('z', 14, -30, -1.8, 1.55, 1.62, '#2A3A4A')), L0(rect('z', 14, 1.8, 30, 1.55, 1.62, '#2A3A4A')), ...[-1.9, 1.8].map(x => L0(rect('z', 14, x, x + .12, 0, 2.2, '#2A3A4A'))));
  // тополя вдоль забора, фонари
  [-14, -9, -5, 5, 9, 13, 18].forEach((x, i) => E.push(poplar(x, 16 + (i % 2) * 2, 11 + (i % 3), t, wet ? ['#4E6A34', '#6A7A34', '#9A8A30'] : ['#5E7A3A', '#8A8A30', '#C8A030'], i)));
  [-7, 7].forEach(x => { E.push(L0(rect('z', 12, x, x + .1, 0, 4, '#333'))); if (o.dawn) E.push(L0(rect('z', 11.98, x - .2, x + .3, 3.9, 4.1, '#FFD890')), glow([[x - 1.5, 2.8, 11.9], [x + 1.6, 2.8, 11.9], [x + 1.6, 5, 11.9], [x - 1.5, 5, 11.9]], '#FFD890', .35, 26)); });
  // 2D-декор (2026-12-13): баннер на фасаде, клумбы из крашеных шин, скамейка у забора
  E.push(picZ(Z - .06, -2.9, 1.9, 4.9, 5.44, 1600, <Banner w={1600} h={180} line1="БІЛІМ — БОЛАШАҚ КІЛТІ" bg="#F4F0E6" c="#1E5A9A" />, -1),
    picZ(14.4, .25, 1.75, 0, .41, 400, <g transform="translate(200,110)"><TireBed /></g>, -1), picZ(14.4, -2.2, -.7, 0, .41, 400, <g transform="translate(200,110)"><TireBed /></g>, -1),
    picZ(15.2, 2.6, 4.2, 0, .6, 400, <g transform="translate(200,150)"><Bench /></g>, -1),
    picZ(Z - 3.4, -2.6, -1.4, 0, .33, 400, <g transform="translate(200,110)"><TireBed /></g>, -1), picZ(Z - 3.4, .8, 2.0, 0, .33, 400, <g transform="translate(200,110)"><TireBed /></g>, -1));
  // двор «как класс» (2026-12-13): флагшток с флагом, «Қош келдіңіз!» над воротами, яблоня с побелкой, велосипеды, доска объявлений, кольцо
  const Y = (z: number, x0: number, y0: number, wm: number, wu: number, hu: number, node: React.ReactNode) => picZ(z, x0, x0 + wm, y0, y0 + wm * hu / wu, wu, node, -1);
  E.push(Y(23, .2, 0, 1.75, 600, 1540, <g transform="translate(80,1520)"><FlagPole t={t} wet={!!wet} /></g>), Y(13.97, -1.25, 1.72, 2.5, 900, 140, <GateSign />),
    Y(19, -5, 0, 4, 600, 720, <g transform="translate(300,710)"><AppleTree t={t} /></g>), Y(16.5, -1.3, 0, 2.1, 640, 190, <g transform="translate(320,180)"><Bikes /></g>),
    Y(15.3, .9, 0, 1.64, 460, 640, <g transform="translate(40,635)"><NoticeBoard /></g>), Y(24, 3.0, 0, .9, 300, 1080, <g transform="translate(200,1075)"><Hoop /></g>));
  // лужи с отражением неба
  if (wet) [[-1.2, 11], [2.5, 9], [-3.5, 8], [.8, 6.5], [4, 12.5]].forEach(([x, z], i) => { const r = .9 + (i % 3) * .4;
    E.push({ k: 'f', pts: Array.from({ length: 14 }, (_, j) => [x + Math.cos(j / 14 * 6.28) * r, .003, z + Math.sin(j / 14 * 6.28) * r * .55] as V3), fill: '#8A9AB0', o: .55, layer: 0 },
      ...[0, 1].map(k => { const rr = ((t * .8 + k * .5 + i * .3) % 1) * r * .7; return { k: 'f', pts: Array.from({ length: 12 }, (_, j) => [x + .2 + Math.cos(j / 12 * 6.28) * rr, .004, z + Math.sin(j / 12 * 6.28) * rr * .5] as V3), fill: 'none', stroke: '#D8E4F0', sw: 1.5, o: .7 * (1 - ((t * .8 + k * .5 + i * .3) % 1)), layer: 0 } as Face3; })); });
  return E; };
export const SchoolSign: React.FC<{ cam: CamT }> = ({ cam }) => <OnPlane cam={cam} o={[-3.3, 4.25, 29.9]} u={[1.8, 4.25, 29.9]} v={[-3.3, 3.55, 29.9]} w={510} h={70}>
  <text x={255} y={50} textAnchor="middle" fontFamily="Unb" fontWeight={800} fontSize={38} fill="#fff">МЕКТЕП · ШКОЛА</text></OnPlane>;

// ── корпус КБТУ (сталинский, Толе би): колоннада, фронтон, ступени, каштаны, студенты ──
export const KbtuFacade = (t: number): El[] => { const E: El[] = []; const Z = 40;
  E.push(...mountains(500)); E.push(L0(rect('y', 0, -80, 80, -10, 140, '#8A8A84', { tex: 'tile' })));
  E.push(L0(rect('z', Z, -34, 34, 0, 18, '#D8C8A8')), L0(rect('z', Z - .01, -34, 34, 0, 2, '#B8A888')), L0(rect('z', Z - .02, -34, 34, 17, 18.5, '#C8B898')));
  for (let f = 0; f < 4; f++) for (let i = 0; i < 18; i++) { const x = -32 + i * 3.7, y = 2.8 + f * 3.6; if (Math.abs(x) < 9) continue; E.push(L0(rect('z', Z - .02, x, x + 1.8, y, y + 2.4, '#7A90A8')), L0(rect('z', Z - .03, x - .15, x + 1.95, y - .15, y, '#E8DCC4'))); }
  // портик: ступени, 8 колонн, антаблемент, фронтон
  for (let i = 0; i < 6; i++) E.push(...box(-10 + i * .1, 10 - i * .1, i * .2, (i + 1) * .2, Z - 6 + i * .45, Z, { top: '#E4DCCC', front: '#D0C6B4', side: '#C4BAA8' }).map(L0));
  E.push(L0(rect('z', Z - .05, -8.5, 8.5, 1.2, 14, '#C8B898')), ...[-6, -2, 2, 6].map(x => L0(rect('z', Z - .06, x - 1, x + 1, 1.2, 5.8, '#4A3A2A'))));
  for (let i = 0; i < 8; i++) { const x = -8.2 + i * 2.35; E.push(group([x, 7, Z - 3.2], box(x - .45, x + .45, 1.2, 13.4, Z - 3.65, Z - 2.75, { top: '#F0E8D8', front: '#EDE4D0', side: '#D8CEB8' }) as any)); }
  E.push(...box(-9.5, 9.5, 13.4, 15, Z - 4, Z, { top: '#E8DCC4', front: '#E0D4BC', side: '#CFC2A8' }).map(L0), L0(quad([-9.5, 15, Z - 4], [9.5, 15, Z - 4], [0, 19, Z - 4], [0, 19, Z - 4], '#E8DCC4')), L0(quad([-7, 15.4, Z - 4.01], [7, 15.4, Z - 4.01], [0, 18.2, Z - 4.01], [0, 18.2, Z - 4.01], '#D8CCB4')));
  [-18, -13, 13, 18, 24].forEach((x, i) => E.push(poplar(x, 30 + (i % 2) * 3, 9, t, ['#C88A30', '#D8A040', '#E8B850'], i)));
  return E; };
export const KbtuSign: React.FC<{ cam: CamT }> = ({ cam }) => <OnPlane cam={cam} o={[-8, 14.7, 35.9]} u={[8, 14.7, 35.9]} v={[-8, 13.6, 35.9]} w={1600} h={110}>
  <text x={800} y={82} textAnchor="middle" fontFamily="Unb" fontWeight={800} fontSize={74} fill="#5A4A30" letterSpacing={18}>КБТУ</text></OnPlane>;

// ── Арбат снаружи кафе (вечер, дождь): фасад над витриной, соседние витрины, плитка, фонари, гирлянды на деревьях ──
// кафе внутри — CafeIn (sets2), витрина на Z=6; камера снаружи смотрит в −Z
export const ArbatOut = (t: number): El[] => { const E: El[] = []; const D = 6;
  E.push(L0(rect('z', D + .03, -12, -3, 0, 14, '#8A6A54', { tex: 'brick' })), L0(rect('z', D + .03, 3, 12, 0, 14, '#7A6050', { tex: 'brick' })), L0(rect('z', D + .03, -3, 3, 3.2, 14, '#8A6A54', { tex: 'brick' })));
  for (let f = 0; f < 3; f++) for (let i = 0; i < 7; i++) { const x = -10.5 + i * 3.1, y = 4.2 + f * 3.2; E.push(L0(rect('z', D + .04, x, x + 1.6, y, y + 2, (i + f) % 3 ? '#FFD27A' : '#3A3440', { o: .9 }))); }
  // соседние витрины: книжный и цветы
  E.push(L0(rect('z', D + .04, -10, -4, .3, 2.8, '#FFE0A8', { o: .8 })), L0(rect('z', D + .04, 4, 10, .3, 2.8, '#FFC8D8', { o: .7 })));
  // v3 (разбор №8): витрина кафе — цоколь, рама с импостами, дверь, стекло с бликами и струйками дождя (поверх интерьера)
  E.push(L0(rect('z', D + .02, -3, 3, 0, .45, '#3A2A24')), L0(rect('z', D + .019, -3, 3, .45, .53, '#1E1A18')), L0(rect('z', D + .019, -3, 3, 2.5, 2.58, '#1E1A18')));
  [-3, -1.75, .45, 1.55, 2.92].forEach(x => E.push({ ...rect('z', D + .015, x, x + .08, .45, 3.2, '#1E1A18'), layer: 2 } as any));
  E.push({ ...rect('z', D + .016, .45, 1.63, 0, .45, '#1E1A18'), layer: 2 } as any, { ...rect('z', D + .014, 1.42, 1.46, 1.0, 1.5, '#C8A060'), layer: 2 } as any);
  E.push({ ...rect('z', D + .018, -3, 3, .53, 3.2, '#B8D0E8'), layer: 2, o: .07 } as any);
  [[-2.8, -2.2], [-1.4, -.9], [.7, 1.1], [2.0, 2.6]].forEach(([a, b], i) => E.push({ k: 'f', pts: [[a, 3.1, D + .013], [a + .25, 3.1, D + .013], [b + .25, .6, D + .013], [b, .6, D + .013]], fill: '#FFFFFF', o: .07, add: true, layer: 2 } as any));
  for (let i = 0; i < 22; i++) { const x = -2.9 + ((i * 41) % 580) / 100, ph = ((t * (.25 + (i % 4) * .08) + i * .37) % 1), y = 3.1 - ph * 2.6, L = .18 + (i % 3) * .12;
    E.push({ k: 'f', pts: [[x, y, D + .012], [x + .012, y, D + .012], [x + .012, y - L, D + .012], [x, y - L, D + .012]], fill: '#DDEEFF', o: .35, layer: 2 } as any); }
  // тротуарная плитка и мокрые отражения
  E.push(L0(rect('y', -.005, -14, 14, D, D + 14, '#3A3A42', { tex: 'tile' })));
  for (let z = D; z < D + 14; z += .6) E.push(L0(rect('y', -.004, -14, 14, z, z + .02, '#26262C', { o: .6 })));
  [[-5, D + 4], [5, D + 4.5], [-1, D + 9]].forEach(([x, z], i) => { E.push(L0(rect('z', z, x, x + .12, 0, 4.2, '#222'))); E.push(L0(rect('z', z - .01, x - .25, x + .37, 4.1, 4.4, '#FFE0A0')));
    E.push(glow([[x - 1.5, 3.2, z - .02], [x + 1.6, 3.2, z - .02], [x + 1.6, 5.4, z - .02], [x - 1.5, 5.4, z - .02]], '#FFD890', .35, 26), glow([[x - .25, 0, z - 3], [x + .35, 0, z - 3], [x + .5, 0, z], [x - .4, 0, z]], '#FFD890', .3, 10)); });
  // деревья с гирляндами
  [[-8, D + 3], [8, D + 3.5]].forEach(([x, z], i) => { E.push(L0(rect('z', z, x - .12, x + .12, 0, 3, '#3A2A20')), poly([x, 4.2, z], 1.6, 1.4, 14, '#2A3A2A', { layer: 0 }, .2, i));
    for (let k = 0; k < 18; k++) { const a = k / 18 * 6.28; E.push({ k: 'f', pts: [[x + Math.cos(a) * 1.3, 4.2 + Math.sin(a) * 1.1, z - .3], [x + Math.cos(a) * 1.3 + .07, 4.2 + Math.sin(a) * 1.1, z - .3], [x + Math.cos(a) * 1.3 + .07, 4.27 + Math.sin(a) * 1.1, z - .3], [x + Math.cos(a) * 1.3, 4.27 + Math.sin(a) * 1.1, z - .3]], fill: '#FFE6A0', o: .6 + .4 * Math.sin(t * 4 + k), layer: 0 }); } });
  return E; };
export const CafeSign: React.FC<{ cam: CamT }> = ({ cam }) => <OnPlane cam={cam} o={[2.6, 3.0, 6.06]} u={[-2.6, 3.0, 6.06]} v={[2.6, 2.6, 6.06]} w={520} h={40}>
  <text x={260} y={32} textAnchor="middle" fontFamily="Unb" fontWeight={800} fontSize={30} fill="#FF9AB0" letterSpacing={8} style={{ filter: 'drop-shadow(0 0 6px #ff6a8a)' }}>КОФЕЙНЯ</text></OnPlane>;
