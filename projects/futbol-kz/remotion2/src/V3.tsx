// f3 «Пенальду ма?»: камера за воротами, 56 настоящих ударов (StatsBomb) прилетают в свои точки
import React from 'react';
import * as THREE from 'three';
import G from './goals3d.json';
import {at, Ball, Cam, clamp, Flash, Gl, Goal, kick, Kin, mix, ramp, Stadium, Stage, Subs, UI, useT, lines} from './k';

const pens = G.filter((g) => g.p), open = G.filter((g) => !g.p); const Pz = 10.06;
const path = (g: (typeof G)[number]) => new THREE.QuadraticBezierCurve3(new THREE.Vector3(g.x, 0.15, g.p ? Pz : g.d), new THREE.Vector3((g.x + g.ex) / 2 + (g.p ? 0 : g.x * 0.12), Math.max(g.ez, 0.4) + 0.5 + g.d * 0.075, (g.p ? Pz : g.d) * 0.45), new THREE.Vector3(g.ex, Math.max(0.12, g.ez), 0));
const PC = [...pens, ...open].map(path); const PT = PC.map((c, i) => new THREE.TubeGeometry(c, 36, i < 15 ? 0.022 : 0.035, 6));
export const V3: React.FC = () => {
  const t = useT(), v = 'f3' as const; const red = at(v, 1), yel = at(v, 2), head = at(v, 2, 7), n41 = at(v, 2, 8), sub = at(v, 3), left = at(v, 3, 5), fin = at(v, 4), D = lines(v)[4].at + lines(v)[4].dur + 1;
  const T0 = (i: number) => (i < 15 ? red + 0.1 + i * 0.15 : yel + 0.2 + (i - 15) * 0.088); const DU = (i: number) => (i < 15 ? 0.42 : 0.62);
  const drone = ramp(t, yel + 1.1, yel + 2.6) - ramp(t, fin - 0.5, fin + 0.3); const s1 = 0.02, s2 = at(v, 0, 4) - 0.45, s3 = D - 0.62; const back = [0.6 * Math.sin(t * 0.7), 1.75, -9.6];
  const solo = [[s1, 0.9, 1.5], [s2, -1.6, 1.9], [s3, 0.2, 1.62]]; const cur = solo.find(([a]) => t >= a && t < a + 1.1); const pp = cur ? clamp((t - cur[0]) / 0.5) : 0;
  const hits = [...solo.map(([a, x, y]) => ({t: a + 0.5, x, y, k: 1.9})), ...PC.map((_, i) => ({t: T0(i) + DU(i), x: [...pens, ...open][i].ex, y: [...pens, ...open][i].ez, k: 0.35}))]; const sh = solo.reduce((a, [q]) => a + kick(t, q + 0.5, 0.4), 0) * 0.16;
  const out = ramp(t, sub + 0.8, left); const total = Math.round(992 - 186 * out);
  const cam = mix(back, [9 * Math.sin(t * 0.25), 17, -10.5], drone), look = mix([0, 2.7, 4], [0, 0, 9.5], drone);
  return <Stage><Gl><Cam p={[cam[0] + sh * Math.sin(t * 90), cam[1] + sh * Math.cos(t * 70), cam[2]]} look={look} fov={66 - drone * 8} /><Stadium flashes={1.6} fog={170} /><Goal t={t} hits={hits} net={0.5} />
    {cur && <Ball p={[cur[1] * pp, 0.2 + (cur[2] - 0.2) * pp + Math.sin(pp * Math.PI) * 0.8, 20 - 21.2 * pp - (pp === 1 ? 0 : 0)]} rot={[t * 16, 0.5, 0]} />}
    {PC.map((c, i) => { const q = (t - T0(i)) / DU(i); if (q <= 0) return null; const isP = i < 15; const gone = isP ? out : 0; if (gone >= 1) return null; const col = isP ? '#ff2f58' : '#ffe100'; const e = clamp(q); const p = c.getPoint(e); PT[i].setDrawRange(0, Math.floor(e * 36) * 36);
      return <group key={i} position={[0, -gone * 3, 0]}><mesh geometry={PT[i]}><meshBasicMaterial color={col} transparent opacity={(isP ? 0.8 : 0.75) * (1 - gone)} fog={false} /></mesh><Ball p={[p.x, p.y, p.z - (q > 1 ? 0.1 : 0)]} r={0.13} color={col} glow={0.55} rot={[t * (q < 1 ? 14 : 0), i, 0]} />{(!isP || i === 0) && <mesh position={[isP ? 0 : open[i - 15].x, 0.03, isP ? Pz : open[i - 15].d]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.28, 0.42 + (1 - e) * 1.2, 28]} /><meshBasicMaterial color={col} fog={false} transparent opacity={1 - gone} /></mesh>}</group>; })}</Gl>
    <Flash t0={s1 + 0.5} d={0.2} a={0.5} /><Flash t0={D - 0.12} d={0.4} a={0.9} />
    <UI><Kin text="ПЕНАЛЬДУ?" t0={-0.14} t1={at(v, 0, 4) - 0.05} y={170} max={250} mode="slam" /><Kin text="ӨЗІҢ КӨР" t0={at(v, 0, 8)} t1={red - 0.05} y={170} max={250} color="#FFE100" />
      <Kin text="ПЕНАЛЬТИ" t0={red} t1={yel - 0.05} y={150} max={150} color="#ff5878" /><Kin text={String(Math.min(15, Math.max(0, Math.floor((t - red - 0.1 - 0.42) / 0.15) + 1)))} t0={red + 0.1} t1={yel - 0.05} y={300} max={330} mode="rise" />
      <Kin text={t < head ? 'ОЙЫННАН' : 'БАС'} t0={yel + 0.9} t1={sub - 0.05} y={150} max={150} color="#FFE100" /><Kin text={String(Math.min(41, Math.max(0, Math.floor((t - yel - 0.2 - 0.62) / 0.088) + 1)))} t0={yel + 0.9} t1={sub - 0.05} y={300} max={330} mode="rise" />
      <Kin text="− 186 ПЕНАЛЬТИ" t0={at(v, 3, 1)} t1={fin - 0.1} y={150} max={150} color="#ff5878" /><Kin text={String(total)} t0={sub + 0.1} t1={fin - 0.1} y={300} max={360} mode="slam" /><Kin text="ЕНДІ ШЕ?" t0={fin} y={170} max={270} color="#FFE100" mode="slam" />
      <Subs v={v} hot="#FFE100" /></UI><div style={{position: 'absolute', left: 40, bottom: 26, fontFamily: 'Onest', fontWeight: 600, fontSize: 17, color: '#ffffffaa'}}>Дерек: StatsBomb Open Data, 56 гол</div></Stage>;
};
