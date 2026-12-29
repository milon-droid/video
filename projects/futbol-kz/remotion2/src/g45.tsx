// Y9 — «Итоги 2026», версия 8 (отзыв 15): прежняя структура с судейскими карточками рубрик, графика «Эфир» (efir.tsx)
import React from 'react';
import {Img, staticFile} from 'remotion';
import {Beat, El, io, make, mx, v} from './gp';
import {kit} from './g31';
import {clamp, UI, useT} from './k';
import {EX} from './g39';
import {I4} from './g40';
import {Cards} from './cards';
import {Cd, Ct, End, Flag, Night, NV, Open, Tri, f} from './g34';
import {Ask, Bal, Dk, GD, Hud, KZ, Leg, Nam, Pens, Place, RE, Rub, Say, Sc, Sub, Tb, Tro, Way, YE} from './efir';
import TM from './y9time.json';
const {seq, F, D} = kit; type Q = {id: string; cap?: string; a: number; d: number; ws?: number[]}; const TI = TM as Q[], el = (g: (a: number, b: number) => React.ReactNode): El => g, at = (s: string) => TI.find((x) => x.id === s || x.cap?.replace(/\*/g, '').includes(s))!;
const Im: React.FC<{s: string; a: number; b: number; p: [number, number, number][]}> = ({s, a, b, p: [q0, q1]}) => { const t = useT(), k = clamp((t - a) / (b - a)), [x, y, z] = q0.map((m, i) => mx(m, q1[i], k)); return <div style={F}><Img src={staticFile(s)} style={{width: 1080, height: 1920, objectFit: 'cover', objectPosition: `${x * 100}% ${y * 100}%`, transformOrigin: `${x * 100}% ${y * 100}%`, transform: `scale(${z})`, filter: 'contrast(1.05) saturate(1.05)'}} /></div>; };
const pic = (s: string, p: [number, number, number][], k?: El): El => (a, b) => <><Im s={s} a={a} b={b} p={p} />{k?.(a, b)}</>;
/** колода: пять карточек, вперёд выходит первая — с неё и начинаем */
const Five: React.FC<{a: number; q: number}> = ({a, q}) => { const t = useT(), k = io(t, q, 0.45); return <div style={F}><Night />{([['#0f9d58', 236, -14], ['#ffc81f', 388, -7], ['#e4002b', 540, 0], ['#fff', 692, 7], [KZ, 844, 14]] as const).map(([c, x, r], i) => { const p = EX(t, a + 0.05 + i * 0.07, 0.5), l = !i; return <Cd key={c} x={mx(540, l ? mx(x, 540, k) : x + k * 900, p)} y={mx(2300, l ? mx(830, 700, k) : 760 + Math.abs(i - 2) * 35, p)} w={320} c={c} rz={mx(60, l ? mx(r, -7, k) : r, p)} s={l ? mx(1, 1.75, k) : 1}><span style={{position: 'absolute', left: 26, top: 8, ...f(140, 900, i === 1 || i === 3 ? NV : '#fff')}}>{i + 1}</span></Cd>; })}</div>; };
const Hook: React.FC<{a: number; b: number}> = ({a, b}) => { const t = useT(), m = a + 0.8; return t < m ? <Open a={a} b={m} /> : <Five a={m - 0.25} q={1e9} />; };
const Trio: React.FC<{a: number; b: number}> = ({a, b}) => { const t = useT(), Q = [['y4/ney1.jpg', 'Неймар', 'Бразилия', 'fl/br', 0.52, 0.35], ['y4/neu1.jpg', 'Мануэль Нойер', 'Германия', 'fl/de', 0.52, 0.3], ['y4/mane.jpg', 'Садио Мане', 'Сенегал', 'fl/sn', 0.62, 0.2]] as const, W = [0, 0.27, 0.54, 1], i = t < a + (b - a) * W[1] ? 0 : t < a + (b - a) * W[2] ? 1 : 2, [s, n, c, lg, x, y] = Q[i], s0 = a + (b - a) * W[i], s1 = a + (b - a) * W[i + 1]; return <React.Fragment key={i}><Im s={s} a={s0} b={s1} p={[[x, y, 1], [x, y, 1.08]]} /><Nam a={s0} n={n} s={c} lg={lg} /></React.Fragment>; };
const B1 = at('үш «Б»');
const wd = (s: string, n: number) => { const q = at(s); return q.a + q.ws![n]; };
/** Сити: герб на голубом */
const City: React.FC<{a: number; k: React.ReactNode}> = ({a, k}) => { const t = useT(); return <div style={{...F, background: 'linear-gradient(160deg,#7cc0ea,#3f86bd 60%,#1c3d63)'}}><Img src={staticFile('logo/city.png')} style={{position: 'absolute', left: 190, top: 240, width: 700, transform: `scale(${1 + 0.04 * (t - a)})`}} />{k}</div>; };
const Two: React.FC<{q: number; x: React.ReactNode; y: React.ReactNode}> = ({q, x, y}) => <>{useT() < q ? x : y}</>;
const U: [string, string, string][] = [['2025', 'алды', '#0a2a6b'], ['2026', 'алды', '#0a2a6b'], ['2027', '?', RE]];
const L: Record<string, El | null> = {
  'Бүкіл жыл': el((a, b) => <Hook a={a} b={b} />), sting: el((a) => <I4 a={a} />), t1: null, t2: null, t3: null, t4: null, t5: null,
  'Арсенал чемпиондықты': seq([['ar_d', 0.2, 1]], (a) => <Nam a={a + 0.25} n="Арсенал" s="" k={['8059 күн', 'титулсыз']} lg="ars" cnt={[22, 'жыл']} />),
  'мектеп оқушысы': seq([['y_56', 0, 1.6, {f: D}], ['y_look', 1.0, 0.95, {f: D}]], (a) => <Nam a={a} n="Макс Доуман" s="" k={['16 жас', '№56']} lg="ars" />),
  'Гол соғып': seq([['y_goal', 1.5, 1, {f: D}], ['y_scr', 0.3, 0.8, {f: D}], ['y_hug', 0.3, 1, {f: D}]], (a) => <Two q={wd('Гол соғып', 2)} x={<Sc a={a - 9} g={a + 0.3} l={['АРС', 'ars']} r={['ЭВЕ', 'eve']} s={['1', '0']} s2={['2', '0']} hit="Доуман 90+′" tag="" />} y={<Nam a={wd('Гол соғып', 2)} n="АПЛ рекорды" s="" big="16" k={['16 жас 73 күн']} lg="ars" />} />),
  'Мамырда': seq([['sm/y_bus1', 0.67, 1], ['sm/y_bus2', 0.33, 1], ['y_par3', 0, 1]], (a) => <Tb a={a} tag="АПЛ 2025/26 · ҚОРЫТЫНДЫ" rows={[['ars', 'Арсенал', 85, '1'], ['city', 'Ман Сити', 78, '2'], ['mu', 'Ман Юнайтед', 71, '3']]} />),
  'Он бір күннен': seq([['pg_joy2', 0.2, 1, {f: D}], ['pg_ten', 0.2, 1.4, {f: D}]], (a) => <Pens a={a + 0.4} st={0.24} to={9} />),
  'мүлт кетті': seq([['pg_end', 0, 0.6, {f: 'brightness(1.15)'}], ['pg_gab', 0.4, 1.4, {box: [0, -160, 1080, 2080]}]], (a) => <Pens a={a + 0.5} st={0.3} from={9} />),
  'екінші жыл': seq([['ps_lift', 0, 1, {f: D}], ['ps_b2b', 0.2, 1, {f: 'brightness(1.3)'}]], (a) => <Way a={a} st={0.5} tag="ПСЖ · ЧЕМПИОНДАР ЛИГАСЫ" L={U} />),
  'Кейнді': seq([['sm/le_kane', 0, 1, {f: 'contrast(1.08) saturate(1.05)'}]], (a) => <Tro a={a} n={[]} />),
  '73 гол': seq([['kn_spk', 0, 1, {x: 0.6}], ['kn_two', 0.4, 1.3, {x: 0.6}]], (a) => <Two q={wd('73 гол', 2) - 0.1} x={<Nam a={a} n="Харри Кейн" s="" big="73" k={['61 клубта', '12 құрамада']} lg="bay" />} y={<Tro a={wd('73 гол', 2) - 0.1} n={[wd('73 гол', 2) + 0.05, wd('73 гол', 3), wd('73 гол', 4)]} />} />),
  'күліп көрсін': seq([['sm/ky_hold', 0.17, 1], ['sm/ky_lift', 0.58, 1.2]], (a) => <Tro a={a - 9} n={[a - 8, a - 8, a - 8]} />),
  'Ал Испания': seq([['f_cel', 0.2, 1], ['f_trophy', 0.4, 1]], (a) => <Nam a={a} n="Испания" s="" k={['Әлем чемпионы', '2026']} lg="fl/es" />),
  'Торрестің': seq([['f_goal', 0, 1.3], ['f_ferr', 0.6, 0.9], ['f_ferb', 0.3, 1]], (a) => <Sc a={a} g={a + 0.95} l={['ИСП', 'fl/es']} r={['АРГ', 'fl/ar']} s={['0', '0']} s2={['1', '0']} hit="Торрес 106′" tag="Мундиаль финалы" />),
  'Комо тоғыз': v('rv/d-ces1', 0.3, {full: 1, g: 0, y: 0.25, k: (a) => <Way a={a} st={0.32} tag="КОМО ЖОЛЫ" L={[['2017', 'банкрот', '#4a4f5c'], ['2019', 'С сериясы', '#0a3a6e'], ['2024', 'А сериясы', '#0e5aa7'], ['2026', 'ЧЛ', YE]]} />}),
  'быт-шытын': seq([['c2_joy', 0.1, 1], ['c2_hug', 0.4, 1.2]], (a) => <Sc a={a} g={a + 0.9} l={['ЛАН', 'lens']} r={['КОМ', 'como']} s={['0', '0']} s2={['1', '9']} tag="Чемпиондар лигасы" />),
  'Лацио': seq([['lz_hug', 0.4, 0.8], ['lz_arm', 5.4, 1.1]], (a) => <Tb a={a} tag="А СЕРИЯСЫ · 16 ТУР" rows={[['lazio', 'Лацио', 42, '1'], ['int', 'Интер', 37, '2'], ['mil', 'Милан', 35, '3']]} />),
  'үш «Б»': el((a) => <Tri a={a} q={a + B1.d} />), 'Бермуд': null,
  'Возинья': seq([['cv_sv', 0.2, 1.15, {box: [-200, -260, 1300, 2311]}], ['cv_face', 0.95, 0.7, {box: [-200, -260, 1300, 2311]}], ['cv_hug', 0.85, 0.8, {box: [-200, -260, 1300, 2311]}]], (a) => <Sc a={a} l={['ИСП', 'fl/es']} r={['КАБ', 'fl/cv']} s={['0', '0']} tag="Мундиаль · 7 сейв" />),
  'Сити: 115': el((a) => <Ct a={a} />),
  'МЮ үшіншіден': seq([['sm/t-mun2p', 0.33, 1], ['sm/t-mun1p', 0.25, 1]], (a) => <Way a={a} st={1.0} tag="МАНЧЕСТЕР ЮНАЙТЕД · АПЛ" L={[['Мамыр', '3-орын', '#18804b'], ['Желтоқсан', '17-орын', RE]]} />),
  'Комодан': seq([['c2_goal', 1.7, 1.1], ['c2_car', 1.7, 1]], (a) => <Sc a={a} l={['КОМ', 'como']} r={['МЮ', 'mu']} s={['4', '1']} tag="Чемпиондар лигасы" />),
  'Ал Италия': pic('it26/b.jpg', [[0.5, 0.4, 1], [0.72, 0.4, 1.12]], (a) => <Sc a={a} l={['БОС', 'fl/ba']} r={['ИТА', 'fl/it']} s={['4', '1']} tag="Плей-офф · пенальти" />),
  'Үшінші мундиаль': pic('it26/e.jpg', [[0.52, 0.3, 1], [0.44, 0.3, 1.2]], (a) => <Way a={a} st={0.42} tag="ИТАЛИЯ · ӘЛЕМ ЧЕМПИОНАТЫ" L={[['2018', '×', '#0066b3'], ['2022', '×', '#0066b3'], ['2026', '×', RE]]} />),
  'Месси құрамамен': seq([['f_mtr', 0.2, 1]], (a) => <Nam a={a} n="Лионель Месси" s="" k={['Аргентина', '2005–2026']} lg="fl/ar" />),
  '126 гол': seq([['f_mlone', 0.4, 1.4], ['cv_smile', 0.67, 1, {box: [0, -430, 1080, 2350]}]], (a) => <Leg a={a} n="Лионель Месси" lg="fl/ar" m={208} g={126} />),
  'Роналду да': seq([['sm/rn_back', 0.0, 1, {y: 0.15}]], (a) => <Nam a={a} n="Криштиану Роналду" s="" k={['Португалия', '2003–2026']} lg="fl/pt" />),
  '146 гол': seq([['sm/rn_face', 0.05, 1.2, {y: 0.1}], ['sm/rn_tun', 0.1, 1, {y: 0.1}], ['sm/rn_wave', 0.17, 0.85]], (a) => <Leg a={a} n="Криштиану Роналду" lg="fl/pt" m={234} g={146} />),
  'Неймар': el((a, b) => <Trio a={a} b={b} />),
  flag: el((a, b) => <Flag a={a} b={b} mv={(q) => <Nam a={q} n="Дастан Сәтбаев" s="" k={['Қайрат → Челси', '7 жыл']} lg="che" />} />), 'Дастан Қайраттан': null,
  'есебін': seq([['rv/e-b12', 0.3, 0.8], ['rv/e-bface', 0.8, 1.2]], (a) => <Sc a={a} l={['БЕР', 'bur']} r={['БОЛ', 'bol']} s={['2', '1']} g={a - 9} s2={['2', '1']} hit="Сәтбаев: голдық пас" tag="" />),
  'Ал Қайрат': seq([['ka_run', 0.2, 1], ['ka_ref', 0.2, 1]], (a) => <Place a={a} lg="kai" n="Қайрат" tag="ЧЛ · Чемпиондар лигасы" pos={36} r="1 ұпай" />),
  'сүрінді': seq([['ka_brd', 0.3, 0.8], ['ka_sad', 0.2, 1.3]], (a) => <Place a={a} lg="kai" n="Қайрат" tag="КЛ · Конференциялар лигасы" pos={28} r="5 ұпай" />),
  'Құрама Ұлттар': seq([['kz_ref', 0, 0.9], ['kz_21', 0.3, 1.4]], (a) => <Bal a={a} lg="fl/kz" n="Қазақстан" tag="Ұлттар лигасы" on={0} v={[[0, 'жеңіс'], [3, 'тең'], [3, 'жеңіліс']]} />),
  'не күтеміз': el((a, b) => <End a={a - 0.375} b={b} />),
  'үшінші кубогын': seq([['ps_cup', 0.1, 0.8], ['ps_solo', 0.1, 1.2, {f: D}]], (a) => <Ask a={a} i={1} lg="psg" q="Үшінші кубок" l="2 кубок" r="3?" k={2 / 3} n={3} />),
  'мыңыншы': seq([['sm/rn_slide', 0.4, 0.8], ['sm/rn_smile', 0.3, 1.35]], (a) => <Ask a={a} i={2} lg="fl/pt" q="Мыңыншы гол" l="992" r="1000?" k={0.992 * 0.93} />),
  'Челси үшін': seq([['sm/e-cel', 0.12, 1]], (a) => <Ask a={a} i={3} lg="che" q="АПЛ-дегі 1-гол" l="0 гол" r="1?" k={0} />),
  'қандай жаза': el((a) => <City a={a} k={<Ask a={a} i={4} lg="city" q="Сити жазасы" l="114 айып" r="?" k={0.75} n={4} c={GD} />} />),
  'Пікірге': seq([['y_scr', 0.2, 1, {f: 'brightness(1.4)'}]], (a) => <Say a={a} />), 'Қызыл қағазға': seq([['sm/wf_ref', 0.5, 1, {box: [0, 0, 1080, 1920]}]], (a) => <Sub a={a + 0.5} />),
};
const KEY = Object.keys(L), pick = (q: Q) => { const k = KEY.find((x) => x === q.id || q.cap?.replace(/\*/g, '').includes(x)); if (!k) throw new Error('нет сцены: ' + q.id + q.cap); return k; };
/** смена темы внутри рубрики — сдвиг, а не резкая склейка */
const MV = new Set(['Кейнді', 'Ал Испания', 'Лацио', 'үш «Б»', 'Возинья', 'МЮ үшіншіден', 'Ал Италия', 'Роналду да', 'Неймар', 'Ал Қайрат', 'Құрама Ұлттар', 'мыңыншы', 'Челси үшін', 'қандай жаза']);
const M = make(TI.map((q) => { const k = pick(q), c = /^t\d/.test(q.id); return [q.cap && !c && !/Пікірге|Қызыл қағазға/.test(k) ? q.cap : '·', L[k], {d: q.d, ws: q.ws, y: /Арсенал чемп|быт-шытын|Гол соғып|екінші жыл|Үшінші мунд|Он бір|Құрама|Ал Қайрат|Ал Италия|үш «Б»|Қызыл қағазға/.test(k) ? (/Үшінші|екінші жыл|Қызыл қағазға/.test(k) ? 1720 : 1670) : 1625, ...(k === 'Возинья' ? {s: 0.78} : {}), ...(q.cap && !c && !/Пікірге|Қызыл қағазға/.test(k) ? {} : {h: 1}), ...(MV.has(k) ? {m: 'push'} : {})}]; }) as Beat[], 0, 0.42);
const CC = [0, 1, 2, 3, 4].map((i) => at(`t${i + 1}`)), SG = at('sting'), END = at('не күтеміз').a, STOP = at('Пікірге').a, K = 90 / (END - SG.d);
const Over: React.FC = () => { const t = useT(); if (t < SG.a + SG.d) return null; const i = CC.reduce((s, c, j) => (t >= c.a - 0.16 ? j : s), -1), c = CC[Math.max(0, i)], e = c.a + c.d, on = i >= 0 && t < e + 0.3, h = on ? i - (t < c.a + 0.1 ? 1 : 0) : i; return <>{t < STOP && (t < END || t > END + at('не күтеміз').d) && (!on || t < c.a + 0.1) && <Hud m={Math.min(90, (t - SG.d) * K)} i={h} a={on ? -9 : e + 0.28} add={t >= END} />}{i >= 0 && <Rub i={i} a={c.a} b={e} fl={i === 4} />}</>; };
const X: React.FC = () => <Cards flat><M.X /><UI><Over /></UI></Cards>;
export const Y9 = {...M, X};
