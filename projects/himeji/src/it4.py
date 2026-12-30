"""Интро: под прозрачную «О» — первый кадр истории (план r1) сразу в полный размер. python3 it4.py <рабочая папка>. Съёмка букв одна на рубрику: <папка>/v9s/mk (projects/gaillard/src/it3d.py)"""
import sys, os, json, subprocess as sp
from PIL import Image, ImageEnhance
S = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); T = json.load(open(H + '/timeline4.json')); R = f'{S}/him/m'
def kadr(q, d, n): f = round(q * 30) + d; sp.run(['node', H + '/kino4_list.js', R, '-', 'film', f'{S}/him/{n}.mp4', str(f), str(f + 1)], stdout=sp.DEVNULL, env={**os.environ, 'BEZ': '1'}); sp.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{S}/him/{n}.mp4', '-frames:v', '1', f'{S}/him/{n}.png']); return Image.open(f'{S}/him/{n}.png').convert('RGB')
N = kadr(next(q for q in T['cuts'] if q['i'] == 'm1')['a'], 0, 'nx'); X = kadr(next(q for q in T['cuts'] if q['i'] == 'i1')['a'], -1, 'hv'); o = f'{R}/o_it'; os.makedirs(o, exist_ok=True)
for i in range(84):
    a = Image.open(f'{S}/v9s/mk/{i:04d}.png').convert('RGBA').resize((720, 1280), Image.LANCZOS); al = a.getchannel('A'); a = ImageEnhance.Contrast(ImageEnhance.Color(a.convert('RGB')).enhance(1.10)).enhance(1.04); c = N.copy(); c.paste(a, (0, 0), al)
    if i < 6: u = (i + 1) / 7; c = Image.blend(X, c, u * u * (3 - 2 * u))
    c.save(f'{o}/{i:04d}.png')
print('кадров', len(os.listdir(o)))
