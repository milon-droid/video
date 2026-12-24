// f2 «Мың доп»: 992 мяча с настоящей физикой в стеклянной витрине
import React from 'react';
import * as THREE from 'three';
import {cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {at, ballTex, Cam, clamp, FONT, Gl, kick, Kin, mix, ramp, Stage, Subs, UI, useT} from './k';

const N = 992, CL: [number, string][] = [[5, '#1fd06a'], [145, '#ff2036'], [450, '#ffffff'], [101, '#7f8aa0'], [145, '#ffd21f'], [146, '#ff7a1c']];
const useBalls = () => {
  const [d, set] = React.useState<Int16Array | null>(null); const [h] = React.useState(() => delayRender('физика'));
  React.useEffect(() => { fetch(staticFile('balls.bin')).then((r) => r.arrayBuffer()).then((b) => { set(new Int16Array(b)); }).catch(cancelRender); }, []); React.useEffect(() => { if (d) continueRender(h); }, [d, h]);
  return d;
};
const Pile: React.FC<{hl: number; d: Int16Array}> = ({hl, d}) => {
  const f = useCurrentFrame();
  const ref = React.useMemo(() => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 18, 13), new THREE.MeshStandardMaterial({map: ballTex(), roughness: 0.35}), N); m.frustumCulled = false; const c = new THREE.Color(); for (let i = 0; i < N; i++) m.setColorAt(i, c.set('#fff')); return m; }, []);
  const F = Math.min(d.length / N / 7 - 1, f), M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), o1 = new THREE.Vector3(1, 1, 1), c = new THREE.Color(); let k = 0, left = CL[0][0];
  for (let i = 0; i < N; i++) { if (i >= left) { k++; left += CL[k][0]; } const o = (F * N + i) * 7; p.set(d[o] / 1000, d[o + 1] / 1000, d[o + 2] / 1000); q.set(d[o + 3], d[o + 4], d[o + 5], d[o + 6]).normalize(); M.compose(p, q, o1); ref.setMatrixAt(i, M); c.set(CL[k][1]); if (k !== 2) c.multiplyScalar(1 - 0.82 * hl); const ao = 0.55 + 0.45 * clamp((Math.abs(p.z) - 0.2) / 0.9); c.multiplyScalar(ao); ref.setColorAt(i, c); }
  ref.instanceMatrix.needsUpdate = true; ref.instanceColor!.needsUpdate = true; return <primitive object={ref} />;
};
export const V2: React.FC = () => {
  const t = useT(); const d3 = useBalls(); const real = at('f2', 1), yr = at('f2', 2), up = at('f2', 3), eight = at('f2', 3, 4);
  const hl = ramp(t, real + 0.3, real + 0.7) * (1 - ramp(t, yr - 0.2, yr + 0.2)); const TOP = 12.05;
  const a = ramp(t, 0, 4.6), b = ramp(t, real - 0.3, real + 1.1), c = ramp(t, yr - 0.2, yr + 1.2), d = ramp(t, up, eight);
  let P = mix([1.4, 1.2, 7.5], [0, 6.2, 22], a), L = mix([0, 3.2, 0], [0, 6, 0], a); P = mix(P, [-4.5, 5, 13], b); L = mix(L, [0, 5.4, 0], b); P = mix(P, [2.6 - (t - yr) * 0.5, 2 + (t - yr) * 1.6, 6.4], c); L = mix(L, [0, 2.4 + (t - yr) * 1.6, 0], c); P = mix(P, [0, TOP + 3.4, 13], d); L = mix(L, [0, TOP - 0.6, 0], d);
  const n = Math.min(992, Math.floor(clamp((t * 60 + 84) / 361) * 992)); const sh = kick(t, 0.05, 1.2) * 0.12;
  return <Stage>{d3 && <Gl><Cam p={[P[0] + Math.sin(t * 60) * sh, P[1] + Math.cos(t * 47) * sh, P[2]]} look={L} fov={42} /><color attach="background" args={['#0a0d1c']} /><fog attach="fog" args={['#0a0d1c', 16, 60]} />
    <hemisphereLight args={['#dfe8ff', '#20243a', 1.3]} /><directionalLight position={[6, 14, 12]} intensity={2.6} /><directionalLight position={[-9, 6, 5]} intensity={1.2} color="#7fa2ff" />
    <Pile hl={hl} d={d3} /><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><circleGeometry args={[14, 48]} /><meshStandardMaterial color="#1a2140" roughness={0.6} /></mesh>
    {[[3.05, 1.5], [-3.05, 1.5], [3.05, -1.5], [-3.05, -1.5]].map(([x, z], i) => <mesh key={i} position={[x, 6.6, z]}><boxGeometry args={[0.07, 13.2, 0.07]} /><meshBasicMaterial color="#8fb4ff" /></mesh>)}{[0, 13.2].flatMap((y) => [[0, y, 1.5, 6.1, 0.07], [0, y, -1.5, 6.1, 0.07], [3.05, y, 0, 0.07, 3], [-3.05, y, 0, 0.07, 3]]).map(([x, y, z, w, dd], i) => <mesh key={i} position={[x, y, z]}><boxGeometry args={[w, 0.07, dd]} /><meshBasicMaterial color="#8fb4ff" /></mesh>)}
    <mesh position={[0, 6.6, 1.5]}><planeGeometry args={[6.1, 13.2]} /><meshBasicMaterial color="#9fc0ff" transparent opacity={0.05} depthWrite={false} /></mesh>
    {t > up && Array.from({length: 8}, (_, i) => { const s = ramp(t, eight + i * 0.09, eight + 0.25 + i * 0.09, 0, 1, 'out'); return s > 0 && <mesh key={i} position={[-1.95 + (i % 4) * 1.3, TOP + 0.5 + Math.floor(i / 4) * 1.05 + Math.sin(t * 3 + i) * 0.06, 0.6]} scale={s} rotation={[0.4, t + i, 0]}><icosahedronGeometry args={[0.42, 1]} /><meshBasicMaterial color="#ff2e63" wireframe /></mesh>; })}</Gl>}
    <UI><div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#0a0d1ce6 4%,transparent 24%,transparent 68%,#0a0d1ccc 88%)'}} />
      <Kin text={String(n)} t0={-1} t1={real - 0.1} y={150} max={330} font={FONT.os} mode="rise" /><Kin text="ГОЛ" t0={0.1} t1={real - 0.1} y={500} max={110} color="#FFE100" mode="wide" />
      <Kin text="РЕАЛ" t0={real + 0.5} t1={yr - 0.05} y={150} max={210} mode="slam" /><Kin text="450" t0={at('f2', 1, 3)} t1={yr - 0.05} y={360} max={300} color="#FFE100" mode="slam" />
      <Kin text="40 ГОЛ" t0={at('f2', 2, 3)} t1={up - 0.05} y={150} max={240} mode="flip" /><Kin text="× 25 ЖЫЛ" t0={at('f2', 2, 5)} t1={up - 0.05} y={410} max={240} color="#FFE100" mode="flip" />
      <Kin text="8 ДОП ЖОҚ" t0={eight} y={170} max={260} color="#ff5a83" mode="slam" /><Subs v="f2" /></UI></Stage>;
};
