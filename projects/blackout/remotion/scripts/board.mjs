// node scripts/board.mjs <папка> [F01 F04:0 …] — кадры раскадровки v45 (SCALE=.4 черновик, 1.334 → 1440×2560)
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition, openBrowser } from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs';
const [dir, ...L] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true }); const jobs = L.length ? L : Array.from({ length: 11 }, (_, i) => 'F' + String(i + 1).padStart(2, '0'));
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'; const serveUrl = await bundle({ entryPoint: path.resolve(process.env.ENTRY || 'src/cut/board.tsx') }); process.on('exit', () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const br = await openBrowser('chrome', { browserExecutable: BX });
const run = async () => { for (;;) { const j = jobs.shift(); if (!j) return; const [f, l] = j.split(':'); const inputProps = { f, lit: l === '0' ? 0 : 1 }; const composition = await selectComposition({ serveUrl, id: 'Board', browserExecutable: BX, puppeteerInstance: br, inputProps });
  await renderStill({ composition, serveUrl, inputProps, output: path.join(dir, f + (l === '0' ? '_0' : '') + '.jpg'), imageFormat: 'jpeg', jpegQuality: 92, scale: +(process.env.SCALE || .4), puppeteerInstance: br, browserExecutable: BX }); } };
await Promise.all([run(), run()]); await br.close({ silent: true }); console.log('ok'); process.exit(0);
