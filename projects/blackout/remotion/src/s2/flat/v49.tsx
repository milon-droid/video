// «Блэкаут» с.2 v49 — ранние части на уровне финала: один источник света на кадр, объёмная тень на теле (Vol), силуэт-тень (Long/Wall),
// три плана глубины, у каждого действие под реплику. План — projects/blackout/ep2-v49-plan.md. Реплики и сюжет не менялись.
import React from 'react';
import { Person, Who } from '../../s1/rig';
import { ShotP, tk } from '../common2';
import { VO_AT } from '../timeline.mjs';
import { ease, lerp, clamp, hash, shake } from '../kit';
import { Layer, Cam2, Crowd, massWho } from './street';
import { BusYutong } from './street2';
import { Shot, Blur, BsBack, RoadLayer2, NearWalk2, mkFlow } from './v24';
import { Car, Passengers } from './metro';
import { Glow, Night, Defs } from './p4v42';
import { KBG } from '../ShotsA2';
import { TorchItem } from '../ShotsG2';

const vo = (id: string, T: number, t: number) => VO_AT(id) - (T - t);
const WARM = '#ffd28a', COLD = '#a9cdf5', RED = '#ff4a36', scr = { mixBlendMode: 'screen' } as any;
type PP = React.ComponentProps<typeof Person>;

// объём: сторона, дальняя от источника, уходит в мягкую тень; ближняя — цветной кант. (lx,ly) — направление НА источник, r — ширина тени
const Vol: React.FC<{ id: string; lx: number; ly: number; c: string; r?: number; o?: number; k?: number }> = ({ id, lx, ly, c, r = 60, o = .72, k = 1 }) =>
  <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
    <feOffset in="SourceAlpha" dx={lx * r * 1.5} dy={ly * r * 1.5} result="a" /><feGaussianBlur in="a" stdDeviation={r * .62} result="ab" /><feComposite in="SourceAlpha" in2="ab" operator="out" result="sh" />
    <feFlood floodColor="#04050f" floodOpacity={o} /><feComposite in2="sh" operator="in" result="shade" />
    <feOffset in="SourceAlpha" dx={-lx * 15} dy={-ly * 15} result="b" /><feGaussianBlur in="b" stdDeviation={5} result="bb" /><feComposite in="SourceAlpha" in2="bb" operator="out" result="ri" />
    <feFlood floodColor={c} floodOpacity={k} /><feComposite in2="ri" operator="in" result="rim" />
    <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="shade" /><feMergeNode in="rim" /></feMerge></filter>;
let N = 0; const nid = (s: string) => s + '_' + (N++ % 9999);
/** герой со своим светом: li — направление на источник, c — цвет света */
export const Lit: React.FC<PP & { li: [number, number]; c: string; r?: number; sh?: number; k?: number; blur?: number }> = ({ li, c, r, sh, k, blur = 0, ...p }) => { const id = React.useMemo(() => nid('vol'), []);
  return <g style={blur > .3 ? { filter: `blur(${blur}px)` } : undefined}><Vol id={id} lx={li[0]} ly={li[1]} c={c} r={r} o={sh} k={k} /><g filter={`url(#${id})`}><Person rimId="rimCU" {...p} L={{ dark: .25, dir: li, ...(p.L || {}) }} /></g></g>; };
/** тень на стене — тот же человек силуэтом */
export const Wall: React.FC<PP & { o?: number; b?: number }> = ({ o = .5, b = 14, ...p }) => <g opacity={o} style={{ filter: `brightness(0) blur(${b}px)` }}><Person {...p} /></g>;
/** длинная тень на земле к зрителю: силуэт, перевёрнутый у ступней */
export const Long: React.FC<PP & { o?: number; len?: number; skew?: number }> = ({ o = .55, len = .7, skew = 0, x, y, s = 1, ...p }) => <g opacity={o} transform={`translate(${x},${y + 985 * s}) skewX(${skew}) scale(1,${-len})`} style={{ filter: 'brightness(0) blur(5px)' }}><Person {...p} x={0} y={-985 * s} s={s} /></g>;
const zoom = (x: number, y: number, k: number, r = 0) => `translate(${x},${y}) rotate(${r}) scale(${k}) translate(${-x},${-y})`;
export const Kit: React.FC<{ t: number; x: number; b?: number; o?: number }> = ({ t, x, b = 9, o = .55 }) => <g><KBG t={t} cx={x} cy={900} blur={b} /><rect x={-60} y={-60} width={1200} height={2040} fill="#050814" opacity={o} /></g>;

// ── СТУК: трое в глубину, смотрят на дверь; на каждый удар фокус перескакивает на следующее лицо ──
export const Knock49: React.FC<ShotP> = ({ t, T }) => { const H = [.05, .45, .85]; const i = Math.max(0, H.filter(h => h <= t).length - 1), k = t - H[i], j = Math.max(0, 1 - k * 7); const f = (n: number) => n === i ? 0 : 9;
  return <Shot t={t} id="kn49" hh={4} sh={[Math.sin(t * 90) * 13 * j, Math.cos(t * 70) * 9 * j]}><Kit t={t} x={1300} /><g transform={zoom(560, 800, 1 + t * .07)}>
    <Lit who="alik" x={250} y={600} s={1.02} t={t} expr="focus" look={[.8, 0]} hx={.5} seed={1} li={[.9, .1]} c={WARM} blur={f(2)} />
    <Lit who="beka" x={530} y={700} s={1.36} t={t} expr="shock" look={[.8, -.05]} hx={.45} seed={2} li={[.9, .1]} c={WARM} blur={f(1)} arms={[undefined, { hand: [150, 330], pose: 'fist', hint: [1, .6], item: <TorchItem on={0} />, itemUpright: true }]} />
    <Lit who="dias" x={870} y={900} s={2.05} t={t} expr="shock" look={[.7, 0]} hx={.4} seed={3} li={[.9, .1]} c={WARM} blur={f(0)} r={90} /></g>
    <Glow id="kn49g" x={1180} y={820} r={1050} c={WARM} o={.5} /><Night id="kn49n" x={620} y={780} r={1250} o={.45} /></Shot>; };

// ── ДУМАЕТ: Алихан крупно спереди; на «отвёл глаза» фокус уходит на Нурсултана за его плечом ──
export const Think49: React.FC<ShotP> = ({ t }) => { const r = ease(t, .4, .68), av = ease(t, .75, 1.05);
  return <Shot t={t} id="th49" hh={3}><Kit t={t} x={1500} /><g transform={zoom(lerp(400, 760, r), 760, lerp(1, 1.1, ease(t, 0, 1.5)))}>
    <Wall who="alish" x={910} y={600} s={1.4} t={t} o={.45} />
    <Lit who="alish" x={775} y={690} s={1.42} t={t} expr="tense" look={[lerp(-.35, .95, av), lerp(0, .45, av)]} hx={lerp(-.2, .5, av)} seed={2} li={[-.8, .5]} c={WARM} blur={lerp(9, 0, r)} />
    <Lit who="alik" x={250} y={900} s={2.15} t={t} expr="focus" look={[lerp(.1, .75, ease(t, .1, .3)), .05]} hx={.35} seed={1} li={[.75, .6]} c={WARM} r={95} blur={lerp(0, 13, r)} /></g>
    <Glow id="th49g" x={520} y={1750} r={1000} c={WARM} o={.5} /><Night id="th49n" x={560} y={820} r={1200} o={.6} /></Shot>; };

// ── РЕШАЮТ: четверо вокруг фонаря на столе — свет снизу, тени на стене; лица по репликам, каждый раз другая расстановка ──
const Table: React.FC<{ t: number }> = ({ t }) => <g><path d="M-60,1500 L1140,1500 L1140,1980 L-60,1980Z" fill="#3a2619" /><path d="M-60,1500 L1140,1500 L1140,1530 L-60,1530Z" fill="#6a452c" />{[1590, 1690, 1810].map(y => <path key={y} d={`M-60,${y} Q540,${y - 14} 1140,${y}`} stroke="#22150d" strokeWidth={4} fill="none" opacity={.6} />)}
  <ellipse cx={540} cy={1640} rx={430} ry={105} fill="#ffdf9e" opacity={.5} style={{ filter: 'blur(26px)' }} /><rect x={508} y={1478} width={64} height={170} rx={14} fill="#25272d" stroke="#0c0d11" strokeWidth={5} /><rect x={496} y={1452} width={88} height={44} rx={10} fill="#3c4049" stroke="#0c0d11" strokeWidth={5} /><ellipse cx={540} cy={1454} rx={40} ry={11} fill="#fff8e2" /><path d="M500,1452 L250,300 L830,300 L580,1452Z" fill="#ffe9b8" opacity={.1 + .01 * Math.sin(t * 9)} style={{ filter: 'blur(22px)' }} /></g>;
const Ring: React.FC<{ t: number; T: number }> = ({ t, T }) => { const M: [Who, number, number, number, any][] = [['alish', 545, 660, .92, { expr: 'tense', look: [0, .5] }], ['dias', 255, 720, 1.1, { expr: 'focus', look: [.6, .3], hx: .3 }], ['beka', 835, 720, 1.1, { expr: 'worried', look: [-.6, .3], hx: -.3 }]];
  return <g>{M.map(([w, x, y, s, o]) => <Wall key={'w' + w} who={w} x={x + (x - 540) * .35} y={y - 330} s={s * 1.45} t={t} o={.5} b={18} {...o} />)}
    {M.map(([w, x, y, s, o], i) => <Lit key={w} who={w} x={x} y={y} s={s} t={t} seed={i + 2} talk={tk(w, T)} li={[(540 - x) / 700, .9]} c={WARM} {...o} />)}<Table t={t} />
    <Blur b={9}><Person who="alik" x={110} y={1330} s={1.9} t={t} backView L={{ dark: .9 }} rimId="rimWarm" seed={1} /></Blur></g>; };
export const Decide49: React.FC<ShotP> = ({ t, T }) => { const at = (id: string) => vo(id, T, t) - .12; const [d4, b1, d7, a6] = ['d4', 'b1', 'd7', 'al6'].map(at); const ph = t < b1 ? 0 : t < d7 ? 1 : t < a6 ? 2 : 3; const k = t - [0, b1, d7, a6][ph]; void d4;
  return <Shot t={t} id={'dc49' + ph} hh={3}><Kit t={t} x={[1200, 1600, 1100, 1450][ph]} />
    {ph === 0 && <g transform={zoom(400, 800, 1 + k * .06)}><Wall who="dias" x={210} y={470} s={2.0} t={t} o={.42} /><Lit who="dias" x={400} y={790} s={1.75} t={t} expr="focus" talk={tk('dias', T)} look={[.6, .05]} hx={.35} seed={3} li={[.55, .8]} c={WARM} r={80} arms={[undefined, { hand: [232, 440 + Math.sin(t * 7) * 12], pose: 'open_palm', hint: [.6, 1] }]} /><Blur b={12}><Person who="beka" x={1010} y={1090} s={2.1} t={t} backView L={{ dark: .9 }} rimId="rimWarm" /></Blur></g>}
    {ph === 1 && <g transform={zoom(680, 780, 1 + k * .06)}><Lit who="alish" x={205} y={670} s={1.15} t={t} expr="tense" look={[.7, .1]} hx={.3} seed={5} li={[.6, .8]} c={WARM} blur={8} /><Lit who="beka" x={680} y={780} s={1.7} t={t} expr="annoyed" talk={tk('beka', T)} look={[-.65, .05]} hx={-.35} seed={2} li={[-.55, .8]} c={WARM} r={80} arms={[{ hand: [-222, 440 + Math.sin(t * 8) * 12], pose: 'open_palm', view: 'palm', hint: [-.6, 1] }, undefined]} /></g>}
    {ph === 2 && <g transform={zoom(560, 760, 1 + k * .16, -3)}><Lit who="dias" x={600} y={820} s={2.55} t={t} expr="annoyed" talk={tk('dias', T)} look={[-.4, 0]} hx={-.25} seed={3} li={[-.75, .65]} c={WARM} r={120} /></g>}
    {ph === 3 && <g transform={zoom(545, 760, 1 + k * .1)}><Ring t={t} T={T} /></g>}
    {ph < 3 && <Glow id="dc49g" x={540} y={1980} r={1150} c={WARM} o={.42} />}<Night id="dc49n" x={540} y={820} r={1250} o={.5} /></Shot>; };

// ── ТЕМНО В ВАГОНЕ: лицо Нурсултана — отражением в чёрном стекле; огни тоннеля за стеклом гаснут один за другим ──
export const MDark49: React.FC<ShotP> = ({ t, T }) => { const off = t > .35 || (t > .05 && Math.sin(t * 70) > 0), g = off ? 1 : 0, ph = ease(t, 1.25, 1.5);
  return <Shot t={t} id="md49" hh={4} bg="#000"><rect x={-60} y={-60} width={1200} height={2040} fill={off ? '#15171d' : '#aeb3ba'} />
    <clipPath id="md49c"><rect x={50} y={190} width={980} height={1240} rx={74} /></clipPath><g clipPath="url(#md49c)"><rect x={50} y={190} width={980} height={1240} fill="#03050b" />
      {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M0,${330 + i * 44} L1080,${380 + i * 26}`} stroke="#1c222e" strokeWidth={9} />)}{[130, 340, 550, 760, 960].map((x, i) => { const on = 1 - ease(t, .4 + i * .16, .46 + i * .16); return <g key={x} opacity={on}><Glow id={'md49l' + i} x={x} y={300} r={120} c={WARM} o={.8} /><circle cx={x} cy={300} r={11} fill="#ffe2ae" /></g>; })}
      <g opacity={lerp(.5, .92, g)} style={{ filter: 'blur(1.2px)' }}><Lit who="alish" x={440} y={690} s={1.62} t={t} expr="tense" look={[lerp(.1, .7, ease(t, .6, .9)), -.05]} hx={.1} seed={2} li={ph > .5 ? [0, 1] : [.8, -.3]} c={ph > .5 ? COLD : WARM} r={90} sh={.82} /></g>
      <path d="M60,190 L330,190 L90,1430 L60,1430Z M400,190 L470,190 L240,1430 L170,1430Z" fill="#dfe8ff" opacity={.055} />{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={70 + hash(i) * 940} cy={220 + hash(i + 40) * 1180} r={1.5 + hash(i + 9) * 3} fill="#dfe8ff" opacity={.14} />)}</g>
    <rect x={50} y={190} width={980} height={1240} rx={74} fill="none" stroke="#07080b" strokeWidth={26} /><rect x={66} y={206} width={948} height={1208} rx={62} fill="none" stroke={off ? '#3a404c' : '#dfe3e8'} strokeWidth={5} />
    <Glow id="md49p" x={430} y={1560} r={900} c={COLD} o={ph * .55} />
    <Blur b={11}><Person who="alish" x={960} y={1010} s={2.35} t={t} backView L={{ dark: .93 }} rimId="rimCold" seed={2} /></Blur></Shot>; };

// ── РЕАКЦИИ НА ТОРМОЗ: камера завалена, людей бросает вперёд, хватаются; четыре лица с разной крупностью ──
const RX: [Who, any, [number, number], number, number, number, number, any][] = [
  // 2026-12-23 автор: они сидели, стояли только двое — трое сидят на том же диване, руками держатся за край сиденья и колени; телефона у деда нет
  ['babu', 'shock', [.7, -.1], 500, 640, 1.42, 8, [{ hand: [-128, 590], pose: 'fist', view: 'back', hint: [-1, .4] }, { hand: [40, 560], pose: 'relaxed', view: 'back', hint: [1, .5] }]],
  ['g2', 'shock', [-.6, .1], 590, 600, 1.5, -8, [{ hand: [-62, 575], pose: 'relaxed', view: 'back', hint: [-1, .5] }, { hand: [132, 595], pose: 'fist', view: 'back', hint: [1, .4] }]],
  ['dad', 'worried', [.8, -.2], 470, 620, 1.45, 10, [{ hand: [-134, 595], pose: 'fist', view: 'back', hint: [-1, .4] }, { hand: [70, 570], pose: 'relaxed', view: 'back', hint: [1, .5] }]],
  ['alish', 'tense', [-.5, -.1], 590, 720, 2.35, -5, undefined]];
export const MReact49: React.FC<ShotP> = ({ t }) => { const i = Math.min(3, Math.floor(t / .28)), k = t - i * .28; const [w, e, lk, x, y, s, r, arms] = RX[i]; const [sx, sy] = shake(k, 0, .35, 13);
  return <Shot t={t} id={'mr49' + i} hh={5} sh={[sx, sy]}><g transform={zoom(540, 960, 1.18, r * .7)}><g style={{ filter: 'blur(9px) brightness(.62)' }} transform={`translate(${-200 - i * 90},-300) scale(1.6)`}><Car t={t} L={1} sp={.12} lurch={.6} sparks={.8} /><Passengers t={t} L={1} lurch={.6} /></g>
    {Array.from({ length: 9 }, (_, q) => <rect key={q} x={((hash(q + i) * 1500 - k * 2400) % 1500 + 1500) % 1500 - 200} y={hash(q + 7) * 1800} width={260} height={5} fill="#fff" opacity={.16} />)}
    {i < 3 && <g>{/* диван вагона: спинка, стык, сиденье */}<rect x={-300} y={930} width={1700} height={520} rx={40} fill="#2456a8" stroke="#0c1a34" strokeWidth={8} /><path d="M-300,962 H1400" stroke="#5c8ee0" strokeWidth={14} />{[-60, 540, 1140].map(q => <path key={q} d={`M${q},940 V1440`} stroke="#153a78" strokeWidth={10} />)}<rect x={-300} y={1440} width={1700} height={120} rx={30} fill="#2f68c4" stroke="#0c1a34" strokeWidth={8} /><rect x={-300} y={1560} width={1700} height={600} fill="#59606c" /></g>}
    <Lit who={w} {...(i < 3 ? { pose: 'sit', folds: .6, flare: 0 } : {})} x={x} y={y} s={s} t={t} expr={e} look={lk} hx={lk[0] * .5} lean={r * (1 - .5 * ease(k, .05, .28))} seed={i + 4} arms={arms} li={[-.5, -.8]} c="#fff6dc" r={75} sh={.6} />
    </g>
    <Night id="mr49n" x={560} y={800} r={1200} o={.55} /></Shot>; };

// ── УЛИЦА АБАЯ ──
const FLOW = mkFlow(14, 3, [1, 2, 4, 5], [-500, 1500], 26); const bus = (t: number, x = 1180, d = 1) => <BusYutong x={x} y={1232} s={.6} t={t} no="45" doors={d} dark={.15} ppl={0} />;
export const Abay: React.FC<{ t: number; x: number; z?: number; y?: number; b?: number; crowd?: boolean; withBus?: boolean }> = ({ t, x, z = 1.7, y = 260, b = 8, crowd = true, withBus }) => { const cam: Cam2 = { x, z, y }; return <Blur b={b}><BsBack t={t} cam={cam} crowd={10} /><RoadLayer2 t={t} cam={cam} cars={FLOW} bus={withBus ? bus(t) : undefined} /><NearWalk2 t={t} cam={cam} trees={[]} />{crowd && <Layer cam={cam} p={1}><Crowd y0={1360} y1={1470} n={8} t={t} s0={.2} s1={.24} seed={11} mix phones={false} /></Layer>}</Blur>; };
const HERO: [Who, number, number, number][] = [['alish', 835, 1010, .5], ['dias', 420, 1050, .56], ['beka', 645, 1130, .66], ['alik', 215, 1190, .76]];
// 1. наши выходят силуэтами против света фар; тени тянутся к нам
export const Street49: React.FC<ShotP> = ({ t, dur }) => { const k = ease(t, 0, dur); const cam: Cam2 = { x: lerp(-50, 40, k), z: lerp(1.12, 1.24, k), y: 140 };
  return <Shot t={t} id="st49" hh={4}><BsBack t={t} cam={cam} /><RoadLayer2 t={t} cam={cam} cars={FLOW} bus={bus(t, lerp(1650, 1180, 1 - Math.pow(1 - ease(t, 0, 2.4), 2)))} /><NearWalk2 t={t} cam={cam} trees={[-90]} />
    <Layer cam={cam} p={1}><Crowd y0={1330} y1={1400} n={8} t={t} s0={.15} s1={.18} seed={5} mix phones={false} even /><Crowd y0={1400} y1={1460} n={6} t={t} s0={.19} s1={.22} seed={7} mix phones={false} even /></Layer>
    <Glow id="st49a" x={300} y={1080} r={620} c="#eaf2ff" o={.6} /><Glow id="st49b" x={760} y={1110} r={520} c={WARM} o={.5} />
    {HERO.map(([w, x, y, s], i) => { const X = x + lerp(i % 2 ? 60 : -60, 0, k), Y = y + lerp(150, 0, k), S2 = s * lerp(1.18, 1, k); return <g key={w}><Long who={w} x={X} y={Y} s={S2} t={t} backView len={.6} skew={(X - 540) / 16} /><Lit who={w} x={X} y={Y} s={S2} t={t} backView li={[(480 - X) / 700, -.6]} c="#ffe6bd" L={{ dark: .72 }} r={26} seed={i + 3} hx={Math.sin(t * 1.4 + i * 1.8) * .4} /></g>; })}
    <Blur b={13}><Person who={massWho(931)} x={lerp(1330, 940, k)} y={1180} s={1.75} t={t} L={{ dark: .95 }} rimId="rimCold" backView /></Blur>
    <Night id="st49n" x={520} y={1120} r={1250} o={.5} /></Shot>; };
// 2. женщина звонит: почти профиль, светится край лица от телефона
export const Woman49: React.FC<ShotP> = ({ t, T, dur }) => { const k = t / dur, s1 = tk('zhen', T); return <Shot t={t} id="wo49" hh={4}><Abay t={t} x={lerp(240, 300, k)} withBus /><Night id="wo49n" x={430} y={800} r={1000} o={.72} />
  <g transform={zoom(480, 800, 1 + k * .08)}><Lit who="zhen" x={500} y={820} s={1.62} t={t} expr={s1 ? 'annoyed' : 'worried'} talk={s1} hx={.75} look={[.7, -.1]} tilt={4} seed={41} li={[-.85, .1]} c="#dcebff" r={95} sh={.8} arms={[{ hand: [-112, 96], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#eaf2ff', hint: [-1, .7] }, { hand: [214, 440 + Math.sin(t * 6) * 16], pose: 'open_palm', hint: [.6, 1] }]} /></g>
  <Glow id="wo49g" x={270} y={860} r={520} c={COLD} o={.6} /><Blur b={13}><Person who="beka" x={1040} y={1130} s={1.9} t={t} backView L={{ dark: .92 }} rimId="rimCold" /></Blur></Shot>; };
// 3. Бека: телефон у груди, экран светит снизу
export const Beka49: React.FC<ShotP> = ({ t, T, dur }) => { const k = t / dur, up = ease(t, dur * .5, dur * .75); return <Shot t={t} id="bk49" hh={4}><Abay t={t} x={220} b={11} /><Night id="bk49n" x={600} y={860} r={1000} o={.75} />
  <g transform={zoom(620, 850, 1 + k * .12)}><Lit who="beka" x={620} y={820} s={1.8} t={t} expr="sad" talk={tk('beka', T)} hx={-.22} look={[lerp(-.3, -.6, up), lerp(.85, -.1, up)]} tilt={lerp(6, 0, up)} seed={2} li={[-.3, .95]} c="#dcebff" r={90} sh={.74} arms={[{ hand: [-60, 345], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#dcebff', hint: [-1, .7] }, { hand: [104, 560], pose: 'relaxed', hint: [1, .3] }]} /></g>
  <Glow id="bk49g" x={500} y={1420} r={760} c={COLD} o={.62} /></Shot>; };
// 4. девушка у остановки: стоит в глубине одна, люди спереди проходят мимо
export const Girl49: React.FC<ShotP> = ({ t, T, dur }) => { const k = t / dur, s2 = tk('dev', T), up = ease(t, .1, .7); return <Shot t={t} id="gi49" hh={4}><Abay t={t} x={lerp(-260, -310, k)} /><Night id="gi49n" x={640} y={860} r={960} o={.74} />
  <g transform={zoom(640, 850, 1 + k * .09)}><Lit who="c1" x={640} y={830} s={1.42} t={t} expr="sad" talk={s2} hx={-.35} look={[-.4, lerp(.2, .8, up)]} tilt={-5} seed={42} li={[-.5, .85]} c="#dcebff" r={80} sh={.76} bs={{ brow: -4, browR: 34, tear: ease(t, .6, 1.6) } as any} arms={[{ hand: [-55, lerp(420, 300, up)], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#cfe4ff', hint: [-1, .6] }, { hand: [70, 330], pose: 'fist', hint: [1, .6] }]} /></g>
  <Glow id="gi49g" x={560} y={1290} r={640} c={COLD} o={.6} /><Blur b={15}><Person who={massWho(941)} x={lerp(-260, 330, k)} y={1220} s={2.0} t={t} L={{ dark: .95 }} rimId="rimCold" backView /></Blur></Shot>; };
// 5. Диас — через стекло остановки: блики, царапины, капли; рука на стекле
export const Dias49: React.FC<ShotP> = ({ t, T, dur }) => { const k = t / dur; return <Shot t={t} id="di49" hh={4}><Abay t={t} x={-240} b={11} /><Night id="di49n" x={440} y={820} r={1000} o={.7} />
  <g transform={zoom(440, 820, 1 + k * .1)}><Lit who="dias" x={440} y={800} s={1.78} t={t} expr="worried" talk={tk('dias', T)} hx={.3} look={[.75, -.1]} tilt={-4} seed={3} li={[.85, .15]} c={WARM} r={95} sh={.76} arms={[undefined, { hand: [205, 150], pose: 'stop', view: 'palm', hint: [1, .8] }]} /></g>
  <Glow id="di49g" x={1080} y={980} r={760} c={WARM} o={.5} />
  <g style={scr}><path d="M620,-60 L840,-60 L330,1980 L60,1980Z M900,-60 L950,-60 L480,1980 L410,1980Z" fill="#cfe0ff" opacity={.085} />{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={hash(i) * 1080} cy={hash(i + 50) * 1920} r={2 + hash(i + 9) * 5} fill="#dfe9ff" opacity={.2} />)}<path d="M760,1210 l130,-160 M790,1240 l80,-90 M120,420 l60,-120" stroke="#dfe9ff" strokeWidth={3} opacity={.25} /></g>
  <rect x={1000} y={-60} width={46} height={2040} fill="#12151c" /><rect x={1000} y={-60} width={6} height={2040} fill={WARM} opacity={.4} /></Shot>; };
// 6. Алихан: смотрит на карту в руке — «деньги просто цифры»
const CARD = <g transform="translate(0,-34) scale(.62)"><rect x={-78} y={-50} width={156} height={98} rx={11} fill="#c8a24a" stroke="#1a140a" strokeWidth={4} /><rect x={-60} y={-24} width={32} height={24} rx={4} fill="#f2dc96" /><rect x={-60} y={18} width={100} height={8} rx={4} fill="#fff" opacity={.75} /></g>;
export const Alik49: React.FC<ShotP> = ({ t, T, dur }) => { const k = t / dur, up = ease(t, dur * .45, dur * .7); return <Shot t={t} id="ak49" hh={4}><Abay t={t} x={380} b={11} withBus /><Night id="ak49n" x={480} y={820} r={1000} o={.72} />
  <g transform={zoom(470, 820, 1 + k * .1)}><Lit who="alik" x={470} y={830} s={1.74} t={t} expr="focus" talk={tk('alik', T)} hx={.25} look={[lerp(.5, .15, up), lerp(.75, -.05, up)]} tilt={lerp(5, 0, up)} seed={1} li={[.85, .3]} c={RED} k={.8} r={95} sh={.74} arms={[undefined, { hand: [48, 318], pose: 'pinch', item: CARD, itemUpright: true, hint: [.7, 1] }]} /></g>
  <Glow id="ak49g" x={1120} y={1050} r={820} c={RED} o={.34} /><Glow id="ak49h" x={60} y={600} r={620} c={COLD} o={.22} /></Shot>; };
// 7. «Но не только здесь»: наши в глубину, каждый смотрит в свою сторону; за ними пробка
export const Rise49: React.FC<ShotP> = ({ t, dur }) => { const k = ease(t, 0, dur); const cam: Cam2 = { x: lerp(0, 30, k), z: lerp(1.22, 1.34, k), y: 170 }; const M: [Who, number, number, number, any][] = [['alish', 905, 1010, .54, { look: [.7, -.1], hx: .35, expr: 'tense' }], ['dias', 470, 1030, .58, { look: [0, -.6], expr: 'worried' }], ['alik', 235, 1070, .72, { look: [-.6, -.2], hx: -.3, expr: 'focus' }], ['beka', 660, 1090, .8, { look: [-.3, .7], expr: 'sad', arms: [{ hand: [-50, 340], pose: 'phone_grip', item: 'phone', itemOn: 1, glow: '#dcebff', hint: [-1, .6] }, undefined] }]];
  return <Shot t={t} id="ri49"><BsBack t={t} cam={cam} crowd={18} /><RoadLayer2 t={t} cam={cam} cars={FLOW} bus={bus(t, 1180, 0)} /><NearWalk2 t={t} cam={cam} trees={[-90]} /><Layer cam={cam} p={1}><Crowd y0={1350} y1={1440} n={9} t={t} s0={.17} s1={.21} seed={7} speed={.4} mix phones={false} even /></Layer>
    <Glow id="ri49a" x={250} y={1070} r={600} c="#eaf2ff" o={.42} /><Glow id="ri49b" x={840} y={1100} r={560} c={WARM} o={.4} />
    {M.map(([w, x, y, s, o], i) => <g key={w}><Long who={w} x={x} y={y} s={s} t={t} len={.55} skew={(x - 540) / 16} /><Lit who={w} x={x} y={y} s={s} t={t} seed={i + 20} li={[(540 - x) / 500 || .3, -.5]} c="#ffe6bd" L={{ dark: .45 }} r={34} {...o} /></g>)}<Night id="ri49n" x={520} y={1100} r={1250} o={.45} /></Shot>; };

// ── ГОРОДА: сюжет и рисовка приняты — только свет: ярче тёмные планы, направленная тень по краю ──
export const grade = (C: React.FC<any>, br: (t: number) => number, side: [string, string] = ['100%', '0%'], o = .4, extra: any = {}): React.FC<ShotP> => p => <><div style={{ position: 'absolute', inset: 0, filter: `brightness(${br(p.t)}) contrast(1.04)` }}><C {...p} {...extra} /></div>
  <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to ${side[0] === '100%' ? 'right' : 'left'}, rgba(3,5,14,0) 45%, rgba(3,5,14,${o}) 100%)` }} /></>;
