import { create, handRotation } from '../25th-procedural-hands/hands/src/index.js';
const rotv = (q, v) => { const [x,y,z,w]=q; const [a,b,c]=v; const ix=w*a+y*c-z*b, iy=w*b+z*a-x*c, iz=w*c+x*b-y*a, iw=-x*a-y*b-z*c; return [ix*w+iw*-x+iy*-z-iz*-y, iy*w+iw*-y+iz*-x-ix*-z, iz*w+iw*-z+ix*-y-iy*-x]; };
const kind = process.argv[2];
const obj = kind === 'mug' ? { shape: 'cylinder', r: .006, h: .05 } : { shape: 'box', hx: .036, hy: .075, hz: .004 };
const grip = kind === 'mug' ? 'hook' : 'powerCylinder';
const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[.7,.7,0],[.7,0,-.7],[-.7,0,-.7],[0,.7,-.7],[.7,-.7,0],[0,-.7,-.7]];
const res = [];
for (const fd of dirs) for (const pd of dirs) {
  const dot = fd[0]*pd[0]+fd[1]*pd[1]+fd[2]*pd[2]; if (Math.abs(dot) > .01) continue;
  const h = create({ seed: 1 }); h.setTarget('right', { pos: [0.12,-0.12,-0.38], rot: handRotation(fd, pd), pole: [0.4,-0.8,0.1] });
  for (let s=0;s<60;s++) h.update(1/60);
  let a; try { a = h.grasp('right', obj, grip); } catch { continue; }
  for (let s=0;s<60;s++) h.update(1/60);
  const ax = rotv(a.obj.rot, [0,1,0]);
  const th = h.joint('right','thumb-tip').pos, ix = h.joint('right','index-finger-tip').pos, wr = h.joint('right','wrist').pos;
  const wrErr = Math.hypot(wr[0]-.12, wr[1]+.12, wr[2]+.38);
  res.push({ fd, pd, axY: +ax[1].toFixed(2), thumbUp: +(th[1]-ix[1]).toFixed(3), thumbVsWrist: +(th[1]-wr[1]).toFixed(3), wrErr: +wrErr.toFixed(3) });
}
res.sort((p,q) => Math.abs(q.axY)-Math.abs(p.axY) || q.thumbUp-p.thumbUp);
console.log(res.filter(r=>r.wrErr<.05).slice(0,10).map(r=>JSON.stringify(r)).join('\n'));
