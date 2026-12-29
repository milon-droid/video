"""Сборка пробы: кадры $LIB/an (hook через один -> RIFE, nozh все) + звук -> render/shaurma-proba-720.mp4"""
import os, subprocess, json, glob, numpy as np, shutil, wave
from anim_time import FPS, DUR, SPEC
LIB = os.environ.get('LIB', '/tmp/claude-0/s/470318469109/scratchpad'); H = os.path.dirname(os.path.abspath(__file__)); RT = H + '/../../..'; OUT = H + '/../render'; os.makedirs(OUT, exist_ok=True); T = LIB + '/pr'; shutil.rmtree(T, ignore_errors=True); os.makedirs(T)
X = lambda *a: subprocess.run([str(q) for q in a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); RF = LIB + '/rife/rife-ncnn-vulkan-20221029-ubuntu'
os.makedirs(T + '/a'); os.makedirs(T + '/b'); os.makedirs(T + '/f'); n = 0
F = sorted(glob.glob(LIB + '/an/hook_*.png'))
for i, f in enumerate(F): X('ffmpeg', '-y', '-i', f, '-pix_fmt', 'rgb24', f'{T}/a/{i:05d}.png')
os.chmod(RF + '/rife-ncnn-vulkan', 0o755); X(RF + '/rife-ncnn-vulkan', '-g', -1, '-i', T + '/a', '-o', T + '/b', '-m', RF + '/rife-v4.6', '-n', len(F) * 2, '-f', '%05d.png')
K = sorted(glob.glob(T + '/b/*.png'))[:int(DUR['hook'] * FPS)] + sorted(glob.glob(LIB + '/an/nozh_*.png'))
for i, f in enumerate(K): os.symlink(f, f'{T}/f/{i:05d}.png')
SR = 48000; D = len(K) / FPS; A = np.zeros((int(D * SR) + SR, 2)); IX = json.load(open(RT + '/assets/sfx-library/index.json')); IX = IX if isinstance(IX, list) else IX.get('items', IX); IX = IX if isinstance(IX, list) else list(IX.values()); IX = {x['id']: RT + '/assets/sfx-library/' + x['file'] for x in IX}
def load(i, sp=1.):
    w = subprocess.run(['ffmpeg', '-v', 'error', '-i', IX[i], '-af', f'asetrate={int(48000 * sp)},aresample={SR}' if sp != 1 else 'anull', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True).stdout; return np.frombuffer(w, 'f4').reshape(-1, 2).astype(float)
def put(i, t, g=1., sp=1., pan=0., cut=None, fi=.005, fo=.06):
    x = load(i, sp); x = x[:int(cut * SR)] if cut else x; x = x.copy(); x = x / max(1e-6, np.abs(x).max()) * g; a, b = int(fi * SR), int(min(fo, len(x) / SR / 2) * SR); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; k = int(t * SR); x = x[:max(0, len(A) - k)]; A[k:k + len(x)] += x * [1 - max(0, pan), 1 + min(0, pan)]
r = np.random.default_rng(1); m = len(A); w = r.normal(size=m); f = np.fft.rfft(w); q = np.fft.rfftfreq(m, 1 / SR); hum = np.fft.irfft(f * np.exp(-((q - 95) / 70) ** 2), m); air = np.fft.irfft(f * ((q > 300) & (q < 2600)) / np.maximum(q, 300) ** .8, m)      # гул горелок и жар
t = np.arange(m) / SR; g = .10 * hum / np.abs(hum).max() * (1 + .2 * np.sin(t * 9)) + .035 * air / np.abs(air).max(); A += g[:, None]
SPEC(put, DUR['hook']); A = A[:int(D * SR)]; A[-int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR))[:, None]; A /= max(1, np.abs(A).max() / .9)
o = wave.open(T + '/a.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((A * 32767).astype('<i2').tobytes()); o.close()
X('ffmpeg', '-y', '-framerate', FPS, '-i', T + '/f/%05d.png', '-i', T + '/a.wav', '-vf', 'scale=720:1280:flags=lanczos,unsharp=5:5:.45,eq=contrast=1.04:saturation=1.06,vignette=PI/7,noise=alls=4:allf=t', '-c:v', 'libx264', '-crf', 16, '-preset', 'slow', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-c:a', 'aac', '-b:a', '192k', '-ar', SR, '-shortest', '-movflags', '+faststart', OUT + '/shaurma-proba-720.mp4'); print(OUT, len(K), round(D, 2))
