// YR «2026 — күткендер жылы»: итоги года, без голоса. Стержень — счётчик ожидания (Wait): кто сколько ждал. Финал — кто ещё ждёт + капсула прогнозов.
import React from 'react';
import {Beat, Board, El, GO, H, INK, io, make, mx, out, tx, v, cut} from './gp';
import {clamp, useT} from './k';
import {Logo} from './K9';
type B = [string, El | null, (Beat[2] & {live?: [string, number, number?]; mus?: string})?];
const F: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, overflow: 'hidden'};
const big = (s: string, y: number, z = 420, c = '#fff', se = false): El => (a) => <H a={a} s={s} y={y} z={z} c={c} se={se} />;
const two = (s1: string, y1: number, z1: number, s2: string, y2: number, z2: number, c1 = '#fff', c2 = GO, se = true): El => (a) => <><H a={a} s={s1} y={y1} z={z1} c={c1} /><H a={a + 0.12} s={s2} y={y2} z={z2} c={c2} se={se} /></>;
const P: Beat[2] = {m: 'push'}, T: Beat[2] = {m: 'thru'}, D = 'brightness(1.5) contrast(1.04)';
/** счётчик ожидания: число добегает и щёлкает золотом */
const Wait: React.FC<{a: number; n: number; u: string; d?: number; y?: number}> = ({a, n, u, d = 0.9, y = 150}) => { const t = useT(), k = io(t, a, d), v0 = Math.round(n * k), ok = t >= a + d, q = out(t, a + d, 0.3), s = String(n).length > 3 ? 330 : 430; return <div style={{position: 'absolute', left: 0, top: y, width: 1080, textAlign: 'center'}}>
  <div style={{...tx(s, 900, ok ? GO : '#fff'), fontVariantNumeric: 'tabular-nums', lineHeight: 1, transform: `scale(${1 + (ok ? 0.12 * (1 - q) : 0)})`, textShadow: '0 10px 60px rgba(0,0,0,.55)'}}>{v0}</div>
  <div style={{...tx(110, 600, '#fff', true), marginTop: -6, textShadow: '0 4px 30px rgba(0,0,0,.6)'}}>{u}</div>
  <div style={{position: 'absolute', left: 160, top: s + 160, width: 760, height: 14, borderRadius: 7, background: 'rgba(255,255,255,.28)'}}><div style={{width: 760 * k, height: 14, borderRadius: 7, background: GO}} /></div></div>; };
const wait = (n: number, u: string, d = 0.9, y = 150): El => (a) => <Wait a={a} n={n} u={u} d={d} y={y} />;
/** Бермудский треугольник: три эмблемы, внутри пропадают гранды */
const PT: [string, number, number][] = [['bre', 540, 300], ['bha', 860, 1010], ['bou', 220, 1010]];
const Tri: React.FC<{a: number; g: [number, string, string][]}> = ({a, g}) => { const t = useT(), w = t * 40; return <div style={{...F, background: 'radial-gradient(circle at 50% 40%,#14618f,#07263f 60%,#04121f)'}}>
  <svg width={1080} height={1920} style={{position: 'absolute'}}>{Array.from({length: 7}, (_, i) => { const r = ((w * 2.2 + i * 90) % 630); return <circle key={i} cx={540} cy={770} r={630 - r} fill="none" stroke="#fff" strokeWidth={5} opacity={0.16 * clamp(r / 200)} />; })}
    <path d="M540 300 860 1010 220 1010Z" fill="rgba(255,200,58,.13)" stroke={GO} strokeWidth={14} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1.01" strokeDashoffset={1 - io(t, a + 0.1, 0.8)} /></svg>
  {g.map(([s, n, r], i) => { const p = clamp((t - s) / 0.95); if (p <= 0 || p >= 1) return null; const e = p * p, an = e * 8, R = 430 * (1 - e), X = 540 + Math.cos(an - 1.2 + i) * R, Y = 770 + Math.sin(an - 1.2 + i) * R * 0.8; return <div key={i} style={{position: 'absolute', left: X - 150, top: Y - 150, transform: `rotate(${an * 57}deg) scale(${1.15 * (1 - e * 0.95)})`}}>{n.length > 4 ? <div style={{width: 300, height: 300, borderRadius: 150, background: 'linear-gradient(90deg,#c8102e 50%,#111 50%)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...tx(66, 900)}}>{n}</div> : <Logo n={n} s={300} />}</div>; })}
  {g.map(([s, , r], i) => { const p = out(t, s + 0.72, 0.28), e = g[i + 1]?.[0] ?? 1e9; return t < s + 0.72 || t > e + 0.2 ? null : <div key={i} style={{position: 'absolute', left: 0, top: 690, width: 1080, textAlign: 'center', ...tx(230, 900, GO), transform: `scale(${mx(1.7, 1, p)})`, opacity: p, textShadow: '0 8px 40px rgba(0,0,0,.6)'}}>{r}</div>; })}
  {PT.map(([n, x, y], i) => { const p = out(t, a + i * 0.12, 0.35); return <div key={n} style={{position: 'absolute', left: x - 125, top: y - 125, transform: `scale(${mx(2, 1, p)})`, opacity: p, filter: 'drop-shadow(0 14px 30px rgba(0,0,0,.6))'}}><Logo n={n} s={250} /></div>; })}
  <div style={{...F, background: 'linear-gradient(rgba(0,0,0,0) 58%,rgba(0,0,0,.55) 78%)'}} /></div>; };
/** три варианта ответа */
const Pick: React.FC<{a: number; b: number}> = ({a, b}) => { const t = useT(), L: [string, string, string, string][] = [['1', 'Роналду', '1000-шы гол', '#1c3fa0'], ['2', 'ПСЖ', 'қатарынан үшінші кубок', '#0b1f4d'], ['3', 'Дастан', 'Челсидегі ресми гол', '#0a7fb5']]; const j = Math.floor(Math.max(0, t - a - 0.9) / 0.32) % 3; return <div style={{...F, top: 0}}>{L.map(([n, h, s, c], i) => { const p = out(t, a + 0.1 + i * 0.16, 0.35), on = t > a + 0.9 && j === i; return <div key={n} style={{position: 'absolute', left: 60, top: 190 + i * 330, width: 960, height: 296, borderRadius: 44, background: on ? GO : c, transform: `translateX(${(1 - p) * 1000}px) scale(${on ? 1.025 : 1})`, display: 'flex', alignItems: 'center', gap: 44, padding: '0 50px', boxSizing: 'border-box', boxShadow: '0 20px 50px rgba(0,0,0,.45)'}}><span style={{...tx(250, 900, on ? INK : GO), lineHeight: 1}}>{n}</span><div><div style={{...tx(118, 900, on ? INK : '#fff')}}>{h}</div><div style={{...tx(56, 600, on ? INK : '#fff', true), whiteSpace: 'nowrap'}}>{s}</div></div></div>; })}</div>; };
/** капсула: комментарий складывают в конверт до 31.12.2027 */
const Caps: React.FC<{a: number}> = ({a}) => { const t = useT(), n = Math.floor(clamp((t - a - 0.15) / 0.5) * 14), k = io(t, a + 0.85, 0.5), z = out(t, a + 1.35, 0.3); return <div style={{...F, background: '#0f5a34'}}>
  <div style={{position: 'absolute', left: 140, top: 560, width: 800, height: 520, borderRadius: 36, background: '#0a3f25'}} />
  <div style={{position: 'absolute', left: 190, top: mx(250, 640, k), width: 700, height: 180, borderRadius: 40, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 46px', boxSizing: 'border-box', ...tx(84, 800, INK)}}>{'1 — Роналду 🐐'.slice(0, 11).slice(0, n)}<span style={{color: '#2f7bff', opacity: Math.floor(t * 3) % 2}}>|</span></div>
  <svg width={1080} height={1920} style={{position: 'absolute'}}><path d="M140 690 540 930 940 690V1044Q940 1080 904 1080H176Q140 1080 140 1044Z" fill="#17864e" /><path d="M140 690 540 930 940 690" fill="none" stroke="#0a3f25" strokeWidth={8} /></svg>
  <div style={{position: 'absolute', left: 340, top: 800, width: 400, height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 100, background: GO, transform: `scale(${mx(2.4, 1, z)}) rotate(-6deg)`, opacity: t > a + 1.35 ? 1 : 0, ...tx(86, 900, INK)}}>31.12.27</div>
  <div style={{...F, background: 'linear-gradient(rgba(0,0,0,0) 58%,rgba(0,0,0,.45) 80%)'}} /></div>; };
/** сплошной цвет на весь экран, затемнение только под подписью */
const fc = (c: string, k?: El): El => (a, b) => <div style={{...F, background: c}}>{k?.(a, b)}<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(rgba(0,0,0,0) 52%,rgba(0,0,0,.6) 74%,rgba(0,0,0,.62))'}} /></div>;
const list = (L: string[]): El => (a) => <Rows a={a} L={L} />;
const Rows: React.FC<{a: number; L: string[]}> = ({a, L}) => { const t = useT(); return <>{L.map((s, i) => { const p = out(t, a + i * 0.28, 0.3); return <div key={i} style={{position: 'absolute', left: 64, top: 150 + i * 150, background: i === L.length - 1 ? GO : 'rgba(11,10,9,.88)', borderRadius: 26, padding: '14px 34px 20px', ...tx(80, 850, i === L.length - 1 ? INK : '#fff'), transform: `translateX(${(1 - p) * -700}px)`, opacity: p}}>{s}</div>; })}</>; };
/** смена планов внутри одной фразы: [клип, старт, доля длины, настройки] */
const seq = (L: [string, number, number, any?][], k?: El): El => (a, b) => <Sq a={a} b={b} L={L} k={k} />;
const Sq: React.FC<{a: number; b: number; L: [string, number, number, any?][]; k?: El}> = ({a, b, L, k}) => { const t = useT(), S = L.reduce((s, x) => s + x[2], 0); let c = a, i = 0; const R = L.map((x) => { const r = Math.round(c * 30) / 30; c += ((b - a) * x[2]) / S; return r; }); while (i + 1 < L.length && t >= R[i + 1] - 1e-3) i++; const [n, s0, , o] = L[i]; return <><React.Fragment key={i}>{v(n, s0, {full: 1, z: [1.03, 1.12], ...o})(R[i], R[i + 1] ?? b)}</React.Fragment>{k?.(a, b)}</>; };
/** хет-трик: три мяча падают в кадр по одному */
const Hat: React.FC<{a: number}> = ({a}) => { const t = useT(); return <>{[0, 1, 2].map((i) => { const p = out(t, a + 0.25 + i * 0.3, 0.3); return <div key={i} style={{position: 'absolute', left: 70 + i * 320, top: 170, width: 300, height: 300, borderRadius: 150, background: GO, transform: `translateY(${(1 - p) * -600}px) rotate(${(1 - p) * -200}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...tx(200, 900, INK)}}>{i + 1}</div>; })}</>; };
const fl = {full: 1 as const}, N = '\u2002';
const Y: B[] = [
  // хук: три ожидания
  ['22 жыл күтті', seq([['y_par2', 0, 1], ['y_par1', 0.4, 1]], two(`22${N}ЖЫЛ`, 1080, 290, 'күтті', 1350, 230)), {h: 1, d: 0.95}],
  ['25 жыл күтті', v('kn_spk', 0.2, {full: 1, x: 0.5, z: [1.15, 1.25], k: two(`25${N}ЖЫЛ`, 1080, 290, 'күтті', 1350, 230)}), {h: 1, d: 0.9}],
  ['127 жыл күтті!', seq([['bo_run', 0, 1, {f: 'brightness(1.3)'}], ['bo_fan', 0.4, 1.3, {f: 'brightness(1.3)'}]], two(`127${N}ЖЫЛ`, 1080, 250, 'күтті!', 1330, 230)), {h: 1, d: 1.1}],
  ['Бәрі бір жылда жетті', v('ky_lift', 0.7, {full: 1, z: [1.05, 1.2], k: two(`БӘРІ${N}БІР${N}ЖЫЛДА`, 1160, 150, 'жетті!', 1310, 290)}), {h: 1, d: 1.35}],
  ['2026 — *күткендер* жылы', seq([['f_cel2', 0.3, 1.2], ['c2_hug', 0.6, 0.8], ['y_bus2', 0.6, 0.9]]), {...T, d: 1.7}],
  // Арсенал
  ['Арсенал чемпион болмағалы', v('ar_d', 0.2, {...fl, y: 0.25, r: 0.8, k: wait(8059, 'күн')}), {...P, d: 1.75}],
  ['Наурыз — алаңға *16 жастағы* бала шықты', seq([['y_56', 0, 1, {f: D}], ['y_look', 1.2, 1.3, {f: D}]]), {...P, d: 1.8}],
  ['Қақпашы шабуылға кетіп қалған', v('y_solo', 0, {...fl, y: 0.5, f: D}), {d: 1.35}],
  ['Қақпа *бос!*', v('y_goal', 0.2, {...fl, y: 0.5, f: D}), {d: 1.3}],
  ['*ГОООЛ!*', seq([['y_goal', 1.6, 1.1, {f: D}], ['y_scr', 0.3, 0.9, {f: D}]], (a) => <Board a={a - 1} g={a + 0.5} l="Арсенал" r="Эвертон" s0="1:0" s1="2:0" tag="90+" hit="Макс Доуман" />), {d: 1.7}],
  ['Артета *өзін ұстай алмады*', seq([['y_bench', 0.6, 1, {f: D}], ['y_art', 0.2, 1, {f: D}]]), {d: 1.45}],
  ['АПЛ тарихындағы *ең жас* автор', seq([['y_clap', 0, 0.8, {f: D}], ['y_kids', 0.2, 1, {f: D}]]), {d: 1.6}],
  ['Арсенал соңғы рет чемпион болғанда ол *туған да жоқ* еді', seq([['y_palm', 0, 0.8, {f: D, r: 0.7}], ['y_up', 0, 1.2, {f: D, r: 0.8}]]), {...P, d: 2.3}],
  ['Мамыр — *чемпион!*', seq([['ar_a', 0.4, 0.7], ['y_bus2', 0.4, 0.8], ['y_bus3', 0.4, 0.8]]), {...T, d: 1.7}],
  // ПСЖ
  ['11 күннен кейін — ЛЧ *финалы*', v('pg_ten', 0, {...fl, f: D, k: (a) => <Board a={a} l="ПСЖ" r="Арсенал" s0="1:1" tag="пенальти" />}), {...P, d: 1.6, mus: 'low'}],
  ['Габриэл мүлт кетті… *Аянышты*', v('pg_gab', 0.3, {...fl, y: 0.3, r: 0.8, f: 'brightness(1.15)'}), {d: 1.7}],
  ['ПСЖ — *екінші рет қатарынан!*', seq([['ps_b2b', 0.2, 0.9, {f: D}], ['ps_lift', 0, 1.1, {f: D}]]), {...P, d: 1.8}],
  ['Бұрын бұл тек *Реалдың* қолынан келген', v('ps_solo', 0.4, {...fl, f: D, k: (a) => <div style={{position: 'absolute', left: 60, top: 150, }}><Logo n="rma" s={270} /></div>}), {d: 1.6}],
  // Кейн
  ['Харри Кейнге жылдар бойы *«кубоксыз»* деп күлді', fc('#132257', cut('knt', `0${N}КУБОК`, {x: 'l', z: 250, c: '#fff', b: 1920, h: 1420})), {...T, d: 2.0}],
  ['Сәуір — *Бундеслига*', seq([['ky_hold', 0.1, 1], ['ky_lift', 0.7, 1]], list(['Бундеслига'])), {...P, d: 1.55}],
  ['Кубок финалы — жалғыз өзі *үш гол!*', fc('#c4162f', (a, b) => <><Hat a={a} />{cut('knw', '', {b: 1920, h: 1360})(a, b)}</>), {...P, d: 1.75}],
  ['Бір маусымда *73 гол*', fc('#f2c230', (a, b) => <>{big('73', 130, 800, INK)(a, b)}{cut('kn', '', {x: 'r', b: 1920, h: 1250})(a, b)}</>), {...P, d: 1.4}],
  ['Қазан — *Алтын доп!*', seq([['kn_walk', 0, 0.8], ['kn_two', 0.4, 1.2, {x: 0.6}]], list(['Бундеслига', 'Германия кубогы', 'Алтын доп'])), {...T, d: 1.9}],
  ['Ағылшындар мұны *25 жыл* күтті', v('kn_spk', 1, {...fl, x: 0.6}), {d: 1.4}],
  // Испания
  ['Әлем чемпионаты — *финал*', v('f_met', 0.3, {...fl, y: 0.5}), {...T, d: 1.15}],
  ['Аргентина 90 минутта *бір рет те* соқпады', seq([['f_msface', 0, 1], ['f_msit2', 0.4, 1]]), {d: 1.8}],
  ['106-минут — *Испания!*', seq([['f_goal', 0, 1], ['f_ferr', 0.5, 1]], (a) => <Board a={a} g={a + 0.7} l="Испания" r="Аргентина" s0="0:0" s1="1:0" tag="106′" hit="Ферран Торрес" />), {...P, d: 1.75}],
  ['Ямаль 19 жаста *әлем чемпионы*', seq([['f_yacup', 0.2, 1], ['f_yasm', 0.3, 0.8]]), {d: 1.6}],
  ['Ал чемпионды кім тоқтатты? *Кабо-Верде!*', seq([['cv_low', 0.8, 1.2], ['cv_hug', 0.2, 0.8]]), {...P, d: 1.9}],
  ['Қақпашысы — *40 жаста*', v('cv_wipe', 0.2, {...fl, y: 0.3}), {d: 1.25}],
  // клубы
  ['Комо 2017 жылы *банкрот* болған', fc('#10224f', (a) => <><div style={{position: 'absolute', left: 270, top: 210}}><Logo n="como" s={540} /></div><H a={a + 0.3} s="БАНКРОТ" y={860} z={230} c="#ff5a5a" /></>), {...T, d: 1.6}],
  ['Биыл МЮ-ге *төрт гол* соқты', seq([['c2_goal', 1.7, 1.2], ['c2_joy', 0.1, 1]], (a) => <Board a={a} l="Комо" r="МЮ" s0="4:1" tag="Чемпиондар лигасы" />), {...P, d: 1.75}],
  ['Лансқа — *тоғыз!*', seq([['c2_16', 0, 1], ['c2_hug', 0.4, 1]], (a) => <Board a={a} l="Ланс" r="Комо" s0="1:9" tag="рекорд" />), {d: 1.3}],
  ['Англияда *Бермуд үшбұрышы* бар', (a) => <Tri a={a} g={[[a + 0.95, 'ars', '3:0'], [a + 2.0, 'che', '3:0'], [a + 3.05, 'МИЛАН', '3:0']]} />, {...T, d: 1.55}],
  ['Кірген алыптар *құр қол* қайтады', null, {d: 1.4}],
  ['Арсенал, Челси, *Милан!*', null, {d: 1.4}],
  ['Борнмут 127 жылда *алғаш рет* Еурокубокта', seq([['bo_face', 0.2, 0.8, {f: 'brightness(1.15)'}], ['bo_shot', 1.5, 1.2], ['bo_hug', 0.2, 0.8]]), {...P, d: 2.1}],
  // интрига
  ['Бірақ біреулер *әлі күтіп жүр*', v('rn_back', 0, {...fl, y: 0.2, r: 0.8}), {...T, d: 1.45, mus: 'low'}],
  ['Роналду. 992 гол!', v('rn_face', 0.6, {...fl, y: 0.1, k: two('992', 1060, 460, 'гол', 1470, 210, GO, '#fff')}), {...P, h: 1, d: 1.3}],
  ['Мыңға *сегіз* қалды', seq([['rn_net', 0, 1], ['rn_walk', 0.2, 1]]), {d: 1.4}],
  ['ПСЖ ЛЧ-ны *үшінші рет қатарынан* ала ма?', v('ps_cup', 0, {...fl, f: D}), {...P, d: 1.8}],
  ['20 қаңтарда жолында — *Комо!*', v('c2_16', 0, {...fl, y: 0.3, k: (a) => <Board a={a} l="Комо" r="ПСЖ" s0="?" tag="20 қаңтар" />}), {d: 1.5}],
  // CTA
  ['2027-де кім *күткеніне жетеді?*', (a, b) => <div style={{...F, background: '#2b1457'}}><Pick a={a} b={b} /></div>, {...T, d: 2.0}],
  ['Комментке бір сан жаз: *1, 2, 3*', null, {d: 1.6}],
  ['Бір жылдан кейін *ашып көреміз!*', (a) => <Caps a={a} />, {...P, d: 2.0}],
];
export const kit = {seq, wait, two, big, fc, F, D, fl, N, P, T}; export {Pick};
export const YR = make(Y.map(([a, b, o]) => [a, b, {...o, d: (o?.d ?? 1.4) * 0.96}]) as Beat[], 0, 0.5);
export const CUE = YR.T.map(([t, s], i) => ({t, s, m: Y[i][2]?.m, h: Y[i][2]?.h, mus: Y[i][2]?.mus}));
