"""Объёмное интро → кадры плана 3d:it: под прозрачную «О» подкладывается следующий кадр ролика. python3 it3d.py <рабочая папка> (съёмка: film.py mk <папка>/v9s/mk 84)"""
import sys, os, json, subprocess as sp
from PIL import Image, ImageEnhance
S = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); q = next(q for q in json.load(open(H + '/timeline3.json'))['cuts'] if q['i'] == 'm1'); f = round(q['a'] * 30); R = ','.join(f'{S}/{v}/m' for v in ('v5', 'v3', 'v2'))
sp.run(['node', H + '/kino3_list.js', R, '-', 'film', S + '/nx.mp4', str(f), str(f + 1)], stdout=sp.DEVNULL, env={**os.environ, 'BEZ': '1'}); sp.run(['ffmpeg', '-v', 'error', '-y', '-i', S + '/nx.mp4', '-frames:v', '1', S + '/nx.png']); N = Image.open(S + '/nx.png').convert('RGB'); X = Image.open(H + '/../assets/hvost-huka.jpg').convert('RGB').resize((720, 1280)); o = f'{S}/v5/m/o_it'; os.makedirs(o, exist_ok=True)
for a in os.listdir(o): os.remove(f'{o}/{a}')
for i in range(84):
    a = Image.open(f'{S}/v9s/mk/{i:04d}.png').convert('RGBA').resize((720, 1280), Image.LANCZOS); al = a.getchannel('A'); a = ImageEnhance.Contrast(ImageEnhance.Color(a.convert('RGB')).enhance(1.10)).enhance(1.04); c = N.copy(); c.paste(a, (0, 0), al)
    if i < 6: u = (i + 1) / 7; c = Image.blend(X, c, u * u * (3 - 2 * u))
    c.save(f'{o}/{i:04d}.png')
print('кадров', len(os.listdir(o)))
