// «Блэкаут» с.2 v24 (2026-12-16) — локация 1: проспект Абая у Дворца Балуана Шолака.
// Пользователь: «начнём сразу с общего — наши заходят и смотрят вокруг; тех двоих на переднем не показывай; людей в беде — другими кадрами,
// крупно, через спину героев; потом ближе автобус (алматинский, контролёр в форме) и кадр из автобуса — люди не могут заплатить».
// Гор за дворцом нет (на фото с Абая их не видно — за ним город). Машины разные, такси в этих кадрах нет.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { RigDefs, Person, lightOf } from '../../s1/rig';
import { CloseArm } from '../../s1/arm';
import { ShotP, tk } from '../common2';
import { VO_AT } from '../timeline.mjs';
import { ease, lerp, clamp, handheld, hash, P, Cam, poly, InWorld } from '../kit';
import { Layer, Cam2, FDefs, Pave, Aryk, Curb, Road, laneY, Haze, Lamp, Crowd, Fig } from './street';
import { Sky2, Tree2, Car2, C2Defs, Palace2, Bld, BusYutong, CARCOL, CARKIND, Kind } from './street2';
import { ABAY } from './sets';

export const vo = (id: string, T: number, t: number) => VO_AT(id) - (T - t);
export const Shot: React.FC<{ t: number; id: string; hh?: number; sh?: [number, number]; children: React.ReactNode; bg?: string }> = ({ t, id, hh = 3, sh = [0, 0], children, bg = '#05070d' }) => { const [hx, hy, hr] = handheld(t, hh, id);
  return <AbsoluteFill style={{ background: bg }}><svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ overflow: 'hidden' }}><RigDefs /><FDefs /><C2Defs />
    <g transform={`translate(${hx + sh[0]},${hy + sh[1]}) rotate(${hr} 540 960)`}>{children}</g></svg></AbsoluteFill>; };
const Blur: React.FC<{ b: number; children: React.ReactNode }> = ({ b, children }) => b > .2 ? <g style={{ filter: `blur(${b}px)` }}>{children}</g> : <>{children}</>;
const Pool: React.FC<{ x: number; y: number; w?: number; c?: string; o?: number }> = ({ x, y, w = 260, c = 'fCold', o = .45 }) => <ellipse cx={x} cy={y} rx={w} ry={w * .2} fill={`url(#${c})`} opacity={o} style={{ mixBlendMode: 'screen' } as any} />;

// поток машин: разные кузова и цвета, без такси; v — медленно ползут (светофоры мёртвые), аварийки у части
export type Car2Spec = { x0: number; v: number; lane: number; kind?: Kind; col?: string; hz?: boolean };
export const mkFlow = (n: number, seed: number, lanes: number[], span: [number, number], vmax = 20): Car2Spec[] => Array.from({ length: n }, (_, i) => { const lane = lanes[i % lanes.length]; const j = Math.floor(i / lanes.length);
  return { x0: span[0] + j * (span[1] - span[0]) / Math.ceil(n / lanes.length) + hash(i + seed) * 90, v: (hash(i * 3 + seed) - .3) * vmax, lane, kind: CARKIND[(i * 7 + seed) % CARKIND.length], col: CARCOL[(i * 5 + seed) % CARCOL.length], hz: hash(i + seed * 2) > .7 }; });
const FLOW1 = mkFlow(14, 3, [1, 2, 4, 5], [-500, 1500], 26);
export const RoadLayer2: React.FC<{ t: number; cam: Cam2; cars: Car2Spec[]; bus?: React.ReactNode; zebra?: [number, number] }> = ({ t, cam, cars, bus, zebra }) => { const ly = (u: number) => ABAY.road0 + laneY(u) * (ABAY.road1 - ABAY.road0);
  const L = [...cars].sort((a, b) => a.lane - b.lane); const far = L.filter(c => c.lane < 4), near = L.filter(c => c.lane >= 4);
  const draw = (c: Car2Spec, i: number) => { const dir = c.lane < 3 ? -1 : 1; return <Car2 key={i + '-' + c.lane} x={c.x0 + c.v * t * dir} y={ly((c.lane + .85) / 6)} s={.4 + c.lane * .05} dir={dir as any} col={c.col} kind={c.kind} t={t} brake={1} beam={.5} hazard={c.hz} dark={.2} />; };
  return <Layer cam={cam} p={.7}><Curb y={ABAY.road0 - 20} /><Road y0={ABAY.road0} y1={ABAY.road1} lanes={3} median zebra={zebra} />
    {far.map(draw)}{bus}{near.map(draw)}</Layer>; };

// фон: небо, город за дворцом (тёмные башни вместо гор), дворец, дома по бокам, карагачи и тополя вдоль дальнего тротуара
export const BsBack: React.FC<{ t: number; cam: Cam2; blur?: number; crowd?: number }> = ({ t, cam, blur = 0, crowd = 14 }) => <Blur b={blur}>
  <Layer cam={cam} p={.05}><Sky2 t={t} moon={[870, 250]} /></Layer>
  <Layer cam={cam} p={.22}>
    {[[-380, 150, 480], [-170, 110, 560], [120, 170, 420], [380, 130, 600], [620, 120, 470], [880, 160, 540], [1150, 140, 430]].map(([x, w, h], i) => <g key={i}>
      <rect x={x} y={1000 - h} width={w} height={h} fill="#141c36" /><rect x={x} y={1000 - h} width={w * .12} height={h} fill="#2a3458" opacity={.5} />
      {Array.from({ length: Math.floor(h / 40) * 3 }, (_, k) => hash(k + i * 50) < .05 ? <rect key={k} x={x + 12 + (k % 3) * (w - 24) / 3} y={1000 - h + 20 + Math.floor(k / 3) * 40} width={10} height={14} fill="#ffcf80" opacity={.6} /> : null)}
      {i % 2 === 0 && <rect x={x + w / 2 - 2} y={1000 - h - 40} width={4} height={40} fill="#141c36" />}</g>)}
    <Haze y0={520} y1={1000} o={.65} />
  </Layer>
  <Layer cam={cam} p={.42}>
    <Bld x={-600} base={1000} w={500} fl={9} col="#c8b8a0" seed={3} t={t} fh={60} shop={{ l1: 'ДӘРІХАНА', bg: '#1e6a4a' }} />
    <Palace2 x={-150} base={1000} s={1.18} t={t} />
    <Bld x={1060} base={1000} w={460} fl={5} col="#b8866a" brick seed={7} t={t} fh={64} shop={{ l1: 'КАФЕ', bg: '#6a2a2a' }} />
    {[-470, -260, -20, 900, 1040, 1220].map((x, i) => <Tree2 key={i} x={x} base={1008} s={.44 + (i % 2) * .05} t={t} seed={i * 3 + 1} poplar={i === 4} leaves={.35} dark={.15} />)}
    {[-340, 1120].map((x, i) => <Lamp key={i} x={x} base={1004} s={.6} />)}
    {crowd > 0 && <Crowd y0={996} y1={1010} n={crowd} t={t} s0={.08} s1={.092} seed={30} dark={.85} />}
    <Haze y0={700} y1={1012} o={.35} />
  </Layer>
</Blur>;
// ближний тротуар: арык, плитка, большие стволы карагачей
export const NearWalk2: React.FC<{ t: number; cam: Cam2; trees?: number[]; blur?: number }> = ({ t, cam, trees = [-90, 1010], blur = 0 }) => <Blur b={blur}><Layer cam={cam} p={1}>
  <Aryk y={ABAY.aryk} /><Pave y0={ABAY.near} y1={2600} />
  {trees.map((x, i) => <Tree2 key={i} x={x} base={1336} s={1.15} t={t} seed={20 + i * 5} leaves={.3} />)}
</Layer></Blur>;
const BUS1 = (t: number, x = 1180, doors = 1) => <BusYutong x={x} y={1232} s={.6} t={t} no="45" doors={doors} dark={.15} />;

// 1. ОБЩИЙ: наши заходят в кадр (спиной к нам) и останавливаются, оглядываются; толпа большая, у остановки — зелёный автобус
export const BsWide: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(-30, 30, t / 3.4), z: lerp(1.08, 1.16, ease(t, 0, 3.4)), y: 100 };
  return <Shot t={t} id="bsw"><BsBack t={t} cam={cam} />
    {/* 2026-12-17 (разбор: «автобус обрезан и выглядит вклеенным»): автобус въезжает к остановке справа и тормозит — обрез краем кадра читается как движение */}
    <RoadLayer2 t={t} cam={cam} cars={FLOW1} bus={BUS1(t, lerp(1650, 1180, 1 - Math.pow(1 - ease(t, 0, 2.4), 2)))} />
    <NearWalk2 t={t} cam={cam} />
    <Layer cam={cam} p={1}><Crowd y0={1330} y1={1400} n={8} t={t} s0={.15} s1={.18} seed={5} /><Crowd y0={1400} y1={1450} n={9} t={t} s0={.19} s1={.22} seed={7} />
      {/* будущие крупные планы — уже здесь, в толпе: женщина звонит маме (справа), девушка у остановки смотрит в телефон (слева) */}
      <Fig who="zhen" x={840} y={1462} s={.235} t={t} expr="worried" seed={41} arms={[{ hand: [-105, 10], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#eaf2ff', hint: [-1, -.6] }, { hand: [200, 260 + Math.sin(t * 7) * 40], pose: 'open_palm', hint: [1, .2] }]} />
      <Fig who="c1" x={230} y={1476} s={.24} t={t} expr="sad" seed={42} phone={1} />
      <Crowd y0={1470} y1={1530} n={9} t={t} s0={.24} s1={.27} seed={8} skip={x => Math.abs(x - 840) < 70 || Math.abs(x - 230) < 70} />
      {(['alik', 'dias', 'beka', 'alish'] as const).map((w, i) => { const k = ease(t, i * .12, 2.0 + i * .12); const x = lerp(360 + i * 150, 400 + i * 95, k), y = lerp(2350, 1610 + (i % 2) * 16, k), s = lerp(.7, .36, k);
        const look: [number, number] = k < .95 ? [0, 0] : [Math.sin(t * 1.3 + i * 1.7) * .7, -.05];
        return <g key={w}>{w === 'alik' && <Pool x={x + 60} y={y - 10} w={200} o={.5} />}<Fig who={w} x={x} y={y} s={s} t={t} walk={k < .97 ? 1 : 0} back={k < .9} torch={w === 'alik' ? 1 : 0} seed={i + 20} look={look} expr="worried" dark={.45} /* 2026-12-17: не «полупрозрачные в тумане» */ /></g>; }).reverse()}
    </Layer>
  </Shot>; };

// 2. ЧЕРЕЗ СПИНУ ДИАСА: женщина звонит маме — крупно; фон размыт, спина и затылок героя слева в расфокусе
export const BsWoman: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(260, 300, t / 2.6), z: 1.7, y: 260 }; const s1 = tk('zhen', T); const push = ease(t, 0, 2.6);
  return <Shot t={t} id="bsa"><BsBack t={t} cam={cam} blur={5} crowd={10} />
    <Blur b={4}><RoadLayer2 t={t} cam={cam} cars={FLOW1} bus={BUS1(t)} /></Blur>
    <Blur b={4}><Layer cam={cam} p={1}><Crowd y0={1360} y1={1470} n={9} t={t} s0={.2} s1={.24} seed={11} /></Layer></Blur>
    <g transform={`translate(540,1300) scale(${lerp(1, 1.06, push)}) translate(-540,-1300)`}>
      <Pool x={660} y={2120} w={300} o={.3} />
      <Fig who="zhen" x={660} y={2180} s={1.02} t={t} expr={s1 ? 'annoyed' : 'worried'} talk={s1} look={[-.25, -.05]} seed={41} lean={s1 ? -3 : 0} dark={.55}
        arms={[{ hand: [-150, -10], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#eaf2ff', hint: [-1, -.8] }, { hand: [lerp(140, 190, ease(t, .4, .8)), lerp(420, 250, ease(t, .4, .8)) + Math.sin(t * 5) * 8], pose: 'open_palm', hint: [1, .6] }]} /* 2026-12-17: телефон у уха сбоку, лицо открыто */ />
      <circle cx={560} cy={1340} r={170} fill="url(#fCold)" opacity={.35} style={{ mixBlendMode: 'screen' } as any} />
    </g>
    <Blur b={6}><Fig who="dias" x={130} y={3180} s={1.75} t={t} back seed={2} dark={.5} rim="rimWarm" /></Blur>
  </Shot>; };

// 3. ЧЕРЕЗ ПЛЕЧО БЕКИ (с другой стороны): девушка у остановки — «Ерлан не отвечает», телефон светит в лицо, слёзы
export const BsGirl: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(-260, -300, t / 2.6), z: 1.65, y: 240 }; const s2 = tk('dev', T); const up = ease(t, .1, .9);
  return <Shot t={t} id="bsb"><BsBack t={t} cam={cam} blur={5} crowd={10} />
    <Blur b={4}><RoadLayer2 t={t} cam={cam} cars={FLOW1} /></Blur>
    <Blur b={4}><Layer cam={cam} p={1}><Crowd y0={1350} y1={1460} n={8} t={t} s0={.2} s1={.24} seed={13} /></Layer></Blur>
    <Pool x={430} y={2150} w={260} o={.3} />
    <Fig who="c1" x={430} y={2200} s={1.0} t={t} expr="sad" talk={s2} look={[.15, lerp(.1, .55, up)]} seed={42} dark={.55} bs={{ brow: .7, tear: ease(t, 1, 2.2) }}
      arms={[{ hand: [-60, lerp(420, 300, up)], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#cfe4ff', hint: [-1, .6] }, { hand: [90, 545], pose: 'relaxed' }]} />
    <circle cx={400} cy={1380} r={190} fill="url(#fCold)" opacity={.45} style={{ mixBlendMode: 'screen' } as any} />
    <Blur b={6}><Fig who="beka" x={980} y={3200} s={1.8} t={t} back seed={6} dark={.5} rim="rimWarm" /></Blur>
  </Shot>; };

// 4. АВТОБУС БЛИЖЕ: зелёный Yutong №45 у остановки, люди лезут в двери, кто-то выпрыгивает; аварийка; герои спиной на переднем плане
export const BsBus: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(880, 940, t / 2.6), z: lerp(1.42, 1.5, t / 2.6), y: 220 };
  const door = (bx: number) => 1180 + bx * .6;
  return <Shot t={t} id="bsbus"><BsBack t={t} cam={cam} blur={3} crowd={8} />
    <RoadLayer2 t={t} cam={cam} cars={FLOW1.filter(c => c.lane < 3)} bus={<g>{BUS1(t)}
      {[-380, 70].map((dx, d) => Array.from({ length: 5 }, (_, i) => { const x = door(dx) + (i - 2) * 22 + Math.sin(t * 3 + i) * 6; const inn = (d + i) % 3 === 0;
        return <Fig key={d + '-' + i} who={(['c2', 'g3', 'c4', 'g1', 'wash', 'g5'] as const)[(i + d * 2) % 6]} x={x} y={1338 + (i % 2) * 10} s={.18} /* 2026-12-17: на тротуаре перед автобусом, не на колёсах */ t={t} back={inn} walk={.4} seed={i + d * 9} lean={inn ? -4 : 4} dark={.7} />; }))}
      <Fig who="thief" x={lerp(door(70) + 40, door(70) + 330, ease(t, .4, 2.2))} y={1346} s={.185} t={t} walk={1} run seed={4} look={[.6, 0]} dark={.65} /></g>} />
    <NearWalk2 t={t} cam={cam} trees={[-90]} />
    <Blur b={5}><Fig who="alish" x={980} y={2760} s={1.25} t={t} back seed={1} dark={.5} rim="rimWarm" /><Fig who="alik" x={100} y={2800} s={1.3} t={t} back seed={3} dark={.5} rim="rimWarm" /></Blur>
  </Shot>; };

// 5. В САЛОНЕ: Yutong изнутри (по фото салонов 2026: синие сиденья с узором, жёлтые поручни, жёлтый валидатор).
// Свет в автобусе есть (дизель/газ), а связи нет: валидатор «НЕТ СВЯЗИ», QR в приложении не грузится; контролёр в жилете кричит.
const BC: Cam = { x: 25, y: -165, z: 0, f: 860, cx: 540, cy: 860 };
const BusInside: React.FC<{ t: number; tap: number }> = ({ t, tap }) => { const p = P(BC); const W0 = -125, W1 = 125, Hc = -235, Z0 = 40, Z1 = 1150;
  const q = (pts: [number, number, number][]) => poly(pts.map(v => p(...v)));
  const seatZ = [260, 360, 460, 560, 660, 760, 860, 960];
  return <g>
    {/* стены, пол, потолок */}
    <path d={q([[W0, 0, Z0], [W1, 0, Z0], [W1, 0, Z1], [W0, 0, Z1]])} fill="#3a3a42" />
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={q([[W0, 0, 80 + i * 80], [W1, 0, 80 + i * 80], [W1, 0, 84 + i * 80], [W0, 0, 84 + i * 80]])} fill="#26262c" />)}
    <path d={q([[W0, Hc, Z0], [W1, Hc, Z0], [W1, Hc, Z1], [W0, Hc, Z1]])} fill="#6a7078" />
    {/* 2026-12-17 (правка автора «автобус всё ещё со светом»): плафоны погашены — тёмные полосы, свет только от телефонов и экрана валидатора */}
    {[-70, 70].map(x => <path key={x} d={q([[x - 14, Hc + 1, Z0], [x + 14, Hc + 1, Z0], [x + 14, Hc + 1, Z1], [x - 14, Hc + 1, Z1]])} fill="#2a2e36" />)}
    {[W0, W1].map(x => <g key={x}><path d={q([[x, 0, Z0], [x, Hc, Z0], [x, Hc, Z1], [x, 0, Z1]])} fill="#a8aeb6" />
      {/* окна — ночной город без света, фонарики прохожих */}
      {Array.from({ length: 6 }, (_, i) => { const z0 = 120 + i * 175, z1 = z0 + 150; return <g key={i}><path d={q([[x, -100, z0], [x, -210, z0], [x, -210, z1], [x, -100, z1]])} fill="#0a1020" />
        {Array.from({ length: 2 }, (_, k) => { const [sx, sy] = p(x, -128 - k * 18, z0 + 40 + k * 60); return <circle key={k} cx={sx} cy={sy} r={5} fill="#dfeaff" opacity={.5 + .4 * Math.sin(t * 3 + i + k)} />; })}
        <path d={q([[x, -100, z0], [x, -210, z0], [x, -210, z1], [x, -100, z1]])} fill="url(#c2Win)" opacity={.35} /></g>; })}
      <path d={q([[x, -95, Z0], [x, -100, Z0], [x, -100, Z1], [x, -95, Z1]])} fill="#6a7078" /></g>)}
    {/* задняя стенка */}
    <path d={q([[W0, 0, Z1], [W1, 0, Z1], [W1, Hc, Z1], [W0, Hc, Z1]])} fill="#8a9098" /><path d={q([[W0 + 20, -100, Z1], [W1 - 20, -100, Z1], [W1 - 20, -200, Z1], [W0 + 20, -200, Z1]])} fill="#0a1020" />
    {/* сиденья (синие, узор), спинками к задней стенке — лицом к нам */}
    {[...seatZ].reverse().map((z, i) => [[-118, -40], [40, 118]].map(([a, b], s) => <g key={i + '-' + s}>
      <path d={q([[a, -45, z], [b, -45, z], [b, -45, z - 40], [a, -45, z - 40]])} fill="#1e3a8a" />
      <path d={q([[a, -45, z], [b, -45, z], [b, -112, z + 6], [a, -112, z + 6]])} fill="#2a4aa8" />
      <path d={q([[a, -45, z], [b, -45, z], [b, -112, z + 6], [a, -112, z + 6]])} fill="url(#busSeat)" opacity={.55} />
      <path d={q([[a, -110, z + 6], [b, -110, z + 6], [b, -116, z + 6], [a, -116, z + 6]])} fill="#e8b81e" /></g>))}
    {/* жёлтые поручни: вертикальные у сидений, горизонтальные под потолком */}
    {[-60, 60].map(x => <path key={x} d={`M${p(x, -200, Z0 + 30)[0]},${p(x, -200, Z0 + 30)[1]} L${p(x, -200, Z1)[0]},${p(x, -200, Z1)[1]}`} stroke="#e8b81e" strokeWidth={10} fill="none" />)}
    {[300, 520, 740, 960].map(z => [-42, 42].map(x => { const [a0, b0, k] = p(x, 0, z), [, b1] = p(x, Hc, z); return <line key={z + '' + x} x1={a0} y1={b0} x2={a0} y2={b1} stroke="#e8b81e" strokeWidth={Math.max(2, 3.6 * k)} />; }))}
    {/* петли-держатели */}{[200, 300, 400, 500, 600].map(z => [-60, 60].map(x => { const [a, b, k] = p(x, -200, z); return <g key={z + '' + x}><line x1={a} y1={b} x2={a} y2={b + 18 * k} stroke="#2a2a2a" strokeWidth={1.5 * k} /><circle cx={a} cy={b + 24 * k} r={6 * k} fill="none" stroke="#e8b81e" strokeWidth={2 * k} /></g>; }))}
    <rect x={-200} y={-200} width={1480} height={2400} fill="#02040a" opacity={.62} />
    <defs><pattern id="busSeat" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0,9 l9,-9 l9,9 l-9,9z" fill="none" stroke="#e85a2a" strokeWidth="1.5" /><circle cx="9" cy="9" r="2" fill="#f4d040" /></pattern></defs>
  </g>; };
// валидатор ONAY по фото 2025–2026 (Halyk/ONAY QR): оранжевый корпус, чёрная рамка экрана, сверху жёлтая полоска с номером
// валидатора, на экране QR для оплаты через приложение банка; крепится к жёлтому поручню. Без связи: «НЕТ СВЯЗИ», QR перечёркнут.
// Наличные в автобусах Алматы не принимают — никакого «автомата для денег».
const Validator: React.FC<{ x: number; y: number; s: number; t: number; err: number }> = ({ x, y, s, t, err }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={70} y={-600} width={28} height={1400} fill="#9a7a14" /><rect x={74} y={-600} width={6} height={1400} fill="#fff" opacity={.12} />
  <rect x={40} y={-40} width={40} height={60} rx={6} fill="#2a2a2a" />{/* хомут на поручне */}
  <rect x={-150} y={-150} width={220} height={320} rx={30} fill="#e8741a" /><rect x={-150} y={-150} width={220} height={320} rx={30} fill="#000" opacity={.45} />
  <rect x={-134} y={-134} width={188} height={288} rx={18} fill="#111214" />
  <rect x={-122} y={-124} width={164} height={34} rx={6} fill="#f2d21a" /><text x={-40} y={-99} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={24} fill="#1a1a1a">184952</text>
  <rect x={-122} y={-82} width={164} height={200} rx={8} fill={err ? '#1a0606' : '#eef4f8'} />
  <g transform="translate(-40,10)" opacity={err ? .35 : 1}>{Array.from({ length: 49 }, (_, i) => hash(i + 300) > .5 || [0, 6, 42].includes(i) ? <rect key={i} x={-42 + (i % 7) * 12} y={-42 + Math.floor(i / 7) * 12} width={12} height={12} fill={err ? '#ff4a3a' : '#111'} /> : null)}</g>
  {err ? <g opacity={.75 + .25 * Math.sin(t * 12)}><path d="M-100,-50 L20,70 M20,-50 L-100,70" stroke="#ff3a2a" strokeWidth={8} /><rect x={-118} y={76} width={156} height={38} rx={6} fill="#ff3a2a" /><text x={-40} y={102} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={22} fill="#fff">НЕТ СВЯЗИ</text></g>
    : <text x={-40} y={102} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={17} fill="#1a1a1a">Оплата QR / картой</text>}
  <rect x={-112} y={126} width={60} height={18} rx={9} fill="#2a8aff" opacity={.8} /><rect x={-28} y={126} width={60} height={18} rx={9} fill="#2ac86a" opacity={.8} />
  <circle cx={-40} cy={10} r={130} fill={err ? 'url(#fRed)' : 'url(#fCold)'} opacity={.45} />
</g>;
export const BusIn: React.FC<ShotP> = ({ t, T }) => { const cd = vo('cd', T, t); const tap = Math.max(ease(t, .3, .55) - ease(t, .75, 1.0), ease(t, 1.5, 1.75) - ease(t, 1.95, 2.2), ease(t, 2.6, 2.85) - ease(t, 3.05, 3.3)); const err = t > .62 ? 1 : 0; const c = { ...BC, x: lerp(25, 0, t / 4) };
  return <Shot t={t} id="bsin" bg="#0a0c12"><BusInside t={t} tap={tap} />
    {/* пассажиры: сидят у окон, стоят в проходе; у всех телефоны «без сети» */}
    {([['g2', -80, 860, 'sit'], ['c3', 80, 760, 'sit'], ['g4', 80, 960, 'sit'], ['babu', -80, 560, 'sit'], ['g5', 80, 460, 'sit']] as const).map(([w, X, Z, ps], i) =>
      <InWorld key={i} c={c} who={w as any} X={X} Z={Z - 30} t={t} pose={ps as any} seed={i + 3} dark={.35} expr={i % 2 ? 'worried' : 'annoyed'} look={[X < 0 ? .3 : -.3, 0]} rimId="rimCold" />)}
    <InWorld c={c} who="cond" X={-30} Z={235} t={t} dark={.3} expr="annoyed" talk={tk('cond', T)} seed={5} look={[.35, .05]} rimId="rimCold"
      arms={[{ hand: [-120, 260], pose: 'fist', hint: [-1, .4] }, { hand: [260, 60 + Math.sin(t * 5) * 30], pose: 'point_side', hint: [1, -.2] }]} />
    {/* женщина показывает QR в телефоне — «нет интернета» */}
    <InWorld c={c} who="c3" X={60} Z={520} t={t} dark={.3} expr="worried" seed={8} look={[.4, .2]} rimId="rimCold" arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [150, 330], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#ffd0c8', hint: [1, .6] }]} />
    {/* мужчина прикладывает карту к валидатору — рука в кадре справа */}
    <Validator x={850} y={1020} s={1.15} t={t} err={err} />
    {/* рука пассажира прикладывает транспортную карту — через риг CloseArm, карта как item */}
    <g transform={`translate(${lerp(1194, 934, tap)},${lerp(1391, 1191, tap)})`}><CloseArm a={[400, 500]} w={[0, 0]} r={130} cuff={.42} sleeve="#3a4656" skin="#D8A27E" pose="pinch" view="back" flip={-1} lt={lightOf({ dark: .4 })} id="bsCard" item={<g transform="scale(-1,1)"><rect x={-70} y={-44} width={140} height={88} rx={10} fill="#2a6ae8" /><rect x={-56} y={-26} width={28} height={20} rx={3} fill="#d8b860" /><rect x={-56} y={18} width={90} height={8} rx={4} fill="#fff" opacity={.7} /></g>} /></g>
    {/* телефон крупно внизу: «Нет подключения к интернету» */}
    <g transform={`translate(230,${lerp(2050, 1640, ease(t, 1.0, 1.5))}) rotate(8)`}><rect x={-110} y={-200} width={220} height={400} rx={26} fill="#111" /><rect x={-98} y={-186} width={196} height={372} rx={18} fill="#f4f6f8" />
      <rect x={-60} y={-130} width={120} height={120} fill="#d8dce0" /><path d="M-40,-110 h30 v30 h-30z M10,-110 h30 v30 h-30z M-40,-60 h30 v30 h-30z M20,-50 h10 v10 h-10z" fill="#9aa0a8" />
      <path d="M-58,-128 L58,-12 M58,-128 L-58,-12" stroke="#e8402a" strokeWidth={8} />
      <text x={0} y={30} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={17} fill="#1a1a1a">Нет подключения</text><text x={0} y={54} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={17} fill="#1a1a1a">к интернету</text>
      <rect x={-70} y={90} width={140} height={44} rx={22} fill="#2a8aff" /><text x={0} y={119} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={18} fill="#fff">Повторить</text>
      <ellipse cx={20} cy={220} rx={90} ry={60} fill="#C8926A" /></g>
    {/* что происходит (правка автора «момент непонятный»): оплатить проезд нельзя — ни картой, ни QR */}
    <g opacity={ease(t, .7, 1.0)} transform="translate(220,300)"><rect width={640} height={104} rx={12} fill="#080a10" opacity={.88} stroke="#e8741a" strokeWidth={3} />
      <text x={22} y={44} fontFamily="Unb" fontWeight={800} fontSize={30} fill="#ffc890">ВАЛИДАТОРЫ БЕЗ СВЯЗИ</text>
      <text x={22} y={82} fontFamily="Int" fontWeight={700} fontSize={25} fill="#ffffff">оплатить проезд нельзя — ни картой, ни QR</text></g>
    <rect width={1080} height={1920} fill="#0a1020" opacity={.12} />
  </Shot>; };

// 6. ПОДЪЁМ: камера взлетает над площадью у дворца — толпа, фонарики, мёртвый город до горизонта («И так было по всему Казахстану»)
export const BsRise: React.FC<ShotP> = ({ t }) => { const k = ease(t, 0, 2.6); const cam: Cam2 = { x: lerp(0, 40, k), z: lerp(1.2, .82, k), y: lerp(160, 520, k) };
  return <Shot t={t} id="bsr"><BsBack t={t} cam={cam} crowd={18} />
    <RoadLayer2 t={t} cam={cam} cars={FLOW1} bus={BUS1(t, 1180, 0)} />
    <NearWalk2 t={t} cam={cam} />
    <Layer cam={cam} p={1}><Crowd y0={1360} y1={1440} n={14} t={t} s0={.19} s1={.22} seed={7} /><Crowd y0={1470} y1={1560} n={12} t={t} s0={.24} s1={.27} seed={8} />
      {(['alik', 'dias', 'beka', 'alish'] as const).map((w, i) => <Fig key={w} who={w} x={400 + i * 95} y={1660 + (i % 2) * 16} s={.42} t={t} torch={w === 'alik' ? 1 : 0} seed={i + 20} look={[Math.sin(t + i) * .5, -.2]} expr="worried" dark={.75} />)}</Layer>
  </Shot>; };
