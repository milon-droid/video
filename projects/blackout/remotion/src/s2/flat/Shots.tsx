// с.2 в 2D: уличные планы (сценарий ep2-scenario-v10.md, сцены 3–8). Камера Cam2 — наезды/панорамы/ручная тряска; герои всегда при деле.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { RigDefs, Person } from '../../s1/rig';
import { ShotP } from '../common2';
import { VO_AT } from '../timeline.mjs';
import { tk } from '../common2';
import { ease, lerp, clamp, handheld, shake } from '../kit';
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
const AbayAll: React.FC<{ t: number; cam: Cam2; cars?: CarSpec[]; blur?: number; stop?: { x: number; broke: number }; sign?: any; crowd?: number; zebra?: [number, number]; tl?: number[]; trees?: number[] }> =
  ({ t, cam, cars = STOPPED, blur = 0, stop, sign, crowd = 9, zebra, tl, trees }) => <g style={blur ? { filter: `blur(${blur}px)` } : undefined}>
  <AbayBack t={t} cam={cam} />
  <Layer cam={cam} p={.42}><Crowd y0={996} y1={1008} n={12} t={t} s0={.085} s1={.095} seed={30} dark={.85} /></Layer>
  <RoadLayer t={t} cam={cam} cars={cars} zebra={zebra} tl={tl} />
  <NearWalk t={t} cam={cam} stop={stop} sign={sign} trees={trees} />
  {crowd > 0 && <Layer cam={cam} p={1}><Crowd y0={1370} y1={1490} n={crowd} t={t} s0={.2} s1={.25} seed={7} /></Layer>}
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
      return k > 0 ? <g key={w}>{w === 'alik' && <Pool x={x + 120} y={y + 40} w={300} o={.55} />}<Fig who={w} x={x} y={y} s={s} t={t} walk={1} torch={w === 'alik' ? 1 : 0} phone={w === 'beka' ? 1 : 0} outfit={w === 'dias' ? 'jacket' : undefined} seed={i} look={[w === 'alish' ? -.5 : .1, 0]} /></g> : null; }).reverse()}</Fore>
    <FgTrunk x={30} w={150} />
    <Leaves t={t} n={6} />
  </Shot>; };
// ── РЁВ НАД ДВОРОМ (yard): герои спиной к нам, задирают головы — над крышей проходит самолёт ──
export const Yard2: React.FC<ShotP> = ({ t, T }) => { const roar = vo('n5', T, t) - .4; const [sx, sy] = shake(t, roar + .3, 1.2, 12); const cam: Cam2 = { z: lerp(1.0, 1.06, t / 3.7), y: lerp(-80, -200, ease(t, roar, roar + 1)) };
  const up = ease(t, roar, roar + .5);
  return <Shot t={t} id="yd" sh={[sx, sy]}><YardSet t={t} cam={cam} />
    <Layer cam={cam} p={.12}>{JET(t, roar)}</Layer>
    <Fore cam={cam}>{(['beka', 'alik', 'dias', 'alish'] as const).map((w, i) => <Fig key={w} who={w} x={150 + i * 260} y={2020 + (i % 2) * 50} s={.78} t={t} back look={[0, lerp(0, -.8, up)]} torch={w === 'alik' ? 1 : 0} outfit={w === 'dias' ? 'jacket' : undefined} seed={i} dark={.8}
      arms={w === 'beka' && up > .5 ? [{ hand: [-60, 120], pose: 'open_palm', hint: [-1, .5] }, { hand: [96, 545], pose: 'relaxed' }] : undefined} />)}</Fore>
  </Shot>; };

// ── АБАЯ: рёв, стекло остановки лопается, толпу выдавливает на дорогу, машины визжат и встают ──
const CARS_JET: CarSpec[] = [{ x0: -400, v: 300, lane: 4, col: '#d8d8dc', stop: 380, brakeAt: .55 }, { x0: -900, v: 320, lane: 5, kind: 'suv', col: '#1e2028', stop: -60, brakeAt: .6 },
  { x0: 1300, v: -280, lane: 1, kind: 'taxi', col: '#e8e8ec', stop: 700, brakeAt: .7 }, { x0: 1700, v: -300, lane: 2, col: '#8a2a2a', stop: 1150, brakeAt: .8 }, { x0: 600, v: 260, lane: 3, col: '#7a7e88', stop: 980, brakeAt: .5 }];
export const Jet3: React.FC<ShotP> = ({ t }) => { const [sx, sy] = shake(t, .25, 1.4, 16); const cam: Cam2 = { x: lerp(-40, 40, t / 2.6), z: lerp(1.0, 1.06, t / 2.6), y: -60 }; const surge = ease(t, .5, 1.6);
  return <Shot t={t} id="jt" sh={[sx, sy]}><AbayAll t={t} cam={cam} cars={CARS_JET} crowd={0} stop={{ x: 600, broke: ease(t, .35, 1.2) }} sign={{ x: 30, kz: 'Абай даңғылы', ru: 'проспект Абая' }} />
    <Layer cam={cam} p={.12}>{JET(t, -.2, 300)}</Layer>
    <Layer cam={cam} p={1}><g transform={`translate(0,${-surge * 300})`}><Crowd y0={1380} y1={1460} n={8} t={t * 2} s0={.19} s1={.23} seed={5} surge={surge} /></g>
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
      <Fig who="dias" x={640} y={2080} s={.8} t={t} expr="shock" outfit="jacket" lean={-14} look={[-.5, .2]} seed={3} arms={[{ hand: [-190, 0], pose: 'open_palm', view: 'back', hint: [-1, -.5] }, { hand: [96, 545], pose: 'relaxed' }]} />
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
      <Fig who="dias" x={230} y={2000} s={.72} t={t} walk={1} outfit="jacket" seed={2} look={[.5, .2]} />
      <Fig who="alik" x={620} y={2040} s={.78} t={t} walk={1 - trip * .8} torch={1} lean={trip * 22 - back * 20} expr={trip > .5 && back < .8 ? 'shock' : 'focus'} look={[0, .5]} seed={1} />
      <Cat x={lerp(420, 860, t / 2)} y={1960} s={1.5} t={t} /></Fore>
  </Shot>; };
// бегущий мужчина, плачущий мальчик, Бека садится к нему — светит телефоном вверх, мать выхватывает сына
export const Runner3: React.FC<ShotP> = ({ t, T }) => { const d9 = vo('d9', T, t), b6 = vo('b6', T, t); const crouch = t > d9 - .2; const mom = ease(t, b6 + .4, b6 + 1.0);
  const cam: Cam2 = { x: lerp(60, 0, ease(t, 0, 1)), z: lerp(1.5, 1.6, ease(t, d9, d9 + 1.5)), y: 260 };
  return <Shot t={t} id="rn"><AbayAll t={t} cam={cam} blur={3} />
    <Fore cam={cam}>
      <Fig who="c1" x={lerp(-200, 1300, t / 1.3)} y={1760} s={.5} t={t} walk={1} run look={[-.6, 0]} seed={3} />
      <Fig who="dias" x={170} y={2080} s={.8} t={t} outfit="jacket" expr="annoyed" talk={tk('dias', T)} look={[.5, 0]} seed={6} />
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
export const Cradle3: React.FC<ShotP> = ({ t }) => { const cam: Cam2 = { y: lerp(-320, 120, ease(t, 0, 2.2)), z: 1.1 }; const sw = Math.sin(t * 2.3) * 6;
  return <Shot t={t} id="cr"><Layer cam={cam} p={.1}><Sky t={t} h={2400} /></Layer>
    <Layer cam={cam} p={.7}><rect x={140} y={-700} width={800} height={2600} fill="#26304a" />{Array.from({ length: 24 }, (_, f) => Array.from({ length: 6 }, (_, c) => <rect key={f + '-' + c} x={160 + c * 130} y={-680 + f * 104} width={118} height={92} fill="url(#fGlass)" stroke="#5a6478" strokeWidth={3} />))}
      <rect x={140} y={-700} width={800} height={2600} fill="#0a1024" opacity={.25} />
      <g transform={`translate(540,${540}) rotate(${sw})`}><line x1={-170} y1={-1300} x2={-170} y2={-110} stroke="#1a1a20" strokeWidth={5} /><line x1={170} y1={-1300} x2={170} y2={-110} stroke="#1a1a20" strokeWidth={5} />
        <Fig who="wash" x={-80} y={40} s={.26} t={t} m="wave" seed={2} /><Fig who="g2" x={90} y={40} s={.26} t={t} m="wave_hi" seed={3} talk />
        <rect x={-210} y={-40} width={420} height={90} fill="#e8b020" stroke="#2a2a30" strokeWidth={6} /><path d="M-210,-40 L-210,-120 L210,-120 L210,-40" stroke="#2a2a30" strokeWidth={6} fill="none" /><text x={0} y={22} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={30} fill="#2a2a30">БИІКТІК</text></g></Layer>
    <Layer cam={cam} p={1}><Pave y0={1760} y1={2700} /></Layer>
    <Fore cam={cam}><g transform={`translate(0,${-(cam.y ?? 0)})`}><Fig who="alik" x={560} y={2300} s={.9} t={t} back torch={1} look={[0, -.9]} seed={1} dark={.85} arms={t > 1.4 ? [{ hand: [-260, 260], pose: 'open_palm', hint: [-1, .2] }, { hand: [260, 260], pose: 'open_palm', hint: [1, .2] }] : undefined} /></g></Fore></Shot>; };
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
      <Fig who="dias" x={80} y={2160} s={.82} t={t} outfit="jacket" look={[.6, 0]} seed={7} dark={.85} /></Fore></Shot>; };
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
      <Fig who="dias" x={90} y={2160} s={.82} t={t} outfit="jacket" look={[.4, 0]} seed={3} /></Fore></Shot>; };

// ── ПЕРЕКРЁСТОК АБАЯ / НАЗАРБАЕВА (в народе Фурманова): зебра, такси тормозит в метре от Беки, таксист орёт, радио про Атырау ──
export const Cross3: React.FC<ShotP> = ({ t, T }) => { const m1 = vo('m1', T, t), b3 = vo('b3', T, t), rd = vo('rd', T, t); const [sx, sy] = shake(t, .15, .4, 10);
  const wide = t < m1 - .1; const cam: Cam2 = wide ? { x: 0, z: 1.15, y: 0 } : { x: 120, z: lerp(1.7, 1.85, ease(t, rd, rd + 3)), y: 330 };
  const taxiX = lerp(-700, 300, 1 - Math.pow(1 - clamp(t / .5), 2)); const radio = t > rd ? .6 + .4 * Math.sin(t * 20) : 0;
  if (wide) return <Shot t={t} id="cx" sh={[sx, sy]}><AbayAll t={t} cam={cam} cars={[{ x0: taxiX, v: 0, lane: 4, kind: 'taxi', col: '#e8e8ec' }]} zebra={[430, 650]} tl={[330, 940]} crowd={5} sign={{ x: 60, kz: 'Назарбаев даңғылы', ru: 'проспект Назарбаева' }} />
    <Layer cam={cam} p={.7}>{(['alik', 'beka', 'dias', 'alish'] as const).map((w, i) => <Fig key={w} who={w} x={470 + i * 50} y={1170 + i * 24} s={.17} t={t} walk={1 - clamp(t * 2)} torch={w === 'alik' ? 1 : 0} seed={i} outfit={w === 'dias' ? 'jacket' : undefined} />)}</Layer></Shot>;
  return <Shot t={t} id="cx" sh={[sx, sy]}><AbayAll t={t} cam={cam} cars={[]} zebra={[430, 650]} tl={[330, 940]} crowd={4} blur={3} />
    <Fore cam={cam} k={.6}>
      <TLight x={170} base={1150} s={1.5} hang={120} />
      <Fig who="alish" x={1000} y={1700} s={.5} t={t} look={[-.3, .1]} seed={4} /><Fig who="alik" x={860} y={1690} s={.5} t={t} torch={1} look={[-.4, 0]} seed={3} />
      <Car x={330} y={1760} s={1.4} dir={1} kind="taxi" col="#e8e8ec" t={t} brake={1} beam={.5} />
      <Z zy={1761}><g transform="translate(470,1520)"><Fig who="drv" x={0} y={0} s={.3} t={t} talk={tk('drv', T)} expr="annoyed" look={[.6, 0]} seed={5} arms={[{ hand: [300, 120], pose: 'fist', hint: [1, .2] }, { hand: [96, 545], pose: 'relaxed' }]} /></g>      </Z><Z zy={1762}><g><path d="M345,1606 L580,1606 L590,1700 L345,1700Z" fill="#e8e8ec" /><rect x={345} y={1650} width={245} height={20} fill="#f0c020" /><path d="M345,1606 L590,1606" stroke="#000" strokeOpacity={.3} strokeWidth={3} />
      {radio > 0 && <circle cx={420} cy={1560} r={160} fill="url(#fWarm)" opacity={radio * .55} />}</g></Z>
      <Fig who="beka" x={760} y={1990} s={.78} t={t} talk={tk('beka', T)} expr={t > rd + 1 ? 'sad' : 'annoyed'} look={[-.6, 0]} seed={1} arms={t > b3 - .2 && t < rd + .6 ? [{ hand: [-90, 540], pose: 'relaxed' }, { hand: [-250, -300], pose: 'point_up', hint: [-1, .3] }] : undefined} />
      <Fig who="dias" x={960} y={2060} s={.82} t={t} outfit="jacket" look={[-.5, 0]} seed={2} arms={t > rd + 2.4 ? [{ hand: [-260, 160], pose: 'open_palm', hint: [-1, .3] }, { hand: [96, 545], pose: 'relaxed' }] : undefined} />
    </Fore></Shot>; };

// ── НАЗАРБАЕВА (Фурманова): разбита витрина, выносят коробки, задом стоит самосвал; вдали мигалки; «Полиция! Сюда!» ──
export const DumpTruck: React.FC<{ x: number; y: number; s?: number; t: number; dir?: 1 | -1; lights?: number }> = ({ x, y, s = 1, t, dir = 1, lights = 1 }) => <g transform={`translate(${x},${y}) scale(${s * dir},${s})`}>
  {lights > 0 && <path d="M330,-130 L1300,-300 L1300,80 L330,-90Z" fill="url(#fBeamR)" opacity={lights} />}
  <ellipse cx={0} cy={8} rx={420} ry={22} fill="#000" opacity={.55} />
  <path d="M-420,-90 L-420,-330 L120,-330 L150,-90Z" fill="#8a6a2a" /><path d="M-420,-330 L120,-330 L110,-300 L-410,-300Z" fill="#6a4a1a" />{Array.from({ length: 5 }, (_, i) => <rect key={i} x={-380 + i * 100} y={-300} width={10} height={200} fill="#5a3a14" opacity={.6} />)}
  <path d="M170,-90 L170,-330 L280,-330 L340,-210 L340,-90Z" fill="#c8a020" /><path d="M190,-310 L270,-310 L320,-215 L190,-215Z" fill="#0c1220" /><rect x={330} y={-150} width={18} height={30} fill="#fff6dc" />
  <rect x={-430} y={-100} width={790} height={20} fill="#2a2a30" />
  {[-330, -190, 250].map(wx => <g key={wx}><circle cx={wx} cy={-40} r={60} fill="#0a0a0e" /><circle cx={wx} cy={-40} r={28} fill="#5a5e68" /></g>)}
  <rect x={-420} y={-330} width={770} height={330} fill="#0a1024" opacity={.3} /></g>;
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
  <Layer cam={cam} p={1}><Aryk y={1296} /><Pave y0={1334} y1={2400} />{[-60, 900].map((x, i) => <Tree key={i} x={x} base={1330} s={1.25} t={t} seed={90 + i} />)}</Layer>
</g>;
export const Rob3: React.FC<ShotP> = ({ t, T }) => { const a7 = vo('a7', T, t); const cam: Cam2 = { x: lerp(-40, 40, t / 3.1), z: lerp(1.3, 1.38, t / 3.1), y: 80 };
  return <Shot t={t} id="rb"><FurmBack t={t} cam={cam} loot />
    <Layer cam={cam} p={.3}><Flashers t={t} x={-160} y={1000} o={.9} r0={360} /></Layer>
    <Layer cam={cam} p={1}><AddrSign x={640} y={960} s={.8} kz="Назарбаев даңғылы" ru="проспект Назарбаева" /><rect x={760} y={1052} width={10} height={290} fill="#3a3c44" /></Layer>
    <Fore cam={cam}><Pool x={300} y={2050} w={380} o={.5} />
      <Fig who="dias" x={90} y={2180} s={.84} t={t} outfit="jacket" look={[.4, -.1]} seed={3} dark={.8} />
      <Fig who="alik" x={350} y={2120} s={.84} t={t} talk={tk('alik', T)} expr="focus" torch={1} look={[.4, -.1]} seed={1} arms={t > a7 - .3 ? [{ hand: [-210, -260], pose: 'open_palm', hint: [-1, .1] }, { hand: [96, 545], pose: 'relaxed' }] : undefined} />
      <Fig who="alish" x={640} y={2140} s={.82} t={t} look={[-.5, 0]} expr={t > a7 ? 'annoyed' : 'focus'} seed={2} /><FgTrunk x={1070} kind="post" w={80} /><Fig who="beka" x={900} y={2170} s={.82} t={t} look={[-.5, -.1]} seed={4} /></Fore></Shot>; };
// бабушку грабят через дорогу; Диас кричит «Держи его!»
export const Babu3: React.FC<ShotP> = ({ t, T }) => { const bb = vo('bb1', T, t); const fall = ease(t, bb - .3, bb + .2); const cam: Cam2 = { x: 40, z: lerp(2.3, 2.45, t / 3), y: 130 };
  return <Shot t={t} id="bb"><FurmBack t={t} cam={cam} truckX={-900} broke={false} />
    <Layer cam={cam} p={.7}><Pool x={600} y={1076} w={160} o={.35} /><Fig who="babu" x={560} y={1074} s={.22} t={t} expr="shock" talk={tk('babu', T)} lean={fall * -18} pose={fall > .5 ? 'crouch' : undefined} seed={1} torch={0} />
      <Fig who="thief" x={lerp(600, 980, ease(t, bb - .2, bb + 1.4))} y={1078} s={.22} t={t} walk={1} run seed={2} arms={[{ hand: [-80, 300], pose: 'fist', hint: [-1, .3], item: <rect x={-30} y={0} width={60} height={50} rx={8} fill="#5a2a3a" /> }, { hand: [80, 520], pose: 'relaxed' }]} /></Layer>
    <Fore cam={cam} k={.5}>
      <Fig who="beka" x={760} y={2240} s={.9} t={t} back seed={4} dark={.85} />
      <Fig who="dias" x={360} y={2200} s={.94} t={t} back talk={tk('dias', T)} outfit="jacket" look={[.2, -.2]} seed={3} dark={.8} arms={t > bb + .8 ? [{ hand: [-90, 540], pose: 'relaxed' }, { hand: [330, -160], pose: 'point_side', hint: [1, -.3] }] : undefined} /></Fore></Shot>; };
// все четверо бегом по зебре (профиль), «Через дорогу — бегом!»
export const Run3: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(-60, 140, t / 1.8), z: 1.7, y: 300 };
  return <Shot t={t} id="ru"><FurmBack t={t} cam={cam} truckX={-900} broke={false} blur={2} />
    <Fore cam={cam} k={.3}>{(['dias', 'alik', 'beka', 'alish'] as const).map((w, i) => <Fig key={w} who={w} x={lerp(380, 900, t / 1.8) - i * 190} y={1900 + (i % 2) * 60} s={.6} t={t * 1.6} m="walk" yaw={80} talk={tk(w, T)} outfit={w === 'dias' ? 'jacket' : undefined} torch={w === 'alik' ? 1 : 0} seed={i} look={[.7, 0]} />)}</Fore>
    <Leaves t={t} n={8} /></Shot>; };
// самосвал вылетает с Фурманова: сносит машины, разворачивается на тротуар — анфас, фары растут на весь кадр
export const TruckFront: React.FC<{ t: number }> = ({ t }) => <g>
  <rect x={-320} y={-700} width={640} height={260} fill="#7a5a24" /><rect x={-320} y={-700} width={640} height={26} fill="#5a3a14" />{Array.from({ length: 6 }, (_, i) => <rect key={i} x={-300 + i * 110} y={-680} width={12} height={240} fill="#5a3a14" opacity={.6} />)}
  <path d="M-290,-440 L290,-440 L300,-20 L-300,-20Z" fill="#c8a020" /><path d="M-290,-440 L290,-440 L300,-20 L-300,-20Z" fill="url(#fNoise)" opacity={.4} />
  <path d="M-250,-420 L250,-420 L262,-250 L-262,-250Z" fill="#0c1220" /><path d="M-250,-420 L-120,-420 L-210,-250 L-262,-250Z" fill="#fff" opacity={.08} />
  <g transform="translate(-120,-320) scale(.18)"><Person who="drv" x={0} y={0} s={1} t={t} expr="shock" L={{ dark: .9 }} noBody /></g>
  {[-1, 1].map(d => <g key={d}><rect x={d * 300 - (d > 0 ? 0 : 50)} y={-400} width={50} height={90} rx={6} fill="#1a1a20" /><line x1={d * 290} y1={-380} x2={d * 320} y2={-380} stroke="#1a1a20" strokeWidth={8} /></g>)}
  <rect x={-280} y={-230} width={560} height={130} rx={10} fill="#1e1e24" />{Array.from({ length: 11 }, (_, i) => <rect key={i} x={-250 + i * 46} y={-218} width={26} height={106} rx={4} fill="#3a3c44" />)}
  {[-1, 1].map(d => <g key={d}><rect x={d * 230 - 45} y={-220} width={90} height={60} rx={10} fill="#fff6dc" /><circle cx={d * 230} cy={-190} r={300} fill="url(#fWarm)" /></g>)}
  <rect x={-330} y={-100} width={660} height={60} rx={8} fill="#2a2a30" /><rect x={-80} y={-92} width={160} height={42} rx={4} fill="#e8eaee" stroke="#1a1a20" strokeWidth={3} /><text x={0} y={-62} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={24} fill="#1a1a20">412 KZA 02</text>
  {[-1, 1].map(d => <rect key={d} x={d * 270 - 50} y={-60} width={100} height={110} rx={22} fill="#0a0a0e" />)}
  <path d="M-200,-300 l60,40 l-30,20 l70,30" stroke="#dfe8ff" strokeWidth={3} fill="none" opacity={.6} />
</g>;
export const Truck3: React.FC<ShotP> = ({ t }) => { const k = ease(t, 0, 3); const s = lerp(.32, 1.55, k * k); const [sx, sy] = shake(t, .3, 2.5, 14 * k);
  return <Shot t={t} id="tk" sh={[sx, sy]}><FurmBack t={t} cam={{ z: 1.15, y: 40 }} truckX={-900} broke={false} />
    <Layer cam={{ z: 1.15, y: 40 }} p={.7}><Car x={lerp(400, -260, ease(t, .2, .8))} y={1200} s={.5} dir={-1} col="#7a7e88" t={t} lights={0} /><Car x={lerp(700, 1300, ease(t, 1.1, 1.6))} y={1250} s={.52} col="#d8d8dc" t={t} lights={0} brake={1} /></Layer>
    <Flashers t={t} x={540} y={1020} o={.5} r0={420} />
    <g transform={`translate(540,${lerp(1180, 1560, k)}) scale(${s})`}><ellipse cx={0} cy={50} rx={380} ry={36} fill="#000" opacity={.6} /><TruckFront t={t} /></g>
    <Fore cam={{}}><Fig who="babu" x={830} y={2150} s={.78} t={t} back seed={1} dark={.9} /><Fig who="beka" x={200} y={2200} s={.86} t={t} back seed={2} dark={.9} /></Fore>
    <rect width={1080} height={1920} fill="#fff4dc" opacity={Math.max(0, k - .72) * 1.5} style={{ mixBlendMode: 'screen' } as any} /></Shot>; };
// кабина самосвала изнутри: водитель (лицом к нам, через лобовое) дёргает руль, за спиной в заднем окне — мигалки погони
export const Cab3: React.FC<ShotP> = ({ t }) => { const yank = Math.sin(t * 7) * ease(t, .3, .8); const [sx, sy] = shake(t, 0, 2.8, 9);
  return <Shot t={t} id="cb" sh={[sx, sy]}>
    <rect width={1080} height={1920} fill="#0a0c14" />
    <rect x={140} y={360} width={800} height={420} rx={30} fill="#0c1430" /><Flashers t={t} x={540} y={560} o={1} r0={420} />
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={180 + i * 170} y={600 + (i % 2) * 30} width={120} height={50} rx={10} fill="#1a1c24" />)}
    <rect x={140} y={360} width={800} height={420} rx={30} fill="none" stroke="#2a2a30" strokeWidth={30} />
    <rect x={-50} y={780} width={1180} height={1200} fill="#3a3a44" />
    <Fig who="drv" x={540} y={1980} s={1.2} t={t} expr="shock" look={[yank * .4, 0]} lean={yank * 10} seed={3} dark={.55} rim="rimLit"
      arms={[{ hand: [-300 + yank * 60, 420 + yank * 60], pose: 'fist', hint: [-1, .4] }, { hand: [300 + yank * 60, 420 - yank * 60], pose: 'fist', hint: [1, .4] }]} />
    <g transform={`translate(540,1560) rotate(${yank * 28})`}><ellipse rx={380} ry={120} fill="none" stroke="#1a1a20" strokeWidth={44} /><rect x={-30} y={0} width={60} height={200} fill="#1a1a20" /><circle r={60} fill="#2a2a30" /></g>
    <rect x={0} y={0} width={1080} height={1920} fill="url(#fWarm)" opacity={.08} />
    <path d="M0,0 L1080,0 L1080,140 L0,240Z M0,1920 L1080,1920 L1080,1780 L0,1700Z" fill="#05060a" />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${120 + i * 170},${150 + (i % 3) * 30} l${40 + i * 7},${70} l${-20},${30}`} stroke="#dfe8ff" strokeWidth={3} fill="none" opacity={.35} />)}
  </Shot>; };
