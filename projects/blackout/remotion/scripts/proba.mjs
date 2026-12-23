import { bundle } from '@remotion/bundler'; import { renderMedia, selectComposition, openBrowser } from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs';
const [dir, ...L] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true }); const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: path.resolve('src/cut/proba.tsx') }); const br = await openBrowser('chrome', { browserExecutable: BX });
for (const j of L) { const [ep, f, a, b, x, y] = j.split(':'); const t0 = Date.now(), inputProps = { ep: +ep, f, a: +a, b: +b }; const composition = await selectComposition({ serveUrl, id: 'P' + ep, inputProps, browserExecutable: BX, puppeteerInstance: br });
  await renderMedia({ composition, serveUrl, inputProps, codec: 'h264', crf: 16, muted: true, concurrency: +(process.env.C || 2), frameRange: [Math.round(x * 30), Math.round(y * 30) - 1], outputLocation: path.join(dir, f + '.mp4'), browserExecutable: BX, puppeteerInstance: br }); console.log(f, ((Date.now() - t0) / 1000).toFixed(0) + 'с'); }
await br.close({ silent: true }); process.exit(0);
