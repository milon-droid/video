// печать начала планов серии 3 (по текущим длительностям реплик)
import { build } from './src/ep3-lines.js'; import fs from 'fs';
const d = JSON.parse(fs.readFileSync(new URL('./src/ep3-durs.json', import.meta.url))); const b = build(d);
console.log(b.shots.map(([id, s]) => `${id}@${b.starts[id].toFixed(1)}+${s.toFixed(1)}`).join(' '), 'TOTAL', b.TOTAL.toFixed(1));
