// «Блэкаут» с.2 v7b — ПРОСПЕКТ АБАЯ у Дворца спорта Балуана Шолака и Центрального стадиона (отзыв пользователя 2026-12-11:
// «показать главную магистраль — проспект Абая; большие толпы растерянных людей, машины ещё едут; события — перед стадионом и Дворцом»).
// Подложка 3D 'abay': с северного тротуара Абая (≈6,5 м, как с моста) лицом на юг — через обе проезжие части на площадь и фасад Дворца. Машины идут поперёк кадра.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Who } from '../s1/rig';
import { JetBody, JetFlame } from '../s1/ShotsB';
import { Flock } from '../s1/plates';
import { Frame2, ShotP } from './common2';
import { P, Cam, ease, clamp, lerp, hash, handheld, InWorld, Walker, shake, mix } from './kit';
import { Street3D } from './sets2';
import { PLATES, A_AB, loc } from './plates';
import { Depth } from './ShotsB2';
import { Dog } from './ShotsE2';

const CARC = ['#c8c8cc', '#2a3a5a', '#5a2a2a', '#8a8a90', '#1e1e22', '#3a4a3a', '#d8d0b8', '#6a6a70', '#2a2a30', '#8a2a1e'];
// машина в профиль, едет поперёк кадра (dir 1 — вправо): кузов, стёкла, колёса, фары и луч вперёд, стоп-огни
export const SideCar: React.FC<{ c: Cam; X: number; Z: number; dir: 1 | -1; col: string; t: number; seed: number; brake?: number }> = ({ c, X, Z, dir, col, t, seed, brake = 0 }) => {
  const p = P(c); const [x, y, k] = p(X, 0, Z); if (k <= 0 || Z - c.z < 40) return null; const s = k; const L = 440, H = 140; const van = hash(seed * 3) < .2;
  const ink = mix(col, '#000000', .55), hl = mix(col, '#ffffff', .25);
  return (<g transform={`translate(${x},${y}) scale(${s * dir},${s})`}>
    {/* луч фар по асфальту впереди */}<path d={`M${L / 2},-50 L${L / 2 + 1400},-150 L${L / 2 + 1400},60 Z`} fill="#fff4d0" opacity={.14} style={{ filter: 'blur(20px)' }} />
    <ellipse cx={0} cy={0} rx={L * .55} ry={18} fill="#000" opacity={.5} />
    <path d={van ? `M${-L / 2},-30 L${-L / 2},${-H - 60} L${L / 2 - 60},${-H - 60} L${L / 2},-70 L${L / 2},-30Z` : `M${-L / 2},-30 L${-L / 2 + 10},-80 L${-L / 4},-88 L${-L / 8},${-H} L${L / 5},${-H} L${L / 3},-90 L${L / 2},-78 L${L / 2},-30Z`} fill={col} />
    <path d={van ? `M${L / 4},${-H - 50} L${L / 2 - 66},${-H - 50} L${L / 2 - 12},-80 L${L / 4},-80Z` : `M${-L / 8 + 8},${-H + 8} L${L / 5 - 4},${-H + 8} L${L / 3 - 16},-92 L${-L / 4 + 14},-92Z`} fill="#0c1018" />
    <path d={`M${-L / 2},-60 L${L / 2},-60`} stroke={hl} strokeWidth={4} opacity={.5} />
    {[-L / 3, L / 3].map(wx => <g key={wx} transform={`translate(${wx},-28) rotate(${(t * 900 * dir) % 360})`}><circle r={30} fill="#0a0a0c" /><circle r={14} fill="#5a5a60" /><rect x={-2} y={-14} width={4} height={28} fill="#2a2a2e" /></g>)}
    <rect x={L / 2 - 10} y={-74} width={14} height={14} rx={3} fill="#fffbe8" /><circle cx={L / 2} cy={-67} r={34} fill="#fff6d8" opacity={.55} style={{ filter: 'blur(10px)' }} />
    <rect x={-L / 2 - 2} y={-76} width={10} height={14} fill={brake ? '#ff3a30' : '#8a1a18'} /><circle cx={-L / 2} cy={-69} r={brake ? 26 : 12} fill="#ff3020" opacity={brake ? .6 : .3} style={{ filter: 'blur(8px)' }} />
    <path d={`M${-L / 2},-30 L${L / 2},-30`} stroke={ink} strokeWidth={6} />
  </g>); };
// геометрия Абая (м, сцена abay): оси двух проезжих частей по OSM (+ раздвижка разделителя 2,2 м, как в prepAbay)
const NP = [[-260, -26], [-101, -4], [-53, 3], [-16, 6], [-1, 8], [28, 10]].map(([x, z]) => [x, z + 2.2]);   // северная: на запад (в кадре — вправо)
const SP = [[-260, -33], [-188, -26], [-99, -17], [-32, -11], [-15, -10], [1, -8], [60, -2]].map(([x, z]) => [x, z - 2.2]); // южная: на восток (влево)
const zAt = (P: number[][], x: number) => { let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
const W = (x: number, z: number) => loc(A_AB, x, z);
// поток по Абая поперёк кадра: ближняя проезжая часть — 2 ряда вправо, дальняя — 3 ряда влево. stop — к этому времени встают (0..1)
// stop=1 — пробка: бампер к бамперу; петля 60 м (пробка — 32 м) — только видимый участок, разрыв за кадром
export const flow = (c: Cam, t: number, speed = 1, stop = 0, n = 18) => Array.from({ length: n }, (_, i) => { const north = i % 2 === 0; const lane = (i >> 1) % (north ? 2 : 3); const v = (11 + lane * 2.5) * speed;
  const run = lerp(t, Math.min(t, .8 + i * .1), stop); const jam = stop >= 1; const Lp = jam ? 32 : 60; const s = jam ? ((i >> 1) * 4.6 + hash(i) * 1.5 + Math.min(t, 1.2) * 1.5) % Lp : ((hash(i * 7) * Lp + run * v) % Lp + Lp) % Lp; const x = north ? -62 + Lp / 2 - s : -62 - Lp / 2 + s;
  const z = north ? zAt(NP, x) - 4.6 + lane * 4.1 : zAt(SP, x) - 4.4 + lane * 4.4; const [X, Z] = W(x, z);
  return { z: Z, el: <SideCar key={'fc' + i} c={c} X={X} Z={Z} dir={north ? 1 : -1} col={CARC[i % CARC.length]} t={run} seed={i} brake={stop > .3 ? 1 : 0} /> }; });
// толпа на площади перед Дворцом и у стадиона (справа), часть — на разделителе: сотни растерянных людей, кто-то с фонариком
// v10: пока машины едут, на разделителе почти никого (medP .06); в пробке люди выходят на него (.22)
export const plaza = (c: Cam, t: number, n: number, seed: number, run = 0, medP = .06) => Array.from({ length: n }, (_, i) => { const k = i + seed * 1000; const med = hash(k + 9) < medP;
  const x = med ? lerp(-90, -34, hash(k)) : lerp(-185, 20, hash(k)), z = med ? zAt(NP, x) - 9.6 - hash(k + 2) * 1.6 : zAt(SP, x) - 8 - Math.pow(hash(k + 2), .8) * 24; const [X, Z] = W(x, z);
  const side = hash(k + 5) < .35; const d = side ? (hash(k + 6) < .5 ? 1 : -1) : 0;
  return { z: Z, el: <Walker key={'pw' + k} c={c} X={X + (side ? d * t * (run ? 260 : 90) : Math.sin(t * .7 + i) * 12)} Z={Z} t={t} seed={k} dir={d} run={run} phone={hash(k + 8) < .5} /> }; });
// v8 (разбор п.17): у ближних разные позы — телефон, рука у рта, руки на голове, обхватил себя
const POSE4: any[] = [[{ hand: [-110, 560], pose: 'relaxed' }, { hand: [60, 330], pose: 'phone_grip', item: 'phoneScreen', itemOn: 1, hint: [1, .5] }],
  [{ hand: [-40, 170], pose: 'open_palm', view: 'back', hint: [-1, .3] }, { hand: [100, 540], pose: 'relaxed' }],
  [{ hand: [-120, 0], pose: 'open_palm', view: 'back', hint: [-1, -.4] }, { hand: [120, 0], pose: 'open_palm', view: 'back', hint: [1, -.4] }],
  [{ hand: [70, 330], pose: 'fist', hint: [-1, .6] }, { hand: [-70, 340], pose: 'fist', hint: [1, .6] }]];
// ближние — тем же ригом, что герои, все разные
// у бордюра ближней проезжей части (вышли с тротуара на крайний ряд), абсолютные координаты плана, см
const NEAR: [Who, number, number][] = [['babu', -330, 560], ['dad', 250, 600], ['melon', -40, 680], ['wash', 480, 720], ['clerk', -520, 740], ['g2', 110, 800], ['c3', 350, 860], ['g5', -230, 900]];
// v10 («почему все идут по дороге»): пока машины едут — ближние на тротуаре (Z сжат к камере); на крайний ряд выходят только в пробке (onRoad)
// surge (v11): после рёва толпу выдавливает с тротуара на проезжую часть — отсюда люди на дороге
export const nearAbay = (c: Cam, t: number, mode: 'look' | 'duck' | 'mill', d = 0, onRoad = false, surge = 0) => NEAR.map(([w, X, Z0], i) => { const sg = clamp(surge * 1.6 - i * .08); const dn = mode === 'duck' && d > .3 + i * .05 && sg < .05; const Z0s = 470 + (Z0 - 560) * .55; const Z = onRoad ? Z0 : lerp(Z0s, Z0 + 260, sg);
  return { z: Z, el: <InWorld key={'na' + i} c={c} who={w} X={X + (mode === 'mill' ? Math.sin(t * .9 + i) * 40 : 0)} Z={Z} t={t} walk={sg > .02 && sg < .98 ? 1.4 : mode === 'mill' && i % 3 === 0 ? 1 : dn ? 0 : .0001} back={sg > .02} seed={i + 200} dark={.62}
    expr={mode === 'mill' ? (i % 2 ? 'worried' : 'shock') : 'shock'} look={mode === 'look' ? [(i % 2 ? .3 : -.3), -.8] : [0, -.3]} pose={dn ? 'crouch' : 'stand'} lean={Math.sin(t * 1.3 + i) * 2}
    arms={dn ? [{ hand: [-70, 150], pose: 'open_palm', view: 'back', hint: [-1, -.3] }, { hand: [80, 170], pose: 'open_palm', view: 'back', hint: [1, -.3] }]
      : mode === 'look' ? (i % 3 === 0 ? [{ hand: [-150, 120], pose: 'point_up', hint: [-1, -.2] }, { hand: [100, 540], pose: 'relaxed' }] : i % 3 === 1 ? [{ hand: [-110, 560], pose: 'relaxed' }, { hand: [60, 330], pose: 'phone_grip', item: 'phoneScreen', itemOn: 1, hint: [1, .5] }] : undefined)
      : POSE4[i % 4]} /> }; });
const Grade: React.FC = () => <><rect width={1080} height={1920} fill="#0a1236" opacity={.22} style={{ mixBlendMode: 'multiply' } as any} />
  <defs><radialGradient id="f2vg" cx=".5" cy=".5" r=".75"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".7" /></radialGradient></defs><rect width={1080} height={1920} fill="url(#f2vg)" /></>;
// подпись места — как в с.1 (улица на табличке)
const Place: React.FC<{ t: number }> = ({ t }) => <g opacity={ease(t, .2, .5) * (1 - ease(t, 2.2, 2.5))} transform="translate(60,1180)">
  <rect width={560} height={92} rx={10} fill="#1d5a9a" stroke="#e8eef8" strokeWidth={5} /><text x={28} y={44} fontFamily="Inter" fontWeight={900} fontSize={40} fill="#f4f6fa">АБАЙ ДАҢҒЫЛЫ</text>
  <text x={28} y={78} fontFamily="Inter" fontWeight={600} fontSize={24} fill="#c8d4ea">проспект Абая · Дворец спорта</text></g>;

// ── 0:50 ИСТРЕБИТЕЛЬ НАД АБАЯ: площадь перед Дворцом полна людей, машины ещё идут; низко с рёвом проносится самолёт ──
export const AbayJet: React.FC<ShotP> = ({ t }) => { const c: Cam = PLATES.abay.cam(t); const k = ease(t, .3, 1.9); const [sx, sy] = shake(t, .6, 1.4, 12);
  const jx = lerp(-500, 1700, k), jy = lerp(330, 170, k); // v8 п.23: не как в хуке — выше, меньше, с инверсионным следом
  return (<AbsoluteFill><Frame2 bg="#05070e" id="aj"><g transform={`translate(${sx},${sy})`}><Street3D id="abay" t={t} bright={1.35} wind={ease(t, .6, 1.2)}>
    <Depth items={[...plaza(c, t, 230, 1), ...nearAbay(c, t, 'look'), ...flow(c, t, 1, 0)]} />
  </Street3D>
    <path d={`M${jx - 60},${jy + 8} L${lerp(-500, jx, .02)},${lerp(330, jy, .02) + 40}`} stroke="#c8d2e8" strokeWidth={18} opacity={.22} strokeLinecap="round" style={{ filter: 'blur(8px)' }} />
    <g transform={`translate(${jx},${jy}) rotate(-5) scale(.95)`}><JetFlame t={t} len={1.1} /><JetBody t={t} /></g>
    <Flock t={t} n={90} t0={.8} dx={1} dy={-.45} color="#10101a" />
    <Place t={t} /><Grade /></g></Frame2></AbsoluteFill>); };

// ── 0:54 ПРИГНУЛИСЬ: тень самолёта по площади, сотни людей приседают; машины резко тормозят, но ещё катятся ──
export const AbayDuck: React.FC<ShotP> = ({ t }) => { const c: Cam = PLATES.abay.cam(2 + t * .5); const sh = ease(t, .05, 1.0); const [sx, sy] = shake(t, 0, 1.2, 10);
  return (<AbsoluteFill><Frame2 bg="#05070e" id="ad"><g transform={`translate(${sx},${sy})`}><Street3D id="abay" t={2 + t * .5} bright={1.35}>
    <Depth items={[...plaza(c, t, 230, 2), ...nearAbay(c, t, 'duck', sh * 1.2, false, ease(t, .9, 2.2)), ...flow(c, t + 3, lerp(1, .35, ease(t, .4, 1.6)), 0)]} />
  </Street3D>
    <g style={{ mixBlendMode: 'multiply', filter: 'blur(30px)' } as any} opacity={.55}><path transform={`translate(${lerp(-200, 1300, sh)},${lerp(900, 1500, sh)}) rotate(-12) scale(4)`} d="M0,-160 L40,-20 L170,40 L170,70 L40,50 L30,130 L70,160 L70,180 L0,165 L-70,180 L-70,160 L-30,130 L-40,50 L-170,70 L-170,40 L-40,-20Z" fill="#020208" /></g>
    <Grade /></g></Frame2></AbsoluteFill>); };

// v8 (разбор п.22): герои не пропадают — четверо пробираются через толпу и между машинами (спинами к нам)
const HERO4: [Who, number][] = [['dias', -260], ['beka', -80], ['alik', 110], ['alish', 290]];
const heroesAbay = (c: Cam, t: number, z0: number, v: number) => HERO4.map(([w, X], i) => { const Z = z0 + i % 2 * 90 + t * v; return { z: Z, el: <InWorld key={'h4' + w} c={c} who={w} X={X + Math.sin(t * 1.3 + i) * 20} Z={Z} t={t} walk={v > 0 ? 1 : .0001} ph={i * .4} back seed={400 + i} dark={.55} outfit={w === 'dias' ? 'jacket' : undefined} phone={w === 'dias' ? 1 : 0} /> }; });
// ── хаос на Абая: широкий план (для собак, бегущего, пробки) — толпа мечется, машины ещё едут / уже встали ──
export const AbayWide: React.FC<ShotP & { stop?: number; extra?: (c: Cam, t: number) => { z: number; el: React.ReactNode }[]; z?: number; zy?: number; tt?: number }> = ({ t, stop = 0, extra, z = 1, zy = 1300, tt = 3 }) => {
  const c: Cam = PLATES.abay.cam(tt); const [hx, hy] = handheld(t, 3, 'aw');
  return (<AbsoluteFill><Frame2 bg="#05070e" id="aw"><g transform={`translate(${hx},${hy}) translate(540,${zy}) scale(${z}) translate(-540,${-zy})`}><Street3D id="abay" t={tt} bright={1.35}>
    <Depth items={[...plaza(c, t, 260, 3, 0, stop >= 1 ? .22 : .06), ...nearAbay(c, t, 'mill', 0, stop >= 1), ...flow(c, t + 5, 1, stop, stop >= 1 ? 28 : 18), ...(extra ? extra(c, t) : [])]} />
  </Street3D><Grade /></g></Frame2></AbsoluteFill>); };

// ── собаки лают посреди площади, голуби срываются с козырька Дворца ──
export const AbayDogs: React.FC<ShotP> = (p) => (<AbsoluteFill><AbayWide {...p} z={1.25} zy={1500} tt={1} />
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><Dog x={330} y={1640} s={.95} t={p.t} dir={1} col="#8a6a44" bark={1} seed={1} /><Dog x={760} y={1700} s={1.1} t={p.t + .2} dir={-1} col="#3a3430" bark={1} seed={2} />
    <Flock t={p.t} n={140} t0={.75} dx={1} dy={-.5} color="#14141c" /></svg></AbsoluteFill>);
// ── пробка на Абая: светофоры мёртвые, машины встали, люди перебегают прямо перед бамперами ──
export const AbayTraffic: React.FC<ShotP> = (p) => (<AbsoluteFill><AbayWide {...p} stop={1} tt={3.5} extra={(c, t) => [...heroesAbay(c, t, 640, 260), ...Array.from({ length: 6 }, (_, i) => { const Zz = [1350, 1960, 2350][i % 3]; const k = ((t * .5 + i * .23) % 1);
    return { z: Zz - 5, el: <Walker key={'x' + i} c={c} X={lerp(-900, 900, i % 2 ? 1 - k : k)} Z={Zz - 5} t={t} seed={300 + i} run={1} dir={i % 2 ? -1 : 1} back={false} /> }; })]} />
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><rect x={890} y={300} width={22} height={1700} fill="#0e0f14" /><rect x={830} y={300} width={140} height={360} rx={20} fill="#16171d" />
    {[0, 1, 2].map(i => <circle key={i} cx={900} cy={370 + i * 110} r={40} fill="#0a0a0e" stroke="#26272e" strokeWidth={6} />)}</svg></AbsoluteFill>);
