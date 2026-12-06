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
export type Plate = { scene: 'abay'; a: Anchor; cam: (t: number) => Cam; cam3: (t: number) => Cam; cam25: (t: number) => Cam; need: number; t0: number; dn: number; dm: number };
// slope/sz 2D-камеры подогнаны под 3D-рельеф (иначе ноги героев «плывут» над асфальтом вдали)
const fit = (a: Anchor, c: Cam): Cam => ({ ...c, slope: -G * Math.cos(a.yaw), sz: c.z });
const mk = (a: Anchor, need: number, cam: (t: number) => Cam, o: { t0?: number; dn?: number; pan?: number } = {}): Plate => { const t0 = o.t0 ?? 0;
  const cam3 = (t: number) => fit(a, cam(t)); const c0 = cam3(t0);
  const cam25 = (t: number) => o.pan ? { ...cam3(t), x: c0.x + (cam3(t).x - c0.x) * o.pan } : { ...c0, x: c0.x + Math.sin((t - t0) * .6) * 15 };
  return { scene: 'abay', a, need, t0, dn: o.dn ?? 3, dm: 40, cam3, cam25, cam: t => (MODE.v === '25' ? cam25(t) : cam3(t)) }; };

export const PLATES: Record<string, Plate> = {
  jet: mk(A_N, 2.6, () => ({ x: 0, y: -170, z: -400, f: 700, cy: 1500 }), { dn: 4 }),
  avenue: mk(A_N, 3.9, t => ({ x: lerp(-220, 220, ease(t, 0, 4)), y: -165, z: -250, f: 900, cy: 1150 }), { t0: 2, dn: 4, pan: .14 }),
  cross: mk(A_N, 1.8, () => ({ x: 120, y: -140, z: 150, f: 900, cy: 1180 }), { dn: 3.5 }),
  taxi: mk(A_N, 2.8, () => ({ x: 200, y: -150, z: 100, f: 900, cy: 1150 }), { dn: 2 }),
  down: mk(A_S, 5.0, t => ({ x: 30, y: -165, z: -700 - t * 70, f: 1000, cy: 1180 }), { t0: 5, dn: 1.8 }),
  turn: mk(A_S, .6, () => ({ x: 30, y: -165, z: -1300, f: 1000, cy: 1180 }), { dn: 1.8 }),
  truck: mk(A_S, 3.4, () => ({ x: 30, y: -170, z: 0, f: 950, cy: 1150 }), { dn: 2.5 }),
  freeze: mk(A_N, 0, () => ({ x: 0, y: -150, z: -900, f: 950, cy: 1080 })),
};

// 2D-камера → 3D: позиция (м), высота глаз, азимут, фокус (px при 1920 по высоте) и сдвиг горизонта cy
export const to3 = (a: Anchor, c: Cam) => { const fx = Math.sin(a.yaw), fz = Math.cos(a.yaw), rx = Math.cos(a.yaw), rz = -Math.sin(a.yaw);
  return { x: a.x + (c.z / 100) * fx + (c.x / 100) * rx, z: a.z + (c.z / 100) * fz + (c.x / 100) * rz, h: -c.y / 100, yaw: a.yaw, pitch: 0, f: c.f, cy: c.cy ?? 960 }; };

// 2,5Д: слои каждого плана (кадр S3Layers = план × слой), запас по краям O — под покачивание и параллакс
export const LAYER_KINDS = ['far', 'ground', 'mid', 'near'] as const;
export const LAYER_IDS = Object.keys(PLATES);
export const O25 = 1.4;
