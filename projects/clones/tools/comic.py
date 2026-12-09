# Фото → «комикс»: сглаживание, плоские цвета (k-means в Lab), чернильный контур, полутон в тенях.
# python3 comic.py src.jpg out.png [--w 1600] [--k 9] [--look comic|paint] [--crop x0,y0,x1,y1]
import sys, argparse, numpy as np, cv2
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--w', type=int, default=1600)
ap.add_argument('--k', type=int, default=9); ap.add_argument('--look', default='comic'); ap.add_argument('--crop', default='')
ap.add_argument('--clahe', type=float, default=2.2); ap.add_argument('--ink', type=float, default=1.0); ap.add_argument('--dots', type=float, default=1.0)
a = ap.parse_args()
im = cv2.imread(a.src)
if a.crop: x0, y0, x1, y1 = map(int, a.crop.split(',')); im = im[y0:y1, x0:x1]
h, w = im.shape[:2]; s = a.w / w; im = cv2.resize(im, (a.w, int(h * s)), interpolation=cv2.INTER_CUBIC)
lab0 = cv2.cvtColor(im, cv2.COLOR_BGR2LAB); lab0[..., 0] = cv2.createCLAHE(clipLimit=a.clahe, tileGridSize=(8, 8)).apply(lab0[..., 0]); im = cv2.cvtColor(lab0, cv2.COLOR_LAB2BGR)
sm = im.copy()
for _ in range(3): sm = cv2.bilateralFilter(sm, 9, 40, 9)
if a.look == 'paint':
    flat = cv2.stylization(im, sigma_s=40, sigma_r=.35)
else:
    lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32)
    _, lbl, cen = cv2.kmeans(lab[::7].copy(), a.k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1), 3, cv2.KMEANS_PP_CENTERS)
    d = ((lab[:, None, :] - cen[None]) ** 2).sum(-1); lbl = d.argmin(1)
    flat = cv2.cvtColor(cen[lbl].reshape(sm.shape).astype(np.uint8), cv2.COLOR_LAB2BGR)
    flat = cv2.medianBlur(flat, 5)
# насыщенность и контраст
hsv = cv2.cvtColor(flat, cv2.COLOR_BGR2HSV).astype(np.float32); hsv[..., 1] = np.clip(hsv[..., 1] * 1.25, 0, 255); flat = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)
g = cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY); g = cv2.medianBlur(g, 7)
edge = cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY, 11, 5)  # 0 = линия
lines = (255 - edge).astype(np.float32) / 255
lines = cv2.GaussianBlur(lines, (3, 3), 0) * a.ink
out = flat.astype(np.float32)
# полутон в тенях
L = cv2.cvtColor(flat, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32) / 255
yy, xx = np.mgrid[0:out.shape[0], 0:out.shape[1]]; p = 9
c = (np.cos((xx + yy) * np.pi / p) * np.cos((xx - yy) * np.pi / p) + 1) / 2
dark = np.clip((.42 - L) / .25, 0, 1) * a.dots
dot = (c < dark * .7).astype(np.float32)
out = out * (1 - dot[..., None] * .45)
out = out * (1 - lines[..., None]) + np.array([30, 16, 26]) * lines[..., None]
cv2.imwrite(a.out, np.clip(out, 0, 255).astype(np.uint8)); 
