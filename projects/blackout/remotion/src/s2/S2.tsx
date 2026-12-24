// «Блэкаут» с.2 «Хаос на улицах»: планы по Sequence, поверх — HUD, субтитры, зерно (как S1); звук — готовый микс s2-mix.wav
import { SKYW } from './flat/moon'; import { WCAM } from '../wide/cam';
import { Rug58 } from './flat/rugan';
import { ROADT } from './flat/v24';
import { MODE } from './plates';
import { ease, lerp } from './kit';
import * as Kz from './flat/kzcities';
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '../fonts'; import { Ins, INS2 } from '../cut/plan';
import { SHOTS, SHOT, CAPS, DUR, clockAt, mouth, VO_AT, VO, REC_B, D as VD } from './timeline.mjs';
import { LIP } from '../s1/rig';
import { Captions, Hud, Post, BottomShade, glass, Corners } from '../s1/ui';
import * as A from './ShotsA2';
import * as B from './ShotsB2';
import * as C from './ShotsC2';
import * as D from './ShotsD2';
import * as E from './ShotsE2';
import * as F from './ShotsF2';
import * as G from './ShotsG2';
import { RouteWidget, LensMap, LENS_ID } from './Map2';
import * as Fl from './flat/Shots';
import * as V from './flat/v24';
import * as Pp from './flat/persp';
import * as L25 from './flat/loc25';
import * as In from './flat/inside';
import * as Op from './flat/open';
import * as Mt from './flat/metro';
import * as T3 from './flat/toy3';
import * as C3 from './flat/cities3';
import * as Ex from './flat/ep2extra';
import * as Kt from './flat/kitchen';
import * as Sw from './flat/stairs';
import * as Cs from './flat/case';
import * as Tb2 from './flat/tolebi2'
import { MapZoom } from './flat/mapzoom';
import { BoxProbe } from '../qa/BoxProbe';
import CAP_PLACE from './cap-place.json'; // высоты субтитров по замеру кадров (scripts/capplace.mjs)
import * as N4 from './flat/p4v42'; import * as F50 from './flat/fin50';
const ROUTE_K: Record<string, [number, number]> = { worry: [.03, .07], avenue: [.12, .2], cross: [.21, .25], cars: [.3, .4], rob: [.95, .97] };
const MAP0: Record<string, React.FC<any>> = {
  hook: D.HookR, lie: A.Watch2, bundle: G.BundleIns, prep: G.Prep, calm: G.Calm, grab: G.Grab, know: G.Know, hint: E.Hint, ping: A.Ping, duck: F.AbayDuck, dogs: F.AbayDogs, cats: E.Cats, runner: E.Runner, shop: E.Shop, cradle: E.Cradle, tour: E.Tour, trolley: E.Trolley, term: E.Term, tea: E.Tea, melon: E.Melon, traffic: F.AbayTraffic, kok: D.Kok, facade2: D.Facade2, signal: D.Signal, taxiIn: D.TaxiIn, lights: D.Lights, title: A.Title2, tag: E.Tag7, gulp: A.Gulp, metro: A.Metro, tunnel: A.Tunnel, escal: A.Escal, alikK: A.AlikK, sad: A.Sad, phone: A.PhoneShot, decide: A.Decide, watch: A.Watch2,
  stairs: B.Stairs, yard: B.Yard, jet: F.AbayJet, avenue: B.Avenue, cross: B.Cross, taxi: B.Taxi, bwatch: B.BWatch, turn: B.Turn,
  map1: (p: any) => <MapZoom {...p} kz={KZ_D} />, map2: (p: any) => <C.MapS {...p} id="map2" />, map3: (p: any) => <C.MapS {...p} id="map3" clean />,
  ff: C.FF, dcall: C.DCall, worry: C.Worry, cars: C.Cars, rob: C.Rob, babu: C.Babu, run: C.Run, truck: B.Truck, cab: B.Cab, freeze: B.Freeze, white: B.White, end: B.End2, cta: B.Cta2,
};
const MAP: Record<string, React.FC<any>> = { ...MAP0,
  // 2026-12-14: с.2 в 2D (как филлер) — улицы фронтально слоями
  facade2: Fl.Exit2, kzA: Fl.KzCrowd, kzW: V9.grade(Fl.KzWest, () => 1.35, undefined, .15), kzAst: V9.grade(Kz.KzAstana, () => 1.75, undefined, .15), kzKar: V9.grade(Kz.KzLift, () => 1.08), kzTur: V9.grade(T3.KzToy3, t => t > 4.05 ? 1.65 : 1.05, undefined, .2), kzPav: C3.KzCandle, kzBaik: V9.grade(C3.KzBaik, () => 1.1), wave: (p: any) => <C3.KzWave {...p} kz={KZ_D} />, kzPay: C3.KzPay, term: V9.grade(C3.KzShop2, () => .98), yard: Fl.Yard2, jet: Fl.Jet3, duck: Fl.Duck3, dogs: Fl.Dogs3, cats: Fl.Cats3,  shop: Fl.Shop3, cradle: Fl.Cradle3, tour: Fl.Tour3,
  // 2026-12-15 v15: новое начало серии (нарезка → стук → дверь → Нурсултан), метро/тоннель, кухня-саспенс, подъезд
  cold: Op.Cold, knock: Op.Knock /* 2026-12-23 автор: «прежняя версия, где каждый отдельно, лучше» */, door: Op.Door, tag: Op.Tag8, gloves: Ex.BagFull, stars: P7.City47, rug: Rug58, metro: Mt.Metro4, mreact: V9.MReact49, mdark: V9.MDark49, tunnel: Mt.Tunnel4, tfeet: Mt.TFeet,
  prep: G.CallLog, doubt: Kt.Doubt, think: V52.Eyes52, decide: V9.Decide49, sweat: Kt.Sweat, bundle: Kt.Bundle2, stairs: Sw.Stairs5, neigh: Sw.Neigh,
  street: V9.Street49, probA: V52.Woman52, bkA: V9.Beka49, probB: V52.Girl52, dsB: V52.Dias52, bus: V.BsBus, alA: V52.Alik52, busin: V.BusIn, rise: V9.Rise49, taxi: P7.Taxi47, runner: F50.Wide50, kidcu: N4.Kid2, react: N4.React4, kidtalk: N4.Talk4, horn: N4.Horn4, freeze: P6.Pov46, tea: Fl.Tea3, melon: Fl.Melon3, traffic: Fl.Traffic3, cross: P6.Cross46, rob: Fl.Rob3, babu: Fl.Babu3, run: F50.Run50, tolebi: Tb2.Tolebi2, truck: P7.Truck47, cab: P7.Cab47, white: N4.White4, cta: Cs.Case50, hook: Cs.Hook,
};
// v8 (разбор п.27): переходы-фишки на смене места — вспышка (удар/свет) и смаз (рывок камеры), 0,2 с
// v20b: крупная плашка города сверху (кадры «по всему Казахстану»); ЗАПАД — с рябью
// 2026-12-15 «чтобы было продолжением»: мини-карта Казахстана в углу для всей связки городов — все города горят,
// и каждый гаснет ровно в момент, когда в кадре выключается свет; пунктир ведёт от прошлого города к текущему
import * as P6 from './flat/p4v46';
import * as P7 from './flat/p4v47';
import * as V9 from './flat/v49'; import * as V52 from './flat/v52';
import GEO from '../s1/geo.json';
const KZ_D = (GEO as any).countries.find((c: any) => c.name === 'Kazakhstan').d as string;
const KZC: Record<string, [number, number][]> = { kzA: [[896, 458]], kzAst: [[807, 264]], term: [[896, 237]], kzBaik: [[677, 400]], kzTur: [[778, 481]], kzKar: [[834, 298]], kzW: [[488, 363], [480, 263], [575, 286]] };
const KZ_ORDER = ['kzW', 'kzBaik', 'kzTur', 'kzAst', 'kzKar', 'term']; // той — Шымкент, магазин — Павлодар (правка автора) // 2026-12-17: с запада на восток, как шла тьма
const KZ_LAST = KZ_ORDER[KZ_ORDER.length - 1];
const KZ_OFF: Record<string, number> = { kzAst: .15, term: C3.SHOP2_OFF, kzPav: C3.PAV2_OFF, kzPay: 99, kzBaik: C3.BK.OFF, kzTur: T3.TY3.OFF, kzKar: Kz.LIFT_CUTS[5] + Kz.LIFT_OFF, kzW: .05 };
const VHS_IDS = ['metro', 'mreact', 'mdark', 'tunnel', 'tfeet'];
const shotAt = (id: string) => (SHOTS as any[]).find(s => s.id === id); const BATT_A = () => shotAt('decide').a, BATT_B = () => shotAt('freeze').b;
const BATT_ON = (T: number) => T >= BATT_A() && T < BATT_B();
const MiniKz: React.FC<{ T: number }> = ({ T }) => { const wd = SKYW.on, VW = wd ? 1920 : 1080, VH = wd ? 1200 : 1920; const sh = (SHOTS as any[]); const at = (id: string) => sh.find(s => s.id === id);
  const cur = sh.find(s => T >= s.a && T < s.b);
  /* 2026-12-18 автор (ч.2): «переход неочень, у нас там была карта — так переходи, и чтобы зумаута не было» → на последнем плане улицы (rise)
     карта проявляется в углу, где она стоит весь блок городов, Алматы на ней мигает; в конце — наезд в карту на запад; первые .35 с Запада
     полноэкранная карта растворяется в кадре (без отъезда). */
  const W0 = KZC.kzW[0]; const SE = 3.4; const Sm = .36, Xm = 1050 - 1067 * Sm, Ym = 400 - 161 * Sm;
  const entry = (zi: number, op: number, T: number) => { const S = Sm * Math.exp(Math.log(SE / Sm) * zi); const X = lerp(Xm + (wd ? 840 : 0), VW / 2 - W0[0] * SE, zi), Y = lerp(Ym, (wd ? 600 : 900) - W0[1] * SE, zi);
    return <svg width={VW} height={VH} style={{ position: 'absolute', inset: 0, opacity: op }}>
      {zi > 0 && <rect width={VW} height={VH} fill="#04060e" opacity={Math.min(1, zi * 1.4)} />}<g transform={`translate(${X},${Y}) scale(${S})`}>
        <path d={KZ_D} fill="rgba(10,14,24,.55)" stroke="rgba(244,241,234,.75)" strokeWidth={1.2 / S} />
        <circle cx={KZC.kzA[0][0]} cy={KZC.kzA[0][1]} r={11} fill="#2a2e38" stroke="#ff5a4a" strokeWidth={4} opacity={.6 + .4 * Math.sin(T * 9)} />
        {KZC.kzW.map(([x, y], j) => <g key={j}><circle cx={x} cy={y} r={30 * (1 + .25 * Math.sin(T * 9))} fill="#ffd77a" opacity={.3 * Math.max(0, 1 - zi * 1.3)} /><circle cx={x} cy={y} r={11} fill="#ffe6a0" opacity={Math.max(0, 1 - Math.max(0, zi - 1) * 3)} /></g>)}
        {KZ_ORDER.slice(1).map(id => KZC[id].map(([x, y], j) => <circle key={id + j} cx={x} cy={y} r={9} fill="#ffe6a0" opacity={.8} />))}
      </g></svg>; };
  if (cur && cur.id === 'rise') { const lt = T - cur.a, dur = cur.b - cur.a; const k = Math.min(1, Math.max(0, (lt - (dur - .8)) / .8)); const m0 = VO_AT('n6') - cur.a + VD.n6 * .42; /* карта — на «Но не только здесь» */ return entry(k * k * (3 - 2 * k), Math.min(1, Math.max(0, (lt - m0) / .35)), T); }
  if (cur && cur.id === KZ_ORDER[0] && T - cur.a < .35) return <>{entry(1 + (T - cur.a) / .35 * .5, 1 - (T - cur.a) / .35, T)}</>; /* 2026-12-18 сборка ч.1–3: наезд продолжается сквозь растворение — пролёт в Запад, без огромных пятен-огней */
  if (!cur || !KZ_ORDER.includes(cur.id)) return null; const ci = KZ_ORDER.indexOf(cur.id); const lt = T - cur.a;
  /* 2026-12-18 автор: «карту Казахстана вообще не убирай; через зум-ин на неё переходи в последнее» — карта весь блок городов,
     в конце Павлодара наезд на неё до раскладки карты-волны (C3.KzWave: S 1.32, центр 735,350 → 540,880) */
  const dur = cur.b - cur.a; const zi = cur.id === KZ_LAST ? Math.min(1, Math.max(0, (lt - (dur - .5)) / .5)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, (lt - (dur - .5)) / .5))) / 1 : 0;
  const S0 = .36, ax = KZC.kzA[0][0], ay = KZC.kzA[0][1]; const S1 = 1.32 * (wd ? WCAM.wave[0] : 1);
  const S = S0 * Math.exp(Math.log(S1 / S0) * zi); const X0 = lerp(1050 - 1067 * S0 + (wd ? 840 : 0), (wd ? 960 + (540 - WCAM.wave[1]) * WCAM.wave[0] : 540) - 735 * S1, zi), Y0 = lerp(400 - 161 * S0, (wd ? 610 + (880 - WCAM.wave[2]) * WCAM.wave[0] : 880) - 350 * S1, zi); void ax; void ay;
  const fin = Math.min(1, Math.max(0, (T - at(KZ_ORDER[0]).a - .3) / .3)); // 2026-12-18: после растворения полноэкранной карты
  const prev = ci > 0 ? KZC[KZ_ORDER[ci - 1]][0] : null; /* 2026-12-17: хронология — Алматы гаснет вместе с Павлодаром (20:03) */ const almLit = T < at(KZ_LAST).a + KZ_OFF[KZ_LAST]; const here = KZC[cur.id][0]; const draw = Math.min(1, lt / .35);
  return <svg width={VW} height={VH} style={{ position: 'absolute', inset: 0, opacity: fin }}>
    {zi > 0 && <rect width={VW} height={VH} fill="#04060e" opacity={Math.min(1, zi * 1.6)} />}<g transform={`translate(${X0},${Y0}) scale(${S})`}>
      <path data-box={zi < .05 ? 'ui' : undefined} data-name="minimap" d={KZ_D} fill="rgba(10,14,24,.55)" stroke="rgba(244,241,234,.75)" strokeWidth={3 / S0 * .4 * S0 / S} /><circle cx={KZC.kzA[0][0]} cy={KZC.kzA[0][1]} r={11} fill={almLit ? '#ffe6a0' : '#2a2e38'} stroke={almLit ? 'none' : '#ff5a4a'} strokeWidth={4} />
      {prev && <line x1={prev[0]} y1={prev[1]} x2={prev[0] + (here[0] - prev[0]) * draw} y2={prev[1] + (here[1] - prev[1]) * draw} stroke="#ffd77a" strokeWidth={5} strokeDasharray="14 10" opacity={.8} />}
      {KZ_ORDER.map((id, i) => KZC[id].map(([x, y], j) => { const offAt = at(id).a + KZ_OFF[id]; const isCur = id === cur.id; const lit = T < offAt;
        const pulse = isCur && lit ? 1 + .25 * Math.sin(T * 9) : 1; const flash = T >= offAt && T < offAt + .25 ? 1 - (T - offAt) / .25 : 0;
        return <g key={id + j}>{lit && <circle cx={x} cy={y} r={30 * pulse} fill="#ffd77a" opacity={isCur ? .35 : .18} />}
          <circle cx={x} cy={y} r={isCur ? 13 : 9} fill={lit ? '#ffe6a0' : '#2a2e38'} stroke={lit ? 'none' : (isCur ? '#ff5a4a' : '#555b68')} strokeWidth={4} />
          {flash > 0 && <circle cx={x} cy={y} r={20 + 60 * (1 - flash)} fill="none" stroke="#ff5a4a" strokeWidth={6} opacity={flash} />}</g>; }))}
    </g></svg>; };
const CityCard: React.FC<{ name: string; t: number }> = ({ name, t }) => { const k = Math.min(1, t / .2) * Math.max(0, Math.min(1, (1.35 - t) / .3)); const west = name === 'ЗАПАД'; const j = west && Math.floor(t * 30) % 5 === 0 ? 10 : 0;
  return <div style={{ position: 'absolute', top: SKYW.on ? (name === 'ЗАПАД' ? 250 : 800) : name === 'ҚАРАҒАНДЫ' ? 560 : 250, left: 0, right: 0, textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: name.length > 8 ? 104 : 120, letterSpacing: 14, color: west ? '#ff6a6a' : '#f4f1ea',
    textShadow: '0 6px 30px rgba(0,0,0,.8)', opacity: k, transform: `translate(${j}px,${(1 - k) * -30}px)` }}><span data-box="ui" data-name="city">{name}</span></div>; };
const TRANS: Record<string, 'flash' | 'whip'> = { title: 'flash', door: 'flash', gloves: 'flash', metro: 'flash', tunnel: 'whip', doubt: 'flash', neigh: 'whip', stairs: 'whip', yard: 'whip', jet: 'flash', dogs: 'whip', shop: 'whip', ping: 'flash', traffic: 'whip', truck: 'whip', cab: 'flash', lie: 'flash', calm: 'flash', rob: 'whip', babu: 'flash', know: 'flash', kzAst: 'whip', term: 'whip', kzPav: 'whip', kzTur: 'whip', kzKar: 'whip', kzBaik: 'whip', kzPay: 'whip', wave: 'flash', stars: 'flash', street: 'whip', map3: 'whip', runner: 'whip' };
const DIP_OUT: Record<string, number> = { taxi: .3 }; const DIP_IN: Record<string, number> = { runner: .45 }; /* 2026-12-19 правки v2 §3.2.6: вместо второй карты — затемнение и плашка времени */ // 2026-12-15: без чёрных провалов — связка городов идёт без пауз
const Trans: React.FC<{ kind: 'flash' | 'whip'; k: number }> = ({ kind, k }) => kind === 'flash'
  ? <AbsoluteFill style={{ background: '#fff8ec', opacity: (1 - k) * .85, mixBlendMode: 'screen' }} />
  : <AbsoluteFill style={{ opacity: 1 - k }}>{Array.from({ length: 14 }, (_, i) => <div key={i} style={{ position: 'absolute', left: -200, right: -200, top: i * 140 + ((i * 37) % 60), height: 40 + (i * 53) % 90, background: 'rgba(200,215,240,.22)', filter: 'blur(18px)', transform: `translateX(${(1 - k) * (i % 2 ? 300 : -300)}px)` }} />)}<AbsoluteFill style={{ background: '#05070e', opacity: .35 * (1 - k) }} /></AbsoluteFill>;
const NO_HUD = ['title', 'white', 'end', 'cta', 'phone'];
// 2026-12-17 (разбор, приём «ударный кадр»): 2 точки на серию — искра в щитке и КамАЗ на зебре. Кадр замирает на 0,17 с,
// поверх — два смещённых контура (красный/голубой) и жёсткий контраст; остальная серия — без этого приёма
const HITS: Record<string, number> = { neigh: .52, truck: 1.62 }; // 2026-12-19: КамАЗ на .5 позже (тишина перед гудком)
export const ShotAt: React.FC<{ id: string; a: number; dur: number }> = ({ id, a, dur }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(); const Comp = MAP[id]; LIP.T = a + f / fps; ROADT.v = SHOT.street && a >= SHOT.street.a - .01 && a <= SHOT.rise.a + .01 ? LIP.T - SHOT.street.a : null;
  const h = HITS[id], lt = f / fps; if (Comp && h != null && lt >= h && lt < h + .17) { const k = 1 - (lt - h) / .17;
    return <AbsoluteFill style={{ filter: 'contrast(1.35) saturate(1.2)' }}><Comp t={h} T={a + h} dur={dur} />
      {[[-14, 'hue-rotate(-40deg) saturate(3)'], [14, 'hue-rotate(160deg) saturate(3)']].map(([dx, fl], i) => <AbsoluteFill key={i} style={{ transform: `translate(${(dx as number) * k}px,${i ? -6 : 6}px) scale(${1 + .02 * k})`, opacity: .35 * k, mixBlendMode: 'screen', filter: fl as string }}><Comp t={h} T={a + h} dur={dur} /></AbsoluteFill>)}</AbsoluteFill>; }
  return Comp ? <Comp t={f / fps} T={a + f / fps} dur={dur} /> : <AbsoluteFill style={{ background: '#222', color: '#fff', fontSize: 80, alignItems: 'center', justifyContent: 'center', display: 'flex' }}>{id}</AbsoluteFill>; };
export const Overlay: React.FC<{ wide?: boolean }> = ({ wide }) => { const f = useCurrentFrame(), { fps } = useVideoConfig(), T = f / fps;
  const cur = (SHOTS as any[]).find(s => T >= s.a && T < s.b) || SHOTS[SHOTS.length - 1]; const ck = clockAt(T); const hud = !NO_HUD.includes(cur.id) && ck.clock && !(cur.id === 'hook' && T > 1.5);
  return (<AbsoluteFill data-overlay="1">{!wide && !['hook', 'title', 'end', 'cta', 'white', 'phone', 'tour'].includes(cur.id) && <BottomShade />}{/* 2026-12-17 (разбор §7): после 20:03 светят только телефоны, фонари, луна, аварийки — края кадра в темноте, свет в центре от источника */}
    {cur.info?.dark && <AbsoluteFill style={{ background: `radial-gradient(ellipse 62% 46% at 50% 42%, rgba(0,0,0,0) 0%, rgba(2,3,8,${cur.info.dark * .55}) 55%, rgba(2,3,8,${cur.info.dark}) 100%)` }} />}
    {cur.id === 'busin' && <AbsoluteFill style={{ background: 'rgba(255,170,80,.10)', mixBlendMode: 'multiply', opacity: .9 }}><AbsoluteFill style={{ background: '#05060c', opacity: (Math.sin(T * 23) > .82 || Math.sin(T * 7.3) > .96) ? .35 : .12 }} /></AbsoluteFill>}
    {cur.id === 'cold' && <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 300, background: 'linear-gradient(#05060a 0%, #05060a 72%, rgba(5,6,10,0))' }} />}{cur.id === 'cold' && (() => { /* 2026-12-18 автор: в рекапе своя плашка времени по шагу (старая зашита в клипах и уехала за кадр) */ const lt = T - cur.a; let i = 0; while (i < REC_B.length - 2 && lt >= REC_B[i + 1]) i++; return <Hud t={T} clock={Op.RLAB[i][0]} net={i === 0 ? 1 : 0} flash={false} />; })()}{hud && <Hud t={T} clock={ck.clock} net={(cur.id === 'kzKar' || cur.id === 'term') && T - cur.a < KZ_OFF[cur.id] ? 1 : ck.net} flash={false} city={cur.info?.city} />}{/* 2026-12-18 автор: в Қарағанды музыка идёт, в Павлодаре оплата проходит — до отключения сеть есть */}{null}{/* 2026-12-17 (разбор): название города — один раз, в плашке времени; крупный титр убран (читался как студийная заставка) */}{cur.info?.city && KZ_ORDER.includes(cur.id) && T - cur.a < 1.35 && <CityCard name={cur.info.city} t={T - cur.a} />}{/* 2026-12-18 автор: «раньше большой надписью было название города, щас непонятно» — крупное название в начале каждого города */}<MiniKz T={T} />{/* 2026-12-17 P1: флешбэк, детективный бит, штамп выбора, вставки сборов, батарея */}
    {VHS_IDS.includes(cur.id) && <Ex.Vhs t={T - (SHOTS as any[]).find(s => s.id === 'metro').a} T={T} />}
    {cur.id === 'kzKar' && <Ex.NowPlaying t={T - cur.a} off={Kz.LIFT_CUTS[5] + Kz.LIFT_OFF} />}
    {/* v38: сканер лиц убран (автор 2026-12-18) */}
    {/* 2026-12-18 автор: «Вы выбрали: идти» и вставки сборов (молния, фонарь, ключ) убраны */}
    {/* 2026-12-23 автор: проценты телефонов справа вверху убраны */}{cur.info?.jump && (() => { const k = Math.min(1, (T - cur.a) / .25); /* 2026-12-18 автор: «Ранее в блэкауте» — прежний фон (жёлтая рамка), но справа в одном ряду и одной высоты с плашкой времени */
      return <div data-box="ui" data-name="jump" style={{ position: 'absolute', right: 44, top: 120, height: 62, boxSizing: 'border-box', padding: '0 18px', borderRadius: 10, background: 'rgba(255,198,90,.16)', border: '2px solid #ffc65a', display: 'flex', alignItems: 'center', color: '#ffc65a', fontFamily: 'JBM', fontWeight: 800, fontSize: 26, letterSpacing: 1, opacity: k }}>{cur.info.jump}</div>; })()}
    {cur.info?.street && <C.StreetSign k={cur.info.street} t={T - cur.a} />}
    {cur.info?.route && ROUTE_K[cur.id] && <RouteWidget k={ROUTE_K[cur.id][0] + (ROUTE_K[cur.id][1] - ROUTE_K[cur.id][0]) * Math.min(1, (T - cur.a) / (cur.b - cur.a))} t={T - cur.a} />}
    {cur.id === 'cab' && (() => { const q = (T - cur.a) / (cur.b - cur.a), v = 7.31 + q * .6; return <div data-box="ui" data-name="slow" style={{ position: 'absolute', left: 44, top: 206, padding: '6px 18px', background: 'rgba(8,9,14,.82)', borderLeft: '7px solid #ff4a3a', borderRadius: 4, fontFamily: 'JBM', fontWeight: 800, fontSize: 44, color: '#ff6a5a', letterSpacing: 2 }}>20:42:0{v.toFixed(2).replace('.', ',')}</div>; })()}
    {LENS_ID[cur.id] && !['kidcu', 'react', 'kidtalk'].includes(cur.id) && <LensMap id={cur.id} t={T - cur.a} dur={cur.b - cur.a} T={T} />}
    {TRANS[cur.id] && T - cur.a < .2 && <Trans kind={TRANS[cur.id]} k={(T - cur.a) / .2} />}
    {/* 2026-12-15 «плавный переход на некст сцену»: лифт уходит в темноту, следующий кадр проявляется из неё */}
    {DIP_OUT[cur.id] && cur.b - T < DIP_OUT[cur.id] && <AbsoluteFill style={{ background: '#000', opacity: 1 - (cur.b - T) / DIP_OUT[cur.id] }} />}
    {DIP_IN[cur.id] && T - cur.a < DIP_IN[cur.id] && <AbsoluteFill style={{ background: '#000', opacity: 1 - (T - cur.a) / DIP_IN[cur.id] }} />}{!wide && <Captions t={T} caps={CAPS as any} top={cur.info?.capTop ?? (cur.id === 'phone' ? 1700 : 1330)} place={CAP_PLACE} />}{!wide && <Post t={T} />}</AbsoluteFill>); };
export const S2: React.FC<{ audio?: boolean; look?: '3d' | '25'; ins?: React.ReactNode }> = ({ audio = true, look = '3d', ins }) => { const { fps, width } = useVideoConfig(); LIP.fn = mouth; MODE.v = look; const root = React.useRef<HTMLDivElement>(null);
  return (<AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}><div ref={root} style={{ position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0', overflow: 'hidden' }}>
    {(SHOTS as any[]).map(s => <Sequence key={s.id} name={s.id} from={Math.round(s.a * fps)} durationInFrames={Math.max(1, Math.round((s.b - s.a) * fps))}><ShotAt id={s.id} a={Math.round(s.a * fps) / fps} dur={s.b - s.a} /></Sequence>)}
    <Ins L={INS2} />{ins}<Overlay /></div><BoxProbe root={root} />{audio && <Audio src={staticFile('s2-mix.wav')} />}</AbsoluteFill>); };
export const S2_FRAMES = Math.round(DUR * 30);
