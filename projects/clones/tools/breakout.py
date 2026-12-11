# Вырезать героя из комикс-кадра для «выхода за рамку панели»: маска RMBG по оригиналу, чернильный контур вместо белой обводки.
# python3 breakout.py model.onnx orig.jpg comic.jpg out.png [x0,y0,x1,y1 в долях 0..1]
import sys, numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
model, orig, comic, out = sys.argv[1:5]; box = [float(v) for v in sys.argv[5].split(',')] if len(sys.argv) > 5 else [0, 0, 1, 1]
o = Image.open(orig).convert('RGB'); c = Image.open(comic).convert('RGB').resize((o.size[0] * 2, o.size[1] * 2), Image.LANCZOS)
W, H = o.size; bx = (int(box[0] * W), int(box[1] * H), int(box[2] * W), int(box[3] * H)); oc = o.crop(bx)
sess = ort.InferenceSession(model); x = np.asarray(oc.resize((1024, 1024)), dtype=np.float32) / 255. - .5
m = sess.run(None, {sess.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]; m = (m - m.min()) / (m.max() - m.min() + 1e-6)
a = Image.fromarray((np.clip((m - .35) / .3, 0, 1) * 255).astype(np.uint8)).resize((oc.size[0] * 2, oc.size[1] * 2), Image.BILINEAR)
cc = c.crop(tuple(v * 2 for v in bx)).convert('RGBA'); cc.putalpha(a)
bb = a.point(lambda v: 255 if v > 40 else 0).getbbox(); cc = cc.crop(bb); al = cc.getchannel('A')
S = 9; big = Image.new('RGBA', (cc.size[0] + 2 * S, cc.size[1] + 2 * S)); big.paste(cc, (S, S))
ring = big.getchannel('A').point(lambda v: 255 if v > 100 else 0).filter(ImageFilter.MaxFilter(S | 1))
import os
ink = Image.new('RGBA', big.size, (26, 16, 30, 255)); ink.putalpha(ring if not os.environ.get('NOINK') else Image.new('L', big.size, 0)); ink.alpha_composite(big); ink = ink.resize((ink.size[0] // 2, ink.size[1] // 2), Image.LANCZOS); ink.save(out)
import json; fr = [(bx[0] * 2 + bb[0] - S) / (2 * W), (bx[1] * 2 + bb[1] - S) / (2 * H), (bx[0] * 2 + bb[2] + S) / (2 * W), (bx[1] * 2 + bb[3] + S) / (2 * H)]
json.dump([round(v, 4) for v in fr], open(out.rsplit('.', 1)[0] + '.json', 'w')); print(out, ink.size, fr)
