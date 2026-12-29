"""План m1 (утро, 2 с) из принятого кадра степи: наезд с глубиной (земля ближе — едет быстрее неба). python3 m1_kadr.py <папка кадров>
Живая 3D-сцена этого плана не посчитала ни кадра за час."""
import os, sys, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
H = os.path.dirname(os.path.abspath(__file__)); R = sys.argv[1]; a = np.asarray(Image.open(f'{H}/../assets/etalon-28-12.jpg').convert('RGB'), np.float32); h, w = a.shape[:2]
os.makedirs(f'{R}/m1', exist_ok=True); os.makedirs(f'{R}/v/out_m1', exist_ok=True); n = 23; M = (n - 1) * 3 + 1
Y, X = np.mgrid[0:1280, 0:720].astype(np.float32); Y *= h / 1280; X *= w / 720; cx, cy = w * .55, h * .52
g = np.clip((Y / h - .50) / .5, 0, 1); near = g * g * (3 - 2 * g)
for i in range(M):
    u = i / (M - 1); u = .15 * u + .85 * u * u * (3 - 2 * u); z = 1.02 + u * (.055 + .13 * near); dx = 26 * u * near
    x = cx + (X - cx) / z + dx; y = cy + (Y - cy) / (1.02 + u * (.055 + .06 * near)); f = np.stack([map_coordinates(a[..., c], (y, np.clip(x, 0, w - 1)), order=1, mode='nearest') for c in range(3)], -1)
    im = Image.fromarray(f.clip(0, 255).astype(np.uint8)); im.save(f'{R}/v/out_m1/{i + 1:05d}.png')
    if i % 6 == 0: im.save(f'{R}/m1/{i // 3:04d}.png')
