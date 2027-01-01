"""Убрать тонкую чёрную кромку на земле (щель под приподнятым слоем): kromka.py <папка плана> <y0> [макс. толщина]. Столбик из 1…N почти чёрных пикселей между светлыми → плавная заливка."""
import glob, sys, numpy as np
from PIL import Image
D, y0, N = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 12; n = 0
for f in sorted(glob.glob(D + '/*.png')):
    a = np.asarray(Image.open(f).convert('RGB')).astype('f4').copy(); l = a.max(2); H, W = l.shape
    for x in range(W):
        c = l[:, x]; y = y0
        for y in np.where((c[y0:-3] < 42))[0] + y0:
            if c[y] < 0 or c[y - 1] < 42: continue
            e = y
            while e < H - 3 and c[e] < 42: e += 1
            if e - y > N: continue
            a_, b_ = max(y - 3, 0), min(e + 3, H - 1)
            if c[a_] < 75 or c[b_] < 75: continue
            k = np.linspace(0, 1, b_ - a_ + 1)[:, None]; a[a_:b_ + 1, x] = a[a_, x] * (1 - k) * .97 + a[b_, x] * k * .97; n += 1
    Image.fromarray(a.clip(0, 255).astype('u1')).save(f)
print(D.split('/')[-1], n)
