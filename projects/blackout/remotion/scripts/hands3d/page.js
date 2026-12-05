import * as THREE from 'three';
import { create, handRotation } from '../25th-procedural-hands/hands/src/index.js';
import { createThreeView } from '../25th-procedural-hands/hands/src/three-view.js';
const MUGX = Number(new URLSearchParams(location.search).get("mx") || -0.055);
const W = 420, H = 520;
const SKIN = '#cf9068', SLEEVE = '#7d2a3c';
const CAMS = JSON.parse(new URLSearchParams(location.search).get('cams') || 'null');
const grad = new THREE.DataTexture(new Uint8Array([120,120,120,255, 255,255,255,255]), 2, 1); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const toon = (c, vc) => new THREE.MeshToonMaterial({ color: c, vertexColors: !!vc, gradientMap: grad });
const outlineMat = new THREE.MeshBasicMaterial({ color: '#0c0a14', side: THREE.BackSide });
outlineMat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * 0.0016;'); };
function outlined(mesh) { const o = mesh.isSkinnedMesh ? new THREE.SkinnedMesh(mesh.geometry, outlineMat) : new THREE.Mesh(mesh.geometry, outlineMat); if (mesh.isSkinnedMesh) o.bind(mesh.skeleton, mesh.bindMatrix); o.frustumCulled = false; return o; }
function propMesh(obj, kind) {
  const g = new THREE.Group();
  let m;
  if (obj.shape === 'box') m = new THREE.Mesh(new THREE.BoxGeometry(obj.hx*2, obj.hy*2, obj.hz*2), toon(kind === 'phone' ? '#1d1f2a' : '#2b2b33'));
  else m = new THREE.Mesh(new THREE.CylinderGeometry(obj.r, obj.r, obj.h, 24), toon('#e8e2d6'));
  g.add(m, (() => { const o = new THREE.Mesh(m.geometry, outlineMat); o.scale.setScalar(1.06); return o; })());
  if (kind === 'phone') { const cam = new THREE.Mesh(new THREE.BoxGeometry(.02,.02,.004), toon('#444')); cam.position.set(-obj.hx+.014, obj.hy-.014, -obj.hz-.001); g.add(cam); const scr = new THREE.Mesh(new THREE.BoxGeometry(obj.hx*1.8, obj.hy*1.85, .001), toon('#3a6ea5')); scr.position.z = obj.hz+.0006; g.add(scr); }
  if (kind === 'remote') { const b = new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.004,16), toon('#d23')); b.rotation.x = Math.PI/2; b.position.set(0, obj.hy-.015, obj.hz+.002); g.add(b); }
  if (kind === 'mug') { const body = new THREE.Mesh(new THREE.CylinderGeometry(.042,.038,.1,32), toon('#e8e2d6')); body.position.set(MUGX, 0, 0); g.add(body); const o = new THREE.Mesh(body.geometry, outlineMat); o.position.copy(body.position); o.scale.setScalar(1.04); g.add(o); }
  g.position.fromArray(obj.pos); g.quaternion.fromArray(obj.rot);
  return g;
}
const OBJS = { phone: [{ shape: 'box', hx: .036, hy: .075, hz: .004 }, 'powerCylinder'], remote: [{ shape: 'box', hx: .016, hy: .085, hz: .011 }, 'powerCylinder'], mug: [{ shape: 'cylinder', r: .006, h: .05 }, 'hook'] };
const Q = new URLSearchParams(location.search).get('c');
const cells0 = [
  ['phone', { shape: 'box', hx: .036, hy: .075, hz: .004 }, 'powerCylinder', [1, .3, 0], [0, 0, 1]],
  ['remote', { shape: 'box', hx: .016, hy: .085, hz: .011 }, 'powerCylinder', [1, .4, 0], [0, 0, 1]],
  ['mug', { shape: 'cylinder', r: .006, h: .05 }, 'hook', [1, 0, 0], [0, 0, 1]],
];
const cells = Q ? JSON.parse(Q).map(([k, fd, pd]) => [k, OBJS[k][0], OBJS[k][1], fd, pd]) : cells0;
const out = document.createElement('canvas'); out.width = W * cells.length; out.height = CAMS ? H : H * JSON.parse(new URLSearchParams(location.search).get('a') || '[0,60,-60]').length; document.body.appendChild(out);
const ctx = out.getContext('2d');
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H); R.setClearColor('#efe7da');
cells.forEach(([kind, obj, grip, fd, pd], i) => {
  const target = [0.12, -0.12, -0.38];
  const h = create({ seed: 1 }); h.setTarget('right', { pos: target, rot: handRotation(fd, pd), pole: [0.4, -0.8, 0.1] });
  for (let s = 0; s < 120; s++) h.update(1 / 60);
  let att = null;
  try { att = h.grasp('right', obj, grip); } catch (e) { console.log(kind, 'ERR', e.message); }
  for (let s = 0; s < 120; s++) h.update(1 / 60);
  const view = createThreeView(h, { skinTone: SKIN, sleeveColour: SLEEVE });
  view.update();
  const scene = new THREE.Scene();
  const arm = view.arms.right.mesh; arm.material = toon('#ffffff', true);
  view.arms.left.group.visible = false;
  scene.add(view.group); view.arms.right.group.add(outlined(arm));
  const held = h.held ? h.held('right') : null;
  const o = (held && held.pos) ? held : (att && att.obj);
  if (o) scene.add(propMesh({ ...obj, pos: o.pos, rot: o.rot }, kind));
  console.log(kind, 'held', JSON.stringify(o && o.pos));
  scene.add(new THREE.AmbientLight('#fff', 1.2)); const dl = new THREE.DirectionalLight('#fff', 2.2); dl.position.set(-1, 1, .5); scene.add(dl);
  const wr = h.joint('right', 'wrist').pos;
  if (CAMS) { const C = CAMS[kind], PX = 1900, cam = new THREE.OrthographicCamera(-W / 2 / PX, W / 2 / PX, H / 2 / PX, -H / 2 / PX, .01, 5);
    const ctr = new THREE.Vector3(...C.c); const vd = new THREE.Vector3(...C.vd), up = new THREE.Vector3(...C.up);
    // сдвиг кадра ox/oy (в px) переводим в мир
    const rt = new THREE.Vector3(...C.right); ctr.addScaledVector(rt, -C.ox / PX).addScaledVector(up, C.oy / PX);
    const flip = new THREE.Vector3().crossVectors(vd, up).dot(rt) < 0;
    cam.position.copy(ctr).addScaledVector(vd, -1); cam.up.copy(up); cam.lookAt(ctr); R.render(scene, cam); ctx.save(); if (flip) { ctx.translate(i * W + W, 0); ctx.scale(-1, 1); ctx.drawImage(R.domElement, 0, 0); } else ctx.drawImage(R.domElement, i * W, 0); ctx.restore(); return; }
  const AZ = JSON.parse(new URLSearchParams(location.search).get('a') || '[0,60,-60]');
  AZ.forEach((az, row) => {
    const r = az / 57.3, d = .75, c = new THREE.Vector3(wr[0], wr[1] + .03, wr[2]);
    const cam = new THREE.PerspectiveCamera(20, W / H, .01, 5); cam.position.set(c.x + d * Math.sin(r), c.y + .12, c.z - d * Math.cos(r)); cam.lookAt(c);
    R.render(scene, cam); ctx.drawImage(R.domElement, i * W, row * H);
  });
});
window.DONE = true;
