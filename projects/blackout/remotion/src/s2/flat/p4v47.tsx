// с.2 ч.4 v47 (2026-12-22) — отзыв автора на v46: мёртвые светофоры видны сразу после карты, пробка и бег ПОПЕРЁК дороги, КамАЗ — короткие планы и сплит «три кадра в одном».
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { tk } from '../common2';
import { Person, Who } from '../../s1/rig';
import { ShotP } from '../common2';
import { ease, lerp, clamp, hash, Cam, P, runRig } from '../kit';
import { Shot, Blur, vo } from './v24';
import { Defs, Glow, Night } from './p4v42';
import { F04, F06, F07, F09, F10, F11, Lights, IMP } from './p4v45';
import { Item, car } from './persp';
import { W3, Ridge, Head26 } from './naz';
import { NightSky } from './moon';

const WARM = '#ffd28a', RED = '#ff3a26', MOON = '#9db8f0', scr = { mixBlendMode: 'screen' } as any;
const paint = (ex: (Item | null)[]) => (ex.filter(Boolean) as Item[]).sort((a, b) => b.z - a.z).map(e => e.el);
// бег поперёк улицы: корпус в наклоне по ходу, взгляд вперёд по ходу
const side = (c: Cam, w: Who, X: number, Z: number, t: number, T: number, ph: number, o: any = {}): Item => { const [x, y, k] = P(c)(X, 0, Z), s = k * 175 / 1130, { sp = 2.9, ...q } = o; const R = runRig(t, sp, ph, 1);
  return { z: Z, el: <g key={w}><ellipse data-shadow="1" cx={x} cy={y} rx={190 * s} ry={22 * s} fill="#000" opacity={.5} /><Person who={w} x={x} y={y - 1000 * s} s={s} t={t + w.length} rig={R.rig} arms={R.arms} hx={.85} look={[.8, .05]} L={{ dark: .2 }} rimId="lW" seed={w.length} expr="worried" talk={tk(w, T)} {...q} /></g> }; };
const HERO: [Who, number, number, number, any][] = [['alish', 330, 40, .2, { expr: 'focus' }], ['alik', 110, -50, 0, {}], ['dias', -110, 50, .8, {}], ['beka', -330, -20, .45, { expr: 'tense' }]];

// 1а. Мёртвый светофор во весь кадр: табло не считает, качается на ветру; 1б. перекрёсток сверху — затор, никто никому не уступает
export const ST_CUT = 1.9; // крупно — ровно под слова «ни одного светофора»
const Dead: React.FC<{ t: number }> = ({ t }) => { const p = clamp(t / ST_CUT), sw = Math.sin(t * 3.1) * 1.6; const c: Cam = { x: 0, y: -300, z: 0, f: 1500, cx: 470, cy: 1560 };
  return <Shot t={t} id="s47a" hh={5}><Defs /><Lights /><g transform={`translate(540,900) scale(${lerp(1.16, 1, ease(p, 0, 1))}) translate(-540,-900)`}><NightSky t={t} id="s47s" h={1600} moon={[850, 300]} clouds={.8} /><Ridge c={c} /><rect x={-200} y={1550} width={1500} height={600} fill="#161a28" />
    <Blur b={7}>{Array.from({ length: 16 }, (_, i) => <g key={i}>{[0, 46].map(d => <circle key={d} cx={-20 + (i % 8) * 152 + d + (i > 7 ? 60 : 0)} cy={i > 7 ? 1660 : 1590} r={i > 7 ? 17 : 10} fill={i % 3 ? '#ffe2ae' : RED} opacity={.85} />)}</g>)}</Blur>
    <g transform="translate(70,190)"><path d="M1130,560 L-260,350" stroke="#0d1018" strokeWidth={58} /><path d="M1130,560 L-260,350" stroke="#667189" strokeWidth={44} /><path d="M1130,546 L-260,336" stroke="#c3cde6" strokeWidth={9} opacity={.85} /><path d="M1130,576 L-260,366" stroke="#343b50" strokeWidth={12} />
    <g transform={`translate(390,478) rotate(${8.6 + sw}) scale(2.75)`}><Head26 id="s47h" gl={.75} /></g></g>
    <Glow id="s47m" x={850} y={300} r={760} c={MOON} o={.28} /><Glow id="s47w" x={420} y={1650} r={760} c={WARM} o={.4} /></g></Shot>; };
const Jam: React.FC<{ t: number; T: number; p: number }> = ({ t, T, p }) => { const c: Cam = { x: lerp(-70, 30, p), y: lerp(-560, -470, p), z: lerp(1620, 1860, p), f: 1150, cx: 540, cy: 780 }; const ex: (Item | null)[] = []; const r = hash;
  // затор в самом перекрёстке: машины встали под углами, поперечный поток упёрся в продольный
  for (let j = 0; j < 7; j++) { ex.push(car(c, 190 + (r(j) - .5) * 40, 1650 + j * 640 + (j > 2 ? 1500 : 0), 20 + j, t, false)); ex.push(car(c, -190 + (r(j + 9) - .5) * 40, 4900 + j * 640 - Math.max(0, 1 - j) * t * 45, 40 + j, t, true)); }
  ([[-430, 3560, 1], [60, 3900, 0], [420, 3480, 0], [-120, 4330, 1], [360, 4400, 0], [1250, 3750, 1], [-1250, 4000, 0], [-640, 3330, 1], [640, 3850, 1], [-330, 3900, 0]] as const).forEach(([X, Z, f], i) => ex.push(car(c, X, Z + (i % 2 ? t * 26 : 0), 60 + i, t, !!f)));
  HERO.forEach(([w, X, dz, ph, o]) => ex.push(side(c, w, X * .72 + lerp(-420, 60, p), 2740 + dz, t, T, ph, { sp: 2.3, ...o })));
  return <Shot t={t} id="s47b" hh={5}><Defs /><Lights /><W3 c={c} t={t} extra={ex} south zebra={[2560, 2960]} clouds={.6} moon={[860, 230]} />
    <Night id="s47n" x={540} y={1000} r={1350} o={.42} />{[[330, 900, WARM], [700, 960, RED], [540, 800, WARM]].map(([x, y, k], i) => <Glow key={i} id={'s47g' + i} x={x as number} y={y as number} r={420} c={k as string} o={.38} />)}</Shot>; };
export const City47: React.FC<ShotP> = ({ t, T, dur }) => t < ST_CUT ? <Dead t={t} /> : <Jam t={t} T={T} p={(t - ST_CUT) / (dur - ST_CUT)} />;

// 2. ПРОБКА: 2+2 до самых гор; наши перебегают на другую сторону между бамперами (кинореф: «Ла-Ла Ленд» — ряды до горизонта; «Война миров» — силуэты в свете фар, камера у земли)
const JamWide: React.FC<{ t: number; T: number; p: number }> = ({ t, T, p }) => { const c: Cam = { x: lerp(-120, 60, p), y: lerp(-520, -330, p), z: lerp(760, 900, p), f: 1200, cx: 540, cy: 800 }; const ex: (Item | null)[] = []; const r = hash;
  [[-190, 1], [-550, 1], [190, 0], [550, 0]].forEach(([X, fr], li) => { for (let j = 0; j < 40; j++) { let Z = 900 + j * 610 + r(li * 40 + j) * 90; if (Z > 1500) Z += 330; else Z = 1385 + (li % 2) * 40; ex.push(car(c, X + (r(j * 3 + li) - .5) * 36, Z, li * 100 + j, t, !!fr, li === 2 && j === 3 ? { kind: 'taxi', col: '#dfe2e8' } : {})); } });
  HERO.forEach(([w, X, dz, ph, o]) => ex.push(side(c, w, X + lerp(-620, 260, p), 1700 + dz, t, T, ph, o)));
  return <Shot t={t} id="j47a" hh={6}><Defs /><Lights /><W3 c={c} t={t} extra={ex} south stuck={0} zebra={[4300, 4700]} moon={[860, 220]} clouds={.7} /><Night id="j47n" x={540} y={1000} r={1350} o={.5} /><Glow id="j47h" x={400} y={700} r={430} c={WARM} o={.6} /><Glow id="j47g" x={690} y={710} r={380} c={RED} o={.5} /></Shot>; };
const JamLow: React.FC<{ t: number; T: number; p: number }> = ({ t, T, p }) => { const c: Cam = { x: lerp(-190, 150, p), y: -86, z: 1010, f: 1420, cx: 540, cy: 1130 }; const ex: (Item | null)[] = []; const r = hash;
  [[-190, 1], [-550, 1], [190, 0], [550, 0]].forEach(([X, fr], li) => { for (let j = 0; j < 16; j++) ex.push(car(c, X, 1960 + j * 620 + r(li * 40 + j) * 90, li * 100 + j + 7, t, !!fr)); });
  HERO.forEach(([w, X, dz, ph, o]) => ex.push(side(c, w, X * .58 + lerp(-290, 300, p), 1640 + dz, t, T, ph, o)));
  const pass = lerp(-1500, 1900, clamp(p * 1.15)); // в самом объективе проносится бампер: скорость
  return <Shot t={t} id="j47b" hh={9} sh={[Math.sin(t * 23) * 5, Math.cos(t * 19) * 7]}><Defs /><Lights /><W3 c={c} t={t} extra={ex} south stuck={0} zebra={[4300, 4700]} moon={[840, 260]} clouds={.8} /><Night id="j47m" x={520} y={1080} r={1250} o={.55} />
    {[-245, -135, -605, -495].map((X, i) => { const [x, y] = P(c)(X, -70, 1900); return <Glow key={i} id={'j47l' + i} x={x} y={y} r={250} c="#ffeec4" o={.75} />; })}
    <Blur b={16}><path d={`M${pass - 520},1980 L${pass - 480},1640 Q${pass},1560 ${pass + 480},1640 L${pass + 520},1980Z`} fill="#0a0c14" /><circle cx={pass + 380} cy={1720} r={46} fill="#ffe2ae" /><circle cx={pass - 380} cy={1720} r={46} fill="#ffe2ae" /></Blur></Shot>; };
export const Taxi47: React.FC<ShotP> = ({ t, T, dur }) => { const h1 = vo('hk1', T, t) - .15, m = h1 + (dur - h1) * .48; if (t < h1) return <F04 t={t} T={T} p={t / h1} />;
  return t < m ? <JamWide t={t} T={T} p={(t - h1) / (m - h1)} /> : <JamLow t={t} T={T} p={(t - m) / (dur - m)} />; };

// 3. КамАЗ: темнота .4 с → фары вспыхивают и растут → рывками ближе → нависает
export const TR = [0, 1.55, 1.95];
export const Truck47: React.FC<ShotP> = ({ t, T, dur }) => { const punch = (a: number) => 1 + .1 * Math.max(0, 1 - (t - a) / .16);
  if (t < TR[1]) return <F06 t={t} T={T} p={clamp((t - .4) / (TR[1] - .4))} lit={t < .4 ? 0 : 1} />;
  if (t < TR[2]) return <AbsoluteFill style={{ transform: `scale(${2.5 * punch(TR[1])}) translate(6%, -20%)`, filter: 'contrast(1.12)' }}><F07 t={t} T={T} p={.25 + (t - TR[1]) * .5} /></AbsoluteFill>;
  return <AbsoluteFill style={{ transform: `scale(${punch(TR[2])})` }}><F07 t={t} T={T} p={.2 + .8 * (t - TR[2]) / (dur - TR[2])} /></AbsoluteFill>; };

// 4. Кабина: видит людей → СПЛИТ: приборы гаснут / педаль в пол, ещё раз / глаза → глаза во весь кадр
export const CAB = { split: .7, b: 1.1, c: 1.75, eyes: 2.55 };
const Panel: React.FC<{ clip: string; k: number; dx: number; tf: string; children: React.ReactNode }> = ({ clip, k, dx, tf, children }) => k <= 0 ? null : <AbsoluteFill style={{ clipPath: clip, transform: `translateX(${(1 - k) * dx}px)` }}><AbsoluteFill style={{ transform: tf, transformOrigin: '0 0' }}>{children}</AbsoluteFill></AbsoluteFill>;
const inn = (t: number, a: number) => 1 - Math.pow(1 - clamp((t - a) / .13), 3);
export const Cab47: React.FC<ShotP> = ({ t, T, dur }) => { const { split: s, b, c, eyes } = CAB;
  if (t < s) return <AbsoluteFill style={{ transform: `scale(${1 + .12 * t / s})` }}><F09 t={Math.min(t, IMP - .02)} T={T} p={t / s * .5} /></AbsoluteFill>;
  if (t >= eyes) { const k = (t - eyes) / (dur - eyes); return <AbsoluteFill style={{ transform: `scale(${1.18 + .22 * k})`, transformOrigin: '50% 33%' }}><F10 t={t} T={T} p={.4 + .6 * k} /></AbsoluteFill>; }
  const q = Math.sin(t * 60) * 5, lt = t - s; const G = inn(t, s), B = inn(t, b), E = inn(t, c);
  const y1 = lerp(1920, 640, B), y2 = lerp(1920, 1270, E); // первая полоса сжимается, уступая место второй и третьей
  const line = (y: number, k: number) => k > .02 && <path d={`M-20,${y + 60} L1100,${y - 60}`} stroke="#07080c" strokeWidth={26} />;
  return <AbsoluteFill style={{ background: '#07080c', transform: `translate(${q}px,${-q}px)` }}>
    <Panel clip={`polygon(0 0, 100% 0, 100% ${y1 - 60}px, 0 ${y1 + 60}px)`} k={G} dx={-1100} tf={`translate(-1120px, ${lerp(-1777, -2416, B)}px) scale(2.05)`}><F09 t={IMP - .12 + lt} T={T} p={.5} /></Panel>
    <Panel clip={`polygon(0 ${y1 + 60}px, 100% ${y1 - 60}px, 100% ${y2 - 60}px, 0 ${y2 + 60}px)`} k={B} dx={1100} tf={`translate(-60px, -190px) scale(1.12)`}><F11 t={t - b} T={T} /></Panel>
    <Panel clip={`polygon(0 ${y2 + 60}px, 100% ${y2 - 60}px, 100% 1920px, 0 1920px)`} k={E} dx={-1100} tf={`translate(-135px, 795px) scale(1.25)`}><F10 t={t} T={T} p={.2} /></Panel>
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>{line(y1, B)}{line(y2, E)}</svg></AbsoluteFill>; };
