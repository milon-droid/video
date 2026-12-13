// Автопроверка слоёв и текста по кадрам (2026-12-13, «элементы не по слою впереди», «текст вылезает за фигуру» — повторы).
//   node scripts/layercheck.mjs FD-720 [шаг_с=1]
// Движок room3 пишет LAYER, FT/fit — TEXT-FIT; любая строка → ОШИБКА (код выхода 1).
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition } from '@remotion/renderer'; import path from 'node:path'; import os from 'node:os';
const [id = 'FD-720', step = '1'] = process.argv.slice(2);
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const comp = await selectComposition({ serveUrl, id, browserExecutable: BX, inputProps: { audio: false } });
const hits = new Map(); const out = path.join(os.tmpdir(), 'layercheck.jpg');
for (let t = 0; t < comp.durationInFrames / 30; t += +step) {
  await renderStill({ composition: comp, serveUrl, frame: Math.round(t * 30), output: out, imageFormat: 'jpeg', browserExecutable: BX, scale: .2, inputProps: { audio: false },
    onBrowserLog: (l) => { if (/LAYER|TEXT-FIT|PROP/.test(l.text)) { const k = l.text.replace(/\(\d+\.\d м\)/g, ''); if (!hits.has(k)) hits.set(k, [t, l.text]); } } }); }
for (const [, [t, m]] of hits) console.log(`ОШИБКА ${t.toFixed(1)} с: ${m}`);
console.log(hits.size ? `итого ${hits.size} нарушений` : 'слои и текст: ок'); process.exit(hits.size ? 1 : 0);
