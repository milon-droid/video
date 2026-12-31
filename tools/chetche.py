"""Повышение чёткости кадров вставок (Real-ESRGAN general-x4v3, BSD-3, локально): python3 chetche.py <g.pth> <gw.pth> <сила шума 0..1> <вход.jpg>… → рядом кладёт исходник в orig/ и пишет новый, ×2"""
import os, sys, numpy as np, torch, torch.nn as nn; from PIL import Image
class N(nn.Module):
    def __init__(s, n=32, f=64):
        super().__init__(); s.body = nn.ModuleList([nn.Conv2d(3, f, 3, 1, 1), nn.PReLU(f)]); [s.body.extend([nn.Conv2d(f, f, 3, 1, 1), nn.PReLU(f)]) for _ in range(n)]; s.body.append(nn.Conv2d(f, 48, 3, 1, 1)); s.up = nn.PixelShuffle(4)
    def forward(s, x):
        o = x
        for l in s.body: o = l(o)
        return s.up(o) + nn.functional.interpolate(x, scale_factor=4, mode='nearest')
torch.set_num_threads(int(os.environ.get('T', 2))); q = lambda f: torch.load(f, map_location='cpu', weights_only=True)['params']; a, b = q(sys.argv[1]), q(sys.argv[2]); k = float(sys.argv[3]); m = N().eval(); m.load_state_dict({i: a[i] * k + b[i] * (1 - k) for i in a})
for f in sys.argv[4:]:
    im = Image.open(f).convert('RGB'); w, h = im.size; o = os.path.join(os.path.dirname(f), 'orig'); os.makedirs(o, exist_ok=True); dst = os.path.join(o, os.path.basename(f))
    if os.path.exists(dst): print('уже', f); continue
    x = torch.tensor(np.asarray(im).transpose(2, 0, 1)[None] / 255., dtype=torch.float32); out = np.zeros((h * 4, w * 4, 3), np.uint8); S, P = 256, 10
    with torch.inference_mode():
        for y in range(0, h, S):
            for z in range(0, w, S):
                y0, z0 = max(0, y - P), max(0, z - P); r = m(x[:, :, y0:y + S + P, z0:z + S + P])[0].clamp(0, 1).numpy().transpose(1, 2, 0); hh, ww = min(S, h - y), min(S, w - z); out[y * 4:(y + hh) * 4, z * 4:(z + ww) * 4] = (r[(y - y0) * 4:(y - y0 + hh) * 4, (z - z0) * 4:(z - z0 + ww) * 4] * 255 + .5).astype(np.uint8)
    t = Image.fromarray(out).resize((w * 2, h * 2), Image.LANCZOS); t = Image.blend(im.resize(t.size, Image.LANCZOS), t, .8); im.save(dst, quality=96) if not f.endswith('.jpg') else os.replace(f, dst); t.save(f, quality=93); print(f, t.size, flush=True)
