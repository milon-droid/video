// Лист широких кадров: node scripts/wsheet.mjs <комп> <out.jpg> <t|mid> …  SCALE, COLS; ENTRY=src/wide/index.ts. Без аргументов времени — середина каждого плана
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition, openBrowser } from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const [id, out, ...ts] = process.argv.slice(2); const ep = /1/.test(id) ? 1 : 2; const { SHOTS } = await import(`../src/s${ep}/timeline.mjs`);
const L = ts.length ? ts.map(t => [(SHOTS.find(s => +t >= s.a && +t < s.b) || { id: '' }).id, +t]) : SHOTS.map(s => [s.id, (s.a + s.b) / 2]);
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'; const dir = fs.mkdtempSync('/tmp/wsheet-');
const serveUrl = process.env.BUNDLE || await bundle({ entryPoint: path.resolve('src/wide/index.ts') }); const o = { serveUrl, browserExecutable: BX, chromiumOptions: { gl: 'angle' } };
const comp = await selectComposition({ ...o, id }); let i = 0; const J = Math.min(+(process.env.J || 2), L.length);
await Promise.all(Array.from({ length: J }, async () => { while (i < L.length) { const k = i++; const [n, t] = L[k]; await renderStill({ ...o, composition: comp, frame: Math.min(comp.durationInFrames - 1, Math.round(t * 30)), output: `${dir}/${String(k).padStart(3, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 82, scale: +(process.env.SCALE || .12) }).catch(e => console.log(n, t, String(e).slice(0, 200))); } }));
execFileSync('python3', ['-c', `
import sys,glob
from PIL import Image,ImageDraw,ImageFont
d,out,c=sys.argv[1],sys.argv[2],int(sys.argv[3]); lab=sys.argv[4:]; F=ImageFont.truetype('/home/user/video/fonts/Inter-Bold.otf',15)
fs=sorted(glob.glob(d+'/*.jpg')); w,h=Image.open(fs[0]).size; r=(len(lab)+c-1)//c; o=Image.new('RGB',(c*w,r*(h+18))); D=ImageDraw.Draw(o)
for f in fs:
  i=int(f[-7:-4]); x,y=(i%c)*w,(i//c)*(h+18); o.paste(Image.open(f),(x,y+18)); D.text((x+4,y),lab[i],fill='yellow',font=F)
o.save(out,quality=85)`, dir, out, process.env.COLS || '5', ...L.map(([n, t]) => `${n} ${t.toFixed(1)}`)]);
fs.rmSync(dir, { recursive: true, force: true }); if (!process.env.BUNDLE) fs.rmSync(serveUrl, { recursive: true, force: true }); console.log('ok', L.length);
