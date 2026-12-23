// Лист превью: node scripts/sheet.mjs <comp> <out.jpg> t1 t2 ...  (SCALE=.3) — один bundle, кадры в сетку
import { bundle } from '@remotion/bundler'; import { renderStill, selectComposition } from '@remotion/renderer'; import path from 'node:path'; import fs from 'node:fs'; import { execSync } from 'node:child_process';
const [id, out, ...times] = process.argv.slice(2); const dir = process.env.SHEET_DIR || '/tmp/claude-0/sheet'; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const BX = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') }); process.on('exit', () => fs.rmSync(serveUrl, { recursive: true, force: true }));
const comp = await selectComposition({ serveUrl, id, browserExecutable: BX, inputProps: { audio: false, ...JSON.parse(process.env.PROPS || '{}') } });
const files = []; for (const [i, s] of times.entries()) { const f = path.join(dir, `${String(i).padStart(3, '0')}.jpg`); await renderStill({ composition: comp, serveUrl, frame: Math.min(comp.durationInFrames - 1, Math.round(+s * 30)), output: f, imageFormat: 'jpeg', jpegQuality: 80, browserExecutable: BX, chromiumOptions: { gl: 'angle' }, scale: +(process.env.SCALE || .3), inputProps: { audio: false, ...JSON.parse(process.env.PROPS || '{}') }, onBrowserLog: (l) => { if (/TEXT-FIT|OVERFLOW/.test(l.text)) console.log('[' + s + 's] ' + l.text); } }); files.push([f, s]); }
execSync(`python3 -c "
import sys,glob
from PIL import Image, ImageDraw
fs=sorted(glob.glob('${dir}/*.jpg')); ts='${(process.env.LABELS || times.join(' ')).replace(/'/g, '')}'.split(); ims=[Image.open(f) for f in fs]; w,h=ims[0].size; n=len(ims); c=min(n,int(process_cols) if False else min(n,6)); r=(n+c-1)//c
o=Image.new('RGB',(c*w,r*h),'black'); d=ImageDraw.Draw(o)
from PIL import ImageFont
try: F=ImageFont.truetype('/home/user/video/fonts/Inter-Bold.otf',20)
except Exception: F=ImageFont.load_default()
for i,im in enumerate(ims): o.paste(im,((i%c)*w,(i//c)*h)); lab=ts[i].replace('_',' '); d.rectangle(((i%c)*w,(i//c)*h+h-30,(i%c)*w+w,(i//c)*h+h),fill='black'); d.text(((i%c)*w+6,(i//c)*h+h-26),lab,fill='yellow',font=F)
o.save('${out}',quality=85)"`.replace('int(process_cols) if False else ', ''));
console.log('ok', files.length);
