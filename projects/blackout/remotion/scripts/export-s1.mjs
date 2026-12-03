// Выгрузка с.1 v6: ../sfx-s1.json (для tools/sfx.py), ../out/s1.srt
import fs from 'node:fs'; import path from 'node:path';
import { CAPS, CUES, DUR } from '../src/s1/timeline.mjs';
const P = path.resolve(import.meta.dirname, '../..');
fs.writeFileSync(path.join(P, 'sfx-s1.json'), JSON.stringify(CUES));
const ts = s => { const ms = Math.round(s * 1000); return [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60].map(v => String(v).padStart(2, '0')).join(':') + ',' + String(ms % 1000).padStart(3, '0'); };
fs.mkdirSync(path.join(P, 'out'), { recursive: true });
fs.writeFileSync(path.join(P, 'out', 's1.srt'), CAPS.map((c, i) => `${i + 1}\n${ts(c.a)} --> ${ts(c.b)}\n${c.words.map(w => w.text).join(' ')}\n`).join('\n'));
console.log('DUR', DUR.toFixed(2), 'cues', CUES.length, 'caps', CAPS.length);
