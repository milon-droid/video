"""Улучшение кадров нейросетью (Real-ESRGAN general-x4v3, BSD-3). Модель: x4v3.pth рядом с аргументом MODEL.
python3 hd-assets.py video ЛОГ remotion2 MODEL [k/n]  — ЛОГ: строки «SR имя_x-y_ш-в кадр» (рендер с REMOTION_HDLOG=1)
python3 hd-assets.py img MODEL вход выход масштаб  — фото; альфа увеличивается отдельно."""
import sys, os, re, math, json, subprocess, numpy as np, torch, torch.nn as nn
from PIL import Image, ImageFilter
class Net(nn.Module):
    def __init__(s, nf=64, nc=32):
        super().__init__(); b = [nn.Conv2d(3, nf, 3, 1, 1), nn.PReLU(nf)]
        for _ in range(nc): b += [nn.Conv2d(nf, nf, 3, 1, 1), nn.PReLU(nf)]
        s.body = nn.ModuleList(b + [nn.Conv2d(nf, 48, 3, 1, 1)]); s.up = nn.PixelShuffle(4)
    def forward(s, x):
        o = x
        for m in s.body: o = m(o)
        return s.up(o) + nn.functional.interpolate(x, scale_factor=4, mode='nearest')
def load(p):
    global N; N = Net(); N.load_state_dict(torch.load(p, weights_only=True, map_location='cpu')['params']); N = N.eval().to(memory_format=torch.channels_last)
def sr(im, size, pre=1., mix=.82):
    """im → size; pre — во сколько раз сжать перед сетью (убирает мыло и шум сжатия)"""
    a = im.convert('RGB'); s = a if pre == 1 else a.resize((round(a.width * pre), round(a.height * pre)), Image.LANCZOS)
    x = torch.from_numpy(np.asarray(s).astype(np.float32) / 255).permute(2, 0, 1)[None].to(memory_format=torch.channels_last); T = 700; h, w = x.shape[2:]; o = np.zeros((h * 4, w * 4, 3), np.uint8)
    with torch.inference_mode(), torch.autocast('cpu', torch.bfloat16):
        for y in range(0, h, T):
            for z in range(0, w, T):
                y0, z0 = max(0, y - 16), max(0, z - 16); q = N(x[:, :, y0:y + T + 16, z0:z + T + 16])[0].float().clamp(0, 1).permute(1, 2, 0).numpy(); q = (q * 255 + .5).astype(np.uint8)
                c = q[(y - y0) * 4:, (z - z0) * 4:][:T * 4, :T * 4]; o[y * 4:y * 4 + c.shape[0], z * 4:z * 4 + c.shape[1]] = c
    r = Image.fromarray(o).resize(size, Image.LANCZOS); r = Image.blend(a.resize(size, Image.BICUBIC), r, mix)
    if im.mode == 'RGBA': r.putalpha(im.getchannel('A').resize(size, Image.LANCZOS))
    return r
SOFT = {'fgr', 'fgl', 'wh'}  # матч: мелкие лица сеть «выдумывает» — без сети, только чистое увеличение и лёгкая резкость
def soft(c, size): return c.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(2.5, 70, 2))
def video(log, root, part):
    need = {}
    for m in re.finditer(r'SR (\S+_\d+-\d+_\d+-\d+) ([\d.]+)', open(log, errors='ignore').read()): need.setdefault(m[1], set()).update(range(max(0, math.floor(float(m[2])) - 1), math.ceil(float(m[2])) + 2))
    k, n = map(int, part.split('/')); os.makedirs(root + '/public/rv/hd', exist_ok=True); L = sorted(need, key=lambda i: -len(need[i]))[k::n]; print(len(need), 'планов,', sum(map(len, need.values())), 'кадров', flush=True)
    for id in L:
        out = f'{root}/public/rv/hd/{id}.mp4'
        if os.path.exists(out): continue
        nm, p, r = id.rsplit('_', 2); x, y = map(int, p.split('-')); rw, rh = map(int, r.split('-')); src = f'{root}/public/rv/p-{nm}.mp4'
        W, H, fps = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'csv=p=0', src], text=True).strip().split(','); W, H = int(W), int(H)
        # окно object-fit: cover
        q = min(W / rw, H / rh); cw, ch = rw * q, rh * q; x0, y0 = (W - cw) * x / 100, (H - ch) * y / 100; box = (x0, y0, x0 + cw, y0 + ch); pre = 1 if W <= 1280 and nm.startswith('q') else .667
        z = min(4, max(1.5, 2838 / 1419 * rw / cw)); size = (round(cw * z / 2) * 2, round(ch * z / 2) * 2)
        F = need[id]; end = max(F); f50 = eval(fps) / 30; idx = sorted({min(int(i * f50 + j), 10**6) for i in F for j in ((0, 1) if f50 > 1.2 else (0,))}); S = set(idx); end = max(S)
        d = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
        e = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % size, '-r', fps, '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '13', '-g', '8', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', out + '.tmp.mp4'], stdin=subprocess.PIPE)
        i = 0; last = None; mt = f'{root}/public/mt/{nm}'
        while i <= end:
            b = d.stdout.read(W * H * 3)
            if len(b) < W * H * 3: break
            if i in S or last is None:
                c = Image.frombuffer('RGB', (W, H), b).resize((round(cw), round(ch)), Image.LANCZOS, box=box); last = (soft(c, size) if nm in SOFT else sr(c, size, pre)).tobytes()
            e.stdin.write(last); f = f'{mt}/{i:04d}.webp'
            if i in S and os.path.exists(f):
                os.makedirs(mt + '-hd', exist_ok=True); m = Image.open(f).convert('RGBA'); m = m.resize((round(cw), round(ch)), Image.LANCZOS, box=box); sr(m, size, pre).save(f'{mt}-hd/{i:04d}.webp', quality=90)
            i += 1
        e.stdin.close(); e.wait(); d.stdout.close(); d.wait(); os.rename(out + '.tmp.mp4', out); print(id, size, len(S), flush=True)
if __name__ == '__main__':
    if sys.argv[1] == 'video': torch.set_num_threads(2); load(sys.argv[4]); video(sys.argv[2], sys.argv[3], sys.argv[5] if len(sys.argv) > 5 else '0/1')
    else:
        load(sys.argv[2]); a = Image.open(sys.argv[3]); a = a.convert('RGBA' if a.mode in ('RGBA', 'LA', 'P') else 'RGB'); k = float(sys.argv[5]); sr(a, (round(a.width * k), round(a.height * k)), 1, float(sys.argv[6]) if len(sys.argv) > 6 else .82).save(sys.argv[4], quality=92); print(sys.argv[4])
