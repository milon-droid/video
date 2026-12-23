// node scripts/cut.mjs <out-dir> [имя…] — PNG героев с альфой по списку scripts/cut-list.json (масштаб: SCALE, по умолчанию 2)
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition, openBrowser } from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs';
const [dir, ...only] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true }); const L = JSON.parse(fs.readFileSync(new URL('./cut-list.json', import.meta.url)));
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'; const serveUrl = await bundle({ entryPoint: path.resolve('src/cut/index.tsx') }); process.on('exit', () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const br = await openBrowser('chrome', { browserExecutable: BX }); const jobs = Object.entries(L).filter(([k]) => !only.length || only.includes(k));
const run = async () => { for (;;) { const j = jobs.shift(); if (!j) return; const inputProps = { p: j[1] }; const composition = await selectComposition({ serveUrl, id: 'Cut', browserExecutable: BX, puppeteerInstance: br, inputProps });
  await renderStill({ composition, serveUrl, inputProps, output: path.join(dir, j[0] + '.png'), imageFormat: 'png', scale: +(process.env.SCALE || 2), puppeteerInstance: br, browserExecutable: BX }); } };
await Promise.all([run(), run(), run()]); await br.close({ silent: true }); console.log('ok');
