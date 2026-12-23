// node scripts/strip.mjs <папка> <рисунок>:<длина, с>:<кадров> … — подряд идущие кадры вставки (SCALE=.3, C=3 потоков)
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition, openBrowser } from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs';
const [dir, ...L] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true }); const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: path.resolve('src/cut/strip.tsx') }); const br = await openBrowser('chrome', { browserExecutable: BX }); const jobs = [];
for (const j of L) { const [f, d, n] = j.split(':'); for (let i = 0; i < +n; i++) jobs.push([f, +d, Math.min(Math.round(+d * 30) - 1, Math.round(i * (+d * 30 - 1) / Math.max(1, +n - 1)))]); }
const run = async () => { for (;;) { const j = jobs.shift(); if (!j) return; const [f, dur, frame] = j, inputProps = { f, dur, flat: !!process.env.FLAT }; const composition = await selectComposition({ serveUrl, id: 'Strip', browserExecutable: BX, puppeteerInstance: br, inputProps });
  await renderStill({ composition, serveUrl, inputProps, frame, output: path.join(dir, `${f}_${String(frame).padStart(3, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 90, scale: +(process.env.SCALE || .3), puppeteerInstance: br, browserExecutable: BX, logLevel: 'error' }); } };
await Promise.all(Array.from({ length: +(process.env.C || 3) }, run)); await br.close({ silent: true }); console.log('ok'); process.exit(0);
