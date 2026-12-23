// Выгрузка с.3: ../sfx-s3.json, ../out/s3.srt
import fs from 'node:fs'; import path from 'node:path'; import { CAPS, DUR, VO, SHOTS } from '../src/s3/timeline.mjs'; import { CUES } from '../src/s3/sound.mjs';
const P = path.resolve(import.meta.dirname, '../..'); fs.mkdirSync(path.join(P, 'out'), { recursive: true }); fs.writeFileSync(path.join(P, 'sfx-s3.json'), JSON.stringify(CUES));
const ts = s => { const m = Math.round(s * 1000), p = (v, n = 2) => String(v).padStart(n, '0'); return `${p(Math.floor(m / 3600000))}:${p(Math.floor(m / 60000) % 60)}:${p(Math.floor(m / 1000) % 60)},${p(m % 1000, 3)}`; };
fs.writeFileSync(path.join(P, 'out/s3.srt'), CAPS.map((c, i) => `${i + 1}\n${ts(c.a)} --> ${ts(c.b)}\n${c.words.map(w => w.text).join(' ')}\n`).join('\n'));
console.log('DUR', DUR.toFixed(2), 'cues', CUES.length, 'vo', VO.length, 'планов', SHOTS.length); if (process.argv[2]) console.log(SHOTS.map(s => s.id + ' ' + s.a.toFixed(2)).join(' | '));
