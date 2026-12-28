"""Кадры -> цвет -> титры -> MP4. python3 final.py out.mp4"""
import sys, os, subprocess, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from grade import grade; from cues import CAP; from timing import *
P = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/..'); F = P + '/../../fonts/Oswald-VF.ttf'; W, H = 720, 1280
def cap(txt, y):
    s = 58
    while True:
        f = ImageFont.truetype(F, s); f.set_variation_by_axes([650]); w = f.getlength(txt)
        if w < W * .84: break
        s -= 2
    k = 2; f = ImageFont.truetype(F, s * k); f.set_variation_by_axes([650]); L = Image.new('RGBA', (W * k, 200 * k)); c = (W * k // 2, 100 * k)
    sh = Image.new('RGBA', L.size); ImageDraw.Draw(sh).text((c[0], c[1] + 5 * k), txt, font=f, anchor='mm', fill=(0, 0, 0, 210), stroke_width=6 * k, stroke_fill=(0, 0, 0, 210))
    a = cv2.GaussianBlur(np.array(sh), (0, 0), 4 * k); L = Image.alpha_composite(Image.fromarray(a), L)
    d = Image.new('RGBA', L.size); ImageDraw.Draw(d).text(c, txt, font=f, anchor='mm', fill=(255, 214, 92, 255) if y else (250, 249, 245, 255), stroke_width=4 * k, stroke_fill=(16, 14, 18, 255))
    return np.array(Image.alpha_composite(L, d).resize((W, 200), Image.LANCZOS)).astype('f4')
C_ = [(a, b, cap(t, y)) for a, b, t, y in CAP]
def put(im, t):
    for a, b, c in C_:
        if a <= t < b:
            u = min((t - a) / .12, 1); s = .90 + .10 * (1 - (1 - u) ** 3)
            M = cv2.getRotationMatrix2D((W / 2, 100), 0, s); c = cv2.warpAffine(c, M, (W, 200), flags=cv2.INTER_AREA); y = int(H * .80) - 100; al = c[..., 3:] / 255 * min(1, u * 2 + .3)
            im[y:y + 200] = (im[y:y + 200] * (1 - al) + c[..., 2::-1] * al).astype('u1')
    return im
if __name__ == '__main__':
    N = round(TOTAL * FPS); o = sys.argv[1]
    p = subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {FPS} -i - -i {P}/render/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.3dB,alimiter=limit=0.84:level=false -ar 48000 -c:v libx264 -crf 19 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest {o}'.split(), stdin=subprocess.PIPE)
    for n in range(N): p.stdin.write(put(grade(cv2.imread(f'{P}/render/{'calm' if os.path.isdir(P + '/render/calm') else 'frames'}/{n:04d}.png'), n), n / FPS).tobytes())
    p.stdin.close(); p.wait()
