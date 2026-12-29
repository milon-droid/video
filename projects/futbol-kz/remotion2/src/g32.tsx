// Варианты хука (YH*) и концовки (YC*) к «Итогам 2026» — короткие пробы для страницы выбора
import React from 'react';
import {Beat, cut, El, GO, H, INK, make, out, tx, v} from './gp';
import {kit} from './g31';
import {useT} from './k';
import {Logo} from './K9';
const {seq, wait, two, fc, F, D, fl, N, P, T} = kit;
export const YH2 = make([
  ['Бұл балаға *16 жас*', v('y_look', 1.2, {...fl, f: D}), {d: 1.3}],
  ['5 секундтан кейін ол *тарихқа* енеді', v('y_solo', 0.6, {...fl, f: D}), {d: 1.7}],
  ['5, 4, 3, 2, 1', (a, b) => <>{v('y_goal', 0.2, {...fl, f: D})(a, b)}<Cd a={a} /></>, {h: 1, d: 1.5}],
  ['2026 *осындай* жыл болды', seq([['y_goal', 1.75, 1, {f: D}], ['y_scr', 0.3, 0.8, {f: D}], ['ky_lift', 0.9, 0.8]]), {d: 1.9}],
], 0, 0.5);
const Cd: React.FC<{a: number}> = ({a}) => { const t = useT(), i = Math.min(4, Math.floor((t - a) / 0.3)), p = out(t, a + i * 0.3, 0.2); return <div style={{position: 'absolute', left: 0, top: 1060, width: 1080, textAlign: 'center', ...tx(520, 900, GO), lineHeight: 1, transform: `scale(${1.35 - 0.35 * p})`}}>{5 - i}</div>; };
const Flip: React.FC<{a: number; s: string; e: string; z?: number; z2?: number}> = ({a, s, e, z = 210, z2 = 210}) => { const t = useT(), p = out(t, a + 0.5, 0.25), q = out(t, a + 0.42, 0.18); return <div style={{position: 'absolute', left: 0, top: 1090, width: 1080, textAlign: 'center'}}><div style={{...tx(z, 900, '#fff'), position: 'relative', display: 'inline-block', opacity: 1 - 0.55 * p}}>{s}<div style={{position: 'absolute', left: -20, top: '54%', width: `calc(${q * 100}% + ${q * 40}px)`, height: 20, background: '#ff3b3b'}} /></div><div style={{...tx(z2, 900, GO), lineHeight: 1.1, transform: `scale(${1.4 - 0.4 * p})`, opacity: p}}>{e}</div></div>; };
export const YH3 = make([
  ['0 кубок → Алтын доп', (a, b) => <>{v('kn_two', 0.4, {...fl, x: 0.6})(a, b)}<Flip a={a} s={`0${N}кубок`} e={`Алтын${N}доп`} z2={165} /></>, {h: 1, d: 1.15}],
  ['Банкрот → ЛЧ', (a, b) => <>{v('c2_hug', 0.4, fl)(a, b)}<Flip a={a} s="Банкрот" e={`4:1${N}МЮ`} /></>, {h: 1, d: 1.15}],
  ['22 жыл → чемпион', (a, b) => <>{v('y_bus3', 0.4, fl)(a, b)}<Flip a={a} s={`22${N}жыл`} e="Чемпион" /></>, {h: 1, d: 1.15}],
  ['2026 бәрін *төңкеріп тастады*', seq([['f_cel2', 0.3, 1], ['ps_lift', 0.3, 0.8, {f: D}], ['bo_fan', 0.4, 0.8, {f: 'brightness(1.3)'}]]), {...T, d: 1.9}],
], 0, 0.5);
const C3: [string, string, any][] = [['1', 'y_look', {f: D, r: 0.45}], ['2', 'kn_spk', {x: 0.6, r: 0.8}], ['3', 'c2_hug', {r: 0.7}]], NM = ['Доуман', 'Кейн', 'Комо'];
const Three: React.FC<{a: number; b: number}> = ({a, b}) => { const t = useT(), on = Math.floor(Math.max(0, t - a - 0.8) / 0.35) % 3; return <div style={{...F, background: '#2b1457'}}>{C3.map(([n, c, o], i) => { const p = out(t, a + i * 0.15, 0.3); return <div key={n} style={{position: 'absolute', left: 0, top: i * 400, width: 1080, height: 392, overflow: 'hidden', transform: `translateX(${(1 - p) * (i % 2 ? -1080 : 1080)}px)`}}>{v(c, i ? 0.1 : 0.6, {...o, box: [0, 0, 1080, 392], g: 0, y: i === 1 ? 0.2 : 0.45})(a, b)}<div style={{position: 'absolute', left: 40, top: 60, display: 'flex', alignItems: 'center', gap: 34}}><span style={{width: 230, height: 230, borderRadius: 60, background: t > a + 0.8 && on === i ? '#fff' : GO, display: 'flex', alignItems: 'center', justifyContent: 'center', ...tx(190, 900, INK)}}>{n}</span><span style={{...tx(130, 900), textShadow: '0 4px 30px rgba(0,0,0,.8)'}}>{NM[i]}</span></div></div>; })}</div>; };
export const YC2 = make([
  ['Жылдың *ең мықты* сәті қайсы?', (a, b) => <Three a={a} b={b} />, {d: 2.1}],
  ['Досыңа жібер — *ол басқасын* таңдайды', null, {d: 2.0}],
], 0, 0.5);
const MO = ['қаң', 'ақп', 'нау', 'сәу', 'мам', 'мау', 'шіл', 'там', 'қыр', 'қаз', 'қар', 'жел'];
const Cal: React.FC<{a: number}> = ({a}) => { const t = useT(), j = Math.floor(Math.max(0, t - a - 0.7) / 0.14) % 12; return <>{MO.map((m, i) => { const p = out(t, a + 0.1 + i * 0.035, 0.25), on = t > a + 0.7 && i === j; return <div key={m} style={{position: 'absolute', left: 60 + (i % 3) * 325, top: 470 + Math.floor(i / 3) * 190, width: 300, height: 166, borderRadius: 34, background: on ? GO : 'rgba(255,255,255,.14)', ...tx(92, 850, on ? INK : '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`}}>{m}</div>; })}</>; };
export const YC3 = make([
  ['Роналду *1000-шы голды* қай айда соғады?', fc('#1c3fa0', (a) => <><H a={a} s="1000" y={90} z={340} c={GO} /><Cal a={a} /></>), {d: 2.3}],
  ['Комментке *бір ай* жаз. Есте сақтаймыз!', null, {d: 2.1}],
], 0, 0.5);
