// Общий комплект v2: время по словам, кинетический текст (GSAP), субтитры, фото с глубиной, 3D-мяч/стадион/ворота/кубок
import React from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, cancelRender, continueRender, delayRender, Img as RImg, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {fitText} from '@remotion/layout-utils';
import {loadFont} from '@remotion/fonts';
import TL1 from './timeline.json';
import TL3 from './timeline3.json';
import TL4 from './timeline4.json';
import TL5 from './timeline5.json';
import TL6 from './timeline6.json';
import TL8 from './timeline9.json';
import TL10 from './timeline10.json';
const TL = {...TL1, ...TL3, ...TL4, ...TL5, ...TL6, ...TL8, ...TL10};

export const FONT = {os: 'Oswald', mono: 'RubikMono', on: 'Onest', cl: 'Climate', fx: 'FiraX', led: 'Handjet', sh: 'Shantell', rc: 'RobotoC', ru: 'Rubik', px: 'Press', ye: 'Yeseva', ns: 'NotoSerif', bt: 'Bitter', nu: 'Nunito'};
const fontsReady = Promise.all(Object.values(FONT).map((f) => loadFont({family: f, url: staticFile(`fonts/${f}.ttf`), weight: '100 1000'})));
export type Vid = keyof typeof TL;
type Line = {id: string; at: number; dur: number; words: {w: string; s: number; e: number}[]};
export const lines = (v: Vid) => TL[v].lines as Line[];
/** начало слова w реплики l (без w — начало реплики) */
export const at = (v: Vid, l: number, w = 0) => lines(v)[l].words[w].s;
export const end = (v: Vid, l: number) => { const q = lines(v)[l]; return q.words[q.words.length - 1].e; };
export const useT = () => useCurrentFrame() / useVideoConfig().fps;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (t: number, a: number, b: number, from = 0, to = 1, e: 'io' | 'out' | 'in' | 'lin' = 'io') => {
  const x = clamp((t - a) / (b - a)); const y = e === 'io' ? x * x * (3 - 2 * x) : e === 'out' ? 1 - (1 - x) ** 3 : e === 'in' ? x ** 3 : x; return from + (to - from) * y;
};
export const kick = (t: number, t0: number, d = 0.35) => (t < t0 || t > t0 + d ? 0 : (1 - (t - t0) / d) ** 2);
export const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number];

export const Stage: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = '#000'}) => {
  const [ok, setOk] = React.useState(false); const [h] = React.useState(() => delayRender('шрифты'));
  React.useEffect(() => { fontsReady.then(() => setOk(true)).catch(cancelRender); }, []);
  React.useEffect(() => { if (ok) continueRender(h); }, [ok, h]);
  return ok ? <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>{children}</AbsoluteFill> : null;
};
/** 2D-слой в координатах 1080×1920 */
export const UI: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => {
  const {width} = useVideoConfig(); return <div style={{position: 'absolute', width: 1080, height: 1920, transformOrigin: '0 0', transform: `scale(${width / 1080})`, ...style}}>{children}</div>;
};
/** Кинетический заголовок: буквы влетают в 3D; строка всегда влезает в w */
export const Kin: React.FC<{text: string; t0: number; t1?: number; x?: number; y: number; w?: number; font?: string; weight?: number; max?: number; color?: string; mode?: 'flip' | 'slam' | 'rise' | 'wide'; stagger?: number; style?: React.CSSProperties; align?: 'left' | 'center'}> = ({text, t0, t1 = 99, x = 60, y, w = 960, font = FONT.os, weight = 700, max = 460, color = '#fff', mode = 'flip', stagger = 0.025, style, align = 'center'}) => {
  const t = useT(); const ref = React.useRef<HTMLDivElement>(null); const tl = React.useRef<gsap.core.Timeline | null>(null);
  const size = Math.min(max, fitText({text, withinWidth: w, fontFamily: font, fontWeight: weight}).fontSize * 0.97);
  React.useLayoutEffect(() => {
    const ch = ref.current!.querySelectorAll('span'); const q = gsap.timeline({paused: true});
    if (mode === 'flip') q.fromTo(ch, {rotationX: -95, y: 60, opacity: 0}, {rotationX: 0, y: 0, opacity: 1, duration: 0.42, ease: 'back.out(2)', stagger});
    if (mode === 'slam') q.fromTo(ref.current, {scale: 3.2, opacity: 0}, {scale: 1, opacity: 1, duration: 0.2, ease: 'power4.in'}).to(ref.current, {scale: 1.05, duration: 0.05}).to(ref.current, {scale: 1, duration: 0.18, ease: 'elastic.out(1,0.4)'});
    if (mode === 'rise') q.fromTo(ch, {yPercent: 110, opacity: 0}, {yPercent: 0, opacity: 1, duration: 0.35, ease: 'power4.out', stagger});
    if (mode === 'wide') q.fromTo(ref.current, {letterSpacing: '0.5em', opacity: 0}, {letterSpacing: '0em', opacity: 1, duration: 0.5, ease: 'expo.out'});
    if (t1 < 90) q.to(ref.current, {opacity: 0, y: -50, duration: 0.14, ease: 'power2.in'}, t1 - t0);
    tl.current = q; return () => { q.kill(); };
  }, [text, mode, t0, t1, stagger]);
  React.useLayoutEffect(() => { tl.current?.seek(Math.max(0, t - t0), false); });
  return <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, perspective: 900, visibility: t < t0 || t > t1 + 0.2 ? 'hidden' : 'visible'}}><div ref={ref} style={{fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.12, color, whiteSpace: 'nowrap', textShadow: '0 6px 34px rgba(0,0,0,.55)', ...style}}>{[...text].map((c, i) => <span key={i} style={{display: 'inline-block', whiteSpace: 'pre'}}>{c}</span>)}</div></div>;
};
/** Субтитры: 1–3 слова крупно, текущее — цветом; страница не переходит через конец фразы */
export const Subs: React.FC<{v: Vid; hot?: string; y?: number; size?: number; font?: string; bg?: string}> = ({v, hot = '#FFE100', y = 1440, size = 80, font = FONT.on, bg}) => {
  const t = useT(); const pages = React.useMemo(() => { const P: Line['words'][] = []; for (const l of lines(v)) { let c: Line['words'] = []; for (const w of l.words) { c.push(w); if (/[.!?,:]$/.test(w.w) || c.length === 3 || c.map((x) => x.w).join(' ').length > 16) { P.push(c); c = []; } } if (c.length) P.push(c); } return P; }, [v]);
  const i = pages.findIndex((p, k) => t >= p[0].s - 0.04 && t < Math.min(pages[k + 1]?.[0].s ?? 99, p[p.length - 1].e + 0.45)); if (i < 0) return null; const p = pages[i];
  const txt = p.map((w) => w.w).join(' '); const fs = Math.min(size, fitText({text: txt, withinWidth: 900, fontFamily: font, fontWeight: 900}).fontSize); const pop = ramp(t, p[0].s - 0.04, p[0].s + 0.09, 0.82, 1, 'out');
  return <div style={{position: 'absolute', left: 60, width: 960, top: y, textAlign: 'center', transform: `scale(${pop})`, fontFamily: font, fontWeight: 900, fontSize: fs, lineHeight: 1.2, color: '#fff', whiteSpace: 'nowrap'}}>
    <span style={{background: bg, padding: bg ? '8px 28px 14px' : 0, borderRadius: 18, WebkitTextStroke: bg ? undefined : '14px rgba(0,0,0,.9)', paintOrder: 'stroke fill', textShadow: bg ? undefined : '0 8px 24px rgba(0,0,0,.6)'}}>{p.map((w, k) => <span key={k} style={{color: t >= w.s - 0.03 && t < w.e + 0.05 ? hot : '#fff', whiteSpace: 'pre'}}>{(k ? ' ' : '') + w.w}</span>)}</span></div>;
};
export const Flash: React.FC<{t0: number; c?: string; d?: number; a?: number}> = ({t0, c = '#fff', d = 0.28, a = 0.9}) => { const t = useT(); const k = kick(t, t0, d); return k ? <AbsoluteFill style={{background: c, opacity: k * a}} /> : null; };
export const Grain: React.FC<{o?: number}> = ({o = 0.12}) => { const f = useCurrentFrame(); return <AbsoluteFill style={{opacity: o, mixBlendMode: 'overlay', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.85' numOctaves='2' seed='${f % 9}'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E")`}} />; };

// ————— 3D —————
export const useTex = (urls: string[]) => {
  const [tx, set] = React.useState<THREE.Texture[] | null>(null); const [h] = React.useState(() => delayRender('текстуры ' + urls.join()));
  React.useEffect(() => { Promise.all(urls.map((u) => new THREE.TextureLoader().loadAsync(u))).then(set).catch(cancelRender); }, []);
  React.useEffect(() => { if (tx) continueRender(h); }, [tx, h]); return tx;
};
export const Gl: React.FC<{children: React.ReactNode; fov?: number; style?: React.CSSProperties; alpha?: boolean}> = ({children, fov = 40, style, alpha}) => {
  const {width, height} = useVideoConfig();
  return <div style={{position: 'absolute', inset: 0, ...style}}><ThreeCanvas width={width} height={height} camera={{fov, near: 0.05, far: 400, position: [0, 0, 10]}} gl={{antialias: true, alpha: !!alpha, toneMapping: THREE.ACESFilmicToneMapping}} dpr={1}>{children}</ThreeCanvas></div>;
};
export const Cam: React.FC<{p: number[]; look: number[]; fov?: number; roll?: number}> = ({p, look, fov = 40, roll = 0}) => {
  const c = useThree((s) => s.camera) as THREE.PerspectiveCamera; c.position.set(p[0], p[1], p[2]); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(look[0], look[1], look[2]); c.fov = fov; c.updateProjectionMatrix(); return null;
};
const YR: Record<string, string> = {c16: '2007', c18: '2008', c20: '2006', c28: '2018', c29: '2018'};
/** честная подпись: год снимка */
export const Cr: React.FC<{n: string; hide?: boolean; c?: string}> = ({n, hide, c = '#ffffffa0'}) => hide ? null : <UI><div style={{position: 'absolute', left: 64, top: 1850, fontFamily: FONT.on, fontWeight: 600, fontSize: 26, color: c}}>Фото: {YR[n] ?? '2025'}</div></UI>;
/** Фото оживает: параллакс по карте глубины, скользящий свет по нормалям, дальний план темнее; cx, cy — сдвиг камеры */
type PhotoP = {n: string; cx?: number; cy?: number; zoom?: number; fx?: number; fy?: number; gray?: number; tint?: string; tintK?: number; light?: number; bg?: number; pix?: number; split?: number};
/** key обязателен: иначе при смене фото в видео остаётся старая текстура */
export const Photo: React.FC<PhotoP> = (p) => <PhotoIn key={p.n} {...p} />;
const PhotoIn: React.FC<PhotoP> = ({n, cx = 0, cy = 0, zoom = 1, fx = 0.5, fy = 0.5, gray = 0, tint = '#ffffff', tintK = 0, light = -1, bg = 1, pix = 0, split = 0}) => {
  const tx = useTex([staticFile(`img/${n}.jpg`), staticFile(`img/${n}-d.png`)]);
  const mat = React.useMemo(() => tx && new THREE.ShaderMaterial({uniforms: {m: {value: tx[0]}, d: {value: tx[1]}, c: {value: new THREE.Vector2()}, z: {value: 1}, f: {value: new THREE.Vector2()}, g: {value: 0}, tc: {value: new THREE.Color()}, tk: {value: 0}, l: {value: 0}, b: {value: 1}, px: {value: 0}, sp: {value: 0}},
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D m,d;uniform vec2 c,f;uniform float z,g,tk,l,b,px,sp;uniform vec3 tc;
      void main(){vec2 q=(u-f)/z+f;if(px>0.)q=(floor(q*vec2(px,px*1.78))+.5)/vec2(px,px*1.78);vec2 o=q;
      for(int i=0;i<10;i++){float h=texture2D(d,o).r-.45;o=q-c*h;}
      o=clamp(o,.002,.998);float h=texture2D(d,o).r;vec3 k=vec3(texture2D(m,o+vec2(sp,0.)).r,texture2D(m,o).g,texture2D(m,o-vec2(sp,0.)).b);
      vec2 e=vec2(.006,.0034);vec2 nn=vec2(texture2D(d,o+vec2(e.x,0.)).r-texture2D(d,o-vec2(e.x,0.)).r,texture2D(d,o+vec2(0.,e.y)).r-texture2D(d,o-vec2(0.,e.y)).r);
      float y=dot(k,vec3(.3,.59,.11));k=mix(k,vec3(y)*1.05,g);k=mix(k,tc*(y*1.5+.03),tk);k*=mix(b,1.,smoothstep(.16,.42,h));
      float r=smoothstep(.42,.7,h)*smoothstep(.16,0.,abs(u.x*.8+u.y*.35-l));k+=k*vec3(1.,.95,.85)*r*.55;
      vec2 v=u-.5;k*=1.-dot(v,v)*.75;gl_FragColor=vec4(k,1.);}`, depthTest: false}), [tx]);
  if (!mat) return null; const u = mat.uniforms; u.c.value.set(cx, cy); u.z.value = zoom; u.f.value.set(fx, fy); u.g.value = gray; u.tc.value.set(tint); u.tk.value = tintK; u.l.value = light; u.b.value = bg; u.px.value = pix; u.sp.value = split;
  return <><Gl><mesh frustumCulled={false}><planeGeometry args={[2, 2]} /><primitive object={mat} attach="material" /></mesh></Gl><Cr n={n} hide={pix > 0} /></>;
};
let ballT: THREE.Texture | null = null;
/** развёртка классического мяча: 12 чёрных пятиугольников, 20 шестиугольников, швы */
export const ballTex = () => {
  if (ballT) return ballT; const g = (1 + Math.sqrt(5)) / 2, P: number[][] = [], H: number[][] = []; const nm = (a: number[]) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
  for (const a of [-1, 1]) for (const b of [-g, g]) P.push(nm([0, a, b]), nm([a, b, 0]), nm([b, 0, a]));
  for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const c of [-1, 1]) H.push(nm([a, b, c])); H.push(nm([0, a / g, b * g]), nm([a / g, b * g, 0]), nm([a * g, 0, b / g])); }
  const W = 512, h = 256, c = document.createElement('canvas'); c.width = W; c.height = h; const x = c.getContext('2d')!, im = x.createImageData(W, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < W; i++) { const p = (i / W) * Math.PI * 2, q = (j / h) * Math.PI, v = [-Math.cos(p) * Math.sin(q), Math.cos(q), Math.sin(p) * Math.sin(q)]; const s: [number, number][] = [];
    P.forEach((k) => s.push([v[0] * k[0] + v[1] * k[1] + v[2] * k[2] - 0.0315, 0])); H.forEach((k) => s.push([v[0] * k[0] + v[1] * k[1] + v[2] * k[2], 1])); s.sort((a, b) => b[0] - a[0]);
    const seam = s[0][0] - s[1][0] < 0.013, col = s[0][1] === 0 ? 26 : seam ? 105 : 245, o = (j * W + i) * 4; im.data[o] = im.data[o + 1] = col; im.data[o + 2] = col + 4; im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0); ballT = new THREE.CanvasTexture(c); ballT.colorSpace = THREE.SRGBColorSpace; ballT.anisotropy = 4; return ballT;
};
export const Ball: React.FC<{p: number[]; r?: number; rot?: number[]; color?: string; glow?: number}> = ({p, r = 0.11, rot = [0, 0, 0], color = '#fff', glow = 0}) => <mesh position={p as [number, number, number]} rotation={rot as [number, number, number]}><sphereGeometry args={[r, 40, 28]} /><meshStandardMaterial map={ballTex()} color={color} roughness={0.38} emissive={color} emissiveIntensity={glow} emissiveMap={ballTex()} /></mesh>;
export const canvasTex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** поле: 1 ед = 1 м, линия ворот z = 0, поле уходит в +z */
const grass = () => canvasTex(1360, 1200, (x) => { const m = 20; for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#1c6b2f' : '#237a38'; x.fillRect(0, i * 100, 1360, 100); }
  for (let i = 0; i < 60000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '0,30,0' : '150,220,120'},${0.1 * Math.random()})`; x.fillRect((i * 7919) % 1360, (i * 104729 / 7) % 1200, 2, 4); }
  x.strokeStyle = '#f2fff2'; x.lineWidth = 2.6; const c = 680, o = 60; x.strokeRect(2, o, 1356, 1137); x.strokeRect(c - 20.16 * m, o, 40.32 * m, 16.5 * m); x.strokeRect(c - 9.16 * m, o, 18.32 * m, 5.5 * m); x.fillStyle = '#fff'; x.beginPath(); x.arc(c, o + 11 * m, 4, 0, 7); x.fill(); x.beginPath(); x.arc(c, o + 11 * m, 9.15 * m, 0.644, Math.PI - 0.644); x.stroke(); });
const crowdT = () => canvasTex(1024, 256, (x) => { x.fillStyle = '#0a0f1c'; x.fillRect(0, 0, 1024, 256); const C = ['#ffd21f', '#e9eefc', '#2b4fd0', '#3a4058', '#8d2334', '#c9a27e', '#1b2438']; for (let r = 0; r < 26; r++) for (let i = 0; i < 128; i++) { const k = Math.abs(Math.sin(r * 91.7 + i * 47.3) * 9999); if (k % 1 < 0.12) continue; x.fillStyle = C[Math.floor(k) % C.length]; x.globalAlpha = 0.35 + (k % 1) * 0.65; x.fillRect(i * 8 + (r % 2) * 4, r * 10 + 4, 4.5, 6); x.fillStyle = '#d9b08c'; x.fillRect(i * 8 + 1 + (r % 2) * 4, r * 10, 2.6, 4); } });
const glowT = () => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.18, 'rgba(255,255,255,.75)'); g.addColorStop(0.45, 'rgba(190,215,255,.16)'); g.addColorStop(1, 'rgba(180,210,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
let ST: {g: THREE.Texture; c: THREE.Texture; l: THREE.Texture} | null = null;
export const Stadium: React.FC<{fog?: number; flashes?: number; power?: number; dim?: number}> = ({fog = 150, flashes = 1, power = 1, dim = 1}) => {
  const f = useCurrentFrame(); if (!ST) { ST = {g: grass(), c: crowdT(), l: glowT()}; ST.c.wrapS = ST.c.wrapT = THREE.RepeatWrapping; ST.c.repeat.set(3, 1.6); } const s = ST;
  const tiers: [number[], number[], number][] = [[[0, 14, -25], [-0.75, 0, 0], 110], [[0, 14, 87], [0.75, Math.PI, 0], 110], [[-52, 14, 30], [0, Math.PI / 2, 0], 120], [[52, 14, 30], [0, -Math.PI / 2, 0], 120]];
  return <><color attach="background" args={['#050913']} /><fog attach="fog" args={['#0a1426', 18, fog]} /><hemisphereLight args={['#cfe0ff', '#1c4a2a', 0.85 * power]} /><directionalLight position={[-14, 22, 12]} intensity={2.4 * power} /><directionalLight position={[16, 18, -14]} intensity={1.3 * power} color="#bcd2ff" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 27]}><planeGeometry args={[68, 60]} /><meshStandardMaterial map={s.g} roughness={1} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 30]}><planeGeometry args={[130, 130]} /><meshStandardMaterial color="#12401f" /></mesh>
    {tiers.map(([p, r, w], i) => <group key={i} position={p as [number, number, number]} rotation={[0, r[1], 0]}><mesh rotation={[-0.72, 0, 0]}><planeGeometry args={[w, 38]} /><meshBasicMaterial map={s.c} color={new THREE.Color(0.75 * power * dim, 0.78 * power * dim, 0.9 * power * dim)} /></mesh><mesh position={[0, 17.5, -13]}><boxGeometry args={[w, 0.7, 5]} /><meshStandardMaterial color="#26324a" /></mesh><mesh position={[0, -13.4, 14.5]}><boxGeometry args={[w, 1.1, 0.2]} /><meshBasicMaterial color={i % 2 ? '#1636b8' : '#ffd21f'} fog /></mesh></group>)}
    {[[-34, 27, -26], [34, 27, -26], [-40, 27, 82], [40, 27, 82], [-17, 40, 90], [17, 40, 90], [-14, 38, -32], [14, 38, -32]].map((p, i) => <sprite key={i} position={p as [number, number, number]} scale={[26, 26, 1]}><spriteMaterial map={s.l} color={new THREE.Color(1.3 * power, 1.4 * power, 1.6 * power)} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></sprite>)}
    {Array.from({length: Math.round(16 * flashes)}, (_, i) => { const k = Math.abs(Math.sin(i * 77.7 + Math.floor((f + i * 5) / 4) * 31.3) * 999); return k % 1 > 0.35 ? null : <sprite key={i} position={[((k * 7) % 1 - 0.5) * 80, 4 + ((k * 13) % 1) * 13, i % 2 ? 78 : -21 - ((k * 13) % 1) * 5]} scale={[2.2, 2.2, 1]}><spriteMaterial map={s.l} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></sprite>; })}</>;
};
/** ворота 7,32×2,44 с сеткой; hits — удары, от которых сетка надувается */
export const Goal: React.FC<{t: number; hits?: {t: number; x: number; y: number; k?: number}[]; net?: number}> = ({t, hits = [], net = 0.55}) => {
  const geo = React.useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((41 * 14 * 2 + 14 * 40 * 2 + 4 * 14 * 9) * 6), 3)); return g; }, []);
  const a = geo.attributes.position as THREE.BufferAttribute; let n = 0; const D = 2; const act = hits.filter((h) => t > h.t && t < h.t + 0.9);
  const pt = (u: number, v: number): number[] => { const x = (u - 0.5) * 7.32, y = v * 2.44; let z = -D * (1 - v * 0.42); for (const h of act) { const d = Math.hypot(x - h.x, y - h.y), q = t - h.t; z -= (h.k ?? 0.9) * Math.exp(-d * d * 1.6) * Math.exp(-q * 4) * Math.cos(q * 13) * Math.min(1, q * 22); } return [x, y, z]; };
  const seg = (p: number[], q: number[]) => { if (n + 2 <= a.count) { a.setXYZ(n++, p[0], p[1], p[2]); a.setXYZ(n++, q[0], q[1], q[2]); } };
  for (let i = 0; i <= 40; i++) for (let j = 0; j < 13; j++) seg(pt(i / 40, j / 13), pt(i / 40, (j + 1) / 13)); for (let j = 0; j <= 13; j++) for (let i = 0; i < 40; i++) seg(pt(i / 40, j / 13), pt((i + 1) / 40, j / 13));
  for (const s of [-3.66, 3.66]) for (let j = 0; j <= 8; j++) { const y = (j / 8) * 2.44; seg([s, y, 0], [s, y, -D * (1 - (j / 8) * 0.42)]); } for (let i = 0; i <= 40; i++) seg([(i / 40 - 0.5) * 7.32, 2.44, 0], pt(i / 40, 1));
  geo.setDrawRange(0, n); a.needsUpdate = true;
  const post = (p: number[], l: number, r: number[]) => <mesh position={p as [number, number, number]} rotation={r as [number, number, number]}><cylinderGeometry args={[0.07, 0.07, l, 14]} /><meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={0.35} roughness={0.3} /></mesh>;
  return <>{post([-3.73, 1.22, 0], 2.5, [0, 0, 0])}{post([3.73, 1.22, 0], 2.5, [0, 0, 0])}{post([0, 2.5, 0], 7.6, [0, 0, Math.PI / 2])}<lineSegments geometry={geo} frustumCulled={false}><lineBasicMaterial color="#eaf2ff" transparent opacity={net} /></lineSegments></>;
};
/** золотой кубок */
export const Cup: React.FC<{p: number[]; rot?: number[]; s?: number}> = ({p, rot = [0, 0, 0], s = 1}) => {
  const g = React.useMemo(() => new THREE.LatheGeometry([[0, 0], [0.62, 0], [0.62, 0.12], [0.5, 0.2], [0.2, 0.3], [0.13, 0.55], [0.2, 0.72], [0.5, 0.95], [0.72, 1.35], [0.82, 1.95], [0.86, 2.02], [0.8, 2.02], [0.66, 1.4], [0.42, 1.02], [0, 0.95]].map((q) => new THREE.Vector2(q[0], q[1])), 48), []);
  const m = React.useMemo(() => { const c = canvasTex(256, 128, (x) => { const l = x.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, '#fff'); l.addColorStop(0.3, '#ffe9a8'); l.addColorStop(0.5, '#6b4300'); l.addColorStop(0.62, '#c98a10'); l.addColorStop(1, '#241400'); x.fillStyle = l; x.fillRect(0, 0, 256, 128); for (const k of [30, 95, 170, 225]) { x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(k, 8, 14, 60); } }); c.mapping = THREE.EquirectangularReflectionMapping; return new THREE.MeshBasicMaterial({color: '#ffcf4a', envMap: c, reflectivity: 0.92, combine: THREE.MixOperation, side: THREE.DoubleSide, fog: false}); }, []);
  const h = React.useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.6, 1.12], [1.05, 1.2], [1.28, 1.55], [1.15, 1.86], [0.8, 1.84]].map((q) => new THREE.Vector3(q[0], q[1], 0))), 30, 0.07, 10), []);
  return <group position={p as [number, number, number]} rotation={rot as [number, number, number]} scale={s}><group position={[0, -1, 0]}><mesh geometry={g} material={m} /><mesh geometry={h} material={m} /><mesh geometry={h} material={m} rotation={[0, Math.PI, 0]} /><mesh position={[0, -0.16, 0]}><cylinderGeometry args={[0.66, 0.72, 0.34, 40]} /><meshBasicMaterial color="#14161d" fog={false} /></mesh></group></group>;
};
const LB: Record<string, THREE.Texture> = {};
/** надпись внутри 3D-сцены */
export const Label: React.FC<{text: string; p: number[]; h: number; color?: string; bg?: string; rot?: number[]; o?: number}> = ({text, p, h, color = '#fff', bg, rot = [0, 0, 0], o = 1}) => {
  const k = text + color + bg; if (!LB[k]) { const c = document.createElement('canvas'), x = c.getContext('2d')!; x.font = '700 150px Oswald'; const w = Math.ceil(x.measureText(text).width) + 50; c.width = w; c.height = 200; if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, 200); } x.font = '700 150px Oswald'; x.fillStyle = color; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText(text, w / 2, 106); LB[k] = new THREE.CanvasTexture(c); LB[k].colorSpace = THREE.SRGBColorSpace; LB[k].anisotropy = 8; }
  const im = LB[k].image as HTMLCanvasElement; return <mesh position={p as [number, number, number]} rotation={rot as [number, number, number]}><planeGeometry args={[(h * im.width) / 200, h]} /><meshBasicMaterial map={LB[k]} transparent opacity={o} fog={false} side={THREE.DoubleSide} /></mesh>;
};
/** вратарь-манекен, dive 0..1 — прыжок в сторону dir */
export const Keeper: React.FC<{dive: number; dir?: number; t: number}> = ({dive, dir = 1, t}) => {
  const c = (p: number[], l: number, r: number, rz: number, col: string) => <mesh position={p as [number, number, number]} rotation={[0, 0, rz]}><capsuleGeometry args={[r, l, 6, 12]} /><meshStandardMaterial color={col} roughness={0.7} /></mesh>;
  const b = Math.sin(t * 5) * 0.05 * (1 - dive); return <group position={[dir * dive * 1.7, 0.02 + Math.sin(dive * Math.PI * 0.8) * 0.75, 0.15]} rotation={[0, 0, -dir * dive * 1.25]}><group position={[b, Math.abs(b), 0]}>{c([0, 1.18, 0], 0.42, 0.19, 0, '#27e07a')}<mesh position={[0, 1.72, 0]}><sphereGeometry args={[0.13, 18, 14]} /><meshStandardMaterial color="#b98463" /></mesh>
    {c([-0.38, 1.42 + dive * 0.25, 0], 0.5, 0.065, 1.1 + dive * 1.2, '#27e07a')}{c([0.38, 1.42 + dive * 0.25, 0], 0.5, 0.065, -1.1 - dive * 1.2, '#27e07a')}{c([-0.68, 1.55 + dive * 0.4, 0], 0.06, 0.085, 0, '#fff')}{c([0.68, 1.55 + dive * 0.4, 0], 0.06, 0.085, 0, '#fff')}{c([-0.17, 0.46, 0], 0.7, 0.085, -0.14, '#101522')}{c([0.17, 0.46, 0], 0.7, 0.085, 0.14, '#101522')}</group></group>;
};
export const Confetti: React.FC<{t: number; n?: number}> = ({t, n = 90}) => <>{t > 0 && Array.from({length: n}, (_, i) => { const r = (k: number) => Math.abs(Math.sin(i * k) * 9999) % 1; const x = r(12.9) * 1080 + Math.sin(t * 2 + i) * 40, y = -200 - r(78.2) * 1500 + t * (520 + r(4.1) * 420); return <div key={i} style={{position: 'absolute', left: x, top: ((y + 300) % 2400) - 200, width: 14 + r(3.3) * 14, height: 24, background: ['#FFD21F', '#1a49ff', '#fff', '#ffb300'][i % 4], transform: `rotate(${t * 300 * (r(5.5) - 0.5) + i * 40}deg) rotateX(${t * 500 + i * 50}deg)`}} />; })}</>;
// ————— 2D-помощники обновлённой серии g1–g6 —————
/** 0→1 с перелётом (пружина) */
export const spring = (t: number, t0: number, s = 13, d = 6) => { const q = t - t0; return q <= 0 ? 0 : 1 - Math.exp(-d * q) * Math.cos(s * q); };
export const Box: React.FC<{x?: number; y?: number; w?: number; h?: number; r?: number; s?: number; o?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x = 0, y = 0, w, h, r = 0, s = 1, o = 1, style, children}) => s <= 0.01 || o <= 0.01 ? null : <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `rotate(${r}deg) scale(${s})`, ...style}}>{children}</div>;
/** строка, вписанная в ширину */
export const Fit: React.FC<{text: string; w: number; max: number; font?: string; weight?: number; color?: string; style?: React.CSSProperties}> = ({text, w, max, font = FONT.os, weight = 800, color = '#fff', style}) => <div style={{fontFamily: font, fontWeight: weight, fontSize: Math.min(max, fitText({text, withinWidth: w, fontFamily: font, fontWeight: weight}).fontSize * 0.97), lineHeight: 1.12, whiteSpace: 'nowrap', textAlign: 'center', width: w, color, ...style}}>{text}</div>;
export const Img: React.FC<{n: string; w: number; style?: React.CSSProperties}> = ({n, w, style}) => <RImg src={staticFile(`img/${n}`)} style={{width: w, display: 'block', ...style}} />;
