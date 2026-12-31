"""Тёмные вставки — светлее (гамма по медиане центра, не ниже .55): python3 svet_foto.py файл.jpg… (исходник должен лежать в orig/ — tools/chetche.py)"""
import os, sys, numpy as np; from PIL import Image
for f in sys.argv[1:]:
    assert os.path.exists(os.path.join(os.path.dirname(f), 'orig', os.path.basename(f))), f; m_ = f'{f}.svet'
    if os.path.exists(os.path.join(os.path.dirname(f), 'orig', os.path.basename(f) + '.svet')): print('уже', f); continue
    im = Image.open(f).convert('RGB'); a = np.asarray(im).astype(np.float32) / 255; md = float(np.median(a.max(2))); g = max(.55, min(1, np.log(.44) / np.log(max(md, .02)))); lo, hi = np.percentile(a, (.5, 99.7)); b = np.clip((a - lo * .8) / max(hi - lo * .8, .3), 0, 1) ** g
    Image.fromarray((b * 255 + .5).astype(np.uint8)).save(f, quality=93); open(os.path.join(os.path.dirname(f), 'orig', os.path.basename(f) + '.svet'), 'w').write(f'{g:.2f}'); print(os.path.basename(f), round(md * 255), '→ гамма', round(g, 2), flush=True)
