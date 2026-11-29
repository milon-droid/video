// КОРОВЫ — «солнечный стилизованный 3D» (референс: игровой движок, мягкий свет, живая трава).
// three.js: ACES, мягкие тени от солнца, небо-шейдер, туман по дальности, блум, цветокор + виньетка.
// Размер холста: ?s=1 → 720×1280 (превью), ?s=1.5 → 1080×1920 (финал).
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
export { THREE };
export const RS = +(new URLSearchParams(location.search).get('s') || 1);
export const W = Math.round(720 * RS), H = Math.round(1280 * RS);
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
export const eio = k => (k = clamp(k), k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
export const eo = k => 1 - (1 - clamp(k)) ** 3;
export const ei = k => clamp(k) ** 3;
export const back = (k, c = 1.7) => { k = clamp(k); return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
export const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };
// детерминированный ГПСЧ
export const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export const glCanvas = document.createElement('canvas');
export const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(40, W / H, .05, 900);
export const FOG = new THREE.Color('#bcd8f0');
scene.fog = new THREE.Fog(FOG, 90, 520);

// ---------- свет: солнце + небо/земля
export const SUN_DIR = new THREE.Vector3(.42, .7, -.58).normalize(); // солнце сзади-справа от камеры (кадры смотрят на север) — сочная зелень, как в рефе
export const sun = new THREE.DirectionalLight('#fff0d2', 4.2);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.00025; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
scene.add(sun, sun.target);
export function shadowAround(p, r = 14) { // карта теней следует за кадром
  sun.target.position.copy(p); sun.position.copy(p).addScaledVector(SUN_DIR, 80);
  const c = sun.shadow.camera; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = 1; c.far = 200; c.updateProjectionMatrix();
}
export const hemi = new THREE.HemisphereLight('#a9d2ff', '#5b7a2c', .85); scene.add(hemi);

// ---------- небо: градиент + солнечный ореол
const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { sunDir: { value: SUN_DIR } },
  vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.9999; }`,
  fragmentShader: `uniform vec3 sunDir; varying vec3 vD;
    void main(){ float h=clamp(vD.y,0.,1.);
      vec3 zen=vec3(.20,.47,.93), mid=vec3(.47,.71,.98), hor=vec3(.86,.93,.99);
      vec3 c=mix(hor,mid,smoothstep(0.,.18,h)); c=mix(c,zen,smoothstep(.18,.8,h));
      float s=max(dot(normalize(vD),sunDir),0.); c+=vec3(1.,.93,.75)*(pow(s,8.)*.35+pow(s,90.)*1.4+pow(s,1200.)*6.);
      if(vD.y<0.) c=mix(hor,vec3(.78,.86,.8),clamp(-vD.y*4.,0.,1.));
      gl_FragColor=vec4(pow(c,vec3(2.2)),1.); }` });
export const sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), skyMat); sky.frustumCulled = false; scene.add(sky);

// ---------- пост: блум + цветокор (тёплые света, голубые тени, лёгкая насыщенность) + виньетка + зерно
export const composer = new EffectComposer(renderer);
composer.setSize(W, H);
export const renderPass = new RenderPass(scene, camera); composer.addPass(renderPass);
// глубина резкости — включается на крупных планах (story: dof.enabled, dof.uniforms.focus)
export const dof = new BokehPass(scene, camera, { focus: 3, aperture: .004, maxblur: .008 }); dof.enabled = false; composer.addPass(dof);
export const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .35, .6, .92); composer.addPass(bloom);
composer.addPass(new OutputPass());
export const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uSat: { value: 1.12 }, uVig: { value: .32 }, uFlash: { value: 0 }, uSatView: { value: 0 }, uSmear: { value: new THREE.Vector2() }, uZoom: { value: 0 }, uFade: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT,uSat,uVig,uFlash,uSatView,uZoom,uFade; uniform vec2 uSmear; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c=vec3(0.);
      // смаз: направленный (быстрая панорама) + радиальный (нырок/взлёт), 12 выборок с дизерингом
      if(length(uSmear)+abs(uZoom)>.0005){ float j=h(vUv*731.+uT); for(int i=0;i<12;i++){ float k=(float(i)+j)/12.-.5;
          vec2 o=uSmear*k+(vUv-.5)*uZoom*k; c+=texture2D(tDiffuse,clamp(vUv+o,0.,1.)).rgb; } c/=12.; }
      else c=texture2D(tDiffuse,vUv).rgb;
      float l=dot(c,vec3(.299,.587,.114));
      c=mix(vec3(l),c,uSat);
      c*=mix(vec3(.96,.99,1.05),vec3(1.04,1.01,.95),smoothstep(.2,.8,l));
      // «снимок со спутника»: чуть холоднее, мягче, полосы матрицы
      if(uSatView>0.){ vec3 s=mix(vec3(l),c,.8)*vec3(.97,1.,1.03); s*=.97+.03*sin(vUv.y*900.); c=mix(c,s,uSatView); }
      vec2 d=vUv-.5; d.x*=.62; c*=1.-uVig*smoothstep(.25,.85,length(d)*1.6);
      c+=(h(vUv*1000.+uT)-.5)*.025;
      c=mix(c,vec3(1.),uFlash); c*=1.-uFade;
      gl_FragColor=vec4(c,1.); }` });
composer.addPass(grade);

// ---------- общие помощники
const MC = {};
export const mat = (color, o = {}) => { const k = color + JSON.stringify(o); return MC[k] || (MC[k] = new THREE.MeshStandardMaterial({ color, roughness: o.r ?? .8, metalness: o.m ?? 0, emissive: new THREE.Color(o.e || '#000000'), emissiveIntensity: o.ei ?? 1, flatShading: !!o.flat, map: o.map || null })); };
export const mesh = (geo, m, cast = true, recv = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = cast; o.receiveShadow = recv; return o; };
export const grp = (...ch) => { const g = new THREE.Group(); ch.forEach(c => c && g.add(c)); return g; };
export const at = (o, x = 0, y = 0, z = 0, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; if (s !== 1) o.scale.setScalar(s); return o; };
export const canvasTex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
// 2D-шум для текстур (value noise, октавы)
export function fbm2(x, y, oct = 4) { let a = 0, s = .5, f = 1; for (let i = 0; i < oct; i++) { a += s * vn(x * f, y * f, i); s *= .5; f *= 2.03; } return a; }
function vn(x, y, o) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const r = (i, j) => hash(i * 57.13 + j * 311.7 + o * 91.7); return lerp(lerp(r(xi, yi), r(xi + 1, yi), u), lerp(r(xi, yi + 1), r(xi + 1, yi + 1), u), v); }
// время для шейдеров ветра
export const U_TIME = { value: 0 };
