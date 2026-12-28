"""Плавность: промежуточные кадры по оптическому потоку (OpenCV DIS). python3 plavno.py <папка png> <выход> <во сколько раз | n=сколько всего кадров>"""
import os, sys
import cv2, numpy as np
cv2.setNumThreads(2)
I, O, K = sys.argv[1], sys.argv[2], sys.argv[3]; os.makedirs(O, exist_ok=True); F = sorted(x for x in os.listdir(I) if x.endswith('.png'))
rd = lambda f: cv2.imread(f'{I}/{f}', cv2.IMREAD_COLOR); dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(1); dis.setVariationalRefinementIterations(8)
def flow(a, b): f = dis.calc(a, b, None); return cv2.GaussianBlur(cv2.medianBlur(f, 5), (0, 0), 1.2)
A = rd(F[0]); h, w = A.shape[:2]; X, Y = np.meshgrid(np.arange(w, dtype='f4'), np.arange(h, dtype='f4')); W = lambda im, f: cv2.remap(im, X + f[..., 0], Y + f[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
g = lambda im: cv2.createCLAHE(2., (8, 8)).apply(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)); P = [cv2.IMWRITE_PNG_COMPRESSION, 1]; T = [i * (len(F) - 1) / (int(K[2:]) - 1) for i in range(int(K[2:]))] if K.startswith('n=') else [i / int(K) for i in range((len(F) - 1) * int(K) + 1)]
n = 0
def out(im): global n; n += 1; cv2.imwrite(f'{O}/{n:05d}.png', im, P)
for i in range(len(F)):
    B = rd(F[i + 1]) if i + 1 < len(F) else A; q = [t - i for t in T if i <= t + 1e-9 < i + 1]
    if any(t > .02 for t in q):
        a, b = g(A), g(B); f01, f10 = flow(a, b), flow(b, a); e0 = np.abs(f01 + W(f10, f01)).sum(2); e1 = np.abs(f10 + W(f01, f10)).sum(2)          # где поток туда и обратно не сошёлся — закрытие
        c0, c1 = [np.exp(-cv2.GaussianBlur(e, (0, 0), 2) / 3.) + .02 for e in (e0, e1)]
    for t in q:
        if t <= .02: out(A); continue
        F0 = -(1 - t) * t * f01 + t * t * f10; F1 = (1 - t) ** 2 * f01 - t * (1 - t) * f10; w0 = (1 - t) * W(c0, F0); w1 = t * W(c1, F1); m = (w0 / (w0 + w1))[..., None]; out(np.clip(W(A, F0) * m + W(B, F1) * (1 - m), 0, 255).astype('u1'))
    A = B
