// Головы из 3D-скана (Lee Perry-Smith, Infinite-Realities, CC BY 3.0): Ноа (как есть), Мия (мягче черты,
// без щетины, длинные волосы), существо (вытянутый череп, ямы глазниц, срезанный нос, челюсть до груди, восковая кожа).
// Веки: на скане глаза закрыты → «открыть» = вырезать щель по UV (шейдер) и показать глазное яблоко за ней.
import { THREE, scene, clamp, lerp, h1, canvasTex } from './core.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { makeEye } from './people.js';

export const SC = .043;                                    // 1 ед. скана ≈ 4,3 см
const EYE_UV = [[.4265, .6956], [.5762, .6956]];           // центры щелей век (UV), полуширина .031
const MOUTH_UV = [.498, .535];
import GLB from '../assets/head/LeePerrySmith.glb';
import COL from '../assets/head/Map-COL.jpg';
import NRM from '../assets/head/Infinite-Level_02_Tangent_SmoothUV.jpg';
import SPEC from '../assets/head/Map-SPEC.jpg';
let base = null; const tl = new THREE.TextureLoader();
const tex = {};
export const ready = new Promise(res => {
  let n = 0; const done = () => { if (++n === 4) res(); };
  tex.map = tl.load(COL, done); tex.nrm = tl.load(NRM, done); tex.spec = tl.load(SPEC, done);
  Object.values(tex).forEach(t => { t.flipY = false; }); tex.map.colorSpace = THREE.SRGBColorSpace;
  new GLTFLoader().parse(GLB.buffer.slice(GLB.byteOffset, GLB.byteOffset + GLB.byteLength), '', g => { base = g.scene.getObjectByName('LeePerrySmith').geometry; done(); }, e => console.error('glb', e));
});

// точка и нормаль поверхности по UV (поиск треугольника в UV-пространстве)
function surfAt(g, u, v) {
  const P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, I = g.index;
  for (let t = 0; t < I.count; t += 3) {
    const a = I.getX(t), b = I.getX(t + 1), c = I.getX(t + 2);
    const ax = UV.getX(a), ay = UV.getY(a), bx = UV.getX(b), by = UV.getY(b), cx = UV.getX(c), cy = UV.getY(c);
    const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(d) < 1e-12) continue;
    const l1 = ((by - cy) * (u - cx) + (cx - bx) * (v - cy)) / d, l2 = ((cy - ay) * (u - cx) + (ax - cx) * (v - cy)) / d, l3 = 1 - l1 - l2;
    if (l1 < 0 || l2 < 0 || l3 < 0) continue;
    const p = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Vector3();
    [[a, l1], [b, l2], [c, l3]].forEach(([i, w]) => { p.add(q.fromBufferAttribute(P, i).multiplyScalar(w)); n.add(q.fromBufferAttribute(N, i).multiplyScalar(w)); });
    return { p, n: n.normalize() };
  }
  return null;
}
const G = (x, s) => Math.exp(-(x * x) / (2 * s * s));

function deform(g, kind) {
  const P = g.attributes.position, UV = g.attributes.uv, v = new THREE.Vector3();
  const eyes = EYE_UV.map(([u, w]) => surfAt(g, u, w));
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const u = UV.getX(i), w = UV.getY(i); let { x, y, z } = v;
    if (kind === 'mia') {
      if (y < 1.2) x *= lerp(1, .9, clamp((1.2 - y) / 2));                 // уже челюсть
      const nose = G(x, .45) * G(y - 1.0, .55) * clamp((z - 1.6) / .8); z -= nose * .22; // меньше нос
      if (y > 2.4) { y += (y - 2.4) * .02; }
    }
    if (kind === 'creature') {
      if (y > 1.9) y = 1.9 + (y - 1.9) * 1.45;                                // вытянутый купол
      if (y > .2 && y < 1.6) x *= 1 - .16 * G(y - .8, .4) * clamp((z - .5) / 1.2);  // впалые щёки
      eyes.forEach(e => { const d = Math.hypot((x - e.p.x) / .55, (y - e.p.y) / .42); if (d < 1.6 && z > .8) { const k = Math.pow(Math.max(0, 1 - d / 1.6), 1.3); z -= k * .9; y += k * .1; } }); // ямы
      const nose = G(x, .5) * G(y - 1.1, .5) * clamp((z - 1.5) / .9); z -= nose * .55;  // срезан нос
      if (y < .9 && z > 0) { const k = clamp((.9 - y) / 1.5) * clamp((y + 1.6) / .9); y -= k * .55; z += k * .15; x *= 1 - k * .18; } // длинная узкая челюсть
      if (y < -.5) { const k = clamp((-.5 - y) / .9); y -= k * 1.8; x *= 1 - .22 * k; if (k > .5) z -= .3 * Math.max(0, z) * k; } // длинная шея, узкие костлявые плечи, впалая грудь
    }
    P.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}
// челюсть: морф — вращение низа лица вокруг шарнира (ухо), с затуханием к щекам
function jawMorph(g) {
  const P = g.attributes.position, UV = g.attributes.uv, out = new Float32Array(P.count * 3), v = new THREE.Vector3();
  const hinge = new THREE.Vector3(0, .95, .2), ang = .6;
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); const w = UV.getY(i), u = UV.getX(i);
    // ниже щели рта (по UV) и спереди; плавный край
    let k = clamp((MOUTH_UV[1] - .004 - w) / .03) * clamp((v.z + .2) / 1.2) * clamp(1 - Math.abs(u - MOUTH_UV[0]) / .22);
    if (v.y < -1.2) k *= clamp(1 - (-1.2 - v.y) / .8);
    const d = v.clone().sub(hinge); const c = Math.cos(ang * k), s = Math.sin(ang * k);
    const ny = d.y * c - d.z * s, nz = d.y * s + d.z * c; const r = new THREE.Vector3(d.x, ny, nz).add(hinge);
    r.y -= k * .3;
    out.set([r.x - v.x, r.y - v.y, r.z - v.z], i * 3);
  }
  g.morphAttributes.position = [new THREE.BufferAttribute(out, 3)];
}

function tiltMorph(g) { // голова набок (крен) вокруг основания шеи
  const P = g.attributes.position, out = new Float32Array(P.count * 3), v = new THREE.Vector3(), pv = new THREE.Vector3(0, -1.3, -.2);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const w = clamp((v.y + 2.0) / 1.3); const a = .95 * w * w * (3 - 2 * w);
    const d = v.clone().sub(pv); const x = d.x * Math.cos(a) - d.y * Math.sin(a), y = d.x * Math.sin(a) + d.y * Math.cos(a); out.set([x + pv.x - v.x, y + pv.y - v.y, 0], i * 3); }
  g.morphAttributes.position.push(new THREE.BufferAttribute(out, 3));
}
export function makeScanHead(kind, o = {}) {
  const g = deform(base.clone(), kind);
  if (kind === 'creature') { jawMorph(g); tiltMorph(g); g.morphTargetsRelative = true; }
  const U = { uOpenL: { value: 0 }, uOpenR: { value: 0 }, uMouth: { value: 0 }, uKind: { value: kind === 'creature' ? 2 : kind === 'mia' ? 1 : 0 }, uHole: { value: kind === 'creature' ? 0 : 1 } };
  const mat = new THREE.MeshPhysicalMaterial({
    map: tex.map, normalMap: tex.nrm, normalScale: new THREE.Vector2(1, 1), roughness: kind === 'creature' ? .55 : .5, roughnessMap: tex.spec,
    sheen: .3, sheenColor: new THREE.Color(kind === 'creature' ? 0x8899aa : 0xff8a70), sheenRoughness: .5, clearcoat: kind === 'creature' ? .22 : .06, clearcoatRoughness: .3,
    color: kind === 'creature' ? 0xb8b8b0 : kind === 'mia' ? 0xffeee6 : 0xffffff, side: THREE.DoubleSide
  });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform float uOpenL,uOpenR,uMouth,uKind,uHole;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec2 q=vMapUv; float lash=0.;
        for(int e=0;e<2;e++){
          vec2 c=e==0?vec2(${EYE_UV[0][0]},${EYE_UV[0][1]}):vec2(${EYE_UV[1][0]},${EYE_UV[1][1]});
          float op=e==0?uOpenL:uOpenR; float a=.031; float dx=(q.x-c.x)/a; float side=e==0?-1.:1.;
          float line=c.y+.0125*dx*dx-.002*dx*side; float f=max(0.,1.-dx*dx);
          float top=line+op*.024*pow(f,.8), bot=line-op*.0055*f;
          if(uHole>.5 && op>.01 && abs(dx)<1. && q.y<top && q.y>bot) discard;
          float dd=min(abs(q.y-top),abs(q.y-bot)); if(abs(dx)<1.05) lash=max(lash, smoothstep(.0035,.0,dd)*step(.01,op));
          if(uKind>1.5){ float r=length(vec2(dx*.75,(q.y-c.y)/.03)); diffuseColor.rgb*=mix(.0,1.,smoothstep(.6,2.3,r)); }
        }
        diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.03,.02,.02), lash*.85);
        if(uKind<1.5){ float sc=smoothstep(.83,.9,q.y)+smoothstep(.2,.1,abs(q.x-.5))*0.; float hairK=clamp(smoothstep(.8,.9,q.y)+smoothstep(.16,.04,q.x)+smoothstep(.84,.96,q.x),0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.035,.025,.02)*(.7+.6*fract(sin(dot(floor(q*900.),vec2(12.9,78.2)))*437.5)), hairK*.9); }
        if(uKind>.5&&uKind<1.5){ // Мия: без щетины, светлее
          float beard=smoothstep(.66,.55,q.y)*smoothstep(.2,.32,q.y)*smoothstep(.36,.2,abs(q.x-.5));
          vec3 skin=vec3(.86,.66,.58); diffuseColor.rgb=mix(diffuseColor.rgb, skin*(.9+.2*diffuseColor.r), beard*.8);
        }
        if(uKind>1.5){ // существо: воск, серо-зелёный, тёмные губы
          float L=dot(diffuseColor.rgb,vec3(.3,.59,.11)); diffuseColor.rgb=mix(vec3(L)*vec3(.82,.86,.8), vec3(.15,.12,.12), smoothstep(.02,.0,abs(q.y-${MOUTH_UV[1]})-.004)*step(abs(q.x-${MOUTH_UV[0]}),.06));
          float mx=(q.x-${MOUTH_UV[0]})/.06; float mo=max(uMouth,.12); if(abs(mx)<1. && abs(q.y-${MOUTH_UV[1]})<.007*mo*(1.-mx*mx)+.0015) discard; diffuseColor.rgb*=1.-.8*smoothstep(.03,.0,abs(q.y-${MOUTH_UV[1]}))*step(abs(mx),1.2);
        }
      }`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n if(!gl_FrontFacing) gl_FragColor.rgb=vec3(0.);');
  };
  const mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true;
  mesh.morphTargetInfluences = g.morphAttributes.position ? g.morphAttributes.position.map(() => 0) : undefined;
  const head = new THREE.Group(); const inner = new THREE.Group(); inner.scale.setScalar(SC); head.add(inner); inner.add(mesh);
  // глазные яблоки за щелями
  const eyes = []; let mouthDark = null;
  if (kind !== 'creature') EYE_UV.forEach(([u, w]) => {
    const s = surfAt(g, u, w); const r = .3; const e = makeEye(r, o.iris || ['#2a1c12', '#5e4028'], o.env);
    const out = new THREE.Vector3(s.p.x * .3, 0, 1).normalize(); const piv = new THREE.Group(); piv.position.copy(s.p).addScaledVector(out, -(r * 1.06)); inner.add(piv); piv.add(e);
    piv.lookAt(piv.position.clone().add(new THREE.Vector3(0, -.05, 1))); eyes.push(e);
  });
  // волосы: оболочка по скальпу
  let hair = null;
  if (false) {
    const hg = g.clone(); const P = hg.attributes.position, N = hg.attributes.normal, UV = hg.attributes.uv; const keep = [];
    for (let i = 0; i < P.count; i++) { const w = UV.getY(i), y = P.getY(i), z = P.getZ(i);
      const scalp = y > (kind === 'mia' ? 2.5 : 2.25) - (z < 0 ? (kind === 'mia' ? 1.2 : .9) : 0) - Math.max(0, -z) * .15; const off = scalp ? (kind === 'mia' ? .14 : .07) : -.05;
      P.setXYZ(i, P.getX(i) + N.getX(i) * off, y + N.getY(i) * off, z + N.getZ(i) * off); }
    hg.computeVertexNormals();
    const hairT = canvasTex(512, 512, (c, W, H) => { c.fillStyle = '#060403'; c.fillRect(0, 0, W, H); for (let i = 0; i < 5000; i++) { c.strokeStyle = `rgba(${30 + h1(i) * 35},${20 + h1(i) * 20},${12},${.25 + h1(i + 1) * .3})`; c.lineWidth = .6 + h1(i + 2); const x = h1(i * 3) * W, y = h1(i * 7) * H; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y + 20, x + (h1(i) - .5) * 14, y + 50); c.stroke(); } });
    const hm = new THREE.MeshPhysicalMaterial({ map: hairT, color: 0x555555, roughness: .65, sheen: .6, sheenColor: new THREE.Color(0x2a1a12), side: THREE.DoubleSide, transparent: false });
    hm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      if(vHairK<.5) discard;`).replace('void main() {', 'varying float vHairK;\nvoid main() {'); sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute float hairK; varying float vHairK;\nvoid main() { vHairK=hairK;'); };
    const hk = new Float32Array(P.count); for (let i = 0; i < P.count; i++) { const y = base.attributes.position.getY(i), z = base.attributes.position.getZ(i); hk[i] = y > (kind === 'mia' ? 2.5 : 2.25) - (z < 0 ? (kind === 'mia' ? 1.2 : .9) : 0) - Math.max(0, -z) * .15 ? 1 : 0; }
    hg.setAttribute('hairK', new THREE.BufferAttribute(hk, 1));
    hair = new THREE.Mesh(hg, hm); hair.castShadow = true; inner.add(hair);
  }
  return {
    head, inner, mesh, mat, U, eyes,
    open(l, r = l) { U.uOpenL.value = l; U.uOpenR.value = r; },
    look(ax, ay) { eyes.forEach(e => e.rotation.set(-ay, ax, 0)); },
    jaw(k) { if (mesh.morphTargetInfluences) mesh.morphTargetInfluences[0] = k; U.uMouth.value = k;  },
    tilt(k) { if (mesh.morphTargetInfluences && mesh.morphTargetInfluences.length > 1) mesh.morphTargetInfluences[1] = k; },
    eyeWorld(i = 0) { return eyes.length ? eyes[i].getWorldPosition(new THREE.Vector3()) : head.getWorldPosition(new THREE.Vector3()); },
  };
}
