// ZT «Өлшегіш лента»: финал-2006 на измерительной ленте. Лента едет по минутам матча, после 110-й — уже по годам, до 2026-го.
import React from 'react';
import {OffthreadVideo, Sequence, staticFile} from 'remotion';
import {measureText} from '@remotion/layout-utils';
import {Stage, UI, useT} from './k';
import {io, mx, out} from './K9';
const Y = '#ffd21f', K = '#141414', RD = '#e02424', RC = 'RobotoC'; export const ZTD = 52;
/** [с, до, клип, старт, скорость, позиция] */
const CL: [number, number, string, number, number, string][] = [
  [0, 2.4, 'zd_butt', 1.2, 0.7, '45% 50%'], [2.4, 4.2, 'zd_lie', 0, 0.8, '50% 50%'], [4.2, 6.2, 'zd_prot', 0, 0.9, '45% 50%'],
  [6.2, 8.4, 'zd_face2', 0, 0.6, '45% 50%'], [8.4, 11.2, 'zd_pen', 0, 0.95, '40% 50%'], [11.2, 13.2, 'zd_joy', 0.2, 0.9, '55% 50%'],
  [13.2, 15.2, 'zd_mgoal', 0, 1, '55% 50%'], [15.2, 17.2, 'zd_mjoy', 0.4, 0.8, '50% 50%'],
  [17.2, 20, 'zd_talk', 0, 1, '45% 50%'], [20, 22.2, 'zd_mat3', 0, 0.8, '60% 50%'], [22.2, 24.6, 'zd_away', 0.6, 0.9, '45% 50%'], [24.6, 27.4, 'zd_butt', 0.8, 0.7, '45% 50%'],
  [27.4, 29.8, 'zd_ref2', 0, 0.9, '50% 50%'], [29.8, 31.6, 'zd_card2', 0, 0.6, '45% 50%'], [31.6, 33.8, 'zd_off', 0, 0.9, '50% 50%'],
  [33.8, 36.6, 'zd_stare', 0, 0.75, '55% 50%'], [36.6, 39.2, 'zd_mat', 0, 0.4, '60% 50%'],
  [39.2, 42, 'zd_f2', 0, 0.8, '60% 50%'], [42, 44, 'zd_f5', 0, 0.7, '45% 50%'], [44, 46.2, 'zd_f6', 0, 0.6, '45% 50%'],
  [46.2, 49.2, 'zd_butt', 0, 0.75, '45% 50%'], [49.2, 53, 'zd_f1', 0, 0.6, '50% 50%'],
];
/** лента: до 120 — минуты; дальше 10 делений = 1 год от 2006 */
const TP: [number, number, number][] = [[4.2, 1.6, 0], [6.4, 0.9, 7], [13, 0.8, 19], [17, 1.2, 108], [22.4, 2, 110], [33.8, 0.8, 120], [38.4, 1.8, 180]];
const tape = (t: number) => { let v = 110; for (const [a, d, g] of TP) if (t >= a) v = mx(v, g, io(t, a, d)); return v; };
const TX: [number, number, string[], string?][] = [
  [-0.4, 2.4, ['110-минут.', 'Не болды?']], [2.4, 4.3, ['Финал. Соңғы матч.', 'Соңғы қимыл']], [4.3, 6.3, ['Лентаны басына', 'қайтарайық']],
  [6.4, 8.4, ['Берлин, 2006.', 'Зидан кетер алдында']], [8.4, 11.2, ['7-минут: финалда', 'паненка соғады!']], [11.2, 13.1, ['Франция — Италия', '1:0']],
  [13.2, 15.2, ['19-минут.', 'Матерацци: 1:1']], [15.2, 17.2, ['Осы есімді', 'есте сақта']],
  [17.4, 20, ['Матерацци Зиданды', 'жейдесінен тартады']], [20, 22.2, ['Сосын артынан', 'бірдеңе айтады']], [22.2, 24.6, ['Зидан кетіп барады…', 'тоқтады']], [24.6, 27.4, ['…және бұрылды!']],
  [27.4, 29.8, ['Бас төреші көрмеді.', 'Құлаққаппен айтты']], [29.8, 31.6, ['Қызыл қағаз!'], RD], [31.6, 33.8, ['Футболшы Зидан', 'осылай кетті']],
  [33.9, 36.6, ['Турнирдің үздігі —', 'бәрібір Зидан!']], [36.6, 39.6, ['Матерацци кейін: «Иә,', 'әпкесін қорладым»']],
  [39.8, 42, ['20 жыл өтті. Зидан —', 'Францияның бапкері']], [42, 44, ['Үйдегі алғашқы', 'қарсыласы — Италия!']], [44, 46.2, ['Тағы 1:1. Тағы', 'қызыл қағаз!']],
  [46.2, 48.6, ['Сен шыдар ма едің,', 'әлде соғар ма едің?']], [48.6, 99, ['Комментке жаз:', 'шыдаймын / соғамын']],
];
export const ZT: React.FC = () => <Stage bg={K}><In /></Stage>;
const In: React.FC = () => { const t = useT(), v = tape(t), U = 118, X0 = 800, CY = 700; const yr = v > 121, cur = yr ? String(2006 + Math.round((v - 120) / 3)) : `${Math.round(v)}′`;
  const tk: React.ReactNode[] = []; for (let i = Math.floor(v) - 8; i <= v + 12; i++) { if (i < 0) continue; const y = CY + (i - v) * U, big = i % (i > 120 ? 3 : 5) === 0, mark = [7, 19, 110].includes(i) || (i >= 120 && i % 15 === 0), lab = i <= 120 ? String(i) : i % 3 === 0 ? String(2006 + (i - 120) / 3) : ''; tk.push(<g key={i} transform={`translate(0 ${y})`}><rect x={0} y={-4} width={big ? 110 : 66} height={8} fill={K} />{[1, 2, 3, 4].map((k) => <rect key={k} x={0} y={k * U / 5 - 2} width={34} height={4} fill={K} />)}{lab && <text x={264} y={26} textAnchor="end" fontFamily={RC} fontWeight={800} fontSize={lab.length > 3 ? 68 : 78} fill={mark ? RD : K}>{lab}</text>}</g>); }
  const l = TX.find(([a, b]) => t >= a && t < b), z0 = 124;
  return <UI><div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: K}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: X0, height: 1330, overflow: 'hidden'}}>{CL.map(([a, b, n, s, r, pos], i) => <Sequence key={i} from={Math.round(a * 30)} durationInFrames={Math.round((b - a) * 30)} layout="none"><OffthreadVideo muted src={staticFile(`z/${n}.mp4`)} startFrom={Math.round(s * 30)} playbackRate={r} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} /></Sequence>)}</div>
    <svg width={280} height={1920} style={{position: 'absolute', left: X0, top: 0}}><rect width={280} height={1920} fill={Y} />{tk}<rect x={0} y={0} width={8} height={1920} fill={K} /></svg>
    <svg width={1080} height={1920} style={{position: 'absolute'}}><path d={`M${X0 - 70} ${CY - 46}L${X0 + 6} ${CY}L${X0 - 70} ${CY + 46}Z`} fill={RD} /><rect x={X0} y={CY - 5} width={280} height={10} fill={RD} opacity={0.85} /></svg>
    <div style={{position: 'absolute', left: 48, top: 130, fontFamily: RC, fontWeight: 900, fontSize: 190, lineHeight: '190px', color: '#fff', WebkitTextStroke: `16px ${K}`, paintOrder: 'stroke fill'}}>{cur}</div>
    <div style={{position: 'absolute', left: 0, top: 1240, width: 1080, height: 680, background: l && l[3] === RD ? RD : '#f4f4f0', clipPath: 'polygon(0 6%,100% 0,100% 100%,0 100%)'}} />
    {l && (() => { const [a, , L, c] = l, z = Math.min(z0, Math.floor(z0 * 960 / Math.max(...L.map((s) => measureText({text: s, fontFamily: RC, fontWeight: '900', fontSize: z0}).width)))); return <div style={{position: 'absolute', left: 60, top: 1330}}>{L.map((s, i) => { const p = out(t, a + i * 0.16, 0.22); return <div key={i} style={{overflow: 'hidden', height: z * 1.2}}><div style={{fontFamily: RC, fontWeight: 900, fontSize: z, lineHeight: `${z * 1.2}px`, whiteSpace: 'nowrap', color: c === RD ? '#fff' : K, transform: `translateY(${(1 - p) * 105}%)`}}>{s}</div></div>; })}</div>; })()}
  </div></UI>; };
