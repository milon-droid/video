// Courtyard set: four panel blocks, snowy lot with parking lines, streetlamp, door with porch, balcony thermometer,
// sky with moon/stars, and two lighting rigs (night / dawn). buildSet(scene) rebuilds everything from scratch.
import * as THREE from 'three';
import { rng, clamp, lerp } from './util.js';

export const LOT = { half: 32, px: 32 };            // ground canvas covers x,z in [-32,32] m at 32 px per metre
import { ROWS } from './layout.js';
export { ROWS };
export const LAMP = new THREE.Vector3(14.4, 0, 8.2);
export const DOOR = new THREE.Vector3(6, 0, 17.45);   // door on block S, facing the courtyard (-z)
export const THERMO = new THREE.Vector3(10.2, 3.3, 16.4);

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function radialTex(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)', size = 128) {
  const c = canvas(size, size), g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const GLOW = radialTex();
export const SOFT = radialTex('rgba(255,255,255,.9)', 'rgba(255,255,255,0)', 64);

function facadeTex(base, seam, seed) {
  const c = canvas(256, 256), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${r() * .05})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 6, 2 + r() * 6); }
  g.strokeStyle = seam; g.lineWidth = 2;
  for (let x = 0; x <= 256; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let y = 0; y <= 256; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

function snowMat(c = '#f2f6fc') { return new THREE.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0 }); }

export function buildSet(scene) {
  const S = { group: new THREE.Group() }; scene.add(S.group);
  const add = (m, cast = false, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; S.group.add(m); return m; };
  const r = rng(7);

  // ---------- sky ----------
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, stars: { value: 1 } },
    vertexShader: `varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top, hor; uniform float stars; varying vec3 vp;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
      void main(){ float y = clamp(vp.y,0.,1.); vec3 c = mix(hor, top, pow(y,.55));
        vec3 q = floor(vp*420.); float s = step(.9975, h(q)) * smoothstep(.05,.35,y) * stars;
        gl_FragColor = vec4(c + vec3(s)*.9, 1.); }`,
  });
  S.sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMat); S.group.add(S.sky);
  S.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex('rgba(240,246,255,1)', 'rgba(170,200,255,0)', 128), fog: false, depthWrite: false, transparent: true }));
  S.moon.scale.set(60, 60, 1); S.group.add(S.moon);
  S.moonCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex('rgba(255,255,255,1)', 'rgba(255,255,255,0)', 64), fog: false, depthWrite: false, transparent: true }));
  S.moonCore.scale.set(14, 14, 1); S.group.add(S.moonCore);

  // ---------- ground ----------
  add(new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), snowMat('#eef3fa'))).position.y = -0.02;
  const N = LOT.half * 2 * LOT.px;
  S.baseCanvas = canvas(N, N); S.groundCanvas = canvas(N, N);
  {
    const g = S.baseCanvas.getContext('2d'), P = (v) => (v + LOT.half) * LOT.px;
    g.fillStyle = '#eef3fa'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 2600; i++) { // soft drifts
      const x = r() * N, y = r() * N, rad = 20 + r() * 120;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      const a = r() * .05; gr.addColorStop(0, r() < .5 ? `rgba(180,195,220,${a})` : `rgba(255,255,255,${a * 2})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // lot surface: compacted snow, slightly greyer
    g.fillStyle = 'rgba(170,185,210,.10)'; g.fillRect(P(-15), P(-14.5), 30 * LOT.px, 29 * LOT.px);
    // parking lines under snow: broken, faint
    g.lineCap = 'round';
    for (const zr of [ROWS.zA, ROWS.zB]) for (let i = 0; i <= ROWS.n; i++) {
      const x = ROWS.x0 - ROWS.space / 2 + i * ROWS.space;
      for (let z = zr - ROWS.len / 2; z < zr + ROWS.len / 2; z += .35) {
        if (r() < .3) continue;
        g.strokeStyle = `rgba(214,170,60,${.16 + r() * .16})`; g.lineWidth = 3.5;
        g.beginPath(); g.moveTo(P(x + (r() - .5) * .03), P(z)); g.lineTo(P(x), P(z + .3)); g.stroke();
      }
    }
    for (let i = 0; i < 1600; i++) { const x = r() * N, y = r() * N; g.fillStyle = `rgba(255,255,255,${.3 + r() * .5})`; g.fillRect(x, y, 2, 2); }
  }
  S.groundTex = new THREE.CanvasTexture(S.groundCanvas); S.groundTex.colorSpace = THREE.SRGBColorSpace; S.groundTex.anisotropy = 4;
  S.drawGround = (tracks = []) => {
    const g = S.groundCanvas.getContext('2d'); g.drawImage(S.baseCanvas, 0, 0);
    const P = (v) => (v + LOT.half) * LOT.px;
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const pass of [0, 1]) for (const tr of tracks) {
      if (tr.pts.length < 2) continue;
      g.strokeStyle = pass ? `rgba(150,165,190,${.55 * tr.a})` : `rgba(255,255,255,${.6 * tr.a})`;
      g.lineWidth = (pass ? .2 : .32) * LOT.px;
      g.beginPath(); g.moveTo(P(tr.pts[0][0]) + (pass ? 0 : 2), P(tr.pts[0][1]) + (pass ? 0 : 2));
      for (const p of tr.pts) g.lineTo(P(p[0]) + (pass ? 0 : 2), P(p[1]) + (pass ? 0 : 2));
      g.stroke();
    }
    S.groundTex.needsUpdate = true;
  };
  S.drawGround();
  const lot = add(new THREE.Mesh(new THREE.PlaneGeometry(64, 64).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: S.groundTex, roughness: 1 })));

  // ---------- blocks ----------
  const winM = [], winLit = [], winDawn = [];
  const blocks = [
    { cx: 0, cz: -23, lx: 64, lz: 11, floors: 5, face: [0, 1], color: '#c9cfd6', seed: 1 },
    { cx: 0, cz: 23, lx: 64, lz: 11, floors: 5, face: [0, -1], color: '#c9c0b4', seed: 2 },
    { cx: -24.5, cz: 0, lx: 11, lz: 35, floors: 5, face: [1, 0], color: '#cfcac4', seed: 3 },
    { cx: 24.5, cz: 0, lx: 11, lz: 35, floors: 4, face: [-1, 0], color: '#c7ccd2', seed: 4 },
  ];
  const FH = 2.9;
  for (const b of blocks) {
    const h = b.floors * FH + 0.6;
    const tex = facadeTex(b.color, 'rgba(0,0,0,.12)', b.seed); tex.repeat.set(Math.max(b.lx, b.lz) / 3, h / 2.9);
    const m = add(new THREE.Mesh(new THREE.BoxGeometry(b.lx, h, b.lz), new THREE.MeshStandardMaterial({ map: tex, roughness: .95 })), true, true);
    m.position.set(b.cx, h / 2, b.cz);
    const cap = add(new THREE.Mesh(new THREE.BoxGeometry(b.lx + .4, .45, b.lz + .4), snowMat()), false, true);
    cap.position.set(b.cx, h + .2, b.cz);
    // stripe under roof
    const stripe = add(new THREE.Mesh(new THREE.BoxGeometry(b.lx + .02, .5, b.lz + .02), new THREE.MeshStandardMaterial({ color: b.seed % 2 ? '#7f93a8' : '#b3876b', roughness: .9 })));
    stripe.position.set(b.cx, h - .6, b.cz);
    // windows on the courtyard face
    const [fx, fz] = b.face, along = fx === 0 ? b.lx : b.lz;
    const faceX = b.cx + fx * (b.lx / 2 + .02), faceZ = b.cz + fz * (b.lz / 2 + .02);
    const rot = Math.atan2(fx, fz);
    for (let f = 0; f < b.floors; f++) for (let u = -along / 2 + 1.6; u <= along / 2 - 1.2; u += 2.6) {
      const wx = fx === 0 ? b.cx + u : faceX, wz = fx === 0 ? faceZ : b.cz + u;
      if (b.seed === 2 && f === 0 && Math.abs(wx - DOOR.x) < 2.2) continue;     // door
      if (Math.abs(wx) > 30 || Math.abs(wz) > 30) continue;
      const M = new THREE.Matrix4().compose(new THREE.Vector3(wx, 1.65 + f * FH, wz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot, 0)), new THREE.Vector3(1, 1, 1));
      winM.push(M);
      const q = r();
      const warm = ['#ffcf7a', '#ffb860', '#ffe0a0', '#ff9f55'][Math.floor(r() * 4)];
      const lit = q < .27 ? warm : q < .30 ? '#8fb6ff' : '#1a2536';
      winLit.push(lit);
      winDawn.push(q < .14 ? warm : r() < .5 ? '#6f7f9c' : '#8c94b0');
      // some balconies
      if (b.seed === 2 && f > 0 && r() < .28 || (b.seed === 1 && f > 0 && r() < .2)) {
        const bal = add(new THREE.Mesh(new THREE.BoxGeometry(1.9, .9, .9).translate(0, 0, .45), new THREE.MeshStandardMaterial({ color: '#a9b1bb', roughness: .9 })), true);
        bal.position.set(wx, 0.55 + f * FH, wz); bal.rotation.y = rot;
        const bs = add(new THREE.Mesh(new THREE.BoxGeometry(1.95, .12, .95).translate(0, 0, .45), snowMat()));
        bs.position.set(wx, 1.05 + f * FH, wz); bs.rotation.y = rot;
      }
    }
  }
  S.windows = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.25, 1.45), new THREE.MeshBasicMaterial({ toneMapped: false }), winM.length);
  winM.forEach((M, i) => S.windows.setMatrixAt(i, M));
  S.winColors = { night: winLit.map((c) => new THREE.Color(c)), dawn: winDawn.map((c) => new THREE.Color(c)) };
  S.group.add(S.windows);
  // window sills with snow (one instanced strip)
  const sill = new THREE.InstancedMesh(new THREE.BoxGeometry(1.45, .1, .22), snowMat(), winM.length);
  winM.forEach((M, i) => { const m = M.clone().multiply(new THREE.Matrix4().makeTranslation(0, -.8, .08)); sill.setMatrixAt(i, m); });
  S.group.add(sill);

  // ---------- door + porch on block S ----------
  {
    const g = new THREE.Group(); g.position.copy(DOOR); g.rotation.y = Math.PI; S.group.add(g);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, .12), new THREE.MeshStandardMaterial({ color: '#3a3330' }));
    frame.position.set(0, 1.2 + .45, .02); g.add(frame);
    S.doorLight = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.15), new THREE.MeshBasicMaterial({ color: '#ffc477', toneMapped: false }));
    S.doorLight.position.set(0, 1.12 + .45, .09); g.add(S.doorLight);
    S.doorPivot = new THREE.Group(); S.doorPivot.position.set(-.63, .45, .14); g.add(S.doorPivot);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.26, 2.18, .07), new THREE.MeshStandardMaterial({ color: '#6b4a3a', roughness: .7 }));
    door.position.set(.63, 1.1, 0); door.castShadow = true; S.doorPivot.add(door);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(.06, .25, .06), new THREE.MeshStandardMaterial({ color: '#bbb', metalness: .6, roughness: .3 }));
    handle.position.set(1.12, 1.05, .07); S.doorPivot.add(handle);
    const steps = new THREE.Mesh(new THREE.BoxGeometry(2.6, .45, 1.8), new THREE.MeshStandardMaterial({ color: '#9ea3a8' }));
    steps.position.set(0, .22, .9); steps.receiveShadow = true; g.add(steps);
    const stepSnow = new THREE.Mesh(new THREE.BoxGeometry(2.62, .08, 1.82), snowMat()); stepSnow.position.set(0, .47, .9); g.add(stepSnow);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.8, .18, 2.0), new THREE.MeshStandardMaterial({ color: '#8d949b' }));
    canopy.position.set(0, 3.15, 1.0); canopy.castShadow = true; g.add(canopy);
    const cs = new THREE.Mesh(new THREE.BoxGeometry(2.85, .3, 2.05), snowMat()); cs.position.set(0, 3.38, 1.0); cs.castShadow = true; g.add(cs);
    S.porchBulb = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd28a', toneMapped: false }));
    S.porchBulb.position.set(0, 2.95, .35); g.add(S.porchBulb);
    S.porchGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: '#ffb35c', transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending }));
    S.porchGlow.scale.set(2.6, 2.6, 1); S.porchGlow.position.copy(S.porchBulb.position); g.add(S.porchGlow);
    S.porchLight = new THREE.PointLight('#ffb466', 30, 14, 2); S.porchLight.position.set(0, 2.7, .8); g.add(S.porchLight);
  }

  // ---------- streetlamp ----------
  {
    const g = new THREE.Group(); g.position.copy(LAMP); S.group.add(g);
    const metal = new THREE.MeshStandardMaterial({ color: '#3b4148', roughness: .6, metalness: .3 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.09, .14, 6.4), metal); pole.position.y = 3.2; pole.castShadow = true; g.add(pole);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1.6), metal); arm.rotation.z = Math.PI / 2; arm.position.set(-.75, 6.3, 0); g.add(arm);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(.18, .38, .32, 16), metal); head.position.set(-1.5, 6.2, 0); g.add(head);
    const snowCap = new THREE.Mesh(new THREE.SphereGeometry(.36, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), snowMat()); snowCap.scale.y = .45; snowCap.position.set(-1.5, 6.34, 0); g.add(snowCap);
    S.lampBulb = new THREE.Mesh(new THREE.CircleGeometry(.3, 20).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd59a', toneMapped: false }));
    S.lampBulb.position.set(-1.5, 6.03, 0); g.add(S.lampBulb);
    S.lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: '#ffa04a', transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending }));
    S.lampGlow.scale.set(5.5, 5.5, 1); S.lampGlow.position.set(-1.5, 5.95, 0); g.add(S.lampGlow);
    S.lampCone = new THREE.Mesh(new THREE.ConeGeometry(3.4, 6, 32, 1, true).translate(0, -3, 0),
      new THREE.MeshBasicMaterial({ color: '#ff9d4d', transparent: true, opacity: .07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    S.lampCone.position.set(-1.5, 6.0, 0); g.add(S.lampCone);
    S.lampLight = new THREE.PointLight('#ff9a45', 55, 28, 1.6); S.lampLight.position.set(-1.5, 5.6, 0); g.add(S.lampLight);
    const bank = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), snowMat()); bank.scale.set(1.3, .45, 1.1); bank.position.y = 0; g.add(bank);
  }

  // ---------- balcony thermometer (on a first-floor balcony of block S) ----------
  {
    // faces the window (residents read it from inside); the courtyard is seen past it
    const g = new THREE.Group(); g.position.copy(THERMO); S.group.add(g);
    const c = canvas(128, 512), x = c.getContext('2d');
    x.fillStyle = '#f4efe4'; x.beginPath(); x.roundRect(4, 4, 120, 504, 22); x.fill();
    x.fillStyle = '#2a2a2a'; x.font = 'bold 22px Inter, sans-serif'; x.textAlign = 'right';
    // scale +10 (top) .. -40 (bottom): y = 60 + (10 - T) * 7.6
    for (let T = 10; T >= -40; T -= 2) {
      const y = 60 + (10 - T) * 7.6, big = T % 10 === 0;
      x.fillRect(big ? 66 : 74, y - 1.5, big ? 22 : 14, 3);
      if (big) x.fillText(String(T), 60, y + 8);
    }
    x.fillStyle = '#c62d2d'; x.font = 'bold 26px Inter, sans-serif'; x.textAlign = 'center'; x.fillText('°C', 64, 40);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const th = new THREE.Group(); th.position.set(.55, .2, .09); g.add(th);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(.22, .88), new THREE.MeshStandardMaterial({ map: t, roughness: .6 }));
    th.add(board);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .66, 8), new THREE.MeshStandardMaterial({ color: '#e8f0ff', transparent: true, opacity: .5 }));
    tube.position.set(.035, -.02, .02); th.add(tube);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.024, 12, 8), new THREE.MeshBasicMaterial({ color: '#d02020' }));
    bulb.position.set(.035, -.38, .02); th.add(bulb);
    S.thermoCol = new THREE.Mesh(new THREE.BoxGeometry(.012, 1, .012).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: '#e02424' }));
    S.thermoCol.position.set(.035, -.36, .025); th.add(S.thermoCol);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.2, .16, 1.1), new THREE.MeshStandardMaterial({ color: '#9aa1a8' })); slab.position.set(-.4, -1.0, .55); slab.castShadow = true; g.add(slab);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.2, .95, .06), new THREE.MeshStandardMaterial({ color: '#b98d6d', roughness: .8 })); rail.position.set(-.4, -.5, 0); g.add(rail);
    const rs = new THREE.Mesh(new THREE.BoxGeometry(2.24, .1, .12), snowMat()); rs.position.set(-.4, 0, 0); g.add(rs);
    const post = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.4, .08), new THREE.MeshStandardMaterial({ color: '#7b5a45' })); post.position.set(.55, -.1, .04); g.add(post);
  }
  S.setThermo = (T) => { S.thermoCol.scale.y = clamp(.044 + (T + 40) * .01306, .01, .75); };  // matches the painted scale
  S.thermoPos = new THREE.Vector3(THERMO.x + .55, THERMO.y + .2, THERMO.z + .09);

  // ---------- snowbanks, trees ----------
  const bankMat = snowMat('#eef3fb');
  const bankGeo = new THREE.SphereGeometry(1, 14, 8);
  const banks = [];
  for (let x = -15; x <= 15; x += 1.6) { banks.push([x, -16.1]); banks.push([x, 16.2]); }
  for (let z = -13; z <= 13; z += 1.6) { banks.push([-16.3, z]); if (Math.abs(z - LAMP.z) > 1.5) banks.push([16.3, z]); }
  for (const [x, z] of banks) {
    if (Math.abs(x - DOOR.x) < 2.2 && z > 0) continue;
    const b = add(new THREE.Mesh(bankGeo, bankMat), false, true);
    b.scale.set(1.1 + r() * .7, .35 + r() * .35, .9 + r() * .4); b.position.set(x + (r() - .5) * .5, 0, z + (r() - .5) * .4);
  }
  const bark = new THREE.MeshStandardMaterial({ color: '#4a3d36', roughness: 1 });
  const treeAt = [[-19, -16], [-19.2, 12], [19.5, -14.5], [-9, 18.6], [12, 18.8], [-16.5, -17.5]];
  for (const [tx, tz] of treeAt) {
    const g = new THREE.Group(); g.position.set(tx, 0, tz); S.group.add(g);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, 5), bark); trunk.position.y = 2.5; trunk.castShadow = true; g.add(trunk);
    for (let i = 0; i < 9; i++) {
      const L = 1.4 + r() * 1.8, br = new THREE.Mesh(new THREE.CylinderGeometry(.03, .07, L), bark);
      const a = r() * Math.PI * 2, tilt = .5 + r() * .5, y = 2.4 + r() * 2.6;
      br.position.set(Math.sin(a) * Math.sin(tilt) * L / 2, y + Math.cos(tilt) * L / 2, Math.cos(a) * Math.sin(tilt) * L / 2);
      br.rotation.set(Math.cos(a) * tilt, 0, -Math.sin(a) * tilt); br.castShadow = true; g.add(br);
    }
  }

  // ---------- lights ----------
  S.hemi = new THREE.HemisphereLight('#3a5a8c', '#1a2233', 1); scene.add(S.hemi);
  S.sun = new THREE.DirectionalLight('#9fb8ff', 1.5);
  S.sun.castShadow = true; S.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(S.sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 160 });
  S.sun.shadow.bias = -0.0008; S.sun.shadow.normalBias = .03; S.sun.shadow.radius = 3;
  scene.add(S.sun, S.sun.target);
  scene.fog = new THREE.FogExp2('#0b1730', .012);

  const NIGHT = { hemiSky: '#4a6aa8', hemiGround: '#1c2638', hemi: 1.0, sun: '#a9c0ff', sunI: 1.6, top: '#040a1c', hor: '#1d3563', fog: '#0c1a36', fogD: .011, stars: 1, lamp: 1, exposure: .95 };
  const DAWN = { hemiSky: '#c8d3ef', hemiGround: '#e8d2da', hemi: 1.35, sun: '#ffc0a0', sunI: 2.1, top: '#6a8cc6', hor: '#f7c3c4', fog: '#dcc8d8', fogD: .007, stars: 0, lamp: 0, exposure: 1.0 };
  // mode: 'night' | 'dawn'; moonAz: radians (time-lapse sweep)
  S.setLight = (mode, moonAz = 0) => {
    const L = mode === 'dawn' ? DAWN : NIGHT;
    S.hemi.color.set(L.hemiSky); S.hemi.groundColor.set(L.hemiGround); S.hemi.intensity = L.hemi;
    S.sun.color.set(L.sun); S.sun.intensity = L.sunI;
    const dir = mode === 'dawn' ? new THREE.Vector3(38, 13, 22) : new THREE.Vector3(-26 * Math.cos(moonAz) + 18 * Math.sin(moonAz), 42, -22 * Math.cos(moonAz) - 14 * Math.sin(moonAz));
    S.sun.position.copy(dir); S.sun.target.position.set(0, 0, 0);
    skyMat.uniforms.top.value.set(L.top); skyMat.uniforms.hor.value.set(L.hor); skyMat.uniforms.stars.value = L.stars;
    scene.fog.color.set(L.fog); scene.fog.density = L.fogD;
    const md = dir.clone().normalize().multiplyScalar(330);
    S.moon.position.copy(md); S.moonCore.position.copy(md);
    S.moon.visible = S.moonCore.visible = mode !== 'dawn';
    S.lampLight.intensity = 55 * L.lamp; S.lampGlow.material.opacity = .75 * L.lamp; S.lampCone.visible = L.lamp > 0;
    S.lampBulb.material.color.set(L.lamp ? '#ffd59a' : '#d8d2c8');
    S.porchLight.intensity = mode === 'dawn' ? 6 : 30;
    const cols = S.winColors[mode === 'dawn' ? 'dawn' : 'night'];
    cols.forEach((c, i) => S.windows.setColorAt(i, c)); S.windows.instanceColor.needsUpdate = true;
    S.exposure = L.exposure; S.mode = mode;
  };
  S.setDoor = (open) => { S.doorPivot.rotation.y = -open * 1.6; S.doorLight.visible = open > .01; };
  S.setDoor(0);
  return S;
}
