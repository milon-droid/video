"""Съёмка → плавные 30 к/с и маски. python3 montaj.py <папка вывода> [планы…]: <out>/f/%05d.jpg и <out>/m/%05d.png по номеру кадра ролика (для kino.js: baza, mbaza)"""
import json, os, subprocess, sys, glob, shutil
import numpy as np
from PIL import Image, ImageFilter
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); B = '/tmp/claude-0/s/093717525681/scratchpad/big'; R = sys.argv[1]; ONLY = sys.argv[2:]; S = json.load(open(H + '/timeline.json'))['shot']
RF = '/tmp/claude-0/s/093717525681/scratchpad/rife/rife-ncnn-vulkan-20221029-ubuntu/rife-v4.6'; PY = os.path.expanduser('~/.venvs/qwentts/bin/python'); [os.makedirs(f'{R}/{q}', exist_ok=True) for q in 'fm']
OBR = {'g_oblet': 5}                                                             # начало плана срезать: дерево закрывает кадр
def rife(src, dst, N): shutil.rmtree(dst, ignore_errors=True); os.makedirs(dst); subprocess.run([PY, H + '/../../../tools/rife_cpu.py', src, dst, str(N), RF], check=True, stdout=subprocess.DEVNULL); return sorted(glob.glob(dst + '/*.png'))
def rezk(a): return float(np.abs(a[1:-1, 1:-1] * 4 - a[:-2, 1:-1] - a[2:, 1:-1] - a[1:-1, :-2] - a[1:-1, 2:]).mean())
def podtyanut(O, I_):                                                            # дорисованные кадры мягче снятых → башня «мылится» рывками (отзыв 31.12): поднимаем резкость каждого до уровня соседних снятых
    g = lambda f: np.asarray(Image.open(f).convert('L'), np.float32); Z = [rezk(g(f)) for f in I_]; n = len(O)
    for j, f in enumerate(O):
        c = np.interp(j * (len(Z) - 1) / max(n - 1, 1), range(len(Z)), Z); im = Image.open(f).convert('RGB'); r = rezk(np.asarray(im.convert('L'), np.float32))
        if r > c * .97: continue
        r0, best = r, im                                                         # точный уровень: ступень + подмешивание, иначе перебор и снова рывки
        for pc in (40, 80, 120, 170, 230, 320):
            q = im.filter(ImageFilter.UnsharpMask(1.1, pc, 0)); r1 = rezk(np.asarray(q.convert('L'), np.float32))
            if r1 >= c: best = Image.blend(best, q, (c - r0) / max(r1 - r0, 1e-3)); break
            r0, best = r1, q
        best.save(f, compress_level=1)
def one(k):
    a, b = S[k]; f0, N = round(a * 30), round(b * 30) - round(a * 30); d = next(q for q in ((f'{B}/f8/b_{k[2:]}',) if os.environ.get('BUK') else ()) + (f'{B}/f8/{k}',) if glob.glob(q + '/*.png')); F = sorted(glob.glob(d + '/*.png')); F = F[OBR.get(k, 0):]
    if len(F) < N / 30 * 4.5 and not os.environ.get('MALO'): print('ОШИБКА', k, 'снято', len(F), 'кадров на', round(N / 30, 1), 'с: доснять (shoot.sh) или MALO=1', flush=True); return
    K = [f'{R}/f/{f0 + 1 + j:05d}.jpg' for j in range(N)]                             # уже делает другой процесс или готово свежее съёмки → не повторять
    if os.path.exists(f'{R}/o_{k}') or (not os.environ.get('FORCE') and all(map(os.path.exists, K)) and min(map(os.path.getmtime, K)) > max(map(os.path.getmtime, F))): print(k, 'уже есть', flush=True); return
    i = f'{R}/i_{k}'; shutil.rmtree(i, ignore_errors=True); os.makedirs(i)
    for j, x in enumerate(F): Image.open(x).convert('RGB').resize((720, 1280), Image.LANCZOS).save(f'{i}/{j:05d}.png')
    O_ = rife(i, f'{R}/o_{k}', N); podtyanut(O_, sorted(glob.glob(i + '/*.png')))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-pattern_type', 'glob', '-i', f'{R}/o_{k}/*.png', '-vf', 'unsharp=5:5:0.45:5:5:0,eq=contrast=1.05:saturation=1.10', '-q:v', '2', '-start_number', str(f0 + 1), f'{R}/f/%05d.jpg'], check=True)
    G = sorted(glob.glob(f'{B}/msk/{k}/*.png')); n = 0
    if G:
        shutil.rmtree(i); os.makedirs(i)
        for j, x in enumerate(G): Image.open(x).convert('L').resize((720, 1280), Image.LANCZOS).convert('RGB').save(f'{i}/{j:05d}.png')
        for j, x in enumerate(rife(i, f'{R}/o_{k}', N)): q = Image.open(x).convert('L'); z = Image.new('LA', q.size, 255); z.putalpha(q); z.save(f'{R}/m/{f0 + 1 + j:05d}.png', compress_level=1); n += 1
    shutil.rmtree(i); shutil.rmtree(f'{R}/o_{k}'); print(k, N, len(F), 'маска', n, flush=True)
with ThreadPoolExecutor(int(os.environ.get('J', 1))) as p: list(p.map(one, ONLY or [k for k in S if k[:2] not in ('f_', 'x_')]))
