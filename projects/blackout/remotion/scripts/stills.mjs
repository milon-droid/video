// Кадры композиции в папку: node scripts/stills.mjs <comp> <dir> t1 t2 ... → dir/r1.jpg, r2.jpg… (для рекапа с.2 из с.1)
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition } from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs';
const [id, dir, ...times] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') }); process.on('exit', () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const comp = await selectComposition({ serveUrl, id, browserExecutable: BX, inputProps: { audio: false } });
for (const [i, s] of times.entries()) await renderStill({ composition: comp, serveUrl, frame: Math.round(+s * 30), output: path.join(dir, `r${i + 1}.jpg`), imageFormat: 'jpeg', jpegQuality: 88, browserExecutable: BX, chromiumOptions: { gl: 'angle' }, inputProps: { audio: false } });
console.log('ok', times.length);
