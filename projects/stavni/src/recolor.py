"""Бирюзовые ставни → синие, как в фильме. python3 recolor.py вход.mp4 выход.mp4 [n кадров] ; без пересъёмки 3D: меняем только бирюзовый тон."""
import subprocess, sys
import cv2, numpy as np
def blue(im, st=62, h0=76):                                              # im BGR uint8
    h, s, v = [x.astype('f4') for x in cv2.split(cv2.cvtColor(im, cv2.COLOR_BGR2HSV))]
    m = np.clip((h - h0) / 5, 0, 1) * np.clip((101 - h) / 5, 0, 1) * np.clip((s - st) / 45, 0, 1) * np.clip((v - 14) / 14, 0, 1); m = cv2.GaussianBlur(m, (0, 0), .7)
    t = cv2.cvtColor(np.stack([np.full_like(h, 111), np.clip(s * .98, 0, 215), v * .74], 2).clip(0, 255).astype('u1'), cv2.COLOR_HSV2BGR).astype('f4'); m = m[..., None]
    return (im * (1 - m) + t * m).astype('u1')
def dusk(im):                                                       # закат (g*): жёлтый свет окон уводит ставни в зелёный — добираем тон ниже, только выше кустов
    o = im.copy(); y = int(len(im) * .63) if len(im) else 0; o[:y] = blue(im[:y], 78, 60); o[y:] = blue(im[y:], 78, 74); return o
def raw(im):                                                        # веранда v1: ставни ещё не крашены (красим следующим планом k2); бледный потолок не трогаем
    h, s, v = [x.astype('f4') for x in cv2.split(cv2.cvtColor(im, cv2.COLOR_BGR2HSV))]
    m = np.clip((h - 74) / 4, 0, 1) * np.clip((101 - h) / 4, 0, 1) * np.clip((s - 122) / 22, 0, 1) * np.clip((v - 10) / 10, 0, 1); H, W = m.shape; yy, xx = np.mgrid[0:H, 0:W]; m[xx / W > np.minimum(.07 + .71 * yy / H, .42)] = 0; m = cv2.GaussianBlur(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5))), (0, 0), .8)[..., None]
    return (im * (1 - m) + np.clip(v[..., None] / 255 * np.array([120, 178, 228], 'f4') * 1.5, 0, 235) * m).astype('u1')
FN = dict(dusk=dusk, raw=raw)
if __name__ == '__main__':
    A, B = sys.argv[1:3]; a3 = sys.argv[3] if len(sys.argv) > 3 else '62'; go = FN[a3] if a3 in FN else (lambda f: blue(f, float(a3))); W, H = 720, 1280; r = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', A, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    w = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '13', '-pix_fmt', 'yuv420p', B], stdin=subprocess.PIPE)
    while len(b := r.stdout.read(W * H * 3)) == W * H * 3: w.stdin.write(go(np.frombuffer(b, 'u1').reshape(H, W, 3)).tobytes())
    w.stdin.close(); w.wait()
