// Y6 — «Итоги 2026», версия 5: интерфейс «Экран пополам» (split.tsx) + интро «Чистый шрифт» (g40.tsx). (отзыв 4: сенсации, қызыл жалау, Құрмет, Казахстан последним, без повторов): 90 секунд = 90 минут + ровно 8 секунд «добавленного» времени. Графика «трансляция» из g34.
import React from 'react';
import {Img, staticFile} from 'remotion';
import {Beat, El, io, make, mx, v} from './gp';
import {kit} from './g31';
import {clamp, UI, useT} from './k';
import {Logo} from './K9';
import {Cards} from './cards';
import {I4} from './g40';
import {Add, Fall, Half, Leg, Lift, Ln, Miss, Nam, One, Pens, Sc as Bar, Tb, Tro, Wait} from './split';
import TM from './y6time.json';
import WD from './wide.json';
import {Big, C, Cd, Clk, Ct, End, EX, f, Flag, Night, NV, Open, Pl, Sh, Tri} from './g34';
const {seq: seq0, F, D} = kit, RE = '#e4002b', KZ = '#00abc2', GD = '#ffec2d', YE = '#ffc81f', GR = '#0f9d58', DK = '#121a30', MD = '#1b2540';
/** заставка рубрики: карточка влетает поверх, слова — плашками */
const Ttl: React.FC<{a: number; b: number; c: string; bg: string; n: number; s: [string, string]; cf?: string; f1?: string}> = ({a, b, c, bg, n, s, cf = '#fff'}) => { const t = useT(), p = EX(t, a, 0.55), e = clamp((t - b + 0.2) / 0.2) ** 2; return <div style={{...F, background: bg}}>{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{position: 'absolute', left: -500 + i * 330 + (t - a) * 120, top: -200, width: 150, height: 2400, background: 'rgba(255,255,255,.05)', transform: 'rotate(22deg)'}} />)}<Cd x={540 + e * 900} y={mx(2300, 720, p)} w={520} c={c} rz={mx(80, -8, p) + (t - a) * 2} ry={mx(180, 0, p)}><span style={{position: 'absolute', left: 40, top: 14, ...f(210, 900, cf)}}>{n}</span></Cd><Pl a={a + 0.22} x={110} y={1010} w={860} h={190} c="#fff" hi={GD}><C><span style={f(s[0].length > 11 ? 140 : 176, 900, NV)}>{s[0]}</span></C></Pl><Pl a={a + 0.32} x={110} y={1208} w={860} h={150} c={c === '#fff' ? RE : c} hi={GD}><C><span style={f(s[1].length > 13 ? 104 : 128, 900, c === '#fff' ? '#fff' : cf)}>{s[1]}</span></C></Pl></div>; };
/** последняя карточка: из колоды остаётся одна */
const Last: React.FC<{a: number}> = ({a}) => { const t = useT(), p = EX(t, a, 0.5), w = Math.sin((t - a) * 26) * 2.2 * clamp((t - a - 0.7) / 0.5); return <div style={F}><Night />{[GR, YE, RE, '#fff'].map((c, i) => { const o = EX(t, a + 0.25 + i * 0.07, 0.6); return <Cd key={c} x={540 + (i - 1) * 60 - o * 1100} y={760 - i * 10} w={390} c={c} rz={-8 + i * 6 - o * 40} s={1.5} />; })}<Cd x={540} y={760} w={390} c={KZ} rz={(1 - p) * 20 + w} s={1.75 * mx(0.7, 1, p)}><span style={{position: 'absolute', left: 28, top: 10, ...f(150, 900)}}>5</span></Cd></div>; };
/** фото с движением камеры: [x, y, масштаб] → [x, y, масштаб] */
const Im: React.FC<{s: string; a: number; b: number; p: [number, number, number][]; h?: number}> = ({s, a, b, p: [q0, q1], h = 1920}) => { const t = useT(), k = clamp((t - a) / (b - a)), [x, y, z] = q0.map((m, i) => mx(m, q1[i], k)); return <div style={F}><Img src={staticFile(s)} style={{width: 1080, height: h, objectFit: 'cover', objectPosition: `${x * 100}% ${y * 100}%`, transformOrigin: `${x * 100}% ${y * 100}%`, transform: `scale(${z})`, filter: 'contrast(1.05) saturate(1.05)'}} /></div>; };
type Fo = [string, number, [number, number, number][]]; const el = (g: (a: number, b: number) => React.ReactNode): El => g;
const pics = (L: Fo[], k?: El): El => el((a, b) => { const P: React.FC = () => { const t = useT(), W = L.reduce((s, x) => s + x[1], 0); let q = a; for (const [s, w, p] of L) { const e = q + (b - a) * w / W; if (t < e - 0.01 || s === L[L.length - 1][0]) return <Im key={s} s={s} a={q} b={e} p={p} h={k ? 900 : 1920} />; q = e; } return null; }; return <><P />{k?.(a, b)}</>; });
/** колода: пять карточек, последняя выезжает вперёд */
const Five: React.FC<{a: number; q: number}> = ({a, q}) => { const t = useT(), k = io(t, q, 0.5); return <div style={F}><Night />{([[GR, 150, -18], [YE, 340, -9], [RE, 530, 0], ['#fff', 720, 9], [KZ, 915, 18]] as const).map(([c, x, r], i) => { const p = EX(t, a + 0.05 + i * 0.12, 0.6), l = i === 4; return <Cd key={c} x={mx(540, l ? mx(x, 540, k) : x - k * 700, p)} y={mx(2300, l ? mx(830, 740, k) : 760 + Math.abs(i - 2) * 35, p)} w={360} c={c} rz={mx(60, l ? mx(r, 0, k) : r, p)} s={l ? mx(1, 1.85, k) : 1}><span style={{position: 'absolute', left: 26, top: 8, ...f(140, 900, i === 1 || i === 3 ? NV : '#fff')}}>{i + 1}</span></Cd>; })}</div>; };
/** видео вписано в верхнее окно 1080×900 (широкие вырезки public/w/, список в W); снизу — графика */
/** верх окна (доля высоты) для вертикальных клипов: лицо и мяч внутри */
const YT: Record<string, number> = {'ar_b': .12, 'ar_d': .13, 'y_bus0': .35, 'y_bus1': .3, 'y_bus2': .15, 'y_par3': .5, 'pg_joy2': .1, 'pg_ten': 0, 'pg_end': .25, 'pg_gab': 0, 'kn_two': .1, 'f_goal': .05, 'f_ferr': .3, 'f_cel': .3, 'f_trophy': .05, 'f_mcry': .05, 'cv_sv': .2, 'cv_hug': 0, 'cv_smile': .1, 'rv/e-goal': .25, 'rv/e-cel': .04, 'rv/e-b12': .05, 'rv/e-bface': 0, 't-hul2c': .08, 't-mun1p': .2, 't-mun2p': .05, 'cv_face': .08, 'c2_joy': .3, 'kz_21': .15, 'rn_face': 0, 'rn_smile': 0, 'rn_back': .02};
const TOP = {box: [0, 0, 1080, 900] as [number, number, number, number], g: 0 as const}, wd = (n: string) => ((WD as string[]).includes(n) ? `w/${n.replace('rv/', '')}` : n);
const seq = (L: [string, number, number, any?][], k?: El): El => (k ? (a, b) => <>{seq0(L.map(([n, s, w, o]) => [wd(n), s, w, (WD as string[]).includes(n) ? {...TOP, f: o?.f, r: o?.r, y: 0.5} : {...TOP, f: o?.f, r: o?.r, y: Math.min(1, (YT[n] ?? 0.15) / 0.531)}]) as any)(a, b)}{k(a, b)}</> : seq0(L));
/** легенды: фото и имя меняются вместе */
const Trio: React.FC<{a: number; b: number}> = ({a, b}) => { const t = useT(), L = [['y4/ney1.jpg', 'Неймар', 'Бразилия', '#0a8f47', 0.52, 0.35], ['y4/neu1.jpg', 'Мануэль Нойер', 'Германия', '#111', 0.52, 0.3], ['y4/mane.jpg', 'Садио Мане', 'Сенегал', '#00853f', 0.62, 0.2]] as const, d = (b - a) / 3, i = Math.min(2, Math.floor((t - a + 0.01) / d)), [s, n, c, h, x, y] = L[i], s0 = a + i * d; return <React.Fragment key={i}><Im h={900} s={s} a={s0} b={s0 + d} p={[[x, y, 1], [x, y, 1.1]]} /><One a={s0 - 0.05} n={n} s={c} c={h} /></React.Fragment>; };
/** Кейн без кубков: медленный наезд */
const Kn: React.FC<{a: number}> = ({a}) => { const t = useT(); return <div style={{...F, background: 'linear-gradient(#1c3277,#0b1534)'}}><Img src={staticFile('cut/knt.webp')} style={{position: 'absolute', height: 760, left: 270 - (t - a) * 20, bottom: 1020, transformOrigin: '50% 100%', transform: `scale(${1 + (t - a) * 0.075})`}} /><Tro a={a} n={[]} /></div>; };
const TW = {f: 'brightness(1.06)'}, PF = {z: [1, 1.06]};
/** крючок: год в цифрах → часы */
const Hook: React.FC<{a: number; b: number}> = ({a, b}) => { const t = useT(); return t < a + 1.05 ? <Open a={a} b={a + 1.05} /> : <Big a={a + 1.05} b={b} m={(x) => x} />; };
/** кадры по порядку; текст, начало и длина — из голоса (z/y5-time.py → y5time.json) */
type Q = {id: string; cap?: string; a: number; d: number; ws?: number[]}; const TI = TM as Q[];
export const SC: [string, El | null][] = [
  ['90 секундта', el((a, b) => <Hook a={a} b={b} />)],
  ['sting', el((a) => <I4 a={a} />)],
  ['бес қағаз', el((a) => <Five a={a} q={a + 1.95} />)],
  ['сенбейсің', null],
  ['t1', el((a, b) => <Ttl a={a} b={b} c="#0f9d58" bg="#07301c" n={1} s={['ЖЫЛ', 'БАТЫРЛАРЫ']} />)],
  ['күткені', seq([['ar_b', 0.3, 1.3], ['ar_d', 0.2, 1]], (a) => <Wait a={a} />)],
  ['Наурызда', seq([['y_56', 0, 1, {f: D}], ['y_look', 1.2, 1.5, {f: D}]], (a) => <Nam a={a + 0.2} n="Макс Доуман" s="16 жас · №56" lg="ars" c="#c8102e" />)],
  ['қақпа бос', seq([['y_solo', 0, 1, {f: D}], ['y_goal', 0.6, 1, {f: D}]], (a) => <Bar a={a} l={['Арсенал', '#c8102e', 'ars']} r={['Эвертон', '#1c3f94', 'eve']} s={['1', '0']} tag="90+ МИНУТ" />)],
  ['ГОООЛ', seq([['y_goal', 2.1, 1.1, {f: D}], ['y_scr', 0.3, 1, {f: D}], ['y_bench', 0.7, 1, {f: D}]], (a) => <Bar fl a={a - 9} g={a + 0.35} l={['Арсенал', '#c8102e', 'ars']} r={['Эвертон', '#1c3f94', 'eve']} s={['1', '0']} s2={['2', '0']} hit="Доуман" tag="90+ МИНУТ" />)],
  ['ең жас', seq([['y_hug', 0.2, 1, {f: D}], ['y_palm', 1.3, 1.2, {f: D}]], (a) => <Ln a={a} tag="АПЛ РЕКОРДЫ" rows={[['Доуман', '16 жас 73 күн', YE], ['Вон, 2005', '16 жас 270 күн']]} st={0.2} />)],
  ['Мамырда', seq([['y_bus0', 0.2, 1], ['y_bus1', 0.8, 1], ['y_bus2', 0.4, 1], ['y_par3', 0, 1]], (a) => <Tb a={a} tag="АПЛ 2025/26 · ҚОРЫТЫНДЫ" rows={[['1', 'ars', 'Арсенал', 85], ['2', 'city', 'Ман Сити', 78], ['3', 'mu', 'Ман Юнайтед', 71]]} hot={0} c="#c8102e" cf="#fff" />)],
  ['Будапешт', seq([['pg_joy2', 0.2, 1, {f: D}], ['pg_ten', 0.2, 1.4, {f: D}]], (a) => <Pens a={a} st={0.15} to={9} />)],
  ['мүлт', seq([['pg_end', 0, 1, {f: 'brightness(1.15)'}], ['pg_gab', 0.4, 1.2, {y: 0.3}]], (a) => <Pens a={a + 0.1} st={0.3} from={9} />)],
  ['ешкімге', seq([['ps_b2b', 0.3, 1, {f: D}], ['ps_lift', 0, 1.1, {f: D}], ['ps_wide', 0.4, 1, {f: D}]])],
  ['кубоксыз', el((a) => <Kn a={a} />)],
  ['күліп', seq([['ky_hold', 0.2, 1.1], ['ky_lift', 0.7, 1.1], ['ky_pan', 0.2, 0.7], ['kn_two', 0.4, 1.3, {x: 0.6}]], (a) => <Tro a={a} n={[a + 0.1, a + 0.1 + 0.35, a + 0.1 + 0.75]} />)],
  ['әлем чемпионы', seq([['f_goal', 0, 1.3], ['f_ferr', 0.6, 1], ['f_cel', 0.4, 1], ['f_trophy', 0.4, 0.8]], (a) => <Bar fl a={a} g={a + 0.7} l={['Испания', '#c60b1e', 'fl/es']} r={['Аргентина', '#5aa9dd', 'fl/ar']} s={['0', '0']} s2={['1', '0']} hit="Ферран Торрес" tag="МУНДИАЛЬ ФИНАЛЫ · 106′" />)],
  ['t2', el((a, b) => <Ttl a={a} b={b} c="#ffc81f" cf={NV} bg="#4a3600" n={2} s={['ЖЫЛДЫҢ', 'СЕНСАЦИЯСЫ']} />)],
  ['банкрот', v('rv/d-ces1', 0.3, {full: 1, g: 0, y: 0.25, k: (a) => <Lift a={a} />})],
  ['быт-шытын', seq([['c2_joy', 0.1, 1], ['c2_hug', 0.4, 1]], (a) => <Bar fl a={a} g={a + 0.4} l={['Ланс', '#d2122e', 'lens']} r={['Комо', '#0e5aa7', 'como']} s={['0', '0']} s2={['1', '9']} tag="ЧЕМПИОНДАР ЛИГАСЫ" />)],
  ['бірінші орында', seq([['lz_hug', 0.4, 1], ['lz_arm', 5.4, 0.9]], (a) => <Tb a={a} tag="А СЕРИЯСЫ · 16 ТУР" rows={[['1', 'lazio', 'Лацио', 42], ['2', 'int', 'Интер', 37], ['3', 'mil', 'Милан', 35]]} hot={0} />)],
  ['үш «Б»', el((a) => <Tri a={a} q={a + 2.15} />)],
  ['Бермуд', null],
  ['қорықпайды', seq([['t-hul2c', 0.2, 1], ['t-hul2c', 1.7, 1]], (a) => <Tb a={a} tag="АПЛ · 17 ТУР · ҰПАЙ" rows={[['8', 'che', 'Челси', 26], ['9', 'hull', 'Халл', 25], ['10', 'new', 'Ньюкасл', 25]]} hot={1} c="#f5a01a" />)],
  ['Возинья', seq([['cv_sv', 0.2, 1.1], ['cv_face', 0.9, 1], ['cv_hug', 0, 1.2, {r: 0.8}]], (a) => <Bar a={a} l={['Испания', '#c60b1e', 'fl/es']} r={['Кабо-Верде', '#003893', 'fl/cv']} s={['0', '0']} tag="МУНДИАЛЬ · 7 СЕЙВ" />)],
  ['ренжідің', seq([['t-ful1f', 0.4, 1], ['c2_crowd', 1.25, 1]], (a) => <Half a={a} />)],
  ['t3', el((a, b) => <Ttl a={a} b={b} c="#e4002b" bg="#3a0410" n={3} s={['ЖЫЛДЫҢ', 'ҚЫЗЫЛ ЖАЛАУЫ']} />)],
  ['115', el((a) => <Ct a={a} />)],
  ['жетіншіге', seq([['t-mun2p', 0.4, 1], ['t-mun1p', 0.3, 1]], (a) => <Fall a={a} />)],
  ['құр қол', seq([['c2_goal', 1.7, 1.2], ['c2_car', 1.7, 1.2]], (a) => <Bar a={a} l={['Комо', '#0e5aa7', 'como']} r={['МЮ', '#c70101', 'mu']} s={['4', '1']} tag="ЧЕМПИОНДАР ЛИГАСЫ" />)],
  ['сорақысы', v('t-mun1p', 0.8, {full: 1, g: 0, z: [1.1, 1.3]})],
  ['он адаммен', pics([['it26/red.jpg', 1, [[0.36, 0.4, 1], [0.24, 0.3, 1.35]]]], (a) => <Bar a={a} l={['Босния', '#002395', 'fl/ba']} r={['Италия', '#0066b3', 'fl/it']} s={['1', '1']} tag="МУНДИАЛЬ ПЛЕЙ-ОФФЫ" />)],
  ['жүйке', pics([['it26/b.jpg', 1, [[0.5, 0.4, 1], [0.72, 0.4, 1.12]]]], (a) => <Bar a={a - 9} g={a + 0.1} l={['Босния', '#002395', 'fl/ba']} r={['Италия', '#0066b3', 'fl/it']} s={['1', '1']} s2={['4', '1']} tag="ПЕНАЛЬТИ" />)],
  ['теледидардан', pics([['it26/e.jpg', 1, [[0.52, 0.3, 1], [0.44, 0.3, 1.2]]]], (a) => <Miss a={a} st={0.42} />)],
  ['t4', el((a, b) => <Ttl a={a} b={b} c="#fff" cf={NV} bg="#1a2233" n={4} s={['ҚҰРМЕТ', 'АҚ ҚАҒАЗ']} />)],
  ['ережеде', v('f_mlone', 0.4, {full: 1, g: 0, z: [1, 1.05], k: () => <Sh y={1000} o={0.8} />})],
  ['Месси', seq([['f_mcry', 0.2, 0.8, {y: 0}], ['cv_smile', 0.9, 1.2]], (a) => <Leg a={a} n="Лионель Месси" s="Аргентина" m={208} g={126} c="#5aa9dd" />)],
  ['нүкте', seq([['rn_back', 0, 1]], (a) => <Leg a={a} n="Криштиану Роналду" s="Португалия" m={234} g={146} c="#c8102e" />)],
  ['Мане', el((a, b) => <Trio a={a} b={b} />)],
  ['өзіміздікі', el((a) => <Last a={a} />)],
  ['flag', el((a, b) => <Flag a={a} b={b} />)],
  ['Челсиге', null],
  ['көзге', seq([['rv/e-goal', 1.4, 1], ['rv/e-cel', 2.2, 0.8]], (a) => <Nam a={a} n="Дастан Сәтбаев" s="6-минуттағы гол" lg="che" c="#0b3fa8" tag="ЖОЛДАСТЫҚ МАТЧ" />)],
  ['есебін', seq([['rv/e-b12', 0.3, 0.8], ['rv/e-bface', 0.8, 1.2]], (a) => <Bar a={a} l={['Бернли', '#6c1d45', 'bur']} r={['Болтон', '#eef1f7', 'bol', NV]} s={['2', '1']} g={a - 9} s2={['2', '1']} hit="Сәтбаев: голдық пас" tag="26 ЖЕЛТОҚСАН" />)],
  ['Лондонда', pics([['y4/kai4.jpg', 1, [[0.5, 0.5, 1], [0.5, 0.45, 1.12]]], ['y4/kai3.jpg', 1, [[0.45, 0.4, 1], [0.5, 0.4, 1.1]]]], (a) => <Bar a={a} l={['Арсенал', '#c8102e', 'ars']} r={['Қайрат', '#ffd200', 'kai', NV]} s={['3', '2']} tag="ЛЧ · 28 ҚАҢТАР" />)],
  ['Аталантадан', seq([['ka_run', 0.2, 1, TW], ['ka_ref', 0, 1, TW]], (a) => <Ln a={a} tag="ҚАЙРАТ · КОНФЕРЕНЦИЯЛАР ЛИГАСЫ" rows={[['Аталанта', '1:1'], ['Мьельбю', '1:0', '#0f9d58']]} st={0.3} />)],
  ['төрт орын', seq([['ka_brd', 0.6, 0.8], ['ka_sad', 0.2, 1.4, TW]], (a) => <Tb a={a} tag="24 КЛУБ ӨТЕДІ · ҰПАЙ" rows={[['24', null, 'Хартс', 7], ['28', 'kai', 'Қайрат', 5]]} hot={1} c="#ffd200" st={0.3} />)],
  ['жолы', seq([['kz_21', 0.6, 1, {...PF, box: [0, -380, 1080, 2300]}], ['kz_17', 0, 1.2, {...PF, box: [0, -380, 1080, 2300]}]], (a) => <Ln a={a} tag="ҚАЗАҚСТАН · ҰЛТТАР ЛИГАСЫ" lc="#0089a0" rows={[['Жеңіс', '0', RE], ['Тең ойын', '3'], ['Жеңіліс', '3']]} st={0.18} />)],
  ['сенеміз', v('kz_fan', 0.2, {full: 1, g: 0, z: [1, 1.08], k: () => <Sh y={1000} o={0.8} />})],
  ['add', seq([['rn_smile', 1, 1]], (a) => <Add a={a} />)],
  ['сегіз адым', seq([['rn_face', 0.6, 1.2, {y: 0.1}]], (a) => <Add a={a - 9} />)],
  ['2027', el((a, b) => <End a={a} b={b} />)],
];
const M = make(SC.map(([, e], i) => { const q = TI[i]; return [q.cap ?? '·', e, {d: q.d, ws: q.ws, ...(q.cap ? {} : {h: 1}), y: 1600, ...(q.cap?.includes('Возинья') ? {s: 0.78} : {})}]; }) as Beat[], 0, 0.42);
const at = (s: string) => TI.find((x) => x.id === s || x.cap?.includes(s))!.a, SG = TI[1], HALF = at('ренжідің'), END = at('add'), CH = [at('t1'), at('t2'), at('t3'), at('t4'), at('өзіміздікі')];
/** часы матча: на заставке стоят */
const Hud: React.FC = () => { const t = useT(); return t < SG.a + SG.d ? null : <Clk five m={Math.min(90, t - SG.d)} n={CH.filter((x) => t >= x + 0.1).length} add={END} />; };
const X: React.FC = () => <Cards flat><M.X /><UI><Hud /></UI></Cards>;
export const Y6 = {...M, X};
export const CUE = TI, CHS = {HALF, END, CH};
