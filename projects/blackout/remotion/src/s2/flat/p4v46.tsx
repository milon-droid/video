// с.2 ч.4 v46 (2026-12-22) — финал в движении: принятые кадры раскадровки (p4v45, F01–F11) по таймлайну серии.
// Плач, бег, разговор и гудок — прежние планы p4v42. Причина аварии — импульс: на F09 приборы гаснут в кадре, дальше педаль не держит.
import React from 'react';
import { ShotP } from '../common2';
import { ease, lerp, clamp, Cam } from '../kit';
import { Shot, vo, TxBack } from './v24';
import { BekaAns, Defs, Glow } from './p4v42';
import { F01, F02, F03, F04, F05, F06, F07, F08, F09, F10, F11, Lights, Road45 } from './p4v45';

// город под луной: медленный наезд, четверо выходят на зебру
export const City46: React.FC<ShotP> = ({ t, T, dur }) => <F01 t={t} T={T} p={t / dur} />;
// такси: тормозит → водитель орёт → ответ Беки
export const Cross46: React.FC<ShotP> = ({ t, T }) => { const m1 = vo('m1', T, t), b3 = vo('b3', T, t);
  if (t < m1 - .05) return <F02 t={t} T={T} p={clamp(t / (m1 - .1))} />;
  if (t < b3 - .05) return <F03 t={t} T={T} p={(t - m1) / (b3 - m1)} />;
  return <BekaAns t={t} T={T} t0={b3} bg={<TxBack t={t} cam={{ x: 120, z: 1.5, y: 380 }} />} />; };
// «не она» → пробка: сигналят, наши бегут по проходу, камера поднимается
export const Taxi46: React.FC<ShotP> = ({ t, T, dur }) => { const h1 = vo('hk1', T, t) - .15; if (t < h1) return <F04 t={t} T={T} p={t / h1} />; return <F05 t={t} T={T} p={ease(t, h1 - .6, dur + .4)} />; };
// КамАЗ: полсекунды темноты и тишины → фары растут → он один во весь кадр
export const TR_CUT = 2.15;
export const Truck46: React.FC<ShotP> = ({ t, T, dur }) => t < TR_CUT ? <F06 t={t} T={T} p={clamp((t - .45) / (TR_CUT - .45))} lit={t < .4 ? 0 : 1} /> : <F07 t={t} T={T} p={(t - TR_CUT) / (dur - TR_CUT)} />;
// кабина: приборы гаснут (импульс) → тормоз в пол, дважды → игрушку швыряет → глаза
export const CB = [0, 1.45, 2.6, 3.4];
export const Cab46: React.FC<ShotP> = ({ t, T, dur }) => { const i = CB.reduce((a, b, j) => t >= b ? j : a, 0); const e = CB[i + 1] ?? dur, lt = t - CB[i], p = lt / (e - CB[i]);
  return i === 0 ? <F09 t={lt} T={T} p={p} /> : i === 1 ? <F11 t={lt} T={T} p={1} /> : i === 2 ? <F08 t={lt} T={T} p={p} /> : <F10 t={lt} T={T} p={p} />; };
// глазами КамАЗа: все пятеро в пятне фар, расстояние съедается; свет заливает кадр
export const Pov46: React.FC<ShotP> = ({ t, T, dur }) => { const k = clamp(t / dur), w = k * k; const c: Cam = { x: 0, y: lerp(-215, -170, w), z: lerp(2650, 3330, w), f: 1300, cx: 540, cy: 760 }; const a = 5 + 16 * w;
  return <Shot t={t} id="pv46" hh={0} sh={[Math.sin(t * 57) * a, Math.cos(t * 49) * a]}><Defs /><Lights /><Road45 c={c} t={t} T={T} lit={1} id="pv" />
    {[-1, 1].map(d => <Glow key={d} id={'pv46' + (d + 1)} x={540 + d * 430} y={1960} r={lerp(560, 1250, w)} c="#fff0cc" o={lerp(.35, .9, w)} />)}<rect x={-80} y={-80} width={1240} height={2080} fill="#fff1cf" opacity={.75 * ease(t, dur - .3, dur)} style={{ mixBlendMode: 'screen' } as any} /></Shot>; };
