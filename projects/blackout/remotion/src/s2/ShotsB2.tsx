// «Блэкаут» с.2 — вторая половина: лестница → двор → второй истребитель → проспект → перекрёсток → такси → часы Беки →
// склон Байтурсынова → скрежет → самосвал → кабина → фары в лоб → белое → титр и CTA.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Person, Who, Expr, LOOKS, lightOf } from '../s1/rig';
import { CloseArm } from '../s1/arm';
import { JetBody, JetFlame } from '../s1/ShotsB';
import { CtaTags, Pulse } from '../s1/ShotsC';
import { Note, Bubble, Spot, focus } from '../s1/CtaVariants';
import { Img, staticFile } from 'remotion';
import { WatchFace } from '../s1/ui';
import { spr } from '../anim';
import { Frame2, tk, ShotP } from './common2';
import { VO_AT } from './timeline.mjs';
import { P, Cam, ease, win, clamp, lerp, mix, noise, hash, handheld, InWorld, Walker, Torch, poly, shake, Car, HeadBeam, Mountains, Sky, EndFacade } from './kit';
import { StreetSet, Street3D, TruckFront, Tree, FgLeaves } from './sets2';
import { PLATES } from './plates';
import { TruckFront as TruckFront2D } from './flat/Shots';
import { FDefs } from './flat/street';
import { Facade3, Front3, Haze } from './city3';
import { Close } from './ShotsA2';

const HEROES: [Who, number][] = [['dias', -150], ['beka', -40], ['alik', 75], ['alish', 190]];
const OUT = (w: Who) => (undefined) as any;

// ── 13. ЛЕСТНИЦА (v2): подъезд-сталинка в перспективе — пролёт уходит вниз, стены «зелёная панель + побелка», деревянные перила,
// внизу в пролёте — перила нижних этажей (глубина вниз), окно с луной на площадке, у соседки за дверью свеча. Четверо спускаются с фонариками.
const stepY = (Z: number) => Z < 200 ? 0 : Z < 592 ? Math.ceil((Z - 200) / 28) * 16 : 224;
export const Stairs: React.FC<ShotP> = ({ t }) => { const c: Cam = { x: 10, y: -175, z: -120 + t * 35, f: 820, cy: 760 }; const p = P(c); const [jx, jy] = handheld(t, 4, 'stw');
  const q = (pts: [number, number, number][]) => poly(pts.map(v => p(...v)));
  const heroes = HEROES.map(([w], i) => { const Z = 40 + i * 210 + t * 60; return { w, Z, X: (i % 2 ? 44 : -38), Y: stepY(Z) }; }); // v8: шире, не слипаются
  const lightAt = (X: number, Y: number, Z: number) => clamp(heroes.reduce((m, h) => Math.max(m, 1 - Math.hypot(Z - (h.Z + 160), (Y - h.Y) * 1.5, (X - h.X) * .6) / 360), 0));
  const zs = [c.z + 20, 0, 200, 592, 900]; const wy = (Z: number) => stepY(Z);
  const col = (base: string, X: number, Y: number, Z: number, amb0 = .12, amb = amb0 + .14) => mix(mix(base, '#020306', 1 - amb - lightAt(X, Y, Z) * .8), '#020306', clamp((Z - c.z) / 1400) * .4);
  const wall: React.ReactNode[] = [];
  for (let z = c.z + 20; z < 900; z += 28) { const z2 = Math.min(900, z + 28), y = wy(z), y2 = wy(z2);
    wall.push(<path key={'u' + z} d={q([[-70, -420, z], [-70, y - 150, z], [-70, y2 - 150, z2], [-70, -420, z2]])} fill={col('#bdb4a2', -70, y - 250, z, .1)} stroke={col('#bdb4a2', -70, y - 250, z, .1)} strokeWidth={1.2} />);
    wall.push(<path key={'g' + z} d={q([[-70, y - 150, z], [-70, y, z], [-70, y2, z2], [-70, y2 - 150, z2]])} fill={col('#2f5446', -70, y - 60, z, .1)} stroke={col('#2f5446', -70, y - 60, z, .1)} strokeWidth={1.2} />);
    wall.push(<path key={'ln' + z} d={q([[-70, y - 152, z], [-70, y - 146, z], [-70, y2 - 146, z2], [-70, y2 - 152, z2]])} fill={col('#8a2a22', -70, y - 150, z, .1)} />); }
  // ступени: проступи (дальние сначала), кромки
  const steps: React.ReactNode[] = [];
  steps.push(<path key="land" d={q([[-70, 224, 592], [250, 224, 592], [250, 224, 900], [-70, 224, 900]])} fill={col('#5a4e44', 0, 224, 700, .1)} />);
  for (let i = 13; i >= 0; i--) { const z0 = 200 + i * 28, Y = (i + 1) * 16; steps.push(<g key={'s' + i}>
    <path d={q([[-70, Y, z0], [70, Y, z0], [70, Y, z0 + 28], [-70, Y, z0 + 28]])} fill={col(i % 2 ? '#6a5e52' : '#625648', 0, Y, z0)} />
    <path d={q([[-70, Y - 16, z0], [70, Y - 16, z0], [70, Y, z0], [-70, Y, z0]])} fill={col('#3a322c', 0, Y, z0, .05)} />
    <path d={q([[-70, Y - 17, z0 - 1], [70, Y - 17, z0 - 1], [70, Y - 12, z0 + 3], [-70, Y - 12, z0 + 3]])} fill={col('#d8c8b0', 0, Y, z0, .35)} /></g>); }
  steps.push(<path key="top" d={q([[-70, 0, c.z + 20], [70, 0, c.z + 20], [70, 0, 200], [-70, 0, 200]])} fill={col('#5a4e44', 0, 0, 100, .14)} />);
  // пролёт (провал справа): перила нижних этажей уходят вниз, всё темнее
  const well: React.ReactNode[] = [<path key="void" d={q([[70, 0, c.z + 20], [70, 900, c.z + 20], [250, 900, 900], [250, 224, 900], [70, 224, 592]])} fill="#020306" />];
  [1, 2, 3].forEach(k => { const dy = k * 300; const a = p(120, 224 + dy - 90, 900), b = p(120, dy - 90, 200), cc = p(120, dy - 90 - 0, c.z + 60);
    well.push(<path key={'wr' + k} d={`M${a[0]},${a[1]} L${b[0]},${b[1]} L${cc[0]},${cc[1]}`} stroke={mix('#6a4426', '#020306', .45 + k * .17)} strokeWidth={Math.max(1, 12 * b[2])} fill="none" />); });
  // перила: стойки + деревянный поручень
  const rail: React.ReactNode[] = []; for (let z = 0; z < 592; z += 28) { const y = wy(z + 14); const a = p(70, y, z + 14), b = p(70, y - 92, z + 14);
    rail.push(<path key={'b' + z} d={`M${a[0]},${a[1]} L${b[0]},${b[1]}`} stroke={col('#2a2a2e', 70, y - 40, z, .2)} strokeWidth={Math.max(1, 3.5 * a[2])} />); }
  const hr = [c.z + 20, 200, 592].map(z => p(70, wy(z) - 92, z)); const hr2 = hr.map(v => [v[0], v[1] + 14 * v[2]]);
  rail.push(<path key="hr" d={`M${hr[0][0]},${hr[0][1]} L${hr[1][0]},${hr[1][1]} L${hr[2][0]},${hr[2][1]} L${hr2[2][0]},${hr2[2][1]} L${hr2[1][0]},${hr2[1][1]} L${hr2[0][0]},${hr2[0][1]}Z`} fill="#6a3e22" />);
  // торцевая стена площадки: окно с луной, дверь соседки со свечой
  const win2 = q([[60, 224 - 300, 899], [200, 224 - 300, 899], [200, 224 - 130, 899], [60, 224 - 130, 899]]); const mc = p(130, 224 - 215, 899);
  const door = q([[-70, 224, 640], [-70, 224 - 205, 640], [-70, 224 - 205, 730], [-70, 224, 730]]); const dg = p(-70, 224 - 100, 700);
  return (<AbsoluteFill><Frame2 bg="#020306" id="st"><g transform={`translate(${jx},${jy})`}>
    <path d={q([[-70, 224 - 420, 900], [250, 224 - 420, 900], [250, 224, 900], [-70, 224, 900]])} fill={col('#bdb4a2', 60, 0, 900, .06)} />
    <path d={win2} fill="#1a2a4a" /><circle cx={mc[0]} cy={mc[1]} r={30 * mc[2]} fill="#dfe8ff" opacity={.8} style={{ filter: 'blur(3px)' }} />
    <path d={`M${p(130, 224 - 300, 898)[0]},${p(130, 224 - 300, 898)[1]} L${p(130, 224 - 130, 898)[0]},${p(130, 224 - 130, 898)[1]} M${p(60, 224 - 215, 898)[0]},${p(60, 224 - 215, 898)[1]} L${p(200, 224 - 215, 898)[0]},${p(200, 224 - 215, 898)[1]}`} stroke="#0a0c12" strokeWidth={6 * mc[2]} />
    <path d={q([[60, 224, 899], [200, 224, 899], [260, 224, 700], [40, 224, 700]])} fill="#9fb8e8" opacity={.08} style={{ filter: 'blur(10px)' }} />
    {well}{wall}{steps}
    <path d={door} fill="#1a120c" /><path d={q([[-70, 224, 728], [-70, 224 - 205, 728], [-62, 224 - 205, 726], [-62, 224, 726]])} fill="#ffb24a" opacity={.85 + .15 * Math.sin(t * 9)} />
    <circle cx={dg[0]} cy={dg[1]} r={160 * dg[2]} fill="#ffb24a" opacity={.22 + .06 * Math.sin(t * 9)} style={{ filter: 'blur(18px)', mixBlendMode: 'screen' } as any} />
    {[...heroes].sort((a, b) => b.Z - a.Z).map((h, i) => <g key={h.w}>
      <InWorld c={c} who={h.w} X={h.X} Z={h.Z} Y={h.Y} t={t} walk={1} sp={1.6} ph={i * .4} back dark={.72} outfit={OUT(h.w)} phone={i % 2 ? 1 : -1} seed={i + 1} />
      {(() => { const [x, y] = p(h.X + (i % 2 ? 30 : -30), h.Y - 120, h.Z + 10), f = p(h.X * .5, stepY(h.Z + 260), h.Z + 260);
        return <g><ellipse cx={f[0]} cy={f[1]} rx={80 * f[2]} ry={22 * f[2]} fill="#eaf2ff" opacity={.16} style={{ filter: 'blur(8px)', mixBlendMode: 'screen' } as any} />
          <Torch x={x} y={y} ang={Math.atan2(f[1] - y, f[0] - x)} len={Math.hypot(f[1] - y, f[0] - x) * 1.15} w={.28} id={'sl' + i} o={.55} /></g>; })()}</g>)}
    {rail}
    {/* передний план: стойка перил у камеры, размыта */}{(() => { const a = p(70, 0, c.z + 70), b = p(70, -92, c.z + 70); return <path d={`M${a[0]},${a[1] + 400} L${b[0]},${b[1]}`} stroke="#120c08" strokeWidth={60} style={{ filter: 'blur(8px)' }} />; })()}
  </g>
    <rect width={1080} height={1920} fill="url(#stvg)" /><defs><radialGradient id="stvg" cx=".5" cy=".42" r=".75"><stop offset=".45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".8" /></radialGradient></defs>
  </Frame2></AbsoluteFill>); };

// ── 14. ДВОР: ребята выходят из подъезда, пар изо рта; низкий гул — все поднимают головы ──
export const Yard: React.FC<ShotP> = ({ t, T }) => { const c: Cam = { x: 0, y: -170, z: -520 + t * 55, f: 820, cy: 1180 }; const up = ease(t, 1.7, 2.4); const p = P(c);
  const [jx, jy] = handheld(t, 3, 'yd'); const [sx, sy] = shake(t, 2.4, 1.2, 4 * up);
  return (<AbsoluteFill><Frame2 bg="#05070e" id="yd"><g transform={`translate(${jx + sx},${jy + sy})`}>
    <Sky h={1000} t={t} id="yd" moon={[860, 220]} />
    <Haze y={1000} h={500} o={.5} />
    <Facade3 c={c} X={-1250} z0={-300} z1={1500} h={1500} type="panel" seed={7} t={t} />
    <Facade3 c={c} X={1250} z0={-300} z1={1500} h={1700} type="stal" seed={9} t={t} col="#b89a78" />
    <path d={poly([p(-2400, 0, 1500), p(2400, 0, 1500), p(2400, 0, -400), p(-2400, 0, -400)])} fill="#1a1f2c" />
    <Front3 c={c} x0={-1250} x1={1250} Z={1500} h={1700} type="stal" seed={4} t={t} col="#c4a684" door={[0]} />
    {/* лампочка над подъездом мертва; отсвет фонарика изнутри подъезда */}
    {(() => { const [x, y, k] = p(0, -110, 1480); return <circle cx={x} cy={y} r={160 * k} fill="#dfeaff" opacity={.18 * (1 - ease(t, 0, 1.5))} style={{ filter: 'blur(20px)' }} />; })()}
    {/* двор: асфальт пятнами, бордюр клумбы, качели, припаркованные машины */}
    {Array.from({ length: 10 }, (_, i) => { const [x, y, k] = p(-1400 + hash(i + 40) * 2800, 0, -100 + hash(i + 41) * 1500); return <ellipse key={'pd' + i} cx={x} cy={y} rx={(120 + hash(i) * 160) * k} ry={(20 + hash(i) * 20) * k} fill="#0e121c" opacity={.7} />; })}
    {(() => { const a = p(700, 0, 900), b = p(700, -260, 900), d = p(1000, -260, 900), e = p(1000, 0, 900); const sw = Math.sin(t * 1.2) * 18; const m1 = p(800, -260, 900), m2 = p(900, -260, 900);
      return <g stroke="#2a3040" strokeWidth={8 * a[2]} fill="none"><path d={`M${a[0]},${a[1]} L${b[0]},${b[1]} L${d[0]},${d[1]} L${e[0]},${e[1]}`} /><path d={`M${m1[0]},${m1[1]} L${m1[0] + sw * a[2]},${m1[1] + 170 * a[2]} M${m2[0]},${m2[1]} L${m2[0] + sw * a[2]},${m2[1] + 170 * a[2]}`} strokeWidth={3 * a[2]} />
        <rect x={m1[0] - 10 * a[2] + sw * a[2]} y={m1[1] + 166 * a[2]} width={120 * a[2]} height={10 * a[2]} fill="#3a3028" stroke="none" /></g>; })()}
    <Car c={c} X={-900} Z={1000} col="#6a6a62" front t={t} id="yd" on={0} /><Car c={c} X={-900} Z={350} col="#3a4a5a" front t={t} id="yd" on={0} />
    <Tree c={c} X={-650} Z={900} t={t} seed={2} /><Tree c={c} X={720} Z={1100} t={t} seed={5} />
    {/* листья на асфальте */}{Array.from({ length: 40 }, (_, i) => { const [x, y, k] = p(-1200 + hash(i) * 2400, 0, -200 + hash(i + 5) * 1600); return <ellipse key={i} cx={x} cy={y} rx={10 * k} ry={5 * k} fill={['#6a5222', '#4a3a1a'][i % 2]} opacity={.7} />; })}
    {HEROES.map(([w, X], i) => { const Z = lerp(1450, [60, 300, 150, 420][i], ease(t, 0, 1.6 + i * .12)); const walking = t < 1.6 + i * .12 ? 1 : 0; // v8: встают неровно, не «в ряд»
      return <g key={w}><InWorld c={c} who={w} X={X * [1.5, .6, 1.1, 1.6][i]} Z={Z} t={t} walk={walking} ph={i * .3} seed={i + 1} dark={.7} outfit={OUT(w)} phone={i === 1 ? 1 : 0}
        expr={up > .5 ? 'shock' : 'worried'} look={[i < 2 ? .2 : -.2, -up]} hx={0} />
        {(() => { const [x, y, k] = p(X * 1.25, -150, Z); const ph = (t * .9 + i * .37) % 1; return <ellipse cx={x + (20 + ph * 30) * k} cy={y - (30 + ph * 90) * k} rx={(30 + ph * 50) * k} ry={(14 + ph * 22) * k} fill="#dfe8f5" opacity={.2 * (1 - ph)} style={{ filter: 'blur(12px)' }} />; })()}</g>; })}
    {/* v8: пар изо рта поднимается и тает */}{/* передний план: спинка лавочки у камеры, размыта */}<g style={{ filter: 'blur(7px)' }}><rect x={-40} y={1660} width={620} height={46} rx={10} fill="#3a2616" /><rect x={-40} y={1740} width={620} height={46} rx={10} fill="#33210f" /><rect x={480} y={1620} width={34} height={320} fill="#14161c" /></g>
    <FgLeaves t={t} seed={3} n={5} />
  </g></Frame2></AbsoluteFill>); };

// ── 15. ВТОРОЙ ИСТРЕБИТЕЛЬ над проспектом Абая (снизу, с запада — слева направо): тень, тряска, люди пригибаются → Алихан ──
export const Jet2: React.FC<ShotP> = ({ t, T }) => { const a4 = VO_AT('a4') - (T - t) - .1;
  if (t >= a4) return <Close t={t} T={T} who="alik" expr="worried" look={[-.5, -.6]} s={1.9} bg={[1600, 700]} lt={a4} key2="j2" out />;
  const c: Cam = PLATES.jet.cam(t); const k = ease(t, 0, 1.6); const [sx, sy] = shake(t, .35, .8, 10); const duck = ease(t, .3, .7) - ease(t, 1.6, 2.4) * .7;
  const jx = lerp(-500, 1700, k), jy = lerp(620, 380, k);
  return (<AbsoluteFill><Frame2 bg="#05070e" id="j2"><g transform={`translate(${sx},${sy})`}>
    <Street3D id="jet" t={t} wind={duck}>
      <g transform={`translate(0,${duck * 30})`}><Depth items={[...crowd(c, t, 30, 2, 200, 3500), ...nearPeople(c, t, [['c1', -220, 300, 1], ['g4', 250, 450, -1], ['c3', -60, 800, 1]])]} /></g>
    </Street3D>
    <g transform={`translate(${jx},${jy}) rotate(-6) scale(2.1)`}><JetFlame t={t} len={1.1} /><JetBody t={t} /></g>
    {/* тень самолёта бежит по фасадам */}<rect x={jx - 900} y={0} width={500} height={1920} fill="#000" opacity={.25 * win(t, .2, 1.4)} style={{ filter: 'blur(40px)' }} />
  </g></Frame2></AbsoluteFill>); };

// ── 16. ПРОСПЕКТ: панорама вправо — толпа с фонариками, мёртвые светофоры, поток машин с фарами ──
export const Avenue: React.FC<ShotP> = ({ t }) => { const c: Cam = PLATES.avenue.cam(t);
  const cars = [[-420, 1600, '#8a8a90', 1], [-430, 2900, '#2a3a5a', 1], [-400, 4400, '#5a2a2a', 1], [380, 1250, '#9a9aa0', 0], [400, 2500, '#3a4a3a', 0], [390, 4100, '#5a5a6a', 0]] as const;
  return (<AbsoluteFill><Frame2 bg="#05070e" id="av"><Street3D id="avenue" t={t}>
    <Depth items={[...cars.map(([X, Z, col, f], i) => ({ z: Z - (f ? t * 120 : -t * 60), el: <g key={'c' + i}>{f ? <HeadBeam c={c} X={X} Z={Z - t * 120} id="av" /> : null}<Car c={c} X={X} Z={Z - (f ? t * 120 : -t * 60)} col={col} front={!!f} t={t} id="av" brake={f ? 0 : 1} /></g> })),
      ...crowd(c, t, 46, 0, 150, 4200), ...nearPeople(c, t, [['c1', -210, 260, 1], ['c3', 240, 420, -1], ['g4', -420, 900, 1], ['c4', 130, 1300, -1]])]} />
  </Street3D></Frame2></AbsoluteFill>); };
// толпа: силуэты с фонариками на тротуарах и прямо на дороге (город вышел на улицы)
export const crowd = (c: Cam, t: number, n: number, seed: number, z0: number, z1: number, run = 0) => Array.from({ length: n }, (_, i) => { const k = i + seed * 100;
  const road = run > 0 && hash(k + 9) < .35; // по проезжей части — только когда разбегаются от самосвала
  const X = road ? (hash(k) - .5) * 1300 : (hash(k) > .5 ? 1 : -1) * (920 + hash(k + 4) * 280); const Z = z0 + hash(k + 2) * (z1 - z0) - t * (hash(k + 5) - .5) * 160;
  return { z: Z, el: <Walker key={'w' + k} c={c} X={X + Math.sin(t + i) * 15} Z={Z} t={t} seed={k} run={run} /> }; });
// ближние прохожие — тем же ригом, что герои (как люди на экранах в с.1)
export const nearPeople = (c: Cam, t: number, list: [Who, number, number, number][]) => list.map(([w, X, Z, ph], i) => ({ z: Z, el: <InWorld key={'n' + i} c={c} who={w} X={X} Z={Z - t * 40} t={t} walk={1} ph={i * .3} seed={i + 5} dark={.75} phone={ph as any} expr="worried" look={[ph * -.4, -.1]} /> }));
export const Depth: React.FC<{ items: { z: number; el: React.ReactNode }[] }> = ({ items }) => <>{[...items].sort((a, b) => b.z - a.z).map(q => q.el)}</>;

// ── 17. ПЕРЕКРЁСТОК: люди перебегают перед бамперами, водитель высовывается и сигналит → Бека ──
export const Cross: React.FC<ShotP> = ({ t, T }) => { const b3 = VO_AT('b3') - (T - t) - .1;
  if (t >= b3) return <Close t={t} T={T} who="beka" expr="annoyed" look={[.6, 0]} s={1.9} bg={[1300, 900]} lt={b3} key2="cb" out
    arms={[{ hand: [-90, 540], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#dff0ff' }, { hand: [260, 220], pose: 'point_side', hint: [1, .2] }]} />;
  const c: Cam = PLATES.cross.cam(t); const [jx, jy] = handheld(t, 5, 'cr'); const nose = lerp(820, 640, ease(t, 0, .4));
  return (<AbsoluteFill><Frame2 bg="#05070e" id="cr"><g transform={`translate(${jx},${jy})`}><Street3D id="cross" t={t}>
    <Car c={c} X={-300} Z={2600} col="#3a3a44" t={t} id="cr" />
    <HeadBeam c={c} X={180} Z={nose} id="cr" len={900} />
    {/* бегущие перед бампером */}{[0, 1, 2].map(i => <Walker key={i} c={c} X={lerp(-900, 900, ((t * .45 + i * .33) % 1))} Z={nose - 150 - i * 50} t={t} seed={i + 11} run={1} dir={1} />)}
    <Car c={c} X={180} Z={nose} col="#f0f0ea" taxi t={t} id="cr" />
    {/* водитель за лобовым: машет рукой, кричит */}
    {(() => { const [x, y, k] = P(c)(150, -128, nose + 160); return <g><clipPath id="crWS"><path d={poly([P(c)(180 - 74, -104, nose + 30), P(c)(180 - 56, -145, nose + 150), P(c)(180 + 56, -145, nose + 150), P(c)(180 + 74, -104, nose + 30)])} /></clipPath>
      <g clipPath="url(#crWS)"><Person who="c2" x={x} y={y - 260 * k * .7} s={k * .7} t={t} expr="annoyed" talk={tk('man', T)} seed={4} look={[0, 0]} L={{ dark: .5 }} rimId="rimCold"
        arms={[{ hand: [-150, 200 + Math.sin(t * 14) * 30], pose: 'open_palm', hint: [-1, -.3] }, { hand: [100, 460], pose: 'fist' }]} /></g></g>; })()}
  </Street3D></g></Frame2></AbsoluteFill>); };

// ── 18. ТАКСИ: Диас кидается к машине с шашечкой → внутри незнакомый старик → лицо Диаса падает ──
export const Taxi: React.FC<ShotP> = ({ t, T }) => { const d5 = VO_AT('d5') - (T - t), a5 = VO_AT('al9') - (T - t) - .1, m2 = VO_AT('m2') - (T - t);
  if (t >= a5) return <Close t={t} T={T} who="alish" expr="grin" look={[.4, .1]} s={1.95} bg={[1500, 900]} lt={a5} key2="tx" out
    arms={[{ hand: [-90, 540], pose: 'relaxed' }, { hand: [120, 330], pose: 'phone_grip', item: 'phone', wrist: -20, itemOn: 1 }]} />;
  const c: Cam = PLATES.taxi.cam(t); const run = ease(t, 0, .9); const [jx, jy] = handheld(t, 5, 'tx');
  const inside = t > d5 + .3; const gone = ease(t, m2 + .9, m2 + 1.8); /* водитель отказал и уехал */
  return (<AbsoluteFill><Frame2 bg="#05070e" id="tx"><g transform={`translate(${jx},${jy}) translate(640,1100) scale(${lerp(1, 1.5, ease(t, .6, 1.6))}) translate(-640,-1100)`}><Street3D id="taxi" t={t}>
    <Car c={c} X={-200} Z={2400} col="#2a2a30" t={t} id="tx" front={false} brake={1} />
    <Car c={c} X={330} Z={1000 + gone * 1800} col="#f0f0ea" taxi t={t} id="tx" front={false} brake={gone > 0 ? 0 : 1} inside="g2" />
    {inside && gone < .05 && (() => { const [x, y, k] = P(c)(330, -120, 1440); return <g><circle cx={x} cy={y} r={20 * k} fill="#8a6a50" /><path d={`M${x - 26 * k},${y - 10 * k} Q${x},${y - 34 * k} ${x + 26 * k},${y - 10 * k}`} fill="#d8d8d4" /></g>; })()}
    <InWorld c={c} who="dias" X={lerp(0, 170, run)} Z={lerp(330, 720, run)} t={t} walk={run < 1 ? 1.2 : 0} sp={3} back dark={.7} seed={1}
      arms={run >= 1 ? [{ hand: [-90, 540], pose: 'relaxed' }, { hand: [150, 160 + (t > d5 - .2 && t < d5 + .3 ? Math.sin(t * 40) * 20 : 0)], pose: 'fist', hint: [1, -.2] }] : undefined} />
  </Street3D></g></Frame2></AbsoluteFill>); };

// ── 19. ЧАСЫ БЕКИ: «НЕТ СЕТИ», звонок маме не проходит → Бека ──
export const BWatch: React.FC<ShotP> = ({ t, T }) => { const b4 = VO_AT('b4') - (T - t) - .15;
  if (t >= b4) return <Close t={t} T={T} who="beka" expr="sad" look={[.2, .4]} s={1.95} bg={[1500, 900]} lt={b4} key2="bw" out />;
  const [jx, jy] = handheld(t, 3, 'bw');
  return (<AbsoluteFill style={{ background: '#05070e' }}><AbsoluteFill style={{ filter: 'blur(18px)', opacity: .7 }}><Avenue t={t + 2} T={T} dur={4} /></AbsoluteFill>
    <Frame2 bg="transparent" id="bw"><g transform={`translate(${470 + jx},${880 + jy}) scale(1.7) rotate(-8)`}>
      <CloseArm a={[-640, 10]} w={[330, -6]} r={190} cuff={.36} sleeve={LOOKS.beka.top} skin={LOOKS.beka.skin} pose="watch_check" view="back" flip={-1} lt={lightOf({ dark: .5 })} id="bw">
        <g transform="rotate(90) scale(.6)"><WatchFace t={t} mode={t < .9 ? 'calling' : 'nonet'} wrist={232} /></g></CloseArm></g></Frame2></AbsoluteFill>); };

// ── 20. СКЛОН БАЙТУРСЫНОВА: четверо идут вниз, к нам (камера пятится); «у машин свой ток. Пока.» ──
export const Down: React.FC<ShotP> = ({ t, T }) => { const c: Cam = PLATES.worry.cam(t);
  return (<AbsoluteFill><Frame2 bg="#05070e" id="dn"><Street3D id="down" t={t} bright={1.45}>
    <HeadBeam c={c} X={-380} Z={4200 - t * 300} id="dn" /><Car c={c} X={-380} Z={4200 - t * 300} col="#4a5a7a" t={t} id="dn" />
    <Car c={c} X={380} Z={2600 + t * 200} col="#6a2a2a" front={false} t={t} id="dn" />
    {Array.from({ length: 12 }, (_, i) => <Walker key={i} c={c} X={(hash(i) > .5 ? 1 : -1) * (920 + hash(i + 4) * 260)} Z={1400 + hash(i + 2) * 5000} t={t} seed={i + 3} />)}
    {[...HEROES].reverse().map(([w, X], i) => <InWorld key={w} c={c} who={w} X={X * .6} Z={-470 + (3 - i) * 40 - t * 70} t={t} walk={1} ph={i * .37} seed={i + 1} dark={.65} outfit={OUT(w)}
      expr={tk(w, T) ? 'worried' : 'neutral'} talk={tk(w, T)} look={[w === 'alik' ? .5 : w === 'alish' ? -.4 : 0, 0]} phone={w === 'beka' ? 1 : w === 'alish' ? -1 : 0} />)}
  </Street3D></Frame2></AbsoluteFill>); };

// ── 21. СКРЕЖЕТ сверху: четверо резко оборачиваются — стоп-кадр с наездом ──
export const Turn: React.FC<ShotP> = ({ t }) => { const turn = ease(t, .15, .45); const fr = t > .6; const z = fr ? lerp(1, 1.12, ease(t, .6, 2.6)) : 1; const tt = fr ? .6 : t;
  const c: Cam = PLATES.turn.cam(0);
  return (<AbsoluteFill><AbsoluteFill style={{ transform: `scale(${z})`, filter: fr ? 'saturate(.5) contrast(1.15)' : undefined }}><Frame2 bg="#05070e" id="tu"><Street3D id="turn" t={tt}>
    {[...HEROES].reverse().map(([w, X], i) => <InWorld key={w} c={c} who={w} X={X * .6} Z={-120 + (3 - i) * 40} t={tt} seed={i + 1} dark={.65} outfit={OUT(w)} back={turn > .5}
      expr="shock" look={[0, -.2]} hx={turn < .5 ? turn * 1.2 : 0} />)}
    {/* вдали, наверху улицы — искры и фары */}{(() => { const [x, y] = P(c)(200, -150, 9000); return <><circle cx={x} cy={y} r={30} fill="#fff8e0" style={{ filter: 'blur(6px)' }} />{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={x + 40 + hash(i + Math.floor(t * 20)) * 40} cy={y + hash(i * 3) * 20} r={3} fill="#ffb030" />)}</>; })()}
  </Street3D></Frame2></AbsoluteFill>{fr && <AbsoluteFill style={{ border: '18px solid rgba(229,56,59,.0)', background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,.6) 100%)' }} />}</AbsoluteFill>); };

// ── 22. САМОСВАЛ (v8: стартует ближе — угроза видна) несётся вниз по склону: задевает припаркованные машины, искры, люди разбегаются ──
const SPARK = (t: number, x: number, y: number, n: number, k: number, seed: number) => Array.from({ length: n }, (_, i) => { const a = (t * 3 + hash(i + seed)) % 1; const ang = -Math.PI * (.2 + hash(i * 7 + seed) * .6);
  return <path key={seed + '-' + i} d={`M${x + Math.cos(ang) * a * 260 * k},${y + Math.sin(ang) * a * 260 * k + a * a * 200 * k} l${Math.cos(ang) * 18 * k},${Math.sin(ang) * 18 * k}`} stroke="#ffcf60" strokeWidth={3} opacity={1 - a} />; });
// v11 (2026-12-12, «пусть самосвал едет прямо к тротуару»): с середины полосы уводит вправо — через припаркованные машины на тротуар,
// где герои с бабушкой (спинами к нам); на бордюре кабину подбрасывает
export const Truck: React.FC<ShotP & { dark?: boolean; z0?: number }> = ({ t, dark, z0 = 2600 }) => { const Z = lerp(z0, 300, Math.pow(clamp(t / 3.4), .9)); const c: Cam = PLATES.truck.cam(t);
  /* v11: камера на тротуаре (plates.ts truck x=1550) — самосвал съезжает прямо на неё */
  const veer = ease(t, .9, 2.8); const TX = lerp(260, 1550, veer); const curb = t > 1.9 && t < 2.3 ? Math.sin((t - 1.9) / .4 * Math.PI) * -60 : 0;
  const sway = Math.sin(t * 5) * 1.5; const hitA = t > .55 && t < 1.2, hitB = t > 1.55 && t < 2.3; const [sx, sy] = shake(t, .55, .6, 6); const [sx2, sy2] = shake(t, 1.55, .6, 8);
  const parked = [[720, 5200, '#6a6a70'], [720, 3600, '#2a4a6a'], [720, 2300, '#5a3030']] as const;
  return (<AbsoluteFill><Frame2 bg="#05070e" id="tr"><g transform={`translate(${sx + sx2},${sy + sy2})`}><Street3D id="truck" t={t}>
    {parked.map(([X, PZ, col], i) => { const hit = Z < PZ + 300; return <g key={i} transform={hit ? (() => { const [x, y] = P(c)(X, 0, PZ); return `rotate(${8} ${x} ${y}) translate(${30},0)`; })() : undefined}>
      <Car c={c} X={X + (hit ? 80 : 0)} Z={PZ} col={col} front={false} on={0} t={t} id="tr" /></g>; })}
    <Depth items={crowd(c, t, 24, 3, 600, 5000, 1).map(q => ({ ...q, el: <g key={q.z} transform={`translate(${(q.z % 2 ? 1 : -1) * t * 90},0)`}>{q.el}</g> }))} />
    {!dark && <HeadBeam c={c} X={TX} Z={Z} id="tr" len={2600} o={1.6} />}
    <g transform={`translate(0,${curb})`}><TruckFront c={c} X={TX} Z={Z} t={t} id="tr" sway={sway + veer * 4} lights={dark ? 0 : 1} /></g>
    {/* герои и бабушка на тротуаре справа — ближе к нам; оборачиваются на свет */}{([['dias', 1450, 420], ['beka', 1680, 520], ['alik', 1310, 600], ['alish', 1850, 400], ['babu', 1580, 330]] as [Who, number, number][]).map(([w, X, Zh], i) =>
      <InWorld key={'th' + w} c={c} who={w} X={X} Z={Zh} t={t} seed={i + 1} dark={lerp(.6, .1, veer)} outfit={OUT(w)} back={t > .5} expr="shock" look={[-.3, 0]} pose={w === 'babu' ? 'crouch' : 'stand'} />)}
    {(hitA || hitB) && (() => { const [x, y, k] = P(c)(TX + 140, -60, Z + 200); return <g>{SPARK(t, x, y, 18, k * 2, hitA ? 1 : 2)}</g>; })()}
  </Street3D></g></Frame2></AbsoluteFill>); };

// ── 23. КАБИНА: водитель вцепился в руль (через лобовое стекло) → педаль тормоза проваливается в пол ──
export const Cab: React.FC<ShotP> = ({ t, T }) => { const pedal = t > 2.0; const [jx, jy] = handheld(t, 7, 'cb'); const blink = Math.sin(t * 14) > 0;
  if (pedal) { const lt = t - 2.0; const press = ease(lt, .05, .25) + ease(lt, .7, .9) * .0; const sink = ease(lt, .2, .9);
    return (<AbsoluteFill><Frame2 bg="#060608" id="cbp"><g transform={`translate(${jx},${jy})`}>
      <rect width={1080} height={1920} fill="#0c0c10" /><path d="M0,1300 L1080,1150 L1080,1920 L0,1920Z" fill="#15151a" />{/* пол кабины */}
      {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M0,${1360 + i * 110} L1080,${1220 + i * 110}`} stroke="#000" strokeWidth={6} opacity={.4} />)}
      {/* педаль: уходит в пол */}<g transform={`translate(560,${lerp(900, 1240, sink)}) rotate(${lerp(-20, 8, sink)})`}><rect x={-120} y={-70} width={240} height={140} rx={18} fill="#2a2a30" />{[-40, 0, 40].map(y => <rect key={y} x={-100} y={y - 6} width={200} height={12} rx={6} fill="#141418" />)}
        <rect x={-14} y={-420} width={28} height={360} fill="#1a1a1e" /></g>
      {/* ботинок */}<g transform={`translate(${560 + 20},${lerp(760, 1120, sink) - 100 + press * 40}) rotate(${lerp(-10, 6, sink)})`}><path d="M-170,-40 Q-160,-120 -40,-130 L140,-110 Q200,-90 190,10 L-160,30Z" fill="#2a2018" /><path d="M-170,30 L190,10 L195,30 L-165,52Z" fill="#111" />
        <path d="M-60,-130 L-60,-400 L110,-400 L120,-112Z" fill="#2a2c34" /></g>
      <rect width={1080} height={1920} fill={blink ? '#ff2a1a' : '#f2a020'} opacity={.08} />
    </g></Frame2></AbsoluteFill>); }
  // v2: снаружи, через лобовое: рамка кабины (оранжевый капот, стойки, уплотнитель, дворники), за водителем — заднее окно с бегущими огнями,
  // по стеклу скользят отражения фонариков и фар, внизу капот с отсветом фар на асфальте
  const flow = (k: number) => ((t * 1.6 + k * .37) % 1);
  return (<AbsoluteFill><Frame2 bg="#060608" id="cb"><g transform={`translate(${jx},${jy}) translate(540,900) scale(${1 + .05 * ease(t, 0, 2)}) translate(-540,-900)`}>
    <g transform="translate(540,700) scale(.86) translate(-540,-700)">
      <rect width={1080} height={1920} fill="#0c0e16" />
      {/* заднее окно кабины: улица уносится назад */}<rect x={170} y={160} width={740} height={420} rx={30} fill="#0a1424" />
      <g clipPath="url(#cbRW)">{Array.from({ length: 10 }, (_, k) => { const a = flow(k); return <circle key={k} cx={170 + a * 900} cy={260 + hash(k) * 260} r={14 + hash(k + 3) * 22} fill={k % 3 ? '#ffd9a0' : '#dfeaff'} opacity={.5 * (1 - a)} style={{ filter: 'blur(6px)' }} />; })}</g>
      <defs><clipPath id="cbRW"><rect x={170} y={160} width={740} height={420} rx={30} /></clipPath></defs>
      <rect x={170} y={160} width={740} height={420} rx={30} fill="none" stroke="#1a1c22" strokeWidth={22} />
      <Person who="drv" x={540 + Math.sin(t * 11) * 22} y={620} s={1.5} t={t} expr="shock" talk={Math.sin(t * 4) > .2} seed={5} look={[Math.sin(t * 7) * .3, -.1]} L={{ dark: .55 }} rimId="rimWarm" hx={Math.sin(t * 11) * .25}
        arms={(() => { const a = Math.sin(t * 11) * 25 * Math.PI / 180, ox = Math.sin(t * 11) * 22 / 1.5; return [{ hand: [-267 * Math.cos(a) - ox, 507 - 267 * Math.sin(a)], pose: 'fist', hint: [-1, .4] }, { hand: [267 * Math.cos(a) - ox, 507 + 267 * Math.sin(a)], pose: 'fist', hint: [1, .4] }]; })() as any} />{/* v8: кулаки на ободе — ходят вместе с рулём */}
      {/* руль: водитель отчаянно дёргает — обод ходит на ±25° */}<g transform={`translate(0,-120) rotate(${Math.sin(t * 11) * 25} 540 1500)`}><ellipse cx={540} cy={1500} rx={430} ry={150} fill="none" stroke="#141418" strokeWidth={46} />
        <ellipse cx={540} cy={1490} rx={430} ry={150} fill="none" stroke="#5a5a66" strokeWidth={4} strokeDasharray="300 2400" opacity={.6} />
        <path d="M540,1500 L170,1470 M540,1500 L910,1470 M540,1500 L540,1650" stroke="#141418" strokeWidth={30} /><circle cx={540} cy={1500} r={70} fill="#1a1a20" /></g>
      <rect x={0} y={1640} width={1080} height={280} fill="#101014" />
      {[300, 780].map((x, i) => <g key={x} transform={`translate(${x},1760)`}><circle r={100} fill="#0a0a0c" stroke="#3a3a40" strokeWidth={6} />
        <path d="M0,0 L0,-80" stroke="#ff5a3a" strokeWidth={6} transform={`rotate(${-120 + 240 * clamp(.5 + noise('nd' + i, t, 6) * .6)})`} /></g>)}
      {[480, 540, 600].map((x, i) => <circle key={x} cx={x} cy={1720} r={16} fill={(blink ? i % 2 : 1 - i % 2) ? '#ff3a2a' : '#3a1a14'} />)}
      <rect width={1080} height={1920} fill={blink ? '#ff2a1a' : '#f2a020'} opacity={.1} style={{ mixBlendMode: 'screen' } as any} />
    </g>
    {/* стекло: отражения скользят по диагонали */}
    <g style={{ mixBlendMode: 'screen' } as any}>{[0, 1, 2].map(k => { const a = flow(k * 1.3); return <path key={k} d={`M${-400 + a * 1900},90 l260,0 l-700,1400 l-260,0Z`} fill="#cfe0ff" opacity={.07 + .05 * (k % 2)} style={{ filter: 'blur(14px)' }} />; })}</g>
    <path d="M90,110 L990,110 L1040,1520 L40,1520Z" fill="url(#cbGl)" /><defs><linearGradient id="cbGl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9ab0d0" stopOpacity=".16" /><stop offset=".5" stopColor="#9ab0d0" stopOpacity="0" /><stop offset="1" stopColor="#9ab0d0" stopOpacity=".1" /></linearGradient>
      <linearGradient id="cbHood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c88a36" /><stop offset=".15" stopColor="#a8742a" /><stop offset="1" stopColor="#4a3010" /></linearGradient>
      <linearGradient id="cbPil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5a3c14" /><stop offset=".6" stopColor="#a8742a" /><stop offset="1" stopColor="#7a5420" /></linearGradient></defs>
    {/* рамка кабины: крыша, стойки, уплотнитель, капот, дворники */}
    <path d="M-60,-60 L1140,-60 L1140,110 L-60,110Z" fill="#8a5e22" /><path d="M-60,96 L1140,96 L1140,110 L-60,110Z" fill="#000000" opacity={.5} />
    <path d="M-60,110 L90,110 L40,1520 L-60,1520Z" fill="url(#cbPil)" /><path d="M1140,110 L990,110 L1040,1520 L1140,1520Z" fill="url(#cbPil)" />
    <path d="M90,110 L990,110 L1040,1520 L40,1520Z" fill="none" stroke="#0a0a0c" strokeWidth={22} strokeLinejoin="round" />
    <path d="M-60,1500 Q540,1470 1140,1500 L1140,1980 L-60,1980Z" fill="url(#cbHood)" /><path d="M-60,1500 Q540,1470 1140,1500" stroke="#f0c070" strokeWidth={5} fill="none" opacity={.6} />
    {[[200, 1490, -8], [600, 1482, -14]].map(([x, y, r], i) => <g key={i} transform={`rotate(${r + Math.sin(t * 2) * 2} ${x} ${y})`}><rect x={x} y={y - 8} width={380} height={12} rx={6} fill="#101014" /><rect x={x + 30} y={y - 14} width={330} height={6} fill="#1e1e24" /></g>)}
    {/* зеркало справа */}<rect x={1010} y={300} width={70} height={190} rx={10} fill="#141418" /><rect x={1022} y={312} width={50} height={160} rx={6} fill="#2a3448" />
    <rect x={0} y={1620} width={1080} height={300} fill="#fff4d0" opacity={.1} style={{ filter: 'blur(40px)', mixBlendMode: 'screen' } as any} />
  </g></Frame2></AbsoluteFill>); };

// ── 24. ФАРЫ В ЛОБ: четверо застыли посреди дороги, свет заливает лица → белое ──
export const Freeze: React.FC<ShotP & { hideAlish?: boolean }> = ({ t, T, hideAlish }) => { const w = ease(t, .2, 2.6); const [sx, sy] = shake(t, 0, 2.6, 4 + w * 8);
  return (<AbsoluteFill><Frame2 bg="#05070e" id="fz"><g transform={`translate(${sx},${sy}) translate(540,900) scale(${1 + w * .12}) translate(-540,-900)`}>
    <g style={{ filter: 'blur(5px)' }}><Street3D id="freeze" t={t} fg={false}>
      {Array.from({ length: 10 }, (_, i) => <Walker key={i} c={PLATES.freeze.cam(0)} X={(hash(i) > .5 ? 1 : -1) * (920 + hash(i + 4) * 300)} Z={900 + hash(i + 2) * 4000} t={t} seed={i + 30} run={1} dir={hash(i) > .5 ? 1 : -1} />)}</Street3D></g>
    {/* свет фар падает на асфальт и спины-тени уходят назад */}<path d="M0,1920 L1080,1920 L700,1000 L380,1000Z" fill="#fff4d0" opacity={.12 + w * .1} style={{ filter: 'blur(30px)', mixBlendMode: 'screen' } as any} />
    {HEROES.map(([w2, X], i) => <ellipse key={'sh' + i} cx={540 + X * 2.4} cy={1640} rx={120} ry={30} fill="#000000" opacity={.5} />)}
    {HEROES.filter(([w2]) => !(hideAlish && w2 === 'alish')).map(([w2, X], i) => { const R2: Record<string, { e: any; lk: [number, number]; dy: number; a: any }> = {
        dias: { e: 'shock', lk: [0, -.1], dy: 0, a: [{ hand: [-60, 120], pose: 'open_palm', view: 'palm', hint: [-1, -.3] }, { hand: [96, 545], pose: 'relaxed' }] }, // заслоняется от света
        beka: { e: 'shock', lk: [.5, 0], dy: 30, a: [{ hand: [-130, 520], pose: 'fist', view: 'back', hint: [-1, .3] }, { hand: [230, 330], pose: 'open_palm', hint: [1, .1] }] },              // тянет Алихана за рукав
        alik: { e: 'worried', lk: [-.2, 0], dy: -20, a: [{ hand: [-150, 380], pose: 'open_palm', hint: [-1, .3] }, { hand: [150, 380], pose: 'open_palm', hint: [1, .3] }] }, // отшатнулся
        alish: { e: 'focus', lk: [-.3, .1], dy: 10, a: [{ hand: [-30, 300], pose: 'fist', hint: [-1, .5] }, { hand: [96, 545], pose: 'relaxed' }] } };       // Нурсултан: спокоен, прижал свёрток к груди
      const r = R2[w2]; return <Person key={w2} who={w2} x={540 + X * 2.4} y={640 + (i % 2) * 40 + r.dy} s={1.05} t={t} expr={r.e} talk={tk(w2, T)} seed={i + 1} look={r.lk} outfit={OUT(w2)} hx={w2 === 'alik' ? -.25 : 0}
        L={{ dark: lerp(.6, .05, w) }} rimId="rimWarm" arms={r.a} />; })}
    {/* v23: девочка, к которой они шли, — у ног Беки, держится за его руку */}<Person who="kid" x={470} y={1120} s={.66} t={t} expr="shock" seed={9} look={[0, -.1]} L={{ dark: lerp(.6, .05, w) }} rimId="rimWarm" arms={[{ hand: [-246, 200], pose: 'fist', hint: [-.3, 1] } /* держит Беку за руку: его кисть [-130,520] → экран 306,1250 (проверено кадром без девочки) */, { hand: [90, 545], pose: 'relaxed' }]} /* P0 (17.12): перед Бекой и ниже его рук: одна рука вниз, другой вцепилась в его штанину */ />
    {/* v7 (сценарий): фары горят и заполняют весь экран */}{/* v8: фары — блики у нижних краёв кадра (свет идёт от камеры), заливка растёт на всех сразу */}{[-1, 1].map(k => <circle key={k} cx={540 + k * lerp(420, 600, w)} cy={lerp(1820, 1700, w)} r={lerp(120, 700, w * w)} fill="#fff8e6" opacity={.6 + w * .4} style={{ filter: `blur(${30 + w * 50}px)`, mixBlendMode: 'screen' } as any} />)}
    <rect width={1080} height={1920} fill="#fff4dc" opacity={.08 + w * .22} style={{ mixBlendMode: 'soft-light' } as any} />
    <rect width={1080} height={1920} fill="#fffaf0" opacity={Math.pow(w, 2.2) * .38} /* 2026-12-17: не выбеливать до пустоты */ style={{ mixBlendMode: 'screen' } as any} />
  </g></Frame2><Pulse t={t} bpm={170} o={.6} /></AbsoluteFill>); };

// ── 25. БЕЛОЕ: секунда тишины (ветер), шёпот «Он не тормозил» ──
export const White: React.FC<ShotP> = ({ t }) => (<AbsoluteFill style={{ background: '#fffdf6' }}><AbsoluteFill style={{ background: '#fff', opacity: .5 + .5 * Math.sin(t * 3) }} /></AbsoluteFill>);

// ── 26. ТИТР «КТО ЗА РУЛЁМ?» (v8: не повторяет реплику Беки) (язык с.1: красный Unbounded, буквы на ударе) ──
export const End2: React.FC<ShotP & { cta?: number }> = ({ t, cta = 0 }) => { const s1 = t < .1 ? 0 : 1; const sc = t < .1 ? 2 : lerp(1.5, 1, clamp((t - .1) / .08)); const k = Math.max(0, 1 - (t - .1) * 4);
  const lights = 1 - ease(t, .3, 2.2);
  return (<AbsoluteFill style={{ background: '#000' }}><svg width={1080} height={1920}>
    {[-1, 1].map(s => <circle key={s} cx={540 + s * 230} cy={1250} r={140} fill="#fff6dc" opacity={lights * .7} style={{ filter: 'blur(40px)' }} />)}
    <g transform={`translate(${Math.sin(t * 90) * 14 * k},0) translate(540,${lerp(860, 205, cta)}) scale(${lerp(1, .4, cta)}) translate(-540,-860)`}>
      <g style={{ filter: `drop-shadow(0 0 ${20 + k * 40}px rgba(229,56,59,.8))` }} opacity={s1}>
        <text x={540} y={700} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={112} fill="#e5383b" transform={`translate(540,640) scale(${sc}) translate(-540,-640)`}>КТО ЗА</text>
        <text x={540} y={880} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={112} fill="#e5383b" transform={`translate(540,820) scale(${sc}) translate(-540,-820)`}>РУЛЁМ?</text></g>
      {/* следы шин под буквами */}<path d="M200,940 Q540,925 880,960" stroke="#e5383b" strokeWidth={6} opacity={.5 * s1} fill="none" strokeDasharray="22 14" />
    </g>
    <text x={540} y={1800} textAnchor="middle" fontFamily="Unb" fontWeight={800} fontSize={54} fill="#f4f1ea" letterSpacing={4} opacity={cta ? 0 : win(t, 1.2, 9)}>ЧАСТЬ 3 →</text>
  </svg><Pulse t={t} bpm={150} o={.6} /></AbsoluteFill>); };
// CTA (v5): как доска дела с.1 — титр уезжает вверх, ночная улица становится доской: фото самосвала, улики, переписка, красные нитки; бирки без «влево / вправо»
const CTA2 = [{ at: .1, y: 330, ic: '♥', big: 'ЛАЙК', small: 'если ждёшь часть 3', stamp: 'ЖДУ', col: '#d62a4a' },
  { at: .55, y: 820, ic: '💬', big: 'КОММЕНТ', small: 'что прячет Нурсултан?', stamp: 'ВЕРСИЯ?', col: '#b3261e' },
  { at: 1.0, y: 1310, ic: '🔔', big: 'ПОДПИСКА', small: 'чтобы не пропустить', stamp: '+1', col: '#2a5ab3' }];
const Paper: React.FC<{ lines: string[]; red?: string }> = ({ lines, red }) => (<div style={{ background: 'linear-gradient(170deg,#f2ecdc,#ddd2b8)', padding: '14px 18px', fontFamily: 'JBM', fontWeight: 800, fontSize: 32, color: '#2a1d10', lineHeight: 1.2 }}>
  {lines.map((l, i) => <div key={i}>{l}</div>)}{red && <div style={{ marginTop: 6, color: '#b3261e', fontSize: 25 }}>{red}</div>}</div>);
export const Cta2: React.FC<ShotP> = ({ t, T, dur }) => { const L = .35, tt = t - L, k = ease(t, 0, L + .1);
  const thread = (x1: number, y1: number, x2: number, y2: number, at: number) => { const q = ease(tt, at, at + .4); return <line x1={x1} y1={y1} x2={lerp(x1, x2, q)} y2={lerp(y1, y2, q)} stroke="#c3141e" strokeWidth={4} opacity={.85} />; };
  return (<AbsoluteFill style={{ background: '#000' }}><End2 t={2.4 + t} T={T} dur={dur} cta={k} />
    <AbsoluteFill style={{ background: 'rgba(0,0,0,.38)', opacity: k }} />
    {tt > -.2 && <>
      <Note x={40} y={60} r={-6} w={260} t={tt} at={.8}><div style={{ background: '#e8e4da', padding: '12px 12px 44px' }}>
        <svg viewBox="0 0 1080 920" width={236} height={200} style={{ display: 'block', background: '#0c1430' }}><FDefs /><g transform="translate(540,860) scale(1.1)"><TruckFront2D t={0} /></g></svg>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontFamily: 'JBM', fontWeight: 800, fontSize: 22, color: '#2a1d10' }}>НАЗАРБАЕВА · 20:42</div></div></Note>
      <Note x={610} y={600} r={4} w={400} t={tt} at={.4}><Paper lines={['Нурсултан:', 'грязь, спешка']} red="не домой. почему?" /></Note>
      <Note x={60} y={1085} r={-4} w={420} t={tt} at={.65}><Paper lines={['В кармане —', 'свёрток.']} red="что внутри?" /></Note>
      <Note x={70} y={1580} r={-3} w={420} t={tt} at={.9}><Paper lines={['Самосвал:', 'фары горят']} red="но не тормозит" /></Note>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{thread(810, 600, 270, 1085, .7)}{thread(270, 1085, 280, 1580, .95)}{thread(810, 600, 170, 60, 1.15)}</svg>
      <Spot t={tt} /><CtaTags t={tt} foc={focus(tt)} pin items={CTA2 as any} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1760, textAlign: 'center', fontFamily: 'Unb', fontWeight: 800, fontSize: 36, color: '#e5383b', letterSpacing: 6, opacity: win(tt, 3.3, 3.6), textShadow: '0 0 18px rgba(0,0,0,.9)' }}>БЛЭКАУТ · ЧАСТЬ 3 СКОРО</div></>}
  </AbsoluteFill>); };
