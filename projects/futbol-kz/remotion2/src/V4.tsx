// f4 «Ресми ме?»: башни голов, товарищеские матчи вылетают, башня Роналду стоит
import React from 'react';
import * as THREE from 'three';
import {staticFile} from 'remotion';
import {at, Ball, Cam, Flash, Gl, kick, Kin, Label, mix, ramp, Stage, Subs, UI, useT, useTex} from './k';

const H = 0.23, R = (i: number, k: number) => Math.abs(Math.sin(i * 12.98 + k * 78.2) * 43758) % 1;
const Tower: React.FC<{x: number; n: number; keep: number; c: string; warn: number; boom: number; t: number; shake?: number}> = ({x, n, keep, c, warn, boom, t, shake = 0}) => {
  const g = React.useMemo(() => new THREE.BoxGeometry(2.3, H * 0.86, 1.8), []);
  return <>{Array.from({length: n}, (_, i) => { const b = i >= keep, q = b ? t - boom - (n - i) * 0.012 : 0; let p: [number, number, number] = [x + Math.sin(t * 80 + i * 0.4) * shake * (i / n), (i + 0.5) * H, 0], r: [number, number, number] = [0, R(i, 1) * 0.1 - 0.05, 0];
    if (q > 0) { p = [x + (R(i, 2) - 0.5) * 13 * q, p[1] + (2 + R(i, 3) * 6) * q - 11 * q * q, (R(i, 4) * 9 - 1) * q]; r = [q * 8 * R(i, 5), q * 6, q * 9 * (R(i, 6) - 0.5)]; if (p[1] < -4) return null; }
    return <mesh key={i} geometry={g} position={p} rotation={r}><meshStandardMaterial color={b && warn > 0 ? '#ff2b48' : i % 5 === 4 ? '#ffffff' : c} emissive={b && warn > 0 ? '#ff1030' : '#000'} emissiveIntensity={warn * (0.4 + 0.4 * Math.sin(t * 16))} roughness={0.4} /></mesh>; })}</>;
};
export const V4: React.FC = () => {
  const t = useT(), v = 'f4' as const; const warn = at(v, 0, 6), b1 = at(v, 1) + 0.05, b2 = at(v, 1, 4), ro = at(v, 2), chk = at(v, 2, 2), n9 = at(v, 3), hold = at(v, 3, 4), fin = at(v, 4), mil = at(v, 4, 1); const tx = useTex([staticFile('img/c29.png')]);
  const w = ramp(t, warn, warn + 0.2); const down = (a: number, from: number, to: number) => Math.round(from - (from - to) * ramp(t, a, a + 0.9)); const sk = ramp(t, chk, chk + 0.2) * (1 - ramp(t, hold, hold + 0.3)) * 0.07;
  let P = mix([-6, 1.2, 9], [0.4, 9.5, 36], ramp(t, 0, 1.5)), L = mix([-3.4, 8, 0], [0, 11.2, 0], ramp(t, 0, 1.5)); P = mix(P, [4.4, 2.6, 15], ramp(t, ro - 0.2, ro + 0.9)); L = mix(L, [2.6, 5.4, 0], ramp(t, ro - 0.2, ro + 0.9)); P = mix(P, [2.9 + (t - n9) * 0.3, 10.6, 17], ramp(t, n9 - 0.1, n9 + 1)); L = mix(L, [2.9, 10.4, 0], ramp(t, n9 - 0.1, n9 + 1)); P = mix(P, [0, 6, 36], ramp(t, fin - 0.2, fin + 1.2)); L = mix(L, [0, 10.6, 0], ramp(t, fin - 0.2, fin + 1.2));
  const jolt = (kick(t, b1, 0.6) + kick(t, b2, 0.6)) * 0.25;
  return <Stage>{tx && <Gl><Cam p={[P[0] + Math.sin(t * 90) * jolt, P[1] + Math.cos(t * 75) * jolt, P[2]]} look={L} fov={42} /><color attach="background" args={['#d8dde6']} /><fog attach="fog" args={['#d8dde6', 26, 70]} /><hemisphereLight args={['#fff', '#9aa6bd', 2]} /><directionalLight position={[8, 18, 14]} intensity={2.6} /><directionalLight position={[-12, 6, 6]} intensity={0.8} color="#a9c4ff" />
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#c3cad6" /></mesh>
    <Tower x={-3.7} n={64} keep={39} c="#0f9d58" warn={w} boom={b1} t={t} /><Tower x={0} n={51} keep={37} c="#f08a24" warn={w} boom={b2} t={t} /><Tower x={3.7} n={50} keep={50} c="#d0102e" warn={0} boom={99} t={t} shake={sk} />
    {([[-3.7, 'ПЕЛЕ', String(t < b1 ? 1279 : down(b1, 1279, 778)), t < b1 ? 64 : 39], [0, 'РОМАРИО', t < b2 ? '1000+' : String(down(b2, 1002, 745)), t < b2 ? 51 : 37], [3.7, 'РОНАЛДУ', '992', 50]] as [number, string, string, number][]).map(([x, a, n, h]) => <React.Fragment key={a}><Label text={a} p={[x, 0.42, 1.15]} h={0.8} bg="#11141c" /><Label text={n} p={[x, h * H + 1.0, 0.3]} h={1.7} color="#11141c" /></React.Fragment>)}
    {t > ro - 0.1 && t < n9 + 0.5 && <mesh position={[3.7, ((t - ro) * 6.5) % 11.5, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.65, 2.0, 48]} /><meshBasicMaterial color="#00c2ff" side={THREE.DoubleSide} fog={false} /></mesh>}
    {t > fin && <><Ball p={[3.7, 50 * H + 2.3 + Math.abs(Math.sin(t * 4)) * 0.35, 0]} r={0.6} rot={[t, t * 2, 0]} /><mesh position={[0, 51 * H, -1]}><planeGeometry args={[60 * ramp(t, mil, mil + 0.5), 0.09]} /><meshBasicMaterial color="#d0102e" fog={false} /></mesh><Label text="1000" p={[-2.4, 51 * H + 1.2, -0.9]} h={2.1} color="#d0102e" o={ramp(t, mil, mil + 0.2)} /></>}
    {t > ro - 0.2 && <mesh position={[1.75 + (1 - ramp(t, ro - 0.1, ro + 0.5, 0, 1, 'out')) * -9, 2.3, 2.0]}><planeGeometry args={[3.0, 4.64]} /><meshBasicMaterial map={tx[0]} transparent toneMapped={false} fog={false} /></mesh>}</Gl>}
    <Flash t0={b1} c="#ff2b48" d={0.3} a={0.55} /><Flash t0={b2} c="#ff2b48" d={0.3} a={0.55} /><UI><Kin text="1000 ГОЛ?" t0={0.05} t1={warn - 0.05} y={140} max={230} color="#d0102e" mode="slam" style={{textShadow: 'none'}} /><Kin text="ЖОЛДАСТЫҚ −" t0={warn + 0.05} t1={ro - 0.1} y={150} max={190} color="#d0102e" mode="flip" style={{textShadow: 'none'}} /><Kin text="ТЕКСЕРУ" t0={ro + 0.2} t1={n9 - 0.05} y={150} max={220} color="#0077c8" mode="wide" style={{textShadow: 'none'}} /><Kin text="ТҰР!" t0={hold} t1={fin - 0.05} y={150} max={300} color="#d0102e" mode="slam" style={{textShadow: 'none'}} /><Kin text="ЕҢ БИІК ШЫҢ" t0={at(v, 4, 5)} y={150} max={210} color="#11141c" mode="slam" style={{textShadow: 'none'}} /><Subs v={v} hot="#FFE100" /></UI></Stage>;
};
