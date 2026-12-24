// f5 «Сегіз доп»: восемь мячей на ночном поле, в каждом выпуске один улетает
import React from 'react';
import {at, Ball, Cam, end, Flash, Gl, Goal, Grain, kick, Kin, Label, mix, Photo, ramp, Stadium, Stage, Subs, UI, useT} from './k';

const X = (i: number) => -1.21 + i * 0.345;
export const V5: React.FC = () => {
  const t = useT(), v = 'f5' as const; const l1 = at(v, 1), sg = at(v, 1, 4), l2 = at(v, 2), n53 = at(v, 2, 4), tempo = at(v, 2, 8), mar = at(v, 2, 10), l3 = at(v, 3), dt = at(v, 3, 2), q1 = at(v, 3, 5), kk = end(v, 3) + 0.1, hit = kk + 0.6;
  const land = (i: number) => -0.3 + i * 0.16; const y = (i: number) => { const q = t - land(i); return q < 0 ? 0.11 + -q * 14 : 0.11 + Math.abs(Math.sin(Math.min(q, 0.75) * 12.6)) * 0.35 * Math.exp(-q * 5); };
  const p = Math.min(1, Math.max(0, (t - kk) / 0.6)); const sh = Array.from({length: 8}, (_, i) => kick(t, land(i), 0.12)).reduce((a, b) => a + b, 0) * 0.02;
  let P = mix([-1.9, 0.3, 12.6], [0, 0.95, 15.9], ramp(t, 0, 2.4)), L = mix([-0.6, 0.2, 10.4], [0, 0.55, 8], ramp(t, 0, 2.4)); const d = ramp(t, l1, l2 - 0.2, 0, 1, 'lin'); P = mix(P, [-1.7 + d * 3, 0.3, 12.1], ramp(t, l1 - 0.2, l1 + 0.4)); L = mix(L, [-1.1 + d * 2.3, 0.2, 10.4], ramp(t, l1 - 0.2, l1 + 0.4)); if (t > tempo) { P = mix([5, 4.2, 17], [0, 1.6, 15.8], ramp(t, tempo, l3)); L = [0, 0.35, 9]; } P = mix(P, [-1.9, 0.42, 13.2], ramp(t, q1 - 0.4, q1 + 0.6)); L = mix(L, [-0.75, 0.3, 7], ramp(t, q1 - 0.4, q1 + 0.6));
  return <Stage>{t >= l2 && t < tempo ? <Photo n={t < n53 ? 'c11' : 'c4'} zoom={(t < n53 ? 1.2 : 1.45) + (t - l2) * 0.05} fx={0.45} fy={0.85} cx={0.05 - (t - l2) * 0.03} bg={0.55} light={(t - l2) * 0.6} split={kick(t, n53) * 0.03} /> :
    <Gl><Cam p={[P[0], P[1] + Math.sin(t * 90) * sh, P[2]]} look={L} fov={46} /><Stadium power={0.35 + 0.65 * ramp(t, 0, 1.4)} flashes={1.8} /><Goal t={t} hits={[{t: hit, x: 1.7, y: 1.7, k: 1.4}]} />
      {Array.from({length: 8}, (_, i) => { const g = i === 7; const b = i === 0 && t > kk ? [X(0) + (1.7 - X(0)) * p, 0.11 + 1.6 * p + Math.sin(p * Math.PI) * 0.5 - Math.max(0, t - hit) ** 2 * 5, 10.4 - 11 * p] : [X(i), y(i), 10.4]; return <React.Fragment key={i}><Ball p={b} rot={[t > kk && i === 0 ? -t * 15 : -0.3, i * 1.3, 0]} color={g ? '#ffc21a' : '#fff'} glow={g ? 0.35 : 0.05} />{t > land(i) + 0.1 && !(i === 0 && t > kk) && <Label text={String(993 + i)} p={[X(i), 0.36, 10.4]} h={0.13} color={g ? '#ffd21f' : '#fff'} />}</React.Fragment>; })}</Gl>}
    <Flash t0={l2} d={0.2} a={0.6} /><Flash t0={n53} d={0.2} a={0.6} /><Flash t0={tempo} d={0.2} a={0.5} /><Flash t0={hit} d={0.25} a={0.5} /><Grain o={0.08} />
    <UI><Kin text="8 ДОП" t0={0.85} t1={l1 - 0.05} y={150} max={360} color="#FFD21F" mode="slam" /><Kin text="→ 1000" t0={l1 + 0.8} t1={sg - 0.05} y={170} max={280} /><Kin text="8 ГОЛ" t0={sg} t1={l2 - 0.05} y={150} max={360} color="#FFD21F" mode="slam" />
      <Kin text="16 АЙ" t0={l2 + 0.5} t1={n53 - 0.04} y={1010} max={330} mode="flip" /><Kin text="53 ГОЛ" t0={n53} t1={tempo - 0.05} y={1010} max={370} color="#FFD21F" mode="slam" /><Kin text="НАУРЫЗ?" t0={mar} t1={l3 - 0.05} y={160} max={300} color="#7dffb0" mode="slam" />
      <Kin text="27.12" t0={dt} t1={q1 - 0.05} y={140} max={360} mode="slam" /><Kin text="ӘЛ-ВАСЛ" t0={dt + 0.35} t1={q1 - 0.05} y={530} max={170} color="#FFD21F" /><Kin text="993 — КІМГЕ?" t0={q1 + 0.3} y={160} max={250} color="#FFD21F" mode="flip" /><Subs v={v} hot="#FFD21F" /></UI></Stage>;
};
