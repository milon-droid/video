"""Чёрные дыры в 3D-кадрах (совпавшие поверхности, вывернутые нормали): python3 tools/cherni.py <ролик.mp4 | папка кадров> [порог %]
Ищет сплошные пятна чистого чёрного (яркость < 4) больше порога площади кадра. Берёт 2 кадра в секунду."""
import sys, glob, os, subprocess, tempfile, numpy as np
from PIL import Image
from scipy import ndimage as nd
src, lim = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else .12
if os.path.isdir(src): F = [(os.path.basename(f), f) for f in sorted(glob.glob(src + '/**/*.*g', recursive=True))]
else: d = tempfile.mkdtemp(); subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', 'fps=2,scale=360:-2', d + '/%04d.png'], check=True); F = [(f'{i / 2:.1f} с', f) for i, f in enumerate(sorted(glob.glob(d + '/*.png')))]
n = 0
for k, f in F:
    a = np.asarray(Image.open(f).convert('RGB').resize((360, 640))).max(2) < 5; l, c = nd.label(a)
    if not c: continue
    s = nd.sum(a, l, range(1, c + 1)); i = int(np.argmax(s)); p = s[i] / a.size * 100
    if p > lim: y, x = nd.center_of_mass(a, l, i + 1); print(f'внимание: чёрное пятно {k}: {p:.2f}% кадра, центр x={x / 360:.2f} y={y / 640:.2f}'); n += 1
print('кадров', len(F), 'с чёрными пятнами', n)
