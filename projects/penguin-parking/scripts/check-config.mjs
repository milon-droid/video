// node scripts/check-config.mjs — shot ranges must be continuous and add up to config.frames
import fs from 'node:fs';
const c = JSON.parse(fs.readFileSync(new URL('../config.json', import.meta.url)));
let next = 1, sum = 0, ok = true;
for (const s of c.shots) {
  const n = s.to - s.from + 1; sum += n;
  if (s.from !== next) { console.log(`shot ${s.id}: starts at ${s.from}, expected ${next}`); ok = false; }
  console.log(`shot ${String(s.id).padStart(2)}  frames ${s.from}-${s.to}  (${n} fr, ${(n / c.fps).toFixed(2)} s)  ${s.name}`);
  next = s.to + 1;
}
console.log(`total ${sum} frames = ${(sum / c.fps).toFixed(2)} s; expected ${c.frames}`);
if (sum !== c.frames) ok = false;
console.log(ok ? 'OK' : 'FAIL'); process.exit(ok ? 0 : 1);
