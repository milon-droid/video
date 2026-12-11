// Уличная обвязка 3D: фонари, троллейбусная сеть, рамы со светофорами и указателями, вход в метро, остановки, кусты, щиты.
// Сцена «абай» — по фото перекрёстка Абая × Байтурсынова (как в 2D-движке s2/world.tsx).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hash } from '../s2/kit';
import { Data, Road, XZ, along, V, col, boxC, gH } from './geo';
import { plateTex, blueSignTex, textTex } from './tex';

export const ABAY = (r: Road) => r.oneway && /Абай/.test(r.name) && r.kind === 'secondary';
const rotY = (dx: number, dz: number, add = 0) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(dz, dx) + add); // локальная +x → (dx, dz) карты
const M = (x: number, y: number, z: number, q: THREE.Quaternion, s = 1) => new THREE.Matrix4().compose(V(x, y, z), q, new THREE.Vector3(s, s, s));
const cylC = (r0: number, r1: number, h: number, c: string, seg = 8) => { const g = new THREE.CylinderGeometry(r1, r0, h, seg); g.translate(0, h / 2, 0); g.deleteAttribute('uv');
  const cl = col(c); const cs: number[] = []; for (let i = 0; i < g.getAttribute('position').count; i++) cs.push(cl.r, cl.g, cl.b); g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); return g.toNonIndexed(); };
const inst = (root: THREE.Group, g: THREE.BufferGeometry, ms: THREE.Matrix4[], mat: THREE.Material, shadow = true) => { if (!ms.length) return; const im = new THREE.InstancedMesh(g, mat, ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = shadow; im.receiveShadow = true; root.add(im); return im; };
const VC = () => new THREE.MeshLambertMaterial({ vertexColors: true });

// подготовка данных «абай»: разделитель Абая, башня БЦ, Дворец спорта
export const prepAbay = (D: Data) => {
  D.roads.forEach(r => { if (!ABAY(r)) return; r.p = r.p.map((q, i) => { const a = r.p[Math.max(0, i - 1)], b = r.p[Math.min(r.p.length - 1, i + 1)]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [q[0] + (b[1] - a[1]) / L * 2.2, q[1] - (b[0] - a[0]) / L * 2.2]; }); });
  D.buildings.forEach(b => { if (b.name.includes('Байқоңыр')) { b.lv = 3; b.h = 3 * 3.6; b.kind = 'glasshall'; } if (b.name.includes('Шолақ')) { b.h = 17; b.kind = 'palace'; } });
  // площадь перед Дворцом открытая (фото пользователя): без деревьев между Абая и фасадом
  D.trees = D.trees.filter(t => !(t[0] > -200 && t[0] < -12 && t[1] > -60 && t[1] < -9));
  D.buildings.push({ id: '800000001', p: [[48, -52], [78, -50], [80, -24], [50, -26]], lv: 17, h: 17 * 3.6, kind: 'tower', name: 'башня БЦ' });
};
// молодые деревья на разделителе Абая
export const medianTrees = (D: Data) => { const o: number[][] = []; D.roads.filter(ABAY).forEach((r, ri) => along(r.p, 11, 3 + ri * 4).forEach(([x, z, ex, ez], j) => { const off = -(r.w / 2 + 1.1); const X = x + ez * off, Z = z - ex * off;
  if (Math.hypot(X, Z) > 470 || Math.hypot(X, Z) < 26 || D.crossings.some(c2 => c2.p.some(q => Math.hypot(q[0] - X, q[1] - Z) < 6)) || hash(ri * 5 + j) < .15) return; o.push([X, Z, .5 + hash(j * 3 + ri) * .2]); })); return o; };

export const street = (root: THREE.Group, D: Data, scene: string) => {
  const metal = new THREE.MeshLambertMaterial({ color: '#3a404c' });
  // фонари вдоль больших улиц: столб 9 м, изогнутый рожок к дороге, плоский светильник (мёртвый)
  { const g = mergeGeometries([cylC(.12, .08, 9, '#4a505c'), cylC(.2, .16, 1.2, '#3a404c'), (() => { const a = cylC(.045, .045, 1.8, '#4a505c', 6); a.rotateZ(-1.2); a.translate(0, 8.6, 0); return a; })(),
      boxC(.9, .14, .35, 1.75, 9.25, 0, '#2a2e38'), boxC(.7, .04, .26, 1.75, 9.17, 0, '#8a94a8')])!; const ms: THREE.Matrix4[] = [];
    D.roads.filter(r => r.kind === 'secondary' && !ABAY(r)).forEach(r => along(r.p, 33, 8).forEach(([x, z, ex, ez]) => [-1, 1].forEach(sd => { const o = sd * (r.w / 2 + .9); const X = x + ez * o, Z = z - ex * o; if (Math.hypot(X, Z) > 700) return;
      ms.push(M(X, gH(X, Z), Z, rotY(-ez * sd, ex * sd))); })));
    D.roads.filter(r => ABAY(r) && r.p[r.p.length - 1][0] > r.p[0][0]).forEach(r => along(r.p, 33, 8).forEach(([x, z, ex, ez]) => { const o = r.w / 2 + .9; const X = x + ez * o, Z = z - ex * o; if (Math.hypot(X, Z) < 700) ms.push(M(X, gH(X, Z), Z, rotY(-ez, ex))); }));
    D.roads.filter(r => ABAY(r) && r.p[r.p.length - 1][0] < r.p[0][0]).forEach(r => along(r.p, 33, 8).forEach(([x, z, ex, ez]) => { const o = r.w / 2 + .9; const X = x + ez * o, Z = z - ex * o; if (Math.hypot(X, Z) < 700) ms.push(M(X, gH(X, Z), Z, rotY(-ez, ex))); }));
    inst(root, g, ms, VC()); }
  // разделитель Абая: двухрожковые фонари 11 м, бордюр и газон
  { const g = mergeGeometries([cylC(.14, .1, 11, '#4a505c'), ...[-1, 1].flatMap(s => { const a = cylC(.05, .05, 2.3, '#4a505c', 6); a.rotateZ(-s * 1.3); a.translate(0, 10.8, 0); return [a, boxC(.8, .16, .36, s * 2.2, 11.3, 0, '#2a2e38')]; })])!; const ms: THREE.Matrix4[] = [];
    D.roads.filter(r => ABAY(r) && r.p[r.p.length - 1][0] < r.p[0][0]).forEach(r => along(r.p, 36, 15).forEach(([x, z, ex, ez]) => { const o = -(r.w / 2 + 1.1); const X = x + ez * o, Z = z - ex * o; if (Math.hypot(X, Z) < 700) ms.push(M(X, gH(X, Z), Z, rotY(ez, -ex))); }));
    inst(root, g, ms, VC()); }
  // троллейбусная сеть: столбы, поперечные растяжки, по 2 провода на направление (с провисом)
  { const wires: number[] = []; const pm: THREE.Matrix4[] = []; const pole = cylC(.13, .1, 8.2, '#4a505c');
    D.roads.filter(r => r.kind === 'secondary' && /Абай|Байт/.test(r.name)).forEach(r => { const pts = along(r.p, 30, 4); pts.forEach(([x, z, ex, ez], j) => { if (Math.hypot(x, z) > 600) return;
      const hw = r.w / 2 + .9; const y = gH(x, z); [-1, 1].forEach(sd => pm.push(M(x + ez * hw * sd, y, z - ex * hw * sd, new THREE.Quaternion())));
      const A = V(x + ez * hw, y + 7.6, z - ex * hw), B = V(x - ez * hw, y + 7.6, z + ex * hw); for (let k = 0; k < 8; k++) { const f0 = k / 8, f1 = (k + 1) / 8; const s0 = Math.sin(f0 * Math.PI) * .5, s1 = Math.sin(f1 * Math.PI) * .5;
        wires.push(A.x + (B.x - A.x) * f0, A.y - s0, A.z + (B.z - A.z) * f0, A.x + (B.x - A.x) * f1, A.y - s1, A.z + (B.z - A.z) * f1); }
      const nx = pts[j + 1]; if (!nx) return; [-.32, -.18, .18, .32].forEach(f => { const o = f * r.w; const a = V(x + ez * o, y + 6.1, z - ex * o), b = V(nx[0] + nx[3] * o, gH(nx[0], nx[1]) + 6.1, nx[1] - nx[2] * o);
        for (let k = 0; k < 6; k++) { const f0 = k / 6, f1 = (k + 1) / 6; wires.push(a.x + (b.x - a.x) * f0, a.y + (b.y - a.y) * f0 - Math.sin(f0 * Math.PI) * .35, a.z + (b.z - a.z) * f0, a.x + (b.x - a.x) * f1, a.y + (b.y - a.y) * f1 - Math.sin(f1 * Math.PI) * .35, a.z + (b.z - a.z) * f1); } }); }); });
    inst(root, pole, pm, VC()); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); root.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#0e1018' }))); }
  if (scene === 'abay') {
    // рамы над перекрёстком: светофоры, синие указатели, камеры
    ([[-24, 0, 1, 0], [26, 1, 1, 0], [-1, 26, 0, 1], [3, -25, 0, 1]] as number[][]).forEach(([X, Z, ax, az], gi) => { const sx = az, sz = -ax; const half = ax ? 17 : 11; const y = gH(X, Z); const G = new THREE.Group(); G.position.copy(V(X, y, Z)); G.quaternion.copy(rotY(sx, sz));
      const B = (w: number, h: number, d: number, x: number, yy: number, z: number, c: string | THREE.Material) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? new THREE.MeshLambertMaterial({ color: c }) : c); m.position.set(x, yy, z); m.castShadow = m.receiveShadow = true; G.add(m); return m; };
      [-half, half].forEach(u => B(.35, 6.9, .35, u, 3.45, 0, '#4a5262')); B(half * 2 + .4, .22, .22, 0, 6.8, 0, '#4a5262'); B(half * 2 + .4, .16, .16, 0, 6.1, 0, '#4a5262');
      for (let k = 0; k <= 16; k++) { const u = -half + k * half / 8; const m = B(.05, .8, .05, u, 6.45, 0, '#4a5262'); m.rotation.z = .7 * (k % 2 ? 1 : -1); }
      [-.55, 0, .55].forEach(f => { B(.42, 1.05, .3, half * f, 5.4, .1, '#161a22'); [0, 1, 2].forEach(m => { const l = new THREE.Mesh(new THREE.CircleGeometry(.12, 12), new THREE.MeshLambertMaterial({ color: ['#3a1414', '#3a3014', '#123a20'][m] })); l.position.set(half * f, 5.75 - m * .32, -.06); l.rotation.y = Math.PI; G.add(l); }); });
      [[-.85, 3.2, 0], [-.25, 1.8, 1], [.3, 1.8, 1]].forEach(([f, w, k]) => { const mt = new THREE.MeshLambertMaterial({ map: blueSignTex(k) }); B(w, 1.25, .08, half * f + w / 2, 6.22, -.15, mt); });
      [-.3, .3].forEach(f => B(.5, .2, .25, half * f, 7.05, 0, '#c8ccd4')); root.add(G); });
    // вход в метро «Байқоңыр»: стеклянный павильон со сводом и «М» на стойке
    D.metro.forEach(([X, Z]) => { if (Math.hypot(X, Z) > 300) return; const G = new THREE.Group(); G.position.copy(V(X, gH(X, Z), Z)); G.quaternion.copy(rotY(Math.cos(-.082 + Math.PI / 2), Math.sin(-.082 + Math.PI / 2)));
      const glass = new THREE.MeshPhongMaterial({ color: '#1a2a3c', specular: '#8aa0c0', shininess: 80, transparent: true, opacity: .75 }); const fr = new THREE.MeshLambertMaterial({ color: '#8a929e' });
      const b = new THREE.Mesh(new THREE.BoxGeometry(7, 2.4, 3.4), glass); b.position.y = 1.2; G.add(b); [-3.5, -1.75, 0, 1.75, 3.5].forEach(u => [-1.7, 1.7].forEach(v => { const p = new THREE.Mesh(new THREE.BoxGeometry(.1, 2.4, .1), fr); p.position.set(u, 1.2, v); G.add(p); }));
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 7.3, 20, 1, false, -Math.PI / 2, Math.PI), new THREE.MeshPhongMaterial({ color: '#5a6a7e', specular: '#9ab0d0', shininess: 50 })); roof.rotation.z = Math.PI / 2; roof.scale.set(1, 1, .55); roof.position.y = 2.4; roof.castShadow = true; G.add(roof);
      const st = new THREE.Mesh(new THREE.BoxGeometry(.12, 3.4, .12), fr); st.position.set(4.2, 1.7, 1.4); G.add(st); const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshLambertMaterial({ map: textTex('М', '#e8eef8', '#1a3c78', 256, 256), color: '#ffffff' }));
      const bg = new THREE.Mesh(new THREE.CircleGeometry(.62, 24), new THREE.MeshLambertMaterial({ color: '#1a3c78' })); bg.position.set(4.2, 3.6, 1.48); sg.position.set(4.2, 3.55, 1.5); G.add(bg, sg);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, .5), new THREE.MeshLambertMaterial({ map: plateTex(['БАЙҚОҢЫР'], '#e8eef8', '#1a3c78', 1024, 110) })); pl.position.set(0, 2.62, 1.75); G.add(pl); root.add(G); });
    // стриженые кусты вдоль Байтурсынова
    { const ms: THREE.Matrix4[] = []; D.roads.filter(r => /Байт/.test(r.name) && r.kind !== 'service').forEach((r, ri) => along(r.p, 6, 2).forEach(([x, z, ex, ez], j) => [-1, 1].forEach(sd => {
      const o = sd * (r.w / 2 + 4.6); const X = x + ez * o, Z = z - ex * o; if (Math.hypot(X, Z) > 400 || Math.abs(z) < 22 || hash(ri * 7 + j + sd) < .15) return; ms.push(new THREE.Matrix4().compose(V(X, gH(X, Z) + .5, Z), rotY(ex, ez), new THREE.Vector3(5.2, 1, .9))); })));
      const g = new THREE.BoxGeometry(1, 1, 1, 6, 2, 2); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { if (p.getY(i) > .4) p.setY(i, .5 + hash(i * 3.1) * .08); } g.computeVertexNormals();
      inst(root, g, ms, new THREE.MeshLambertMaterial({ color: '#1e2c1c' })); }
    // щиты 3×6 с социальной рекламой (без брендов)
    ([[-14, 60, 0], [16, -60, 0], [60, 21, 1], [-175, -16, 1]] as number[][]).forEach(([X, Z, rot], bi) => { const G = new THREE.Group(); G.position.copy(V(X, gH(X, Z), Z)); G.quaternion.copy(rot ? rotY(1, .077) : rotY(0, 1));
      [-1.2, 1.2].forEach(u => { const l = new THREE.Mesh(new THREE.BoxGeometry(.24, 3, .24), metal); l.position.set(u, 1.5, 0); l.castShadow = true; G.add(l); });
      const fr = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.2, .25), new THREE.MeshLambertMaterial({ color: '#2a2e38' })); fr.position.y = 4.6; fr.castShadow = true; G.add(fr);
      const T = [['ҚАЛА — БІЗДІҢ ҮЙ', 'ГОРОД — НАШ ДОМ'], ['БЕРЕГИТЕ ВОДУ', 'КАЖДАЯ КАПЛЯ'], ['ПРОВЕРЬ ДАВЛЕНИЕ', 'ЗДОРОВЬЕ — ВАЖНО'], ['ЗИМНИЕ ШИНЫ', 'С 15 ОКТЯБРЯ']][bi];
      [.14, -.14].forEach((d, k) => { const pl = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.8), new THREE.MeshLambertMaterial({ map: plateTex(T, '#f0ead8', ['#3a4a6a', '#5a3a3a', '#3a5a4a', '#4a3a5a'][bi], 1024, 480) })); pl.position.set(0, 4.6, d); if (k) pl.rotation.y = Math.PI; G.add(pl); });
      root.add(G); });
  }
  // остановки: стеклянная стенка, крыша, скамья
  D.stops.forEach(([X, Z]) => { if (Math.hypot(X, Z) > 500) return; let best = 1e9, dir = [1, 0]; D.roads.forEach(r => r.p.forEach((q, j) => { if (!j) return; const a = r.p[j - 1]; const d = Math.hypot((a[0] + q[0]) / 2 - X, (a[1] + q[1]) / 2 - Z); if (d < best) { best = d; const L = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1; dir = [(q[0] - a[0]) / L, (q[1] - a[1]) / L]; } }));
    const G = new THREE.Group(); G.position.copy(V(X, gH(X, Z), Z)); G.quaternion.copy(rotY(dir[0], dir[1])); const fr = new THREE.MeshLambertMaterial({ color: '#5a6270' });
    const gl = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, .05), new THREE.MeshPhongMaterial({ color: '#2a3a4c', transparent: true, opacity: .6, specular: '#8aa0c0', shininess: 80 })); gl.position.set(0, 1.25, .7); G.add(gl);
    const rf = new THREE.Mesh(new THREE.BoxGeometry(4.6, .12, 1.8), fr); rf.position.set(0, 2.45, 0); rf.castShadow = true; G.add(rf); [-2.1, 2.1].forEach(u => { const p = new THREE.Mesh(new THREE.BoxGeometry(.1, 2.45, .1), fr); p.position.set(u, 1.22, .7); G.add(p); });
    const bn = new THREE.Mesh(new THREE.BoxGeometry(3, .08, .45), new THREE.MeshLambertMaterial({ color: '#5a4434' })); bn.position.set(0, .48, .4); G.add(bn); root.add(G); });
};
export type TreeP = XZ[];
