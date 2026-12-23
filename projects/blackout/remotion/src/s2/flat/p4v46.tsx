// с.2 ч.4 v46 (2026-12-22) — финал в движении: принятые кадры раскадровки (p4v45, F01–F11) по таймлайну серии.
// Плач, бег, разговор и гудок — прежние планы p4v42. Причина аварии — импульс: на F09 приборы гаснут в кадре, дальше педаль не держит.
import { NazBg } from './real';
import React from 'react';
import { ShotP } from '../common2';
import { Who } from '../../s1/rig';
import { ease, lerp, clamp, Cam } from '../kit';
import { Shot, vo, TxBack } from './v24';
import { BekaAns, Defs, Glow } from './p4v42';
import { F02, F03, Lights, Road45 } from './p4v45';

// такси: тормозит → водитель орёт → ответ Беки
export const Cross46: React.FC<ShotP> = ({ t, T }) => { const m1 = vo('m1', T, t), b3 = vo('b3', T, t);
  if (t < m1 - .05) return <F02 t={t} T={T} p={clamp(t / (m1 - .1))} />;
  if (t < b3 - .05) return <F03 t={t} T={T} p={(t - m1) / (b3 - m1)} />;
  return <BekaAns t={t} T={T} t0={b3} bg={<NazBg t={t} id="b42bg" v={{ x: 1.2, y: 1.55, z: -16, yaw: -12, f: 1100, cx: 540, cy: 860 }} />} />; };
// глазами КамАЗа: все пятеро в пятне фар, расстояние съедается; свет заливает кадр
export const Pov46: React.FC<ShotP & { hide?: Who }> = ({ t, T, dur, hide }) => { const k = clamp(t / dur), w = k * k; const c: Cam = { x: 0, y: lerp(-215, -170, w), z: lerp(3080, 3860, Math.pow(k, 1.25)), f: 1180, cx: 540, cy: 760 }; const a = 5 + 16 * w;
  return <Shot t={t} id="pv46" hh={0} sh={[Math.sin(t * 57) * a, Math.cos(t * 49) * a]}><Defs /><Lights /><Road45 c={c} t={t} T={T} lit={1} id="pv" hide={hide} />
    {[-1, 1].map(d => <Glow key={d} id={'pv46' + (d + 1)} x={540 + d * 430} y={1960} r={lerp(560, 1250, w)} c="#fff0cc" o={lerp(.35, .9, w)} />)}<rect x={-80} y={-80} width={1240} height={2080} fill="#fff1cf" opacity={.75 * ease(t, dur - .3, dur)} style={{ mixBlendMode: 'screen' } as any} /></Shot>; };
