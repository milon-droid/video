// Автопроверка «субтитр не закрывает содержимое» (отзыв к v14, 2026-12-01: «табличку скрыл субтитр»).
// Рендерит кадры БЕЗ субтитров (Ep1-clean) в середине каждой фразы и пишет cap-cover.json: время, полоса субтитра.
// Затем: python3 tools/cap-cover.py <папка> — считает детали (контуры, текст) под полосой и выводит подозрительные кадры.
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition } from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs';
import { CAPS, SHOTS } from '../src/ep1/timeline.mjs';
const dir = process.argv[2] || '/tmp/cap-cover'; fs.mkdirSync(dir, { recursive: true });
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const comp = await selectComposition({ serveUrl, id: 'Ep1-clean', browserExecutable: BX });
const topOf = id => id === 'lore3' ? 1440 : id === 'slot' ? 1540 : id === 'forkAsk' ? 1330 : 1290; // как в Ep1.tsx Overlay
const out = [];
for (const [i, c] of CAPS.entries()) { const tm = (c.a + c.b) / 2, sh = SHOTS.find(s => tm >= s.a && tm < s.b); if (!sh) continue;
  const f = path.join(dir, `cap${String(i).padStart(2, '0')}.jpg`); await renderStill({ composition: comp, serveUrl, frame: Math.round(tm * 30), output: f, imageFormat: 'jpeg', jpegQuality: 85, browserExecutable: BX, scale: .5 });
  out.push({ file: f, t: +tm.toFixed(2), shot: sh.id, text: c.words.map(w => w.text).join(' '), top: topOf(sh.id), h: 190 }); }
fs.writeFileSync(path.join(dir, 'cap-cover.json'), JSON.stringify(out, null, 1)); console.log('ok', out.length);
