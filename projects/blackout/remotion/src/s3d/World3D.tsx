// 3D-мир серии 2 (three.js): перекрёсток Абая × Байтурсынова и Арбат. Лунный свет и тени, рельеф гор по DEM Copernicus,
// достопримечательности по координатам. Стиль серии — пост-проход: контуры «тушью» по глубине, цветокор, виньетка, зерно.
// Карта: © OpenStreetMap contributors. Рельеф: Copernicus DEM GLO-30 © DLR e.V., © Airbus (ESA/EU).
import React, { useEffect, useMemo, useState } from 'react';
import { AbsoluteFill, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import '../fonts';
import { Label } from '../s2/ReelA';
import { ease, lerp } from '../s2/kit';
import { build } from './build';
import { gH, MOON, FOG, Dem } from './geo';

export type Cam3 = { x: number; z: number; h: number; yaw: number; pitch: number; f: number };
type Shot = { id: string; scene: 'abay' | 'arbat' | 'kbtu' | 'hotel' | 'zenkov'; d: number; n: string; cam: (t: number) => Cam3 };
const AW = -Math.PI / 2;
export const S3SHOTS: Shot[] = [
  // ракурсы «волны» из с.1: КБТУ, «Казахстан», собор — крупно, спереди
  { id: 'kbtu', scene: 'kbtu', d: 3, n: 'КБТУ', cam: t => ({ x: lerp(10, 9, ease(t, 0, 3)), z: lerp(-100, -94, ease(t, 0, 3)), h: 1.65, yaw: -.08, pitch: -.2, f: 760 }) },
  { id: 'kaz', scene: 'hotel', d: 3, n: 'гостиница «Казахстан»', cam: t => ({ x: lerp(-92, -86, ease(t, 0, 3)), z: -2, h: 1.65, yaw: Math.PI / 2, pitch: -.5, f: 660 }) },
  { id: 'zenkov', scene: 'zenkov', d: 3, n: 'Вознесенский собор', cam: t => ({ x: lerp(-64, -58, ease(t, 0, 3)), z: lerp(-54, -48, ease(t, 0, 3)), h: 1.65, yaw: .86, pitch: -.36, f: 700 }) },
  { id: 'south', scene: 'abay', d: 3, n: 'Байтурсынова в гору, к горам', cam: t => ({ x: lerp(2.6, 3.4, ease(t, 0, 3)), z: lerp(-30, -42, ease(t, 0, 3)), h: 1.65, yaw: Math.PI - .094, pitch: -.06, f: 1300 }) },
  { id: 'abay', scene: 'abay', d: 3, n: 'проспект Абая на запад', cam: t => ({ x: lerp(132, 116, ease(t, 0, 3)), z: 21.5, h: 1.65, yaw: AW - .177, pitch: -.03, f: 950 }) },
  { id: 'hotel', scene: 'abay', d: 3, n: 'с крыши: гостиница «Казахстан»', cam: t => ({ x: -20, z: lerp(30, 28, ease(t, 0, 3)), h: lerp(52, 54, ease(t, 0, 3)), yaw: 1.445, pitch: -.035, f: 4800 }) },
  { id: 'east', scene: 'abay', d: 3, n: 'с крыши: Кок-Тобе', cam: t => ({ x: -20, z: lerp(30, 27, ease(t, 0, 3)), h: lerp(52, 55, ease(t, 0, 3)), yaw: 1.78, pitch: -.05, f: 2300 }) },
  { id: 'palace', scene: 'abay', d: 3, n: 'Дворец спорта Балуана Шолака', cam: t => ({ x: lerp(-60, -68, ease(t, 0, 3)), z: -30, h: 1.65, yaw: Math.PI + .02, pitch: -.3, f: 640 }) },
  { id: 'arbat', scene: 'arbat', d: 3, n: 'Арбат', cam: t => ({ x: lerp(62, 52, ease(t, 0, 3)), z: lerp(1.2, .3, ease(t, 0, 3)), h: 1.65, yaw: AW - .095, pitch: -.04, f: 900 }) },
  { id: 'cum', scene: 'arbat', d: 3, n: 'ЦУМ с Арбата', cam: t => ({ x: lerp(-168, -176, ease(t, 0, 3)), z: -27, h: 1.65, yaw: -.55, pitch: -.24, f: 700 }) },
  { id: 'up', scene: 'arbat', d: 3, n: 'над Арбатом к горам', cam: t => ({ x: lerp(10, 4, ease(t, 0, 3)), z: lerp(40, 34, ease(t, 0, 3)), h: 46, yaw: Math.PI - .12, pitch: .06, f: 1250 }) },
];
export const S3_FRAMES = S3SHOTS.reduce((a, s) => a + s.d, 0) * 30;

const META: Record<string, { file: string; h0: number }> = { abay: { file: 's3d/dem-abay.bin', h0: 827.84 }, arbat: { file: 's3d/dem-arbat.bin', h0: 783.18 }, kbtu: { file: 's3d/dem-kbtu.bin', h0: 802.64 }, hotel: { file: 's3d/dem-hotel.bin', h0: 861.27 }, zenkov: { file: 's3d/dem-zenkov.bin', h0: 799.69 } };
const CITY: Record<string, ReturnType<typeof build>> = {};
const useCity = (scene: string) => { const [ok, setOk] = useState(!!CITY[scene]); const [h] = useState(() => (CITY[scene] ? 0 : delayRender('city ' + scene, { timeoutInMilliseconds: 120000 })));
  useEffect(() => { if (CITY[scene]) return; (async () => { const buf = await (await fetch(staticFile(META[scene].file))).arrayBuffer();
    const dem: Dem = { a: new Int16Array(buf), x0: -30000, z0: -42000, step: 150, nx: 401, nz: 361, h0: META[scene].h0 };
    await Promise.all(['800 64px Inter', '900 200px Inter'].map(f => document.fonts.load(f))); CITY[scene] = build(scene, dem); setOk(true); continueRender(h); })(); }, [h, scene]);
  return ok ? CITY[scene] : null; };

const Rig: React.FC<{ c: Cam3; light: THREE.DirectionalLight }> = ({ c, light }) => { const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera; const y = gH(c.x, c.z) + c.h;
  cam.position.set(c.x, y, -c.z); cam.rotation.set(-c.pitch, -c.yaw, 0, 'YXZ'); cam.fov = 2 * Math.atan(960 / c.f) * 180 / Math.PI; cam.near = .3; cam.far = 80000; cam.updateProjectionMatrix();
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); const tx = c.x + fx * 70, tz = c.z + fz * 70; light.target.position.set(tx, gH(tx, tz), -tz); light.target.updateMatrixWorld();
  light.position.set(tx + MOON.x * 400, gH(tx, tz) + MOON.y * 400, -tz + MOON.z * 400); return null; };

// пост-проход: сцена → текстура (цвет + глубина), затем контур по скачкам глубины, тон-маппинг ACES, цветокор, виньетка, зерно
const FRAG = `uniform sampler2D tC; uniform sampler2D tD; uniform vec2 res; uniform float far; uniform float seed; uniform float px; uniform float expo; varying vec2 vUv;
float W(vec2 uv){ float d = texture2D(tD, uv).x; return pow(far + 1., d) - 1.; }
vec3 aces(vec3 x){ x *= expo * .6; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
void main(){ vec3 c = texture2D(tC, vUv).rgb; float w = W(vUv); vec2 o = px / res; float e = 0.;
  e = max(e, (W(vUv + vec2(o.x, 0.)) - w)); e = max(e, (W(vUv - vec2(o.x, 0.)) - w)); e = max(e, (W(vUv + vec2(0., o.y)) - w)); e = max(e, (W(vUv - vec2(0., o.y)) - w));
  float ink = smoothstep(.05, .14, e / max(w, .4)) * (1. - smoothstep(250., 2500., w));
  c = aces(c); c = pow(c, vec3(1. / 2.2));
  c = mix(c, vec3(.025, .03, .06), ink * .8);
  float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, .88); c = c * vec3(.97, .99, 1.03) + vec3(.01, .014, .03) * (1. - l);
  vec2 q = vUv - .5; q.y *= res.y / res.x * .62; c *= 1. - .5 * smoothstep(.32, .85, length(q));
  float n = fract(sin(dot(floor(vUv * res) + seed * 7.13, vec2(12.9898, 78.233))) * 43758.5453); c += (n - .5) * .045;
  gl_FragColor = vec4(c, 1.); }`;
const Post: React.FC<{ seed: number }> = ({ seed }) => { const { gl, scene, camera, size } = useThree();
  const st = useMemo(() => { const dpr = gl.getPixelRatio(); const w = Math.round(size.width * dpr), h = Math.round(size.height * dpr);
    const dt = new THREE.DepthTexture(w, h); dt.type = THREE.FloatType; const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4, depthTexture: dt });
    const mat = new THREE.ShaderMaterial({ uniforms: { tC: { value: rt.texture }, tD: { value: dt }, res: { value: new THREE.Vector2(w, h) }, far: { value: 80000 }, seed: { value: 0 }, px: { value: Math.max(1.5, 1.5 * h / 1280) }, expo: { value: 1.5 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FRAG, depthTest: false, depthWrite: false, toneMapped: false });
    const s2 = new THREE.Scene(); s2.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)); return { rt, mat, s2, oc: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) }; }, [gl, size]);
  useFrame(() => { gl.toneMapping = THREE.NoToneMapping; gl.setRenderTarget(st.rt); gl.render(scene, camera); gl.setRenderTarget(null); st.mat.uniforms.seed.value = seed; gl.render(st.s2, st.oc); }, 1);
  return null; };

const One: React.FC<{ s: Shot; i: number }> = ({ s, i }) => { const f = useCurrentFrame(); const t = f / 30; const { width, height } = useVideoConfig(); const city = useCity(s.scene);
  const light = useMemo(() => { const l = new THREE.DirectionalLight('#b8c6ff', 3.2); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); const sc = l.shadow.camera as THREE.OrthographicCamera;
    sc.left = -140; sc.right = 140; sc.top = 140; sc.bottom = -140; sc.near = 10; sc.far = 1200; l.shadow.bias = -.0004; l.shadow.normalBias = .04; return l; }, []);
  return (<AbsoluteFill style={{ background: '#04060c' }}>
    {city && <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, logarithmicDepthBuffer: true }} onCreated={({ gl }) => { gl.shadowMap.type = THREE.PCFShadowMap; }}>
      <fogExp2 attach="fog" args={[FOG, .0011]} />
      <hemisphereLight args={['#64729a', '#2a2420', 1.7]} />
      <ambientLight args={['#2a3350', .35]} />
      <directionalLight args={['#4a5a8a', .9]} position={[-600, 500, -400]} />{/* слабая заливка с северо-запада: западные фасады не проваливаются в черноту */}
      <primitive object={light} /><primitive object={light.target} />
      <primitive object={city.root} />
      <Rig c={s.cam(t)} light={light} />
      <Post seed={f + i * 1000} />
    </ThreeCanvas>}
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${width / 1080})`, transformOrigin: '0 0', width: 1080, height: 1920 }}><Label n={i + 1} txt={s.n} /></div>
  </AbsoluteFill>); };
export const World3D: React.FC = () => { let a = 0;
  return (<AbsoluteFill style={{ background: '#000' }}>{S3SHOTS.map((s, i) => { const from = a * 30; a += s.d; return <Sequence key={s.id} from={from} durationInFrames={s.d * 30}><One s={s} i={i} /></Sequence>; })}</AbsoluteFill>); };
