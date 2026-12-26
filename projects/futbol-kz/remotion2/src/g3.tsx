// Формат «Гарри Поттер». RQ «Роналду Қазақстанды жылатты».
import React from 'react';
import {Tunnel} from './GPu';
import {clamp, useT} from './k';
import {Bars, Beat, Board, club, col, El, GO, H, INK, io, make, mx, out, ph, Slot, tx, v} from './gp';
const KZ: [string, string] = ['#00a6c8', '#0098b8'], JU: [string, string] = ['#111', '#fff'], big = (s: string, y: number, z = 420, c = '#fff', se = false): El => (a) => <H a={a} s={s} y={y} z={z} c={c} se={se} />;
/** башня мячей против Байтерека: камера едет вверх */
const Tower: React.FC<{a: number; b: number}> = ({a, b}) => { const t = useT(), u = io(t, a + 0.15, b - a - 1), cy = mx(0, 3700, u), g = 1240, n = 80; return <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, overflow: 'hidden', background: `linear-gradient(${u > 0.5 ? '#0d1a44' : '#1f56a8'},#2f7fc4)`}}><svg width={1080} height={1420} style={{position: 'absolute', overflow: 'visible'}}><g transform={`translate(0 ${cy})`}><rect x={-10} y={g} width={1100} height={400} fill="#1c6b3c" /><g transform={`translate(300 ${g})`} stroke="#fff" strokeWidth={16} fill="none"><path d="M-70 0C-24-700-24-1400-120-1960M70 0C24-700 24-1400 120-1960M0 0V-1960M-36-700H36M-34-1300H34" /><circle cy={-2110} r={190} fill={GO} stroke="#fff6d8" strokeWidth={12} /></g>{Array.from({length: n}, (_, i) => <g key={i} transform={`translate(${760 + Math.sin(i * 1.9) * 7} ${g - 32 - i * 60}) rotate(${i * 40})`}><circle r={36} fill="#fff" stroke={INK} strokeWidth={4} /><path d="M0-14 13-4 8 11-8 11-13-4Z" fill={INK} /><path d="M0-14V-34M13-4 33-11M8 11 21 28M-8 11-21 28M-13-4-33-11" stroke={INK} strokeWidth={4} /></g>)}</g></svg>{u > 0.35 && <div style={{position: 'absolute', left: 60, top: 140, ...tx(210, 900, GO)}}>{Math.round(218 * clamp(u * 1.02))} м</div>}<div style={{position: 'absolute', left: 0, top: 1050, width: 1080, height: 870, background: 'linear-gradient(rgba(11,10,9,0),#0b0a09 42%)'}} /></div>; };
const Dots: React.FC<{a: number}> = ({a}) => { const t = useT(); return <>{Array.from({length: 100}, (_, i) => { const p = out(t, a + i * 0.008, 0.2), R = t > a + 0.9; return <div key={i} style={{position: 'absolute', left: 90 + (i % 10) * 92, top: 130 + Math.floor(i / 10) * 98, width: 70, height: 70, borderRadius: 40, background: i < 19 ? GO : '#fff', opacity: p * (R && i >= 19 ? 0.22 : 1), transform: `scale(${p})`}} />; })}</>; };
const B: Beat[] = [
  ['Роналду', v('rn_face', 0.3, {y: 0, k: big('РОНАЛДУ', 1130, 300, GO)}), {h: 1, d: 0.85}],
  ['Қазақстанды', col('#00a6c8', (a) => <><Bars c={KZ} v n={9} sp={300} /><H a={a} s="ҚАЗАҚСТАНДЫ" y={560} z={300} c="#fff" /></>), {h: 1, d: 0.85}],
  ['жылатты!', v('rv/p-kkz', 0, {full: 1, r: 0.6, x: 0.62, y: 0.3, z: [1.05, 1.28], k: (a) => <><H a={a} s="ЖЫЛАТТЫ" y={1210} z={230} /><H a={a + 0.55} s="Қалайша?" y={1410} z={190} c={GO} se /></>}), {h: 1, d: 1.7}],
  ['2007 жыл. *Алматы*', v('almaty_b', 0.2, {r: 0.8, y: 0.5, k: big('2007', 130, 360, GO)}), {m: 'thru'}],
  ['Бізге *Португалия* келді', ph('img/c20.jpg', [[0.5, 0.25, 1.05], [0.5, 0.25, 1.2]])],
  ['91-минут. Роналду — *гол!*', ph('img/c16.jpg', [[0.2, 0.25, 1.5], [0.2, 0.22, 1.8]], {k: (a) => <Board a={a} g={a + 0.9} l="Қазақстан" r="Португалия" s0="0:1" s1="0:2" tag="90+1′" hit="гол!" />}), {d: 1.9}],
  ['Біз *1:2* ұтылдық', v('rv/p-kkz', 0.3, {r: 0.5, x: 0.3, y: 0.3, z: [1.15, 1.3]})],
  ['Бірақ бұл — *басы* ғана!', (a) => <Tunnel a={a} />, {m: 'up'}],
  ['Қазір ол *992* гол соққан', col('#0f5a34', (a) => <><H a={a} s="992" y={180} z={620} c={GO} /><H a={a + 0.25} s="гол" y={900} z={280} se /></>), {m: 'push'}],
  ['Әр голға бір *доп* қойсақ,', (a, b) => <Tower a={a} b={b} />, {m: 'up'}],
  ['мұнара *218 метр* болады', null],
  ['Екі *Бәйтеректен* биік!', null, {d: 1.7}],
  ['«Ол тек *пенальтиден* соғады»', v('rn_pen', 0, {r: 0.8, x: 0.4, y: 0.5}), {m: 'push'}],
  ['дейсің бе?', v('rn_smile', 0, {r: 0.6, x: 0.4, y: 0.2, z: [1.1, 1.3]})],
  ['100 голдың *19-ы* ғана!', col('#132257', (a) => <Dots a={a} />), {m: 'thru', d: 2.1}],
  ['Ең көп *зардап шеккен* кім?', v('sev_run', 0.4, {r: 0.8, y: 0.5}), {m: 'push'}],
  ['*Севилья!*', col('#b3101f', (a) => <><H a={a} s="СЕВИЛЬЯ" y={150} z={300} /><H a={a + 0.15} s="27" y={440} z={640} c={GO} /></>), {h: 1, d: 1.2}],
  ['27 рет *осылай* тойлаған', v('sev_cel', 0.4, {x: 0.55, y: 0.3, r: 0.8})],
  ['*Ювентуске* он гол соқты', v('bic_kick', 0.7, {r: 0.8, y: 0.5, z: [1.02, 1.1]}), {m: 'push'}],
  ['Ал олар не істеді?', v('bic_heart', 0, {y: 0.25, r: 0.7})],
  ['*Сатып* алды!', club('juve', JU, {s: 640, dim: 'rgba(12,12,14,.92)', v: true, k: big('САТЫП АЛДЫ', 1130, 230, GO)}), {h: 1, d: 1.2}],
  ['Дұрыс-ақ! *Жауың* өзіңде ойнасын', ph('z/juv_r5.jpg', [[0.5, 0.25, 1.02], [0.5, 0.25, 1.18]])],
  ['Ал жасы ше? *Қартайды* ма?', v('rn_walk', 0, {y: 0.2, r: 0.8}), {m: 'up'}],
  ['30-ға дейін — *463* гол', ph('img/c18.jpg', [[0.5, 0.25, 1.05], [0.5, 0.25, 1.2]], {k: big('463', 130, 400, '#fff')}), {}],
  ['30-дан кейін — *529!*', v('rn_wave', 0.5, {y: 0.25, r: 0.8, k: big('529', 130, 400, GO)})],
  ['Жылдар өтеді, ол *жасарып* барады!', v('rn_flag', 0, {y: 0.3, r: 0.8, z: [1.05, 1.18]})],
  ['Ал *мыңыншы* гол ше?', col('#7a0f1e', (a) => <><H a={a} s="1000" y={280} z={440} c={GO} /></>), {m: 'thru'}],
  ['Мыңды Пеле де, *Ромарио* да санаған', v('rom_run', 0.9, {r: 0.8, x: 0.45}), {m: 'push'}],
  ['бірақ *жолдастық* ойындарды да қосқан', v('rom_list', 0.6, {r: 0.8, z: [1.02, 1.12]})],
  ['Роналдуда бәрі — *ресми!*', v('rn_num', 0.5, {r: 0.7, y: 0.4})],
  ['Мыңға *сегіз* гол қалды', col('#132257', (a) => <H a={a} s="8" y={60} z={1000} c={GO} />), {m: 'push'}],
  ['Ал біз *Алматыны* ұмытпаймыз!', v('almaty_a', 0, {r: 0.7, x: 0.5, y: 0.5, f: 'brightness(1.3)'}), {m: 'push'}],
  ['*Мыңыншы* голын', v('rn_back', 0, {r: 0.6, y: 0.3})],
  ['кімге соғады?', (a) => <>{v('rn_face', 0, {r: 0.25, y: 0, f: 'brightness(.9)'})(a, a + 5)}<Slot a={a} b={a + 1.5} L={['Әл-Хилальға', 'Испанияға', 'Барсаға', 'Қазақстанға']} /></>, {y: 1290, d: 1.5}],
  ['Комментке *жаз!*', null, {y: 1290, d: 2}],
];
export const RQ = make(B);
