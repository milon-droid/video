// Формат «Гарри Поттер». RK «Қызыл қағаз» (Роналдиньо, Раттин, Астон, лого канала).
import React from 'react';
import {Img, staticFile} from 'remotion';
import {clamp, useT} from './k';
import {Beat, Board, cap, col, El, GO, H, INK, io, make, mx, out, ph, Slot, v} from './gp';
const big = (s: string, y: number, z = 420, c = '#fff', se = false): El => (a) => <H a={a} s={s} y={y} z={z} c={c} se={se} />;
/** карточка: c1→c2 переворотом в момент f */
const Card: React.FC<{a: number; c1: string; c2?: string; f?: number; x?: number; y?: number; w?: number}> = ({a, c1, c2, f = 1e9, x = 540, y = 640, w = 480}) => { const t = useT(), p = out(t, a, 0.5), q = io(t, f, 0.4), sx = Math.abs(Math.cos(Math.PI * q)); return <div style={{position: 'absolute', left: x - w / 2, top: y - w * 0.71, width: w, height: w * 1.42, borderRadius: w * 0.05, background: q > 0.5 && c2 ? c2 : c1, transform: `translateY(${(1 - p) * 900}px) rotate(${mx(30, 7, p) + (t - a) * 1.5}deg) scaleX(${Math.max(0.03, sx)})`, boxShadow: '0 40px 70px rgba(0,0,0,.4)', backgroundImage: 'linear-gradient(135deg,rgba(255,255,255,.22),rgba(255,255,255,0) 45%,rgba(0,0,0,.12))'}} />; };
const Light: React.FC<{a: number; on: number}> = ({a, on}) => { const t = useT(), p = out(t, a, 0.35); return <div style={{position: 'absolute', left: 330, top: 110 - (1 - p) * 200, width: 420, height: 1170, borderRadius: 110, background: '#14161c', boxShadow: '0 40px 80px rgba(0,0,0,.5)'}}>{['#ff2b3a', '#ffc83a', '#27c26a'].map((c, i) => <div key={c} style={{position: 'absolute', left: 60, top: 60 + i * 360, width: 300, height: 300, borderRadius: 150, background: c, opacity: on === i ? 1 : 0.13, boxShadow: on === i ? `0 0 ${120 + 20 * Math.sin(t * 9)}px ${c}` : undefined}} />)}</div>; };
const Stop: React.FC<{a: number; b: number}> = ({a, b}) => { const t = useT(), q = 2 * clamp((t - a) / (b - a)); return <div style={{position: 'absolute', left: 0, top: 330, width: 1080, textAlign: 'center', fontFamily: 'ITight,Onest', fontWeight: 900, fontSize: 420, letterSpacing: '-.06em', lineHeight: 1.1, color: '#fff', fontVariantNumeric: 'tabular-nums'}}>{q.toFixed(1)}</div>; };
const RKb: Beat[] = [
  ['Роналдиньоға', v('r10_a', 0.2, {x: 0.35, k: big('РОНАЛДИНЬО', 1130, 260, GO)}), {h: 1, d: 0.9}],
  ['қызыл қағаз!', col('#1c1c22', (a) => <><Card a={a - 0.1} c1="#e0142b" y={560} w={600} /><H a={a + 0.1} s="ҚЫЗЫЛ" y={1060} z={300} /></>), {h: 1, d: 0.95}],
  ['Бірақ төреші оны', v('gm_ref', 0, {y: 0.3}), {}],
  ['қайтып алды!', v('r10_a', 1.9, {full: 1, z: [1.05, 1.3], r: 0.8, x: 0.4, k: (a) => <><H a={a} s="ҚАЙТЫП АЛДЫ" y={1230} z={200} /><H a={a + 0.5} s="Қалайша?" y={1420} z={190} c={GO} se /></>}), {h: 1, d: 1.7}],
  ['2009 жыл. *Милан* — Интер', v('r10_run', 0, {r: 0.8, x: 0.45, k: () => cap('мұрағат кадры', 120, 44)}), {m: 'thru'}],
  ['Төреші қалтасынан *сарысын* алмақ,', col('#20242e', (a) => <Card a={a} c1={GO} y={650} w={560} />), {m: 'push'}],
  ['ал қолына *қызылы* ілікті!', col('#20242e', (a) => <Card a={-2} c1={GO} c2="#e0142b" f={a + 0.1} y={650} w={560} />)],
  ['Қате екен! *Сарыға* ауыстырды', col('#20242e', (a) => <Card a={-2} c1="#e0142b" c2={GO} f={a + 0.35} y={650} w={560} />)],
  ['Негізі бұл қағаздың өзі', v('w70_ref', 0, {x: 0.6, y: 0.3, r: 0.8}), {m: 'up'}],
  ['*түсінбестіктен* туған!', v('g70_ball', 0.6, {r: 0.8, x: 0.35})],
  ['1966 жыл. *Англия* — Аргентина', v('rat_arg', 0, {f: 'contrast(1.1)', k: (a) => <Board a={a} l="Англия" r="Аргентина" s0="0:0" tag="1/4 финал" />}), {m: 'push'}],
  ['Неміс төреші *Раттинді* қуды', v('rat_off', 0.7, {x: 0.45, z: [1.05, 1.2]})],
  ['Бірақ ол кезде қағаз *жоқ!*', v('rat_wait', 0, {x: 0.5, r: 0.8})],
  ['Раттин: *«Түсінбедім.*', v('rat_talk', 0, {x: 0.6, r: 0.8, z: [1.05, 1.18]})],
  ['*Аудармашы* әкеліңдер!»', v('rat_end', 1.6, {x: 0.45, y: 0.3, r: 0.8})],
  ['Ойын *7 минут* тоқтады', col('#10224f', (a) => <><H a={a} s="7" y={20} z={860} c={GO} /><H a={a + 0.2} s="МИНУТ" y={970} z={230} /></>), {m: 'push'}],
  ['Оны *полиция* шығарып салды', v('rat_flag', 0, {x: 0.6, r: 0.8})],
  ['Төрешілер басшысы *Кен Астон*', ph('z/w_aston.jpg', [[0.5, 0.25, 1.02], [0.5, 0.25, 1.15]], {f: 'grayscale(1) contrast(1.1)'}), {m: 'up'}],
  ['үйіне *көлікпен* қайтады', ph('z/w_aston.jpg', [[0.5, 0.2, 1.3], [0.5, 0.2, 1.5]], {f: 'grayscale(1) contrast(1.1)'})],
  ['Жолда — *бағдаршам*', col('#262b52', (a) => <Light a={a} on={2} />), {m: 'push'}],
  ['Сары — *байқа!*', col('#5a4310', () => <Light a={-9} on={1} />)],
  ['Қызыл — *тоқта!*', col('#5c0d18', () => <Light a={-9} on={0} />)],
  ['Аудармашының *керегі жоқ!*', (a) => <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: INK}}>{[GO, '#e0142b'].map((c, i) => <Card key={c} a={a + i * 0.15} c1={c} x={300 + i * 480} y={600} w={420} />)}</div>, {m: 'thru', o: [540, 320]}],
  ['1970 жылы шықты, бірақ', v('g70_ball', 1.4, {x: 0.6, k: big('1970', 120, 300, GO)}), {m: 'push'}],
  ['қызылын *ешкім алмады*', v('w70_ger', 0.6, {r: 0.8, x: 0.5})],
  ['1974: бірінші болып', col('#c4162f', (a) => <><H a={a} s="1974" y={150} z={440} /><H a={a + 0.2} s="Чили" y={680} z={280} c={GO} se /></>), {m: 'up'}],
  ['чилилік *Касели* алды!', col('#c4162f', (a) => <><H a={a} s="КАСЕЛИ" y={160} z={300} /><Card a={a + 0.1} c1="#ff3347" y={880} w={400} /></>)],
  ['Ал ең *жылдамы* ше?', v('gm_ref', 0.6, {y: 0.25, z: [1.2, 1.4]}), {m: 'thru'}],
  ['Ойын басталды. *Екі секунд!*', col('#0f5a34', (a, b) => <Stop a={a + 0.1} b={b - 0.5} />), {m: 'push', d: 2}],
  ['Ли Тодд ысқырықтан *шошып,*', col('#10224f', (a) => <><H a={a} s="ЛИ ТОДД" y={330} z={300} c={GO} /><H a={a + 0.2} s="әуесқой лига" y={680} z={200} se /></>)],
  ['төрешіні *сыбап* жіберіпті', col('#1c1c22', (a) => <Card a={a} c1="#e0142b" y={600} w={620} />)],
  ['Ал *Роналдиньо* ше?', v('r10_run', 1.8, {r: 0.7, x: 0.5, z: [1.05, 1.15]}), {m: 'up'}],
  ['Біздің *белгіге* қара:', (a) => <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: '#000'}}><Logo2 a={a} s={940} /></div>, {m: 'thru', o: [540, 640]}],
  ['Роналдиньоның *«шакасы»* және', (a) => <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: '#000'}}><Logo2 a={-9} s={1500} x={860} /></div>],
  ['төрешінің *қызыл қағазы!*', (a) => <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: '#000'}}><Logo2 a={-9} s={1500} x={220} /></div>, {m: 'push'}],
  ['Сен *төреші* болсаң,', v('r10_b', 0.2, {r: 0.6, x: 0.45}), {m: 'push'}],
  ['кімді қуар едің?', (a) => <>{v('rat_off', 1.4, {r: 0.4, x: 0.4, f: 'brightness(.8)'})(a, a + 5)}<Slot a={a} b={a + 1.5} L={['Пепе', 'Рамос', 'Суарес', 'Неймар', 'Роналду']} /></>, {y: 1290, d: 1.5}],
  ['Комментке *жаз!*', null, {y: 1290, d: 2}],
];
const Logo2: React.FC<{a: number; s: number; x?: number}> = ({a, s, x = 540}) => { const t = useT(), p = out(t, a, 0.4); return <Img src={staticFile('z/qq.png')} style={{position: 'absolute', left: x - s / 2, top: 660 - s / 2, width: s, transform: `scale(${mx(1.25, 1, p) + 0.02 * (t - Math.max(a, 0)) * (a > 0 ? 1 : 0)})`, opacity: clamp(p * 2)}} />; };
export const RK = make(RKb);
