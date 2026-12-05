import { create, handRotation, XR_JOINT_NAMES } from '../25th-procedural-hands/hands/src/index.js';
const OBJ = { phone: [{ shape: 'box', hx: .036, hy: .075, hz: .004 }, 'powerCylinder', [1,.3,0],[0,0,1]],
  remote: [{ shape: 'box', hx: .016, hy: .085, hz: .011 }, 'powerCylinder', [1,.4,0],[0,0,1]],
  mug: [{ shape: 'cylinder', r: .006, h: .05 }, 'hook', [0,-1,0],[0,0,-1]] };
const out = {};
for (const [k, [obj, grip, fd, pd]] of Object.entries(OBJ)) {
  const h = create({ seed: 1 }); h.setTarget('right', { pos: [0.12,-0.12,-0.38], rot: handRotation(fd, pd), pole: [0.4,-0.8,0.1] });
  for (let s=0;s<120;s++) h.update(1/60);
  const a = h.grasp('right', obj, grip);
  for (let s=0;s<120;s++) h.update(1/60);
  const J = {}; for (const n of [...XR_JOINT_NAMES, 'forearm']) { try { J[n] = h.joint('right', n).pos; } catch {} }
  const held = h.held ? h.held('right') : null; const o = (held && held.pos) ? held : a.obj;
  out[k] = { J, obj, pos: o.pos, rot: o.rot };
}
console.log(JSON.stringify(out));
