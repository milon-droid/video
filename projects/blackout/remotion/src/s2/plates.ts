// 3D-подложки для уличных планов с.2: камера 2D-плана (см, X вправо, Z вперёд) → камера в 3D-копии Алматы (м).
// Одна функция камеры на план — её же берут и 3D-рендер подложки (S3Plate), и 2D-слой героев поверх.
// Якорь: точка на оси улицы [x, z] (м, восток/север от Абая×Байтурсынова) и азимут улицы (0 — север).
import { Cam, ease, lerp } from './kit';

export type Anchor = { x: number; z: number; yaw: number };
// Байтурсынова к северу, к Абаю (зебра у Абая — Z = 3.8 м от якоря) и к югу, в гору
export const A_N: Anchor = { x: 2.6, z: -29.3, yaw: -0.069 };
export const A_S: Anchor = { x: 3.0, z: -45, yaw: Math.PI - 0.095 };
const G = 0.022; // уклон города: gH = −0.022·z (на юг — вверх)

// MODE.v: '3d' — подложка покадрово из 3D; '25' — 2,5Д: плоские слои города (снято один раз в t0), камера почти стоит (лёгкое покачивание)
export const MODE = { v: '3d' as '3d' | '25' };
export type Plate = { scene: 'abay' | 'arbat'; a: Anchor; cam: (t: number) => Cam; cam3: (t: number) => Cam; cam25: (t: number) => Cam; need: number; t0: number; dn: number; dm: number };
// slope/sz 2D-камеры подогнаны под 3D-рельеф (иначе ноги героев «плывут» над асфальтом вдали)
const fit = (a: Anchor, c: Cam): Cam => ({ ...c, slope: -G * Math.cos(a.yaw), sz: c.z });
const mk = (a: Anchor, need: number, cam: (t: number) => Cam, o: { t0?: number; dn?: number; pan?: number; scene?: 'abay' | 'arbat' } = {}): Plate => { const t0 = o.t0 ?? 0;
  const cam3 = (t: number) => fit(a, cam(t)); const c0 = cam3(t0);
  const cam25 = (t: number) => o.pan ? { ...cam3(t), x: c0.x + (cam3(t).x - c0.x) * o.pan } : { ...c0, x: c0.x + Math.sin((t - t0) * .6) * 15 };
  return { scene: o.scene ?? 'abay', a, need, t0, dn: o.dn ?? 3, dm: 40, cam3, cam25, cam: t => (MODE.v === '25' ? cam25(t) : cam3(t)) }; };

// у Арбата: перекрёсток Назарбаева × Гоголя (координаты сцены arbat, м от 43.262, 76.944); зебра через Назарбаева — z ≈ −236
export const A_T: Anchor = { x: 168, z: -236, yaw: Math.PI - 0.094 };    // на зебре, лицом на юг — в гору, откуда летит самосвал
export const A_RB: Anchor = { x: 146, z: -211.5, yaw: -1.6 };            // северный тротуар Гоголя у угла, лицом на запад: справа — витрины углового дома
export const A_BB: Anchor = { x: 159.5, z: -229, yaw: Math.PI / 2 - 0.094 }; // с западного бордюра — через Назарбаева, на восточный тротуар
export const BABU_XZ: [number, number] = [176.5, -224];
export const A_RN: Anchor = { x: 181, z: -236, yaw: -Math.PI / 2 - 0.094 }; // восточный край зебры, лицом на запад — герои бегут к нам
// проспект Абая у Дворца Балуана Шолака: сверху (≈6,5 м, как с пешеходного моста) над южной половиной Абая западнее Дворца, лицом на восток — посередине поток, справа площадь и фасад
export const A_AB: Anchor = { x: -62, z: 15, yaw: Math.PI + .1 };
export const A_SW: Anchor = { x: 13.6, z: -60, yaw: Math.PI - 0.095 };     // Байтурсынова: восточный тротуар, лицом в гору
// карта → 2D-координаты плана (см): X вправо, Z вперёд от якоря
export const loc = (a: Anchor, x: number, z: number): [number, number] => { const dx = x - a.x, dz = z - a.z;
  return [(dx * Math.cos(a.yaw) - dz * Math.sin(a.yaw)) * 100, (dx * Math.sin(a.yaw) + dz * Math.cos(a.yaw)) * 100]; };
const AR = { scene: 'arbat' as const };
export const PLATES: Record<string, Plate> = {
  jet: mk(A_N, 2.6, () => ({ x: 0, y: -170, z: -400, f: 700, cy: 1500 }), { dn: 4 }),
  avenue: mk(A_N, 3.9, t => ({ x: lerp(-220, 220, ease(t, 0, 4)), y: -165, z: -250, f: 900, cy: 1150 }), { t0: 2, dn: 4, pan: .14 }),
  cross: mk(A_N, 1.8, () => ({ x: 120, y: -140, z: 150, f: 900, cy: 1180 }), { dn: 3.5 }),
  taxi: mk(A_N, 2.8, () => ({ x: 200, y: -150, z: 100, f: 900, cy: 1150 }), { dn: 2 }),
  worry: mk(A_SW, 5.3, t => ({ x: -150, y: -165, z: -1500 - t * 60, f: 950, cy: 1150 }), { t0: 5, dn: 1.8 }),
  rob: mk(A_RB, 5.8, t => ({ x: 0, y: -165, z: 450 + t * 25, f: 820, cy: 1120 }), { ...AR, dn: 3 }),
  babu: mk(A_BB, 1.6, t => ({ x: loc(A_BB, ...BABU_XZ)[0], y: -160, z: lerp(0, 60, ease(t, 0, 1.6)), f: 4200, cy: 1020 }), { ...AR, dn: 3 }),
  run: mk(A_RN, 1.7, () => ({ x: 0, y: -150, z: -150, f: 900, cy: 1120 }), { ...AR, dn: 2 }),
  turn: mk(A_T, .6, () => ({ x: 0, y: -165, z: -350, f: 1000, cy: 1180 }), { ...AR, dn: 1.8 }),
  truck: mk(A_T, 3.4, () => ({ x: 1550, y: -170, z: 0, f: 950, cy: 1150 }), { ...AR, dn: 2.5 }),
  abay: mk(A_AB, 4.0, t => ({ x: lerp(-60, 60, ease(t, 0, 4)), y: -650, z: lerp(0, 200, ease(t, 0, 4)), f: 820, cy: 760 }), { dn: 4 }), // +X — к Дворцу (вправо)
  freeze: mk({ ...A_T, yaw: -0.094 }, 0, () => ({ x: 0, y: -150, z: -600, f: 950, cy: 1080 }), AR),
};

// 2D-камера → 3D: позиция (м), высота глаз, азимут, фокус (px при 1920 по высоте) и сдвиг горизонта cy
export const to3 = (a: Anchor, c: Cam) => { const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), rx = Math.cos(a.yaw), rz = -Math.sin(a.yaw);
  return { x: a.x + (c.z / 100) * fx + (c.x / 100) * rx, z: a.z + (c.z / 100) * fz + (c.x / 100) * rz, h: -c.y / 100, yaw: a.yaw, pitch: 0, f: c.f, cy: c.cy ?? 960 }; };

// 2,5Д: слои каждого плана (кадр S3Layers = план × слой), запас по краям O — под покачивание и параллакс
export const LAYER_KINDS = ['far', 'ground', 'mid', 'near'] as const;
export const LAYER_IDS = Object.keys(PLATES);
export const O25 = 1.4;
