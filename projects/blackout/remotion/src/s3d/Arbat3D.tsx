// Проба 3D-мира: Арбат и ЦУМ в настоящем 3D (three.js) — лунный свет и тени, рельеф гор по DEM Copernicus.
// Карта: © OpenStreetMap contributors. Рельеф: Copernicus DEM GLO-30 © DLR e.V., © Airbus (ESA/EU).
import React, { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import '../fonts';
import { Label } from '../s2/ReelA';
import { ease, lerp } from '../s2/kit';
import { build, gH, MOON, FOG, Dem } from './build';

export type Cam3 = { x: number; z: number; h: number; yaw: number; pitch: number; f: number };
type Shot = { id: string; d: number; n: string; cam: (t: number) => Cam3 };
const AW = -Math.PI / 2;
export const S3SHOTS: Shot[] = [
  { id: 'arbat', d: 3, n: '3D: Арбат', cam: t => ({ x: lerp(62, 52, ease(t, 0, 3)), z: lerp(1.2, .3, ease(t, 0, 3)), h: 1.65, yaw: AW - .095, pitch: -.04, f: 900 }) },
  { id: 'cum', d: 3, n: '3D: ЦУМ с Арбата', cam: t => ({ x: lerp(-168, -176, ease(t, 0, 3)), z: -27, h: 1.65, yaw: -.55, pitch: -.24, f: 700 }) },
  { id: 'up', d: 3, n: '3D: над Арбатом к горам', cam: t => ({ x: lerp(10, 4, ease(t, 0, 3)), z: lerp(40, 34, ease(t, 0, 3)), h: 46, yaw: Math.PI - .12, pitch: .06, f: 1250 }) },
];
export const S3_FRAMES = S3SHOTS.reduce((a, s) => a + s.d, 0) * 30;

let DEM: Dem | null = null; let CITY: ReturnType<typeof build> | null = null;
const useCity = () => { const [ok, setOk] = useState(!!CITY); const [h] = useState(() => (CITY ? 0 : delayRender('dem')));
  useEffect(() => { if (CITY) return; (async () => { const buf = await (await fetch(staticFile('s3d/dem-arbat.bin'))).arrayBuffer();
    DEM = { a: new Int16Array(buf), x0: -30000, z0: -42000, step: 150, nx: 401, nz: 361, h0: 785.87 };
    await Promise.all(['800 64px Inter', '900 200px Inter'].map(f => document.fonts.load(f))); CITY = build(DEM); setOk(true); continueRender(h); })(); }, [h]);
  return ok ? CITY : null; };

const Rig: React.FC<{ c: Cam3; light: THREE.DirectionalLight }> = ({ c, light }) => { const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera; const y = gH(c.x, c.z) + c.h;
  cam.position.set(c.x, y, -c.z); cam.rotation.set(-c.pitch, -c.yaw, 0, 'YXZ'); cam.fov = 2 * Math.atan(960 / c.f) * 180 / Math.PI; cam.near = .3; cam.far = 80000; cam.updateProjectionMatrix();
  // тени луны — в коробке вокруг того, куда смотрит камера
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); const tx = c.x + fx * 70, tz = c.z + fz * 70; light.target.position.set(tx, gH(tx, tz), -tz); light.target.updateMatrixWorld();
  light.position.set(tx + MOON.x * 400, gH(tx, tz) + MOON.y * 400, -tz + MOON.z * 400); return null; };

const One: React.FC<{ s: Shot; i: number }> = ({ s, i }) => { const f = useCurrentFrame(); const t = f / 30; const { width, height } = useVideoConfig(); const city = useCity();
  const light = useMemo(() => { const l = new THREE.DirectionalLight('#b8c6ff', 3.2); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); const sc = l.shadow.camera as THREE.OrthographicCamera;
    sc.left = -140; sc.right = 140; sc.top = 140; sc.bottom = -140; sc.near = 10; sc.far = 1200; l.shadow.bias = -.0004; l.shadow.normalBias = .04; return l; }, []);
  return (<AbsoluteFill style={{ background: '#04060c' }}>
    {city && <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, logarithmicDepthBuffer: true }} onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.2; gl.shadowMap.type = THREE.PCFShadowMap; }}>
      <fogExp2 attach="fog" args={[FOG, .0011]} />
      <hemisphereLight args={['#64729a', '#2a2420', 1.7]} />
      <ambientLight args={['#2a3350', .35]} />
      <primitive object={light} /><primitive object={light.target} />
      <primitive object={city.root} />
      <Rig c={s.cam(t)} light={light} />
    </ThreeCanvas>}
    {/* виньетка и лёгкое зерно — как в серии */}
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(2,4,12,.55) 100%)' }} />
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${width / 1080})`, transformOrigin: '0 0', width: 1080, height: 1920 }}><Label n={i + 1} txt={s.n} /></div>
  </AbsoluteFill>); };
export const Arbat3D: React.FC = () => { let a = 0;
  return (<AbsoluteFill style={{ background: '#000' }}>{S3SHOTS.map((s, i) => { const from = a * 30; a += s.d; return <Sequence key={s.id} from={from} durationInFrames={s.d * 30}><One s={s} i={i} /></Sequence>; })}</AbsoluteFill>); };
