// «Анатомический слой» научной части: светящийся мозг (извилины), ствол, спинной мозг и нервы,
// гаснущие сверху вниз (uOff), миндалина (красная вспышка), глаза-«огоньки». Рисуется поверх (без теста глубины).
import { THREE, scene, clamp, lerp, h1 } from './core.js';

const glow = (col, extra = '') => new THREE.ShaderMaterial({
  uniforms: { uOff: { value: -1 }, uK: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Color(col) } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: 'attribute float along; varying float vA; varying vec3 vN; varying vec3 vV; void main(){ vA=along; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
  fragmentShader: `uniform float uOff,uK,uT; uniform vec3 uC; varying float vA; varying vec3 vN; varying vec3 vV;
  void main(){ float f=pow(1.-abs(dot(vN,vV)),1.6); float on=smoothstep(uOff-.04,uOff+.04,vA); float pulse=.75+.25*sin(vA*40.-uT*6.);
  ${extra} gl_FragColor=vec4(uC*(f*.9+.12)*on*pulse*uK,1.); }`
});
function withAlong(g, f) { const P = g.attributes.position, a = new Float32Array(P.count); for (let i = 0; i < P.count; i++) a[i] = f(P.getX(i), P.getY(i), P.getZ(i)); g.setAttribute('along', new THREE.BufferAttribute(a, 1)); return g; }

export const anat = new THREE.Group(); scene.add(anat); anat.renderOrder = 10;
// мозг: сфера с извилинами (в локальных осях головы: z — лицо, y — макушка)
const bg = new THREE.SphereGeometry(.072, 128, 96), bp = bg.attributes.position, v = new THREE.Vector3();
for (let i = 0; i < bp.count; i++) { v.fromBufferAttribute(bp, i); const n = v.clone().normalize();
  const fold = Math.sin(n.x * 38 + Math.sin(n.y * 21) * 2.4) * Math.sin(n.y * 33 + Math.sin(n.z * 19) * 2) * .5 + .5;
  const r = .072 * (1 + .06 * fold - .12 * Math.exp(-n.x * n.x / .002) * (n.y > 0 ? 1 : 0));
  bp.setXYZ(i, n.x * r * .95, n.y * r * .85 + .025, n.z * r * 1.15 - .005); }
bg.computeVertexNormals(); withAlong(bg, () => 0);
const brainM = glow(0x5fd8ff); export const brain = new THREE.Mesh(bg, brainM); brain.scale.setScalar(.82); anat.add(brain);
// миндалина
const amM = glow(0xff2a1a);
export const amyg = new THREE.Group(); [-1, 1].forEach(s => { const m = new THREE.Mesh(withAlong(new THREE.SphereGeometry(.011, 20, 14), () => 1), amM); m.position.set(s * .022, -.012, .01); amyg.add(m); }); brain.add(amyg);
// глаза-огоньки
const eyeM = glow(0xffffff);
export const eyeDots = new THREE.Group(); [-1, 1].forEach(s => { const m = new THREE.Mesh(withAlong(new THREE.SphereGeometry(.013, 20, 14), () => 1), eyeM); m.position.set(s * .03, .011, .078); eyeDots.add(m); }); brain.add(eyeDots);
// ствол + спинной мозг + нервы: трубки по кривым (мировые координаты задаются в setBody)
const nerveM = glow(0x7fe6ff);
const tubes = new THREE.Group(); anat.add(tubes);
export function setBody(headPos, headQ, path) { // path: массив [точки] — каждая кривая; along: 0 мозг → 1 конец
  brain.position.copy(headPos); brain.quaternion.copy(headQ);
  tubes.clear();
  path.forEach(({ pts, a0, a1, r }) => {
    const c = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(c, 80, r, 8, false);
    const P = g.attributes.position, al = new Float32Array(P.count); for (let i = 0; i < P.count; i++) al[i] = lerp(a0, a1, Math.floor(i / 9) / 80); g.setAttribute('along', new THREE.BufferAttribute(al, 1));
    tubes.add(new THREE.Mesh(g, nerveM));
  });
}
export function anatState({ k = 0, off = -1, amy = 0, eyes = 0, t = 0 }) {
  anat.visible = k > 0.001;
  for (const m of [brainM, nerveM]) { m.uniforms.uK.value = k; m.uniforms.uOff.value = off; m.uniforms.uT.value = t; } brainM.uniforms.uOff.value = -1;
  amM.uniforms.uK.value = amy * 3; amM.uniforms.uOff.value = -1; eyeM.uniforms.uK.value = eyes * 2.5; eyeM.uniforms.uOff.value = -1;
}
