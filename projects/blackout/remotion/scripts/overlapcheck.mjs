// 2026-12-19 правки v2 §4.2 — автопроверка «текст/плашки на лицах» и «текст вне безопасной зоны» по готовым кадрам.
// Кадры каждые STEP с (по умолчанию .25) в куске FROM..TO (id планов из src/s2/timeline.mjs); рамки — из браузера (src/qa/BoxProbe.tsx).
//   node scripts/overlapcheck.mjs <FROM> <TO> [STEP]   → печатает ошибки, код 1 если есть; кадры с ошибками — out/overlap/*.jpg с рамками
// Правила: субтитр ∩ лицо = 0 (допуск 3 % площади лица на касание рамкой); плашка/мини-карта/HUD ∩ лицо = 0 (допуск 3 %);
// слово субтитра на торсе (> 25 % площади слова) без подложки — ошибка (правки v2 §2.2: «субтитры лежат на торсе»);
// субтитр не в нижних 20 % (y > 1536) и не в правых 12 % (x > 950) — зона интерфейса Shorts.
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition } from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs';
const [FROM, TO, STEP = '.25'] = process.argv.slice(2);
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const { SHOT } = await import('../src/s2/timeline.mjs');
const a = SHOT[FROM].a, b = SHOT[TO].b; const frames = []; for (let t = a + .05; t < b; t += +STEP) frames.push(Math.round(t * 30));
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') }); process.on('exit', () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const comp = await selectComposition({ serveUrl, id: 'S2-mute', inputProps: { probe: 1 }, browserExecutable: BX });
const inter = (p, q) => Math.max(0, Math.min(p.x + p.W, q.x + q.W) - Math.max(p.x, q.x)) * Math.max(0, Math.min(p.y + p.H, q.y + q.H) - Math.max(p.y, q.y));
const dir = path.resolve('../out/overlap'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const errs = []; const shotAt = f => Object.values(SHOT).find(s => f / 30 >= s.a && f / 30 < s.b)?.id;
for (const f of frames) {
  let boxes = null;
  const out = path.join(dir, `f${f}.jpg`);
  await renderStill({ composition: comp, serveUrl, frame: f, output: out, imageFormat: 'jpeg', jpegQuality: 70, scale: .4, browserExecutable: BX, inputProps: { probe: 1 },
    onBrowserLog: l => { if (l.text.startsWith('BOXES ')) boxes = JSON.parse(l.text.slice(6)).b; } });
  if (!boxes) { console.log('нет рамок', f); continue; }
  const faces = boxes.filter(x => x.k === 'face' && x.x < 1080 && x.x + x.W > 0 && x.y < 1920 && x.y + x.H > 0);
  const my = [];
  for (const c of boxes.filter(x => x.k === 'cap' || x.k === 'ui')) {
    for (const fc of faces) { const s = inter(c, fc); if (s > .03 * fc.W * fc.H) my.push(`${c.k === 'cap' ? 'ТЕКСТ' : 'ПЛАШКА ' + c.w} на лице ${fc.w} (${Math.round(100 * s / (fc.W * fc.H))}% лица)`); }
    const plate = (boxes.find(x => x.k === 'capwrap')?.w || '').endsWith('p');
    if (c.k === 'cap' && !plate) for (const bd of boxes.filter(x => x.k === 'body')) { const s = inter(c, bd); if (s > .25 * c.W * c.H) { my.push(`ТЕКСТ на фигуре ${bd.w}`); break; } }
    if (c.k === 'cap' && (c.y + c.H > 1536 || c.x + c.W > 950 + 70)) my.push(`ТЕКСТ в зоне интерфейса (низ ${c.y + c.H}, право ${c.x + c.W})`);
  }
  if (my.length) errs.push({ f, t: (f / 30).toFixed(2), shot: shotAt(f), my, boxes: boxes.filter(x => x.k !== 'nape') }); else fs.rmSync(out);
}
for (const e of errs) console.log(`✗ ${e.t} с [${e.shot}] ${[...new Set(e.my)].join('; ')}`);
fs.writeFileSync(path.join(dir, 'errs.json'), JSON.stringify(errs));
console.log(`кадров ${frames.length}, с ошибками ${errs.length}`); process.exit(errs.length ? 1 : 0);
