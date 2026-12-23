// Серия 2: настоящие улицы (2026-12-22). G01…G12 = номера 137–148 на листах; три здания у Толе би, три у Гоголя, сцены нынешнего драфта. В серию НЕ подключено.
// Здания — zdania.tsx (по фото 2026 года, список — storyboard/ulicy-s2/foto.md).
import React from 'react';
import { Person, Who } from '../../s1/rig';
import { hash, runRig } from '../kit';
import { Lit, Long } from './v49';
import { Glow } from './p4v42';
import { TruckFront } from './Shots';
import { CarRF } from './persp';
import { Head26 } from './naz';
import { NightSky } from './moon';
import { S, Vig } from './kino';
import { mk, GG, GCam, V, Kbtu, Shpil, Ugol, Shah, Arasan, ArasanRound, Sobor, Karagach, Sosna } from './zdania';

let t = 1.3, p = 1; /* живые часы вставки: в рисунке 1.3 и конец хода */ export const setT7 = (v: number, q: number) => { t = v; p = q; };
const WARM = '#ffd28a', RED = '#ff3a30';
export const Sky: React.FC<{ id: string; h: number; moon?: [number, number] }> = ({ id, h, moon = [860, 260] }) => <g><rect x={-80} y={-80} width={1240} height={2080} fill="#0c1734" /><NightSky t={t} id={id} h={h} moon={moon} clouds={.6} /></g>;
const q = (g: GG, x0: number, x1: number, z0: number, z1: number, f: string, o = 1, k = '') => { const d = g.path([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]] as V[]); return d ? <path key={k || `${x0}_${z0}_${x1}`} d={d} fill={f} opacity={o} /> : null; };
const Ground: React.FC<{ g: GG; c?: string }> = ({ g, c = '#1f222d' }) => <g><rect x={-80} y={(g.c.cy ?? 960) - 2} width={1240} height={2100} fill={c} />{Array.from({ length: 60 }, (_, i) => { const x = g.c.x + (hash(i) - .5) * 60, z = g.c.z + hash(i + 70) * 45, w = .8 + hash(i + 9) * 2.4; return q(g, x, x + w, z, z + w * 1.4, i % 2 ? '#181a24' : '#282b38', .5, 'p' + i); })}</g>;
const Zebra: React.FC<{ g: GG; x0: number; x1: number; z0: number; z1: number }> = ({ g, x0, x1, z0, z1 }) => <g>{Array.from({ length: Math.floor((x1 - x0) / .9) }, (_, i) => q(g, x0 + i * .9, x0 + i * .9 + .5, z0, z1, i % 2 ? '#c79a34' : '#b8bcc8', .75, 'z' + i))}</g>;
type MP = { g: GG; who: Who; X: number; Z: number; h?: number; run?: number; dir?: 1 | -1; ph?: number; [k: string]: any };
/** человек на своём месте: рост в метрах, ступни на земле */
export const Man: React.FC<MP> = ({ g, who, X, Z, h = 1.76, run, dir = 1, ph = 0, ...p }) => { const [x, y, k] = g.at(X, 0, Z), s = h * k / 1130; const R = run ? runRig(t, run, ph, dir) : {}; const L = { ...R, ...p } as any; return <g><ellipse cx={x} cy={y} rx={210 * s} ry={26 * s} fill="#000" opacity={.55} style={{ filter: `blur(${Math.max(1, 9 * s)}px)` }} /><Person who={who} x={x} y={y - 985 * s} s={s} t={t} L={{ dark: .28 }} {...L} /></g>; };
const Car: React.FC<{ g: GG; X: number; Z: number; front?: boolean; kind?: any; col?: string; i?: number }> = ({ g, X, Z, front, kind = 'camry', col = '#c8ccd6', i = 1 }) => { const [x, y, k] = g.at(X, 0, Z); return <g><CarRF x={x} y={y} k={k / 100} kind={kind} col={col} front={front} t={t} seed={i} />{front && [-.62, .62].map(a => <Glow key={a} id={`c${Math.round(x)}_${Math.round(y)}_${a > 0 ? 1 : 0}`} x={x + a * k} y={y - .68 * k} r={Math.max(30, 1.7 * k)} c="#fff0cc" o={.8} />)}</g>; };
const KD: any[] = ['camry', 'suv', 'hatch', 'cross', 'minivan'], CL = ['#d8dce4', '#8a2028', '#2a3444', '#b8bcc4', '#3a5a8a', '#e4e4e8'];
const ARM = [{ hand: [-250, 210], pose: 'point_side', hint: [-1, .5] }, undefined];
export const Q4: [Who, number, any][] = [['alish', 0, { expr: 'focus' }], ['alik', .3, { expr: 'worried' }], ['dias', .6, { expr: 'worried' }], ['beka', .85, { expr: 'tense' }]];
export const Pool: React.FC<{ d: string; o?: number; b?: number }> = ({ d, o = .26, b = 22 }) => <path d={d} fill="#ffe0a0" opacity={o} style={{ filter: `blur(${b}px)`, mixBlendMode: 'screen' } as any} />;
const cam = (c: GCam) => mk(c);

// 137 КБТУ, вдоль колоннады: Толе би стоит в пробке, наши бегут между бамперами. «Ни одного светофора»
const G01 = () => { const g = cam({ x: 45, y: 1.9, z: -21, yaw: -58, f: 820, cy: 1330, cx: 600 }); return <S id="g01"><Sky id="g1s" h={1330} moon={[250, 300]} /><Ground g={g} /><Kbtu g={g} l={.62} />
  <Glow id="g1w" x={420} y={1340} r={620} c={WARM} o={.42} />{Array.from({ length: 16 }, (_, i) => { const row = i % 2, a = Math.floor(i / 2); return <Car key={i} g={g} X={-32 + a * 8.6 + row * 3} Z={-15.2 - row * 3.6} front={row === 0} kind={KD[(i * 3) % 5]} col={CL[(i * 5 + 1) % 6]} i={i} />; })}
  {Q4.map(([w, ph, o], i) => <Man key={w} g={g} who={w} X={[39.9, 39.4, 37.6, 36.4][i]} Z={[-19.6, -17.2, -17.4, -14.9][i]} run={3} ph={ph} hx={.8} look={[.8, 0]} {...o} />)}<Vig id="g1v" x={560} y={1080} r={1150} o={.5} /></S>; };
// 138 КБТУ в лоб: четверо в свете одних фар, колонны уходят в небо
const G02 = () => { const g = cam({ x: 0, y: 1.6, z: -48, f: 850, cy: 1360 }); return <S id="g02"><Sky id="g2s" h={1360} moon={[830, 330]} /><Ground g={g} /><Kbtu g={g} l={.5} /><Pool d="M210,1980 L380,1240 V880 H700 V1360 L870,1980Z" o={.2} b={40} /><Pool d="M330,1980 L430,1440 H650 L750,1980Z" o={.4} />
  <path d={g.path([[-60, 0, -24], [60, 0, -24], [60, 0, -23.8], [-60, 0, -23.8]])} fill="#c8ccd8" opacity={.5} />{Q4.map(([w, ph], i) => { const X = [-2.35, -.75, .85, 2.15][i], Z = [-41.4, -42.6, -41.7, -42.9][i]; const [x, y, k] = g.at(X, 0, Z); return <g key={w}><Long who={w} x={x} y={y - 985 * k * 1.76 / 1130} s={k * 1.76 / 1130} t={t} backView o={.5} len={-.9} /><Man g={g} who={w} X={X} Z={Z} run={3} ph={ph} backView L={{ dark: .1 }} /></g>; })}<Vig id="g2v" x={540} y={1150} r={1050} o={.62} /></S>; };
// 139 Дом со шпилем снизу вверх: «Куда прёшь?!»
const G03 = () => { const g = cam({ x: -14.5, y: 1.1, z: -14.5, yaw: 45, pitch: 26, f: 760, cx: 500, cy: 1010 }); return <S id="g03"><Sky id="g3s" h={2000} moon={[880, 240]} /><Shpil g={g} l={.72} /><Glow id="g3w" x={420} y={1850} r={900} c={WARM} o={.5} />
  <g transform="rotate(5 780 1500)"><Lit who="drv" x={770} y={1330} s={1.5} t={t} expr="annoyed" look={[-.8, .1]} hx={-.55} arms={ARM as any} li={[-.6, .7]} c={WARM} r={110} L={{ dark: .18 }} /></g><Lit who="alik" x={210} y={1530} s={1.18} t={t} expr="shock" look={[.7, -.3]} hx={.5} li={[.6, .6]} c={WARM} r={90} L={{ dark: .22 }} /><Vig id="g3v" x={520} y={1100} r={1200} o={.45} /></S>; };
// 140 Дом со шпилем и белое такси: «Аружан?!… Не она»
const G04 = () => { const g = cam({ x: -25, y: 1.6, z: -23, yaw: 47, f: 900, cx: 640, cy: 1200 }); return <S id="g04"><Sky id="g4s" h={1200} moon={[200, 280]} /><Ground g={g} /><Shpil g={g} l={.66} /><Karagach x={60} y={1290} h={760} seed={9} rim="#4a68a8" /><Zebra g={g} x0={-30} x1={-9} z0={-8} z1={-4.5} />
  <Car g={g} X={-17.6} Z={-14.6} front kind="taxi" col="#e4e6ec" i={4} /><Pool d="M600,1500 L900,1500 L1160,1990 H300Z" /><Lit who="dias" x={270} y={1190} s={1.12} t={t} expr="sad" look={[.75, .1]} hx={.5} li={[.7, .5]} c={WARM} r={100} L={{ dark: .18 }} /><Vig id="g4v" x={560} y={1050} r={1150} o={.5} /></S>; };
// 141 Тот самый перекрёсток, взгляд на север: слева № 113, справа стеклянный угол. «Перебегаем»
const Gantry: React.FC<{ g: GG; id: string }> = ({ g, id }) => { const [x, y, k] = g.at(12.4, 0, 9), [x2] = g.at(3.2, 0, 9); return <g><path d={`M${x},${y} V${y - 7.2 * k}`} stroke="#151924" strokeWidth={.34 * k} /><path d={`M${x - .05 * k},${y} V${y - 7.2 * k}`} stroke="#6b7690" strokeWidth={.2 * k} /><path d={`M${x},${y - 6.2 * k} L${x2},${y - 6.5 * k}`} stroke="#151924" strokeWidth={.3 * k} strokeLinecap="round" /><path d={`M${x},${y - 6.22 * k} L${x2},${y - 6.52 * k}`} stroke="#77839f" strokeWidth={.17 * k} strokeLinecap="round" /><g transform={`translate(${x2 + .9 * k},${y - 6.5 * k}) scale(${k * .0098})`}><Head26 id={id} /></g></g>; };
const G05 = () => { const g = cam({ x: 1.5, y: 2.4, z: -13, yaw: 2, f: 640, cy: 1130 }); return <S id="g05"><Sky id="g5s" h={1130} moon={[470, 300]} /><Ground g={g} />{q(g, -20, -11, 17, 200, '#33343f')}{q(g, 11, 21, 17, 200, '#33343f')}<Ugol g={g} l={.66} />
  {[70, 52, 38, 27].map((z, i) => <g key={z}>{[-13.6, 13.6].map((X, j) => { const [x, y, k] = g.at(X, 0, z); return <Karagach key={X} x={x} y={y} h={10.5 * k} seed={i * 3 + j + 2} rim="#4a68a8" />; })}</g>)}<Zebra g={g} x0={-10.5} x1={10.8} z0={11} z1={14.5} />
  <Glow id="g5w" x={510} y={1120} r={420} c={WARM} o={.6} />{Array.from({ length: 24 }, (_, i) => { const c = i % 4, r = 5 - Math.floor(i / 4); return <Car key={i} g={g} X={[-8, -4.6, 4.4, 8][c]} Z={18 + r * 7 + hash(i) * 2} front={c < 2} kind={KD[(i * 3) % 5]} col={CL[(i * 5) % 6]} i={i} />; })}<Gantry g={g} id="g5h" />
  {Q4.map(([w, ph], i) => <Man key={w} g={g} who={w} X={[-3.1, -1.1, 1.3, 3.2][i]} Z={[-5.6, -7, -6, -7.6][i]} run={3} ph={ph} backView />)}<Vig id="g5v" x={520} y={1100} r={1150} o={.5} /></S>; };
// 142 Стеклянный угол № 49А: в синем стекле горит вся пробка. «Э, уйди с дороги!»
const G06 = () => { const g = cam({ x: 13, y: 1.5, z: 3, yaw: 27, f: 760, cx: 520, cy: 1260 }); return <S id="g06"><Sky id="g6s" h={1260} moon={[170, 250]} /><Ground g={g} />{q(g, 16.5, 60, 13.5, 60, '#3a3b47')}<Ugol g={g} l={.78} />
  {Array.from({ length: 26 }, (_, i) => { const a = (12 + (i % 9) * 8) * Math.PI / 180, h = 5.6 + (i % 3) * 1.3 + hash(i) * .8; const [x, y] = g.at(26 - Math.cos(a) * 6.05, h, 23 - Math.sin(a) * 6.05); return <Glow key={i} id={'g6r' + i} x={x} y={y} r={34 + hash(i + 4) * 34} c={i % 3 ? '#ffe2ae' : RED} o={.8} />; })}<Glow id="g6w" x={250} y={1300} r={650} c={WARM} o={.4} />
  <Car g={g} X={14.4} Z={10.6} front kind="suv" col="#2a3040" i={7} /><Man g={g} who="beka" X={17.1} Z={9.6} run={3} ph={.3} hx={-.7} look={[-.9, 0]} expr="tense" /><Man g={g} who="alish" X={18.6} Z={10.4} run={3} ph={.8} hx={.8} look={[.8, 0]} expr="focus" /><Vig id="g6v" x={500} y={1050} r={1150} o={.46} /></S>; };
// 143 Дом Шахворостова: четверо бегут вдоль синей стены
const G07 = () => { const g = cam({ x: 31, y: 1.6, z: -11.4, yaw: -40, f: 800, cx: 590, cy: 1380 }); return <S id="g07"><Sky id="g7s" h={1380} moon={[220, 280]} /><Ground g={g} />{q(g, -40, 40, -4.4, 0, '#3c3d4a')}{q(g, -40, 60, -4.7, -4.4, '#8b8c98')}<Shah g={g} l={.8} /><Glow id="g7w" x={480} y={1440} r={700} c={WARM} o={.34} />
  {Q4.map(([w, ph, o], i) => <Man key={w} g={g} who={w} X={[28.3, 26.9, 25.2, 23.4][i]} Z={[-6.3, -5.2, -5.9, -5.1][i]} run={3} ph={ph} hx={.75} look={[.8, 0]} {...o} />)}<Vig id="g7v" x={520} y={1080} r={1150} o={.5} /></S>; };
// 144 Девочка одна у синей стены: «Мама!»
const G08 = () => { const g = cam({ x: 13, y: 1.25, z: -11, f: 900, cy: 1390 }); return <S id="g08"><Sky id="g8s" h={1390} moon={[880, 210]} /><Ground g={g} />{q(g, -40, 60, -4.4, 0, '#3c3d4a')}{q(g, -40, 60, -4.7, -4.4, '#8b8c98')}<Shah g={g} l={.62} /><Pool d="M330,1990 L420,1480 V700 H660 V1480 L790,1990Z" o={.3} b={34} />
  <Man g={g} who="kid" X={13} Z={-7.4} h={1.16} expr="sad" look={[.1, -.4]} L={{ dark: .06 }} /><Vig id="g8v" x={540} y={1200} r={1000} o={.6} /></S>; };
// 145 «Арасан»: огромная арка, на ступенях маленькая девочка, наши внизу
const G09 = () => { const g = cam({ x: 1.6, y: 1.7, z: -19, yaw: -4, f: 1000, cy: 1390 }); const [kx, ky, kk] = g.at(-.6, 2.26, -2.9); const s = 1.25 * kk / 1130; return <S id="g09"><Sky id="g9s" h={1390} moon={[850, 250]} /><Ground g={g} c="#2c2e3a" /><Arasan g={g} l={.7} /><Pool d="M200,1990 L360,1300 V900 H740 V1400 L900,1990Z" o={.24} b={44} /><Person who="kid" x={kx} y={ky - 985 * s} s={s} t={t} expr="sad" look={[0, .4]} L={{ dark: .05 }} />
  <Man g={g} who="alik" X={-1.9} Z={-13.2} backView /><Man g={g} who="dias" X={-.1} Z={-12.6} backView /><Man g={g} who="beka" X={2.1} Z={-13.4} backView /><Man g={g} who="alish" X={3.7} Z={-12.8} backView /><Vig id="g9v" x={520} y={1100} r={1050} o={.6} /></S>; };
// 146 Круглый корпус «Арасана»: по каменным кольцам едет свет фар. «Это что за сигнал?»
const G10 = () => { const g = cam({ x: -9, y: 1.5, z: -17, yaw: 16, f: 720, cx: 520, cy: 1220 }); return <S id="g10"><Sky id="g10s" h={1220} moon={[160, 260]} /><Ground g={g} /><ArasanRound g={g} l={.6} sweep={.36} /><Pool d="M-80,1420 L760,1230 L760,1330 L-80,1760Z" o={.5} b={30} />
  {([['beka', 150, 1500, .86, 'worried'], ['dias', 390, 1450, .86, 'tense'], ['alik', 640, 1510, .86, 'shock'], ['alish', 890, 1455, .86, 'worried']] as [Who, number, number, number, any][]).map(([w, x, y, k, e]) => <Lit key={w} who={w} x={x} y={y} s={k} t={t} expr={e} look={[-.9, -.05]} hx={-.7} li={[-.8, .1]} c="#ffe6b0" r={95} L={{ dark: .2 }} />)}<Vig id="g10v" x={480} y={1080} r={1200} o={.42} /></S>; };
// 147 КамАЗ летит по Гоголя, за ним — собор
const G11 = () => { const g = cam({ x: 0, y: 1.2, z: 0, f: 1000, cy: 1240 }); const [, y, k] = g.at(0, 0, 13); return <S id="g11"><Sky id="g11s" h={1240} moon={[190, 250]} /><Ground g={g} /><Glow id="g11m" x={540} y={760} r={620} c="#7f9ce0" o={.35} /><Sobor x={540} y={1246} k={24} l={.74} />{[-20, 130, 960, 1090].map((x, i) => <Sosna key={x} x={x} y={1262} h={[880, 560, 600, 930][i]} seed={i * 7 + 2} />)}<rect x={-80} y={1236} width={1240} height={18} fill="#0e1524" />
  {[-1.7, 1.7].map(a => Array.from({ length: 9 }, (_, i) => q(g, a - .07, a + .07, 5 + i * 5, 7.6 + i * 5, '#c8ccd8', .7, a + 'l' + i)))}<g transform={`translate(540,${y}) scale(${k * 2.5 / 660})`}><TruckFront t={t} /></g>{[-1, 1].map(s => <Glow key={s} id={'g11l' + s} x={540 + s * 72} y={y - 95} r={330} c="#fff0c8" o={.95} />)}<Pool d={`M430,${y} H650 L1050,1990 H30Z`} o={.45} /><Vig id="g11v" x={540} y={1100} r={1000} o={.55} /></S>; };
// 148 Собор за спиной, свет в лицо: «Он что… не тормозит?!»
const G12 = () => <S id="g12"><Sky id="g12s" h={1500} moon={[900, 230]} /><Sobor x={540} y={1420} k={31} l={.66} />{[-60, 1150].map((x, i) => <Sosna key={x} x={x} y={1450} h={[1050, 1150][i]} seed={i * 5 + 3} />)}<rect x={-80} y={1410} width={1240} height={600} fill="#171a26" /><Glow id="g12w" x={540} y={1900} r={1000} c="#fff0c8" o={.5} />
  {([['alik', 150, 1560, .9, 'shock', .1], ['beka', 405, 1490, .88, 'worried', .05], ['dias', 670, 1500, .9, 'shock', -.05], ['alish', 925, 1560, .9, 'focus', -.1]] as [Who, number, number, number, any, number][]).map(([w, x, y, s, e, h]) => <Lit key={w} who={w} x={x} y={y} s={s} t={t} expr={e} look={[0, .05]} hx={h} li={[0, .9]} c="#fff0c8" r={110} L={{ dark: .1 }} />)}<Vig id="g12v" x={540} y={1150} r={1100} o={.45} /></S>;
export const KINO7: Record<string, React.FC> = { G02, G03, G06, G08, G09, G10, G12, G01, G04, G05, G07, G11 };
