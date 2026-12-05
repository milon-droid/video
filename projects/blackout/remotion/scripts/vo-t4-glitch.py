# V7d: «2:07 — искажение эфира, глитчи»: голос дикторши t4 рвётся в окнах помех (те же, что PAPER_GL в ShotsB, минус 0,5 с — сдвиг t4 в кадре).
# Запускать ПОСЛЕ vo-fit.py (он перезаписывает t4-fit.wav).
import subprocess, numpy as np, sys
F = '/home/user/video/projects/blackout/assets/vo/s1/t4-fit.wav'
sr = 48000; raw = subprocess.run(['ffmpeg', '-v', 'quiet', '-i', F, '-f', 'f32le', '-ac', '2', '-ar', str(sr), '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.float32).reshape(-1, 2).copy(); rng = np.random.default_rng(7)
for s0, s1, k in [(0, .12, .5), (.4, .7, 1), (1.62, 2.0, .9), (2.45, 2.58, .8), (2.9, 3.25, 1)]:
    i0, i1 = int(s0 * sr), min(len(a), int(s1 * sr)); seg = a[i0:i1]
    hold = 6 + int(10 * k); crushed = np.repeat(seg[::hold], hold, axis=0)[:len(seg)]; crushed = np.round(crushed * 12) / 12  # цифровой хруст
    out = seg * (1 - .75 * k) + crushed * .75 * k
    p = 0
    while p < len(out):  # провалы сигнала и «заикание» по 25–60 мс
        n = int(sr * rng.uniform(.025, .06)); r = rng.random()
        if r < .3 * k: out[p:p + n] *= .05
        elif r < .5 * k and p > n: out[p:p + n] = out[p - n:p][:len(out[p:p + n])]
        p += n
    f = np.minimum(1, np.minimum(np.arange(len(out)), np.arange(len(out))[::-1]) / (sr * .004))[:, None]  # без щелчков на краях
    a[i0:i1] = seg * (1 - f) + out * f
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(sr), '-i', '-', F], input=a.astype(np.float32).tobytes(), check=True)
print('t4 glitch ok', len(a) / sr)
