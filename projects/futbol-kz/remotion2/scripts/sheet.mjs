// Лист кадров: node scripts/sheet.mjs out.jpg f1:0,1.2,3 f2:0.1,2 ...
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path'; import fs from 'node:fs'; import {execFileSync} from 'node:child_process';
const [out, ...specs] = process.argv.slice(2); const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')}); const dir = fs.mkdtempSync('/tmp/sheet-'); const jobs = [];
for (const s of specs) { const [id, ts] = s.split(':'); const comp = await selectComposition({serveUrl, id, browserExecutable: BX, chromiumOptions: {gl: 'swangle'}}); for (const t of ts.split(',')) jobs.push({comp, t: +t, f: path.join(dir, `${String(jobs.length).padStart(2, '0')}.jpg`)}); }
let k = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (k < jobs.length) { const j = jobs[k++]; await renderStill({composition: j.comp, serveUrl, frame: Math.min(j.comp.durationInFrames - 1, Math.round(j.t * 30)), output: j.f, imageFormat: 'jpeg', jpegQuality: 85, browserExecutable: BX, scale: 0.5, chromiumOptions: {gl: 'swangle'}, onBrowserLog: (l) => l.type === 'error' && console.log(l.text)}); } }));
const cols = Math.min(6, jobs.length); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(dir, '%02d.jpg'), '-vf', `tile=${cols}x${Math.ceil(jobs.length / cols)}:padding=6`, '-frames:v', '1', out]); console.log('ok', jobs.length);
