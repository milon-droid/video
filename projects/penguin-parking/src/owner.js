// The owner: a bundled-up figure (long coat, scarf, fur hat), face mostly hidden. Simple walk, fob raise, head turns.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export function makeOwner(scene) {
  const O = { root: new THREE.Group() }; scene.add(O.root);
  const M = (c, r = .85) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const coat = M('#3e4b52'), scarfM = M('#b23a3a'), fur = M('#7a5c45', 1), skin = M('#e9c2a6', .7), dark = M('#1d2024'), mitt = M('#c9a227', 1);
  const cast = (m) => { m.castShadow = true; return m; };
  const body = new THREE.Group(); O.root.add(body); O.body = body;
  // legs + boots (swing from the hip)
  O.legs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * .11, .62, 0); body.add(hip);
    const leg = cast(new THREE.Mesh(new THREE.CylinderGeometry(.075, .07, .55, 10).translate(0, -.27, 0), dark)); hip.add(leg);
    const boot = cast(new THREE.Mesh(new RoundedBoxGeometry(.14, .12, .26, 2, .05), M('#2a211c'))); boot.position.set(0, -.56, .04); hip.add(boot);
    O.legs.push(hip);
  }
  const coatMesh = cast(new THREE.Mesh(new THREE.CylinderGeometry(.24, .36, 1.05, 18), coat)); coatMesh.position.y = .92; body.add(coatMesh);
  const chest = cast(new THREE.Mesh(new THREE.SphereGeometry(.27, 18, 12), coat)); chest.scale.set(1, .8, .85); chest.position.y = 1.42; body.add(chest);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), M('#c8b27a', .4)); b.position.set(0, .7 + i * .2, .3 - i * .022); body.add(b); }
  // arms on shoulder pivots
  O.arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * .3, 1.45, 0); body.add(sh);
    const arm = cast(new THREE.Mesh(new THREE.CylinderGeometry(.075, .085, .6, 10).translate(0, -.3, 0), coat)); sh.add(arm);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .06, 10), fur); cuff.position.y = -.58; sh.add(cuff);
    const m = cast(new THREE.Mesh(new THREE.SphereGeometry(.075, 12, 8), mitt)); m.scale.set(1, 1.2, .9); m.position.y = -.66; sh.add(m);
    sh.rotation.z = s * .12; O.arms.push(sh);
  }
  // key fob in the right mitten
  O.fob = new THREE.Group(); O.fob.position.set(0, -.72, .06); O.arms[1].add(O.fob);
  O.fob.add(new THREE.Mesh(new RoundedBoxGeometry(.05, .09, .025, 2, .01), dark));
  O.led = new THREE.Mesh(new THREE.CircleGeometry(.008, 8), new THREE.MeshBasicMaterial({ color: '#ff3020', toneMapped: false })); O.led.position.set(0, .025, .014); O.fob.add(O.led);
  // head: scarf wrapped high, eyes in a slit, fur hat with flaps
  const head = new THREE.Group(); head.position.set(0, 1.66, 0); body.add(head); O.head = head;
  const face = new THREE.Mesh(new THREE.SphereGeometry(.16, 18, 14), skin); face.scale.set(1, 1.08, 1); head.add(face);
  const scarf = cast(new THREE.Mesh(new THREE.CylinderGeometry(.19, .21, .2, 18), scarfM)); scarf.position.y = -.08; head.add(scarf);
  for (let i = 0; i < 3; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(.192 + i * .004, .192 + i * .004, .025, 18), M('#f1e6d0')); st.position.y = -.14 + i * .055; head.add(st); }
  const tail = cast(new THREE.Mesh(new RoundedBoxGeometry(.12, .42, .04, 2, .02), scarfM)); tail.position.set(.09, -.32, .2); tail.rotation.z = .12; head.add(tail);
  const hat = cast(new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .2, 18), fur)); hat.position.y = .13; head.add(hat);
  const hatTop = new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), fur); hatTop.scale.y = .45; hatTop.position.y = .23; head.add(hatTop);
  for (const s of [-1, 1]) { const flap = cast(new THREE.Mesh(new RoundedBoxGeometry(.06, .2, .16, 2, .03), fur)); flap.position.set(s * .19, .0, 0); head.add(flap); }
  const brim = new THREE.Mesh(new THREE.TorusGeometry(.2, .04, 8, 24), fur); brim.rotation.x = Math.PI / 2; brim.position.y = .05; head.add(brim);
  O.eyes = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), M('#ffffff', .3)); w.scale.set(1.15, .7, .5); w.position.set(s * .06, .025, .145); head.add(w);
    const p = new THREE.Mesh(new THREE.SphereGeometry(.016, 8, 6), dark); p.position.set(s * .06, .025, .16); head.add(p);
    const brow = new THREE.Mesh(new RoundedBoxGeometry(.07, .014, .02, 1, .006), M('#4a3628')); brow.position.set(s * .06, .065, .155); head.add(brow);
    O.eyes.push({ p, brow, s, x: s * .06 });
  }
  // st: x, z, heading, walk (phase in metres), armUp 0..1, headYaw, look (-1..1 eyes), squint 0..1, visible
  O.set = (st) => {
    O.root.visible = st.visible !== false;
    O.root.position.set(st.x || 0, 0, st.z || 0); O.root.rotation.y = st.heading || 0;
    const ph = (st.walk || 0) * 2.2, amp = st.walking ? .45 : 0;
    O.legs[0].rotation.x = Math.sin(ph) * amp; O.legs[1].rotation.x = -Math.sin(ph) * amp;
    body.position.y = st.walking ? Math.abs(Math.sin(ph)) * .03 : 0; body.rotation.z = st.walking ? Math.sin(ph) * .03 : 0;
    O.arms[0].rotation.x = -Math.sin(ph) * amp * .6;
    O.arms[1].rotation.x = -Math.sin(ph) * amp * .6 * (1 - (st.armUp || 0)) - (st.armUp || 0) * 1.35;
    O.led.visible = (st.led || 0) > .5;
    head.rotation.y = st.headYaw || 0; head.rotation.x = st.headPitch || 0;
    for (const e of O.eyes) { e.p.position.x = e.x + (st.look || 0) * .012; e.brow.position.y = .065 - (st.squint || 0) * .012; e.brow.rotation.z = -e.s * (st.squint || 0) * .35; }
  };
  O.set({ visible: false });
  return O;
}
