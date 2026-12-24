// Физика падения 992 мячей (Rapier) → public/balls.bin: Int16, 30 к/с, [x,y,z,qx,qy,qz,qw] на мяч
import RAPIER from '@dimforge/rapier3d-compat'; import fs from 'node:fs';
await RAPIER.init(); const w = new RAPIER.World({x: 0, y: -16, z: 0}); w.timestep = 1 / 60;
const N = 992, R = 0.3, HX = 3.0, HZ = 1.45, FR = 310; let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const wall = (x, y, z, hx, hy, hz) => w.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setFriction(0.3).setRestitution(0.35));
wall(0, -0.5, 0, 6, 0.5, 6); wall(HX + 0.5, 30, 0, 0.5, 30, 5); wall(-HX - 0.5, 30, 0, 0.5, 30, 5); wall(0, 30, HZ + 0.5, 6, 30, 0.5); wall(0, 30, -HZ - 0.5, 6, 30, 0.5);
const b = []; const out = new Int16Array(FR * N * 7); const PRE = 84; // часть мячей уже летит на первом кадре
for (let st = 0; st < FR * 2 + PRE; st++) {
  const want = Math.min(N, Math.floor((st + 1) * 2.75));
  while (b.length < want) { const k = b.length; const rb = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation((rnd() - 0.5) * 2 * (HX - R), 14.5 + (k % 5) * 0.7, (rnd() - 0.5) * 2 * (HZ - R)).setLinvel((rnd() - 0.5) * 2, -13, 0).setAngvel({x: rnd() * 8 - 4, y: rnd() * 8 - 4, z: rnd() * 8 - 4}).setCcdEnabled(false)); w.createCollider(RAPIER.ColliderDesc.ball(R).setRestitution(0.4).setFriction(0.35).setDensity(1), rb); b.push(rb); }
  w.step();
  if (st >= PRE && (st - PRE) % 2 === 0) { const f = (st - PRE) / 2; for (let i = 0; i < N; i++) { const o = (f * N + i) * 7; if (i >= b.length) { out[o + 1] = 30000; continue; } const p = b[i].translation(), q = b[i].rotation(); [p.x * 1000, p.y * 1000, p.z * 1000, q.x * 32000, q.y * 32000, q.z * 32000, q.w * 32000].forEach((v, j) => (out[o + j] = Math.max(-32767, Math.min(32767, v)))); } }
}
const ys = b.map((r) => r.translation().y).sort((a, c) => a - c); console.log('верх кучи', ys[N - 1].toFixed(2), 'медиана', ys[N / 2].toFixed(2)); fs.writeFileSync('public/balls.bin', Buffer.from(out.buffer));
