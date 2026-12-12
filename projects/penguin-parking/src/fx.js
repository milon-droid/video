// Particles: falling snow, warm haze rising from the huddle, exhaust puff. All are pure functions of time (shaders),
// so any frame can be rendered on its own.
import * as THREE from 'three';
import { rng } from './util.js';

const softPoint = `float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .0, d);`;

export function makeSnow(scene, n = 2600) {
  const r = rng(11), pos = new Float32Array(n * 3), sz = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = r(); pos[i * 3 + 1] = r(); pos[i * 3 + 2] = r(); sz[i] = .5 + r(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('size', new THREE.BufferAttribute(sz, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uT: { value: 0 }, uC: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(46, 26, 46) }, uPx: { value: 1 }, uCol: { value: new THREE.Color('#ffffff') }, uA: { value: .8 } },
    vertexShader: `uniform float uT, uPx; uniform vec3 uC, uBox; attribute float size; varying float vA;
      void main(){ vec3 p = position * uBox;
        p += vec3(uT * (.6 + .4 * size) + sin(uT * .7 + position.y * 40.) * .6, -uT * (1.1 + .5 * size), uT * .3 + cos(uT * .9 + position.x * 30.) * .5);
        p = mod(p, uBox) - uBox * .5 + uC;
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = min(uPx * 16., uPx * (2.2 + size * 2.4) * 28. / max(1., -mv.z)); vA = clamp((-mv.z - 1.) / 3., 0., 1.); }`,
    fragmentShader: `uniform vec3 uCol; uniform float uA; varying float vA; void main(){ ${softPoint} gl_FragColor = vec4(uCol, a * uA * vA); }`,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
  return { pts, set: (t, center, px, amount = 1, col = '#ffffff') => { m.uniforms.uT.value = t; m.uniforms.uC.value.copy(center); m.uniforms.uPx.value = px; m.uniforms.uA.value = .85 * amount; m.uniforms.uCol.value.set(col); pts.visible = amount > 0; } };
}

// warm haze: soft blobs rising between the cars of the huddle
export function makeHaze(scene, n = 420) {
  const r = rng(21), pos = new Float32Array(n * 3), sd = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); pos[i * 3] = Math.cos(a) * d; pos[i * 3 + 1] = r(); pos[i * 3 + 2] = Math.sin(a) * d; sd[i] = r(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.BufferAttribute(sd, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uC: { value: new THREE.Vector3() }, uR: { value: 9 }, uI: { value: 0 }, uPx: { value: 1 }, uH: { value: 7 } },
    vertexShader: `uniform float uT, uR, uPx, uH; uniform vec3 uC; attribute float seed; varying float vA;
      void main(){ float y = fract(position.y + uT * (.05 + .05 * seed));
        vec3 p = uC + vec3(position.x * uR + sin(uT * .5 + seed * 20.) * .8, .4 + y * uH, position.z * uR + cos(uT * .4 + seed * 17.) * .8);
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * (90. + seed * 120.) * (.6 + y) / max(1., -mv.z);
        vA = smoothstep(0., .15, y) * (1. - smoothstep(.55, 1., y)); }`,
    fragmentShader: `uniform float uI; varying float vA; void main(){ ${softPoint} gl_FragColor = vec4(vec3(1., .62, .32) * a * vA * uI * .085, 1.); }`,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts);
  return { set: (t, center, radius, intensity, px) => { m.uniforms.uT.value = t; m.uniforms.uC.value.copy(center); m.uniforms.uR.value = radius; m.uniforms.uI.value = intensity; m.uniforms.uPx.value = px; pts.visible = intensity > .001; } };
}

// exhaust: puffs from a point, age = seconds since engine start
export function makeExhaust(scene, n = 60) {
  const r = rng(31), sd = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) sd[i] = r();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(sd, 3));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uAge: { value: -1 }, uP: { value: new THREE.Vector3() }, uDir: { value: new THREE.Vector3(0, 0, -1) }, uPx: { value: 1 } },
    vertexShader: `uniform float uAge, uPx; uniform vec3 uP, uDir; varying float vA;
      void main(){ float born = position.x * 2.2; float a = uAge - born; float life = 1.6 + position.y;
        float k = clamp(a / life, 0., 1.);
        vec3 p = uP + uDir * (k * 1.8) + vec3((position.z - .5) * k * 1.4, k * k * 2.2, (position.y - .5) * k * 1.2);
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * (40. + 260. * k) / max(1., -mv.z);
        vA = (a > 0. && a < life) ? (1. - k) * smoothstep(0., .1, k) : 0.; }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .1, d); gl_FragColor = vec4(vec3(.93, .95, 1.), a * vA * .55); }`,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts);
  return { set: (age, p, dir, px) => { m.uniforms.uAge.value = age; m.uniforms.uP.value.copy(p); m.uniforms.uDir.value.copy(dir); m.uniforms.uPx.value = px; pts.visible = age > 0 && age < 6; } };
}
