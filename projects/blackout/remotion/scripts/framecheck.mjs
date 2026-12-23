// Автопроверка кадров (2026-12-12, просьба пользователя «больше автопроверок, без моих глаз»).
// Рендерит кадры композиции каждые STEP с (по умолчанию 1,5) с флагом framecheck: Person, рука с предметом и тексты пишут в лог,
// что видно в кадре (src/probe.tsx). Затем tools/framecheck-eval.py по логам и картинкам ищет:
//   • одинаковые позы — 3+ человека в кадре с одной позой рук, 2+ «руки в боки»;
//   • человек без тени — ноги в кадре, тени нет («висит над полом»);
//   • предмет держат за середину — точка хвата в центре своего предмета («проваливается в кисть»);
//   • бледные титры — текст сливается с фоном (контраст < 3:1 во всех кадрах, где он есть).
// Запуск: node scripts/framecheck.mjs <композиция> [шаг_с] [с] [по]   (код 1 — есть ошибки)
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition, openBrowser } from '@remotion/renderer';
import path from 'node:path'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const [id, step0, from0, to0] = process.argv.slice(2); if (!id) { console.log('node scripts/framecheck.mjs <композиция> [шаг] [с] [по]'); process.exit(2); }
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const dir = path.resolve('node_modules/.cache/framecheck', id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') }); process.on('exit', () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const inputProps = { framecheck: 1 };
const comp = await selectComposition({ serveUrl, id, browserExecutable: BX, inputProps });
const step = +(step0 || 1.5), t0 = +(from0 || 0), t1 = Math.min(+(to0 || 1e9), comp.durationInFrames / comp.fps);
const browser = await openBrowser('chrome', { browserExecutable: BX });
const logs = []; let frame = 0;
for (let t = t0 + .3; t < t1; t += step) { frame = Math.min(comp.durationInFrames - 1, Math.round(t * comp.fps));
  await renderStill({ composition: comp, serveUrl, frame, inputProps, puppeteerInstance: browser, output: path.join(dir, `f${frame}.jpg`), imageFormat: 'jpeg', jpegQuality: 80, scale: .5,
    onBrowserLog: (l) => { if (l.text.startsWith('FC ')) { try { logs.push({ frame, ...JSON.parse(l.text.slice(3)) }); } catch { } } } }); }
await browser.close({ silent: true });
fs.writeFileSync(path.join(dir, 'log.json'), JSON.stringify({ id, w: comp.width, h: comp.height, fps: comp.fps, logs }));
try { execFileSync('python3', [path.resolve('../../../tools/framecheck-eval.py'), dir], { stdio: 'inherit' }); } catch (e) { process.exit(1); }
