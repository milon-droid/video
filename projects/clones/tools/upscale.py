# x4 апскейл фото (Swin2SR real-world BSRGAN-PSNR, Apache-2.0, onnx из Xenova/swin2SR-realworld-sr-x4-64-bsrgan-psnr). Тайлами 128 с перекрытием.
# python3 upscale.py model.onnx in.jpg out.jpg [итоговая_ширина]
import sys, numpy as np, onnxruntime as ort
from PIL import Image
m, a, b = sys.argv[1:4]; tw = int(sys.argv[4]) if len(sys.argv) > 4 else 0
s = ort.InferenceSession(m, providers=['CPUExecutionProvider'])
im = np.asarray(Image.open(a).convert('RGB'), dtype=np.float32) / 255.; H, W, _ = im.shape
T, P = 128, 16; out = np.zeros((H * 4, W * 4, 3), np.float32); wsum = np.zeros((H * 4, W * 4, 1), np.float32)
for y in range(0, H, T):
    for x in range(0, W, T):
        y0, x0 = max(0, y - P), max(0, x - P); y1, x1 = min(H, y + T + P), min(W, x + T + P)
        t = im[y0:y1, x0:x1].transpose(2, 0, 1)[None]
        ph, pw = (-t.shape[2]) % 8, (-t.shape[3]) % 8; t = np.pad(t, ((0, 0), (0, 0), (0, ph), (0, pw)), mode='reflect')
        r = s.run(None, {'pixel_values': t})[0][0].transpose(1, 2, 0)[:(y1 - y0) * 4, :(x1 - x0) * 4]
        wy = np.ones((y1 - y0) * 4); wx = np.ones((x1 - x0) * 4)
        out[y0 * 4:y1 * 4, x0 * 4:x1 * 4] += r * np.outer(wy, wx)[..., None]; wsum[y0 * 4:y1 * 4, x0 * 4:x1 * 4] += 1
o = Image.fromarray((np.clip(out / wsum, 0, 1) * 255).astype(np.uint8))
if tw: o = o.resize((tw, round(o.height * tw / o.width)), Image.LANCZOS)
o.save(b, quality=95); print(b, o.size)
