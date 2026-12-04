"""Проверка «ничего не видно» (отзыв 2026-12-03, ТӘУЕЛСІЗДІК: растр + тёмные мелкие планы).
Берёт кадр каждые STEP секунд, сжимает до 27×48 (так кадр видит глаз на телефоне с вытянутой руки) и меряет:
  mean   — средняя яркость (0..1): < 0.20 — слишком тёмно;
  big    — контраст крупных форм (std яркости на 27×48): < 0.11 — крупных читаемых пятен нет, всё «каша»;
  center — яркость/контраст центра (где герой): яркость < 0.28 или контраст < 0.12 — героя не видно.
Калибровка: проба-растр ТӘУЕЛСІЗДІК (отзыв «ничего не видно») — центр 0.21/0.10 → ловится.
Пример: python3 tools/check-visibility.py render/video.mp4 [--step 1]
Код выхода 1, если есть плохие кадры (печатает их секунды)."""
import sys, subprocess, numpy as np, argparse
ap = argparse.ArgumentParser(); ap.add_argument('video'); ap.add_argument('--step', type=float, default=1.0); a = ap.parse_args()
w, h = 27, 48
raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', a.video, '-vf', f'fps=1/{a.step},scale={w}:{h}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w) / 255.0
bad = 0
for i, f in enumerate(fr):
    mean, big = f.mean(), f.std(); cz = f[14:36, 3:24]; cen, cm = cz.std(), cz.mean()
    flags = [n for n, ok in (('темно', mean >= .20), ('нет крупных форм', big >= .11), ('центр (герой) в темноте', cm >= .28), ('герой сливается с фоном', cen >= .12)) if not ok]
    t = i * a.step
    if flags: bad += 1; print(f'{t:6.1f} с  mean={mean:.2f} big={big:.2f} center={cm:.2f}/{cen:.2f}  ← ' + ', '.join(flags))
print(f'кадров: {len(fr)}, плохих: {bad}')
sys.exit(1 if bad else 0)
