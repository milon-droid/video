"""Чистая нарезка голоса: python3 golos.py id=исходник.wav … → ../assets/vo/ru/<id>.wav
Края: 70 мс до первого звука и 160 мс после последнего (тихие согласные целы), паузы длиннее 0.30 с сжимаются до 0.24 с плавным стыком посреди тишины, темп 1.09."""
import sys, subprocess, numpy as np, os
SR = 48000; T = float(os.environ.get('TEMP_VO', 1.09)); O = os.path.dirname(os.path.abspath(__file__)) + '/../assets/vo/ru/'
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').copy()
def narez(x, L=.30, K=.24):
    q = SR // 200; e = np.sqrt((x[:len(x) // q * q].reshape(-1, q) ** 2).mean(1)); e = np.convolve(e, np.ones(3) / 3, 'same'); th = np.percentile(e, 95) * 10 ** (-46 / 20); on = np.where(e > th)[0]
    x = np.concatenate([np.zeros(SR // 10, 'f4'), x, np.zeros(SR // 5, 'f4')]); on = on + 20; a, b = on[0] * q - int(.07 * SR), (on[-1] + 1) * q + int(.16 * SR); cut = [(i, j) for i, j in zip(on[:-1], on[1:]) if (j - i) * q > L * SR]; out = x[a:cut[0][0] * q + int(K / 2 * SR)] if cut else x[a:b]
    for n, (i, j) in enumerate(cut):
        s = j * q - int(K / 2 * SR); f = cut[n + 1][0] * q + int(K / 2 * SR) if n + 1 < len(cut) else b; y = x[s:f].copy(); m = int(.02 * SR); r = np.linspace(0, 1, m); out = np.concatenate([out[:-m], out[-m:] * (1 - r) + y[:m] * r, y[m:]])
    out = out.copy(); m = int(.03 * SR); out[:m] *= np.linspace(0, 1, m); m = int(.09 * SR); out[-m:] *= np.linspace(1, 0, m); return out.astype('f4')
if __name__ == '__main__':
    for z in sys.argv[1:]:
        k, f = z.split('='); y = narez(load(f)); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'atempo={T}', '-ac', '2', f'{O}{k}.wav'], input=y.tobytes(), check=True); print(k, round(len(y) / SR / T, 2))
