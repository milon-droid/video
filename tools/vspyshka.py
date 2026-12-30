"""Вспышка у края: верх или низ кадра резко светлеет/темнеет, а середина не меняется (затемнение под текстом включилось рывком).
python3 tools/vspyshka.py ролик.mp4 [порог=15]"""
import sys, subprocess as sp, numpy as np
V = sys.argv[1]; G = float(sys.argv[2]) if len(sys.argv) > 2 else 15
fps = eval(sp.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', V], capture_output=True, text=True).stdout.strip())
x = np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', V, '-vf', 'scale=36:64:flags=area', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout, 'u1').reshape(-1, 64, 36).astype(float)
d = np.diff(x, axis=0); mid = np.abs(d[:, 24:38]).mean((1, 2)); bad = []
for n, s in (('верх', slice(0, 10)), ('низ', slice(56, 64))):
    e = d[:, s].mean((1, 2)); r = np.abs(d[:, s] - e[:, None, None]).mean((1, 2))      # e — общий сдвиг яркости полосы, r — движение картинки в ней
    bad += [(i + 1, n, e[i]) for i in np.where((np.abs(e) > G) & (r < np.abs(e) * .6) & (mid < 4))[0]]
for i, n, e in sorted(bad): print(f'ВСПЫШКА {i / fps:.2f} с: {n} кадра рывком {"светлее" if e > 0 else "темнее"} на {abs(e):.0f}')
print('вспышек', len(bad)); sys.exit(bool(bad))
