// Мир: земля (процедурный шейдер: пастбище, лоскуты полей, дорога, выкошенные буквы), трава с ветром, деревья,
// забор, облака, ЛЭП. Север = −Z. Стадо 1 — около (0,0,0), стадо 2 под ЛЭП — около z = −60, заставка — z = +40.
import { THREE, scene, mat, mesh, grp, at, canvasTex, rng, hash, U_TIME, clamp } from './core.js';
import { MEADOW, U_MOWTEX, U_MOWRECT } from './mow.js';

export const HERD2_Z = -140, END_Z = MEADOW.cz;

// ---------- земля
const groundMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .95 });
groundMat.onBeforeCompile = sh => {
  sh.uniforms.uMowTex = U_MOWTEX; sh.uniforms.uMowR = U_MOWRECT;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
    .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vWP; uniform sampler2D uMowTex; uniform vec4 uMowR;
    float hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float a=0.,s=.5; for(int i=0;i<5;i++){ a+=s*vn(p); p*=2.03; s*=.5; } return a; }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
    vec2 P=vWP.xz;
    float n=fbm(P*.18), n2=fbm(P*1.7), n3=fbm(P*6.);
    vec3 g1=vec3(.30,.52,.12), g2=vec3(.46,.66,.18), g3=vec3(.62,.70,.26);
    vec3 col=mix(g1,g2,smoothstep(.3,.7,n)); col=mix(col,g3,smoothstep(.62,.8,n2)*.5); col*=.85+.3*n3;
    // лоскуты полей за пастбищем: пшеница, пахота, кукуруза — полосами
    float past=max(abs(P.x)-30.,0.)+max(abs(P.y+50.)-125.,0.);
    if(past>0.){ vec2 c=floor((P+vec2(400.))/vec2(46.,64.)); float k=hh(c);
      vec3 f= k<.3?vec3(.80,.66,.32): k<.5?vec3(.52,.40,.24): k<.75?vec3(.42,.58,.16):vec3(.66,.72,.30);
      float rows=.5+.5*sin((k<.5?P.x:P.y)*3.2); f*=.86+.14*rows; f*=.9+.2*n2;
      col=mix(col,f,smoothstep(0.,6.,past)); }
    // просёлочная дорога вдоль x≈24
    float rd=abs(P.x-24.);
    if(rd<3.4){ vec3 a=vec3(.34,.34,.35)*(.9+.15*n3); float e=smoothstep(2.95,2.85,rd)*(1.-smoothstep(2.65,2.55,rd));
      a=mix(a,vec3(.92),e); float cl=step(rd,.07)*step(.5,fract(P.y*.08)); a=mix(a,vec3(.95,.78,.12),cl);
      col=mix(col,a,smoothstep(3.4,3.0,rd)); }
    // поляна покоса: выкошено — та же трава, светлее и ровнее (полоса газона); у края — тень от некошеной травы
    vec2 mu=(P-uMowR.xy)/uMowR.zw+.5;
    if(mu.x>0.&&mu.x<1.&&mu.y>0.&&mu.y<1.){ vec2 mv=vec2(mu.x,1.-mu.y); float m=texture2D(uMowTex,mv).r; float mb=texture2D(uMowTex,mv,3.5).r;
      col*=.86; col*=1.-.5*clamp(mb-m*.6,0.,1.)*(1.-m);
      vec3 lawn=mix(col*1.5,vec3(.56,.76,.26),.35)*(.95+.05*sin(P.x*5.+P.y*3.));
      col=mix(col,lawn,m); }
    diffuseColor.rgb*=col;`);
};
export const ground = mesh(new THREE.PlaneGeometry(1600, 1600, 1, 1), groundMat, false, true);
ground.rotation.x = -Math.PI / 2; scene.add(ground);

// ---------- трава: пучки по 7 травинок, InstancedMesh, ветер в вершинном шейдере
function clumpGeo() {
  const pos = [], col = [], idx = []; const r = rng(7); const SEG = 4;
  for (let b = 0; b < 7; b++) {
    const a = r() * Math.PI * 2, d = r() * .09, ox = Math.cos(a) * d, oz = Math.sin(a) * d;
    const hgt = .09 + r() * .15, wid = .013 + r() * .008, lean = (r() - .5) * .5, rot = r() * Math.PI, base = pos.length / 3;
    const cx = Math.cos(rot), cz = Math.sin(rot);
    for (let s = 0; s <= SEG; s++) {
      const k = s / SEG, w = wid * (1 - k * .92), y = hgt * k, bend = lean * k * k * hgt;
      for (const side of [-1, 1]) { pos.push(ox + cx * w * side + Math.cos(a) * bend, y, oz + cz * w * side + Math.sin(a) * bend);
        const c = .5 + .5 * k * k; col.push(c, c, c); }
      if (s < SEG) { const i = base + s * 2; idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  // нормали травы — вверх: мягкий, «игровой» свет без чёрных изнанок
  const nr = g.attributes.normal; for (let i = 0; i < nr.count; i++) nr.setXYZ(i, 0, 1, 0);
  return g;
}
const grassMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide });
grassMat.onBeforeCompile = sh => {
  sh.uniforms.uTime = U_TIME; sh.uniforms.uMowTex = U_MOWTEX; sh.uniforms.uMowR = U_MOWRECT;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform sampler2D uMowTex; uniform vec4 uMowR;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip=vec3(instanceMatrix[3][0],0.,instanceMatrix[3][2]);
      float wv=sin(uTime*2.1+ip.x*.45+ip.z*.3)*.6+sin(uTime*3.7+ip.x*1.3)*.25;
      vec2 mu=(ip.xz-uMowR.xy)/uMowR.zw+.5; float mw=(mu.x>0.&&mu.x<1.&&mu.y>0.&&mu.y<1.)?texture2D(uMowTex,vec2(mu.x,1.-mu.y)).r:0.;
      transformed.y*=1.-.85*mw; transformed.xz*=1.-.3*mw;
      float k=position.y*position.y*3.*(1.-mw);
      transformed.x+=wv*.09*k; transformed.z+=wv*.05*k;`);
};
const AREAS = [ // [x0,x1,z0,z1,плотность на м²]
  [-24, 24, -44, 10, 22], [-18, 18, HERD2_Z - 14, HERD2_Z + 12, 22], [-40, 40, -40, -16, 3], [-40, 40, 16, 30, 3], [18, 21, -100, 60, 18], [MEADOW.cx - MEADOW.w / 2 - 7, MEADOW.cx + MEADOW.w / 2 + 7, MEADOW.cz - MEADOW.h / 2 - 7, MEADOW.cz + MEADOW.h / 2 + 7, 30, true], [-45, 45, MEADOW.cz - 22, MEADOW.cz + 22, 4],
];
{
  const r = rng(42); const list = [];
  for (const [x0, x1, z0, z1, d, oval] of AREAS) { const n = Math.round((x1 - x0) * (z1 - z0) * d); for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
    if (oval) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, a = Math.atan2(z - cz, x - cx); const e = ((x - cx) / ((x1 - x0) / 2)) ** 2 + ((z - cz) / ((z1 - z0) / 2)) ** 2;
      if (e > .78 + .2 * Math.sin(a * 3 + 1) * Math.cos(a * 5) + (r() - .5) * .25) continue; } list.push([x, z]); } }
  const im = new THREE.InstancedMesh(clumpGeo(), grassMat, list.length); im.receiveShadow = true; im.castShadow = false;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), c = new THREE.Color();
  list.forEach(([x, z], i) => { const mead = Math.abs(z - MEADOW.cz) < MEADOW.h / 2 + 4 && Math.abs(x - MEADOW.cx) < MEADOW.w / 2 + 4; const sc = (.8 + r() * .5) * (mead ? 1.08 : 1); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.28); s.set(sc, sc * (.8 + r() * .6), sc); p.set(x, 0, z);
    m.compose(p, q, s); im.setMatrixAt(i, m);
    const v = r(); c.setRGB(.36 + v * .22, .62 + v * .16, .14 + v * .08); if (r() < .08) c.setRGB(.72, .70, .30); im.setColorAt(i, c); });
  im.frustumCulled = false; scene.add(im);
}

// ---------- цветы и камешки — мелкие детали переднего плана
{
  const r = rng(9); const n = 900; const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(.028, 6, 4), mat('#ffffff', { r: .6 }), n);
  const m = new THREE.Matrix4(), c = new THREE.Color(); const cols = ['#ffffff', '#ffe14a', '#f7f2d0', '#c9a6ff'];
  for (let i = 0; i < n; i++) { const a = AREAS[i % 2]; m.makeTranslation(a[0] + r() * (a[1] - a[0]), .2 + r() * .22, a[2] + r() * (a[3] - a[2])); fl.setMatrixAt(i, m); fl.setColorAt(i, c.set(cols[i % 4])); }
  scene.add(fl);
}

// ---------- дерево: изогнутый ствол, ветви, кроны из «облаков» листвы + листовые карточки со сферическими нормалями
const leafTex = canvasTex(256, 256, (x, w, h) => {
  const r = rng(3); x.clearRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = r() * 90, px = w / 2 + Math.cos(a) * d, py = h / 2 + Math.sin(a) * d, s = 14 + r() * 16, ro = r() * 6.28;
    x.save(); x.translate(px, py); x.rotate(ro); const l = 150 + r() * 80; x.fillStyle = `rgb(${l},${l},${l})`;
    x.beginPath(); x.ellipse(0, 0, s, s * .48, 0, 0, 6.28); x.fill(); x.restore(); }
});
function leafMat(center) {
  const m = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: .5, side: THREE.DoubleSide, roughness: .8 });
  m.onBeforeCompile = sh => { sh.uniforms.uC = { value: center }; sh.uniforms.uTime = U_TIME;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uC; uniform float uTime;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize((instanceMatrix*vec4(0.,0.,0.,1.)).xyz-uC+vec3(0.,.3,0.));')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 ip=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz; transformed+=vec3(sin(uTime*1.7+ip.y*2.+ip.x),0.,cos(uTime*1.3+ip.z*2.))*.025;`); };
  return m;
}
export function makeTree(seed, s = 1) {
  const r = rng(seed * 31 + 5), g = new THREE.Group();
  const bark = mat('#5a4330', { r: 1 });
  const pts = []; let x = 0, z = 0; for (let i = 0; i <= 6; i++) { pts.push(new THREE.Vector3(x, i * .75, z)); x += (r() - .5) * .25; z += (r() - .5) * .25; }
  const trunkGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .32, 10);
  // сужение ствола кверху + корневой «расклёш»
  const tp = trunkGeo.attributes.position; for (let i = 0; i < tp.count; i++) { const y = tp.getY(i), k = y / 4.5; const c = pts[0].clone().lerp(pts[6], clamp(k));
    const f = (1 - k * .55) * (1 + Math.max(0, .5 - y) * .9); tp.setX(i, c.x + (tp.getX(i) - c.x) * f); tp.setZ(i, c.z + (tp.getZ(i) - c.z) * f); }
  trunkGeo.computeVertexNormals(); g.add(mesh(trunkGeo, bark));
  const top = pts[6]; const blobs = [];
  for (let b = 0; b < 5; b++) { const a = b / 5 * 6.28 + r(); const len = 1.6 + r() * 1.2; const end = new THREE.Vector3(top.x + Math.cos(a) * len, top.y - .6 + r() * 1.6, top.z + Math.sin(a) * len);
    const mid = top.clone().lerp(end, .5); mid.y += .5;
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([pts[4].clone(), mid, end]), 10, .12, 6), bark)); blobs.push(end); }
  blobs.push(new THREE.Vector3(top.x, top.y + 1.4, top.z));
  const center = new THREE.Vector3(top.x, top.y + .6, top.z);
  const inner = mat('#3b6b1f', { r: 1 });
  for (const b of blobs) { const geo = new THREE.IcosahedronGeometry(1.25 + r() * .5, 3); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const n = 1 + (hash(v.x * 3 + v.y * 5 + v.z * 7 + seed) - .5) * .35; p.setXYZ(i, v.x * n, v.y * n * .85, v.z * n); }
    geo.computeVertexNormals(); g.add(at(mesh(geo, inner), b.x, b.y, b.z)); }
  // листовые карточки
  const N = 1100; const lm = new THREE.InstancedMesh(new THREE.PlaneGeometry(.95, .95), leafMat(center.clone()), N);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  for (let i = 0; i < N; i++) { const b = blobs[i % blobs.length]; const v = new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize().multiplyScalar(1.1 + r() * .75);
    v.y *= .85; v.add(b); e.set(r() * 6.28, r() * 6.28, r() * 6.28); q.setFromEuler(e); m.compose(v, q, new THREE.Vector3(1, 1, 1).multiplyScalar(.8 + r() * .5)); lm.setMatrixAt(i, m);
    const up = clamp((v.y - center.y + 2) / 4); c.setRGB(.30 + up * .28 + r() * .06, .52 + up * .2 + r() * .06, .12 + r() * .05); lm.setColorAt(i, c); }
  lm.castShadow = true; lm.receiveShadow = true;
  lm.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafTex, alphaTest: .5 });
  g.add(lm); g.scale.setScalar(s);
  return g;
}
// деревья: крупный дуб в стаде 1, ещё пара, лесополосы на горизонте
scene.add(at(makeTree(1, 1.25), -7.5, 0, -4), at(makeTree(2, 1.0), 13, 0, -17), at(makeTree(3, 1.1), 16, 0, HERD2_Z - 10), at(makeTree(4, .9), 9, 0, 10));
{ // дальние деревья — дешёвые кроны
  const r = rng(77); const inner = mat('#4a7a26', { r: 1 }); const bark = mat('#5a4330');
  for (let i = 0; i < 60; i++) { const side = i % 3; const x = side === 0 ? -60 - r() * 40 : side === 1 ? 50 + r() * 60 : -100 + r() * 200; const z = side === 2 ? -170 - r() * 30 : -150 + r() * 260;
    const s = 2 + r() * 2.5; const t = grp(at(mesh(new THREE.CylinderGeometry(.2, .3, s * 1.2, 6), bark, false), 0, s * .6, 0),
      at(mesh(new THREE.IcosahedronGeometry(s, 1), inner, false), 0, s * 1.6, 0)); scene.add(at(t, x, 0, z)); }
}

// ---------- забор: столбы + три проволоки
{
  const post = new THREE.CylinderGeometry(.06, .07, 1.3, 6), pm = mat('#7a5e41');
  const lines = [[-30, -30, -175, 30], [30, 30, -175, 30], [-30, 30, 30, 30]];
  for (const [x0, x1, z0, z1] of lines) { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 3.2);
    const im = new THREE.InstancedMesh(post, pm, n + 1); im.castShadow = im.receiveShadow = true; const m = new THREE.Matrix4();
    for (let i = 0; i <= n; i++) { m.makeTranslation(x0 + (x1 - x0) * i / n, .65, z0 + (z1 - z0) * i / n); im.setMatrixAt(i, m); } scene.add(im);
    for (const h of [.45, .8, 1.15]) { const w = mesh(new THREE.CylinderGeometry(.008, .008, len, 4), mat('#555', { m: .6, r: .4 }), false, false);
      w.position.set((x0 + x1) / 2, h, (z0 + z1) / 2); w.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x1 - x0, 0, z1 - z0).normalize()); scene.add(w); } }
}

// ---------- облака: пухлые, с плоским дном (как в рефе)
const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#c9d9ee', emissiveIntensity: .55, fog: false });
function cloud(seed, s) {
  const r = rng(seed), g = new THREE.Group();
  for (let i = 0; i < 16; i++) { const rr = (.5 + r() * .6) * (1 - Math.abs(i - 8) / 12); const sp = mesh(new THREE.IcosahedronGeometry(rr, 3), cloudMat, false, false);
    sp.position.set((i - 8) * .42 + (r() - .5) * .3, rr * .35 + r() * .25, (r() - .5) * .9); sp.scale.y = .8; g.add(sp); }
  g.scale.setScalar(s); return g;
}
{ const r = rng(5); for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.28 + r() * .2, d = 260 + r() * 160; scene.add(at(cloud(i + 10, 14 + r() * 14), Math.cos(a) * d, 55 + r() * 70, Math.sin(a) * d, r() * 6.28)); } }

// ---------- ЛЭП: решётчатые опоры и провисающие провода вдоль x (над стадом 2)
export const sparks = [];
export const power = new THREE.Group(); scene.add(power);
export const PYLONS = [-24, 24];
function pylon() {
  const g = new THREE.Group(), m = mat('#9aa3a8', { m: .7, r: .45 }); const H = 26;
  const bar = (a, b, r = .07) => { const d = b.clone().sub(a), o = mesh(new THREE.CylinderGeometry(r, r, d.length(), 5), m, true, false);
    o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(o); };
  const w = y => 2.6 * (1 - y / H) + .45; const P = (sx, sz, y) => new THREE.Vector3(sx * w(y), y, sz * w(y));
  const lv = [0, 4, 8, 12, 16, 20, 23, 26]; const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [sx, sz] of C) bar(P(sx, sz, 0), P(sx, sz, H), .12);
  for (let i = 0; i < lv.length - 1; i++) for (let k = 0; k < 4; k++) { const [ax, az] = C[k], [bx, bz] = C[(k + 1) % 4];
    bar(P(ax, az, lv[i]), P(bx, bz, lv[i + 1])); bar(P(bx, bz, lv[i]), P(ax, az, lv[i + 1])); bar(P(ax, az, lv[i + 1]), P(bx, bz, lv[i + 1])); }
  for (const y of [16, 21]) { const L = y === 16 ? 7 : 5.2; bar(new THREE.Vector3(-L, y, 0), new THREE.Vector3(L, y, 0), .14);
    bar(new THREE.Vector3(-L, y, 0), new THREE.Vector3(-.6, y + 2, 0)); bar(new THREE.Vector3(L, y, 0), new THREE.Vector3(.6, y + 2, 0)); }
  return g;
}
export const WIRE_Y = [[-7, 14.4], [7, 14.4], [-5.2, 19.4], [5.2, 19.4]]; // [z-смещение, высота подвеса]
{
  for (const x of PYLONS) { const p = pylon(); p.rotation.y = Math.PI / 2; at(p, x, 0, HERD2_Z); p.rotation.y = Math.PI / 2; power.add(p); }
  // провода идут вдоль x между опорами и дальше за кадр
  const wm = mat('#2b2f33', { m: .5, r: .5 });
  const spans = [[-110, PYLONS[0]], [PYLONS[0], PYLONS[1]], [PYLONS[1], 110]];
  for (const [dz, y] of WIRE_Y) for (const [x0, x1] of spans) { const pts = [];
    for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push(new THREE.Vector3(x0 + (x1 - x0) * k, y - Math.sin(k * Math.PI) * 2.4, HERD2_Z + dz)); }
    power.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, .035, 5), wm, true, false)); }
  // изоляторы — гирлянды стеклянных тарелок + точки искр
  const ins = mat('#7fb6c8', { r: .2, m: .1 });
  for (const x of PYLONS) for (const [dz, y] of WIRE_Y) { for (let k = 0; k < 6; k++) power.add(at(mesh(new THREE.CylinderGeometry(.18, .18, .06, 10), ins, false, false), x, y + .25 + k * .18, HERD2_Z + dz));
    sparks.push(new THREE.Vector3(x, y + .1, HERD2_Z + dz)); }
}
// искры: яркие точки (блум) — включаются из сюжета
const sparkTex = canvasTex(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(190,230,255,.9)'); g.addColorStop(1, 'rgba(120,180,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
const NSP = 260; const spGeo = new THREE.BufferGeometry(); const spPos = new Float32Array(NSP * 3); spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
export const sparkPts = new THREE.Points(spGeo, new THREE.PointsMaterial({ size: .5, map: sparkTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(4, 5, 6), toneMapped: false }));
sparkPts.frustumCulled = false; scene.add(sparkPts);
export function updateSparks(t, bursts) { // bursts: [{t0, i}] — разлёт искр из точки sparks[i]
  let n = 0;
  for (const b of bursts) { const age = t - b.t0; if (age < 0 || age > .7) continue; const o = sparks[b.i];
    for (let k = 0; k < 40 && n < NSP; k++, n++) { const h1 = hash(k + b.i * 13 + b.t0 * 7), h2 = hash(k * 3.1 + b.t0), h3 = hash(k * 7.7 + b.i);
      const vx = (h1 - .5) * 6, vy = (h2 - .3) * 5, vz = (h3 - .5) * 6;
      spPos[n * 3] = o.x + vx * age; spPos[n * 3 + 1] = o.y + vy * age - 6 * age * age; spPos[n * 3 + 2] = o.z + vz * age; } }
  for (let i = n; i < NSP; i++) spPos[i * 3 + 1] = -999;
  spGeo.attributes.position.needsUpdate = true;
}
