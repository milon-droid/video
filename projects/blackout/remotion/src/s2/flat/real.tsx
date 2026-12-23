// v50 (2026-12-23, автор: «настоящие улицы, "Арасан" на фоне, девочка у тротуара»): настоящий фон вместо W3 в старых планах.
// Старые планы живут в см (Cam: x вправо, y вниз, z вдаль), карта квартала — в метрах. <RW loc c/> переводит камеру и рисует City.
// naz  — угол Назарбаева × Толе би, взгляд на север (Z 3800 = южная зебра).
// tul  — Тулебаева × Айтеке би, взгляд на север: (0,3800) — середина зебры через Тулебаева, бордюры X = ±400, справа «Арасан».
// tulS — то же место глазами КамАЗа, взгляд на юг: тротуар с девочкой слева (X = −400).
import React from 'react';
import { Cam } from '../kit';
import { mk, wall, nite, GG, V, ArasanRound, Arasan, Karagach } from './zdania';
import { City, It, car3, sub, plate, nazCars, nazTaxi } from './ulica';
import { NightSky } from './moon';
import { Item } from './persp';

export type Loc = 'naz' | 'tul' | 'tulS';
const D = Math.PI / 180, O: Record<Loc, [number, number, number]> = { naz: [0, -10.5, 1], tul: [137.4, 386, 1], tulS: [137.4, 386, -1] };
export const cam3 = (c: Cam, loc: Loc, z0 = 3800): GG => { const [x, z, s] = O[loc]; return mk({ x: x + s * c.x / 100, y: -c.y / 100, z: z + s * (c.z - z0) / 100, yaw: (c.yaw ?? 0) / D + (s < 0 ? 180 : 0), f: c.f, cx: c.cx ?? 540, cy: c.cy ?? 960 }); };
export const TU = ['ТӨЛЕБАЕВ КӨШЕСІ', 'ул. Тулебаева'], AI = ['ӘЙТЕКЕ БИ КӨШЕСІ', 'ул. Айтеке би'];
const q = (g: GG, x0: number, x1: number, z0: number, z1: number, f: string, k: string, o = 1) => { const d = g.path([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]] as V[]); return d ? <path key={k} d={d} fill={f} opacity={o} /> : null; };
/** дорога на углу: бордюр, пандус-площадка у перехода, зебра через Тулебаева */
const TulRoad: React.FC<{ g: GG }> = ({ g }) => <g>{q(g, 141.4, 149, 381.5, 391, '#454652', 'pad')}{q(g, 126, 133.4, 381.5, 391, '#454652', 'pad2')}
  {[[141.4, 141.75], [133.05, 133.4]].map(([a, b], i) => <React.Fragment key={i}>{q(g, a, b, 381, 470, '#8a8d9c', 'k' + i)}{q(g, a, b, 330, 372.6, '#8a8d9c', 'kk' + i)}</React.Fragment>)}
  {Array.from({ length: 9 }, (_, i) => q(g, 133.55 + i * .89, 133.55 + i * .89 + .5, 384.2, 387.8, i % 2 ? '#c79a34' : '#c2c6d2', 'z' + i, .85))}
  {[396, 408, 420, 432, 444, 456].map(z => q(g, 137.32, 137.48, z, z + 5, '#b8bcc8', 'm' + z, .55))}{Array.from({ length: 22 }, (_, i) => { const a = (i * 7919 % 97) / 97, b = (i * 4241 % 89) / 89; return q(g, 134 + a * 6, 134.8 + a * 6, 372 + b * 40, 373 + b * 40, i % 2 ? '#1c1d27' : '#2b2c38', 'p' + i, .6); })}</g>;
const lampP = (g: GG, X: number, Z: number, s: number): It => { const [x, y, k] = g.at(X, 0, Z), [a, b] = g.at(X, 8, Z), [c, d] = g.at(X + s * 1.8, 8.3, Z); return { d: g.dep([X, 0, Z]), el: <g><path d={`M${x},${y} L${a},${b} Q${a},${d} ${c},${d}`} stroke="#0e111b" strokeWidth={.2 * k} fill="none" /><path d={`M${x - .04 * k},${y} L${a - .04 * k},${b}`} stroke="#5c6886" strokeWidth={.05 * k} fill="none" /><ellipse cx={c} cy={d} rx={.45 * k} ry={.12 * k} fill="#2a3044" stroke="#0e111b" strokeWidth={.05 * k} /></g> }; };
const sign = (g: GG, X: number, Z: number): It => { const [x, y, k] = g.at(X, 0, Z); return { d: g.dep([X, 0, Z]), el: <g><path d={`M${x},${y} v${-4.4 * k}`} stroke="#12151f" strokeWidth={.16 * k} /><path d={`M${x - .03 * k},${y} v${-4.4 * k}`} stroke="#77839f" strokeWidth={.05 * k} />{plate(x + .2 * k, y - 4.05 * k, k * .9, TU, 'a')}{plate(x + .2 * k, y - 3.4 * k, k * .9, AI, 'b')}</g> }; };
const tree = (g: GG, X: number, Z: number, i: number): It => { const [x, y, k] = g.at(X, 0, Z); return { d: g.dep([X, 0, Z]), el: <Karagach x={x} y={y} h={(8 + i % 3) * k} seed={3 + i} c="#10121d" rim="#4a62a0" /> }; };

export type RP = { loc: Loc; c: Cam; t: number; extra?: (Item | null)[]; it?: (g: GG) => It[]; zebra?: [number, number]; moon?: [number, number]; clouds?: number; l?: number; jam?: number; sweep?: number; hide?: (x: number, z: number) => boolean; clean?: boolean; [k: string]: any };
export const RW: React.FC<RP> = ({ loc, c, t, extra = [], it, zebra = [3600, 4000], moon = [860, 250], clouds = .7, l = .62, jam = 1, sweep, hide, clean }) => { const g = cam3(c, loc, (zebra[0] + zebra[1]) / 2), H = c.cy ?? 960, id = 'rw' + loc + Math.round(c.x) + Math.round(c.f);
  const tul: It[] = loc === 'naz' ? [] : [
    { d: g.dep([176, 0, 412]), el: <Arasan g={sub(g, 200, 398, 0)} l={l * 1.05} /> }, { d: Math.min(g.dep([158, 0, 400]), g.dep([176, 0, 412]) - 1), el: <ArasanRound g={sub(g, 173.5, 394)} l={l * 1.2} sweep={sweep} solo /> },
    { d: g.dep([176, 0, 460]), el: (() => { const w = wall(g, 175, 500, -90, l * .8); for (let h = 0, i = 0; h < 9; h += .9, i++) w.r(0, 70, h, h + .9, i % 2 ? '#d6c8b2' : '#c9bba4'); for (let i = 0; i < 11; i++) w.win(4 + i * 6, 4, 1.8, 2.6, { arch: 0, i }); w.band(0, 70, 8.8, 9.3, .4, '#5a9a86'); return w.el(); })() },
    ...[[142.6, 394], [142.8, 409], [142.7, 424], [142.9, 441], [131.6, 398], [131.4, 415], [131.7, 433], [142.8, 360], [131.6, 356], [142.7, 343], [131.5, 340]].map(([x, z], i) => tree(g, x + (i < 4 ? 1.6 : 0), z, i)),
    lampP(g, 142.3, 402, -1), lampP(g, 132.5, 424, 1), lampP(g, 142.3, 366, -1), lampP(g, 132.5, 350, 1), ...(clean ? [] : [sign(g, 143.6, 389.6)]),
    ...([[134.6, 397, 180, '#3a5a8a', 0], [134.5, 404, 180, '#d8dce4', 1], [134.7, 418, 180, '#8a2028', 0], [134.6, 432, 180, '#54606e', 1], [140.3, 414, 180, '#b8bcc4', 0], [140.2, 428, 180, '#2a3444', 1], [134.7, 366, 180, '#8a2028', 0], [140.2, 356, 180, '#d8dce4', 1], [134.6, 351, 180, '#2a3444', 0], [118, 375.2, 90, '#b8bcc4', 0], [111, 379, 270, '#3a5a8a', 1]] as [number, number, number, string, number][]).filter(([x, z]) => !hide?.(x, z)).map(([x, z, y, k, s]) => car3(g, x, z, y, k, { on: false, suv: !!s }))].filter(e => e.d > 1.2);
  return <g><rect x={-120} y={-120} width={1320} height={2160} fill="#0c1734" /><NightSky t={t} id={id} h={Math.max(300, Math.min(1900, H))} moon={moon} clouds={clouds} /><rect x={-120} y={H - 2} width={1320} height={2200} fill="#262833" />
    <City g={g} l={l} skip={loc === 'naz' ? [] : ['Мұқан 78']} jam={loc === 'naz' ? jam : 0} trees={loc === 'naz' ? .8 : .4} signs={loc === 'naz'} max={loc === 'naz' ? 420 : 330} hide={hide} ground={loc === 'naz' ? undefined : <TulRoad g={g} />} extra={[...tul, ...(it?.(g) ?? [])]} />{(extra.filter(Boolean) as Item[]).sort((a, b) => b.z - a.z).map((e, i) => <React.Fragment key={i}>{e.el}</React.Fragment>)}</g>; };

/** v56: перекрёсток Назарбаева × Толе би из любой точки (метры, градусы) с теми же машинами — фон крупных планов */
export const NazBg: React.FC<{ t: number; v: any; taxi?: boolean; moon?: [number, number]; skip?: number[]; id?: string; children?: (g: GG) => It[] }> = ({ t, v, taxi, moon = [860, 260], skip, id = 'nzbg', children }) => { const g = mk({ cx: 540, cy: 900, f: 1000, yaw: 0, pitch: 0, ...v }), H = (v.cy ?? 900) + (v.f ?? 1000) * Math.tan((v.pitch ?? 0) * D); return <g><rect x={-200} y={-200} width={1500} height={2400} fill="#0c1734" /><NightSky t={t} id={id} h={Math.max(120, Math.min(1900, H))} moon={moon} clouds={.7} /><rect x={-200} y={H - 2} width={1500} height={2400} fill="#262833" /><City g={g} trees={.8} max={300} extra={[...nazCars(g, skip), ...(taxi ? [nazTaxi(g)] : []), ...(children?.(g) ?? [])]} /></g>; };
