"""Бирюзовые ставни → синие, как в фильме. python3 recolor.py вход.mp4 выход.mp4 [n кадров] ; без пересъёмки 3D: меняем только бирюзовый тон."""
import subprocess, sys
import cv2, numpy as np
def blue(im, st=62):                                              # im BGR uint8
    h, s, v = [x.astype('f4') for x in cv2.split(cv2.cvtColor(im, cv2.COLOR_BGR2HSV))]
    m = np.clip((h - 76) / 5, 0, 1) * np.clip((101 - h) / 5, 0, 1) * np.clip((s - st) / 45, 0, 1) * np.clip((v - 14) / 14, 0, 1); m = cv2.GaussianBlur(m, (0, 0), .7)
    t = cv2.cvtColor(np.stack([np.full_like(h, 111), np.clip(s * .98, 0, 215), v * .74], 2).clip(0, 255).astype('u1'), cv2.COLOR_HSV2BGR).astype('f4'); m = m[..., None]
    return (im * (1 - m) + t * m).astype('u1')
if __name__ == '__main__':
    A, B = sys.argv[1:3]; ST = float(sys.argv[3]) if len(sys.argv) > 3 else 62; W, H = 720, 1280; r = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', A, '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
    w = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '13', '-pix_fmt', 'yuv420p', B], stdin=subprocess.PIPE)
    while len(b := r.stdout.read(W * H * 3)) == W * H * 3: w.stdin.write(blue(np.frombuffer(b, 'u1').reshape(H, W, 3), ST).tobytes())
    w.stdin.close(); w.wait()
