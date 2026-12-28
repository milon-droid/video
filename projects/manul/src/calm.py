"""Убрать рябь шерсти между кадрами: соседние кадры сдвинуть по движению и усреднить (не через склейку). -> render/calm/"""
import os, sys, cv2, numpy as np
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from timing import *
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../render'); N = round(TOTAL * FPS)
I = lambda n: cv2.imread(f'{R}/frames/{n:04d}.png'); Y, X = np.mgrid[0:1280, 0:720].astype('f4')
CUT = [0]; [CUT.append(CUT[-1] + s[1]) for s in SHOTS]; shot = lambda n: sum(n / FPS >= c - 1e-6 for c in CUT)
def warp(g, a, b, D):
    f = D.calc(g, cv2.cvtColor(b, 6), None); return cv2.remap(b, X + f[..., 0], Y + f[..., 1], cv2.INTER_CUBIC).astype('f4')
def go(n):
    cv2.setNumThreads(1); D = cv2.DISOpticalFlow_create(2); D.setFinestScale(0); a = I(n); g = cv2.cvtColor(a, 6); a = a.astype('f4'); s = a.copy(); W = np.ones(a.shape[:2] + (1,), 'f4')
    for k, u in ((-1, .9), (1, .9), (-2, .5), (2, .5)):
        if 0 <= n + k < N and shot(n + k) == shot(n):
            b = warp(g, a, I(n + k), D); e = cv2.GaussianBlur(np.abs(b - a).mean(2), (0, 0), 3); w = u * np.exp(-(e / 13) ** 2)[..., None]; s += b * w; W += w
    cv2.imwrite(f'{R}/calm/{n:04d}.png', (s / W + .5).clip(0, 255).astype('u1'))
if __name__ == '__main__':
    os.makedirs(R + '/calm', exist_ok=True)
    with Pool(4) as p: p.map(go, range(N))
