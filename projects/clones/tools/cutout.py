# Вырезать человека из кадра (RMBG-1.4, onnx) и сделать стикер с белой обводкой.
# python3 cutout.py model.onnx out_dir name=src.jpg:x0,y0,x1,y1 ...
import sys, numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
sess = ort.InferenceSession(sys.argv[1]); out = sys.argv[2]
for spec in sys.argv[3:]:
    name, rest = spec.split('=', 1); src, box = (rest.split(':') + [''])[:2]
    im = Image.open(src).convert('RGB')
    if box: im = im.crop(tuple(int(v) for v in box.split(',')))
    w, h = im.size
    x = np.asarray(im.resize((1024, 1024), Image.BILINEAR), dtype=np.float32) / 255. - .5
    m = sess.run(None, {sess.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]
    m = (m - m.min()) / (m.max() - m.min() + 1e-6)
    a = Image.fromarray((np.clip((m - .35) / .3, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)
    bb = a.point(lambda v: 255 if v > 40 else 0).getbbox()
    if not bb: print('EMPTY', name); continue
    pad = 30; S = max(w, h) // 60 + 8
    rgba = im.copy(); rgba.putalpha(a)
    rgba = rgba.crop((max(0, bb[0] - pad), max(0, bb[1] - pad), min(w, bb[2] + pad), min(h, bb[3] + pad)))
    cw, ch = rgba.size; big = Image.new('RGBA', (cw + 2 * S, ch + 2 * S), (0, 0, 0, 0)); big.paste(rgba, (S, S))
    al = big.getchannel('A').point(lambda v: 255 if v > 90 else 0).filter(ImageFilter.MaxFilter(S | 1)).filter(ImageFilter.GaussianBlur(1.2))
    stroke = Image.new('RGBA', big.size, (255, 255, 255, 255)); stroke.putalpha(al)
    stroke.alpha_composite(big); stroke.save(f'{out}/{name}.png'); print(name, stroke.size)
