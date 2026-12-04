// Выгрузка window.CUES из сцены в cues.json (для tools/sfx.py)
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { writeFileSync } from 'fs';
import { resolve } from 'path';
const b = await chromium.launch(); const p = await b.newPage();
await p.goto('file://' + resolve('projects/zakon-too/src/scene.html'));
await p.waitForFunction(() => window.READY !== undefined); await p.evaluate(() => window.READY);
const c = await p.evaluate(() => window.CUES);
writeFileSync('projects/zakon-too/cues.json', JSON.stringify(c.sort((a, b) => a.t - b.t), null, 1));
console.log(c.length, 'cues'); await b.close();
