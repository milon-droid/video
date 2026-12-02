// Серия 3 «Without Them» v2: монтаж и реплики — общий модуль для картинки (ep3.js) и звука (audio/ep3/*.py через node).
// Реплика: [id, план, пауза]: у первой в плане — время от начала плана, у следующих — пауза после предыдущей. Длительности — ep3-durs.json.
export const SHOTS = [
  ['H', 3.0], ['B', 4.4], ['L', 5.6], ['L2', 6.0], ['PX', 4.2], ['N2', 3.6],
  ['D', 4.0], ['TL', 7.2], ['S', 4.0], ['RW', 5.6], ['KS', 3.2], ['K', 4.4], ['POST', 4.6],
];
export const CUES = [
  ['h1', 'H', .55], ['h2', 'H', .15], ['h3', 'H', .08],
  ['an4', 'B', 1.5], ['b1', 'B', 1.6],
  ['l1', 'L', 1.0], ['l2', 'L', 1.1],
  ['l3', 'L2', .5], ['l4', 'L2', 1.1], ['l5', 'L2', .9], ['l6', 'L2', .3],
  ['p1', 'PX', 2.0],
  ['n3', 'N2', 1.0],
  ['d1', 'D', .5], ['d2', 'D', .2], ['d3', 'D', .25],
  ['s1', 'S', .8], ['s2', 'S', .35], ['s3', 'S', 1.1],
  ['s4', 'RW', 3.6], ['s5', 'RW', .15], ['s6', 'RW', .3],
  ['k1', 'K', 2.6],
  ['an5', 'POST', .7],
];
const TAIL = { H: -.25, B: .5, L: .3, L2: 1.6, PX: .6, N2: 1.0, D: .9, S: .6, RW: .7, K: .5, POST: 2.4 };
export function build(durs) { const AT = {}, starts = {}, shots = []; let acc = 0, end = 0;
  for (const [id, base] of SHOTS) { starts[id] = acc; let last = 0, first = true;
    for (const [cid, sh, t] of CUES) if (sh === id) { const t0 = first ? Math.max(acc + t, end + .06) : end + t; first = false; AT[cid] = t0; end = t0 + (durs[cid] ?? 1.2); last = end; }
    const d = Math.max(base, last ? last - acc + (TAIL[id] ?? .45) : 0); shots.push([id, +d.toFixed(3)]); acc += d; }
  return { AT, starts, TOTAL: acc, shots }; }
