// Спальня: свет фонаря сквозь жалюзи (прожектор с маской-«куки» + тени), объёмные лучи-срезы, пылинки,
// кровать с одеялом по рельефу тел, тумбочки, лампа, часы 3:33, шкаф, стул с одеждой, дверь.
import { THREE, scene, canvasTex, noiseTex, clamp, lerp, V3, h1 } from './core.js';

const M = (c, r = .8, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
const box = (w, h, d, mat, x, y, z, par = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
export const ROOM = { x0: -2.2, x1: 2.2, z0: -2.6, z1: 2.5, h: 2.6 };
export const BED = { x0: -.82, x1: .82, z0: -2.55, z1: -.5, top: .56 };

// --- маска жалюзи: горизонтальные ламели + переплёт ---
export const blindsTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  const grd = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * .5); grd.addColorStop(0, '#fff'); grd.addColorStop(.75, '#ccc'); grd.addColorStop(1, '#000');
  g.fillStyle = grd; g.fillRect(w * .14, h * .12, w * .72, h * .76);
  g.fillStyle = '#000';
  for (let i = 0; i < 26; i++) { const y = h * .12 + i * h * .76 / 26; g.fillRect(0, y, w, h * .76 / 26 * .55); }
  g.fillRect(w * .495, 0, w * .02, h); // переплёт
  g.globalAlpha = .5; for (let i = 0; i < 5; i++) { g.fillRect(w * (.2 + h1(i) * .6), h * (.12 + h1(i + 9) * .7), w * .05, h * .012); } // погнутые ламели
}, false);
blindsTex.wrapS = blindsTex.wrapT = THREE.ClampToEdgeWrapping;

// --- свет ---
export const street = new THREE.SpotLight(0x8fb4ff, 260, 14, .30, .25, 1.6);
street.position.set(5.2, 3.15, .85); street.target.position.set(-1.6, .35, 1.25); scene.add(street, street.target);
street.map = blindsTex; street.castShadow = true; street.shadow.mapSize.set(1536, 1536); street.shadow.bias = -.0004; street.shadow.normalBias = .01; street.shadow.camera.near = 2; street.shadow.camera.far = 12;
export const amb = new THREE.HemisphereLight(0x1a2a48, 0x050608, .32); scene.add(amb);
export const lamp = new THREE.PointLight(0xffc996, 0, 7, 1.7); lamp.position.set(-1.25, 1.0, -2.25); lamp.castShadow = true; lamp.shadow.mapSize.set(512, 512); lamp.shadow.bias = -.003; scene.add(lamp);
export const rim = new THREE.PointLight(0x9ec4ff, 0, 3, 2); scene.add(rim);      // подсветка для скримеров/крупных планов
export const under = new THREE.SpotLight(0xd8e4ff, 0, 4, .6, .6, 2); scene.add(under, under.target);

// --- стены, пол, потолок ---
const wallT = noiseTex(256, 256, 2, 3, 150, 215); wallT.repeat.set(3, 2);
const wallM = M(0x6d7486, .92, { roughnessMap: wallT, bumpMap: wallT, bumpScale: .4 });
const floorT = canvasTex(512, 512, (g, w, h) => {
  for (let i = 0; i < 8; i++) { const c = 70 + h1(i) * 30; g.fillStyle = `rgb(${c},${c * .72},${c * .5})`; g.fillRect(0, i * h / 8, w, h / 8 - 2); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, i * h / 8 + h / 8 - 2, w, 2);
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(30,18,8,${.05 + h1(i * 40 + k) * .1})`; g.fillRect(h1(k * 3 + i) * w, i * h / 8 + h1(k + i * 7) * h / 8, 60 + h1(k) * 140, 1.5); } }
});
floorT.repeat.set(2.5, 2.5);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.1), M(0xffffff, .55, { map: floorT })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -.05); floor.receiveShadow = true; scene.add(floor);
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 5.1), wallM); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, ROOM.h, -.05); ceil.receiveShadow = true; scene.add(ceil);
function wall(w, h, x, y, z, ry) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); return m; }
wall(4.4, ROOM.h, 0, ROOM.h / 2, ROOM.z0, 0);                 // за изголовьем
wall(4.4, ROOM.h, 0, ROOM.h / 2, ROOM.z1, Math.PI);           // перед кроватью
wall(5.1, ROOM.h, ROOM.x0, ROOM.h / 2, -.05, Math.PI / 2);   // левая
// правая стена с окном (z .1..1.1, y 1.0..2.2)
const WZ0 = .1, WZ1 = 1.1, WY0 = 1.0, WY1 = 2.2;
wall(WZ0 - ROOM.z0, ROOM.h, ROOM.x1, ROOM.h / 2, (WZ0 + ROOM.z0) / 2, -Math.PI / 2);
wall(ROOM.z1 - WZ1, ROOM.h, ROOM.x1, ROOM.h / 2, (WZ1 + ROOM.z1) / 2, -Math.PI / 2);
wall(WZ1 - WZ0, WY0, ROOM.x1, WY0 / 2, (WZ0 + WZ1) / 2, -Math.PI / 2);
wall(WZ1 - WZ0, ROOM.h - WY1, ROOM.x1, (ROOM.h + WY1) / 2, (WZ0 + WZ1) / 2, -Math.PI / 2);
const glass = new THREE.Mesh(new THREE.PlaneGeometry(WZ1 - WZ0, WY1 - WY0), new THREE.MeshBasicMaterial({ color: 0x0c1a33 })); glass.position.set(ROOM.x1 + .04, (WY0 + WY1) / 2, (WZ0 + WZ1) / 2); glass.rotation.y = -Math.PI / 2; scene.add(glass);
const slatM = M(0xb9c2cf, .5);
for (let i = 0; i < 26; i++) { const s = box(.035, .012, WZ1 - WZ0 + .06, slatM, ROOM.x1 - .05, WY0 + .02 + i * (WY1 - WY0) / 26, (WZ0 + WZ1) / 2); s.rotation.z = .5; s.castShadow = false; }
box(.06, .05, WZ1 - WZ0 + .14, M(0xdddddd, .6), ROOM.x1 - .04, WY0 - .02, (WZ0 + WZ1) / 2); // подоконник
// плинтусы
box(4.4, .08, .02, M(0xcfcfcf, .6), 0, .04, ROOM.z0 + .01); box(.02, .08, 5.1, M(0xcfcfcf, .6), ROOM.x0 + .01, .04, -.05);

// --- кровать ---
const woodT = noiseTex(256, 64, 1, 5, 60, 110); woodT.repeat.set(1, 4);
const woodM = M(0x3a2618, .6, { roughnessMap: woodT });
box(1.74, 1.05, .07, woodM, 0, .52, BED.z0 - .02);           // изголовье
box(1.74, .3, 2.08, woodM, 0, .2, (BED.z0 + BED.z1) / 2);    // рама
box(1.64, .2, 1.98, M(0xd6d2c8, .9), 0, .44, (BED.z0 + BED.z1) / 2); // матрас
// подушки
const pillowM = M(0xc9cfd8, .95, { bumpMap: noiseTex(128, 128, 3, 8), bumpScale: .3 });
export const pillows = [-.42, .42].map(x => { const g = new THREE.SphereGeometry(.5, 48, 24); g.scale(.34, .07, .21); const m = new THREE.Mesh(g, pillowM); m.position.set(x, BED.top + .05, BED.z0 + .3); m.castShadow = m.receiveShadow = true; scene.add(m); return m; });

// --- одеяло по рельефу тел ---
export const BODIES = []; // {x,z,rx,rz,h} эллипсоиды под одеялом (обновляются позами)
const blT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7c8696'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${h1(i) > .5 ? 255 : 0},${h1(i) > .5 ? 255 : 0},255,${.04})`; g.fillRect(h1(i * 2) * w, h1(i * 3) * h, 1 + h1(i * 5) * 3, 1); } for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, y, w, 1); } });
blT.repeat.set(5, 5);
const blanketM = new THREE.MeshPhysicalMaterial({ color: 0x8a94a8, roughness: .95, sheen: 1, sheenRoughness: .6, sheenColor: new THREE.Color(0x8899bb), map: blT, side: THREE.DoubleSide });
const BW2 = 2.0, BL = 1.75, NX = 110, NZ = 100;
const blanketG = new THREE.PlaneGeometry(BW2, BL, NX, NZ); blanketG.rotateX(-Math.PI / 2);
export const blanket = new THREE.Mesh(blanketG, blanketM); blanket.position.set(0, 0, BED.z1 - BL / 2 + .22); blanket.castShadow = blanket.receiveShadow = true; scene.add(blanket);
const bP = blanketG.attributes.position, bBase = bP.array.slice();
export function blanketH(x, z) { // x,z мира → высота
  const edge = Math.max(Math.abs(x) - .8, 0, z - (BED.z1 + .02));
  let y = BED.top + .02 - edge * edge * 6 - edge * .9; y = Math.max(y, .06 + edge * .05);
  for (const b of BODIES) { const dx = (x - b.x) / b.rx, dz = (z - b.z) / b.rz; const d = dx * dx + dz * dz; if (d < 1.6) y = Math.max(y, BED.top + .02 + b.h * Math.pow(Math.max(0, 1 - d / 1.6), .7)); }
  y += Math.sin(x * 13 + z * 4) * .006 + Math.sin(x * 4 - z * 17) * .004 + (h1(Math.floor(x * 7) + Math.floor(z * 5) * 31) - .5) * .004;
  return y;
}
export function updateBlanket() {
  for (let i = 0; i < bP.count; i++) { const x = bBase[i * 3], z = bBase[i * 3 + 2] + blanket.position.z; bP.array[i * 3 + 1] = blanketH(x, z); }
  bP.needsUpdate = true; blanketG.computeVertexNormals();
}

// --- тумбочки, лампа, часы ---
box(.46, .55, .4, woodM, -1.22, .275, -2.3); box(.46, .55, .4, woodM, 1.22, .275, -2.3);
const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, .28, 24), M(0x2b2b30, .4, { metalness: .6 })); lampBase.position.set(-1.25, .69, -2.3); lampBase.castShadow = true; scene.add(lampBase);
export const shadeM = new THREE.MeshStandardMaterial({ color: 0xe8dcc4, roughness: .9, side: THREE.DoubleSide, emissive: 0xffa860, emissiveIntensity: 0 });
const shade = new THREE.Mesh(new THREE.CylinderGeometry(.11, .17, .2, 32, 1, true), shadeM); shade.position.set(-1.25, .92, -2.3); scene.add(shade);
lamp.position.set(-1.25, .9, -2.3);
export const clockCv = document.createElement('canvas'); clockCv.width = 256; clockCv.height = 96;
export const clockTex = new THREE.CanvasTexture(clockCv); clockTex.colorSpace = THREE.SRGBColorSpace;
export function setClock(txt) { const g = clockCv.getContext('2d'); g.fillStyle = '#050000'; g.fillRect(0, 0, 256, 96); g.font = 'bold 74px "Plex"'; g.textAlign = 'center'; g.fillStyle = '#ff2a12'; g.shadowColor = '#ff2a12'; g.shadowBlur = 12; g.fillText(txt, 128, 76); clockTex.needsUpdate = true; }
const clock = new THREE.Group(); clock.position.set(1.18, .6, -2.25); clock.rotation.y = -.5; scene.add(clock);
box(.2, .09, .08, M(0x111111, .3), 0, 0, 0, clock);
const face = new THREE.Mesh(new THREE.PlaneGeometry(.17, .065), new THREE.MeshBasicMaterial({ map: clockTex, color: 0xffffff })); face.position.z = .041; clock.add(face);
export const clockGlow = new THREE.PointLight(0xff2a12, .25, .9, 2); clockGlow.position.set(1.12, .62, -2.1); scene.add(clockGlow);
// стакан воды и телефон на тумбочке Ноа
box(.08, .008, .16, M(0x0a0a0c, .2), -1.12, .555, -2.2);

// --- шкаф (приоткрыт, щель чёрная), стул с одеждой, дверь, картина ---
box(.6, 2.1, 1.0, woodM, ROOM.x0 + .32, 1.05, 1.05);
const gap = new THREE.Mesh(new THREE.PlaneGeometry(.04, 1.9), new THREE.MeshBasicMaterial({ color: 0x000000 })); gap.position.set(ROOM.x0 + .63, 1.05, 1.05); gap.rotation.y = Math.PI / 2; scene.add(gap);
box(.04, 2.0, .85, M(0x2c2a2a, .7), .9, 1.0, ROOM.z1 - .03).rotation.y = Math.PI / 2;
box(.9, 2.05, .04, M(0x37302a, .6), .9, 1.025, ROOM.z1 - .03);
const chair = new THREE.Group(); chair.position.set(1.55, 0, 1.75); chair.rotation.y = -2.4; scene.add(chair);
box(.45, .04, .45, woodM, 0, .46, 0, chair); box(.45, .5, .04, woodM, 0, .72, -.2, chair); [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]].forEach(([x, z]) => box(.03, .46, .03, woodM, x, .23, z, chair));
const coat = new THREE.Mesh(new THREE.SphereGeometry(.3, 24, 16), M(0x1c1d22, .95)); coat.scale.set(.85, 1.1, .5); coat.position.set(0, .82, -.17); chair.add(coat); coat.castShadow = true; // «кто-то сидит?»
const frame = box(.55, .4, .03, M(0x1a1a1a, .5), 0, 1.75, ROOM.z0 + .03);
const art = new THREE.Mesh(new THREE.PlaneGeometry(.48, .33), M(0x3a4250, .9)); art.position.set(0, 1.75, ROOM.z0 + .05); scene.add(art);

// --- объёмный луч: срезы с той же маской жалюзи ---
const lightMat = new THREE.Matrix4();
const volU = { uL: { value: lightMat }, uCk: { value: blindsTex }, uK: { value: 1 }, uT: { value: 0 } };
const volMat = new THREE.ShaderMaterial({
  uniforms: volU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: `uniform mat4 uL; uniform sampler2D uCk; uniform float uK,uT; varying vec3 vW;
  float h(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
  void main(){ vec4 q=uL*vec4(vW,1.); if(q.w<=0.) discard; vec2 uv=q.xy/q.w*.5+.5; if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) discard;
    float c=texture2D(uCk,uv).r; float n=.6+.4*sin(vW.x*3.+vW.y*5.+uT*.3)*sin(vW.z*4.-uT*.2);
    float inside=step(${(-2.15).toFixed(2)},vW.x)*step(vW.x,2.15)*step(.02,vW.y)*step(vW.y,2.58)*step(-2.55,vW.z)*step(vW.z,2.45);
    gl_FragColor=vec4(vec3(.45,.6,1.)*c*n*.044*uK*inside,1.); }`
});
export const vol = new THREE.Group(); scene.add(vol);
for (let i = 0; i < 15; i++) { const x = 2.15 - i * .28; const p = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 2.6), volMat); p.rotation.y = Math.PI / 2; p.position.set(x, 1.3, -.05); vol.add(p); }
// --- пылинки в луче ---
const NP = 700, pp = new Float32Array(NP * 3); for (let i = 0; i < NP; i++) { pp[i * 3] = lerp(-2, 2.1, h1(i)); pp[i * 3 + 1] = lerp(.1, 2.5, h1(i + 7)); pp[i * 3 + 2] = lerp(-2.4, 2.4, h1(i + 13)); }
const dustG = new THREE.BufferGeometry(); dustG.setAttribute('position', new THREE.BufferAttribute(pp, 3));
const dustMat = new THREE.ShaderMaterial({
  uniforms: volU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `uniform mat4 uL; uniform sampler2D uCk; uniform float uT; varying float vA;
  void main(){ vec3 p=position; p.x+=sin(uT*.13+p.y*3.)*.05; p.y+=sin(uT*.09+p.z*2.)*.04+mod(uT*.01+p.x,.0); p.z+=cos(uT*.11+p.x*2.)*.05;
    vec4 q=uL*vec4(p,1.); vec2 uv=q.xy/q.w*.5+.5; vA=(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.&&q.w>0.)?texture2D(uCk,uv).r:0.;
    vec4 mv=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(5./-mv.z,1.,6.); }`,
  fragmentShader: 'uniform float uK; varying float vA; void main(){ vec2 c=gl_PointCoord-.5; float a=smoothstep(.5,.1,length(c)); gl_FragColor=vec4(vec3(.7,.8,1.)*a*vA*.5*uK,1.); }'
});
const dust = new THREE.Points(dustG, dustMat); scene.add(dust);
export function updateSet(t, volK = 1) {
  street.updateMatrixWorld(); street.target.updateMatrixWorld(); street.shadow.updateMatrices(street);
  lightMat.copy(street.shadow.camera.projectionMatrix).multiply(street.shadow.camera.matrixWorldInverse);
  volU.uK.value = volK; volU.uT.value = t; vol.visible = volK > .01; lamp.castShadow = lamp.intensity > 0;
}
