// Y7 — «Итоги 2026», версия 6 (отзыв 13): история вокруг слова «күту», графика «Эфир» (efir.tsx), главы — карточки «КҮТ…»
import React from 'react';
import {Img, staticFile} from 'remotion';
import {Beat, El, make, mx, v} from './gp';
import {kit} from './g31';
import {clamp, UI, useT} from './k';
import {EX} from './g39';
import {I4} from './g40';
import {Cards} from './cards';
import {Ct, End, Flag, Open, Tri} from './g34';
import {Add, Card, CH, Chip, Dk, KZ, Leg, Nam, Pens, RE, Sc, Tb, Tro, Way, YE} from './efir';
import TM from './y7time.json';
const {seq, F, D} = kit; type Q = {id: string; cap?: string; a: number; d: number; ws?: number[]}; const TI = TM as Q[], el = (g: (a: number, b: number) => React.ReactNode): El => g, at = (s: string) => TI.find((x) => x.id === s || x.cap?.replace(/\*/g, '').includes(s))!;
const Im: React.FC<{s: string; a: number; b: number; p: [number, number, number][]}> = ({s, a, b, p: [q0, q1]}) => { const t = useT(), k = clamp((t - a) / (b - a)), [x, y, z] = q0.map((m, i) => mx(m, q1[i], k)); return <div style={F}><Img src={staticFile(s)} style={{width: 1080, height: 1920, objectFit: 'cover', objectPosition: `${x * 100}% ${y * 100}%`, transformOrigin: `${x * 100}% ${y * 100}%`, transform: `scale(${z})`, filter: 'contrast(1.05) saturate(1.05)'}} /></div>; };
const pic = (s: string, p: [number, number, number][], k?: El): El => (a, b) => <><Im s={s} a={a} b={b} p={p} />{k?.(a, b)}</>;
/** Кейн в старой форме — до кубков */
const Kn: React.FC<{a: number; k: React.ReactNode}> = ({a, k}) => { const t = useT(); return <div style={{...F, background: 'linear-gradient(#1c3277,#0b1534)'}}><Img src={staticFile('cut/knt.webp')} style={{position: 'absolute', height: 1230, left: 170 - (t - a) * 26, bottom: 700, transformOrigin: '50% 100%', transform: `scale(${1 + (t - a) * 0.05})`}} />{k}</div>; };
/** дело Сити: дорожка от обвинения к решению */
const Case: React.FC<{a: number; b: number}> = ({a, b}) => { const t = useT(), k = clamp((t - a - 0.1) / (b - a - 0.5)), m = Math.round(43 * k), y = 2023 + Math.floor((m + 1) / 12); return <div style={{...F, background: 'linear-gradient(160deg,#7cc0ea,#3f86bd 60%,#1c3d63)'}}><Img src={staticFile('logo/city.png')} style={{position: 'absolute', left: 190, top: 250, width: 700, opacity: 0.95, transform: `scale(${1 + 0.04 * (t - a)})`}} /><Way a={a} st={(b - a - 0.7) / 3} tag={`СИТИ ІСІ · ${Math.min(2026, y)}`} L={[['2023', 'айып', '#0b1c33'], ['2024', 'сот', '#0b1c33'], ['2025', 'күту', '#0b1c33'], ['2026', 'үкім', RE]]} /></div>; };
const P0 = at('Сабыр түбі'), P1 = at('2026 соны'), B1 = at('үш «Б»'), CT = at('114-і'), PF = {z: [1, 1.06]};
const L: Record<string, El | null> = {
  'Сабыр түбі': el((a) => <Open a={a} b={P1.a + P1.d} />), '2026 соны': null,
  sting: el((a) => <I4 a={a} />), c1: seq([['ar_b', 0, 1]]),
  'Арсенал чемпиондықты': seq([['ar_d', 0.2, 1]], (a) => <Nam a={a + 0.25} n="Арсенал" s="8059 күн" k={['8059 күн', 'титулсыз']} lg="ars" cnt={[22, 'жыл']} />),
  'Наурызда': seq([['y_56', 0, 1, {f: D}], ['y_look', 1.2, 1.5, {f: D}]], (a) => <Nam a={a} n="Макс Доуман" s="" k={['16 жас', '№56']} lg="ars" />),
  'Қақпашы': seq([['y_solo', 0, 1, {f: D}], ['y_goal', 0.6, 1, {f: D}]], (a) => <Sc a={a} l={['АРС', 'ars']} r={['ЭВЕ', 'eve']} s={['1', '0']} tag="90+ минут" />),
  'ГОООЛ': seq([['y_goal', 2.1, 0.8, {f: D}], ['y_scr', 0.3, 1.2, {f: D}]], (a) => <Sc a={a - 9} g={a + 0.3} l={['АРС', 'ars']} r={['ЭВЕ', 'eve']} s={['1', '0']} s2={['2', '0']} hit="Доуман 90+′" tag="90+ минут" />),
  'Мамырда': seq([['y_bus1', 0.8, 1], ['y_bus2', 0.4, 1], ['y_par3', 0, 1]], (a) => <Tb a={a} tag="АПЛ 2025/26 · ҚОРЫТЫНДЫ" rows={[['ars', 'Арсенал', 85, '1'], ['city', 'Ман Сити', 78, '2'], ['mu', 'Ман Юнайтед', 71, '3']]} />),
  'Он бір күннен': seq([['pg_joy2', 0.2, 1, {f: D}], ['pg_ten', 0.2, 1.4, {f: D}]], (a) => <Pens a={a} st={0.17} to={9} />),
  'мүлт кетті': seq([['pg_end', 0, 0.8, {f: 'brightness(1.15)'}], ['pg_gab', 0.4, 1.2, {box: [0, -160, 1080, 2080]}]], (a) => <Pens a={a + 0.1} st={0.3} from={9} />),
  'Бірақ Еуропаны': seq([['ps_lift', 0, 1, {f: D}], ['ps_wide', 0.4, 1.1, {f: D}]], (a) => <Nam a={a} n="ПСЖ" s="" k={['ЛЧ-2025', 'ЛЧ-2026']} lg="psg" />),
  'Кейн де': el((a) => <Kn a={a} k={<Nam a={a} n="Харри Кейн" s="Тоттенхэм" lg="tot" />} />),
  'Жұрт': el((a) => <Kn a={a - 1.1} k={<Tro a={a} n={[]} />} />),
  '73 гол': seq([['kn_spk', 0, 1, {x: 0.6}], ['kn_two', 0.4, 1, {x: 0.6}]], (a) => <Nam a={a} n="Харри Кейн" s="" big="73" k={['61 клубта', '12 құрамада']} lg="bay" />),
  'күліп көрсін': seq([['ky_hold', 0.2, 1], ['ky_lift', 0.7, 1.2]], (a) => <Tro a={a} n={[a + 0.1, a + 0.4, a + 0.75]} />),
  c2: null,
  'Комо тоғыз': v('rv/d-ces1', 0.3, {full: 1, g: 0, y: 0.25, k: (a) => <Way a={a} st={0.32} tag="КОМО ЖОЛЫ" L={[['2017', 'банкрот', '#4a4f5c'], ['2019', 'С сериясы', '#0a3a6e'], ['2024', 'А сериясы', '#0e5aa7'], ['2026', 'ЛЧ', YE]]} />}),
  'быт-шытын': seq([['c2_joy', 0.1, 1], ['c2_hug', 0.4, 1.2]], (a) => <Sc a={a} g={a + 0.5} l={['ЛАН', 'lens']} r={['КОМ', 'como']} s={['0', '0']} s2={['1', '9']} tag="Чемпиондар лигасы" />),
  'үш «Б»': el((a) => <Tri a={a} q={a + B1.d} />), 'Бермуд': null,
  c3: null,
  'мундиальді 12': pic('it26/g.jpg', [[0.42, 0.4, 1], [0.5, 0.4, 1.12]], (a) => <Way a={a + 0.1} st={0.42} tag="ИТАЛИЯ · ӘЛЕМ ЧЕМПИОНАТЫ" L={[['2018', '×', '#0066b3'], ['2022', '×', '#0066b3'], ['2026', '?', '#0066b3']]} />),
  'он адаммен': pic('it26/red.jpg', [[0.36, 0.4, 1], [0.24, 0.3, 1.35]], (a) => <Sc a={a} l={['БОС', 'fl/ba']} r={['ИТА', 'fl/it']} s={['1', '1']} tag="Мундиаль плей-оффы" />),
  'жүйке': pic('it26/b.jpg', [[0.5, 0.4, 1], [0.72, 0.4, 1.12]], (a) => <Sc a={a - 9} l={['БОС', 'fl/ba']} r={['ИТА', 'fl/it']} s={['4', '1']} tag="Пенальти" />),
  'тағы төрт': pic('it26/e.jpg', [[0.52, 0.3, 1], [0.44, 0.3, 1.2]], (a) => <Way a={a} st={0.3} tag="ИТАЛИЯ · ӘЛЕМ ЧЕМПИОНАТЫ" L={[['2018', '×', '#0066b3'], ['2022', '×', '#0066b3'], ['2026', '×', RE], ['2030', '?', '#26345a']]} />),
  'Ситидің': el((a, b) => <Case a={a} b={b} />), '114-і': el((a) => <Ct a={a} />), 'Жазасын': null,
  c4: null,
  'әлем чемпионы': seq([['f_goal', 0, 1.2], ['f_ferr', 0.6, 0.9], ['f_trophy', 0.4, 1]], (a) => <Sc a={a} g={a + 0.65} l={['ИСП', 'fl/es']} r={['АРГ', 'fl/ar']} s={['0', '0']} s2={['1', '0']} hit="Торрес 106′" tag="Мундиаль финалы" />),
  'Месси құрамамен': seq([['f_mlone', 0.4, 1], ['cv_smile', 0.7, 1.4, {r: 0.7, box: [0, -430, 1080, 2350]}]], (a) => <Leg a={a} n="Лионель Месси" lg="fl/ar" m={208} g={126} />),
  'Роналду 23': seq([['rn_back', 0, 1.4, {y: 0.15}], ['rn_face', 0.6, 1, {y: 0.1}]], (a) => <Leg a={a} n="Криштиану Роналду" lg="fl/pt" m={234} g={146} />),
  c5: el(() => <div style={{...F, background: KZ}} />),
  flag: el((a, b) => <Flag a={a - 0.42} b={b} mv={(q) => <Nam a={q} n="Дастан Сәтбаев" s="" k={['Қайрат → Челси', '7 жыл']} lg="che" />} />), 'Челсиге': null,
  'есебін': seq([['rv/e-b12', 0.3, 0.8], ['rv/e-bface', 0.8, 1.2]], (a) => <Sc a={a} l={['БЕР', 'bur']} r={['БОЛ', 'bol']} s={['2', '1']} g={a - 9} s2={['2', '1']} hit="Сәтбаев: голдық пас" tag="" />),
  'Мыңыншы': seq([['rn_smile', 1, 1]], (a) => <Add a={a} />),
  'Ал сен келер': el((a, b) => <End a={a} b={b} />),
};
const KEY = Object.keys(L), pick = (q: Q) => { const k = KEY.find((x) => x === q.id || q.cap?.replace(/\*/g, '').includes(x)); if (!k) throw new Error('нет сцены: ' + q.id + q.cap); return k; };
/** смена темы внутри главы — сдвиг, а не резкая склейка */
const MV = new Set(['Кейн де', 'үш «Б»', 'Ситидің', 'Месси құрамамен', 'Роналду 23', 'Мыңыншы']);
const M = make(TI.map((q) => { const k = pick(q), c = /^c\d/.test(q.id); return [q.cap && !c ? q.cap : '·', L[k], {d: q.d, ws: q.ws, y: /Арсенал чемп|быт-шытын/.test(k) ? 1660 : 1625, ...(q.cap && !c ? {} : {h: 1}), ...(MV.has(k) ? {m: 'push'} : {})}]; }) as Beat[], 0, 0.42);
const CC = CH.map((_, i) => at(`c${i + 1}`)), STOP = at('Ал сен келер').a;
const Over: React.FC = () => { const t = useT(), i = CC.reduce((s, c, j) => (t >= c.a - 0.14 ? j : s), -1); if (i < 0 || t > STOP) return null; const c = CC[i], e = c.a + c.d; return <>{i > 0 && t < c.a + 0.2 && <Chip i={i - 1} a={-9} />}<Card i={i} a={c.a} b={e} /><Chip i={i} a={e + 0.2} /></>; };
const X: React.FC = () => <Cards flat><M.X /><UI><Over /></UI></Cards>;
export const Y7 = {...M, X};
