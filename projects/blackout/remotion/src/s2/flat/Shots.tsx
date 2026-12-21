// с.2 в 2D: уличные планы (сценарий ep2-scenario-v10.md, сцены 3–8). Камера Cam2 — наезды/панорамы/ручная тряска; герои всегда при деле.
import { Moon } from './moon';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { RigDefs, Person } from '../../s1/rig';
import { ShotP } from '../common2';
import { VO_AT } from '../timeline.mjs';
import { tk } from '../common2';
import { ease, lerp, clamp, handheld, shake, hash } from '../kit';
import { Foot } from '../../probe';
import { FgTrunk, Haze, Layer, Cam2, FDefs, Sky, Alatau, Block, Palace, Tree, Pave, Aryk, Curb, Road, Lamp, TLight, Stop, AddrSign, Car, Crowd, Fig, Dog, Cat, Pigeons, Flashers, Trolleybus, Wires, Plaque } from './street';
import { AbayBack, RoadLayer, NearWalk, YardSet, ABAY, CarSpec } from './sets';

const vo = (id: string, T: number, t: number) => VO_AT(id) - (T - t); // время реплики внутри плана
// кадр: svg 1080×1920, ручная камера, свет телефонов поверх
const Shot: React.FC<{ t: number; id: string; hh?: number; sh?: [number, number]; children: React.ReactNode; tint?: string }> = ({ t, id, hh = 3, sh = [0, 0], children, tint }) => { const [hx, hy, hr] = handheld(t, hh, id);
  return <AbsoluteFill style={{ background: '#05070d' }}><svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ overflow: 'hidden' }}><RigDefs /><FDefs />
    <g transform={`translate(${hx + sh[0]},${hy + sh[1]}) rotate(${hr} 540 960)`}>{children}</g>
    {tint && <rect width={1080} height={1920} fill={tint} style={{ mixBlendMode: 'soft-light' } as any} />}
  </svg></AbsoluteFill>; };
const JET = (t: number, t0: number, y = 260) => { const k = (t - t0) / 1.4; if (k < -.1 || k > 1.2) return null; const x = lerp(-300, 1400, k);
  return <g><path d={`M${x - 900},${y + 60} L${x},${y} L${x - 900},${y + 20}Z`} fill="#ffd8a0" opacity={.25} style={{ filter: 'blur(6px)' }} />
    <path d={`M${x},${y} l-70,-10 l-30,-34 l-14,0 l12,36 l-60,2 l-26,-18 l-10,0 l8,22 l-8,22 l10,0 l26,-18 l60,2 l-12,36 l14,0 l30,-34z`} fill="#0c0e16" /><circle cx={x - 120} cy={y + 4} r={40} fill="url(#fWarm)" /></g>; };

// пятно света фонарика/фар на асфальте
const Pool: React.FC<{ x: number; y: number; w?: number; c?: string; o?: number }> = ({ x, y, w = 260, c = 'fCold', o = .45 }) => <ellipse cx={x} cy={y} rx={w} ry={w * .2} fill={`url(#${c})`} opacity={o} style={{ mixBlendMode: 'screen' } as any} />;
const STOPPED: CarSpec[] = [{ x0: 80, v: 0, lane: 4, col: '#d8d8dc' }, { x0: 620, v: 0, lane: 4, kind: 'suv', col: '#1e2028' }, { x0: 1150, v: 0, lane: 5, col: '#7a7e88' }, { x0: 300, v: 0, lane: 1, kind: 'taxi', col: '#e8e8ec' }, { x0: 900, v: 0, lane: 2, col: '#8a2a2a' }, { x0: -200, v: 0, lane: 5, col: '#2a3e6a' }];
// проспект Абая целиком: дальний тротуар с людьми, дорога, ближний тротуар; blur — глубина резкости за героями среднего плана
export const AbayAll: React.FC<{ t: number; cam: Cam2; cars?: CarSpec[]; blur?: number; stop?: { x: number; broke: number }; sign?: any; crowd?: number; zebra?: [number, number]; tl?: number[]; trees?: number[]; behindStop?: React.ReactNode; behindTrees?: React.ReactNode }> =
  ({ t, cam, cars = STOPPED, blur = 0, stop, sign, crowd = 9, zebra, tl, trees, behindStop, behindTrees }) => <g style={blur ? { filter: `blur(${blur}px)` } : undefined}>
  <AbayBack t={t} cam={cam} />
  <Layer cam={cam} p={.42}><Crowd y0={996} y1={1008} n={12} t={t} s0={.085} s1={.095} seed={30} dark={.85} /></Layer>
  <RoadLayer t={t} cam={cam} cars={cars} zebra={zebra} tl={tl} />
  {behindTrees}
  <NearWalk t={t} cam={cam} sign={sign} trees={trees} />
  {/* остановка (земля 1440) — между теми, кто за ней, и теми, кто перед ней (framecheck СЛОЙ 2026-12-15) */}
  {crowd > 0 && <Layer cam={cam} p={1}><Crowd y0={1370} y1={1432} n={Math.ceil(crowd * .55)} t={t} s0={.2} s1={.225} seed={7} /></Layer>}
  {behindStop}
  {stop && <Layer cam={cam} p={1}><Stop x={stop.x} base={1440} s={1} broke={stop.broke} t={t} /></Layer>}
  {crowd > 0 && <Layer cam={cam} p={1}><Crowd y0={1448} y1={1490} n={Math.floor(crowd * .45)} t={t} s0={.23} s1={.25} seed={8} /></Layer>}
</g>;
// передний план — в координатах кадра, параллакс сильнее ближнего слоя. Слои (2026-12-14, «слои проверять»): дети сортируются по точке пола
// (y у Fig/Car, base у столбов, zy у обёрток Z) — кто ниже в кадре, тот ближе и рисуется позже; пятно света — под ногами.
export const Z: React.FC<{ zy: number; children: React.ReactNode }> = ({ children }) => <>{children}</>;
const zKey = (c: any): number => { const p = c?.props; if (!p) return -1e9; if (c.type === Pool) return p.y - 400; if (c.type === FgTrunk) return 1e9; return p.zy ?? p.y ?? p.base ?? -1e9; };
const Fore: React.FC<{ cam: Cam2; children: React.ReactNode; k?: number }> = ({ cam, children, k = 1.3 }) => { const list = React.Children.toArray(children).map((c, i) => ({ c, i, z: zKey(c) })).sort((a, b) => a.z - b.z || a.i - b.i);
  return <g transform={`translate(${-(cam.x ?? 0) * k},0)`}>{list.map(x => x.c)}</g>; };
const Leaves: React.FC<{ t: number; n?: number }> = ({ t, n = 10 }) => <g>{Array.from({ length: n }, (_, i) => { const y = ((i * 211 + t * (90 + i * 13)) % 2100) - 100, x = (i * 397 + Math.sin(t + i) * 60) % 1080;
  return <path key={i} d={`M${x},${y} q10,-14 22,0 q-10,10 -22,0z`} fill={['#a8822e', '#8a6a2a'][i % 2]} opacity={.7} transform={`rotate(${t * 120 + i * 40} ${x + 11} ${y})`} />; })}</g>;

// ── ВЫХОД ИЗ ПОДЪЕЗДА (facade2): четверо выходят из тёмного подъезда и идут к камере (растут) ──
export const Exit2: React.FC<ShotP> = ({ t }) => { const cam: Cam2 = { x: lerp(-20, 20, t / 2), z: 1.12, y: 40 };
  return <Shot t={t} id="ex"><YardSet t={t} cam={cam} door={1} />
    <Fore cam={cam} k={1}>{(['alik', 'dias', 'beka', 'alish'] as const).map((w, i) => { const k = clamp(t / 2 + .25 - i * .14); const x = 540 + lerp(0, -330 + i * 210, k), y = lerp(1250, 1700 + (i % 2) * 60, k * k), s = lerp(.24, .5, k * k);
      return k > 0 ? <g key={w}>{w === 'alik' && <Pool x={x + 120} y={y + 40} w={300} o={.55} />}<Fig who={w} x={x} y={y} s={s} t={t} walk={1} torch={w === 'alik' ? 1 : 0} phone={w === 'beka' ? 1 : 0} outfit={undefined} seed={i} look={[w === 'alish' ? -.5 : .1, 0]} /></g> : null; }).reverse()}</Fore>
    <FgTrunk x={30} w={150} />
    <Leaves t={t} n={6} />
  </Shot>; };
// ── РЁВ НАД ДВОРОМ (yard): герои спиной к нам, задирают головы — над крышей проходит самолёт ──
export const Yard2: React.FC<ShotP> = ({ t, T }) => { const roar = vo('n5', T, t) - .4; const [sx, sy] = shake(t, roar + .3, 1.2, 12); const cam: Cam2 = { z: lerp(1.0, 1.06, t / 3.7), y: lerp(-80, -200, ease(t, roar, roar + 1)) };
  const up = ease(t, roar, roar + .5);
  return <Shot t={t} id="yd" sh={[sx, sy]}><YardSet t={t} cam={cam} />
    <Layer cam={cam} p={.12}>{JET(t, roar)}</Layer>
    <Fore cam={cam}>{(['beka', 'alik', 'dias', 'alish'] as const).map((w, i) => <Fig key={w} who={w} x={150 + i * 260} y={2020 + (i % 2) * 50} s={.78} t={t} back look={[0, lerp(0, -.8, up)]} torch={w === 'alik' ? 1 : 0} outfit={undefined} seed={i} dark={.8}
      arms={w === 'beka' && up > .5 ? [{ hand: [-60, 120], pose: 'open_palm', hint: [-1, .5] }, { hand: [96, 545], pose: 'relaxed' }] : undefined} />)}</Fore>
  </Shot>; };

// ── АБАЯ: рёв, стекло остановки лопается, толпу выдавливает на дорогу, машины визжат и встают ──
const CARS_JET: CarSpec[] = [{ x0: -400, v: 300, lane: 4, col: '#d8d8dc', stop: 380, brakeAt: .55 }, { x0: -900, v: 320, lane: 5, kind: 'suv', col: '#1e2028', stop: -60, brakeAt: .6 },
  { x0: 1300, v: -280, lane: 1, kind: 'taxi', col: '#e8e8ec', stop: 700, brakeAt: .7 }, { x0: 1700, v: -300, lane: 2, col: '#8a2a2a', stop: 1150, brakeAt: .8 }, { x0: 600, v: 260, lane: 3, col: '#7a7e88', stop: 980, brakeAt: .5 }];
export const Jet3: React.FC<ShotP> = ({ t }) => { const [sx, sy] = shake(t, .25, 1.4, 16); const cam: Cam2 = { x: lerp(-40, 40, t / 2.6), z: lerp(1.0, 1.06, t / 2.6), y: -60 }; const surge = ease(t, .5, 1.6);
  return <Shot t={t} id="jt" sh={[sx, sy]}><AbayAll t={t} cam={cam} cars={CARS_JET} crowd={0} stop={{ x: 600, broke: ease(t, .35, 1.2) }} sign={{ x: 30, kz: 'Абай даңғылы', ru: 'проспект Абая' }}
      behindTrees={<Layer cam={cam} p={1}><g transform={`translate(0,${-surge * 300})`}><Crowd y0={1380} y1={1430} n={8} t={t * 2} s0={.19} s1={.23} seed={5} surge={surge} keepY={y => y - surge * 300 < 1330} /></g></Layer>}
      behindStop={<Layer cam={cam} p={1}><g transform={`translate(0,${-surge * 300})`}><Crowd y0={1380} y1={1430} n={8} t={t * 2} s0={.19} s1={.23} seed={5} surge={surge} keepY={y => y - surge * 300 >= 1330} /></g></Layer>} />{/* убегают: кто пересёк линию деревьев (1330) — за деревьями, остальные — перед */}
    <Layer cam={cam} p={.12}>{JET(t, -.2, 300)}</Layer>
    <Layer cam={cam} p={1}>
      <Crowd y0={1480} y1={1640} n={9} t={t} s0={.26} s1={.33} seed={11} skip={x => x > 560 && x < 1060} /></Layer>
    <FgTrunk x={1060} kind="post" w={90} /><Fore cam={cam}><Crowd y0={1760} y1={1960} n={6} t={t * 1.6} s0={.5} s1={.62} seed={17} surge={surge * .3} dark={.85} /></Fore>
  </Shot>; };
// герои вжаты в стену павильона: Диас прикрывает голову Беке, Алихан присел, Нурсултан стоит и смотрит в небо
export const Duck3: React.FC<ShotP> = ({ t }) => { const [sx, sy] = shake(t, 0, 1.2, 10); const cam: Cam2 = { x: 180, z: 1.6, y: 300 };
  return <Shot t={t} id="dk" sh={[sx, sy]}><AbayAll t={t} cam={cam} cars={CARS_JET} blur={3} stop={{ x: 600, broke: 1 }} crowd={6} />
    <Fore cam={cam} k={.4}>
      <Pool x={300} y={1960} w={380} o={.5} />
      <Fig who="alik" x={250} y={1980} s={.62} t={t} pose="crouch" expr="shock" look={[.3, -.4]} torch={1} seed={1} />
      <Fig who="beka" x={480} y={2060} s={.78} t={t} expr="shock" look={[-.2, .3]} lean={-10} seed={2} arms={[{ hand: [-40, 60], pose: 'fist', hint: [-1, .3] }, { hand: [40, 60], pose: 'fist', hint: [1, .3] }]} />
      <Fig who="dias" x={640} y={2080} s={.8} t={t} expr="shock" lean={-14} look={[-.5, .2]} seed={3} arms={[{ hand: [-190, 0], pose: 'open_palm', view: 'back', hint: [-1, -.5] }, { hand: [96, 545], pose: 'relaxed' }]} />
      <Fig who="alish" x={900} y={2040} s={.8} t={t} expr="focus" look={[0, -.85]} seed={4} arms={[{ hand: [-30, 330], pose: 'fist', hint: [-1, .5] }, { hand: [96, 545], pose: 'relaxed' }]} />
      {Array.from({ length: 22 }, (_, i) => { const k = (t * 1.3 + i / 22) % 1; return <path key={i} d={`M${120 + (i * 53) % 860},${700 + k * 1100} l10,-16 l10,18z`} fill="#bcd0f0" opacity={.7 * (1 - k)} />; })}</Fore>
  </Shot>; };

// ── ХАОС НА АБАЯ ──
// собаки лают на толпу, голуби срываются с козырька дворца
export const Dogs3: React.FC<ShotP> = ({ t }) => { const cam: Cam2 = { x: lerp(-160, -60, t / 2.4), z: 1.3, y: 120 };
  return <Shot t={t} id="dg"><AbayAll t={t} cam={cam} crowd={10} />
    <Layer cam={cam} p={.42}><Pigeons t={t} t0={.4} x={420} y={930} n={14} s={.9} /></Layer>
    <Fore cam={cam}><Pool x={600} y={1800} w={420} o={.35} c="fWarm" />
      <Dog x={300} y={1830} s={1.5} t={t} bark={1} col="#8a6a44" /><Dog x={760} y={1900} s={1.25} t={t + .3} bark={1} col="#d8d0c0" dir={-1} />
      <Fig who="c3" x={560} y={1690} s={.42} t={t} m="scared" yaw={-30} seed={9} /><FgTrunk x={1180} kind="branch" w={60} blur={6} /><Fig who="g5" x={980} y={1720} s={.44} t={t} walk={1} phone={-1} seed={10} /></Fore>
  </Shot>; };
// кошка путается под ногами у Алихана: спотыкается, удерживается
export const Cats3: React.FC<ShotP> = ({ t }) => { const trip = ease(t, .5, .8), back = ease(t, .9, 1.4); const cam: Cam2 = { x: lerp(-40, 40, t / 2), z: 1.5, y: 260 };
  return <Shot t={t} id="ct"><AbayAll t={t} cam={cam} blur={3} />
    <Fore cam={cam}><Pool x={600} y={1950} w={360} o={.55} />
      <Fig who="dias" x={230} y={2000} s={.72} t={t} walk={1} seed={2} look={[.5, .2]} />
      <Fig who="alik" x={620} y={2040} s={.78} t={t} walk={1 - trip * .8} torch={1} lean={trip * 22 - back * 20} expr={trip > .5 && back < .8 ? 'shock' : 'focus'} look={[0, .5]} seed={1} />
      <Cat x={lerp(420, 860, t / 2)} y={1960} s={1.5} t={t} /></Fore>
  </Shot>; };
// бегущий мужчина, плачущий мальчик, Бека садится к нему — светит телефоном вверх, мать выхватывает сына
export const Runner3: React.FC<ShotP> = ({ t, T }) => { const d9 = vo('d9', T, t), b6 = vo('b6', T, t); const crouch = t > d9 - .2; const mom = ease(t, b6 + .4, b6 + 1.0);
  const cam: Cam2 = { x: lerp(60, 0, ease(t, 0, 1)), z: lerp(1.5, 1.6, ease(t, d9, d9 + 1.5)), y: 260 };
  return <Shot t={t} id="rn"><AbayAll t={t} cam={cam} blur={3} />
    <Fore cam={cam}>
      <Fig who="c1" x={lerp(-200, 1300, t / 1.3)} y={1760} s={.5} t={t} walk={1} run look={[-.6, 0]} seed={3} />
      <Fig who="dias" x={170} y={2080} s={.8} t={t} expr="annoyed" talk={tk('dias', T)} look={[.5, 0]} seed={6} />
      {crouch && <Pool x={560} y={1960} w={300} o={.5} />}
      <Fig who="kid" x={660} y={1960} s={.56} t={t} expr="sad" talk={tk('kid', T)} look={[-.2, .2]} seed={4} arms={[{ hand: [-30, 300], pose: 'fist', hint: [-1, .6] }, { hand: [30, 300], pose: 'fist', hint: [1, .6] }]} />
      <Fig who="beka" x={crouch ? 470 : lerp(330, 470, clamp(t / Math.max(.1, d9)))} y={2000} s={.74} t={t} pose={crouch ? 'crouch' : undefined} walk={crouch ? 0 : 1} expr="worried" talk={tk('beka', T)} look={[.5, .2]} seed={5}
        arms={crouch ? [{ hand: [140, 240], pose: 'open_palm', hint: [1, .3] }, { hand: [-90, -300], pose: 'phone_grip', item: 'phone', itemOn: 1, hint: [-1, .2], glow: '#dff0ff' }] : undefined} torch={crouch ? 1 : 0} />
      {mom > 0 && <Fig who="mama" x={lerp(1250, 830, mom)} y={1990} s={.72} t={t} walk={mom < 1 ? 1 : 0} run expr="sad" look={[-.5, .2]} seed={7} arms={mom >= 1 ? [{ hand: [-200, 330], pose: 'open_palm', hint: [-1, .3] }, { hand: [-90, 420], pose: 'open_palm', hint: [1, .3] }] : undefined} />}
    </Fore></Shot>; };
// супермаркет: работники в фартуках выходят с фонариками; витрина тёмная, вывеска не горит
export const Shop3: React.FC<ShotP> = ({ t }) => { const cam: Cam2 = { x: lerp(-30, 30, t / 2.2), z: lerp(1.05, 1.1, t / 2.2), y: -80 };
  return <Shot t={t} id="sp"><Layer cam={cam} p={.08}><Sky t={t} /></Layer>
    <Layer cam={cam} p={.18}><Alatau y={900} s={.9} /></Layer>
    <Layer cam={cam} p={.45}><Block x={-560} base={1180} w={760} fl={9} col="#8a8478" seed={33} t={t} /><Block x={880} base={1180} w={760} fl={9} col="#9a8a78" seed={34} t={t} /><Haze y0={700} y1={1180} o={.5} /></Layer>
    <Layer cam={cam} p={.6}><Block x={170} base={1420} w={740} fl={4} col="#a89a8a" seed={31} t={t} fh={210} shops={[{ l1: 'СУПЕРМАРКЕТ', l2: 'тәулік бойы · 24/7', bg: '#7a1e22' }, { l1: 'ГАЛАНТЕРЕЯ', l2: 'кілт · аяқ киім жөндеу', bg: '#2a4a3a' }]} />
      {[100, 980].map((x, i) => <Tree key={i} x={x} base={1424} s={.9} t={t} seed={35 + i} />)}<Haze y0={1000} y1={1424} o={.3} /></Layer>
    <Layer cam={cam} p={1}><Pave y0={1420} y1={2400} /></Layer>
    <Fore cam={cam}>{(['clerk', 'waiter', 'g6'] as const).map((w, i) => { const k = clamp(t * .9 - i * .22); const x = 300 + i * 220 + k * 60, y = lerp(1420, 1760 + i * 40, k);
      return <g key={w}><Pool x={x + 40} y={y + 60} w={260} o={.5} /><Fig who={w} x={x} y={y} s={lerp(.32, .55, k)} t={t} walk={k < 1 ? 1 : .2} torch={1} look={[.3, -.2]} seed={i + 11} expr="worried" /></g>; }).reverse()}
      <Fig who="beka" x={940} y={2140} s={.86} t={t} back look={[-.4, 0]} seed={3} dark={.85} /><FgTrunk x={-10} kind="post" w={80} /></Fore></Shot>; };
// люлька мойщиков застряла на высотке, крик сверху; Алихан светит вверх и разводит руками
// 2026-12-15 v14: стеклянная высотка снизу вверх (вертикали сходятся), фасад — витраж: стойки, тёмные межэтажные пояса, отражения;
// люлька — металлическая платформа с перилами на двух тросах от крана (BMU) на крыше; без надписей
const TW = { k: 11, yv: -1700, Y0: 2050, xv: 540 };
const tf = (i: number) => TW.k / (TW.k + i); const ty = (i: number) => TW.yv + (TW.Y0 - TW.yv) * tf(i); const tx = (x: number, i: number) => TW.xv + (x - TW.xv) * tf(i);
const Tower: React.FC<{ t: number }> = ({ t }) => { const F = 34, xs = [-60, 130, 320, 540, 760, 950, 1140];
  const P = (x: number, i: number) => `${tx(x, i)},${ty(i)}`;
  return <g>
    <path d={`M${P(-60, 0)} L${P(-60, F)} L${P(1140, F)} L${P(1140, 0)}Z`} fill="#141c30" />
    {Array.from({ length: F }, (_, i) => { const lit = hash(i * 7.3) > .93;
      return <g key={i}>{xs.slice(0, -1).map((x, j) => { const r = hash(i * 13 + j * 3.1); const x2 = xs[j + 1];
        const d = `M${P(x, i + .22)} L${P(x, i + 1)} L${P(x2, i + 1)} L${P(x2, i + .22)}Z`;
        return <g key={j}><path d={d} fill={lit && j === 2 ? '#3a3020' : `hsl(${222 + r * 10},${30 + r * 15}%,${10 + r * 9 + (j === 4 ? 6 : 0)}%)`} />
          {r > .8 && <path d={d} fill="#8aa0d0" opacity={.12} />}</g>; })}
        <path d={`M${P(-60, i)} L${P(-60, i + .22)} L${P(1140, i + .22)} L${P(1140, i)}Z`} fill="#2a3044" /></g>; })}
    {/* отражение луны и соседних башен в стекле — диагональные полосы */}
    <path d={`M${P(320, 3)} L${P(540, 3)} L${P(760, 18)} L${P(540, 18)}Z`} fill="#c8d8ff" opacity={.07} /><path d={`M${P(760, 8)} L${P(860, 8)} L${P(1000, 22)} L${P(900, 22)}Z`} fill="#c8d8ff" opacity={.05} />
    {xs.map(x => <line key={x} x1={tx(x, 0)} y1={ty(0)} x2={tx(x, F)} y2={ty(F)} stroke="#5a6478" strokeWidth={5} />)}
    {/* кран для люльки на крыше */}
    <path d={`M${tx(300, F)},${ty(F)} L${tx(300, F)},${ty(F) - 40} L${tx(780, F)},${ty(F) - 40}`} stroke="#3a3e48" strokeWidth={10} fill="none" />
    <rect x={tx(-60, F)} y={ty(F) - 14} width={tx(1140, F) - tx(-60, F)} height={14} fill="#0c1020" />
  </g>; };
export const Cradle3: React.FC<ShotP> = ({ t }) => { const k = ease(t, 0, 2.2); const ty0 = lerp(-400, 230, k); const sw = Math.sin(t * 2.3) * 2.5; const fl = 7.3;
  const gy = ty(fl), gx = 540, gs = tf(fl) * 1.15;
  return <Shot t={t} id="cr"><g transform={`translate(0,${ty0})`}>
    <Sky t={t} h={2600} />
    {/* соседняя башня слева — дальше, темнее */}
    <path d={`M-200,${TW.Y0} L${tx(-200, 22) - 380},${ty(22)} L${tx(80, 22) - 300},${ty(22)} L120,${TW.Y0}Z`} fill="#10162a" />
    {Array.from({ length: 20 }, (_, i) => <line key={i} x1={-200} y1={ty(i)} x2={120} y2={ty(i)} stroke="#1c2438" strokeWidth={6} />)}
    <Tower t={t} />
    <g transform={`translate(${gx},${gy}) rotate(${sw}, 0, ${ty(34) - gy}) scale(${gs})`}>
      {[-260, 260].map(d => <line key={d} x1={d} y1={-70} x2={d * .5} y2={(ty(34) - 40 - gy) / gs} stroke="#20242c" strokeWidth={4 / gs} />)}
      <Fig who="wash" x={-110} y={-6} s={.3} t={t} m="wave" seed={2} /><Fig who="g2" x={110} y={-6} s={.3} t={t} m="wave_hi" seed={3} talk torch={1} />
      {/* платформа: перила, сетка, пол */}
      <rect x={-290} y={-150} width={580} height={10} fill="#9aa0aa" /><rect x={-290} y={-90} width={580} height={8} fill="#8a909a" />
      {[-290, -145, 0, 145, 282].map(x => <rect key={x} x={x} y={-150} width={8} height={160} fill="#8a909a" />)}
      <rect x={-296} y={-40} width={592} height={56} fill="#6a707a" /><rect x={-296} y={-40} width={592} height={10} fill="#b8bec8" />
      <rect x={-296} y={16} width={592} height={12} fill="#2a2e36" />{[-250, 250].map(x => <rect key={x} x={x - 20} y={-70} width={40} height={40} rx={6} fill="#c84a20" />)}
      <ellipse cx={0} cy={40} rx={300} ry={10} fill="#000" opacity={.25} /></g>
    <circle cx={gx + 110 * gs} cy={gy - 160 * gs} r={180} fill="url(#fCold)" opacity={.5} style={{ mixBlendMode: 'screen' } as any} />
    <rect x={-100} y={1860} width={1280} height={900} fill="#1a1c22" /><Pave y0={1900} y1={2700} />
    <Haze y0={1300} y1={1910} o={.35} /></g>
    <Fore cam={{ z: 1 }}><g transform={`translate(0,${ty0 * .3})`}><Fig who="c3" x={560} y={2300} s={.9} t={t} back torch={1} look={[0, -.9]} seed={1} dark={.85} arms={t > 1.4 ? [{ hand: [-260, 260], pose: 'open_palm', hint: [-1, .2] }, { hand: [260, 260], pose: 'open_palm', hint: [1, .2] }] : undefined} /></g>
      <FgTrunk x={60} kind="branch" w={120} /></Fore></Shot>; };
// туристы с рюкзаками — средний план; Алихан на ходу отвечает
const Backpack: React.FC<{ x: number; y: number; s: number; c: string }> = ({ x, y, s, c }) => <g transform={`translate(${x},${y}) scale(${s})`}><rect x={-90} y={-160} width={180} height={300} rx={40} fill={c} /><rect x={-70} y={30} width={140} height={80} rx={20} fill="#000" opacity={.2} /><rect x={-100} y={-170} width={200} height={40} rx={20} fill="#2a2a30" /></g>;
export const Tour3: React.FC<ShotP> = ({ t, T }) => { const a6 = vo('a6', T, t); const cam: Cam2 = { x: lerp(60, -40, ease(t, a6 - .5, a6 + .5)), z: 1.6, y: 300 };
  return <Shot t={t} id="tr"><AbayAll t={t} cam={cam} blur={3} />
    <Fore cam={cam}>
      <Backpack x={600} y={1300} s={.9} c="#c84a2a" /><Fig who="tour1" x={620} y={2080} s={.78} t={t} talk={tk('tour1', T)} expr="worried" look={[-.45, 0]} seed={1} phone={1} />
      <Backpack x={900} y={1320} s={.85} c="#2a6a8a" /><Fig who="tour2" x={900} y={2060} s={.74} t={t} expr="worried" look={[-.35, -.1]} m="shrug" yaw={-30} seed={2} />
      <FgTrunk x={1090} w={170} /><Fig who="alik" x={200} y={2140} s={.86} t={t} talk={tk('alik', T)} walk={t > a6 + 1 ? 1 : 0} torch={1} look={[.5, 0]} expr="focus" seed={3} /></Fore></Shot>; };
// троллейбус: штанги упали и искрят; кондуктор гонится за безбилетником; Бека невольно смеётся
export const Trolley3: React.FC<ShotP> = ({ t, T }) => { const cd = vo('cd', T, t); const cam: Cam2 = { x: lerp(-80, 80, t / 5), z: 1.2, y: 80 };
  return <Shot t={t} id="tb"><AbayBack t={t} cam={cam} />
    <Layer cam={cam} p={.7}><Curb y={ABAY.road0 - 20} /><Road y0={ABAY.road0} y1={ABAY.road1} median /><Trolleybus x={420} y={1270} s={.62} t={t} down={1} /><Wires y={880} /></Layer>
    <NearWalk t={t} cam={cam} stop={{ x: 760, broke: 0 }} />
    <Layer cam={cam} p={1}><Fig who="thief" x={lerp(150, 1250, clamp((t - .3) / 3))} y={1560} s={.32} t={t} walk={1} run look={[-.6, 0]} seed={4} />
      <Fig who="cond" x={lerp(0, 1050, clamp((t - .6) / 3.4))} y={1590} s={.33} t={t} walk={1} run talk={tk('cond', T)} expr="annoyed" seed={5} arms={[{ hand: [-80, 300], pose: 'fist', hint: [-1, .4] }, { hand: [220, 40], pose: 'point_side', hint: [1, -.2] }]} /></Layer>
    <Fore cam={cam}><Fig who="beka" x={300} y={2100} s={.78} t={t} m={t > cd + 1 ? 'laugh' : undefined} yaw={30} look={[.5, 0]} seed={6} dark={.8} />
      <Fig who="dias" x={80} y={2160} s={.82} t={t} look={[.6, 0]} seed={7} dark={.85} /></Fore></Shot>; };
// быстрая тройка: терминал, чайник, арбуз
export const Term3: React.FC<ShotP> = ({ t }) => { const tap = [.25, 1.05, 1.85].some(a => t > a && t < a + .2); const cam: Cam2 = { z: lerp(1, 1.05, t / 2) };
  return <Shot t={t} id="tm"><Layer cam={cam} p={.5}><rect x={-200} y={-200} width={1480} height={2400} fill="#15161e" />
      {Array.from({ length: 5 }, (_, r0) => <g key={r0}><rect x={60} y={300 + r0 * 190} width={960} height={14} fill="#4a3a2a" />{Array.from({ length: 12 }, (_, k) => <rect key={k} x={80 + k * 78} y={300 + r0 * 190 - 40 - ((k * 7 + r0) % 4) * 14} width={60} height={40 + ((k * 7 + r0) % 4) * 14} rx={4} fill={['#7a2a2a', '#2a5a7a', '#c8a030', '#3a6a3a', '#d8d0c0'][(k + r0) % 5]} opacity={.75} />)}</g>)}
      <rect x={-200} y={-200} width={1480} height={2400} fill="#05070d" opacity={.45} /></Layer>
    <Layer cam={cam} p={1}><Fig who="clerk" x={760} y={2050} s={.6} t={t} torch={1} expr="worried" look={[-.4, .3]} seed={9} dark={.85} /></Layer>
    <Fore cam={cam}><Fig who="dad" x={330} y={2150} s={1.0} t={t} expr="annoyed" look={[.5, .4]} seed={2} arms={[{ hand: [-90, 540], pose: 'relaxed' }, { hand: [tap ? 380 : 350, tap ? 330 : 300], pose: 'pinch', hint: [1, .4], item: <rect x={-34} y={-22} width={68} height={42} rx={5} fill="#c8a030" /> }]} />
      <rect x={-50} y={1560} width={1180} height={600} fill="#3a2e24" /><rect x={-50} y={1560} width={1180} height={24} fill="#6a5440" />
      <g transform="translate(720,1560) scale(1.6)"><rect x={-70} y={-150} width={140} height={160} rx={14} fill="#22252e" /><rect x={-54} y={-134} width={108} height={60} rx={6} fill="#0a0b0e" /><text x={0} y={-96} textAnchor="middle" fontFamily="JBM" fontSize={16} fill="#3a3e46">— — —</text>
        {Array.from({ length: 9 }, (_, k) => <rect key={k} x={-48 + (k % 3) * 34} y={-64 + Math.floor(k / 3) * 20} width={28} height={14} rx={3} fill="#3a3e48" />)}</g>
      <Pool x={620} y={1510} w={300} o={.4} /></Fore></Shot>; };
export const Tea3: React.FC<ShotP> = ({ t }) => { const cam: Cam2 = { z: lerp(1.04, 1.0, t / 2), x: lerp(20, -20, t / 2), y: -100 };
  return <Shot t={t} id="te"><Layer cam={cam} p={.08}><Sky t={t} /></Layer><Layer cam={cam} p={.18}><Alatau y={980} s={.9} /></Layer>
    <Layer cam={cam} p={.45}><Block x={-560} base={1260} w={780} fl={9} col="#8a8478" seed={63} t={t} /><Block x={880} base={1260} w={760} fl={9} col="#9a8a78" seed={64} t={t} /><Haze y0={760} y1={1260} o={.5} /></Layer>
    <Layer cam={cam} p={.6}><Block x={190} base={1500} w={700} fl={3} col="#9a7a5a" seed={61} t={t} fh={250} brick shops={[{ l1: 'ШАЙХАНА', l2: 'шай · бауырсақ · палау', bg: '#7a4a1a' }]} />
      {[110, 970].map((x, i) => <Tree key={i} x={x} base={1504} s={.95} t={t} seed={65 + i} />)}<Haze y0={1100} y1={1504} o={.3} /></Layer>
    <Layer cam={cam} p={1}><Pave y0={1500} y1={2400} /></Layer>
    <Fore cam={cam}><Fig who="waiter" x={500} y={2250} s={.98} t={t} expr="worried" look={[-.3, 0]} seed={3}
      arms={[{ hand: [210, 330], pose: 'fist', hint: [1, .5], item: <g transform="translate(0,40)"><path d="M-46,0 Q-56,-80 0,-86 Q56,-80 46,0Z" fill="#c8c8d0" /><path d="M46,-46 q44,-10 56,-46" stroke="#c8c8d0" strokeWidth={11} fill="none" /><rect x={-34} y={-100} width={68} height={16} rx={6} fill="#a8a8b0" /></g> }, { hand: [-90, 540], pose: 'relaxed' }]} />
      {[0, 1, 2].map(i => { const a = ((t + i * .4) % 1.2) / 1.2; return <ellipse key={i} cx={830 + a * 50} cy={1350 - a * 220} rx={24 + a * 50} ry={16 + a * 26} fill="#e8eef8" opacity={(1 - a) * .35} style={{ filter: 'blur(8px)' }} />; })}<FgTrunk x={1060} w={150} /></Fore></Shot>; };
export const Melon3: React.FC<ShotP> = ({ t }) => { const cam: Cam2 = { z: lerp(2.0, 2.1, t / 2), y: 470, x: 40 };
  return <Shot t={t} id="ml"><AbayAll t={t} cam={cam} crowd={0} blur={2} />
    <Fore cam={cam}><Car x={-120} y={1720} s={1.3} col="#d8d8dc" t={t} lights={1} beam={.5} /><Car x={1220} y={1780} s={1.35} dir={-1} kind="taxi" col="#e8e8ec" t={t} lights={1} beam={.5} />
      <Fig who="melon" x={560} y={1960} s={.7} t={t} expr="worried" look={[-.3, 0]} seed={2} arms={[{ hand: [-90, 420], pose: 'open_palm', hint: [-1, .5] }, { hand: [90, 420], pose: 'open_palm', hint: [1, .5] }]} />
      <g transform="translate(560,1660)"><ellipse rx={88} ry={70} fill="#2a6a2a" /><path d="M-70,-30 q70,-36 140,0 M-82,10 q82,-30 164,0 M-60,44 q60,-20 120,0" stroke="#8ac04a" strokeWidth={10} fill="none" /></g></Fore></Shot>; };
// пробка: машины бампер к бамперу, светофор мёртвый крупно; Алихан: «Перебегаем, пока стоят!»
export const Traffic3: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(0, 60, t / 2.7), z: 1.35, y: 160 };
  const JAM: CarSpec[] = Array.from({ length: 14 }, (_, i) => ({ x0: -300 + (i % 5) * 360 + (i % 2) * 90, v: 0, lane: [5, 4, 3, 2, 1][Math.floor(i / 3) % 5], col: ['#d8d8dc', '#1e2028', '#7a7e88', '#8a2a2a', '#2a3e6a', '#e8e8ec'][i % 6], kind: i % 5 === 2 ? 'suv' : i === 7 ? 'taxi' : 'sedan' }));
  return <Shot t={t} id="tf"><AbayAll t={t} cam={cam} cars={JAM} crowd={6} blur={1.5} />
    <Fore cam={cam}><TLight x={930} base={2200} s={2.2} />
      <Fig who="alish" x={720} y={2060} s={.72} t={t} look={[-.4, 0]} seed={4} dark={.8} />
      <Fig who="beka" x={530} y={2100} s={.76} t={t} look={[-.4, -.1]} seed={2} />
      <Fig who="alik" x={300} y={2130} s={.84} t={t} talk={tk('alik', T)} expr="focus" torch={1} seed={1} arms={[{ hand: [-90, 540], pose: 'relaxed' }, { hand: [300, 60], pose: 'point_side', hint: [1, -.2] }]} />
      <Fig who="dias" x={90} y={2160} s={.82} t={t} look={[.4, 0]} seed={3} /></Fore></Shot>; };

// ── ПЕРЕКРЁСТОК АБАЯ / НАЗАРБАЕВА (в народе Фурманова): зебра, такси тормозит в метре от Беки, таксист орёт, радио про Атырау ──
export const Cross3: React.FC<ShotP> = ({ t, T }) => { const m1 = vo('m1', T, t), b3 = vo('b3', T, t), rd = 99; /* v23: радио про Атырау убрано */ const [sx, sy] = shake(t, .15, .4, 10);
  const wide = t < m1 - .1; const cam: Cam2 = wide ? { x: 0, z: 1.15, y: 0 } : { x: 120, z: lerp(1.7, 1.85, ease(t, m1, m1 + 2.5)), y: 330 };
  const taxiX = lerp(-700, 300, 1 - Math.pow(1 - clamp(t / .5), 2)); const radio = t > rd ? .6 + .4 * Math.sin(t * 20) : 0;
  if (wide) return <Shot t={t} id="cx" sh={[sx, sy]}><AbayAll t={t} cam={cam} cars={[{ x0: taxiX, v: 0, lane: 4, kind: 'taxi', col: '#e8e8ec' }]} zebra={[430, 650]} tl={[330, 940]} crowd={5} sign={{ x: 60, kz: 'Назарбаев даңғылы', ru: 'проспект Назарбаева' }} />
    <Layer cam={cam} p={.7}>{(['alik', 'beka', 'dias', 'alish'] as const).map((w, i) => <Fig key={w} who={w} x={470 + i * 50} y={1170 + i * 24} s={.17} t={t} walk={1 - clamp(t * 2)} torch={w === 'alik' ? 1 : 0} seed={i} outfit={undefined} />)}</Layer></Shot>;
  return <Shot t={t} id="cx" sh={[sx, sy]}><AbayAll t={t} cam={cam} cars={[]} zebra={[430, 650]} tl={[330, 940]} crowd={4} blur={3} />
    <Fore cam={cam} k={.6}>
      <TLight x={170} base={1150} s={1.5} hang={120} />
      <Fig who="alish" x={1000} y={1700} s={.5} t={t} look={[-.3, .1]} seed={4} /><Fig who="alik" x={860} y={1690} s={.5} t={t} torch={1} look={[-.4, 0]} seed={3} />
      <Car x={330} y={1760} s={1.4} dir={1} kind="taxi" col="#e8e8ec" t={t} brake={1} beam={.5} driver="drv" talk={tk('drv', T)} dlook={[.6, 0]} />
      {radio > 0 && <circle cx={420} cy={1560} r={160} fill="url(#fWarm)" opacity={radio * .55} />}
      <Fig who="beka" x={760} y={1990} s={.78} t={t} talk={tk('beka', T)} expr={t > rd + 1 ? 'sad' : 'annoyed'} look={[-.6, 0]} seed={1} arms={t > b3 - .2 && t < rd + .6 ? [{ hand: [-90, 540], pose: 'relaxed' }, { hand: [-250, -300], pose: 'point_up', hint: [-1, .3] }] : undefined} />
      <Fig who="dias" x={960} y={2060} s={.82} t={t} look={[-.5, 0]} seed={2} arms={t > rd + 2.4 ? [{ hand: [-260, 160], pose: 'open_palm', hint: [-1, .3] }, { hand: [96, 545], pose: 'relaxed' }] : undefined} />
    </Fore></Shot>; };

// ── НАЗАРБАЕВА (Фурманова): разбита витрина, выносят коробки, задом стоит самосвал; вдали мигалки; «Полиция! Сюда!» ──
// 2026-12-15 v14: привычный «наш» самосвал (кабина над мотором, оранжевая; серый кузов с козырьком над кабиной; задняя тележка из 2 осей), без марки и логотипов
const CAB = '#e2701c', CAB_D = '#a8480e', BODY = '#7c7d78', BODY_D = '#565752';
export const DumpTruck: React.FC<{ x: number; y: number; s?: number; t: number; dir?: 1 | -1; lights?: number; sx?: number }> = ({ x, y, s = 1, t, dir = 1, lights = 1, sx = 1 }) => <g transform={`translate(${x},${y}) scale(${s * dir * sx},${s})`}><Foot n="truck" x={0} y={0} />
  {lights > 0 && <path d="M390,-150 L1400,-320 L1400,90 L390,-110Z" fill="url(#fBeamR)" opacity={lights} />}
  <ellipse cx={0} cy={8} rx={460} ry={24} fill="#000" opacity={.55} />
  <rect x={-440} y={-120} width={830} height={26} fill="#1a1a1e" />
  {/* кузов + козырёк над кабиной */}
  <path d="M-440,-130 L-440,-390 L130,-390 L150,-130Z" fill={BODY} /><path d="M120,-430 L300,-430 L300,-410 L130,-390Z" fill={BODY_D} /><path d="M-440,-390 L130,-390 L130,-372 L-440,-372Z" fill={BODY_D} />
  {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-420 + i * 92} y={-372} width={12} height={240} fill={BODY_D} />)}
  <path d="M-440,-130 L150,-130" stroke="#3a3a3a" strokeWidth={10} />
  {/* кабина */}
  <path d="M160,-120 L160,-400 Q160,-420 182,-420 L360,-420 Q382,-420 384,-398 L392,-180 L392,-120Z" fill={CAB} />
  <path d="M182,-396 L282,-396 L282,-270 L182,-270Z" fill="#0c1220" /><path d="M296,-396 L372,-396 L378,-270 L296,-270Z" fill="#0c1220" /><path d="M182,-396 L220,-396 L182,-330Z" fill="#fff" opacity={.1} />
  <path d="M174,-250 L282,-250 L282,-130 L174,-130Z" fill="none" stroke={CAB_D} strokeWidth={5} /><rect x={248} y={-232} width={26} height={8} rx={3} fill="#2a2a30" />
  {[0, 1, 2].map(i => <rect key={i} x={240 + i * 40} y={-430} width={18} height={10} rx={3} fill="#ffb040" opacity={.8} />)}
  <rect x={140} y={-470} width={14} height={340} fill="#3a3a40" />{/* выхлопная труба за кабиной */}
  <line x1={384} y1={-360} x2={430} y2={-380} stroke="#1a1a20" strokeWidth={8} /><rect x={424} y={-410} width={22} height={60} rx={4} fill="#1a1a20" />
  <rect x={360} y={-176} width={48} height={60} rx={6} fill="#2a2a30" /><rect x={378} y={-166} width={26} height={24} rx={4} fill={lights > 0 ? '#fff6dc' : '#8a8a80'} />
  <path d="M170,-150 L300,-150 L300,-120 L170,-120Z" fill="#2a2a30" />{[0, 1].map(i => <rect key={i} x={196 + i * 50} y={-118} width={40} height={10} fill="#4a4a50" />)}
  <rect x={-40} y={-110} width={150} height={60} rx={14} fill="#9a9ca4" />{/* бак */}
  {[-330, -190, 300].map(wx => <g key={wx}><circle cx={wx} cy={-40} r={62} fill="#0a0a0e" /><circle cx={wx} cy={-40} r={30} fill="#5a5e68" /><circle cx={wx} cy={-40} r={10} fill="#2a2a30" /></g>)}
  <path d="M220,-110 Q300,-140 380,-110" stroke="#1a1a1e" strokeWidth={14} fill="none" /><rect x={-120} y={-110} width={14} height={80} fill="#1a1a1e" />
  <rect x={-440} y={-430} width={890} height={430} fill="#0a1024" opacity={.28} /></g>;
// ближние деревья тротуара — ОТДЕЛЬНО и ПОСЛЕ середины сцены (2026-12-15, framecheck СЛОЙ: люди дальнего тротуара рисовались поверх ближнего дерева)
const FurmNear: React.FC<{ t: number; cam: Cam2; blur?: number }> = ({ t, cam, blur = 0 }) => <g style={blur ? { filter: `blur(${blur}px)` } : undefined}><Layer cam={cam} p={1}>{[-60, 900].map((x, i) => <Tree key={i} x={x} base={1330} s={1.25} t={t} seed={90 + i} />)}</Layer></g>;
const FurmBack: React.FC<{ t: number; cam: Cam2; truckX?: number; broke?: boolean; loot?: boolean; blur?: number }> = ({ t, cam, truckX = 520, broke = true, loot, blur = 0 }) => <g style={blur ? { filter: `blur(${blur}px)` } : undefined}>
  <Layer cam={cam} p={.08}><Sky t={t} /></Layer><Layer cam={cam} p={.18}><Alatau y={720} s={1} /></Layer>
  <Layer cam={cam} p={.45}><Block x={-500} base={1010} w={760} fl={7} col="#a8907a" seed={71} t={t} shops={[{ l1: 'ЭЛЕКТРОНИКА', l2: 'телефон · ноутбук', bg: '#1e3a6a' }, { l1: 'ДӘРІХАНА', l2: 'аптека', bg: '#1e6a4a' }]} />
    <Block x={260} base={1010} w={1200} fl={5} col="#c8b49a" seed={72} t={t} brick shops={[{ l1: 'МАРКЕТ «БЕРЕКЕ»', l2: 'азық-түлік · 24', bg: '#7a1e22' }, { l1: 'ТҰРМЫСТЫҚ ТЕХНИКА', l2: 'тоңазытқыш · теледидар', bg: '#3a2a5a' }]} />
    {broke && <g>{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${300 + (i * 41) % 260},${985 + (i * 23) % 22} l${10 + i % 7},${-14} l12,${16}z`} fill="#bcd0f0" opacity={.6} />)}<path d="M290,890 l80,40 l40,-30 l60,50 l50,-20" stroke="#dfe8ff" strokeWidth={3} fill="none" opacity={.7} /></g>}
    {[-380, 180, 900, 1250].map((x, i) => <Tree key={i} x={x} base={1014} s={.62} t={t} seed={80 + i} />)}
    <Crowd y0={1004} y1={1012} n={8} t={t} s0={.09} s1={.1} seed={44} dark={.85} />
    <Haze y0={560} y1={1014} o={.5} />
  </Layer>
  <Layer cam={cam} p={.55}>{truckX > -800 && <DumpTruck x={truckX} y={1066} s={.42} t={t} dir={-1} lights={.6} />}
    {loot && [0, 1, 2, 3].map(i => { const k = ((t * .45 + i * .25) % 1); const x = lerp(390, truckX - 140, k); return <g key={i}><Fig who={(['thief', 'c2', 'g3', 'c4'] as const)[i]} x={x} y={1060} s={.15} t={t} walk={1} seed={i + 20} arms={[{ hand: [-80, 280], pose: 'open_palm', hint: [-1, .3] }, { hand: [80, 280], pose: 'open_palm', hint: [1, .3] }]} />
      <rect x={x - 26} y={1060 - 126} width={52} height={40} fill="#b8946a" stroke="#6a4a2a" strokeWidth={3} /></g>; })}</Layer>
  <Layer cam={cam} p={.7}><Curb y={1080} /><Road y0={1100} y1={1290} lanes={2} zebra={[430, 650]} /></Layer>
  <Layer cam={cam} p={1}><Aryk y={1296} /><Pave y0={1334} y1={2400} /></Layer>
</g>;
export const Rob3: React.FC<ShotP> = ({ t, T }) => { const a7 = vo('a7', T, t); const cam: Cam2 = { x: lerp(-40, 40, t / 3.1), z: lerp(1.3, 1.38, t / 3.1), y: 80 };
  return <Shot t={t} id="rb"><FurmBack t={t} cam={cam} loot />
    <Layer cam={cam} p={.3}><Flashers t={t} x={-160} y={1000} o={.9} r0={360} /></Layer>
    <Layer cam={cam} p={1}><AddrSign x={640} y={960} s={.8} kz="Назарбаев даңғылы" ru="проспект Назарбаева" /><rect x={760} y={1052} width={10} height={290} fill="#3a3c44" /></Layer>
    <FurmNear t={t} cam={cam} />
    <Fore cam={cam}><Pool x={300} y={2050} w={380} o={.5} />
      <Fig who="dias" x={90} y={2180} s={.84} t={t} look={[.4, -.1]} seed={3} dark={.8} />
      <Fig who="alik" x={350} y={2120} s={.84} t={t} talk={tk('alik', T)} expr="focus" torch={1} look={[.4, -.1]} seed={1} arms={t > a7 - .3 ? [{ hand: [-210, -260], pose: 'open_palm', hint: [-1, .1] }, { hand: [96, 545], pose: 'relaxed' }] : undefined} />
      <Fig who="alish" x={640} y={2140} s={.82} t={t} look={[-.5, 0]} expr={t > a7 ? 'annoyed' : 'focus'} seed={2} /><FgTrunk x={1070} kind="post" w={80} /><Fig who="beka" x={900} y={2170} s={.82} t={t} look={[-.5, -.1]} seed={4} /></Fore></Shot>; };
// бабушку грабят через дорогу; Диас кричит «Держи его!»
export const Babu3: React.FC<ShotP> = ({ t, T }) => { const bb = vo('bb1', T, t); const fall = ease(t, bb - .3, bb + .2); const cam: Cam2 = { x: 40, z: lerp(1.3, 1.38, t / 3), y: 240 };
  const tx = lerp(640, 1180, ease(t, bb - .2, bb + 1.6));
  return <Shot t={t} id="bb"><FurmBack t={t} cam={cam} truckX={-900} broke={false} />
    {/* v14: бабушка и вор — на нашем тротуаре (слой p=1, ноги на плитке, тень), средний план; герои со спины */}
    <Layer cam={cam} p={1}><Pool x={560} y={1500} w={200} o={.35} /><ellipse cx={560} cy={1504} rx={70} ry={12} fill="#000" opacity={.45} />
      <Fig who="babu" x={560} y={1500} s={.36} t={t} expr="shock" talk={tk('babu', T)} lean={fall * -14} seed={1} arms={[{ hand: [-120 - fall * 60, 120 - fall * 80], pose: 'open_palm', hint: [-1, -.2] }, { hand: [90, 520], pose: 'relaxed' }]} />
      <ellipse cx={tx} cy={1512} rx={60} ry={10} fill="#000" opacity={.4} />
      <Fig who="thief" x={tx} y={1510} s={.37} t={t} walk={1} run seed={2} arms={[{ hand: [-80, 300], pose: 'fist', hint: [-1, .3], item: <rect x={-30} y={0} width={60} height={50} rx={8} fill="#5a2a3a" /> }, { hand: [80, 520], pose: 'relaxed' }]} /></Layer>
    <FurmNear t={t} cam={cam} />
    <Fore cam={cam} k={.5}>
      <Fig who="beka" x={800} y={2260} s={.9} t={t} back seed={4} dark={.85} />
      <Fig who="dias" x={300} y={2220} s={.94} t={t} back talk={tk('dias', T)} look={[.2, -.2]} seed={3} dark={.8} arms={t > bb + .8 ? [{ hand: [-90, 540], pose: 'relaxed' }, { hand: [330, -160], pose: 'point_side', hint: [1, -.3] }] : undefined} /></Fore></Shot>; };
// все четверо бегом по зебре (профиль), «Через дорогу — бегом!»
export const Run3: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(-60, 140, t / 1.8), z: 1.7, y: 300 };
  return <Shot t={t} id="ru"><FurmBack t={t} cam={cam} truckX={-900} broke={false} blur={2} />
    <FurmNear t={t} cam={cam} blur={2} />
    <Fore cam={cam} k={.3}>{(['dias', 'alik', 'beka', 'alish'] as const).map((w, i) => <Fig key={w} who={w} x={lerp(380, 900, t / 1.8) - i * 190} y={1900 + (i % 2) * 60} s={.6} t={t * 1.6} m="walk" yaw={80} talk={tk(w, T)} outfit={undefined} torch={w === 'alik' ? 1 : 0} seed={i} look={[.7, 0]} />)}</Fore>
    <Leaves t={t} n={8} /></Shot>; };
// самосвал вылетает с Фурманова: сносит машины, разворачивается на тротуар — анфас, фары растут на весь кадр
// v14d: ОДНА внутренность кабины на оба плана (общий анфас и крупный через лобовое) — в единицах TruckFront.
// «у него только голова» — урок: один и тот же объект в разных планах рисуется одним компонентом.
export const CabInside: React.FC<{ t: number; yank: number; blink: number }> = ({ t, yank, blink }) => { const wa = yank * .9;
  const sp = (k: number) => { const an = wa + k * Math.PI * 2 / 3; return [Math.cos(an) * 57, Math.sin(an) * 14]; };
  return <g>
    <rect x={-300} y={-720} width={600} height={320} fill="#22232a" />
    <rect x={-46} y={-628} width={92} height={36} rx={6} fill="#0e1018" />{Array.from({ length: 4 }, (_, i) => <rect key={i} x={-40 + i * 22} y={-625} width={4} height={30} fill="#3a3a38" opacity={.6} />)}
    {[-140, 140].map(x => <g key={x}><rect x={x - 18} y={-602} width={36} height={28} rx={8} fill="#3a2e28" /><path d={`M${x - 46},-430 L${x - 44},-560 Q${x - 42},-570 ${x - 30},-570 L${x + 30},-570 Q${x + 42},-570 ${x + 44},-560 L${x + 46},-430Z`} fill="#3a2e28" />
      {Array.from({ length: 4 }, (_, i) => <line key={i} x1={x - 38} y1={-548 + i * 26} x2={x + 38} y2={-548 + i * 26} stroke="#2a201c" strokeWidth={2} />)}</g>)}
    <Fig who="drv" x={144} y={-380} s={.2} t={t} expr="shock" look={[yank * .4, -.1]} lean={yank * 8} seed={3} dark={.6} rim="rimLit"
      arms={[{ hand: [-250 + yank * 50, 790 + yank * 14], pose: 'fist', hint: [-1, .4] }, { hand: [230 + yank * 50, 800 - yank * 14], pose: 'fist', hint: [1, .4] }]} />
    <ellipse cx={144} cy={-540} rx={46} ry={54} fill="#ff8a30" opacity={blink * .16} style={{ mixBlendMode: 'screen' } as any} />
    <g transform="translate(140,-462)"><rect x={-5} y={0} width={10} height={24} fill="#141418" />
      <ellipse rx={57} ry={14} fill="none" stroke="#24242a" strokeWidth={6.5} /><ellipse rx={57} ry={14} fill="none" stroke="#6a6a74" strokeWidth={1.2} transform="translate(0,-2)" />
      {[0, 1, 2].map(k => <line key={k} x1={0} y1={0} x2={sp(k)[0]} y2={sp(k)[1]} stroke="#2a2a30" strokeWidth={4} />)}<ellipse rx={12} ry={4} fill="#2a2a30" /></g>
    <path d="M-300,-446 L300,-450 L300,-400 L-300,-400Z" fill="#1c1c22" /><path d="M-300,-446 L300,-450" stroke="#3a3a42" strokeWidth={2} />
    <rect x={80} y={-452} width={120} height={4} rx={2} fill="#ff8a30" opacity={blink * .8} /><circle cx={140} cy={-450} r={40} fill="url(#fWarm)" opacity={blink * .5} />
    <rect x={-14} y={-646} width={28} height={8} rx={2} fill="#1a1a20" /><g transform={`rotate(${Math.sin(t * 6) * 18 + yank * 20},0,-638)`}><line x1={0} y1={-638} x2={0} y2={-608} stroke="#c8a040" strokeWidth={1} /><path d="M0,-608 l-6,10 l6,10 l6,-10z" fill="#2a8a4a" /></g>
  </g>; };
const cabYank = (t: number) => Math.sin(t * 7) * ease(t, .3, .8);
const cabBlink = (t: number) => (Math.sin(t * 19) > .2 ? 1 : .25) * ease(t, .2, .5);
export const TruckFront: React.FC<{ t: number; sx?: number }> = ({ t, sx = 1 }) => <g transform={`scale(${sx},1)`}><Foot n="truck" x={0} y={50} />
  {/* козырёк кузова над кабиной + сам кузов за ней */}
  <rect x={-330} y={-760} width={660} height={60} fill={BODY} /><rect x={-330} y={-712} width={660} height={12} fill={BODY_D} /><rect x={-310} y={-700} width={620} height={30} fill="#2a2a2a" />
  {/* кабина */}
  <path d="M-300,-660 Q-300,-690 -270,-690 L270,-690 Q300,-690 300,-660 L304,-200 L-304,-200Z" fill={CAB} /><path d="M-300,-660 Q-300,-690 -270,-690 L270,-690 Q300,-690 300,-660 L304,-200 L-304,-200Z" fill="url(#fNoise)" opacity={.3} />
  {[-1, 0, 1].map(i => <rect key={i} x={i * 70 - 14} y={-706} width={28} height={14} rx={4} fill="#ffb040" />)}
  {/* лобовое из двух половин, водитель слева по ходу (справа для нас) */}
  <clipPath id="tfPane"><path d="M-268,-646 L-10,-646 L-10,-430 L-276,-430Z M10,-646 L268,-646 L276,-430 L10,-430Z" /></clipPath>
  <g clipPath="url(#tfPane)"><CabInside t={t} yank={cabYank(t)} blink={cabBlink(t)} /><rect x={-300} y={-700} width={600} height={300} fill="#0a1024" opacity={.35} /></g>
  <path d="M-268,-646 L-150,-646 L-246,-470 L-272,-470Z" fill="#fff" opacity={.09} /><path d="M10,-646 L80,-646 L30,-560 L10,-560Z" fill="#fff" opacity={.07} />
  <path d="M-240,-436 L-60,-470 M60,-436 L240,-470" stroke="#111" strokeWidth={7} strokeLinecap="round" />
  <rect x={-320} y={-680} width={20} height={20} fill={CAB_D} /><rect x={300} y={-680} width={20} height={20} fill={CAB_D} />
  {/* зеркала на длинных кронштейнах */}
  {[-1, 1].map(d => <g key={d}><path d={`M${d * 300},-560 L${d * 360},-590 L${d * 360},-470`} stroke="#1a1a20" strokeWidth={8} fill="none" /><rect x={d * 360 - 22} y={-600} width={44} height={110} rx={6} fill="#1a1a20" /><rect x={d * 360 - 16} y={-592} width={32} height={94} rx={4} fill="#3a4258" /></g>)}
  {/* решётка: горизонтальные щели, место для эмблемы пустое */}
  <rect x={-240} y={-400} width={480} height={120} rx={8} fill={CAB_D} />{Array.from({ length: 4 }, (_, i) => <rect key={i} x={-220} y={-388 + i * 28} width={440} height={14} rx={6} fill="#1a1410" />)}
  <rect x={-40} y={-398} width={80} height={116} fill={CAB_D} />
  <path d="M-304,-270 L304,-270" stroke={CAB_D} strokeWidth={6} />
  {/* бампер с фарами и противотуманками, подножки */}
  <rect x={-330} y={-200} width={660} height={110} rx={10} fill="#2c2c32" /><rect x={-330} y={-200} width={660} height={10} fill="#4a4a52" />
  {[-1, 1].map(d => <g key={d}><rect x={d * 240 - 60} y={-186} width={120} height={56} rx={10} fill="#fff6dc" /><circle cx={d * 240} cy={-160} r={320} fill="url(#fWarm)" />
    <circle cx={d * 110} cy={-140} r={20} fill="#ffe6b0" /><rect x={d * 318 - 30} y={-100} width={60} height={14} fill="#4a4a52" /></g>)}
  <rect x={-80} y={-128} width={160} height={36} rx={4} fill="#e8eaee" stroke="#1a1a20" strokeWidth={3} /><text x={0} y={-102} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={22} fill="#1a1a20">412 KZA 02</text>
  {[-1, 1].map(d => <g key={d}><rect x={d * 250 - 62} y={-90} width={124} height={130} rx={24} fill="#0a0a0e" /><rect x={d * 250 - 70} y={-90} width={140} height={14} fill="#1a1a1e" /></g>)}
  <path d="M-200,-560 l60,40 l-30,20 l70,30" stroke="#dfe8ff" strokeWidth={3} fill="none" opacity={.5} />
</g>;
// v14: траектория читается: самосвал летит слева вдоль проспекта (профиль), сносит припаркованную машину, тормозной след
// заворачивает к нам — поворот (профиль сжимается, анфас раскрывается) — и анфасом прямо на героев
export const Truck3: React.FC<ShotP> = ({ t }) => { const cam: Cam2 = { z: 1.15, y: 40 };
  const a = clamp(t / 1.25); const turn = ease(t, 1.2, 1.6); const k = ease(t, 1.6, 3.0); const s = lerp(.5, 1.6, k * k);
  const [sx, sy] = shake(t, .6, 3, 4 + 12 * k); const hit = ease(t, .62, 1.0);
  const tx0 = lerp(-560, 470, a) + turn * 70, fy = lerp(1262, 1600, k);
  const skid = `M-560,1266 L${Math.min(tx0, 470) - 80},1266` + (turn > 0 ? ` Q500,1266 ${lerp(470, 530, turn)},${lerp(1266, 1300, turn)}` : '');
  return <Shot t={t} id="tk" sh={[sx, sy]}><FurmBack t={t} cam={cam} truckX={-900} broke={false} />
    <Layer cam={cam} p={.7}>
      <path d={skid} stroke="#0a0a0c" strokeWidth={14} fill="none" opacity={.7} /><path d={skid} transform="translate(0,26)" stroke="#0a0a0c" strokeWidth={14} fill="none" opacity={.6} />
      <g transform={`translate(${hit * 260},${-hit * 30}) rotate(${hit * -16},300,1180)`}><Car x={300} y={1180} s={.46} col="#7a7e88" t={t} lights={0} /></g>
      {t > .6 && t < 1.2 && Array.from({ length: 14 }, (_, i) => { const q = clamp((t - .6) * 2.2 - hash(i) * .2); const an = -Math.PI * (.15 + hash(i + 4) * .7), v = 160 + hash(i + 9) * 220;
        const x = 380 + Math.cos(an) * v * q, y = 1190 + Math.sin(an) * v * q + 300 * q * q; return <line key={i} x1={x} y1={y} x2={x - Math.cos(an) * 18} y2={y - Math.sin(an) * 18} stroke="#ffd27a" strokeWidth={4} strokeLinecap="round" opacity={q > 0 && q < 1 ? 1 - q : 0} />; })}
      {[0, 1].map(i => <Fig key={i} who={(['g3', 'c4'] as const)[i]} x={lerp(700 + i * 120, 980 + i * 150, ease(t, .3, 1.6))} y={1076 + i * 4} s={.2} t={t} walk={1} run seed={30 + i} expr="shock" />)}
      {turn < 1 && <g opacity={1 - turn}><DumpTruck x={tx0} y={1262} s={.42} t={t} lights={1} sx={1 - turn * .55} /></g>}</Layer>
    <FurmNear t={t} cam={cam} />
    <Flashers t={t} x={540} y={1020} o={.5} r0={420} />
    {turn > 0 && <g opacity={turn} transform={`translate(540,${fy}) scale(${s})`}><ellipse cx={0} cy={50} rx={380} ry={36} fill="#000" opacity={.6} /><TruckFront t={t} sx={.55 + turn * .45} /></g>}
    <Fore cam={{}}><Fig who="alish" x={830} y={2150} s={.78} t={t} back seed={1} dark={.9} /><Fig who="beka" x={200} y={2200} s={.86} t={t} back seed={2} dark={.9} /></Fore>
    <rect width={1080} height={1920} fill="#fff4dc" opacity={Math.max(0, k - .75) * 1.6} style={{ mixBlendMode: 'screen' } as any} /></Shot>; };
// v14: кабина через лобовое снаружи: оранжевая рама, лобовое из двух половин, водитель справа (руль слева по ходу), большой почти лежачий руль,
// приборка мигает (отсвет на лице), в заднем окошке — мигалки, на зеркале качается подвеска; без марки
const CabSkin: React.FC<{ t: number }> = ({ t }) => { const hl = .85 + .15 * Math.sin(t * 40);
  const rib = (x: number) => <g key={x}><rect x={x} y={0} width={18} height={150} fill="#8e8f8a" /><rect x={x + 18} y={0} width={10} height={150} fill="#4a4b46" /></g>;
  const rivets = (x0: number, x1: number, y: number) => Array.from({ length: Math.floor((x1 - x0) / 60) + 1 }, (_, i) => <g key={i}><circle cx={x0 + i * 60} cy={y} r={6} fill="#c25c14" /><circle cx={x0 + i * 60 - 1.5} cy={y - 1.5} r={2.5} fill="#ffb070" opacity={.6} /></g>);
  return <g>
    <defs><linearGradient id="cbV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2862c" /><stop offset=".55" stopColor="#d8681a" /><stop offset="1" stopColor="#8a3a0a" /></linearGradient>
      <linearGradient id="cbH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset=".35" stopColor="#fff" stopOpacity="0" /><stop offset=".8" stopColor="#000" stopOpacity=".18" /><stop offset="1" stopColor="#000" stopOpacity=".45" /></linearGradient>
      <linearGradient id="cbM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a6c74" /><stop offset=".2" stopColor="#3c3e46" /><stop offset="1" stopColor="#18191e" /></linearGradient>
      <radialGradient id="cbL" cx=".45" cy=".45" r=".6"><stop offset="0" stopColor="#fffdf0" /><stop offset=".45" stopColor="#ffe8b0" /><stop offset="1" stopColor="#b08040" /></radialGradient>
      <radialGradient id="cbG"><stop offset="0" stopColor="#fff2c8" stopOpacity=".7" /><stop offset="1" stopColor="#fff2c8" stopOpacity="0" /></radialGradient>
      <filter id="cbDirt"><feTurbulence type="fractalNoise" baseFrequency=".035 .09" numOctaves={3} seed={7} /><feColorMatrix type="matrix" values="0 0 0 0 .22  0 0 0 0 .15  0 0 0 0 .08  0 0 0 2.2 -1.15" /></filter></defs>
    {/* оболочка кабины вокруг стекла */}
    <path d="M0,0 L1080,0 L1080,430 L0,430Z M0,430 L-40,430 L-40,1920 L0,1920Z M110,430 L150,430 L150,1150 L110,1150Z M1000,430 L1080,430 L1080,1150 L1016,1150Z M0,1150 L1080,1150 L1080,1920 L0,1920Z" fill="url(#cbV)" fillRule="evenodd" />
    {/* козырёк кузова-самосвала с рёбрами и плафонами на крыше */}
    <rect x={0} y={0} width={1080} height={150} fill={BODY} />{Array.from({ length: 12 }, (_, i) => rib(20 + i * 92))}
    <rect x={0} y={130} width={1080} height={26} fill={BODY_D} /><rect x={0} y={156} width={1080} height={40} fill="#22232a" /><rect x={0} y={156} width={1080} height={5} fill="#5a5b60" />
    {[300, 470, 640].map(x => <g key={x}><rect x={x - 32} y={222} width={64} height={34} rx={9} fill="#2a1c0c" /><rect x={x - 28} y={225} width={56} height={26} rx={7} fill="#ffb040" opacity={.75} /><rect x={x - 22} y={228} width={30} height={7} rx={3} fill="#fff0c0" opacity={.7} /></g>)}
    <rect x={0} y={300} width={1080} height={8} fill="#8a3a0a" opacity={.6} />{rivets(40, 1060, 330)}
    {/* уплотнитель и стойки */}
    <path d="M150,430 L1000,430 L1016,1150 L150,1150Z" fill="none" stroke="#0c0c0e" strokeWidth={22} strokeLinejoin="round" />
    <path d="M150,430 L1000,430" stroke="#3a3a40" strokeWidth={4} opacity={.8} transform="translate(0,-12)" />
    <rect x={110} y={430} width={40} height={720} fill="#c45e16" /><rect x={112} y={430} width={8} height={720} fill="#ffa860" opacity={.55} />
    {/* дворник с щёткой */}
    <path d="M300,1140 L770,1040" stroke="#0c0c0e" strokeWidth={14} strokeLinecap="round" /><path d="M330,1128 L770,1036" stroke="#26262c" strokeWidth={6} strokeLinecap="round" />
    <circle cx={300} cy={1140} r={18} fill="#0c0c0e" /><circle cx={300} cy={1140} r={7} fill="#4a4a52" />
    {/* панель под стеклом: шов, заклёпки, ступенька и поручень слева */}
    <rect x={0} y={1172} width={1080} height={6} fill="#8a3a0a" />{rivets(60, 1040, 1200)}
    <rect x={-10} y={1400} width={70} height={24} rx={6} fill="#2a2a30" /><path d="M20,1180 L20,1380" stroke="#c8ccd4" strokeWidth={10} strokeLinecap="round" />
    {/* решётка радиатора с глубиной */}
    <rect x={60} y={1236} width={900} height={262} rx={18} fill="#0c0b0a" /><rect x={60} y={1236} width={900} height={262} rx={18} fill="none" stroke="#f08a34" strokeWidth={10} />
    {Array.from({ length: 5 }, (_, i) => <g key={i}><rect x={84} y={1258 + i * 48} width={852} height={30} rx={10} fill="#c25c14" /><rect x={84} y={1258 + i * 48} width={852} height={7} rx={4} fill="#ffa860" opacity={.6} /><rect x={84} y={1282 + i * 48} width={852} height={6} rx={3} fill="#5a2406" /></g>)}
    <rect x={500} y={1240} width={22} height={256} fill="#0c0b0a" />
    {/* бампер: металл с царапинами, буксирные крюки, фары */}
    <rect x={-20} y={1590} width={1120} height={250} rx={18} fill="url(#cbM)" /><rect x={-20} y={1590} width={1120} height={10} fill="#9a9ca4" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${80 + i * 110},${1640 + (i % 3) * 40} l${40 + (i % 4) * 15},${(i % 2 ? -1 : 1) * 6}`} stroke="#8a8c94" strokeWidth={2} opacity={.5} />)}
    {[250, 560].map(x => <g key={x}><rect x={x - 26} y={1770} width={52} height={40} rx={8} fill="#0c0c0e" /><path d={`M${x - 14},${1810} q14,30 28,0`} stroke="#3a3a40" strokeWidth={10} fill="none" /></g>)}
    {/* объём: свет слева, тень справа; грязь снизу */}
    <path d="M0,0 L1080,0 L1080,430 L0,430Z M0,1150 L1080,1150 L1080,1920 L0,1920Z" fill="url(#cbH)" />
    <rect x={-40} y={1380} width={1160} height={540} filter="url(#cbDirt)" opacity={.7} />
    <rect x={-40} y={1150} width={1160} height={80} fill="#000" opacity={.18} />
    {[[810, 1690], [130, 1690]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={92} fill="#18191e" /><circle cx={x} cy={y} r={80} fill="none" stroke="#c8ccd4" strokeWidth={8} />
      <circle cx={x} cy={y} r={70} fill="url(#cbL)" opacity={hl} />{Array.from({ length: 6 }, (_, k) => <path key={k} d={`M${x - 70},${y - 50 + k * 20} L${x + 70},${y - 50 + k * 20}`} stroke="#c09050" strokeWidth={1.5} opacity={.4} />)}
      <ellipse cx={x - 24} cy={y - 26} rx={22} ry={12} fill="#fff" opacity={.85} /><circle cx={x} cy={y} r={46} fill="#fffef4" opacity={.9 * hl} style={{ filter: 'blur(6px)' }} /><circle cx={x} cy={y} r={170} fill="#fff0c8" opacity={.45 * hl} style={{ filter: 'blur(45px)' }} /><circle cx={x} cy={y} r={78} fill="#fffaf0" opacity={.75 * hl} style={{ filter: 'blur(14px)' }} /></g>)}
  </g>; };
export const Cab3: React.FC<ShotP> = ({ t }) => { const yank = Math.sin(t * 7) * ease(t, .3, .8); const [sx, sy] = shake(t, 0, 2.8, 9);
  const blink = (Math.sin(t * 19) > .2 ? 1 : .25) * ease(t, .2, .5); const wa = yank * .9;
  const sp = (k: number) => { const an = wa + k * Math.PI * 2 / 3; return [Math.cos(an) * 290, Math.sin(an) * 70]; };
  // v14c: «окно другое, чем на общем — вертикальное стало»: камера у кабины, видна водительская половина того же широкого лобового
  // (пропорции как у TruckFront: половина стекла чуть шире, чем высота), слева — средняя стойка и край пассажирской половины
  const PANE = 'M150,430 L1000,430 L1016,1150 L150,1150Z M-40,430 L110,430 L110,1150 L-40,1150Z';
  return <Shot t={t} id="cb" sh={[sx, sy]}>
    <defs><clipPath id="cbPane"><path d={PANE} /></clipPath></defs>
    <g clipPath="url(#cbPane)"><rect width={1080} height={1920} fill="#14151c" />
      <g transform="translate(117,2562) scale(3.3)"><CabInside t={t} yank={yank} blink={blink} /></g>
      {/* 2026-12-17 (разбор 2 §4.12): водитель — силуэт в контровом (лица не видно); улика — боксёрская перчатка на зеркале заднего вида */}
      <rect width={1080} height={1920} fill="#04050a" opacity={.62} /><path d="M150,1150 L150,700 Q560,560 1000,700 L1016,1150Z" fill="url(#fWarm)" opacity={.12} />
      <rect x={680} y={440} width={190} height={56} rx={14} fill="#121318" stroke="#2c2e36" strokeWidth={5} /><rect x={690} y={450} width={170} height={36} rx={10} fill="#3a4258" opacity={.7} />
      <g transform={`translate(775,496) rotate(${Math.sin(t * 6) * 18 * ease(t, .3, .8) + 6})`}><line x1={0} y1={0} x2={0} y2={70} stroke="#ddd" strokeWidth={3} />
        <path d="M-30,70 Q-36,140 -6,152 L22,152 Q40,128 34,96 Q30,70 6,70Z" fill="#c82020" /><path d="M-30,96 Q-46,104 -34,124 Q-24,120 -20,108Z" fill="#a81818" />
        <rect x={-14} y={150} width={36} height={20} rx={4} fill="#f2f2f2" /><path d="M-8,84 Q6,78 22,90" stroke="#ff6a5a" strokeWidth={4} fill="none" opacity={.7} /></g>
      <path d={PANE} fill="#9ab0e0" opacity={.06} /><path d="M150,430 L420,430 L150,900Z" fill="#fff" opacity={.07} />
      <circle cx={300} cy={560} r={220} fill={Math.sin(t * 9) > 0 ? '#3a6aff' : '#ff3a4a'} opacity={.14} style={{ mixBlendMode: 'screen' } as any} />
      {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${260 + i * 190},${500 + (i % 2) * 50} l${40 + i * 7},${70} l${-20},${30}`} stroke="#dfe8ff" strokeWidth={3} fill="none" opacity={.3} />)}</g>
    {/* 2026-12-18 автор (ч.4 «детали, окружение — как в первых трёх»): кабина с объёмом — свет слева от фонаря-луны, тень вправо и вниз,
        уплотнитель стекла, рёбра кузова, решётка с глубиной, хромированные фары с отражателем, бампер в царапинах, грязь, отражение неба в стекле */}
    <CabSkin t={t} />
    {/* зеркало на кронштейне справа */}
    <path d="M1040,560 L1100,520" stroke="#1a1a20" strokeWidth={12} />
    <rect x={0} y={0} width={1080} height={1920} fill="#0a0c18" opacity={.22} /></Shot>; };

// ── v20b «И так было по всему Казахстану» (идея пользователя 2026-12-15): кадры без наших героев, сверху — город ──
// АЛМАТЫ: проспект забит людьми — все вышли из домов, светят телефонами, камера медленно поднимается над толпой
export const KzCrowd: React.FC<ShotP> = ({ t }) => { const cam: Cam2 = { x: lerp(-120, 40, t / 2.4), z: 1.15, y: lerp(160, 40, ease(t, 0, 2.4)) };
  return <Shot t={t} id="kzc"><AbayAll t={t} cam={cam} cars={STOPPED} crowd={44} sign={{ x: 30, kz: 'Абай даңғылы', ru: 'проспект Абая' }} />
    <Fore cam={cam}>
      {Array.from({ length: 11 }, (_, i) => { const W = ['c1', 'c3', 'g2', 'g5', 'wash', 'dad', 'babu', 'g2', 'c1', 'g5', 'c3'][i];
        return <Fig key={i} who={W as any} x={-60 + i * 115 + hash(i * 3) * 40} y={1660 + (i % 3) * 70} s={.4 + (i % 3) * .06} t={t + i * .2} walk={i % 2} phone={i % 3 === 0 ? 1 : 0} torch={i % 4 === 1 ? 1 : 0} look={[0, -.4]} seed={20 + i} dark={.3} />; })}
      <FgTrunk x={1150} kind="branch" w={70} blur={6} /></Fore>
  </Shot>; };
// ЗАПАД: связи нет — экран-шипение, на нём едва проступают названия городов
// ── ТОПОЛЬ (Запад, 18.12 «плоские», «веник»): пирамидальный, зимой. Настоящее ветвление (6 уровней: сук → ветка → прут),
//    ветви тянутся вверх колонной; дальние (за стволом) — в дымке, ближние — тёмные с лунным бликом справа; ствол-цилиндр, кора, побелка ──
type PB = { x: number; y: number; a: number; L: number; w: number; d: number; k: number; back: boolean };
const poplarBranches = (x: number, base: number, H: number, s: number, seed: number) => { const out: PB[] = [];
  // скелетные сучья вдоль ствола
  for (let i = 0; i < 14; i++) { const side = i % 2 ? 1 : -1; const y = base - H * (.2 + i * .052); const a = -Math.PI / 2 + side * (.3 + hash(i + seed) * .25);
    const st: PB[] = [{ x: x + side * 4 * s, y, a, L: H * (.16 + .1 * Math.sin((i / 13) * Math.PI)), w: (6.5 - i * .3) * s, d: 0, k: seed * 31 + i * 17, back: hash(i * 5 + seed) > .62 }];
    while (st.length) { const b = st.pop()!; out.push(b); if (b.d >= 4) continue; const n = b.d < 2 ? 3 : 2;
      for (let j = 0; j < n; j++) { const t0 = .35 + hash(b.k + j * 3) * .6; const na = b.a + (j - (n - 1) / 2) * .5 + (hash(b.k * 7 + j) - .5) * .4;
        st.push({ x: b.x + Math.cos(b.a) * b.L * t0, y: b.y + Math.sin(b.a) * b.L * t0, a: na * .55 + (-Math.PI / 2) * .45, L: b.L * (.5 + hash(b.k + j) * .22), w: b.w * .58, d: b.d + 1, k: b.k * 13 + j * 7 + 1, back: b.back }); } } }
  return out; };
const Poplar3: React.FC<{ x: number; base: number; s: number; t: number; seed: number }> = ({ x, base, s, t, seed }) => {
  const H = 560 * s; const id = 'pp' + seed; const B = poplarBranches(x, base, H, s, seed);
  const sway = (b: PB) => Math.sin(t * 1.1 + seed + b.d) * b.d * .8 * s;
  const seg = (b: PB) => { const ex = b.x + Math.cos(b.a) * b.L + sway(b), ey = b.y + Math.sin(b.a) * b.L; const cx = (b.x + ex) / 2 + Math.cos(b.a + 1.5) * b.L * .1 * (hash(b.k) - .5), cy = (b.y + ey) / 2; return `M${b.x},${b.y} Q${cx},${cy} ${ex},${ey}`; };
  const draw = (back: boolean) => B.filter(b => b.back === back).map((b, i) => { const w = Math.max(.9 * s, b.w); return <g key={(back ? 'b' : 'f') + i}>
    <path d={seg(b)} stroke={back ? '#3a3a4c' : b.d < 2 ? '#1e1814' : '#2a221e'} strokeWidth={w} strokeLinecap="round" fill="none" opacity={back ? .7 : 1} />
    {!back && b.d < 3 && Math.cos(b.a) > -.2 && <path d={seg({ ...b, x: b.x + w * .3 })} stroke="#9aa0b8" strokeWidth={Math.max(.6, w * .28)} strokeLinecap="round" fill="none" opacity={.55} />}</g>; });
  return <g><defs><linearGradient id={id} x1="0" x2="1"><stop offset="0" stopColor="#0e0a08" /><stop offset=".55" stopColor="#2a2018" /><stop offset=".8" stopColor="#5a5060" /><stop offset="1" stopColor="#1a1410" /></linearGradient>
      <linearGradient id={id + 'w'} x1="0" x2="1"><stop offset="0" stopColor="#7a7a78" /><stop offset=".6" stopColor="#d8d8d0" /><stop offset=".85" stopColor="#f0f0ea" /><stop offset="1" stopColor="#9a9a96" /></linearGradient>
      <filter id={id + 'h'}><feGaussianBlur stdDeviation={.8 * s} /></filter></defs>
    <ellipse cx={x} cy={base + 3 * s} rx={60 * s} ry={9 * s} fill="#000" opacity={.4} />
    <g filter={`url(#${id}h)`}>{draw(true)}</g>
    {/* ствол-цилиндр: тень слева, лунный блик справа, трещины коры */}
    <path d={`M${x - 16 * s},${base} Q${x - 13 * s},${base - H * .5} ${x - 3 * s},${base - H * .97} L${x + 3 * s},${base - H * .97} Q${x + 13 * s},${base - H * .5} ${x + 16 * s},${base}Z`} fill={`url(#${id})`} />
    {Array.from({ length: 10 }, (_, i) => { const y = base - (80 + i * 34) * s; const w = 15 - i * 1.1; return <path key={i} d={`M${x + (hash(i + seed) - .5) * w * s},${y} q${2 * s},${-12 * s} ${-1 * s},${-24 * s}`} stroke="#0a0705" strokeWidth={1.5 * s} fill="none" opacity={.7} />; })}
    {draw(false)}
    {/* побелка ~1 м: цилиндр с тенью, неровный верхний край */}
    <path d={`M${x - 16.5 * s},${base} L${x - 15.5 * s},${base - 74 * s} Q${x - 8 * s},${base - 79 * s} ${x},${base - 75 * s} Q${x + 8 * s},${base - 71 * s} ${x + 15.5 * s},${base - 76 * s} L${x + 16.5 * s},${base}Z`} fill={`url(#${id}w)`} />
    {Array.from({ length: 4 }, (_, i) => <path key={'wc' + i} d={`M${x - 10 * s + i * 6 * s},${base - (20 + i * 12) * s} l${3 * s},${-8 * s}`} stroke="#8a8a84" strokeWidth={1.2 * s} />)}
  </g>; };

export const KzWest: React.FC<ShotP> = ({ t }) => { const fr = Math.floor(t * 30); const glitch = hash(fr * 1.7) > .82;
  return <AbsoluteFill style={{ background: '#0c0c0e' }}><svg viewBox="0 0 1080 1920" width="100%" height="100%">
    <defs><filter id="kzn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} seed={fr % 97} /><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncA type="linear" slope="1" /></feComponentTransfer></filter>
      <linearGradient id="kzv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={.6} /><stop offset=".5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={.7} /></linearGradient></defs>
    {/* небо (18.12 «недетальное, луна плохо»): градиент к дымке у горизонта, Млечный путь, звёзды разной яркости с мерцанием,
        объёмные облака из шума с подсветкой луной, луна с морями и кратерами, мягкий ореол без жёсткого края */}
    <defs><linearGradient id="wSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050913" /><stop offset=".45" stopColor="#101a36" /><stop offset=".85" stopColor="#24305a" /><stop offset="1" stopColor="#3a4470" /></linearGradient>
      <radialGradient id="wHalo"><stop offset="0" stopColor="#e8eeff" stopOpacity=".5" /><stop offset=".18" stopColor="#b0c0f0" stopOpacity=".22" /><stop offset=".5" stopColor="#6a80c0" stopOpacity=".07" /><stop offset="1" stopColor="#6a80c0" stopOpacity="0" /></radialGradient>
      <radialGradient id="wMoon" cx=".42" cy=".38" r=".62"><stop offset="0" stopColor="#fdfdf8" /><stop offset=".75" stopColor="#e6e8ec" /><stop offset="1" stopColor="#b4bac8" /></radialGradient>
      <filter id="wMare"><feGaussianBlur stdDeviation="3" /></filter><filter id="wMilk"><feGaussianBlur stdDeviation="22" /></filter>
      <filter id="wCl" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".0032 .011" numOctaves={5} seed={31} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  4.4 0 0 0 -2.25" result="a" /><feGaussianBlur in="a" stdDeviation={1.1} result="ab" />
        <feDiffuseLighting in="ab" surfaceScale={9} diffuseConstant={1.05} lightingColor="#9aa8d8" result="lit"><feDistantLight azimuth={-35} elevation={30} /></feDiffuseLighting>
        <feComposite in="lit" in2="ab" operator="in" result="c" /><feColorMatrix in="c" type="matrix" values=".55 0 0 0 .02  0 .58 0 0 .03  0 0 .7 0 .07  0 0 0 .85 0" /></filter>
      <linearGradient id="wClM" x1="0" y1="0" x2="0" y2="1"><stop offset=".05" stopColor="#fff" stopOpacity="0" /><stop offset=".25" stopColor="#fff" stopOpacity=".9" /><stop offset=".6" stopColor="#fff" stopOpacity=".55" /><stop offset=".85" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <mask id="wClMask" maskUnits="userSpaceOnUse" x="-300" y="0" width="1700" height="1000"><rect x={-300} y={0} width={1700} height={1000} fill="url(#wClM)" /></mask></defs>
    <rect width={1080} height={1920} fill="url(#wSky)" />
    <path d="M-200,900 Q300,520 1300,-80 L1300,140 Q380,600 -200,1060Z" fill="#8a9ad8" opacity={.1} filter="url(#wMilk)" />
    {Array.from({ length: 220 }, (_, i) => { const x = hash(i) * 1080, y = hash(i + 50) * 950; const big = hash(i + 11) > .94; const tw = .55 + .45 * Math.sin(t * (1.5 + hash(i) * 3) + i);
      return <g key={'st' + i}><circle cx={x} cy={y} r={big ? 2.2 : .6 + hash(i + 9) * 1.1} fill={hash(i + 4) > .82 ? '#ffe8d0' : '#e8eeff'} opacity={(big ? .9 : .35 + hash(i + 2) * .35) * tw} />
        {big && <path d={`M${x - 7},${y} L${x + 7},${y} M${x},${y - 7} L${x},${y + 7}`} stroke="#e8eeff" strokeWidth={.8} opacity={.5 * tw} />}</g>; })}
    <circle cx={810} cy={330} r={420} fill="url(#wHalo)" />
    <Moon x={810} y={330} r={50} halo={false} />
    <g mask="url(#wClMask)"><g transform={`translate(${-t * 6},0)`}><rect x={-300} y={0} width={1800} height={1000} filter="url(#wCl)" /></g></g>
    {/* 18.12: ночной Атырау без света — по фото набережной Урала 2024 г. (zakon.kz, после паводка) и 2019 г. (weproject.media):
        вид вдоль набережной — плитка, белый парапет, кованые перила, чёрные фонари (не горят), тополя с побелёнными стволами;
        через Урал — Центральный мост на парных опорах, дальше — висячий пешеходный мост с П-образными пилонами */}
    <g style={{ filter: 'brightness(2.1) contrast(1.15)' } as any}>
      {/* дальний берег: дома с тёмными окнами */}
      {[[0, 930, 110], [120, 950, 90], [220, 920, 70], [600, 945, 80], [700, 925, 60]].map(([x, y, w], i) => <g key={'hb' + i}><rect x={x} y={y} width={w} height={1000 - y} fill="#0c1120" />
        {Array.from({ length: Math.floor((1000 - y) / 20) * 4 }, (_, k) => <rect key={k} x={x + 6 + (k % 4) * (w - 12) / 4} y={y + 8 + Math.floor(k / 4) * 20} width={(w - 12) / 4 - 5} height={10} fill="#060912" />)}</g>)}
      {/* висячий пешеходный мост — вдали */}
      <g transform="translate(60,0)">{[[120, 860], [520, 860]].map(([x, y], i) => <g key={i}><rect x={x - 12} y={y} width={6} height={140} fill="#1e4a52" /><rect x={x + 6} y={y} width={6} height={140} fill="#173c44" /><rect x={x - 14} y={y - 3} width={28} height={7} fill="#1e4a52" /></g>)}
        <path d="M-80,990 Q20,975 117,860 Q320,1010 523,860 Q620,975 720,990" stroke="#2a4a52" strokeWidth={2.4} fill="none" />
        {Array.from({ length: 18 }, (_, i) => { const x = 130 + i * 22; const k = (x - 120) / 400; return <line key={i} x1={x} y1={860 + 4 * 75 * k * (1 - k) * 1.6} x2={x} y2={990} stroke="#24404a" strokeWidth={1} />; })}
        <rect x={-80} y={988} width={800} height={5} fill="#1c3038" /></g>
      {/* Центральный мост — ближе: балочный, на парных опорах, с перилами и фонарями */}
      <g><path d="M-40,960 L1120,900 L1120,940 L-40,1000Z" fill="#1a2030" /><path d="M-40,1000 L1120,940 L1120,952 L-40,1012Z" fill="#0e121c" />
        {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-40 + i * 40} y1={960 - i * 2.07} x2={-40 + i * 40} y2={946 - i * 2.07} stroke="#2a3244" strokeWidth={2} />)}<path d="M-40,946 L1120,884" stroke="#2a3244" strokeWidth={2} />
        {[80, 330, 580, 830].map((x, i) => { const y = 1004 - x * .052; return <g key={i}><rect x={x - 22} y={y} width={14} height={1080 - y} fill="#141a26" /><rect x={x + 8} y={y} width={14} height={1080 - y} fill="#10151f" /><rect x={x - 26} y={y} width={52} height={10} fill="#1a2030" /></g>; })}
        {[200, 520, 840].map((x, i) => { const y = 950 - x * .052; return <g key={'bl' + i}><line x1={x} y1={y} x2={x} y2={y - 46} stroke="#2a3244" strokeWidth={3} /><circle cx={x} cy={y - 48} r={4} fill="#2a3244" /></g>; })}</g>
      {/* Урал */}
      <path d="M0,1000 L1080,940 L1080,1120 L560,1920 L0,1920Z" fill="#0a0f1c" />
      {Array.from({ length: 22 }, (_, i) => { const y = 1030 + i * 38, w = 40 + hash(i + 4) * 90; return <line key={'rv' + i} x1={hash(i) * (560 - i * 20)} y1={y} x2={hash(i) * (560 - i * 20) + w} y2={y} stroke="#2a3456" strokeWidth={2} opacity={.5} />; })}
      {/* набережная в перспективу: плитка, парапет, кованые перила, фонари, тополя */}
      <path d="M1080,1060 L1080,1920 L520,1920 L860,1060Z" fill="#1a1c22" />
      {Array.from({ length: 14 }, (_, i) => { const k = i / 13; const y = 1060 + Math.pow(k, 1.6) * 860; const xl = 860 - (860 - 520) * Math.pow(k, 1.6); return <line key={'pt' + i} x1={xl} y1={y} x2={1080} y2={y} stroke="#24262e" strokeWidth={2} />; })}
      <path d="M860,1060 L520,1920 L470,1920 L850,1060Z" fill="#c8c4b8" opacity={.32} />{/* белый парапет */}
      <path d="M850,1040 L470,1820" stroke="#1a1e2a" strokeWidth={5} />{Array.from({ length: 26 }, (_, i) => { const k = Math.pow(i / 25, 1.5); const x = 850 - 380 * k, y = 1040 + 780 * k; const h = 22 + 90 * k; return <g key={'rl' + i}><line x1={x} y1={y} x2={x} y2={y + h} stroke="#1a1e2a" strokeWidth={1.5 + 3 * k} />{i % 2 === 0 && <circle cx={x - 6 * k} cy={y + h * .5} r={2 + 6 * k} fill="none" stroke="#1a1e2a" strokeWidth={1 + 2 * k} />}</g>; })}
      {[0, .22, .5, .9].map((k, i) => { const x = 880 - 320 * k, y = 1080 + 760 * k, h = 90 + 520 * k; return <g key={'lp' + i}><rect x={x - 2 - 4 * k} y={y - h} width={4 + 8 * k} height={h} fill="#101218" /><path d={`M${x},${y - h} q${-14 - 30 * k},0 ${-16 - 34 * k},${10 + 30 * k}`} stroke="#101218" strokeWidth={3 + 5 * k} fill="none" /><path d={`M${x - 26 - 46 * k},${y - h + 8 + 26 * k} l${12 + 20 * k},0 l-3,${12 + 24 * k} l${-6 - 14 * k},0Z`} fill="#1e222c" /></g>; })}
      {/* тополя вдоль набережной (по фото — побелённые стволы); декабрь, без листьев; объём: ствол-цилиндр, луна справа */}{[[930, 1120, .42, 3], [975, 1290, .75, 7], [945, 1650, 1.35, 11]].map(([x, y, k, sd], i) => <Poplar3 key={'tr' + i} x={x} base={y} s={k} t={t} seed={sd} />)}
    </g>
    <rect width={1080} height={1920} filter="url(#kzn)" opacity={.3} />
    {Array.from({ length: 6 }, (_, i) => { const y = (hash(fr + i * 11) * 1920) | 0; return <rect key={i} x={0} y={y} width={1080} height={4 + hash(i + fr) * 30} fill="#fff" opacity={.08 + hash(i * 5 + fr) * .12} />; })}
    <rect width={1080} height={1920} fill="url(#kzv)" />
    <g opacity={glitch ? .25 : .7} transform={`translate(${glitch ? 14 : 0},0)`} fontFamily="Mont" fontWeight={900} textAnchor="middle">
      <text x={540} y={560} fontSize={66} fill="#f4f1ea" letterSpacing={6}>АТЫРАУ · ОРАЛ</text><text x={540} y={650} fontSize={66} fill="#f4f1ea" letterSpacing={6}>АКТОБЕ · АКТАУ</text>
      <text x={540} y={760} fontSize={44} fill="#ff6a6a" letterSpacing={10} opacity={.6 + .4 * Math.sin(t * 9)}>НЕТ СИГНАЛА</text></g>
  </svg></AbsoluteFill>; };

// ── 2026-12-15 v23 (пользователь: «выходит из дома — толпа негодует, кто-то не может связаться с родителями, кто-то не может найти парня;
// потом маршрутка; потом по всему Казахстану; потом маршрут; переход — водитель негодует, Диас ищет в такси Аружан; светофоры — пробка;
// следующий маршрут — девочка плачет, наши идут к ней, несётся КамАЗ») ──

// толпа у дома: женщина звонит маме, девушка не может найти парня; наши за ними — узнают себя
export const Street3: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(-40, 40, t / 4.2), z: lerp(1.15, 1.25, t / 4.2), y: 120 };
  const s1 = tk('zhen', T), s2 = tk('dev', T);
  return <Shot t={t} id="st"><AbayAll t={t} cam={cam} crowd={16} blur={2} />
    <Layer cam={cam} p={1}>{(['dias', 'beka', 'alik', 'alish'] as const).map((w, i) => <Fig key={w} who={w} x={420 + i * 90} y={1640 + (i % 2) * 14} s={.42} t={t} look={[i < 2 ? .4 : -.3, 0]} seed={i + 20} torch={w === 'alik' ? 1 : 0} expr="worried" />)}</Layer>
    <Fore cam={cam}>
      {/* женщина: телефон у уха, второй рукой машет — «ответь же» */}
      <Fig who="g6" x={900} y={2060} s={.78} t={t} expr={s1 ? 'annoyed' : 'worried'} talk={s1} look={[-.3, -.1]} seed={41} lean={s1 ? -4 : 0}
        arms={[{ hand: [-105, 10], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#eaf2ff', hint: [-1, -.6] }, { hand: [200, 260 + Math.sin(t * 7) * 40], pose: 'open_palm', hint: [1, .2] }]} />
      {/* девушка: смотрит в телефон, «не в сети», вот-вот заплачет */}
      <Fig who="c1" x={170} y={2080} s={.8} t={t} expr="sad" talk={s2} look={[.1, .5]} seed={42} phone={1} bs={{ brow: .6 /* posecheck-ok: старый кадр, не в монтаже */ }} />
      <Pool x={300} y={1820} w={180} o={.35} />
    </Fore></Shot>; };

// маршрутка: белый микроавтобус с высокой крышей, табличка с номером и остановками; парень выпрыгивает без оплаты, водитель кричит из окна
export const Marsh: React.FC<{ x: number; y: number; s?: number; t: number; door?: number }> = ({ x, y, s = 1, t, door = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`}><Foot n="marsh" x={0} y={0} />
  <ellipse cx={0} cy={6} rx={470} ry={18} fill="#000" opacity={.55} />
  <path d="M-440,-40 L-440,-400 Q-440,-430 -410,-430 L300,-430 Q340,-430 360,-400 L430,-230 Q450,-200 450,-170 L452,-40Z" fill="#eceef0" />
  <path d="M-440,-150 L452,-150 L452,-130 L-440,-130Z" fill="#c8302a" />
  {Array.from({ length: 4 }, (_, i) => <rect key={i} x={-420 + i * 150} y={-390} width={130} height={170} rx={8} fill="#0c1220" />)}
  {/* силуэты пассажиров в окнах */}{Array.from({ length: 4 }, (_, i) => <g key={i}><circle cx={-355 + i * 150} cy={-300} r={30} fill="#1e2636" /><path d={`M${-400 + i * 150},-220 Q${-355 + i * 150},-280 ${-310 + i * 150},-220Z`} fill="#1e2636" /></g>)}
  {/* сдвижная дверь открыта */}<rect x={180} y={-400} width={120} height={360} fill={door ? '#05070c' : '#dfe2e6'} stroke="#9aa0a8" strokeWidth={4} />
  {/* лобовое и водитель */}<path d="M310,-400 L350,-400 L420,-235 L310,-235Z" fill="#0c1220" /><circle cx={360} cy={-300} r={26} fill="#2a2e3a" />
  {/* табличка маршрута за стеклом */}<rect x={-300} y={-410} width={300} height={62} rx={4} fill="#f4e04a" /><text x={-150} y={-370} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={34} fill="#1a1a1a">№ 37</text>
  <rect x={-430} y={-130} width={170} height={30} fill="#f4f0e4" /><text x={-345} y={-108} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={15} fill="#1a1a1a">Абая · Сайран</text>
  <rect x={-440} y={-40} width={892} height={14} fill="#2a2c34" />
  {[-300, 300].map(wx => <g key={wx}><circle cx={wx} cy={-28} r={48} fill="#0a0a0e" /><circle cx={wx} cy={-28} r={22} fill="#5a5e68" /></g>)}
  <rect x={430} y={-120} width={24} height={30} rx={4} fill="#fff6dc" /><circle cx={444} cy={-105} r={160} fill="url(#fWarm)" opacity={.6} />
  {/* аварийка мигает */}{Math.sin(t * 9) > 0 && <g><rect x={-446} y={-120} width={14} height={30} fill="#ffa030" /><circle cx={-440} cy={-105} r={60} fill="#ffa030" opacity={.3} /></g>}
  <rect x={-440} y={-430} width={892} height={390} fill="#0a1024" opacity={.3} />
</g>;
export const Marsh3: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(-60, 60, t / 4.6), z: lerp(1.25, 1.1, ease(t, 2.6, 4.4)), y: lerp(80, 20, ease(t, 2.6, 4.4)) };
  return <Shot t={t} id="mr"><AbayBack t={t} cam={cam} />
    <Layer cam={cam} p={.7}><Curb y={ABAY.road0 - 20} /><Road y0={ABAY.road0} y1={ABAY.road1} median /><Marsh x={480} y={1270} s={.66} t={t} />
      <Fig who="cond" x={650} y={1276} s={.3} t={t} talk={tk('cond', T)} expr="annoyed" look={[.6, 0]} seed={5} arms={[{ hand: [-80, 300], pose: 'fist', hint: [-1, .4] }, { hand: [220, 40], pose: 'point_side', hint: [1, -.2] }]} /></Layer>
    <NearWalk t={t} cam={cam} stop={{ x: 760, broke: 0 }} />
    <Layer cam={cam} p={1}><Fig who="thief" x={lerp(620, 1300, clamp((t - .2) / 2.6))} y={1560} s={.32} t={t} walk={1} run look={[.6, 0]} seed={4} /></Layer>
    <Fore cam={cam}><Fig who="beka" x={300} y={2100} s={.78} t={t} m={t > 2 ? 'laugh' : undefined} yaw={30} look={[.5, 0]} seed={6} dark={.8} />
      <Fig who="dias" x={80} y={2160} s={.82} t={t} look={[.6, 0]} seed={7} dark={.85} /></Fore></Shot>; };

// такси и пробка: крупно — Диас заглядывает в окно такси («Аружан?!» — не она); отъезд — светофоры мёртвые, пробка на весь проспект
export const Taxi3: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: 0, z: 1.2, y: 120 };
  const zo = ease(t, 1.6, 3.1); const Z = lerp(1.9, 1, zo); const fx = lerp(700, 540, zo), fy = lerp(1600, 960, zo);
  const JAM: CarSpec[] = Array.from({ length: 30 }, (_, i) => ({ x0: -400 + (i % 6) * 300 + (Math.floor(i / 6) % 2) * 140, v: 0, lane: [5, 4, 3, 2, 1][Math.floor(i / 6) % 5], col: ['#d8d8dc', '#1e2028', '#7a7e88', '#8a2a2a', '#2a3e6a', '#e8e8ec'][i % 6], kind: i % 5 === 2 ? 'suv' : i % 7 === 3 ? 'taxi' : 'sedan' }));
  const pasLook: [number, number] = t > .9 ? [.7, 0] : [0, 0];
  return <Shot t={t} id="tx"><g transform={`translate(540,960) scale(${Z}) translate(${-fx},${-fy})`}>
    <AbayAll t={t} cam={cam} cars={JAM} crowd={5} blur={1} />
    <TLight x={160} base={1520} s={1.5} hang={120} />
    {/* передние ряды пробки: бампер к бамперу, фары и стопы горят */}
    {[-140, 360, 860, 1300].map((x, i) => <Car key={'r' + i} x={x} y={1560} s={.9} col={['#7a7e88', '#1e2028', '#8a2a2a', '#d8d8dc'][i]} t={t} lights={1} brake={1} beam={.3} />)}
    {[-260, 1180].map((x, i) => <Car key={'f' + i} x={x} y={1800} s={1.15} col={['#2a3e6a', '#e8e8ec'][i]} t={t} lights={1} brake={1} beam={.3} />)}
    <Car x={560} y={1800} s={1.15} kind="taxi" col="#e8e8ec" t={t} lights={1} brake={1} beam={.3} driver="g4" dlook={pasLook} />
    <Fig who="dias" x={830} y={1900} s={.42} t={t} lean={-8} expr={t < .9 ? 'worried' : 'sad'} talk={tk('dias', T)} look={[-.7, .1]} seed={3}
      arms={[{ hand: [-150, 230], pose: 'open_palm', hint: [-1, .2] }, { hand: [96, 545], pose: 'relaxed' }]} />
    <Fig who="alik" x={1110} y={1960} s={.5} t={t} talk={tk('alik', T)} expr="focus" torch={1} seed={1} look={[-.4, -.3]} arms={zo > .5 ? [{ hand: [-90, 540], pose: 'relaxed' }, { hand: [-260, -200], pose: 'point_up', hint: [-1, -.2] }] : undefined} />
    <Fig who="beka" x={1190} y={2000} s={.52} t={t} look={[-.5, 0]} seed={2} /><Fig who="alish" x={1040} y={2040} s={.52} t={t} look={[-.5, 0]} seed={4} dark={.6} />
  </g></Shot>; };

// девочка плачет на той стороне Фурманова, ищет маму; наши слышат и идут к ней
export const Runner4: React.FC<ShotP> = ({ t, T }) => { const b6 = vo('b6', T, t); const go = ease(t, b6 + .6, b6 + 1.6);
  const cam: Cam2 = { x: lerp(0, 60, t / 3.4), z: lerp(1.3, 1.75, ease(t, 0, 2.2)), y: lerp(60, 200, ease(t, 0, 2.2)) };
  return <Shot t={t} id="rn4"><FurmBack t={t} cam={cam} truckX={-900} broke={false} />
    <Layer cam={cam} p={.7}><Pool x={600} y={1085} w={90} o={.4} />
      <Fig who="kid" x={600} y={1080} s={.2} t={t} expr="sad" talk={tk('kid', T)} look={[Math.sin(t * 1.5) * .6, .1]} seed={4} arms={[{ hand: [-30, 120], pose: 'fist', hint: [-1, .6] }, { hand: [30, 120], pose: 'fist', hint: [1, .6] }]} /></Layer>
    <FurmNear t={t} cam={cam} />
    <Fore cam={cam} k={.4}>
      <Fig who="alik" x={lerp(860, 760, go)} y={lerp(2100, 1960, go)} s={.82} t={t} back={go > .3} walk={go > 0 && go < 1 ? 1 : 0} torch={1} look={[-.3, -.2]} seed={1} />
      <Fig who="beka" x={lerp(300, 420, go)} y={lerp(2080, 1950, go)} s={.8} t={t} back={go > .3} walk={go > 0 && go < 1 ? 1 : 0} expr="worried" talk={tk('beka', T)} look={[.4, -.3]} seed={5}
        arms={t > b6 - .2 && go < .3 ? [{ hand: [-90, 540], pose: 'relaxed' }, { hand: [300, -80], pose: 'point_side', hint: [1, -.2] }] : undefined} />
      <Fig who="dias" x={lerp(80, 220, go)} y={2160} s={.84} t={t} back={go > .3} walk={go > 0 && go < 1 ? 1 : 0} look={[.5, -.2]} seed={6} dark={.7} />
    </Fore></Shot>; };
