// Формат «Гарри Поттер». FQ Фигу, YU Ювентус формасы.
import React from 'react';
import {Tunnel} from './GPu';
import {clamp, useT} from './k';
import {Beat, club, col, cut, El, GO, H, io, make, out, Slot, v} from './gp';
const big = (s: string, y: number, z = 420, c = '#fff', se = false): El => (a) => <H a={a} s={s} y={y} z={z} c={c} se={se} />, two = (s1: string, y1: number, z1: number, s2: string, y2: number, z2: number, c1 = '#fff', c2 = GO, se = true): El => (a) => <><H a={a} s={s1} y={y1} z={z1} c={c1} /><H a={a + 0.2} s={s2} y={y2} z={z2} c={c2} se={se} /></>;
const slot = (bg: El, L: string[]): El => (a) => <>{bg(a, a + 5)}<Slot a={a} b={a + 1.5} L={L} /></>;
const hook = (l1: string, l2: string): El => (a) => <><H a={a} s={l1} y={1050} z={220} /><H a={a + 0.12} s={l2} y={1240} z={220} /><H a={a + 0.6} s="Қалайша?" y={1450} z={180} c={GO} se /></>;
const RM = '#2a1a6a', BA = '#a50044';
const Fb: Beat[] = [
  ['Фигу', v('fg_face', 0.2, {y: 0.3, r: 0.7, k: big('ФИГУ', 1100, 420, GO)}), {h: 1, d: 0.85}],
  ['«кетпеймін» деді', col(BA, cut('fgf', '«Кетпеймін!»', {x: 'l', z: 210, c: '#fff', y: 200})), {h: 1, d: 0.95}],
  ['екі аптадан соң кетті!', v('fg_shirt', 0.2, {full: 1, r: 0.6, y: 0.3, z: [1.05, 1.2], k: hook('ЕКІ АПТАДАН', 'СОҢ КЕТТІ')}), {h: 1, d: 1.9}],
  ['2000 жыл. Фигу — *Барсаның* жұлдызы', club('bar', [BA, '#004d98'], {v: true, s: 560}), {m: 'thru', d: 1.5}],
  ['Реалда — *сайлау.* Президент керек', club('rma', [RM, '#ececf4'], {v: true, s: 560}), {m: 'push', d: 1.5}],
  ['Перес уәде берді: *«Фигуді әкелем!»*', col(RM, two('УӘДЕ', 270, 420, '№1', 720, 380, '#fff', GO)), {m: 'push', d: 1.6}],
  ['Әкелмесе — *билетті өзі* төлейді!', col('#0f5a34', two('БИЛЕТ', 280, 360, 'тегін!', 680, 340, '#fff', GO)), {m: 'push', d: 1.6}],
  ['Кімге? *Бүкіл* жанкүйерге!', v('fg_ban', 0.8, {y: 0.5, r: 0.6}), {}],
  ['Енді *айласына* қара', v('fg_ears', 1.3, {x: 0.6, y: 0.3, r: 0.6}), {m: 'thru', d: 1.2}],
  ['Перес *жеңілсе* — Фигуге ақша', col('#132257', two('400 млн', 290, 300, 'песета', 620, 290, GO, '#fff')), {m: 'push', d: 1.5}],
  ['Ал *жеңсе* — Фигу Реалға барады', col('#132257', cut('fgs', 'РЕАЛ', {z: 420, c: '#fff'})), {m: 'push', d: 1.6}],
  ['Бармаса — *айыппұл!*', col('#7a0f1e', two('5 млрд', 280, 330, 'песета', 650, 300, '#fff', GO)), {m: 'push', d: 1.5}],
  ['Перестің жеңерін ешкім *күтпеді*', v('fg_face', 1, {y: 0.3, r: 0.6, z: [1.1, 1.25]}), {}],
  ['Перес *жеңді!*', col('#0f5a34', two('+3000', 260, 360, 'дауыс', 680, 320, GO, '#fff')), {m: 'thru', d: 1.4}],
  ['Бірақ бұл — *басы* ғана!', (a) => <Tunnel a={a} />, {m: 'up'}],
  ['62 миллион еуро: *әлем рекорды!*', col(RM, cut('fgt', '€62 млн', {x: 'r', z: 300})), {m: 'push', d: 1.6}],
  ['Барселонада жейдесін *өртеді*', v('fg_burn', 0.8, {x: 0.6, y: 0.5, r: 0.8}), {m: 'push'}],
  ['Бұрыштамаға барса — *бөтелке!*', v('fg_bottle', 0.2, {x: 0.4, y: 0.6, r: 0.8}), {m: 'push'}],
  ['Тіпті *шошқаның басы!*', v('fg_corner', 0.4, {x: 0.7, y: 0.5, r: 0.8}), {d: 1.5}],
  ['Ал Фигу *құлағын* жапты', v('fg_ears', 0.8, {x: 0.6, y: 0.3, r: 0.6})],
  ['2022: ол туралы *фильм* шықты', v('fg_back', 2.2, {x: 0.6, y: 0.2, r: 0.4}), {m: 'push'}],
  ['Сен болсаң, *қайтер* едің?', slot(v('fg_ten', 0, {x: 0.3, y: 0.4, r: 0.4, f: 'brightness(.8)'}), ['Қалам!', 'Кетем!', 'Айыппұл төлейм', 'Қайратқа барам']), {y: 1290, d: 1.6}],
  ['Комментке *жаз!*', null, {y: 1290, d: 2}],
];
export const FQ = make(Fb);
/** Нарисованная футболка: a — основной цвет, b — полосы (нет — однотонная), to — в какой цвет линяет */
export const Shirt: React.FC<{a: number; c: string; b?: string; to?: string; h?: number; bot?: number; r0?: number; col?: string; ns?: boolean; sew?: string; sh?: string; n?: string; nc?: string}> = ({a, c, b, to, col: cc = '#f4f4f2', ns, sew, sh: sho, n, nc = '#0b6b38', h = 980, bot = 1480, r0 = 0}) => { const t = useT(), p = out(t, a + 0.05, 0.4), q = to ? io(t, a + 0.4, 0.9) : 0, sw = Math.sin((t - a) * 2.4) * 1.6 + r0 * (1 - p), e = sew ? out(t, a + 0.45, 0.35) : 0, D = ns || sew ? 'M300 60 L262 78 Q300 220 225 345 L225 940 Q500 985 775 940 L775 345 Q700 220 738 78 L700 60 Q500 190 300 60 Z' : 'M300 60 L190 105 L40 260 L150 390 L225 325 L225 940 Q500 985 775 940 L775 325 L850 390 L960 260 L810 105 L700 60 Q500 190 300 60 Z';
  return <svg viewBox="0 0 1000 1000" style={{position: 'absolute', left: 540 - h / 2, top: bot - h, width: h, height: h, overflow: 'visible', opacity: clamp(p * 3), transform: `translateY(${(1 - p) * 420}px) rotate(${sw}deg) scale(${1 + 0.025 * (t - a)})`, transformOrigin: '50% 10%', filter: 'drop-shadow(0 26px 40px rgba(0,0,0,.4))'}}>
    <defs><clipPath id={`sh${Math.round(a * 100)}`}><path d={D} /></clipPath><linearGradient id={`sg${Math.round(a * 100)}`} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".28" /><stop offset=".3" stopColor="#fff" stopOpacity=".1" /><stop offset=".62" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".32" /></linearGradient></defs>
    {sho ? <path d="M232 900 L190 1290 L470 1320 L500 1090 L530 1320 L810 1290 L768 900 Z" fill={sho} /> : null}{sew ? <><path d="M262 78 L190 105 L40 260 L150 390 L230 335 Q300 220 262 78 Z" fill={sew} transform={`translate(${(1 - e) * -420} 0)`} /><path d="M738 78 L810 105 L960 260 L850 390 L770 335 Q700 220 738 78 Z" fill={sew} transform={`translate(${(1 - e) * 420} 0)`} /></> : null}
    <g clipPath={`url(#sh${Math.round(a * 100)})`}><rect width="1000" height="1000" fill={c} />{b ? [0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={28 + i * 145} width="72" height="1000" fill={b} />) : null}{to ? <rect width="1000" height="1000" fill={to} opacity={q} /> : null}
      <path d="M225 325 Q250 220 300 60 M775 325 Q750 220 700 60" stroke="#000" strokeOpacity=".22" strokeWidth="7" fill="none" /><path d="M330 940 Q360 700 320 520 M640 950 Q610 760 670 600 M480 960 Q500 860 470 760" stroke="#000" strokeOpacity=".12" strokeWidth="16" fill="none" strokeLinecap="round" />{n ? <text x="500" y="660" textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize="400" letterSpacing="-24" fill={nc}>{n}</text> : null}<rect width="1000" height="1000" fill={`url(#sg${Math.round(a * 100)})`} /></g>
    <path d="M300 60 Q500 190 700 60 L672 46 Q500 150 328 46 Z" fill={cc} stroke="#000" strokeOpacity=".2" strokeWidth="4" /></svg>; };
const PK = '#f08fb0', DK = '#141414', WH = '#f4f4f2';
export const sh = (bg: string, s: string, o: {c: string; b?: string; to?: string; r0?: number; col?: string; ns?: boolean; sew?: string; sh?: string; h?: number; bot?: number; n?: string; nc?: string}, z = 340, c = GO): El => col(bg, (a) => <><H a={a} s={s} y={110} z={z} c={c} /><Shirt a={a} {...o} /></>);
const Yb: Beat[] = [
  ['Ювентус', club('juve', ['#f4f4f2', '#dcdcd8'], {v: true, s: 640, k: big('ЮВЕНТУС', 1130, 280, GO)}), {h: 1, d: 0.85}],
  ['формасын', sh('#0f5a34', 'ФОРМАСЫН', {c: WH, b: DK}, 250), {h: 1, d: 0.85}],
  ['пошта берген!', (a, b) => <>{col('#132257', (q) => <Shirt a={q} c={PK} h={880} bot={1080} r0={14} />)(a, b)}{hook('ПОШТАДАН', 'АЛҒАН')(a, b)}</>, {h: 1, d: 1.9}],
  ['Басында Ювентус *қызғылт* киген!', sh('#132257', '1897', {c: PK, r0: -14}, 440), {m: 'thru', d: 1.6}],
  ['Жуа-жуа *оңып* кетті', sh('#0095b6', 'ОҢДЫ', {c: PK, to: '#f6dfe6'}, 400, '#fff'), {m: 'push', d: 1.5}],
  ['Командада *бір ағылшын* бар еді', col('#132257', two('СЭВИДЖ', 300, 320, 'ағылшын', 660, 270, '#fff', GO)), {m: 'push', d: 1.5}],
  ['Ол *Ноттингемдегі* досына хат жазды', col('#132257', two('ХАТ', 200, 600, 'Ноттингем', 820, 240, '#fff', GO)), {d: 1.6}],
  ['«Бізге *форма* жібер!»', sh('#7a0f1e', '«ЖІБЕР!»', {c: '#f6dfe6', r0: 20}, 290, '#fff'), {m: 'push', d: 1.2}],
  ['Досы — *Ноттс Каунти* жанкүйері', col('#1c1c22', two('НОТТС', 290, 360, 'Каунти', 690, 330, '#fff', GO)), {m: 'push', d: 1.4}],
  ['Қораптан шықты: *ақ пен қара!*', sh('#c4162f', '1903', {c: WH, b: DK, r0: -20}, 440), {m: 'thru', d: 1.6}],
  ['Бірақ бұл — *басы* ғана!', (a) => <Tunnel a={a} />, {m: 'up'}],
  ['Сол форма — *123 жыл* бойы!', club('juve', ['#f4f4f2', '#dcdcd8'], {v: true, s: 560}), {m: 'push', d: 1.5}],
  ['*Зидан* соны киді', sh('#0f5a34', 'ЗИДАН', {c: WH, b: DK, r0: 14}, 370), {}],
  ['Роналду да *соны* киді', col('#1c1c22', two('ЗЕБРА', 290, 370, 'лақабы', 690, 320, '#fff', GO)), {m: 'push', d: 1.4}],
  ['Ал Ноттс Каунти *қайда?*', col('#7a0f1e', two('НОТТС', 290, 360, 'қайда?', 690, 330, '#fff', GO)), {m: 'push', d: 1.4}],
  ['2011: Ювентус *жаңа стадион* ашты', sh('#132257', '2011', {c: WH, b: DK, r0: 10}, 440), {m: 'thru', d: 1.5}],
  ['Алғашқы қонақ — *Реал емес*', club('rma', ['#2a1a6a', '#ececf4'], {v: true, s: 520}), {m: 'push', d: 1.4}],
  ['*Ноттс Каунти!* Рақмет ретінде', col('#0f5a34', two('РАҚМЕТ', 300, 320, '108 жылдан соң', 660, 180, GO, '#fff')), {m: 'push', d: 1.7}],
  ['Есеп — *1:1*', col('#1c1c22', big('1:1', 280, 560, GO)), {m: 'push', d: 1.3}],
  ['*Қайраттың* формасы да поштадан келсе,', club('kai', ['#0b0a09', '#f4c400'], {v: true, s: 560}), {m: 'thru', d: 1.6}],
  ['қай түс *жарасар* еді?', slot(col('#1c1c22', (a) => <Shirt a={a} c="#f4c400" b={DK} h={900} bot={1120} />), ['Қызғылт', 'Көк', 'Жасыл', 'Ою-өрнек', 'Тимесін!']), {y: 1290, d: 1.6}],
  ['Комментке *жаз!*', null, {y: 1290, d: 2}],
];
export const YU = make(Yb);
