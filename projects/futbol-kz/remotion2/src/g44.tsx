// Y8 — «Итоги 2026», версия 7 (отзыв 14): прежняя структура с судейскими карточками рубрик, графика «Эфир» (efir.tsx)
import React from 'react';
import {Img, staticFile} from 'remotion';
import {Beat, El, io, make, mx, v} from './gp';
import {kit} from './g31';
import {clamp, UI, useT} from './k';
import {EX} from './g39';
import {I4} from './g40';
import {Cards} from './cards';
import {Big, Cd, Ct, End, Flag, Night, NV, Open, Tri, f} from './g34';
import {Add, Dk, Hud, KZ, Leg, Nam, Pens, RE, Rub, Sc, Tb, Tro, Way, YE} from './efir';
import TM from './y8time.json';
const {seq, F, D} = kit; type Q = {id: string; cap?: string; a: number; d: number; ws?: number[]}; const TI = TM as Q[], el = (g: (a: number, b: number) => React.ReactNode): El => g, at = (s: string) => TI.find((x) => x.id === s || x.cap?.replace(/\*/g, '').includes(s))!;
const Im: React.FC<{s: string; a: number; b: number; p: [number, number, number][]}> = ({s, a, b, p: [q0, q1]}) => { const t = useT(), k = clamp((t - a) / (b - a)), [x, y, z] = q0.map((m, i) => mx(m, q1[i], k)); return <div style={F}><Img src={staticFile(s)} style={{width: 1080, height: 1920, objectFit: 'cover', objectPosition: `${x * 100}% ${y * 100}%`, transformOrigin: `${x * 100}% ${y * 100}%`, transform: `scale(${z})`, filter: 'contrast(1.05) saturate(1.05)'}} /></div>; };
const pic = (s: string, p: [number, number, number][], k?: El): El => (a, b) => <><Im s={s} a={a} b={b} p={p} />{k?.(a, b)}</>;
/** Кейн в старой форме — до кубков */
const Kn: React.FC<{a: number; k: React.ReactNode}> = ({a, k}) => { const t = useT(); return <div style={{...F, background: 'linear-gradient(#1c3277,#0b1534)'}}><Img src={staticFile('cut/knt.webp')} style={{position: 'absolute', height: 1230, left: 170 - (t - a) * 26, bottom: 700, transformOrigin: '50% 100%', transform: `scale(${1 + (t - a) * 0.05})`}} />{k}</div>; };
/** колода: пять карточек, вперёд выходит первая — с неё и начинаем */
const Five: React.FC<{a: number; q: number}> = ({a, q}) => { const t = useT(), k = io(t, q, 0.45); return <div style={F}><Night />{([['#0f9d58', 236, -14], ['#ffc81f', 388, -7], ['#e4002b', 540, 0], ['#fff', 692, 7], [KZ, 844, 14]] as const).map(([c, x, r], i) => { const p = EX(t, a + 0.05 + i * 0.12, 0.6), l = !i; return <Cd key={c} x={mx(540, l ? mx(x, 540, k) : x + k * 900, p)} y={mx(2300, l ? mx(830, 700, k) : 760 + Math.abs(i - 2) * 35, p)} w={320} c={c} rz={mx(60, l ? mx(r, -7, k) : r, p)} s={l ? mx(1, 1.75, k) : 1}><span style={{position: 'absolute', left: 26, top: 8, ...f(140, 900, i === 1 || i === 3 ? NV : '#fff')}}>{i + 1}</span></Cd>; })}</div>; };
const Hook: React.FC<{a: number; b: number}> = ({a, b}) => { const t = useT(); return t < a + 1.15 ? <Open a={a} b={a + 1.15} /> : <Big a={a + 1.15} b={b} m={(x) => x} lb="БҮКІЛ ЖЫЛ — БІР МАТЧ" />; };
const Trio: React.FC<{a: number; b: number}> = ({a, b}) => { const t = useT(), Q = [['y4/ney1.jpg', 'Неймар', 'Бразилия', 'fl/br', 0.52, 0.35], ['y4/neu1.jpg', 'Мануэль Нойер', 'Германия', 'fl/de', 0.52, 0.3], ['y4/mane.jpg', 'Садио Мане', 'Сенегал', 'fl/sn', 0.62, 0.2]] as const, W = [0, 0.27, 0.54, 1], i = t < a + (b - a) * W[1] ? 0 : t < a + (b - a) * W[2] ? 1 : 2, [s, n, c, lg, x, y] = Q[i], s0 = a + (b - a) * W[i], s1 = a + (b - a) * W[i + 1]; return <React.Fragment key={i}><Im s={s} a={s0} b={s1} p={[[x, y, 1], [x, y, 1.08]]} /><Nam a={s0} n={n} s={c} lg={lg} /></React.Fragment>; };
const B1 = at('үш «Б»');
const L: Record<string, El | null> = {
  'Бүкіл жыл': el((a, b) => <Hook a={a} b={b} />), sting: el((a) => <I4 a={a} />),
  'Төрешінің': el((a, b) => <Five a={a} q={b - 0.55} />), t1: null, t2: null, t3: null, t4: null,
  'Арсенал чемпиондықты': seq([['ar_d', 0.2, 1]], (a) => <Nam a={a + 0.25} n="Арсенал" s="8059 күн" k={['8059 күн', 'титулсыз']} lg="ars" cnt={[22, 'жыл']} />),
  'Наурызда': seq([['y_56', 0, 1, {f: D}], ['y_look', 1.2, 1.5, {f: D}]], (a) => <Nam a={a} n="Макс Доуман" s="" k={['16 жас', '№56']} lg="ars" />),
  'Қақпашы': seq([['y_solo', 0, 1, {f: D}], ['y_goal', 0.6, 1, {f: D}]], (a) => <Sc a={a} l={['АРС', 'ars']} r={['ЭВЕ', 'eve']} s={['1', '0']} tag="90+ минут" />),
  'ГОООЛ': seq([['y_goal', 2.1, 0.8, {f: D}], ['y_scr', 0.3, 1.2, {f: D}]], (a) => <Sc a={a - 9} g={a + 0.3} l={['АРС', 'ars']} r={['ЭВЕ', 'eve']} s={['1', '0']} s2={['2', '0']} hit="Доуман 90+′" tag="90+ минут" />),
  'Мамырда': seq([['y_bus1', 0.8, 1], ['y_bus2', 0.4, 1], ['y_par3', 0, 1]], (a) => <Tb a={a} tag="АПЛ 2025/26 · ҚОРЫТЫНДЫ" rows={[['ars', 'Арсенал', 85, '1'], ['city', 'Ман Сити', 78, '2'], ['mu', 'Ман Юнайтед', 71, '3']]} />),
  'Он бір күннен': seq([['pg_joy2', 0.2, 1, {f: D}], ['pg_ten', 0.2, 1.4, {f: D}]], (a) => <Pens a={a} st={0.17} to={9} />),
  'мүлт кетті': seq([['pg_end', 0, 0.8, {f: 'brightness(1.15)'}], ['pg_gab', 0.4, 1.2, {box: [0, -160, 1080, 2080]}]], (a) => <Pens a={a + 0.1} st={0.3} from={9} />),
  'ешкімге бермеді': seq([['ps_lift', 0, 1, {f: D}], ['ps_wide', 0.4, 1.1, {f: D}]], (a) => <Nam a={a} n="ПСЖ" s="" k={['ЛЧ-2025', 'ЛЧ-2026']} lg="psg" />),
  'Кейнді': el((a) => <Kn a={a} k={<Tro a={a} n={[]} />} />),
  '73 гол': seq([['kn_spk', 0, 1, {x: 0.6}], ['kn_two', 0.4, 1, {x: 0.6}]], (a) => <Nam a={a} n="Харри Кейн" s="" big="73" k={['61 клубта', '12 құрамада']} lg="bay" />),
  'күліп көрсін': seq([['ky_hold', 0.2, 1], ['ky_lift', 0.7, 1.2]], (a) => <Tro a={a} n={[a + 0.1, a + 0.4, a + 0.75]} />),
  'Комо тоғыз': v('rv/d-ces1', 0.3, {full: 1, g: 0, y: 0.25, k: (a) => <Way a={a} st={0.32} tag="КОМО ЖОЛЫ" L={[['2017', 'банкрот', '#4a4f5c'], ['2019', 'С сериясы', '#0a3a6e'], ['2024', 'А сериясы', '#0e5aa7'], ['2026', 'ЛЧ', YE]]} />}),
  'быт-шытын': seq([['c2_joy', 0.1, 1], ['c2_hug', 0.4, 1.2]], (a) => <Sc a={a} g={a + 0.5} l={['ЛАН', 'lens']} r={['КОМ', 'como']} s={['0', '0']} s2={['1', '9']} tag="Чемпиондар лигасы" />),
  'Лацио': seq([['lz_hug', 0.4, 0.8], ['lz_arm', 5.4, 1.1]], (a) => <Tb a={a} tag="А СЕРИЯСЫ · 16 ТУР" rows={[['lazio', 'Лацио', 42, '1'], ['int', 'Интер', 37, '2'], ['mil', 'Милан', 35, '3']]} />),
  'үш «Б»': el((a) => <Tri a={a} q={a + B1.d} />), 'Бермуд': null,
  'Халл': seq([['t-hul2c', 0.2, 1], ['t-hul2c', 1.7, 1]], (a) => <Nam a={a} n="Халл Сити" s="" k={['АПЛ, 9-орын', '25 ұпай']} lg="hull" />),
  'Возинья': seq([['cv_sv', 0.2, 1.1, {box: [-200, -260, 1300, 2311]}], ['cv_face', 0.9, 0.8, {box: [-200, -260, 1300, 2311]}], ['cv_hug', 0.6, 1.2, {r: 0.7, box: [-200, -260, 1300, 2311]}]], (a) => <Sc a={a} l={['ИСП', 'fl/es']} r={['КАБ', 'fl/cv']} s={['0', '0']} tag="Мундиаль · 7 сейв" />),
  'Сити: 115': el((a) => <Ct a={a} />),
  'МЮ үшіншіден': seq([['t-mun2p', 0.4, 1], ['t-mun1p', 0.3, 1]], (a) => <Way a={a} st={1.1} tag="МАНЧЕСТЕР ЮНАЙТЕД · АПЛ" L={[['Мамыр', '3-орын', '#18804b'], ['Желтоқсан', '17-орын', RE]]} />),
  'құр қол': seq([['c2_goal', 1.7, 1.1], ['c2_car', 1.7, 1]], (a) => <Sc a={a} l={['КОМ', 'como']} r={['МЮ', 'mu']} s={['4', '1']} tag="Чемпиондар лигасы" />),
  'сорақысы': pic('it26/g.jpg', [[0.42, 0.4, 1], [0.5, 0.4, 1.14]], () => <Dk />),
  'он адаммен': pic('it26/red.jpg', [[0.36, 0.4, 1], [0.24, 0.3, 1.35]], (a) => <Sc a={a} l={['БОС', 'fl/ba']} r={['ИТА', 'fl/it']} s={['1', '1']} tag="Мундиаль плей-оффы" />),
  'жүйке': pic('it26/b.jpg', [[0.5, 0.4, 1], [0.72, 0.4, 1.12]], (a) => <Sc a={a - 9} l={['БОС', 'fl/ba']} r={['ИТА', 'fl/it']} s={['4', '1']} tag="Пенальти" />),
  'теледидардан': pic('it26/e.jpg', [[0.52, 0.3, 1], [0.44, 0.3, 1.2]], (a) => <Way a={a} st={0.42} tag="ИТАЛИЯ · ӘЛЕМ ЧЕМПИОНАТЫ" L={[['2018', '×', '#0066b3'], ['2022', '×', '#0066b3'], ['2026', '×', RE]]} />),
  'әлем чемпионы': seq([['f_goal', 0, 1.2], ['f_ferr', 0.6, 0.9], ['f_trophy', 0.4, 1]], (a) => <Sc a={a} g={a + 0.65} l={['ИСП', 'fl/es']} r={['АРГ', 'fl/ar']} s={['0', '0']} s2={['1', '0']} hit="Торрес 106′" tag="Мундиаль финалы" />),
  'Месси құрамамен': seq([['f_mlone', 0.4, 1], ['cv_smile', 0.7, 1.4, {r: 0.7, box: [0, -430, 1080, 2350]}]], (a) => <Leg a={a} n="Лионель Месси" lg="fl/ar" m={208} g={126} />),
  'Роналду 23': seq([['rn_back', 0, 1.4, {y: 0.15}], ['rn_face', 0.6, 1, {y: 0.1}]], (a) => <Leg a={a} n="Криштиану Роналду" lg="fl/pt" m={234} g={146} />),
  'Неймар': el((a, b) => <Trio a={a} b={b} />), t5: null,
  flag: el((a, b) => <Flag a={a} b={b} mv={(q) => <Nam a={q} n="Дастан Сәтбаев" s="" k={['Қайрат → Челси', '7 жыл']} lg="che" />} />), 'Челсиге': null,
  'есебін': seq([['rv/e-b12', 0.3, 0.8], ['rv/e-bface', 0.8, 1.2]], (a) => <Sc a={a} l={['БЕР', 'bur']} r={['БОЛ', 'bol']} s={['2', '1']} g={a - 9} s2={['2', '1']} hit="Сәтбаев: голдық пас" tag="" />),
  'Мыңыншы': seq([['rn_smile', 1, 1]], (a) => <Add a={a} />),
  'Сау бол': el((a, b) => <End a={a} b={b} />),
};
const KEY = Object.keys(L), pick = (q: Q) => { const k = KEY.find((x) => x === q.id || q.cap?.replace(/\*/g, '').includes(x)); if (!k) throw new Error('нет сцены: ' + q.id + q.cap); return k; };
/** смена темы внутри рубрики — сдвиг, а не резкая склейка */
const MV = new Set(['Кейнді', 'әлем чемпионы', 'Лацио', 'үш «Б»', 'Халл', 'Возинья', 'МЮ үшіншіден', 'сорақысы', 'Роналду 23', 'Неймар', 'Мыңыншы']);
const M = make(TI.map((q) => { const k = pick(q), c = /^t\d/.test(q.id); return [q.cap && !c ? q.cap : '·', L[k], {d: q.d, ws: q.ws, y: /Арсенал чемп|быт-шытын|ешкімге/.test(k) ? 1660 : 1625, ...(k === 'Возинья' ? {s: 0.78} : {}), ...(q.cap && !c ? {} : {h: 1}), ...(MV.has(k) ? {m: 'push'} : {})}]; }) as Beat[], 0, 0.42);
const CC = [0, 1, 2, 3, 4].map((i) => at(`t${i + 1}`)), SG = at('sting'), END = at('Мыңыншы').a, STOP = at('Сау бол').a, K = 90 / (END - SG.d);
const Over: React.FC = () => { const t = useT(); if (t < SG.a + SG.d) return null; const i = CC.reduce((s, c, j) => (t >= c.a - 0.16 ? j : s), -1), c = CC[Math.max(0, i)], e = c.a + c.d, on = i >= 0 && t < e + 0.3, h = on ? i - (t < c.a + 0.1 ? 1 : 0) : i; return <>{t < STOP && (!on || t < c.a + 0.1) && <Hud m={Math.min(90, (t - SG.d) * K)} i={h} a={on ? -9 : e + 0.28} add={t >= END} />}{i >= 0 && <Rub i={i} a={c.a} b={e} fl={i === 4} />}</>; };
const X: React.FC = () => <Cards flat><M.X /><UI><Over /></UI></Cards>;
export const Y8 = {...M, X};
