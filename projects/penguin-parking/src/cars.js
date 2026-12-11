// Four original stylised cars built from rounded side profiles (no real brands or designs).
// Controls (car.set): x, z, heading, eyes, eyeL, eyeR, lidL, lidR, hazard, mirrors, wiper, squash, shiver,
// frost, bodyFrost, beams, roll, battery {level, on}. Full list with ranges: notes/cars.md.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GLOW, SOFT } from './set.js';
import { clamp, lerp } from './util.js';

import { TYPES, BEV } from './dims.js';
export { TYPES };

function roundedShape(pts, r) {
  const s = new THREE.Shape(), n = pts.length, V = (p) => new THREE.Vector2(p[0], p[1]);
  for (let i = 0; i < n; i++) {
    const p = V(pts[i]), a = V(pts[(i - 1 + n) % n]), b = V(pts[(i + 1) % n]);
    const da = a.clone().sub(p), db = b.clone().sub(p);
    const ra = Math.min(r, da.length() * .45), rb = Math.min(r, db.length() * .45);
    const p1 = p.clone().add(da.normalize().multiplyScalar(ra)), p2 = p.clone().add(db.normalize().multiplyScalar(rb));
    if (i === 0) s.moveTo(p1.x, p1.y); else s.lineTo(p1.x, p1.y);
    s.quadraticCurveTo(p.x, p.y, p2.x, p2.y);
  }
  s.closePath(); return s;
}
// outward normal of profile segment a->b (clockwise profile)
const outN = (a, b) => { const d = new THREE.Vector2(b[0] - a[0], b[1] - a[1]).normalize(); return new THREE.Vector2(-d.y, d.x); };

// quad lying on profile segment a->b, across the width, lifted by off along the outward normal
function panelGeo(a, b, hw, off, inset = .12) {
  const n = outN(a, b), A = new THREE.Vector2(...a), B = new THREE.Vector2(...b), d = B.clone().sub(A).normalize();
  const A2 = A.clone().add(d.clone().multiplyScalar(inset)).add(n.clone().multiplyScalar(off));
  const B2 = B.clone().sub(d.clone().multiplyScalar(inset)).add(n.clone().multiplyScalar(off));
  const g = new THREE.BufferGeometry();
  // vertices (x, y=v, z=u)
  const P = [-hw, A2.y, A2.x, hw, A2.y, A2.x, hw, B2.y, B2.x, -hw, B2.y, B2.x];
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  const nn = [0, n.y, n.x]; g.setAttribute('normal', new THREE.Float32BufferAttribute([...nn, ...nn, ...nn, ...nn], 3));
  g.setIndex([0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]);
  return { g, A: A2, B: B2, n, d };
}
function sideGeo(poly, x, mirror) {
  const s = roundedShape(poly.map(([u, v]) => [mirror ? -u : u, v]), .1);
  const g = new THREE.ShapeGeometry(s, 6);
  g.computeBoundingBox(); const bb = g.boundingBox, uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (uv.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
  g.rotateY(mirror ? Math.PI / 2 : -Math.PI / 2); g.translate(x, 0, 0);
  return g;
}

// ---------- shared frost texture: R = growth threshold (edges first), G = crystal feathers ----------
let FROST_TEX = null;
function frostTex() {
  if (FROST_TEX) return FROST_TEX;
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d'), img = g.createImageData(N, N);
  const h = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); };
  const feather = document.createElement('canvas'); feather.width = feather.height = N;
  const fg = feather.getContext('2d'); fg.strokeStyle = '#fff'; fg.lineCap = 'round';
  let seed = 3; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const branch = (x, y, a, len, w, depth) => {
    if (depth > 4 || len < 3) return;
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    fg.lineWidth = w; fg.globalAlpha = .55 + R() * .4; fg.beginPath(); fg.moveTo(x, y); fg.lineTo(x2, y2); fg.stroke();
    const k = 3 + Math.floor(R() * 3);
    for (let i = 1; i <= k; i++) { const t = i / (k + 1), px = x + (x2 - x) * t, py = y + (y2 - y) * t;
      branch(px, py, a + .9 + R() * .3, len * .38, w * .6, depth + 1); branch(px, py, a - .9 - R() * .3, len * .38, w * .6, depth + 1); }
  };
  for (let i = 0; i < 26; i++) { const e = Math.floor(R() * 4), t = R() * N;
    const [x, y, a] = e === 0 ? [t, 0, Math.PI / 2] : e === 1 ? [t, N, -Math.PI / 2] : e === 2 ? [0, t, 0] : [N, t, Math.PI];
    branch(x, y, a + (R() - .5) * .9, 40 + R() * 70, 2.2, 0); }
  const fd = fg.getImageData(0, 0, N, N).data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N, v = y / N, edge = Math.min(u, 1 - u, v, 1 - v) * 2;
    const n = vn(x / 22, y / 22) * .6 + vn(x / 7, y / 7) * .4;
    const th = clamp(Math.pow(edge, .8) * .85 + (n - .5) * .45 + .06, 0, 1);
    const i = (y * N + x) * 4;
    img.data[i] = th * 255; img.data[i + 1] = Math.max(fd[i + 3], vn(x / 3, y / 3) * 120); img.data[i + 2] = 0; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  FROST_TEX = new THREE.CanvasTexture(c); FROST_TEX.colorSpace = THREE.NoColorSpace;
  return FROST_TEX;
}
function frostMat() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { map: { value: frostTex() }, uFrost: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D map; uniform float uFrost; varying vec2 vUv;
      void main(){ vec4 t = texture2D(map, vUv); float th = t.r;
        float a = smoothstep(th - .06, th + .015, uFrost * 1.08);
        float edge = smoothstep(th - .015, th + .015, uFrost * 1.08) - smoothstep(th + .015, th + .06, uFrost * 1.08);
        float fe = t.g; vec3 col = mix(vec3(.80,.88,.97), vec3(1.), fe);
        gl_FragColor = vec4(col + edge * .25, a * (.62 + .38 * fe)); }`,
  });
}
const beamGeo = new THREE.ConeGeometry(1.1, 6, 24, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 3);
function beamMat(color) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uI: { value: 0 }, col: { value: new THREE.Color(color) } },
    vertexShader: `varying float vz; varying vec3 vN, vV; void main(){ vz = position.z / 6.; vec4 mv = modelViewMatrix*vec4(position,1.);
      vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float uI; uniform vec3 col; varying float vz; varying vec3 vN, vV;
      void main(){ float f = pow(abs(dot(vN, vV)), 1.6); float a = uI * .2 * pow(1. - clamp(vz,0.,1.), 1.7) * f;
        gl_FragColor = vec4(col * a, a); }`,
  });
}

function batteryCanvas() { const c = document.createElement('canvas'); c.width = 160; c.height = 80; return c; }
function drawBattery(c, level, on) {
  const g = c.getContext('2d'); g.clearRect(0, 0, 160, 80);
  if (!on) return;
  const col = level < .3 ? '#ff3b30' : level < .7 ? '#ffb020' : '#3ce36b';
  g.shadowColor = col; g.shadowBlur = 10;
  g.strokeStyle = col; g.lineWidth = 7; g.beginPath(); g.roundRect(10, 12, 124, 56, 10); g.stroke();
  g.fillStyle = col; g.fillRect(136, 28, 14, 24);
  const bars = level <= 0.02 ? 0 : Math.max(1, Math.ceil(level * 4));
  for (let i = 0; i < bars; i++) g.fillRect(20 + i * 28.5, 22, 22, 36);
}

export function makeCar(typeName, color, opt = {}) {
  const T = TYPES[typeName], car = { type: typeName, T, color, id: opt.id };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  car.root = root; car.body = body;
  const hw = T.W / 2 - BEV;   // extrusion half depth (body side faces end at +-W/2)

  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: .45, metalness: .15 });
  car.bodyMat = bodyMat; car.baseColor = new THREE.Color(color);
  const geo = new THREE.ExtrudeGeometry(roundedShape(T.prof, T.round), { depth: hw * 2, bevelEnabled: true, bevelSize: BEV, bevelThickness: BEV, bevelSegments: 3, curveSegments: 6 });
  geo.translate(0, 0, -hw); geo.rotateY(-Math.PI / 2); geo.computeVertexNormals();
  const shell = new THREE.Mesh(geo, bodyMat); shell.castShadow = true; shell.receiveShadow = true; body.add(shell);

  const dark = new THREE.MeshStandardMaterial({ color: '#23262b', roughness: .7 });
  const front = T.prof[T.prof.length - 1][0] + BEV, rear = T.prof[0][0] - BEV;
  // bumpers
  for (const [u, s] of [[front, 1], [rear, -1]]) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(T.W + .04, .2, .22, 2, .07), dark); b.position.set(0, T.prof[0][1] + .02, u - s * .06); b.castShadow = true; body.add(b);
  }
  // grille (small, neutral)
  const gr = new THREE.Mesh(new RoundedBoxGeometry(T.eyeX * 1.1, .12, .04, 2, .03), dark); gr.position.set(0, T.eyeY - .12, front + .005); body.add(gr);

  // glass + frost
  const glassMat = new THREE.MeshStandardMaterial({ color: '#16233a', roughness: .12, metalness: .4, transparent: true, opacity: .82 });
  car.glassMat = glassMat;
  car.frostMat = frostMat();
  const panels = [];
  const addPanel = (seg, inset) => {
    if (!seg) return null;
    const a = T.prof[seg[0]], b = T.prof[seg[1]];
    const p = panelGeo(a, b, hw - .06, BEV + .012, inset); body.add(new THREE.Mesh(p.g, glassMat));
    const f = panelGeo(a, b, hw - .06, BEV + .02, inset); const fm = new THREE.Mesh(f.g, car.frostMat); fm.renderOrder = 3; body.add(fm);
    panels.push(p); return p;
  };
  car.ws = addPanel(T.ws, .1); addPanel(T.rw, .08);
  for (const m of [false, true]) {
    body.add(new THREE.Mesh(sideGeo(T.side, (m ? 1 : -1) * (T.W / 2 + .004), m), glassMat));
    const fm = new THREE.Mesh(sideGeo(T.side, (m ? 1 : -1) * (T.W / 2 + .01), m), car.frostMat); fm.renderOrder = 3; body.add(fm);
  }

  // snow caps on roof / hood / trunk
  const snow = new THREE.MeshStandardMaterial({ color: '#f4f8ff', roughness: 1 });
  car.snowCaps = [];
  for (const [key, th, shrink] of [['roof', .16, .12], ['hood', .09, .14], ['trunk', .08, .1]]) {
    if (!T[key]) continue;
    const a = T.prof[T[key][0]], b = T.prof[T[key][1]], n = outN(a, b);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) - shrink * 2;
    const m = new THREE.Mesh(new RoundedBoxGeometry(T.W - .26, th, len, 3, th * .45), snow);
    m.position.set(0, (a[1] + b[1]) / 2 + n.y * (BEV + th * .3), (a[0] + b[0]) / 2 + n.x * (BEV + th * .3));
    m.rotation.x = -Math.atan2(b[1] - a[1], b[0] - a[0]); m.castShadow = true;
    body.add(m); car.snowCaps.push(m);
  }

  // headlights = eyes, with lids, glow and beams
  car.eyes = [];
  for (const s of [-1, 1]) {
    const e = {};
    const pos = new THREE.Vector3(s * T.eyeX, T.eyeY, front + .006);
    const bez = new THREE.Mesh(new THREE.CircleGeometry(T.eyeR * 1.2, 28), dark); bez.position.copy(pos); body.add(bez);
    e.mat = new THREE.MeshBasicMaterial({ color: '#2a3340', toneMapped: false });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(T.eyeR, 28), e.mat); disc.position.copy(pos).add(new THREE.Vector3(0, 0, .004)); body.add(disc);
    // pupil-like highlight to read as an eye
    const hl = new THREE.Mesh(new THREE.CircleGeometry(T.eyeR * .28, 16), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, toneMapped: false }));
    hl.position.copy(pos).add(new THREE.Vector3(-s * T.eyeR * .0 - T.eyeR * .32, T.eyeR * .34, .006)); body.add(hl); e.hl = hl;
    e.lid = new THREE.Mesh(new THREE.CircleGeometry(T.eyeR * 1.08, 28).translate(0, -T.eyeR * 1.08, 0), bodyMat);
    e.lid.position.copy(pos).add(new THREE.Vector3(0, T.eyeR * 1.08, .01)); body.add(e.lid);
    e.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: '#fff1cf', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    e.glow.position.copy(pos).add(new THREE.Vector3(0, 0, .06)); body.add(e.glow);
    e.beamMat = beamMat('#fff0c8');
    e.beam = new THREE.Mesh(beamGeo, e.beamMat); e.beam.position.copy(pos); e.beam.rotation.x = .07; e.beam.renderOrder = 4; body.add(e.beam);
    car.eyes.push(e);
  }
  car.pool = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: SOFT, color: '#ffe9c4', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  car.pool.position.set(0, .03, front + 2.9); root.add(car.pool);

  // indicators (hazards) front + rear corners, with glow; taillights
  car.ind = [];
  const indMat = new THREE.MeshBasicMaterial({ color: '#5a3a10', toneMapped: false }); car.indMat = indMat;
  for (const [u, sz] of [[front + .008, 1], [rear - .008, -1]]) for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.2, .1), indMat);
    m.position.set(s * (T.W / 2 - .17), sz > 0 ? T.eyeY - .02 : T.eyeY + .12, u); if (sz < 0) m.rotation.y = Math.PI; body.add(m);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: '#ffa21f', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    gl.position.copy(m.position).add(new THREE.Vector3(0, 0, sz * .08)); gl.scale.set(1.9, 1.9, 1); body.add(gl); car.ind.push(gl);
  }
  car.tailMat = new THREE.MeshBasicMaterial({ color: '#7a1414', toneMapped: false });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.32, .14), car.tailMat); m.position.set(s * (T.W / 2 - .42), T.eyeY + .12, rear - .008); m.rotation.y = Math.PI; body.add(m); }

  // mirrors on pivots
  car.mirrors = [];
  const wsB = T.prof[T.ws[1]], beltV = T.side[3][1];
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(s * (T.W / 2), beltV + .06, wsB[0] - .12); body.add(p);
    const m = new THREE.Mesh(new RoundedBoxGeometry(.24, .14, .09, 2, .035), bodyMat); m.position.set(s * .14, 0, 0); m.castShadow = true; p.add(m);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(.18, .1), glassMat); g.position.set(s * .14, 0, -.047); g.rotation.y = Math.PI; p.add(g);
    p.userData.s = s; car.mirrors.push(p);
  }
  // wiper on the windshield plane
  {
    const p = car.ws, up = p.d.clone().multiplyScalar(-1);   // d points from roof-front down to hood; up = towards roof
    const base = p.B.clone().add(up.clone().multiplyScalar(.06)).add(p.n.clone().multiplyScalar(.02));
    const piv = new THREE.Group(); piv.position.set(-hw * .62, base.y, base.x);
    const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, up.y, up.x).normalize(), Z = new THREE.Vector3().crossVectors(X, Y);
    piv.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    const arm = new THREE.Mesh(new THREE.BoxGeometry(T.W * .5, .025, .025).translate(T.W * .25, 0, .012), dark); piv.add(arm);
    body.add(piv); car.wiper = piv;
  }
  // wheels (outside the squash group)
  car.wheels = [];
  const tyre = new THREE.MeshStandardMaterial({ color: '#17191c', roughness: .9 }), hub = new THREE.MeshStandardMaterial({ color: '#9aa0a8', metalness: .5, roughness: .4 });
  for (const a of T.axles) for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(s * (T.W / 2 - .1), T.wheelR, a); root.add(w);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(T.wheelR, T.wheelR, .26, 20).rotateZ(Math.PI / 2), tyre); t.castShadow = true; w.add(t);
    const h = new THREE.Mesh(new THREE.CircleGeometry(T.wheelR * .5, 12), hub); h.position.x = s * .135; h.rotation.y = s * Math.PI / 2; w.add(h);
    car.wheels.push(w);
  }
  // battery icon on the dashboard (seen through the windshield)
  if (opt.battery) {
    car.batC = batteryCanvas(); car.batTex = new THREE.CanvasTexture(car.batC); car.batTex.colorSpace = THREE.SRGBColorSpace;
    const p = car.ws, A = p.A, B = p.B;
    const c = B.clone().lerp(A, .3).add(p.n.clone().multiplyScalar(.004));   // just above the glass, under the frost
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.36, .18), new THREE.MeshBasicMaterial({ map: car.batTex, transparent: true, toneMapped: false, depthWrite: false }));
    m.position.set(-.3, c.y, c.x); m.quaternion.copy(car.wiper.quaternion); m.renderOrder = 2; body.add(m);
    car.batMesh = m; car.batKey = '';
  }

  car.state = {};
  car.set = (st) => {
    const S = Object.assign({ x: 0, z: 0, heading: 0, eyes: 0, eyeL: 1, eyeR: 1, lidL: 0, lidR: 0, hazard: 0, mirrors: 0, wiper: 0,
      squash: 0, shiver: 0, frost: 0, bodyFrost: 0, beams: 1, roll: 0, tail: .35, battery: null, warm: 0 }, st);
    car.state = S;
    root.position.set(S.x, 0, S.z); root.rotation.y = S.heading;
    const sq = S.squash; body.scale.set(1 + sq * .5, 1 - sq, 1 + sq * .3);
    body.position.x = Math.sin(S.shiver * 61) * .018 * (S.shiver ? 1 : 0); body.rotation.z = Math.sin(S.shiver * 47) * .012 * (S.shiver ? 1 : 0);
    const warmCol = new THREE.Color('#ffe2a6'), coldCol = new THREE.Color('#e9f2ff');
    car.eyes.forEach((e, i) => {
      const b = clamp(S.eyes * (i === 0 ? S.eyeL : S.eyeR));
      const lid = i === 0 ? S.lidL : S.lidR;
      const tint = coldCol.clone().lerp(warmCol, S.warm);
      e.mat.color.set('#2a3340').lerp(tint, b);
      e.glow.material.opacity = b * .9; e.glow.material.color.copy(tint); const gs = .45 + T.eyeR * 4.5 * b; e.glow.scale.set(gs, gs, 1);
      e.beamMat.uniforms.uI.value = b * S.beams; e.beamMat.uniforms.col.value.copy(tint);
      e.beam.visible = b * S.beams > .01;
      e.lid.visible = lid > .01; e.lid.scale.y = Math.max(.01, lid);
      e.hl.material.opacity = .5 * (1 - b) * (1 - lid);
    });
    car.pool.material.opacity = clamp(S.eyes * (S.eyeL + S.eyeR) / 2) * .32 * S.beams;
    car.pool.material.color.copy(coldCol.clone().lerp(warmCol, S.warm));
    car.indMat.color.set(S.hazard ? '#ffb030' : '#5a3a10'); car.ind.forEach((g) => (g.material.opacity = S.hazard ? .95 : 0));
    car.tailMat.color.set('#5a0f0f').lerp(new THREE.Color('#ff3030'), S.tail);
    car.mirrors.forEach((p) => (p.rotation.y = p.userData.s * S.mirrors * 1.25));
    car.wiper.rotation.z = S.wiper * 1.7;
    car.frostMat.uniforms.uFrost.value = S.frost;
    bodyMat.color.copy(car.baseColor).lerp(new THREE.Color('#dfe9f6'), S.bodyFrost * .5);
    bodyMat.roughness = .45 + S.bodyFrost * .4;
    car.wheels.forEach((w) => (w.children[0].rotation.x = S.roll / T.wheelR));
    if (car.batMesh) {
      const on = !!S.battery && S.battery.on; car.batMesh.visible = on;
      if (on) { const key = Math.round(S.battery.level * 40) + (on ? 'y' : 'n'); if (key !== car.batKey) { drawBattery(car.batC, S.battery.level, on); car.batTex.needsUpdate = true; car.batKey = key; } }
    }
  };
  car.set({});
  return car;
}

