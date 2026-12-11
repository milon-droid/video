// Fast low-res preview sheet: node scripts/sheet.mjs out.jpg t1 t2 ... (seconds; "f123" = frame 123, "s5" = all of shot 5 in 6 steps)
// env: SCALE (default .3), COLS (default 6), SAFE=1 draws the safe area (middle 60%) on every tile.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const ROOT = path.dirname(new URL(import.meta.url).pathname) + '/..';
const cfg = JSON.parse(fs.readFileSync(ROOT + '/config.json'));
const [out, ...args] = process.argv.slice(2);
const times = [];
for (const a of args) {
  if (a[0] === 'f') times.push((+a.slice(1) - 1) / cfg.fps);
  else if (a[0] === 's') { const s = cfg.shots.find((x) => x.id === +a.slice(1)); for (let i = 0; i < 6; i++) times.push((s.from - 1 + (s.to - s.from) * i / 5) / cfg.fps); }
  else times.push(+a);
}
const SC = +(process.env.SCALE || .3), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet'));
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: cfg.output.width, height: cfg.output.height }, deviceScaleFactor: SC });
const p = await ctx.newPage(); p.on('pageerror', (e) => console.error('page error:', e.message)); p.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await p.addStyleTag({ content: '' }).catch(() => {});
await p.goto('file://' + path.resolve(ROOT, 'index.html')); await p.evaluate(() => window.READY);
const files = [];
for (const [i, t] of times.entries()) {
  const ms = await p.evaluate((t) => { const a = performance.now(); window.renderFrame(t); return performance.now() - a; }, t);
  if (process.env.SAFE) await p.evaluate(() => { if (!document.getElementById('safe')) { const d = document.createElement('div'); d.id = 'safe'; Object.assign(d.style, { position: 'absolute', left: '20%', right: '20%', top: '12%', bottom: '22%', border: '3px dashed rgba(255,60,60,.9)', pointerEvents: 'none' }); document.body.appendChild(d); } });
  const f = `${tmp}/${String(i).padStart(3, '0')}.png`; await p.screenshot({ path: f }); files.push([f, t, ms]);
}
await b.close();
fs.writeFileSync(`${tmp}/list.json`, JSON.stringify(files.map(([f, t, ms]) => [f, `${t.toFixed(2)}s f${Math.round(t * cfg.fps) + 1}`, ms])));
execFileSync('python3', ['-c', `
import json,sys
from PIL import Image, ImageDraw
L=json.load(open(sys.argv[1])); cols=int(sys.argv[3]); ims=[Image.open(f) for f,_,_ in L]
w,h=ims[0].size; rows=(len(ims)+cols-1)//cols; S=Image.new('RGB',(cols*w,rows*(h+18)),'#111'); d=ImageDraw.Draw(S)
for i,(im,(f,lab,ms)) in enumerate(zip(ims,L)):
  x,y=(i%cols)*w,(i//cols)*(h+18); S.paste(im,(x,y+18)); d.text((x+4,y+3),lab+f' {ms:.0f}ms',fill='#ddd')
S.save(sys.argv[2],quality=88)`, `${tmp}/list.json`, out, String(process.env.COLS || 6)]);
console.log(out, times.length, 'frames');
