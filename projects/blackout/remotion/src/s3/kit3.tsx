// Серия 3: общий набор кадра. Мир — в метрах (city: ulica.tsx, карта OSM): x — запад(−)/восток(+), z — юг(−)/север(+), 0,0 = Назарбаева × Толе би.
// Герои после серии 2 — восточный тротуар Тулебаева (x 141–143, z 372–386); стадион — на юго-западе (yaw ≈ −146); Арбат — Жибек Жолы, z 796, x −13…−206.
import React from 'react';
import { Person, Who } from '../s1/rig';
import { ease, lerp, clamp, hash, runRig } from '../s2/kit';
import { Shot, Blur } from '../s2/flat/v24';
import { Defs, Glow, Night } from '../s2/flat/p4v42';
import { Lights } from '../s2/flat/p4v45';
import { NightSky } from '../s2/flat/moon';
import { City, CityP, It, car3 } from '../s2/flat/ulica';
import { sideWalk } from '../s2/flat/kino12';
import { mk, GG, GCam, V } from '../s2/flat/zdania';
export { ease, lerp, clamp, hash, runRig, Shot, Blur, Defs, Glow, Night, Lights, NightSky, City, car3, sideWalk, mk, Person };
export type { It, GG, GCam, V, Who };
export type SP = { t: number; T: number; dur: number };
export const INK = '#07080d', WARM = '#ffd28a', FIRE = '#ff8a3a', MOON = '#a8c0f0', scr = { mixBlendMode: 'screen' } as any;
export const STAD_YAW = -146;
export const out3 = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
/** дрожь удара: старт t0, сила a, затухание d */
export const jolt = (t: number, t0: number, a = 40, d = 5): [number, number] => t < t0 ? [0, 0] : [Math.sin((t - t0) * 67) * a * Math.exp(-(t - t0) * d), Math.cos((t - t0) * 53) * a * Math.exp(-(t - t0) * d)];
/** идёт от камеры (или на неё): стопы по очереди поднимаются назад, корпус покачивается; u — шаги */
export const awayWalk = (u: number): any => { const up = [Math.max(0, Math.sin(u * Math.PI)), Math.max(0, -Math.sin(u * Math.PI))], hy = 580 + 9 * Math.abs(Math.cos(u * Math.PI)), sw = Math.sin(u * Math.PI);
  return { rig: { neck: [3 * sw, 172 + (hy - 580)], hip: [7 * sw, hy - 6], lat: [1, 0], tilt: 0, legs: up.map((q, i) => { const d = i ? 1 : -1; return { h: [d * 34 + 7 * sw, hy], k: [d * 38, 785 - 26 * q], a: [d * 30, 985 - 92 * q], fr: 0, mir: i === 0 }; }) }, arms: [-1, 1].map((d, i) => ({ hand: [d * 132, 500 - 16 * up[i]], pose: 'relaxed', hint: [d, .4] })) }; };
type MO = { h?: number; run?: number; walk?: number; away?: boolean; dir?: 1 | -1; ph?: number; dark?: number; seed?: number; long?: [number, number]; [k: string]: any };
/** человек стоит на земле в точке X,Z (метры), рост h; long — длинная тень от огня [наклон, длина] */
export const man3 = (g: GG, t: number, who: Who, X: number, Z: number, o: MO = {}): It => { const { away, h = who === 'kid' ? 1.16 : 1.76, run, walk, dir = 1, ph = 0, dark = .28, long, L, ...p } = o; const [x, y, k] = g.at(X, 0, Z), s = h * k / 1130;
  const R: any = run ? runRig(t, run, ph, dir) : walk ? (away ? awayWalk : sideWalk)(t * walk + ph) : {};
  return { d: g.dep([X, 0, Z]), el: <g key={who}>{long && <path d={`M${x - 70 * s},${y} L${x + 70 * s},${y} L${x + (long[0] * 1000 + 190) * s},${y + long[1] * 1000 * s} L${x + (long[0] * 1000 - 190) * s},${y + long[1] * 1000 * s}Z`} fill="#02030a" opacity={.55} style={{ filter: `blur(${Math.max(2, 14 * s)}px)` }} />}<ellipse cx={x} cy={y} rx={210 * s} ry={26 * s} fill="#000" opacity={.55} style={{ filter: `blur(${Math.max(1, 9 * s)}px)` }} />
    <Person who={who} x={x} y={y - 985 * s} s={s} t={t + (p.seed ?? who.length)} {...R} L={{ dark, ...L }} {...p} /></g> }; };
/** кадр города: небо, улица из карты, предметы, виньетка */
export const Fr: React.FC<{ id: string; t: number; c: GCam; it?: (g: GG) => It[]; over?: (g: GG) => React.ReactNode; under?: (g: GG) => React.ReactNode; hh?: number; sh?: [number, number]; moon?: [number, number]; v?: number; vx?: number; vy?: number; vr?: number; roll?: number; city?: Partial<CityP>; nocity?: boolean }> =
  ({ id, t, c, it, over, under, hh = 3, sh, moon = [860, 260], v = .5, vx = 540, vy = 1050, vr = 1250, roll = 0, city, nocity }) => { const g = mk(c), hz = (c.cy ?? 960) + Math.tan((c.pitch ?? 0) * Math.PI / 180) * c.f;
    return <Shot t={t} id={id} hh={hh} sh={sh}><Defs /><Lights /><g transform={roll ? `translate(540,960) rotate(${roll}) scale(1.16) translate(-540,-960)` : undefined}><rect x={-200} y={-200} width={1500} height={2400} fill="#171a26" />{hz > 0 && <NightSky t={t} id={id + 's'} h={Math.min(2000, Math.max(300, hz))} moon={moon} clouds={.6} />}
      {hz < 2000 && <rect x={-300} y={hz - 2} width={1700} height={2400} fill="#1d202b" />}{under?.(g)}{!nocity && <City g={g} trees={.85} {...city} extra={it?.(g) ?? []} />}{nocity && (it?.(g) ?? []).sort((a, b) => b.d - a.d).map((q, i) => <React.Fragment key={i}>{q.el}</React.Fragment>)}
      <Night id={id + 'n'} x={vx} y={vy} r={vr} o={v} />{over?.(g)}</g></Shot>; };
/** зарево и столб дыма на горизонте: x,y — основание, s — размер, k — сила 0…1 */
export const Smoke: React.FC<{ id: string; t: number; x: number; y: number; s: number; k?: number }> = ({ id, t, x, y, s, k = 1 }) => { const tongue = (i: number, W: number, H: number) => { const u = (i + .5) / 9 - .5, w = (54 + 60 * hash(i + W)) * s, h = H * s * k * (1 - 2.4 * u * u) * (.62 + .5 * hash(i * 3 + W)) * (.82 + .18 * Math.sin(t * (6 + 5 * hash(i)) + i * 2.3)), X = x + u * W * s + (hash(i + 7) - .5) * 40 * s, d = Math.sin(t * 4.2 + i * 1.7) * 26 * s; return `M${X - w},${y + 40 * s} C${X - w * 1.1},${y - h * .35} ${X - w * .2 + d},${y - h * .45} ${X + d * 1.4},${y - h} C${X + w * .35 + d},${y - h * .5} ${X + w * 1.15},${y - h * .3} ${X + w},${y + 40 * s}Z`; };
  return <g><Glow id={id + 'a'} x={x} y={y - 40 * s} r={820 * s} c="#ff7a30" o={.75 * k * (.92 + .08 * Math.sin(t * 9))} />
  <g style={{ filter: `blur(${9 * s}px)` }}>{Array.from({ length: 46 }, (_, i) => { const u = ((i / 46) + t * .035) % 1, r = (46 + 190 * u) * s * (.7 + .5 * hash(i)), dx = (hash(i + 3) - .5) * (170 + 330 * u) * s + 260 * u * u * s, Y = y - (30 + 1050 * u) * s * k; return <g key={i} opacity={Math.min(1, u * 12) * (1 - .55 * u)}><circle cx={x + dx} cy={Y} r={r * k} fill={u < .16 ? '#4a2420' : u < .4 ? '#2a1d28' : '#141724'} /><circle cx={x + dx * .92} cy={Y + r * .42} r={r * .66 * k} fill={u < .22 ? '#b85428' : u < .5 ? '#5c2f2c' : '#232638'} opacity={.6} /></g>; })}</g>
  <g style={{ filter: `blur(${4 * s}px)` }}><path d={Array.from({ length: 9 }, (_, i) => tongue(i, 460, 300)).join('')} fill="#e8541c" /><path d={Array.from({ length: 9 }, (_, i) => tongue(i, 360, 215)).join('')} fill="#ff9a34" /><path d={Array.from({ length: 9 }, (_, i) => tongue(i, 250, 135)).join('')} fill="#ffe08a" /></g><Glow id={id + 'b'} x={x} y={y - 20 * s} r={330 * s} c="#ffd890" o={.7 * k} /></g>; };
/** искры/пепел в воздухе */
export const Ash: React.FC<{ t: number; n?: number; c?: string; o?: number; v?: number; seed?: number }> = ({ t, n = 40, c = '#ffb060', o = .8, v = 60, seed = 0 }) => <g>{Array.from({ length: n }, (_, i) => { const x = (hash(i + seed) * 1300 + t * (20 + 40 * hash(i + 5))) % 1200 - 60, y = 1980 - ((hash(i + 20 + seed) * 2100 + t * v * (.6 + hash(i + 9))) % 2100); return <circle key={i} cx={x + Math.sin(t * 2 + i) * 14} cy={y} r={1.2 + 2.6 * hash(i + 31)} fill={c} opacity={o * (.35 + .65 * Math.abs(Math.sin(t * 3 + i)))} />; })}</g>;
/** мёртвая машина (без фар) */
export const dead = (g: GG, X: number, Z: number, yaw: number, col: string, m?: string, on = false): It => car3(g, X, Z, yaw, col, { on, m });
export const DEADCARS: [number, number, number, string, string][] = [[135.2, 366, 4, '#d8dce4', 'camry'], [138.6, 361, 184, '#3a5a8a', 'tucson'], [134.9, 356.5, 352, '#8a2028', 'cobalt'], [138.9, 350, 176, '#b8bcc4', 'elantra'], [134.8, 344, 8, '#2a3444', 'prado'], [138.8, 392, 188, '#e4e4e8', 'accent'], [134.8, 398, 2, '#3c6a58', 'audi']];
export const deadCars = (g: GG, on = false) => DEADCARS.map(([x, z, y, c, m]) => dead(g, x, z, y, c, m, on));
