"""Реальный рельеф: Terrain Tiles (AWS Open Data, SRTM и др.) → dem/<имя>.npy, метры. python3 dem.py"""
import urllib.request as U, numpy as np, cv2, math, os
from concurrent.futures import ThreadPoolExecutor
def tile(z, x, y): b = U.urlopen(U.Request(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png', headers={'User-Agent': 'terrain-fetch/1.0'}), timeout=25).read(); a = cv2.imdecode(np.frombuffer(b, np.uint8), 1)[..., ::-1].astype(np.float32); return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
def dem(name, lat, lon, km, n=1200, z=12):
    N = 2 ** z; px = 40075.017 * math.cos(math.radians(lat)) / N / 256; cx = (lon + 180) / 360 * N * 256; cy = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * N * 256; r = km / 2 / px; x0, x1, y0, y1 = [int(v // 256) for v in (cx - r, cx + r, cy - r, cy + r)]; K = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    with ThreadPoolExecutor(12) as e: T = list(e.map(lambda k: tile(z, *k), K))
    W = x1 - x0 + 1; A = np.vstack([np.hstack(T[i * W:(i + 1) * W]) for i in range(y1 - y0 + 1)]); a, b = int(cx - r - x0 * 256), int(cy - r - y0 * 256); A = A[b:b + int(2 * r), a:a + int(2 * r)]; A = cv2.resize(A, (n, n), interpolation=cv2.INTER_CUBIC); np.save(f'dem/{name}.npy', A.astype(np.float16)); print(name, len(K), A.min(), A.max())
if __name__ == '__main__': dem('alatau', 43.10, 76.98, 44); dem('kazbek', 42.66, 44.56, 34); dem('hantengri', 42.20, 80.17, 34)
