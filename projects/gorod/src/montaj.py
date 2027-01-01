"""Съёмка → плавные 30 к/с и маски. python3 montaj.py <папка вывода> [планы…]: <out>/f/%05d.jpg и <out>/m/%05d.png по номеру кадра ролика (для kino.js: baza, mbaza)"""
import json, os, subprocess, sys, glob, shutil
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
H = os.path.dirname(os.path.abspath(__file__)); B = '/tmp/claude-0/s/935394983640/scratchpad/big'; R = sys.argv[1]; ONLY = sys.argv[2:]; S = json.load(open(H + '/timeline.json'))['shot']
RF = '/tmp/claude-0/s/935394983640/scratchpad/l2/rife/rife-ncnn-vulkan-20221029-ubuntu/rife-v4.6'; PY = os.path.expanduser('~/.venvs/qwentts/bin/python'); [os.makedirs(f'{R}/{q}', exist_ok=True) for q in 'fm']
OBR = dict(c_kopia=6)                                                             # начало плана срезать: дерево закрывает кадр
def rife(src, dst, N): shutil.rmtree(dst, ignore_errors=True); os.makedirs(dst); subprocess.run([PY, H + '/../../../tools/rife_cpu.py', src, dst, str(N), RF], check=True, stdout=subprocess.DEVNULL); return sorted(glob.glob(dst + '/*.png'))
def one(k):
    a, b = S[k]; f0, N = round(a * 30), round(b * 30) - round(a * 30); d = next(q for q in ((f'{B}/b2/b_{k[2:]}',) if os.environ.get('BUK') else ()) + (f'{B}/b2/{k}', f'{B}/ba/{k}') if glob.glob(q + '/*.png')); F = sorted(glob.glob(d + '/*.png')); F = F[OBR.get(k, 0):]
    K = [f'{R}/f/{f0 + 1 + j:05d}.jpg' for j in range(N)]                             # уже делает другой процесс или готово свежее съёмки → не повторять
    if os.path.exists(f'{R}/o_{k}') or (not os.environ.get('FORCE') and all(map(os.path.exists, K)) and min(map(os.path.getmtime, K)) > max(map(os.path.getmtime, F))): print(k, 'уже есть', flush=True); return
    i = f'{R}/i_{k}'; shutil.rmtree(i, ignore_errors=True); os.makedirs(i)
    for j, x in enumerate(F): Image.open(x).convert('RGB').resize((720, 1280), Image.LANCZOS).save(f'{i}/{j:05d}.png')
    rife(i, f'{R}/o_{k}', N)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-pattern_type', 'glob', '-i', f'{R}/o_{k}/*.png', '-vf', 'unsharp=5:5:0.45:5:5:0,eq=contrast=1.05:saturation=1.10', '-q:v', '2', '-start_number', str(f0 + 1), f'{R}/f/%05d.jpg'], check=True)
    G = sorted(glob.glob(f'{B}/msk/{k}/*.png')); n = 0
    if G:
        shutil.rmtree(i); os.makedirs(i)
        for j, x in enumerate(G): Image.open(x).convert('L').resize((720, 1280), Image.LANCZOS).convert('RGB').save(f'{i}/{j:05d}.png')
        for j, x in enumerate(rife(i, f'{R}/o_{k}', N)): q = Image.open(x).convert('L'); z = Image.new('LA', q.size, 255); z.putalpha(q); z.save(f'{R}/m/{f0 + 1 + j:05d}.png', compress_level=1); n += 1
    shutil.rmtree(i); shutil.rmtree(f'{R}/o_{k}'); print(k, N, len(F), 'маска', n, flush=True)
with ThreadPoolExecutor(int(os.environ.get('J', 1))) as p: list(p.map(one, ONLY or [k for k in S if k[:2] != 'f_']))
