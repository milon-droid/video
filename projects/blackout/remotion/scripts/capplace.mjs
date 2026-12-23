// 2026-12-19 правки v2 §4.2 — раскладка субтитров по замеру кадров (второй проход): для каждого куска субтитра (CAPS[i].key)
// рендерим несколько кадров его показа, берём из браузера рамки лиц/затылков/торсов/плашек (src/qa/BoxProbe.tsx) и выбираем высоту
// с наименьшим перекрытием: лицо ×10, плашка ×4, затылок ×3, торс ×1; только в безопасной зоне (низ ≤ 1536, верх ≥ 200 — под HUD);
// при равенстве — ближе к прежней высоте. Результат → src/s2/cap-place.json (его читает Captions через place).
//   node scripts/capplace.mjs <FROM> <TO>      (id планов; остальные ключи в json сохраняются)
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition } from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs';
const [FROM, TO] = process.argv.slice(2);
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const { SHOT, CAPS } = await import('../src/s2/timeline.mjs');
const A = SHOT[FROM].a, B = SHOT[TO].b; const caps = CAPS.filter(c => c.a >= A - .01 && c.a < B);
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') }); process.on('exit', () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const comp = await selectComposition({ serveUrl, id: 'S2-mute', inputProps: { probe: 1 }, browserExecutable: BX });
const inter = (p, q) => Math.max(0, Math.min(p.x + p.W, q.x + q.W) - Math.max(p.x, q.x)) * Math.max(0, Math.min(p.y + p.H, q.y + q.H) - Math.max(p.y, q.y));
const W = { face: 10, ui: 4, nape: 3, body: 1 };
const PF = path.resolve('src/s2/cap-place.json'); const place = JSON.parse(fs.readFileSync(PF, 'utf8'));
const CF = path.resolve('../out/capprobe.json'); const cache = fs.existsSync(CF) && !process.env.FRESH ? JSON.parse(fs.readFileSync(CF, 'utf8')) : {};
const tmp = '/tmp/capplace.jpg';
const probe = async f => { if (cache[f]) return cache[f]; let bx = null;
  await renderStill({ composition: comp, serveUrl, frame: f, output: tmp, imageFormat: 'jpeg', scale: .1, browserExecutable: BX, inputProps: { probe: 1 },
    onBrowserLog: l => { if (l.text.startsWith('BOXES ')) bx = JSON.parse(l.text.slice(6)).b; } });
  cache[f] = bx; return bx; };
// одна высота на всю реплику (куски одной реплики не прыгают); полки — низ (≥1250) и верх (≤520), середина кадра — штраф (там действие)
const lines = {}; for (const c of caps) (lines[c.vo] = lines[c.vo] || []).push(c);
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null; // только эти реплики (после правки их сцен)
for (const [vo, cs] of Object.entries(lines)) { if (ONLY && !ONLY.includes(vo)) continue;
  const frames = [];
  for (const c of cs) { const n = Math.max(3, Math.ceil((c.b - c.a) / .3));
    for (let i = 0; i < n; i++) { const bx = await probe(Math.round((c.a + .12 + i * (c.b - c.a - .2) / (n - 1)) * 30)); if (bx && bx.find(x => x.k === 'capwrap')) frames.push(bx); } }
  fs.writeFileSync(CF, JSON.stringify(cache));
  if (!frames.length) { console.log('нет кадров', vo); continue; }
  const def = parseFloat(frames[0].find(x => x.k === 'capwrap').w); let best = null;
  for (let T = 260; T <= 1500; T += 20) {
    let cost = 0, area = 0, ok = true, onBody = 0;
    for (const bx of frames) { const cur = parseFloat(bx.find(x => x.k === 'capwrap').w); const dy = T - cur;
      for (const cb of bx.filter(x => x.k === 'cap')) { const q = { ...cb, y: cb.y + dy }; area += q.W * q.H;
        if (q.y + q.H > 1536 || q.y < 200) ok = false;
        for (const o of bx) { if (W[o.k]) cost += W[o.k] * inter(q, o); if (o.k === 'body') onBody = Math.max(onBody, inter(q, o) / (q.W * q.H)); } } }
    if (!ok) continue; const mid = T > 520 && T < 1250 ? .06 : 0;
    const sc = cost / Math.max(1, area) + mid + .04 * Math.abs(T - def) / 1000;
    if (!best || sc < best.sc) best = { T, sc, raw: cost / Math.max(1, area), onBody };
  }
  if (!best) { console.log('нет места', vo); continue; }
  const pl = new Set(place._plate || []); for (const c of cs) { place[c.key] = best.T; if (best.onBody > .2) pl.add(c.key); else pl.delete(c.key); } place._plate = [...pl];
  console.log(vo, def, '→', best.T, 'перекрытие', best.raw.toFixed(3), best.onBody > .2 ? 'с подложкой' : '');
  fs.writeFileSync(PF, JSON.stringify(place, null, 0));
}
