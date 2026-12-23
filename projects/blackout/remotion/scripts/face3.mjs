// node scripts/face3.mjs — лица объёмных водителей → public/d3
import { bundle } from '@remotion/bundler'; import { renderStill, getCompositions, openBrowser } from '@remotion/renderer'; import path from 'node:path';
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'; const serveUrl = await bundle({ entryPoint: path.resolve('src/cut/face3.tsx') }); const br = await openBrowser('chrome', { browserExecutable: BX });
for (const c of await getCompositions(serveUrl, { puppeteerInstance: br, browserExecutable: BX })) await renderStill({ composition: c, serveUrl, output: `public/d3/${c.id}.png`, imageFormat: 'png', puppeteerInstance: br, browserExecutable: BX, logLevel: 'error' }); await br.close({ silent: true }); process.exit(0);
