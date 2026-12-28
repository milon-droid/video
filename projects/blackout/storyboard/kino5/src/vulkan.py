import sys, time, numpy as np; from priroda import *; T0 = time.time(); AL = '/home/user/video/projects/blackout/remotion/public/al/'
def konus(n=900, S=9.0, seed=4, cr=.42):
    y, x = np.mgrid[0:n, 0:n].astype(np.float32) / n * S; cx, cy = S / 2, S * .56; dx, dy = x - cx, y - cy; r = np.hypot(dx, dy); a = np.arctan2(dy, dx); w = noise(n, n, 260, 260, seed, 6); r2 = r * (1 + .28 * (w - .5)); Z = 2.35 * np.exp(-r2 / 1.45) + .12 * noise(n, n, 120, 120, seed + 1, 6) * np.exp(-r2 / 3)
    Z = np.minimum(Z, 1.72 + .18 * (r2 / cr) ** 0 * w) ; Z -= .75 * np.exp(-(r / cr) ** 4); Z += .32 * noise(n, n, 90, 90, seed + 3, 5, .6) * step(r2, .3, 1.6) * np.exp(-r2 / 2.6); Z = Z - .12; return eroz(Z, 26, .30, seed), S
if __name__ == '__main__':
    Z, S = konus(); print('рельеф', time.time() - T0); hor = 1120
    img = load(AL + 'n_zakat.webp')[..., :3]; img = np.dstack([img, np.ones((H, W), np.float32)]); over(img, load(AL + 'o_zakat.webp'))
    cam = (S / 2, -4.2, .34, 1500, hor, 3, 16); R, q = relief(Z, S, W, H, ['#1a1026', '#3a2140', '#6e3a50', '#b8604e', '#ffb070'], cam, L=(.75, -.35, .45), fog=('#d8686a', 7.2, 14, .5), seed=2)
    print('вид', time.time() - T0)
    sea = more(W, H, hor + 34, ['#120f2c', '#2a2354', '#5a3a72', '#b85a70', '#ff9a68', '#ffd9a0'], sun=(980, 120, .8))
    rng = np.random.default_rng(5); P = []; kx, ky = W / 2, 0
    yy = np.where(R[..., 3].max(1) > .5)[0]; top = yy.min(); row = R[top + 24, :, 3]; kx = np.where(row > .5)[0].mean(); ky = top + 26; print('кратер', kx, ky)
    for i in range(120): u = (i / 120) ** .8; s = 40 + 250 * u ** 1.25; yv = ky - u * 980; P.append([kx + 60 * np.sin(u * 4) + 110 * u * u + rng.normal() * s * .42 * (.5 + u), yv + rng.normal() * 26, rng.normal() * s * .5, s * rng.uniform(.42, .78) * (.72 + .3 * u)])
    for i in range(80): u = rng.uniform(-1, 1); P.append([kx + 130 + u * 760, ky - 900 - 130 * rng.random() + 120 * abs(u) ** 2, rng.normal() * 60, rng.uniform(90, 170) * (1 - .3 * abs(u))])
    K, D = kluby(np.array(P, np.float32), W, H, ['#150d1e', '#33203c', '#684058', '#b06a68', '#f0a878', '#ffe0ac'], L=(.72, -.18, .42), seed=3, heat=[(kx, ky + 20, 250, 1.35, '#ff7a2a'), (kx - 30, ky - 560, 210, .55, '#b8a8ff')]); print('клубы', time.time() - T0)
    over(img, K); screen(img, '#ff8a3a', glow((H, W), kx, ky, 330) * .75); over(img, R); over(img, sea); save(img[80:2000, 160:1240, :3], sys.argv[1]); print(time.time() - T0)
