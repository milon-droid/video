// «Блэкаут» с.2 v25 (2026-12-16) — раскадровка промежуточных улиц по реальным местам (пользователь: «срисуй что сейчас есть»).
// Локация 2 — Назарбаева × Толе би: угол Казпотребсоюза (розовый, башня со шпилем, 1957), дальше по Толе би — Старая площадь и КБТУ;
// посреди Толе би — раскоп LRT (2026): оранжевые сетки, зелёные щиты; зелёные автобусы Yutong в пробке.
// Локация 3 — Назарбаева между Толе би и Гоголя: сталинки с вывесками на первых этажах, карагачи и ели, арыки с мостиками, парковки нет.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ShotP } from '../common2';
import { ease, lerp, P, Cam, InWorld } from '../kit';
import { Shot } from './v24';
import { World2, W3, jam, people, heroesW, kidW, cars3, Item, ROAD } from './persp';
import { DeadLightBadge } from './street2';
import { Who } from '../../s1/rig';
import { MapShot2 } from '../Map2';

const glowKamaz = (c: Cam, Z: number, X = -525): Item => { const [x, y, k] = P(c)(X, -140, Z); return { z: Z, el: <g key="kmz">{[-1, 1].map(d => <circle key={d} cx={x + d * 90 * k} cy={y} r={Math.max(40, 380 * k)} fill="url(#fWarm)" opacity={.95} />)}</g> }; };

// L2-A «дрон»: высоко над перекрёстком, смотрим вдоль Толе би на запад — угол Казпотребсоюза со шпилем, раскоп LRT, пробка, наши на зебре
export const L2Drone: React.FC<ShotP> = ({ t }) => { const k = ease(t, 0, 3); const c: Cam = { x: lerp(900, 600, k), y: lerp(-1700, -1500, k), z: lerp(-1000, -600, k), f: 1000, cx: 540, cy: 620, yaw: -.1 };
  const ex: (Item | null)[] = [...jam(c, t, 1400), ...people(c, t, 7, 31, -1), ...people(c, t, 6, 33, 1),
    ...heroesW(c, t, [[lerp(1100, 300, k), 2700], [lerp(1280, 480, k), 2800], [lerp(1450, 620, k), 2650], [lerp(1620, 800, k), 2760]], { walk: 1 })];
  return <Shot t={t} id="l2dr"><World2 c={c} t={t} extra={ex} cross={[3200, 5200]} zebra={[2500, 2950]} /><DeadLightBadge t={t} k={1} /></Shot>; };

// L2-B «через плечо на шпиль»: наши на зебре спинами, впереди слева — башня Казпотребсоюза силуэтом на небе
export const L2Spire: React.FC<ShotP> = ({ t }) => { const yaw = -.42; const c: Cam = { x: 300, y: -150, z: lerp(1200, 1300, t / 3), f: 820, cx: 540, cy: 1180, yaw };
  const sn = Math.sin(yaw), cs = Math.cos(yaw); const at = (o: number, d: number): [number, number] => [c.x + sn * d + cs * o, c.z + cs * d - sn * o];
  const ex: (Item | null)[] = [...jam(c, t, 6200), ...people(c, t, 5, 41, -1),
    ...heroesW(c, t, [at(-330, 620), at(-110, 760), at(120, 680), at(330, 820)], { back: true, look: [-.3, -.4] })];
  return <Shot t={t} id="l2sp"><World2 c={c} t={t} extra={ex} cross={[3200, 5200]} zebra={[2500, 2950]} /></Shot>; };

// L2-C «длинный фокус вдоль Толе би»: пробка сжата до горизонта, щиты LRT, шпиль слева, вдали колонны КБТУ
export const L2Long: React.FC<ShotP> = ({ t }) => { const c: Cam = { x: -1900, y: -650, z: lerp(-3200, -3000, t / 3), f: 2500, cx: 540, cy: 1480 };
  const ex: (Item | null)[] = [...jam(c, t, 1400), ...people(c, t, 6, 51, -1)];
  return <Shot t={t} id="l2lg"><World2 c={c} t={t} extra={ex} cross={[3200, 5200]} zebra={[2500, 2950]} /></Shot>; };

// L3-A «общий Назарбаева»: сталинки, вывески без света, карагачи и ели, арык; машин мало; наши идут по ближнему тротуару
export const L3Est: React.FC<ShotP> = ({ t }) => { const c: Cam = { x: 1150, y: -175, z: lerp(-500, -300, t / 3), f: 1000, cx: 540, cy: 1000, yaw: -.1 };
  const ex: (Item | null)[] = [...cars3(c, t, 6000), ...people(c, t, 3, 61, -1), kidW(c, -ROAD - 330, 5200, t, false),
    ...heroesW(c, t, [[1450, 350], [1680, 520], [1530, 700], [1760, 860]], { walk: 1, back: true, look: [-.5, 0] })];
  return <Shot t={t} id="l3es"><W3 c={c} t={t} extra={ex} /></Shot>; };

// L3-B «из арыка»: камера низко у арыка на дальней стороне — девочка рядом (крупно, плачет), наши бегут через дорогу, вдали фары КамАЗа
export const L3Aryk: React.FC<ShotP> = ({ t }) => { const c: Cam = { x: -1780, y: -55, z: 1300, f: 750, cx: 540, cy: 1150, yaw: .35 };
  const ex: (Item | null)[] = [kidW(c, -1800, 1900, t, true), glowKamaz(c, 16000),
    ...heroesW(c, t, [[lerp(0, -800, t / 3), 2500], [lerp(200, -600, t / 3), 2650], [lerp(400, -450, t / 3), 2400], [lerp(-200, -950, t / 3), 2750]], { walk: 1.6, look: [-.6, 0] })];
  return <Shot t={t} id="l3ar"><W3 c={c} t={t} extra={ex} /></Shot>; };

// L3-C «сверху сквозь карагачи»: кран над дорогой — наши бегут поперёк, девочка на той стороне, КамАЗ входит в кадр сверху
export const L3Top: React.FC<ShotP> = ({ t }) => { const c: Cam = { x: -500, y: -1700, z: 1000, f: 850, cx: 540, cy: 320 };
  const ex: (Item | null)[] = [kidW(c, -ROAD - 280, 3300, t, false), glowKamaz(c, lerp(11000, 8000, t / 3)), ...cars3(c, t, 12000),
    ...heroesW(c, t, [[lerp(900, -250, t / 3), 3100], [lerp(1100, -50, t / 3), 3250], [lerp(750, -400, t / 3), 3350], [lerp(1250, 100, t / 3), 3200]], { walk: 1.6 })];
  return <Shot t={t} id="l3tp"><W3 c={c} t={t} extra={ex} /></Shot>; };

// L3-D «глазами девочки»: низко, с её стороны — через дорогу к ней бегут наши, слева приближаются фары
export const L3Pov: React.FC<ShotP> = ({ t }) => { const c: Cam = { x: -1700, y: -105, z: 3000, f: 850, cx: 540, cy: 1050, yaw: 1.42 };
  const ex: (Item | null)[] = [...heroesW(c, t, [[lerp(300, -1150, t / 3), 3050], [lerp(500, -950, t / 3), 2750], [lerp(100, -1250, t / 3), 3300], [lerp(700, -800, t / 3), 2950]], { walk: 1.6, look: [.6, 0] })];
  return <Shot t={t} id="l3pv"><W3 c={c} t={t} extra={ex} />
    <circle cx={-80} cy={1000} r={520} fill="url(#fWarm)" opacity={.5 + .4 * ease(t, 0, 3)} style={{ mixBlendMode: 'screen' } as any} /></Shot>; };

// v25 «run»: кран над Назарбаева — наши бегут поперёк к девочке, вдали растут фары КамАЗа (предвестие), камера опускается
export const Run25: React.FC<ShotP> = ({ t }) => { const k = Math.min(1, t / 1.9); const c: Cam = { x: lerp(-450, -750, k), y: lerp(-1150, -1000, k), z: lerp(1800, 1950, k), f: 1100, cx: 540, cy: lerp(420, 480, k) };
  const ex: (Item | null)[] = [kidW(c, -ROAD - 280, 3300, t, true), glowKamaz(c, lerp(14000, 10500, k)), ...cars3(c, t, 15000), ...people(c, t, 4, 77, 1), ...people(c, t, 3, 79, -1),
    ...heroesW(c, t, [[lerp(500, -800, k), 3100], [lerp(700, -600, k), 3250], [lerp(350, -950, k), 3350], [lerp(850, -450, k), 3200]], { walk: 1.8, look: [-.6, 0] })];
  return <Shot t={t} id="ru25"><W3 c={c} t={t} extra={ex} /></Shot>; };
// v25 «tolebi»: плоский установочный по фото 2026 — медленный наезд
import { TolebiFlat } from './flat25';
export const Tolebi25: React.FC<ShotP> = ({ t }) => { const z = 1 + .05 * Math.min(1, t / 2.2); return <Shot t={t} id="tb25" hh={2}><g transform={`translate(540,1100) scale(${z}) translate(-540,-1100)`}><TolebiFlat t={t} /></g></Shot>; };

// раскадровка: кадр N (по секундам) — панель N
const PANELS: [React.FC<ShotP>, number][] = [[L2Drone, 1.2], [L2Spire, 1], [L2Long, 1], [L3Est, 1], [L3Aryk, 1], [L3Top, 1.5], [L3Pov, 2.4]];
export const SB25: React.FC = () => { const f = useCurrentFrame(); const i = Math.floor(f / 30); const [C, t] = PANELS[Math.min(i, PANELS.length - 1)];
  if (i >= PANELS.length) { const id = i === PANELS.length ? 'map1' : 'map3'; return <MapShot2 id={id} t={2.6} dur={3} />; }
  return <AbsoluteFill><C t={t} T={0} dur={3} {...({} as any)} /></AbsoluteFill>; };
export const SB25_FRAMES = (PANELS.length + 2) * 30;
export type { Who };
