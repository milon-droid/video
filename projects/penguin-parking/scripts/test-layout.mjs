// node scripts/test-layout.mjs — no two cars may overlap: night rows, every frame of the roll-in (shot 5),
// every frame of the waves (shot 7) and the final spiral. Exit code 1 on any overlap.
import fs from 'node:fs';
import { CAST, buildMotion, rect, overlap, ORDER0 } from '../src/layout.js';
const cfg = JSON.parse(fs.readFileSync(new URL('../config.json', import.meta.url)));
const M = buildMotion(cfg), fps = cfg.fps;
let bad = 0;
const check = (label, t, margin = 0) => {
  const R = CAST.map((c) => rect(c.id, M.pose(c.id, t)));
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
    const p = overlap(R[i], R[j], margin);
    if (p > 0) { bad++; if (bad < 40) console.log(`OVERLAP ${label} frame ${Math.round(t * fps) + 1} (t=${t.toFixed(2)}): car ${i} x car ${j}, ${p.toFixed(2)} m`); }
  }
};
const fr = (id) => cfg.shots.find((s) => s.id === id);
check('rows', 0);
for (const id of [5, 7]) { const s = fr(id); for (let f = s.from; f <= s.to; f++) check(`shot ${id}`, (f - 1) / fps); }
check('final spiral', (cfg.frames - 1) / fps);
const ends = Object.values(M.info.rollEnd);
console.log(`roll-in lasts ${(M.info.rollEndMax - M.info.T5).toFixed(2)} s; shot 5 shows roll clock ${M.info.off.toFixed(2)}-${(M.info.off + 5 * M.info.RATE).toFixed(2)} s at x${M.info.RATE}`);
console.log(`corridor angle ${(M.info.cross.a * 180 / Math.PI).toFixed(1)}°, clearance ${M.info.cross.clear.toFixed(2)} m; hatch at edge ${M.info.hatchEdge.toFixed(2)} s, back in centre ${M.info.hatchCentre.toFixed(2)} s`);
console.log(bad ? `FAIL: ${bad} overlaps` : 'OK: no overlaps');
process.exit(bad ? 1 : 0);
