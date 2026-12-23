// «Блэкаут» с.2 v24 (2026-12-16) — локация 1: проспект Абая у Дворца Балуана Шолака.
// Пользователь: «начнём сразу с общего — наши заходят и смотрят вокруг; тех двоих на переднем не показывай; людей в беде — другими кадрами,
// крупно, через спину героев; потом ближе автобус (алматинский, контролёр в форме) и кадр из автобуса — люди не могут заплатить».
// Гор за дворцом нет (на фото с Абая их не видно — за ним город). Машины разные, такси в этих кадрах нет.
import { BekaAns } from './p4v42';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../../fonts';
import { RigDefs, Person, lightOf, Who } from '../../s1/rig';
import { CloseArm } from '../../s1/arm';
import { ShotP, tk } from '../common2';
import { VO_AT, D } from '../timeline.mjs';
import { ease, lerp, clamp, handheld, hash, P, Cam, poly, InWorld } from '../kit';
import { Layer, Cam2, FDefs, Pave, Aryk, Curb, Road, laneY, Haze, Lamp, Crowd, Fig, massWho } from './street';
import { Sky2, Tree2, Car2, C2Defs, Palace2, Bld, BusYutong, CARCOL, CARKIND, Kind, DeadLightBadge } from './street2';
import { ABAY } from './sets';
import { NightSky } from './moon';
import { Skyline3, mkRow, Mist, Box3 } from './depth';
const ROW_FAR = mkRow(11, -700, 1800, 110, 200, 480, 900, .3, .1, .22, .25), ROW_MID = mkRow(23, -560, 1700, 140, 240, 300, 600, .45, .12, .26, .2);
import { DriverCU } from './persp';
import { Close } from '../ShotsA2';
import { tk as tkr } from '../common2';

export const vo = (id: string, T: number, t: number) => VO_AT(id) - (T - t);
export const Shot: React.FC<{ t: number; id: string; hh?: number; sh?: [number, number]; children: React.ReactNode; bg?: string }> = ({ t, id, hh = 3, sh = [0, 0], children, bg = '#05070d' }) => { const [hx, hy, hr] = handheld(t, hh, id);
  return <AbsoluteFill style={{ background: bg }}><svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ overflow: 'hidden' }}><RigDefs /><FDefs /><C2Defs />
    <g transform={`translate(${hx + sh[0]},${hy + sh[1]}) rotate(${hr} 540 960)`}>{children}</g></svg></AbsoluteFill>; };
export const Blur: React.FC<{ b: number; children: React.ReactNode }> = ({ b, children }) => b > .2 ? <g style={{ filter: `blur(${b}px)` }}>{children}</g> : <>{children}</>;
const Pool: React.FC<{ x: number; y: number; w?: number; c?: string; o?: number }> = ({ x, y, w = 260, c = 'fCold', o = .45 }) => <ellipse cx={x} cy={y} rx={w} ry={w * .2} fill={`url(#${c})`} opacity={o} style={{ mixBlendMode: 'screen' } as any} />;

// поток машин: разные кузова и цвета, без такси; v — медленно ползут (светофоры мёртвые), аварийки у части
export type Car2Spec = { x0: number; v: number; lane: number; kind?: Kind; col?: string; hz?: boolean };
export const mkFlow = (n: number, seed: number, lanes: number[], span: [number, number], vmax = 20): Car2Spec[] => Array.from({ length: n }, (_, i) => { const lane = lanes[i % lanes.length]; const j = Math.floor(i / lanes.length);
  return { x0: span[0] + j * (span[1] - span[0]) / Math.ceil(n / lanes.length) + hash(i + seed) * 90, v: (hash(i * 3 + seed) - .3) * vmax, lane, kind: CARKIND[(i * 7 + seed) % CARKIND.length], col: CARCOL[(i * 5 + seed) % CARCOL.length], hz: hash(i + seed * 2) > .7 }; });
const FLOW1 = mkFlow(14, 3, [1, 2, 4, 5], [-500, 1500], 26);
/** v56: время улицы Абая — общее для всех её кадров (ставит S2.tsx), машины не прыгают на склейках; скорость одна на ряд */
export const ROADT: { v: number | null } = { v: null };
export const RoadLayer2: React.FC<{ t: number; cam: Cam2; cars: Car2Spec[]; bus?: React.ReactNode; zebra?: [number, number] }> = ({ t, cam, cars, bus, zebra }) => { const ly = (u: number) => ABAY.road0 + laneY(u) * (ABAY.road1 - ABAY.road0);
  const L = [...cars].sort((a, b) => a.lane - b.lane); const far = L.filter(c => c.lane < 4), near = L.filter(c => c.lane >= 4);
  const draw = (c: Car2Spec, i: number) => { const dir = c.lane < 3 ? -1 : 1; return <Car2 key={i + '-' + c.lane} x={c.x0 + (ROADT.v === null ? c.v * t : [6, 9, 7, 8, 5, 7][c.lane] * ROADT.v) * dir} y={ly((c.lane + .85) / 6)} s={.4 + c.lane * .05} dir={dir as any} col={c.col} kind={c.kind} t={t} brake={1} beam={.5} hazard={c.hz} dark={.2} />; };
  return <Layer cam={cam} p={.7}><Curb y={ABAY.road0 - 20} /><Road y0={ABAY.road0} y1={ABAY.road1} lanes={3} median zebra={zebra} />
    {far.map(draw)}{bus}{near.map(draw)}</Layer>; };

// фон: небо, город за дворцом (тёмные башни вместо гор), дворец, дома по бокам, карагачи и тополя вдоль дальнего тротуара
export const BsBack: React.FC<{ t: number; cam: Cam2; blur?: number; crowd?: number }> = ({ t, cam, blur = 0, crowd = 14 }) => <Blur b={blur}>
  {/* 2026-12-18 автор: «фон получше, небо, луну — как мы определили» → эталонное небо Запада */}
  <Layer cam={cam} p={.05}><NightSky t={t} id="bsSky" moon={[860, 300]} /></Layer>
  {/* 19.12 автор: «почему горит свет, слишком светло» → окна не горят (света нет), дымка слабее, ближние дома темнее (night .62), без прозрачности */}
  {/* 2026-12-18 автор: «город плоско очень» → объёмные дома в перспективе (depth.tsx): два ряда, боковые грани к точке схода, надстройки, дымка */}
  <Layer cam={cam} p={.12}><Skyline3 row={ROW_FAR} base={1000} V={[540, 900]} col="#101830" seed={70} lit={0} t={t} /><Mist y0={560} y1={1000} o={.35} id="bsM1" /></Layer>
  <Layer cam={cam} p={.22}><Skyline3 row={ROW_MID} base={1000} V={[540, 900]} col="#151d38" seed={40} lit={0} t={t} /><Haze y0={620} y1={1000} o={.35} /></Layer>
  <Layer cam={cam} p={.42}>
    {/* боковые грани ближних домов (в перспективе к точке схода) — фасады Bld поверх */}
    <Box3 X={-600} Y={436} W={500} H={564} z1={.16} V={[540, 900]} col="#3a3440" win={[7, 9]} lit={0} seed={5} />
    <Box3 X={1060} Y={656} W={460} H={344} z1={.16} V={[540, 900]} col="#4a3430" win={[6, 5]} lit={0} seed={9} />
    <Bld x={-600} base={1000} w={500} fl={9} col="#c8b8a0" seed={3} t={t} fh={60} night={.62} lit={0} shop={{ l1: 'ДӘРІХАНА', bg: '#1e6a4a' }} />
    <Palace2 x={-150} base={1000} s={1.18} t={t} night={.5} />
    <Bld x={1060} base={1000} w={460} fl={5} col="#b8866a" brick seed={7} t={t} fh={64} night={.62} lit={0} shop={{ l1: 'КАФЕ', bg: '#6a2a2a' }} />
    {[-470, -260, -20, 900, 1040, 1220].map((x, i) => <Tree2 key={i} x={x} base={1008} s={.44 + (i % 2) * .05} t={t} seed={i * 3 + 1} poplar={i === 4} leaves={.35} dark={.15} />)}
    {[-340, 1120].map((x, i) => <Lamp key={i} x={x} base={1004} s={.6} />)}
    {/* правки v2 (19.12): масштаб — дворец ≈ 25 м, человек 1,7 м → люди у дворца в 2 раза мельче, чем было (было: дворец = 3–4 человека) */}
    {crowd > 0 && <Crowd y0={996} y1={1006} n={Math.round(crowd * 1.5)} t={t} s0={.038} s1={.044} seed={30} dark={.85} mix phones={false} />}
    <Haze y0={700} y1={1012} o={.35} />
  </Layer>
</Blur>;
// ближний тротуар: арык, плитка, большие стволы карагачей
export const NearWalk2: React.FC<{ t: number; cam: Cam2; trees?: number[]; blur?: number }> = ({ t, cam, trees = [-90, 1010], blur = 0 }) => <Blur b={blur}><Layer cam={cam} p={1}>
  <Aryk y={ABAY.aryk} /><Pave y0={ABAY.near} y1={2600} />
  {trees.map((x, i) => <Tree2 key={i} x={x} base={1336} s={1.15} t={t} seed={20 + i * 5} leaves={.3} />)}
</Layer></Blur>;
// 2026-12-18 автор: «силуэты людей в окнах — некачественный рисунок» → окна тонированные, без силуэтов (ppl=0)
const BUS1 = (t: number, x = 1180, doors = 1) => <BusYutong x={x} y={1232} s={.6} t={t} no="45" doors={doors} dark={.15} ppl={0} />;

// 1. ОБЩИЙ: наши заходят в кадр (спиной к нам) и останавливаются, оглядываются; толпа большая, у остановки — зелёный автобус
export const BsWide: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(-30, 30, t / 3.4), z: lerp(1.08, 1.16, ease(t, 0, 3.4)), y: 100 };
  return <Shot t={t} id="bsw"><BsBack t={t} cam={cam} />
    {/* 2026-12-17 (разбор: «автобус обрезан и выглядит вклеенным»): автобус въезжает к остановке справа и тормозит — обрез краем кадра читается как движение */}
    <RoadLayer2 t={t} cam={cam} cars={FLOW1} bus={BUS1(t, lerp(1650, 1180, 1 - Math.pow(1 - ease(t, 0, 2.4), 2)))} />
    <NearWalk2 t={t} cam={cam} />
    {/* 2026-12-18 автор: «фонари наверх — не так, пусть их вообще не будет, только парочку»; «люди в массовке повторяются» →
        у толпы телефонов-фонарей нет, все разные (mix); фонари — только у двоих, луч вниз на тротуар */}
    <Layer cam={cam} p={1}><Crowd y0={1330} y1={1400} n={7} t={t} s0={.15} s1={.18} seed={5} mix phones={false} even /><Crowd y0={1400} y1={1450} n={6} t={t} s0={.19} s1={.22} seed={7} mix phones={false} even skip={x => Math.abs(x - 120) < 90} />
      <Fig who={massWho(901)} x={120} y={1446} s={.22} t={t} phone={1} beam="down" beamDx={120} seed={61} dark={.7} />
      {/* будущие крупные планы — уже здесь, в толпе: женщина звонит маме (справа), девушка у остановки смотрит в телефон (слева) */}
      <Fig who="zhen" x={840} y={1462} s={.235} t={t} expr="worried" seed={41} arms={[{ hand: [-105, 10], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#eaf2ff', hint: [-1, -.6] }, { hand: [200, 260 + Math.sin(t * 7) * 40], pose: 'open_palm', hint: [1, .2] }]} />
      <Fig who="c1" x={230} y={1476} s={.24} t={t} expr="sad" seed={42} phone={1} noTorch />
      <Crowd y0={1470} y1={1530} n={6} t={t} s0={.24} s1={.27} seed={9} mix phones={false} even skip={x => Math.abs(x - 840) < 110 || Math.abs(x - 230) < 110} />
      {(['alik', 'dias', 'beka', 'alish'] as const).map((w, i) => { const k = ease(t, i * .12, 2.0 + i * .12); const x = lerp(360 + i * 150, 400 + i * 95, k), y = lerp(2350, 1610 + (i % 2) * 16, k), s = lerp(.7, .36, k);
        const look: [number, number] = k < .95 ? [0, 0] : [Math.sin(t * 1.3 + i * 1.7) * .7, -.05];
        return <g key={w}>{w === 'alik' && <Pool x={x + 60} y={y - 10} w={200} o={.5} />}<Fig who={w} x={x} y={y} s={s} t={t} walk={k < .97 ? 1 : 0} back={k < .9} torch={w === 'alik' ? 1 : 0} beam="down" beamDx={60} seed={i + 20} look={look} expr="worried" dark={.45} /* 2026-12-17: не «полупрозрачные в тумане» */ /></g>; }).reverse()}
    </Layer>
  </Shot>; };

// 2. ЧЕРЕЗ СПИНУ ДИАСА: женщина звонит маме — крупно; фон размыт, спина и затылок героя слева в расфокусе
export const BsWoman: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(260, 300, t / 2.6), z: 1.7, y: 260 }; const s1 = tk('zhen', T); const push = ease(t, 0, 2.6);
  return <Shot t={t} id="bsa"><BsBack t={t} cam={cam} blur={5} crowd={10} />
    <Blur b={4}><RoadLayer2 t={t} cam={cam} cars={FLOW1} bus={BUS1(t)} /></Blur>
    <Blur b={4}><Layer cam={cam} p={1}><Crowd y0={1360} y1={1470} n={9} t={t} s0={.2} s1={.24} seed={11} mix phones={false} /></Layer></Blur>
    <g transform={`translate(540,1300) scale(${lerp(1, 1.06, push)}) translate(-540,-1300)`}>
      <Pool x={660} y={2120} w={300} o={.3} />
      <Fig who="zhen" x={660} y={2180} s={1.02} t={t} expr={s1 ? 'annoyed' : 'worried'} talk={s1} look={[-.25, -.05]} seed={41} lean={s1 ? -3 : 0} dark={.55}
        arms={[{ hand: [-150, -10], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#eaf2ff', hint: [-1, -.8] }, { hand: [lerp(140, 190, ease(t, .4, .8)), lerp(420, 250, ease(t, .4, .8)) + Math.sin(t * 5) * 8], pose: 'open_palm', hint: [1, .6] }]} /* 2026-12-17: телефон у уха сбоку, лицо открыто */ />
      <circle cx={560} cy={1340} r={170} fill="url(#fCold)" opacity={.35} style={{ mixBlendMode: 'screen' } as any} />
    </g>
    <Blur b={6}><Fig who="beka" x={130} y={3180} s={1.75} t={t} back seed={6} dark={.5} rim="rimWarm" /></Blur>{/* 2026-12-18: через спину Беки — дальше его «оценка» */}
  </Shot>; };

// 3. ЧЕРЕЗ ПЛЕЧО БЕКИ (с другой стороны): девушка у остановки — «Ерлан не отвечает», телефон светит в лицо, слёзы
export const BsGirl: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(-260, -300, t / 2.6), z: 1.65, y: 240 }; const s2 = tk('dev', T); const up = ease(t, .1, .9);
  return <Shot t={t} id="bsb"><BsBack t={t} cam={cam} blur={5} crowd={10} />
    <Blur b={4}><RoadLayer2 t={t} cam={cam} cars={FLOW1} /></Blur>
    <Blur b={4}><Layer cam={cam} p={1}><Crowd y0={1350} y1={1460} n={8} t={t} s0={.2} s1={.24} seed={13} mix phones={false} /></Layer></Blur>
    <Pool x={430} y={2150} w={260} o={.3} />
    <Fig who="c1" x={430} y={2200} s={1.0} t={t} expr="sad" talk={s2} look={[.15, lerp(.1, .55, up)]} seed={42} dark={.55} bs={{ brow: .7, tear: ease(t, 1, 2.2) }} /* posecheck-ok: ч.2 принята */
      arms={[{ hand: [-60, lerp(420, 300, up)], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#cfe4ff', hint: [-1, .6] }, { hand: [90, 545], pose: 'relaxed' }]} />
    <circle cx={400} cy={1380} r={190} fill="url(#fCold)" opacity={.45} style={{ mixBlendMode: 'screen' } as any} />
    <Blur b={6}><Fig who="dias" x={980} y={3200} s={1.8} t={t} back seed={2} dark={.5} rim="rimWarm" /></Blur>{/* 2026-12-18: через плечо Диаса — дальше его «оценка» */}
  </Shot>; };

// 4. АВТОБУС БЛИЖЕ (2026-12-18 автор: «толпа тут не нужна, лучше покажи, что оттуда слышен голос, ругань»): Yutong №45 стоит у остановки,
// передняя дверь открыта, внутри темно — только красный экран валидатора «НЕТ СВЯЗИ» и телефоны; из двери — крик контролёра.
// Герои спиной на переднем плане, повернули головы на крик.
export const BsBus: React.FC<ShotP> = ({ t, T }) => { const cam: Cam2 = { x: lerp(900, 930, t / 2.4), z: lerp(1.46, 1.56, ease(t, 0, 2.4)), y: 220 };
  const door = (bx: number) => 1180 + bx * .6; const shout = tkr('cond', T) ? 1 : 0;
  return <Shot t={t} id="bsbus"><BsBack t={t} cam={cam} blur={3} crowd={8} />
    <RoadLayer2 t={t} cam={cam} cars={FLOW1.filter(c => c.lane < 3)} bus={<g>{BUS1(t)}
      {/* в проёме двери: поручень, свет экрана валидатора и телефонов — внутри люди, их не видно, только слышно */}
      {[[-440, '#ff4a3a', .55], [10, '#cfe0ff', .35]].map(([dx, c, o], i) => { const x = door(dx as number) + 36; return <g key={i}><circle cx={x} cy={1232 - 160} r={46} fill={c as string} opacity={(o as number) * (.75 + .25 * Math.sin(t * 9 + i))} style={{ filter: 'blur(14px)' }} />
        <rect x={x - 8} y={1232 - 176} width={16} height={22} rx={3} fill={c as string} opacity={.9} /></g>; })}
      {shout > 0 && <g transform={`translate(${door(-440) + 36},${1232 - 250})`} opacity={.85}>{[0, 1, 2].map(k => { const ph = ((t * 2.2 + k / 3) % 1); return <path key={k} d={`M${30 + ph * 90},${-40 - ph * 30} q20,30 0,60`} stroke="#ffd0a0" strokeWidth={5} fill="none" opacity={1 - ph} />; })}</g>}
    </g>} />
    <NearWalk2 t={t} cam={cam} trees={[-90]} />
    <Blur b={5}><Fig who="alish" x={980} y={2760} s={1.25} t={t} back seed={1} dark={.5} rim="rimWarm" /><Fig who="alik" x={100} y={2800} s={1.3} t={t} back seed={3} dark={.5} rim="rimWarm" /></Blur>
  </Shot>; };

// 4б. ОЦЕНКА ГЕРОЯ (2026-12-18 автор: «оценки не как тут, а просто крупняком покажи их, как в первой серии, не надо изображать что-то»;
// «субтитр закрывает лицо») → крупный план героя (Close из серии, лицо в верхней половине, субтитр ниже), фон — размытая улица у дворца.
const heroBg = (side: number) => (t: number) => <g style={{ filter: 'blur(9px)' }}><BsBack t={t} cam={{ x: side * 220, z: 1.5, y: 200 }} crowd={10} /><RoadLayer2 t={t} cam={{ x: side * 220, z: 1.5, y: 200 }} cars={FLOW1} /></g>;
export const BsHeroB: React.FC<ShotP> = ({ t, T }) => <Close t={t} T={T} who="beka" expr="sad" look={[-.3, .05]} s={1.9} out ots={null} key2="bkA" bgEl={heroBg(1)(t)} />;
export const BsHeroD: React.FC<ShotP> = ({ t, T }) => <Close t={t} T={T} who="dias" expr="worried" look={[.3, 0]} s={1.9} out ots={null} key2="dsB" bgEl={heroBg(-1)(t)} />;
export const BsHeroA: React.FC<ShotP> = ({ t, T }) => <Close t={t} T={T} who="alik" expr="focus" look={[-.35, 0]} s={1.9} out ots={null} key2="alA" bgEl={heroBg(2)(t)} />;

// 5. В САЛОНЕ: Yutong изнутри (по фото салонов 2026: синие сиденья с узором, жёлтые поручни, жёлтый валидатор).
// Свет в автобусе есть (дизель/газ), а связи нет: валидатор «НЕТ СВЯЗИ», QR в приложении не грузится; контролёр в жилете кричит.
const BC: Cam = { x: 10, y: -150, z: 40, f: 680, cx: 540, cy: 780 };
// 2026-12-18 автор: «тут люди висят, со слоями ошибка опять; сиденья плохо нарисованы, детализации мало» → салон заново:
// сиденья объёмные (подушка с торцом, спинка с толщиной, пластиковый бок, ножка-кронштейн, жёлтая ручка сверху, синяя ткань с узором),
// ряды рисуются от дальнего к ближнему, сидящий — сразу после своего сиденья (седалищем на подушке), стоящие — в проходе на полу со своей тенью.
// Детали: рёбра пола, колёсная арка, окна в рамах с ночным городом и луной, кнопки «стоп» на поручнях, рекламные панели, люк, табло маршрута.
type Seat = { side: -1 | 1; z: number; who?: Who; expr?: string; look?: [number, number]; phone?: boolean };
const SEAT_Y = -46;
const BusInside: React.FC<{ t: number; c: Cam; seats: Seat[]; stand: { z: number; el: React.ReactNode }[] }> = ({ t, c, seats, stand }) => { const p = P(c); const W0 = -125, W1 = 125, Hc = -240, Z0 = 70, Z1 = 1150; // Z0 — перед камерой (за камерой проекция разлетается)
  const q = (pts: [number, number, number][]) => poly(pts.map(v => p(...v)));
  const ln = (a: [number, number, number], b: [number, number, number], col: string, w: number) => { const [x1, y1, k1] = p(...a), [x2, y2, k2] = p(...b); return <path d={`M${x1},${y1} L${x2},${y2}`} stroke={col} strokeWidth={Math.max(1.2, w * (k1 + k2) / 2)} strokeLinecap="round" fill="none" />; };
  const seat = (st: Seat, i: number) => { const [a, b] = st.side < 0 ? [-120, -36] : [36, 120]; const z = st.z, zf = z - 42, Y = SEAT_Y; const inner = st.side < 0 ? b : a;
    return <g key={'s' + i}>
      {/* ножка-кронштейн от стены и тень под сиденьем */}
      <path d={q([[a + 6, 0, zf + 4], [b - 6, 0, zf + 4], [b - 6, 0, z + 10], [a + 6, 0, z + 10]])} fill="#000" opacity={.35} />
      {ln([inner, Y + 4, zf + 14], [inner, -2, zf + 18], '#5a5e66', 4)}{ln([inner, -2, zf + 18], [inner + st.side * 14, 0, zf + 18], '#5a5e66', 3)}
      {/* спинка: задняя толщина, лицевая сторона с тканью, кант, ручка */}
      <path d={q([[a, Y, z + 6], [b, Y, z + 6], [b, Y - 78, z + 14], [a, Y - 78, z + 14]])} fill="#5a6270" />
      <path d={q([[a + 2, Y, z], [b - 2, Y, z], [b - 2, Y - 76, z + 8], [a + 2, Y - 76, z + 8]])} fill="#203f96" />
      <path d={q([[a + 2, Y, z], [b - 2, Y, z], [b - 2, Y - 76, z + 8], [a + 2, Y - 76, z + 8]])} fill="url(#busSeat)" opacity={.6} />
      <path d={q([[a + 6, Y - 70, z + 7], [b - 6, Y - 70, z + 7], [b - 6, Y - 76, z + 8], [a + 6, Y - 76, z + 8]])} fill="#3a4a8a" />
      <path d={q([[inner - st.side * 3, Y, z], [inner, Y, z + 6], [inner, Y - 78, z + 14], [inner - st.side * 3, Y - 76, z + 8]])} fill="#8a909a" />
      {ln([a + 10, Y - 84, z + 12], [b - 10, Y - 84, z + 12], '#e8b81e', 6)}{ln([a + 10, Y - 84, z + 12], [a + 10, Y - 76, z + 10], '#e8b81e', 5)}{ln([b - 10, Y - 84, z + 12], [b - 10, Y - 76, z + 10], '#e8b81e', 5)}
      {/* подушка: верх, торец, пластиковый бок */}
      <path d={q([[a, Y, zf], [b, Y, zf], [b, Y, z], [a, Y, z]])} fill="#2a4ab0" /><path d={q([[a, Y, zf], [b, Y, zf], [b, Y, z], [a, Y, z]])} fill="url(#busSeat)" opacity={.5} />
      <path d={q([[a, Y, zf], [b, Y, zf], [b, Y + 9, zf + 2], [a, Y + 9, zf + 2]])} fill="#16286a" />
      <path d={q([[inner, Y + 9, zf + 2], [inner, Y, zf], [inner, Y, z], [inner, Y + 9, z]])} fill="#6a707a" />
      {/* сидя у рига стопы на 0,15 роста выше точки опоры → опускаем на 23 ед. (рост 155): стопы на полу, таз на подушке — не «висят» */}
      {st.who && <InWorld c={c} who={st.who} X={(a + b) / 2} Z={z - 22} Y={23} t={t} pose="sit" seed={i + 3} dark={.42} expr={(st.expr as any) || 'worried'} look={st.look || [st.side < 0 ? .3 : -.3, .05]} rimId="rimCold"
        arms={st.phone ? [{ hand: [-90, 470], pose: 'relaxed' }, { hand: [40, 330], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#cfe0ff', hint: [1, .6] }] as any : undefined} />}
    </g>; };
  // всё, что стоит в салоне, по глубине: сиденья и стоящие — от дальнего к ближнему
  const pole = (z: number, x: number) => ({ z: z - 1, el: <g key={z + 'v' + x}>{ln([x, 0, z], [x, Hc, z], '#e8b81e', 3.6)}{(() => { const [bx, by, k] = p(x, -120, z); return <rect x={bx - 4 * k} y={by - 6 * k} width={8 * k} height={12 * k} rx={2 * k} fill="#d83a2a" />; })()}</g> });
  const items = [...seats.map((st, i) => ({ z: st.z, el: seat(st, i) })), ...stand, ...[300, 520, 740, 960].flatMap(z => [pole(z, -34), pole(z, 34)])].sort((u, v) => v.z - u.z);
  const winZ = Array.from({ length: 6 }, (_, i) => 120 + i * 175);
  return <g>
    {/* пол: серый линолеум с рёбрами, центральная полоса, колёсная арка */}
    <path d={q([[W0, 0, Z0], [W1, 0, Z0], [W1, 0, Z1], [W0, 0, Z1]])} fill="#3a3c44" />
    {Array.from({ length: 30 }, (_, i) => <path key={i} d={q([[W0 + 4, 0, 40 + i * 37], [W1 - 4, 0, 40 + i * 37], [W1 - 4, 0, 42 + i * 37], [W0 + 4, 0, 42 + i * 37]])} fill="#2a2c32" />)}
    <path d={q([[-24, 0, Z0], [24, 0, Z0], [24, 0, Z1], [-24, 0, Z1]])} fill="#4a4c54" opacity={.5} />
    {/* потолок: панели, плафоны погашены, люк, рекламные короба */}
    <path d={q([[W0, Hc, Z0], [W1, Hc, Z0], [W1, Hc, Z1], [W0, Hc, Z1]])} fill="#5a6068" />
    {[-70, 70].map(x => <path key={x} d={q([[x - 16, Hc + 1, Z0], [x + 16, Hc + 1, Z0], [x + 16, Hc + 1, Z1], [x - 16, Hc + 1, Z1]])} fill="#2a2e36" />)}
    <path d={q([[-34, Hc + 1, 560], [34, Hc + 1, 560], [34, Hc + 1, 660], [-34, Hc + 1, 660]])} fill="#3a3e46" stroke="#22252c" strokeWidth={2} />
    {[W0, W1].map(x => <g key={'w' + x}>
      <path d={q([[x, 0, Z0], [x, Hc, Z0], [x, Hc, Z1], [x, 0, Z1]])} fill="#9aa0a8" />
      <path d={q([[x, -94, Z0], [x, 0, Z0], [x, 0, Z1], [x, -94, Z1]])} fill="#6a7078" />
      {/* окна в рамах: ночь, тёмные дома, луна в одном окне, отражение салона */}
      {winZ.map((z0, i) => { const z1 = z0 + 155; return <g key={i}><path d={q([[x, -104, z0], [x, -214, z0], [x, -214, z1], [x, -104, z1]])} fill="#2a2e36" />
        <path d={q([[x, -108, z0 + 5], [x, -210, z0 + 5], [x, -210, z1 - 5], [x, -108, z1 - 5]])} fill="#0b1226" />
        <path d={q([[x, -108, z0 + 5], [x, -140 - (i % 3) * 14, z0 + 5], [x, -132 - (i % 2) * 18, z1 - 5], [x, -108, z1 - 5]])} fill="#05080f" />
        {x === W1 && i === 2 && (() => { const [mx, my, mk] = p(x, -186, z0 + 60); return <><circle cx={mx} cy={my} r={30 * mk} fill="#dfe8ff" opacity={.12} /><circle cx={mx} cy={my} r={7 * mk} fill="#eef2fa" opacity={.8} /></>; })()}
        <path d={q([[x, -108, z0 + 5], [x, -210, z0 + 5], [x, -210, z1 - 5], [x, -108, z1 - 5]])} fill="url(#c2Win)" opacity={.3} />
        <path d={q([[x, -160, z0 + 2], [x, -164, z0 + 2], [x, -164, z1 - 2], [x, -160, z1 - 2]])} fill="#2a2e36" /></g>; })}
      {/* рекламные короба над окнами */}
      {[200, 520, 840].map(z0 => <path key={z0} d={q([[x, -222, z0], [x, -236, z0], [x, -236, z0 + 220], [x, -222, z0 + 220]])} fill={z0 === 520 ? '#c85a2a' : '#2a6ab0'} opacity={.45} />)}
    </g>)}
    {/* задняя стенка: окно, тёмное табло маршрута */}
    <path d={q([[W0, 0, Z1], [W1, 0, Z1], [W1, Hc, Z1], [W0, Hc, Z1]])} fill="#7a8088" /><path d={q([[W0 + 20, -100, Z1], [W1 - 20, -100, Z1], [W1 - 20, -200, Z1], [W0 + 20, -200, Z1]])} fill="#0b1226" />
    <path d={q([[-50, -212, Z1], [50, -212, Z1], [50, -230, Z1], [-50, -230, Z1]])} fill="#111" />
    {/* горизонтальные поручни под потолком, петли */}
    {[-62, 62].map(x => <g key={'r' + x}>{ln([x, -205, Z0 + 30], [x, -205, Z1], '#e8b81e', 3.4)}</g>)}
    {[180, 280, 380, 480, 580, 680].map(z => [-62, 62].map(x => { const [a0, b0, k] = p(x, -205, z); return <g key={z + '' + x}><line x1={a0} y1={b0} x2={a0} y2={b0 + 16 * k} stroke="#2a2a2a" strokeWidth={1.6 * k} /><circle cx={a0} cy={b0 + 22 * k} r={6 * k} fill="none" stroke="#e8b81e" strokeWidth={2.2 * k} /></g>; }))}
    {items.map((it, i) => <React.Fragment key={i}>{it.el}</React.Fragment>)}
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
    : <text x={-40} y={92} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={16} fill="#1a1a1a">{/* 2026-12-18 автор: «оплата QR — текст вылезает» → две строки, влезает в экран 164 px */}<tspan x={-40}>Оплата</tspan><tspan x={-40} dy={18}>QR · картой</tspan></text>}
  <rect x={-112} y={126} width={60} height={18} rx={9} fill="#2a8aff" opacity={.8} /><rect x={-28} y={126} width={60} height={18} rx={9} fill="#2ac86a" opacity={.8} />
  <circle cx={-40} cy={10} r={130} fill={err ? 'url(#fRed)' : 'url(#fCold)'} opacity={.45} />
</g>;
// 2026-12-18 автор: «до того как оплатил, контролёр просит заплатить»; «внутри должны ругаться: видите же, нет связи, слово за слово».
// Порядок: (крик контролёра слышен ещё с улицы) → «Да плачу я, плачу!» → карта к валидатору → «НЕТ СВЯЗИ» → «Видите же — нет связи!» →
// «Нет связи — выходи!» → «Сама выходи!» → «Ты как со мной разговариваешь?!». Камера — глазами пассажира (его рука с картой в кадре).
const SEATS: Seat[] = [
  { side: -1, z: 990, who: massWho(511) }, { side: 1, z: 990, who: massWho(512), phone: true }, { side: -1, z: 880, who: massWho(513), phone: true }, { side: 1, z: 880 },
  { side: -1, z: 770, who: massWho(514), expr: 'annoyed' }, { side: 1, z: 770, who: massWho(515), phone: true }, { side: -1, z: 660 }, { side: 1, z: 660, who: massWho(516), expr: 'annoyed' },
  { side: -1, z: 550, who: 'babu', expr: 'worried' }, { side: 1, z: 550, who: massWho(517) }, { side: -1, z: 440, who: massWho(519), phone: true }, { side: 1, z: 440, who: massWho(518), expr: 'annoyed', look: [-.5, 0] },
  { side: -1, z: 330, who: massWho(520), expr: 'worried', look: [.5, 0] }, { side: 1, z: 330 },
  // 2026-12-18 автор: «передний план пустоват» → ближний ряд: женщина с сумкой на коленях смотрит на спор
  { side: -1, z: 215, who: massWho(523), expr: 'worried', look: [.55, -.1] }, { side: 1, z: 215, who: massWho(524), phone: true }];
export const BusIn: React.FC<ShotP> = ({ t, T }) => { const tapT = .4; /* v52: «Да плачу я» убрано — карту прикладывает молча */ const p2 = vo('p2', T, t);
  const tap = Math.max(ease(t, tapT - .45, tapT) - ease(t, tapT + .7, tapT + 1.0), ease(t, p2 + .1, p2 + .4) - ease(t, p2 + .9, p2 + 1.2)); const err = t > tapT + .15 ? 1 : 0;
  const c = { ...BC, x: lerp(14, 2, t / 8) }; const ct = tk('cond', T); const pt = tk('pasm', T);
  // стоящие в проходе: держатся за петли, телефоны «без сети»; контролёр впереди, лицом к нам
  const stand = [
    { z: 700, el: <InWorld key="st1" c={c} who={massWho(521)} X={-6} Z={700} t={t} dark={.4} expr="annoyed" seed={11} look={[.2, .1]} rimId="rimCold" arms={[{ hand: [-60, -240], pose: 'fist', hint: [-1, -.4] }, { hand: [90, 470], pose: 'relaxed' }] as any} /> },
    { z: 560, el: <InWorld key="st2" c={c} who={massWho(522)} X={14} Z={560} t={t} dark={.4} expr="worried" seed={12} look={[-.3, .15]} rimId="rimCold" arms={[{ hand: [-90, 470], pose: 'relaxed' }, { hand: [70, -235], pose: 'fist', hint: [1, -.4] }] as any} /> },
    { z: 260, el: <InWorld key="cond" c={c} who="cond" X={-4} Z={260} t={t} dark={.3} expr="annoyed" talk={ct} seed={5} look={[.3, .05]} rimId="rimCold"
      arms={err && ct ? [{ hand: [-120, 300], pose: 'fist', hint: [-1, .4] }, { hand: [250, 40 + Math.sin(t * 6) * 26], pose: 'point_side', hint: [1, -.2] }] as any
        : [{ hand: [-120, 300], pose: 'fist', hint: [-1, .4] }, { hand: [230, 210], pose: 'open_palm', hint: [1, .3] }] as any} /> }];
  return <Shot t={t} id="bsin" bg="#0a0c12" hh={ct || pt ? 5 : 3}>
    <BusInside t={t} c={c} seats={SEATS} stand={stand} />
    <rect x={-200} y={-200} width={1480} height={2400} fill="#02040a" opacity={.1} />{/* v49: красный экран валидатора — главный свет салона */}<circle cx={800} cy={1040} r={900} fill="url(#fRed)" opacity={.4 + err * .45} style={{ mixBlendMode: 'screen' } as any} />
    {/* передний план: размытое плечо и затылок стоящего рядом пассажира (слева внизу) — глубина и теснота салона */}
    <g style={{ filter: 'blur(10px)' }}><Person who={massWho(531)} x={150} y={1500} s={1.5} t={t} seed={9} backView L={{ dark: .7 }} rimId="rimCold" /></g>
    <Validator x={850} y={1020} s={1.15} t={t} err={err} />
    {/* рука пассажира прикладывает транспортную карту — через риг CloseArm, карта как item */}
    <g transform={`translate(${lerp(1194, 934, tap)},${lerp(1391, 1191, tap)})`}><CloseArm a={[400, 500]} w={[0, 0]} r={130} cuff={.42} sleeve="#3a4656" skin="#D8A27E" pose="pinch" view="back" flip={-1} lt={lightOf({ dark: .4 })} id="bsCard" item={<g transform="scale(-1,1)"><rect x={-70} y={-44} width={140} height={88} rx={10} fill="#2a6ae8" /><rect x={-56} y={-26} width={28} height={20} rx={3} fill="#d8b860" /><rect x={-56} y={18} width={90} height={8} rx={4} fill="#fff" opacity={.7} /></g>} /></g>
    {/* что происходит: оплатить проезд нельзя — ни картой, ни QR (после ошибки) */}
    <g opacity={ease(t, tapT + .3, tapT + .6)} transform="translate(220,300)"><rect width={640} height={104} rx={12} fill="#080a10" opacity={.88} stroke="#e8741a" strokeWidth={3} />
      <text x={22} y={44} fontFamily="Unb" fontWeight={800} fontSize={30} fill="#ffc890">ВАЛИДАТОРЫ БЕЗ СВЯЗИ</text>
      <text x={22} y={82} fontFamily="Int" fontWeight={700} fontSize={24} fill="#ffffff">оплатить проезд нельзя — ни картой, ни QR</text></g>
    <rect width={1080} height={1920} fill="url(#bsVig)" />
    <defs><radialGradient id="bsVig" cx=".5" cy=".45" r=".75"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".6" /></radialGradient></defs>
  </Shot>; };

// 6. ПОДЪЁМ: камера взлетает над площадью у дворца — толпа, фонарики, мёртвый город до горизонта («И так было по всему Казахстану»)
// 2026-12-18 автор: «тут переход неочень, у нас там была карта — так переходи, и чтобы зумаута не было» → камера стоит (лёгкий наезд),
// поверх проявляется карта Казахстана и камера въезжает в неё — на запад (S2.tsx, MiniKz: режим входа на плане rise)
export const BsRise: React.FC<ShotP> = ({ t }) => { const k = ease(t, 0, 2.6); const cam: Cam2 = { x: lerp(0, 20, k), z: lerp(1.2, 1.28, k), y: 160 };
  return <Shot t={t} id="bsr"><BsBack t={t} cam={cam} crowd={18} />
    <RoadLayer2 t={t} cam={cam} cars={FLOW1} bus={BUS1(t, 1180, 0)} />
    <NearWalk2 t={t} cam={cam} />
    <Layer cam={cam} p={1}><Crowd y0={1360} y1={1440} n={8} t={t} s0={.19} s1={.22} seed={7} speed={.4} mix phones={false} even /><Crowd y0={1470} y1={1560} n={6} t={t} s0={.24} s1={.27} seed={9} speed={.4} mix phones={false} even skip={x => x > 320 && x < 780} />
      {(['alik', 'dias', 'beka', 'alish'] as const).map((w, i) => <Fig key={w} who={w} x={400 + i * 95} y={1660 + (i % 2) * 16} s={.42} t={t} torch={w === 'alik' ? 1 : 0} beam="down" beamDx={60} seed={i + 20} look={[Math.sin(t + i) * .5, -.2]} expr="worried" dark={.75} />)}</Layer>
  </Shot>; };

// ── ч.4 «stars» v2 (2026-12-18, автор: «четвёртая часть под первые три не клеится — фон, окружение, детали»): тот же мир, что у дворца
// в ч.2 — эталонное небо (Млечный путь, объёмные облака, луна), дома Абая без окон, стоящие машины с аварийками. Камера опускается
// с неба на улицу (кран, параллакс), четвёрка идёт к нам крупно, лица видны; у Беки гаснет телефон (батарея 0), Алихан смотрит вверх.
const STAR_CARS = mkFlow(8, 11, [1, 2, 4, 5], [-300, 1400], 6);
export const StarsV2: React.FC<ShotP> = ({ t }) => { const k = ease(t, 0, 1.5); const cam: Cam2 = { x: lerp(-20, 20, t / 2.2), z: lerp(1.0, 1.1, ease(t, .8, 2.2)), y: 120 };
  const dy = 1500 * (1 - k); // кран с неба: весь город уходит вниз единым куском (без щелей между слоями), небо — медленнее
  const bk = t < 1.25 ? 1 : (t < 1.4 && Math.sin(t * 120) > 0 ? .5 : 0); const wk = ease(t, .4, 2.2);
  return <Shot t={t} id="st2v" hh={2}>
    <g transform={`translate(0,${dy * .25})`}><Layer cam={cam} p={.05}><NightSky t={t} id="st2Sky" moon={[300, 380]} h={1300} /></Layer></g>
    <g transform={`translate(0,${dy})`}>
    <Layer cam={cam} p={.22}>
      {[[-380, 150, 480], [-170, 110, 560], [120, 170, 420], [380, 130, 600], [620, 120, 470], [880, 160, 540], [1150, 140, 430]].map(([x, w, h], i) => <g key={i}>
        <rect x={x} y={1000 - h} width={w} height={h} fill="#141c36" /><rect x={x} y={1000 - h} width={w * .12} height={h} fill="#2a3458" opacity={.5} />
        {i % 2 === 0 && <rect x={x + w / 2 - 2} y={1000 - h - 40} width={4} height={40} fill="#141c36" />}</g>)}
      <Haze y0={520} y1={1000} o={.65} /></Layer>
    <Layer cam={cam} p={.42}>
      <Bld x={-640} base={1000} w={520} fl={9} col="#c8b8a0" seed={13} t={t} fh={60} lit={0} shop={{ l1: 'ПРОДУКТЫ', bg: '#2a4a6a' }} />
      <Bld x={-90} base={1000} w={560} fl={12} col="#a89a8a" seed={15} t={t} fh={56} lit={0} />
      <Bld x={500} base={1000} w={480} fl={7} col="#b8866a" brick seed={17} t={t} fh={62} lit={0} shop={{ l1: 'АПТЕКА', bg: '#1e6a4a' }} />
      <Bld x={1010} base={1000} w={420} fl={9} col="#c0b4a2" seed={19} t={t} fh={60} lit={0} />
      {[-470, -260, 140, 420, 860, 1040, 1220].map((x, i) => <Tree2 key={i} x={x} base={1008} s={.44 + (i % 2) * .05} t={t} seed={i * 3 + 5} poplar={i === 3} leaves={.35} dark={.15} />)}
      {[-340, 300, 1120].map((x, i) => <Lamp key={i} x={x} base={1004} s={.6} />)}
      <Crowd y0={996} y1={1010} n={10} t={t} s0={.08} s1={.092} seed={44} dark={.8} mix phones={false} />
      <Haze y0={700} y1={1012} o={.35} /></Layer>
    <RoadLayer2 t={t} cam={cam} cars={STAR_CARS} />
    <NearWalk2 t={t} cam={cam} trees={[-120, 1060]} />
    <Layer cam={cam} p={1}>
      <Crowd y0={1360} y1={1420} n={6} t={t} s0={.18} s1={.2} seed={52} mix phones={false} skip={x => x > 250 && x < 830} />
      {(['alish', 'beka', 'dias', 'alik'] as const).map((w, i) => { const x = lerp(330 + i * 140, 300 + i * 160, wk), y = lerp(1560, 1700, wk) + (i % 2) * 14, s = lerp(.38, .48, wk);
        const look: [number, number] = w === 'alik' ? [.1, -.6 * ease(t, 1.2, 1.6)] : w === 'beka' ? [.15, .35] : [Math.sin(t * 1.1 + i) * .3, 0];
        return <g key={w}>{w === 'alik' && <Pool x={x + 40} y={y - 6} w={170} o={.45} />}
          <Fig who={w} x={x} y={y} s={s} t={t} walk={1} seed={i + 30} look={look} expr={w === 'beka' && t > 1.3 ? 'sad' : 'worried'} dark={.45}
            torch={w === 'alik' ? 1 : 0} beam="down" beamDx={50} phone={w === 'beka' && bk > 0 ? 1 : 0} /></g>; })}
    </Layer></g>
  </Shot>; };


// седан-такси крупно (вместо Car2 ×3 — «как одноместное»): пропорции Camry — длинный капот, наклонное лобовое, крыша на 4 места,
// две двери с каждой стороны, B- и C-стойки, форточка, ручки, зеркало, арки, диски, шашечки по дверям, фонарь «такси» на крыше
const SED_B = 'M-500,-62 L-506,-168 Q-502,-198 -470,-204 L-330,-214 Q-280,-224 -246,-236 L-150,-334 Q-40,-352 70,-346 L182,-330 L300,-242 Q420,-230 480,-212 Q506,-202 506,-168 L500,-62 L420,-62 A88,88 0 0 0 244,-62 L-244,-62 A88,88 0 0 0 -420,-62Z';
export const SED_RW = 'M-232,-240 L-148,-322 Q-80,-334 -8,-336 L-8,-240Z';
export const TaxiSedan: React.FC<{ x: number; y: number; s: number; t: number; brake?: number; sign?: boolean; children?: React.ReactNode }> = ({ x, y, s, t, brake = 1, sign = true, children }) =>
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <defs><linearGradient id="sdBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f5f8" /><stop offset=".45" stopColor="#dfe2e8" /><stop offset=".8" stopColor="#b4b8c2" /><stop offset="1" stopColor="#7a7e88" /></linearGradient>
      <linearGradient id="sdGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3a4a6a" /><stop offset=".5" stopColor="#141a2a" /><stop offset="1" stopColor="#202a40" /></linearGradient></defs>
    <ellipse cx={0} cy={4} rx={520} ry={26} fill="#000" opacity={.6} />
    <path d={SED_B} fill="url(#sdBody)" />
    {/* стекло: форточка + задняя дверь + передняя дверь */}
    <path d="M-232,-240 L-148,-322 Q-40,-340 66,-334 L170,-322 L276,-244Z" fill="url(#sdGlass)" />
    <g>{children}</g>
    <path d="M-232,-240 L-148,-322 Q-40,-340 66,-334 L170,-322 L276,-244Z" fill="none" stroke="#14161c" strokeWidth={10} strokeLinejoin="round" />
    <rect x={-8} y={-338} width={22} height={100} fill="#14161c" /><path d="M-176,-240 L-176,-292" stroke="#14161c" strokeWidth={8} />
    {/* швы дверей, порог, линия плеча, ручки, зеркало */}
    <path d="M-262,-236 L-262,-70 M4,-238 L4,-66 M296,-240 L296,-150 Q300,-90 290,-66" stroke="#6a6e78" strokeWidth={3} fill="none" />
    <path d="M-470,-196 Q0,-232 480,-204" stroke="#fff" strokeWidth={3} opacity={.5} fill="none" /><path d="M-440,-80 L420,-80" stroke="#5a5e68" strokeWidth={6} />
    {[-110, 170].map(hx => <rect key={hx} x={hx} y={-212} width={46} height={10} rx={5} fill="#9aa0aa" stroke="#5a5e68" strokeWidth={2} />)}
    <path d="M262,-252 L318,-262 L322,-232 L270,-228Z" fill="#1c1e24" /><path d="M276,-256 L312,-262 L314,-250 L280,-246Z" fill="#3a4460" />
    {/* шашечки по дверям */}
    <g>{Array.from({ length: 26 }, (_, i) => <rect key={i} x={-256 + i * 21} y={-150 + (i % 2) * 11} width={21} height={11} fill="#14161c" />)}
      {Array.from({ length: 26 }, (_, i) => <rect key={'y' + i} x={-256 + i * 21} y={-150 + ((i + 1) % 2) * 11} width={21} height={11} fill="#f0c020" />)}</g>
    {/* фары и фонари */}
    <path d="M478,-206 Q502,-198 504,-176 L470,-174 Q462,-196 478,-206Z" fill="#fff6dc" /><circle cx={490} cy={-188} r={60} fill="url(#fCold)" opacity={.7} />
    <path d="M-504,-172 Q-500,-196 -472,-202 L-458,-176Z" fill={brake ? '#ff2a1a' : '#7a1a1a'} /><circle cx={-488} cy={-184} r={80} fill="url(#fRed)" opacity={.35 + brake * .5} />
    {/* фонарь «такси» на крыше */}
    {sign && <g><rect x={-70} y={-386} width={140} height={40} rx={8} fill="#f0c020" /><rect x={-70} y={-352} width={140} height={6} fill="#a8800c" />
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-60 + i * 20} y={-380 + (i % 2) * 12} width={20} height={12} fill="#14161c" />)}</g>}
    {/* колёса */}
    {[-332, 332].map(wx => <g key={wx}><circle cx={wx} cy={-56} r={74} fill="#0a0a0e" /><circle cx={wx} cy={-56} r={44} fill="#a8acb4" /><circle cx={wx} cy={-56} r={36} fill="#5a5e68" />
      {Array.from({ length: 5 }, (_, k) => <line key={k} x1={wx} y1={-56} x2={wx + Math.cos(k * 1.256 + .3) * 40} y2={-56 + Math.sin(k * 1.256 + .3) * 40} stroke="#c8ccd4" strokeWidth={8} />)}<circle cx={wx} cy={-56} r={9} fill="#2a2c34" /></g>)}
    <path d={SED_B} fill="#050814" opacity={.12} />
  </g>;

// ── ч.4 «taxi» v2 (2026-12-18, автор: «как тут вообще такси стоит, нелогично», «голова прикреплённая без тела»).
// Камера на проезжей части, смотрит на тротуар: такси стоит в пробке вдоль улицы, бампер к бамперу с соседями (все боком,
// стоп-сигналы горят); за машинами — бордюр и тротуар, на нём Диас: наклонился к заднему окну, ладонь на крыше. Ноги закрывает кузов.
// В салоне на заднем сиденье — девушка целиком (плечи, руки, куртка), окно её обрезает; на «Аружан?!» поворачивается к стеклу.
import { tk as tkx } from '../common2';
// v38: общий фон перехода и такси (одно место: сталинки КНИГИ/КАФЕ, карагачи, мёртвые фонари) — автор: «фон уже другой, а не тот что в кадре прежде»
export const TxBack: React.FC<{ t: number; cam: Cam2 }> = ({ t, cam }) => <>
    <Layer cam={cam} p={.05}><NightSky t={t} id="txSky" moon={[860, 260]} /></Layer>
  <Layer cam={cam} p={.22}>
    {[[-380, 150, 420], [-160, 120, 520], [140, 170, 380], [420, 130, 560], [660, 120, 440], [900, 160, 500], [1150, 140, 400]].map(([x, w, h], i) => <g key={i}>
      <rect x={x} y={1000 - h} width={w} height={h} fill="#141c36" /><rect x={x} y={1000 - h} width={w * .12} height={h} fill="#2a3458" opacity={.5} /></g>)}
    <Haze y0={520} y1={1000} o={.6} /></Layer>
  <Layer cam={cam} p={.5}>
      {/* v38: один сплошной дом (как в пролёте над улицей), этаж ≈ 1,8 роста прохожего — автор: «из-за кол-ва окон и размера казалось другое здание», «и цельная» */}
      <Bld x={-900} base={1250} w={2900} fl={5} col="#c9b79a" seed={41} t={t} fh={86} s={2.2} lit={0} stalin night={.74} shop={{ l1: 'КАФЕ', bg: '#5a2a2a' }} />
    {[-380, 40, 420, 860, 1160].map((x, i) => <Tree2 key={i} x={x} base={1262} s={.62 + (i % 2) * .06} t={t} seed={i * 5 + 11} leaves={.3} dark={.12} />)}
    {[-160, 640].map((x, i) => <Lamp key={i} x={x} base={1258} s={.8} />)}
    <Crowd y0={1250} y1={1270} n={9} t={t} s0={.13} s1={.15} seed={83} dark={.6} mix phones={false} />
    <Haze y0={1000} y1={1262} o={.25} /></Layer>
</>;
export const TaxiV2: React.FC<ShotP & { k?: number }> = ({ t, T, k = 0 }) => { const dt1 = vo('dt1', T, t); const cam: Cam2 = { x: lerp(-20, 20, k), z: lerp(1.0, 1.05, k), y: 0 };
  const CX = 820, CY = 2010, CS = 2.25; const turn = t > dt1 + .3;
  return <Shot t={t} id="txv2" hh={2}>
    <TxBack t={t} cam={cam} />
    <Layer cam={cam} p={.8}>
      <Pave y0={1262} y1={1560} /><Curb y={1552} />
      {/* Диас на тротуаре за такси: наклон к окну, рука на крыше */}
      <Person who="dias" x={470} y={1090} s={.74} t={t} expr={t < dt1 + 1 ? 'worried' : 'sad'} talk={tkx('dias', T)} look={[-.2, .45]} L={{ dark: .4 }} seed={3} lean={9}
        arms={[{ hand: [-120, 330], pose: 'open_palm', view: 'palm', hint: [-1, -.2] }, { hand: [150, 300], pose: 'open_palm', view: 'back', hint: [1, -.3] }]} />
    </Layer>
    <Layer cam={cam} p={1}>
      <rect x={-200} y={1572} width={1480} height={600} fill="url(#fAsph)" /><rect x={-200} y={1572} width={1480} height={600} filter="url(#fNoise)" opacity={.8} />
      <rect x={-200} y={1572} width={1480} height={10} fill="#000" opacity={.4} />
      {/* v38 (автор: «другие водители должны его оскорблять, сигналы давать»): соседи моргают дальним и орут из окон (hk1, hk2) */}
      {(() => { const h1 = vo('hk1', T, t), h2 = vo('hk2', T, t); const on1 = t > h1 - .2 && t < h1 + D.hk1, on2 = t > h2 - .2 && t < h2 + D.hk2;
        const fl = (on: boolean) => on && Math.sin(t * 22) > 0 ? 1 : .15;
        return <><Car2 x={-900} y={CY + 10} s={2.6} col="#2a3450" kind="camry" t={t} brake={1} beam={fl(on1)} lights={fl(on1)} hazard dark={.15} driver={massWho(301)} talk={on1 && t > h1} dlook={[.6, 0]} />
          <Car2 x={1700} y={CY + 10} s={1.75} col="#8a1e24" kind="cross" t={t} brake={1} beam={fl(on2)} lights={fl(on2)} dark={.15} driver={massWho(305)} talk={on2 && t > h2} dlook={[-.6, 0]} /></>; })()}
      <TaxiSedan x={CX} y={CY} s={CS} t={t}>
        {/* салон через стёкла (координаты машины): окна дальнего борта, двери изнутри, сиденья, водитель за рулём, пассажирка сзади */}
        <defs><clipPath id="txv2Gl"><path d="M-232,-240 L-148,-322 Q-40,-340 66,-334 L170,-322 L276,-244Z" /></clipPath>
          <linearGradient id="txFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c3a5c" /><stop offset=".6" stopColor="#1a2238" /><stop offset="1" stopColor="#0c0f18" /></linearGradient></defs>
        <g clipPath="url(#txv2Gl)">
          <rect x={-260} y={-350} width={560} height={120} fill="url(#txFar)" />
          {/* дальний борт: стойки и рамки окон той стороны, огни улицы за ними */}
          <path d="M-20,-330 L-20,-262 M150,-322 L230,-262" stroke="#0a0c12" strokeWidth={12} /><rect x={-260} y={-268} width={560} height={40} fill="#0e1018" />
          {[-150, -60, 90, 200].map((lx, i) => <circle key={i} cx={lx} cy={-300 + (i % 2) * 8} r={6} fill={i % 2 ? '#ff4a3a' : '#ffd890'} opacity={.5} />)}
          {/* заднее сиденье: спинка и подголовники */}
          <path d="M-230,-262 Q-200,-300 -150,-298 L-20,-296 L-20,-236 L-230,-236Z" fill="#20222a" /><rect x={-196} y={-324} width={52} height={34} rx={12} fill="#26282f" />
          <Person who="taxp" x={-108} y={-278} s={.33} t={t} expr={t > dt1 + .5 ? 'shock' : 'neutral'} look={turn ? [-.3, -.35] : [.4, .1]} L={{ dark: .5 }} seed={9}
            arms={[{ hand: [-80, 420], pose: 'relaxed' }, { hand: [90, 330], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#dfe8ff' }]} />
          <circle cx={-92} cy={-250} r={70} fill="url(#fCold)" opacity={.4} />
          {/* переднее сиденье водителя: спинка, подголовник; таксист за рулём, ремень */}
          <path d="M40,-300 Q60,-312 90,-306 L112,-236 L30,-236Z" fill="#20222a" />
          <Person who="drv" x={126} y={-280} s={.32} t={t} expr="worried" look={[-.55, .05]} L={{ dark: .5 }} seed={14}
            arms={[{ hand: [-60, 430], pose: 'relaxed' }, { hand: [150, 300], pose: 'fist', hint: [1, .3] }]} />
          <path d="M96,-312 L150,-240" stroke="#2a2c34" strokeWidth={6} opacity={.9} />
          <rect x={72} y={-344} width={46} height={30} rx={11} fill="#26282f" opacity={.0} />
          {/* торпедо, руль на колонке (видно с ребра), зеркало заднего вида, пиксели навигатора погасли */}
          <path d="M170,-262 Q220,-276 280,-250 L280,-232 L170,-232Z" fill="#121318" /><path d="M176,-262 Q222,-274 274,-252" stroke="#2c2f38" strokeWidth={3} fill="none" />
          <ellipse cx={204} cy={-272} rx={12} ry={40} transform="rotate(-18 204 -272)" fill="none" stroke="#0a0b0e" strokeWidth={9} />
          <path d="M210,-262 L238,-252" stroke="#0a0b0e" strokeWidth={9} /><rect x={226} y={-288} width={30} height={20} rx={3} fill="#0a0c12" stroke="#2a2c34" strokeWidth={2} />
          <path d="M120,-330 L120,-318" stroke="#1a1c22" strokeWidth={4} /><rect x={104} y={-318} width={34} height={10} rx={4} fill="#1a1c22" />
        </g>
        {/* стекло сверху: блики */}
        <path d="M-220,-244 L-150,-316 L-110,-318 L-176,-244Z" fill="#fff" opacity={.12} /><path d="M60,-334 L110,-330 L40,-244 L0,-244Z" fill="#fff" opacity={.07} />
      </TaxiSedan>
    </Layer>
  </Shot>; };


// ── ч.4 «cross» v38 (автор: «переход непонятный, близко нет машин, непонятно откуда такси»): то же место, что и такси (TxBack).
// Наши сходят с бордюра на зебру; в дальней полосе стоят машины с аварийками; такси въезжает слева в ближнюю полосу и тормозит
// у зебры перед Беке → таксист крупно через лобовое (m1) → Беке ему в ответ (b3).
const ZEB = (y0: number, y1: number, x0: number, x1: number) => Array.from({ length: 7 }, (_, i) => { const a = i / 7, b = (i + .55) / 7;
  const ya = lerp(y0, y1, a ** 1.3), yb = lerp(y0, y1, b ** 1.3), w0 = lerp(.62, 1, a), w1 = lerp(.62, 1, b), cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
  return <path key={i} d={`M${cx - hw * w0},${ya} L${cx + hw * w0},${ya} L${cx + hw * w1},${yb} L${cx - hw * w1},${yb}Z`} fill="#d8dae0" opacity={.78} />; });
export const CrossV2: React.FC<ShotP & { honk?: boolean }> = ({ t, T, honk = false }) => { const m1 = honk ? -9 : vo('m1', T, t), b3 = honk ? -9 : vo('b3', T, t);
  const h1 = vo('hk1', T, t), h2 = vo('hk2', T, t); const on1 = honk && t > h1 - .25 && t < h1 + D.hk1, on2 = honk && t > h2 - .25 && t < h2 + D.hk2;
  const fl = (on: boolean) => on && Math.sin(t * 22) > 0 ? 1 : .2;
  // v38 масштаб по глубине, замер с кадра: рост ≈ 770·s; седан по высоте .83 роста → TaxiSedan s = 2.7·s_чел, Car2 s = 4.4·s_чел
  const cam: Cam2 = honk ? { x: -40, z: t > h2 - .25 ? lerp(1.0, 1.06, ease(t, h2 - .25, h2 + 1)) : lerp(.72, .75, ease(t, h1 - .3, h2 + 1)), y: t > h2 - .25 ? 640 : 330 } /* v42: второй водитель — склейка ближе */ : { x: lerp(-60, 10, ease(t, 0, m1)), z: lerp(.7, .74, ease(t, 0, 5)), y: 330 };
  if (!honk && t > m1 - .05 && t < b3 - .05) return <AbsoluteFill style={{ background: '#05070d', overflow: 'hidden' }}><AbsoluteFill style={{ transformOrigin: '56% 38%', transform: `translateY(9%) scale(${1.18 + .05 * ease(t, m1, b3)}) rotate(-2deg)` }}><DriverCU t={t} T={T} c={{ x: 0, y: 0, z: 0, f: 1000, cx: 540, cy: 960 }} ex={[]} cross={[0, 0]}
    bg={<svg width={1080} height={1920}><TxBack t={t} cam={{ x: 200, z: 1.5, y: 380 }} /></svg>} hoodBg={<svg width={1080} height={1920}><TxBack t={t} cam={{ x: 100, z: 1.2, y: 200 }} /></svg>} /></AbsoluteFill></AbsoluteFill>; /* v42: было пол-кадра капота */
  if (!honk && t >= b3 - .05) return <BekaAns t={t} T={T} t0={b3} bg={<TxBack t={t} cam={{ x: 120, z: 1.5, y: 380 }} />} />; // v42
  const arr = honk ? 1 : ease(t, 0, m1 - .15); const tx = lerp(-2300, -434, 1 - (1 - arr) ** 2.4); const stop = honk || t > m1 - .3;
  const jolt = stop && t < m1 + .1 ? Math.sin((t - m1) * 70) * 5 : 0; const step = ease(t, 0, .9);
  const flinch = honk ? 0 : ease(t, m1 - .35, m1 - .1), angry = honk || t > b3 - .05;
  return <Shot t={t} id="crv2" hh={2}>
    <TxBack t={t} cam={cam} /><defs><linearGradient id="crDk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#03050c" stopOpacity=".8" /><stop offset=".55" stopColor="#03050c" stopOpacity=".55" /><stop offset="1" stopColor="#03050c" stopOpacity=".1" /></linearGradient></defs><rect x={-60} y={-60} width={1200} height={1180} fill="url(#crDk)" />{/* v42: стена окон не спорит с героями */}
    <Layer cam={cam} p={.8}><Pave y0={1262} y1={1560} /><Curb y={1552} />
      {(['alish', 'alik'] as const).map((w, i) => <Person key={w} who={w} x={[500, 1020][i]} y={1222 + i * 8} s={.42} t={t} expr="worried" look={[-.6, .1]} L={{ dark: .45 }} seed={20 + i}
        arms={[{ hand: [-118, 505], pose: 'relaxed' }, { hand: [118, 505], pose: 'relaxed' }]} />)}
    </Layer>
    <Layer cam={cam} p={1}>
      <rect x={-700} y={1572} width={2500} height={1500} fill="url(#fAsph)" /><rect x={-700} y={1572} width={2500} height={1500} filter="url(#fNoise)" opacity={.8} />
      <rect x={-300} y={1572} width={1680} height={10} fill="#000" opacity={.4} />
      {ZEB(1590, 2150, 470, 900)}
      {[-300, 1680].map((x, i) => <rect key={i} x={x === -300 ? -300 : 0} y={1862} width={x === -300 ? 760 : 0} height={6} fill="#d8dae0" opacity={.5} />)}
      {[[-140, 1270], [980, 1580]].map(([a, b], i) => Array.from({ length: 5 }, (_, j) => <rect key={i + '-' + j} x={a + j * ((b - a) / 5)} y={1858} width={(b - a) / 9} height={7} fill="#d8dae0" opacity={.55} />))}
      {/* дальняя полоса: стоят с аварийками, между ними — зебра */}
      <Car2 x={-560} y={1810} s={2.2} col="#2a3450" kind="camry" t={t} brake={1} hazard dark={.18} lights={fl(on1)} beam={fl(on1)} driver={massWho(301)} talk={on1 && t > h1} dlook={[.5, .1]} />
      <Car2 x={1440} y={1810} s={2.2} col="#7a7c84" kind="cross" t={t} brake={1} hazard dark={.18} lights={fl(on2)} beam={fl(on2)} driver={massWho(305)} talk={on2 && t > h2} dlook={[-.5, .1]} />
      
      {/* Диас на зебре, дальше от камеры (в «сигналах» — у заднего окна такси) */}
      <Person who="dias" x={honk ? -150 : 720} y={honk ? 1643 : 1445} s={honk ? .62 : .5} lean={honk ? 10 : 0} t={t} expr="worried" look={[-.6, .1]} L={{ dark: .4 }} seed={3}
        arms={[{ hand: [-118, 505], pose: 'relaxed' }, { hand: [118, 505], pose: 'relaxed' }]} />
      {/* очередь за такси в ближней полосе: моргает дальним, водитель орёт из окна (hk1) */}
      {/* такси: въезжает слева, клюёт носом у зебры */}
      <g transform={`translate(0,${jolt})`}><TaxiSedan x={tx} y={2170} s={1.68} t={t} brake={stop ? 1 : .3}>
        <defs><clipPath id="crv2Gl"><path d="M-232,-240 L-148,-322 Q-40,-340 66,-334 L170,-322 L276,-244Z" /></clipPath></defs>
        <g clipPath="url(#crv2Gl)"><rect x={-260} y={-350} width={560} height={120} fill="#1a2238" />
          <path d="M-230,-262 Q-200,-300 -150,-298 L-20,-296 L-20,-236 L-230,-236Z" fill="#20222a" />
          <Person who="taxp" x={-108} y={-278} s={.33} t={t} expr={stop ? 'shock' : 'neutral'} look={[.5, .1]} L={{ dark: .5 }} seed={9}
            arms={[{ hand: [-80, 420], pose: 'relaxed' }, { hand: [90, 330], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#dfe8ff' }]} />
          <path d="M40,-300 Q60,-312 90,-306 L112,-236 L30,-236Z" fill="#20222a" />
          <Person who="drv" x={126} y={-280} s={.32} t={t} expr={stop ? 'annoyed' : 'neutral'} look={[.6, .05]} L={{ dark: .5 }} seed={14}
            arms={[{ hand: [-60, 430], pose: 'relaxed' }, { hand: [150, 300], pose: 'fist', hint: [1, .3] }]} />
          <ellipse cx={204} cy={-272} rx={12} ry={40} transform="rotate(-18 204 -272)" fill="none" stroke="#0a0b0e" strokeWidth={9} /></g>
      </TaxiSedan></g>
      {/* Беке сошёл с бордюра первым — такси встало в метре; отшатнулся, потом орёт в ответ */}
      <Person who="beka" x={lerp(700, 650, step) + flinch * 30} y={1610 - step * 50} s={.58} t={t} expr={angry ? 'annoyed' : flinch > .5 ? 'shock' : 'tense'} talk={tkx('beka', T)}
        look={[-.7, .05]} L={{ dark: .35 }} seed={2} lean={flinch * 6}
        arms={angry ? [{ hand: [-205, 235], pose: 'open_palm', view: 'palm', hint: [-1, .5] }, { hand: [118, 505], pose: 'relaxed' }]
          : flinch > .3 ? [{ hand: [-140, 230], pose: 'open_palm', view: 'palm', hint: [-1, -.3] }, { hand: [118, 505], pose: 'relaxed' }] : [{ hand: [-118, 505], pose: 'relaxed' }, { hand: [118, 505], pose: 'relaxed' }]} />
    </Layer>
    <DeadLightBadge t={t} k={ease(t, b3 + .2, b3 + .5)} />
  </Shot>; };

// ── ч.4 «runner» v2 (2026-12-18, детализация как в городах ч.3): Назарбаева выше Толе би — сталинки с карнизами, карагачи с побелкой,
// фонари мёртвые, машины стоят с аварийками. Девочка 6–7 лет плачет на дальнем тротуаре под деревом — сначала крупно (длинный фокус),
// на «Слышите? Ребёнок плачет!» отъезд: спины наших на ближнем тротуаре, они срываются к переходу.
const RUN_CARS = mkFlow(4, 21, [1, 4], [-200, 1500], 0);
export const RunnerV2: React.FC<ShotP> = ({ t, T }) => { const b6 = vo('b6', T, t); const kidEnd = b6 - .15; const zo = ease(t, kidEnd - .4, kidEnd + .6); const go = ease(t, b6 + .5, b6 + 1.6);
  const KX = 610, KY = 1040; const z = lerp(2.6, 1.2, zo); const cam: Cam2 = { x: lerp(KX - 540, 30, zo) * .9, z, y: lerp(KY - 900, 120, zo) * .75 };
  return <Shot t={t} id="rnv2" hh={2}><NazBack t={t} T={T} cam={cam} kidTalk={t < kidEnd} />
    <NearWalk2 t={t} cam={cam} trees={[-60, 1120]} />
    <Layer cam={cam} p={1}>
      {(['alik', 'dias', 'beka', 'alish'] as const).map((w, i) => { const x = 240 + i * 205 + go * (i - 1.5) * 30, y = lerp(1720, 1600, go) + (i % 2) * 40 + (1 - zo) * 420;
        return <Fig key={w} who={w} x={x} y={y} s={.42 + (i % 2) * .03} t={t} back walk={go > .02 && go < .98 ? 1.4 : 0} seed={i + 40} look={[0, 0]} dark={.5} torch={w === 'alik' ? 1 : 0} beam="down" beamDx={40} />; }).reverse()}
    </Layer>
  </Shot>; };
const ly2 = (u: number) => ABAY.road0 + laneY(u) * (ABAY.road1 - ABAY.road0);

// фон «Назарбаева выше Толе би» — общий для runner и run (одно место, одна рисовка)
export const NazBack: React.FC<{ t: number; T: number; cam: Cam2; kidTalk: boolean; kidX?: number; noKid?: boolean }> = ({ t, cam, kidTalk, kidX = 610, noKid }) => { const KX = kidX, KY = 1040; const kidEnd = kidTalk ? 99 : -1;
  return <>
    <Layer cam={cam} p={.05}><NightSky t={t} id="rnSky" moon={[260, 300]} /></Layer>
    <Layer cam={cam} p={.22}>{[[-380, 150, 440], [-140, 120, 520], [160, 170, 400], [430, 130, 560], [680, 120, 430], [920, 160, 500]].map(([x, w, h], i) => <rect key={i} x={x} y={1000 - h} width={w} height={h} fill="#141c36" />)}<Haze y0={520} y1={1000} o={.6} /></Layer>
    <Layer cam={cam} p={.42}>
      <Bld x={-700} base={1000} w={620} fl={5} col="#d2c0a0" seed={51} t={t} fh={80} lit={0} stalin night={.74} />
      <Bld x={-60} base={1000} w={640} fl={6} col="#a8705a" brick seed={53} t={t} fh={66} lit={0} night={.74} shop={{ l1: 'ЦВЕТЫ', bg: '#2a4a2a' }} />
      <Bld x={600} base={1000} w={620} fl={5} col="#d2c0a0" seed={55} t={t} fh={80} lit={0} stalin night={.74} />
      <Haze y0={760} y1={1012} o={.25} /></Layer>
    <Layer cam={cam} p={.7}>
      <Curb y={ABAY.road0 - 20} /><Road y0={ABAY.road0} y1={ABAY.road1} lanes={2} median />
      {/* v38 (автор: «через дорогу бегут, но там нет пешехода»): зебра к девочке */}{ZEB(ABAY.road0 + 4, ABAY.road1 - 4, 330, 560)}
      {/* дальний тротуар (на линии бордюра): карагачи с побелкой, мёртвый фонарь, девочка у ствола */}
      {[180, 470, 900].map((x, i) => <Tree2 key={i} x={x} base={ABAY.road0 - 18} s={.8 + (i % 2) * .1} t={t} seed={i * 9 + 4} leaves={.3} dark={.1} />)}
      <Lamp x={760} base={ABAY.road0 - 18} s={.95} />
      <Fig who={massWho(771)} x={240} y={ABAY.road0 - 14} s={.16} t={t} walk={1} seed={81} phone={1} beam="down" beamDx={40} dark={.5} />
      {!noKid && <ellipse cx={KX} cy={KY - 8} rx={70} ry={12} fill="url(#fCold)" opacity={.5} />}
      {!noKid && <Fig who="kid" x={KX} y={KY - 10} s={.17} t={t} expr="sad" talk={t < kidEnd} seed={77} dark={.35} look={[.3, .1]}
        arms={[{ hand: [-70, 300], pose: 'relaxed' }, { hand: [36, 40], pose: 'fist', hint: [1, .5] }]} />}
      {RUN_CARS.filter(c => c.lane < 3 || c.x0 * 1.2 > 1150 || c.x0 * 1.2 < -150).map((c, i) => <Car2 key={i} x={c.x0 * 1.2} y={ly2((c.lane + .85) / 6)} s={.62 + c.lane * .07} dir={c.lane < 3 ? -1 : 1} col={c.col} kind={c.kind} t={t} brake={1} beam={.4} hazard={c.hz} dark={.2} />)}
    </Layer>
  </>; };

// ── ч.4 «run» v2: продолжение runner — наши бегут через полосы к девочке (спинами, уходят вглубь), слева по дороге нарастает свет фар КамАЗа
export const RunV2: React.FC<ShotP> = ({ t, T }) => { const k = Math.min(1, t / 1.6); const cam: Cam2 = { x: lerp(30, -40, k), z: lerp(1.2, 1.28, k), y: 120 };
  const glow = ease(t, .2, 1.6);
  return <Shot t={t} id="ruv2" hh={5}><NazBack t={t} T={T} cam={cam} kidTalk={false} />
    <NearWalk2 t={t} cam={cam} trees={[-60, 1120]} />
    <Layer cam={cam} p={1}>
      {(['alik', 'dias', 'beka', 'alish'] as const).map((w, i) => { const kk = ease(t, i * .06, 1.6 + i * .05); const x = lerp(240 + i * 205, 380 + i * 110, kk), y = lerp(1660 + (i % 2) * 40, 1240 + (i % 2) * 20, kk), sc = lerp(.44, .3, kk);
        return <Fig key={w} who={w} x={x} y={y} s={sc} t={t} back run walk={2} seed={i + 40} dark={.45} look={[-.5, 0]} />; }).reverse()}
    </Layer>
    {/* v38: фар КамАЗа здесь ещё нет — сигнал услышат позже, у девочки */}
  </Shot>; };
