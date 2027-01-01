"""RIFE v4.6 на процессоре через PyTorch: читает веса ncnn (flownet.param/.bin), Vulkan не нужен. Шаг ровный от первого кадра до последнего (rife-ncnn-vulkan -n N замораживает конец плана). 0,4 с на кадр 590×1049 против 2,5 с через lavapipe.
~/.venvs/qwentts/bin/python tools/rife_cpu.py <папка кадров> <папка вывода> <N> <папка rife-v4.6>"""
import os, sys, math, numpy as np, torch, torch.nn.functional as F
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
torch.set_num_threads(int(os.environ.get('RT', 1)))                             # больше потоков при занятом процессоре в 5–7 раз МЕДЛЕННЕЕ; параллелить процессами
BF = 'amx_bf16' in open('/proc/cpuinfo').read()                              # свёртки в bf16: быстрее, разница с обычным 0.1 из 255
class Net:
    def __init__(s, d):
        b = open(d + '/flownet.bin', 'rb').read(); o = 0; s.L = []
        def take(n, flag):
            nonlocal o
            if flag:
                t = int.from_bytes(b[o:o + 4], 'little'); o += 4
                if t == 0x01306B47: r = np.frombuffer(b, '<f2', n, o).astype('f4'); o += (n * 2 + 3) // 4 * 4; return r
                assert t == 0, hex(t)
            r = np.frombuffer(b, '<f4', n, o).copy(); o += n * 4; return r
        for l in open(d + '/flownet.param').read().split('\n')[2:]:
            q = l.split()
            if not q: continue
            t, ni, no = q[0], int(q[2]), int(q[3]); I = q[4:4 + ni]; O = q[4 + ni:4 + ni + no]; p = {int(k): v for k, v in (x.split('=') for x in q[4 + ni + no:])}; w = None
            if t in ('Convolution', 'Deconvolution'):
                c, k, n = int(p[0]), int(p[1]), int(p[6]); W = torch.from_numpy(take(n, 1).reshape(c, -1, k, k)); W = W.transpose(0, 1).contiguous() if t[0] == 'D' else W; w = (W, torch.from_numpy(take(c, 0)) if int(p.get(5, 0)) else None)
            s.L.append((t, I, O, p, w))
        assert o == len(b), (o, len(b))
        s.use = {}; [s.use.__setitem__(i, n) for n, l in enumerate(s.L) for i in l[1]]
    def __call__(s, a, b, t):
        v = dict(in0=a, in1=b, in2=torch.full_like(a[:, :1], t)); H, W = a.shape[2:]; gx = torch.arange(W).view(1, 1, W).float(); gy = torch.arange(H).view(1, H, 1).float()
        for n, (t_, I, O, p, w) in enumerate(s.L):
            if t_ == 'Input': continue
            x = [v[i] for i in I]; y = x[0]
            if t_ == 'Convolution':
                y = F.conv2d(y.bfloat16(), w[0].bfloat16(), w[1].bfloat16(), stride=int(p.get(3, 1)), padding=int(p.get(4, 0))).float() if BF else F.conv2d(y, *w, stride=int(p.get(3, 1)), padding=int(p.get(4, 0)))
                if p.get(9) == '2': y = F.leaky_relu_(y, float(p[-23310].split(',')[1]))
            elif t_ == 'Deconvolution': y = F.conv_transpose2d(y, *w, stride=int(p[3]), padding=int(p[4]))
            elif t_ == 'ReLU': y = F.leaky_relu(y, float(p.get(0, 0)))
            elif t_ == 'Concat': y = torch.cat(x, 1)
            elif t_ == 'Interp': y = F.interpolate(y, scale_factor=float(p[1]), mode='bilinear', align_corners=False)
            elif t_ == 'PixelShuffle': y = F.pixel_shuffle(y, int(p[0]))
            elif t_ == 'Crop': y = y[:, int(p[-23309].split(',')[1]):int(p[-23310].split(',')[1])]
            elif t_ == 'Eltwise': c = [float(q) for q in p[-23301].split(',')[1:]]; y = x[0] * c[0] + x[1] * c[1]
            elif t_ == 'Sigmoid': y = torch.sigmoid(y)
            elif t_ == 'rife.Warp': f = x[1]; y = F.grid_sample(y, torch.stack(((gx + f[:, 0]) * 2 / (W - 1) - 1, (gy + f[:, 1]) * 2 / (H - 1) - 1), 3), 'bilinear', 'border', True)
            elif t_ == 'BinaryOp': c = float(p[2]) if p.get(1) == '1' else x[1]; k = int(p.get(0, 0)); y = {0: lambda: y + c, 2: lambda: y * c, 3: lambda: y / c, 7: lambda: c - y}[k]()
            else: assert t_ == 'Split', t_
            for i in I:
                if s.use[i] == n: v.pop(i, None)
            for q in O: v[q] = y
        return v['out0']
def main(src, dst, N, model):
    os.makedirs(dst, exist_ok=True); f = sorted(x for x in os.listdir(src) if x.endswith(('.png', '.jpg'))); C = len(f); net = Net(model); cache = {}
    def load(i):
        if i not in cache:
            [cache.pop(k) for k in list(cache) if k < i - 1]; a = torch.from_numpy(np.array(Image.open(f'{src}/{f[i]}').convert('RGB'))).permute(2, 0, 1)[None].float() / 255; h, w = a.shape[2:]; cache[i] = (F.pad(a, (0, -w % 32, 0, -h % 32), mode='replicate'), h, w)
        return cache[i]
    with torch.inference_mode(), ThreadPoolExecutor(2) as ex:
        J = []
        for i in range(N):
            x = i * (C - 1) / max(N - 1, 1); k = min(int(x), C - 2); t = x - k; a, h, w = load(k); b = load(k + 1)[0]; y = a if t < 1e-4 else b if t > 1 - 1e-4 else net(a, b, t)
            J.append(ex.submit(Image.fromarray((y[0, :, :h, :w].clamp(0, 1) * 255).round().byte().permute(1, 2, 0).numpy()).save, f'{dst}/{i + 1:05d}.png', compress_level=1))
        [j.result() for j in J]
if __name__ == '__main__': main(sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4])
