// Кто в кадре филлера Диаса (2026-12-13: «опять ты за старое, иностранца из второй серии использовал в последнем звонке»).
// В src/fd — только свой состав. Чужой персонаж (c1–c4, g1–g6, alish, drv…) → ОШИБКА.
import fs from 'fs';
const OK = new Set(['diasK', 'diasH', 'aruK', 'nurK', 'nurKb', 'timur', 'teach', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'dias', 'aru', 'diasP', 'aruP', 'nurP', 'nurPb', 'timurP', 'k1P', 'k2P', 'k3P', 'k4P', 'k5P', 'k6P', 's1', 's2', 's3', 's4', 'beka', 'alik']);
let bad = 0; for (const D of ['fd', 'fd8']) { const dir = new URL(`../src/${D}/`, import.meta.url).pathname;
for (const f of fs.readdirSync(dir).filter(f => /\.tsx?$/.test(f))) { const src = fs.readFileSync(dir + f, 'utf8');
  const re = /(?:person|walker|laugh)\(\s*(?:\d+\s*,\s*)?'([A-Za-z0-9]+)'|who[=:]\s*["']([A-Za-z0-9]+)["']|ECHO_WHO[^=]*=\s*\[([^\]]*)\]/g; let m;
  while ((m = re.exec(src))) { const names = m[3] ? [...m[3].matchAll(/'([A-Za-z0-9]+)'/g)].map(x => x[1]) : [m[1] || m[2]];
    for (const w of names) if (!OK.has(w)) { bad++; console.log(`ОШИБКА ${f}:${src.slice(0, m.index).split('\n').length} — «${w}» не из состава филлера (чужая серия?)`); } } } }
console.log(bad ? `состав: ${bad} ошибок` : 'состав филлера: ок'); process.exitCode = bad ? 1 : 0;
