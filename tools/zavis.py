"""Кадр «завис»: куски монтажа, где картинка дольше порога почти не меняется. python3 tools/zavis.py <ролик> [порог_с=2.2] [движение=7]
Отзыв автора (Шато-Гайар v5, «камни тяжёлые»): 3 секунды один почти неподвижный кадр убивают динамику. Считаем разницу кадров с шагом 0,2 с в зоне без субтитров (верх 60 %); подряд тихих дольше порога — список."""
import subprocess, sys, numpy as np
f = sys.argv[1]; P = float(sys.argv[2]) if len(sys.argv) > 2 else 2.2; M = float(sys.argv[3]) if len(sys.argv) > 3 else 7.; W, H = 90, 160
b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'fps=5,scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
a = np.frombuffer(b, np.uint8).reshape(-1, H, W)[:, :int(H * .6)].astype(float); d = np.abs(np.diff(a, axis=0)).mean((1, 2)); n = int(P * 5); q = np.minimum(d, 40)
bad = [k for k in range(len(d) - n + 1) if q[k:k + n].mean() < M and d[k:k + n].max() < 2 * M]; R = []
for k in bad:                                                            # окна без склейки внутри и со слабым движением → сплошные участки
    if R and k <= R[-1][1]: R[-1][1] = k + n
    else: R.append([k, k + n])
bad = [(round(x / 5, 1), round(y / 5, 1), round(float(d[x:y].mean()), 1)) for x, y in R]
print('движение: медиана', round(float(np.median(d)), 2)); [print(f'ЗАВИС {x}–{y} с (движение {m})') for x, y, m in bad] or print('✓ зависших кадров нет'); sys.exit(1 if bad else 0)
