// Животные CC0 (Quaternius «Farm Animals»): модели и анимации вшиты в бандл, клоны со своими скелетами.
// Поза детерминирована: время каждого действия задаётся напрямую (action.time), mixer.update(0).
import { THREE, scene, mat, hash } from './core.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import CowF from '../models/Cow.fbx'; import HorseF from '../models/Horse.fbx'; import SheepF from '../models/Sheep.fbx'; import PigF from '../models/Pig.fbx';

const L = new FBXLoader();
// цвета Quaternius → PBR с мягким глянцем, чуть теплее (под солнце)
const RECOLOR = { White: '#f2eee6', Black: '#1e1b1a', Pink: '#e88c93', 'Material.003': null, 'Material.006': '#141414', Material: '#3a2416' };
const HEIGHT = { Cow: 1.45, Horse: 1.75, Sheep: .95, Pig: .85 };
const BASE = {};
function prep(name, data) {
  const o = L.parse(data.buffer, ''); const box = new THREE.Box3().setFromObject(o); const h = box.max.y - box.min.y;
  const s = HEIGHT[name] / h; o.scale.multiplyScalar(s); o.position.y = -box.min.y * s;
  o.traverse(c => { if (!c.isMesh) return; c.castShadow = true; c.receiveShadow = true; c.frustumCulled = false;
    const ms = (Array.isArray(c.material) ? c.material : [c.material]).map(m => {
      const col = RECOLOR[m.name] === undefined ? '#' + m.color.getHexString() : (RECOLOR[m.name] || '#' + m.color.getHexString());
      return new THREE.MeshStandardMaterial({ color: new THREE.Color(col), roughness: .72, metalness: 0, flatShading: true }); });
    c.material = Array.isArray(c.material) ? ms : ms[0]; });
  const wrap = new THREE.Group(); wrap.add(o);
  BASE[name] = { wrap, clips: Object.fromEntries(o.animations.map(a => [a.name.split('|').pop(), a])) };
}
prep('Cow', CowF); prep('Horse', HorseF); prep('Sheep', SheepF); prep('Pig', PigF);

// направление «вперёд» у моделей — +Z (проверено на кадре); поворачиваем так, чтобы rotation.y = 0 смотрел на север (−Z)
export function makeAnimal(kind = 'Cow', seed = 1) {
  const B = BASE[kind]; const g = new THREE.Group(); const inner = SkeletonUtils.clone(B.wrap); inner.rotation.y = Math.PI; g.add(inner);
  const model = inner.children[0]; const mixer = new THREE.AnimationMixer(model); const acts = {};
  for (const k in B.clips) { const a = mixer.clipAction(B.clips[k]); a.play(); a.setEffectiveWeight(0); acts[k] = a; }
  // разнообразие: лёгкий разброс размера, у части коров — рыжие пятна
  const sc = .92 + hash(seed * 3.7) * .16; g.scale.setScalar(sc);
  if (kind === 'Cow' && hash(seed * 1.9) < .3) model.traverse(c => { if (c.isMesh) { const ms = Array.isArray(c.material) ? c.material : [c.material];
    const nm = ms.map(m => m.color.getHexString() === new THREE.Color('#1e1b1a').getHexString() ? mat('#7b3a1a', { r: .72, flat: true }) : m); c.material = Array.isArray(c.material) ? nm : nm[0]; } });
  g.userData = { mixer, acts, ph: hash(seed * 5.1) * 10, kind };
  scene.add(g); return g;
}
// w: { Idle, Walk, WalkSlow, Run, Jump } — веса; speed — множитель скорости клипов
export function poseAnimal(a, t, w = { Idle: 1 }, speed = 1) {
  const u = a.userData; let sum = 0; for (const k in w) sum += w[k];
  for (const k in u.acts) { const act = u.acts[k]; const wk = (w[k] || 0) / (sum || 1); act.setEffectiveWeight(wk);
    if (wk > 0) { const d = act.getClip().duration; act.time = ((t * speed + u.ph) % d + d) % d; } }
  u.mixer.update(0);
}
