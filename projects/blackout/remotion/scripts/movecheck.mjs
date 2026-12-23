// Автопроверка (2026-12-23, автор: «нет анимации, просто картинка прилепленная», «они вообще не идут»): вставка обязана двигаться сама,
// а не только наездом камеры. Два кадра с разницей .3 с без наезда → доля изменившихся точек. node scripts/movecheck.mjs [порог %]
import { execSync } from 'node:child_process'; import fs from 'node:fs'; const MIN = +(process.argv[2] || 1.5);
const src = fs.readFileSync('src/cut/plan.tsx', 'utf8'); const { SHOT, VO_AT } = await import('../src/s2/timeline.mjs'); const L = [];
for (const m of src.match(/INS1[^\n]*= (\[\[.*?\]\]);/)[1].matchAll(/\['(\w+)', ([\d.]+), ([\d.]+)\]/g)) L.push([m[1], m[3] - m[2]]);
for (const m of src.match(/I2: [^\n]*= (\[\[.*?\]\]);/)[1].replaceAll('LIE5', (VO_AT('a5') - .06 - SHOT.lie.a).toFixed(2)).matchAll(/\['(\w+)', '(\w+)', (-?[\d.]+), ([\d.]+)\]/g)) { const q = SHOT[m[2]], a = +m[3] < 0 ? q.b + +m[3] : q.a + +m[3]; L.push([m[1], Math.min(q.b, q.a + +m[4]) - a]); }
const dir = process.env.MOVE_DIR || '/tmp/movecheck'; fs.rmSync(dir, { recursive: true, force: true });
execSync(`node scripts/strip.mjs ${dir} ${L.map(([f, d]) => `${f}:${Math.max(.34, d).toFixed(2)}:${Math.max(2, Math.round(d / .3) + 1)}`).join(' ')}`, { env: { ...process.env, FLAT: '1', SCALE: '.2', C: process.env.C || '3' }, stdio: 'pipe' });
console.log(execSync(`python3 -I -c "
import glob,os,numpy as np
from PIL import Image
from collections import defaultdict
g=defaultdict(list); bad=0
for f in sorted(glob.glob('${dir}/*.jpg')): g[os.path.basename(f).rsplit('_',1)[0]].append(np.asarray(Image.open(f).convert('L').resize((216,384)),float))
for k,v in g.items():
  d=[100*np.mean(abs(a-b)>14) for a,b in zip(v,v[1:])]; ok=np.median(d)>=${MIN} or max(d)>=3; bad+=not ok; print('ok ' if ok else 'СТОИТ',k,' '.join('%.1f'%x for x in d),'%')
print('movecheck:', 'ok' if not bad else str(bad)+' вставок стоят картинкой')
"`).toString());
