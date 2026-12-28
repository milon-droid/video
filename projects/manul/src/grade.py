"""Цвет и фактура под референс: контраст, тёплый свет/холодная тень, живописное сглаживание, зерно, виньетка."""
import sys, numpy as np, cv2
def grade(im, seed=0):                               # im: uint8 BGR
    h, w = im.shape[:2]; k = w / 720
    x = im.astype('f4') / 255
    r = max(1, round(2 * k)); m = []; v = []         # Кувахара: четыре квадранта
    g = cv2.cvtColor(x, cv2.COLOR_BGR2GRAY)
    for ax in (0, r):
        for ay in (0, r):
            ks = (r + 1, r + 1); a = (ax, ay)
            m.append(cv2.blur(x, ks, anchor=a)); mu = cv2.blur(g, ks, anchor=a); v.append(cv2.blur(g * g, ks, anchor=a) - mu * mu)
    i = np.argmin(np.stack(v), 0); kw = np.take_along_axis(np.stack(m), i[None, ..., None], 0)[0]
    x = x * .62 + kw * .38
    b = cv2.GaussianBlur(x, (0, 0), 1.6 * k); x = x + (x - b) * .45
    Y = (x @ np.array([.114, .587, .299], 'f4'))[..., None]
    x = Y + (x - Y) * 1.16                           # насыщенность
    x = np.clip(x, 0, 1.1); c = np.clip((x - .04) / .92, 0, 1); x = c * .62 + .38 * c * c * (3 - 2 * c)
    Y = np.clip(Y, 0, 1); x += (1 - Y) ** 2 * np.array([.030, .012, -.012], 'f4') + Y ** 2 * np.array([-.012, -.002, .008], 'f4')
    gl = cv2.GaussianBlur(np.clip(x - .74, 0, 1), (0, 0), 14 * k); x = x + gl * .35
    yy, xx = np.mgrid[0:h, 0:w]; d = np.hypot((xx / w - .5) * 1.05, (yy / h - .47) * .98); x *= (1 - .42 * np.clip(d - .28, 0, 1) ** 1.35 * 2)[..., None]
    n = np.random.default_rng(seed).normal(0, 1, (h, w, 1)).astype('f4'); x += cv2.GaussianBlur(n, (0, 0), .6 * k)[..., None] * .013
    return (np.clip(x, 0, 1) * 255 + .5).astype('u1')
if __name__ == '__main__':
    for f in sys.argv[2:]: cv2.imwrite(sys.argv[1] + '/' + f.split('/')[-1], grade(cv2.imread(f)))
