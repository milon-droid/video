"""Сборка «Вечной шаурмы»: кадры $LIB/an -> RIFE -> цвет, титры, музыка, звук, голос (../vo/*.wav) -> render/shaurma-720.mp4. python3 montaj.py [--sound]"""
import os, subprocess, json, glob, sys, numpy as np, shutil, wave
from anim_time import *
LIB = os.environ.get('LIB', '/tmp/claude-0/s/470318469109/scratchpad'); H = os.path.dirname(os.path.abspath(__file__)); RT = H + '/../../..'; OUT = H + '/../render'; T = LIB + '/mo'; os.makedirs(OUT, exist_ok=True); os.makedirs(T + '/f', exist_ok=True)
X = lambda *a: subprocess.run([str(q) for q in a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); RF = LIB + '/rife/rife-ncnn-vulkan-20221029-ubuntu'; SR = 48000; K = []
for k in ORDER:                                              # кадры плана
    N = int(DUR[k] * FPS); F = sorted(glob.glob(f'{LIB}/an/{k}_*.png')); need = (N + 1) // 2 if k in HALF else N
    if k in HALF: F = [f for f in F if int(f[-8:-4]) % 2 == 0]
    if len(F) < need: print('НЕ ХВАТАЕТ', k, len(F), 'из', need); F and None
    if not F: K += [K[-1] if K else None] * N; continue
    if k in HALF:
        d, e = f'{T}/{k}_a', f'{T}/{k}_b'
        if len(glob.glob(e + '/*.png')) != len(F) * 2:
            shutil.rmtree(d, ignore_errors=True); shutil.rmtree(e, ignore_errors=True); os.makedirs(d); os.makedirs(e); [X('ffmpeg', '-y', '-i', f, '-vf', 'scale=576:1024:flags=lanczos', '-pix_fmt', 'rgb24', f'{d}/{i:05d}.png') for i, f in enumerate(F)]; os.chmod(RF + '/rife-ncnn-vulkan', 0o755); X(RF + '/rife-ncnn-vulkan', '-g', -1, '-i', d, '-o', e, '-m', RF + '/rife-v4.6', '-n', len(F) * 2, '-f', '%05d.png'); print(subprocess.run([sys.executable, RT + '/tools/rifecheck.py', d, e], capture_output=True, text=True).stdout.strip(), flush=True)
        F = sorted(glob.glob(e + '/*.png'))
    K += (F + [F[-1]] * N)[:N]
[os.remove(f) for f in glob.glob(T + '/f/*')]; [os.symlink(f, f'{T}/f/{i:05d}.png') for i, f in enumerate(K)]
D = len(K) / FPS; L_ = int(D * SR); A = np.zeros((L_ + 2 * SR, 2)); IX = json.load(open(RT + '/assets/sfx-library/index.json')); IX = IX if isinstance(IX, list) else IX.get('items', IX); IX = IX if isinstance(IX, list) else list(IX.values()); IX = {x['id']: RT + '/assets/sfx-library/' + x['file'] for x in IX}
def rd(f, sp=1.): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', f'aresample={SR},asetrate={int(SR * sp)},aresample={SR}', '-ac', '2', '-f', 'f32le', '-'], capture_output=True).stdout, 'f4').reshape(-1, 2).astype(float)
def put(i, t, g=1., sp=1., pan=0., cut=None, fi=.005, fo=.06, buf=None):
    x = rd(IX.get(i, i), sp); x = x[:int(cut * SR)] if cut else x; x = x / max(1e-6, np.abs(x).max()) * g; a, b = int(fi * SR), int(min(fo, len(x) / SR / 2) * SR); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-b:] *= np.linspace(1, 0, b)[:, None]; B = A if buf is None else buf; k = int(max(0, t) * SR); x = x[:max(0, len(B) - k)]; B[k:k + len(x)] += x * [1 - max(0, pan), 1 + min(0, pan)]
m = len(A); t = np.arange(m) / SR; r = np.random.default_rng(1); w = r.normal(size=m); f = np.fft.rfft(w); q = np.fft.rfftfreq(m, 1 / SR); band = lambda a, b, s=0: (lambda y: y / np.abs(y).max())(np.fft.irfft(f * ((q > a) & (q < b)) / np.maximum(q, a) ** s, m)); env = lambda P: np.interp(t, *zip(*P))
S = ST; quiet = env([(0, 1), (S['wrap'], 1), (S['wrap'] + .1, .4), (S['fused'], .5), (S['fused'] + 2.4, 1.6), (S['bite'], .5), (END, 1)])
A += (.055 * band(40, 170) * (1 + .2 * np.sin(t * 9)) * quiet + .022 * band(300, 2600, .8) * quiet)[:, None]                                 # гул горелок
s0 = S['sauce']; hose = env([(0, 0), (s0 + .15, 0), (s0 + .28, 1), (s0 + 2.4, .8), (s0 + 2.5, 0), (END + 9, 0)]); A += (.16 * band(200, 5200, .6) * hose * (1 + .25 * np.sin(t * 52)) + .10 * band(50, 140) * hose)[:, None]      # шланг
s0 = S['fused']; ph = np.cumsum(env([(0, 60), (s0, 60), (s0 + 2.5, 420), (s0 + 2.51, 60), (END + 9, 60)])) / SR * 2 * np.pi; A += (.10 * np.sin(ph + .6 * np.sin(ph * 2)) * env([(0, 0), (s0, 0), (s0 + 2.4, 1), (s0 + 2.49, 0), (END + 9, 0)]))[:, None]      # мотор вверх
SPEC(put)
# --- музыка: 120 уд/мин, бас с перегрузом, колокольчик, тарелки; склейки стоят на долях
M = np.zeros(m); B8 = .25
def add(x, at, g): k = int(at * SR); x = x[:max(0, m - k)]; M[k:k + len(x)] += x * g
n = lambda d: np.arange(int(d * SR)) / SR
kick = np.sin(2 * np.pi * (45 * n(.3) + 90 * .05 * (1 - np.exp(-n(.3) / .03)) )) * np.exp(-n(.3) / .10); hat = r.normal(size=int(.05 * SR)); hat = np.diff(hat, prepend=0) * np.exp(-n(.05)[:len(hat)] / .012); clap = r.normal(size=int(.16 * SR)) * np.exp(-n(.16) / .045); clap = clap - np.convolve(clap, np.ones(40) / 40, 'same')
sub = lambda fr, d: np.tanh(3.2 * (np.sin(2 * np.pi * fr * n(d)) + .25 * np.sin(4 * np.pi * fr * n(d)))) * np.exp(-n(d) / (d * .7)) * np.minimum(1, n(d) / .004); bell = lambda fr, d=.22: (np.sign(np.sin(2 * np.pi * fr * n(d))) + np.sign(np.sin(2 * np.pi * fr * 1.482 * n(d)))) * .5 * np.exp(-n(d) / .06)
BS = [49., 49, 58.27, 49, 43.65, 43.65, 38.89, 41.2]; ML = [784, 0, 932, 784, 0, 698, 784, 587, 784, 0, 1047, 932, 0, 784, 698, 587]
mute = lambda x: S['core'] - .02 <= x < S['wrap'] - .01 or S['bite'] + .70 <= x < S['reveal'] - .01
for i in range(int(D / B8)):
    x = i * B8
    if mute(x): continue
    fz = S['fused'] <= x < S['bite']
    if i % 2 == 0: add(kick, x, .85)
    if i % 4 == 2: add(clap, x, .20)
    add(hat, x, .10); add(hat, x + B8 / 2, .06); add(sub(BS[(i // 4) % 8], .34), x + (B8 / 2 if i % 4 == 3 else 0), .30 if i % 4 in (0, 3) else 0)
    if ML[i % 16] and x >= S['nozh']: add(bell(ML[i % 16] * (1 + .5 * (x - S['fused']) / 2.5 if fz else 1)), x, .10)
    if fz: [add(hat, x + j * B8 / 4, .10) for j in range(4)]
rise = band(400, 9000, .3) * env([(0, 0), (S['fused'] + .5, 0), (S['bite'] - .02, .30), (S['bite'], 0), (END + 9, 0)]); M += rise; k = int(.012 * SR); M = np.stack([M, np.roll(M, k) * .25 + M * .75], 1) * .50
# --- голос
V = np.zeros_like(A); vo = H + '/../vo/'
for nm, at, g in (('duet.wav', S['core'] + 1.15, 1.), ('soboy.wav', S['reveal'] + .55, 1.)):
    if os.path.exists(vo + nm): put(vo + nm, at, g, buf=V)
    else: print('нет голоса', nm)
ev = np.convolve(np.abs(V).max(1), np.ones(4800) / 4800, 'same'); du = 1 - .65 * np.minimum(1, ev / .05); Z = (A * .9 + M) * du[:, None] + V * .95; Z = Z[:L_]
z = Z.copy(); fl = int(.008 * SR); z[:fl] *= np.linspace(0, 1, fl)[:, None]; z[-fl:] *= np.linspace(1, 0, fl)[:, None]; z /= max(1, np.abs(z).max() / .95); o = wave.open(T + '/a.wav', 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((z * 32767).astype('<i2').tobytes()); o.close()
# --- титры
tc = lambda x: f'0:00:{x:05.2f}'; sty = 'Style: S,Inter,64,&H00FFFFFF,&H00FFFFFF,&H00101010,&H80000000,-1,0,0,0,100,100,0,0,1,6,2,2,60,60,330,1'
open(T + '/t.ass', 'w').write('[Script Info]\nPlayResX: 720\nPlayResY: 1280\nWrapStyle: 0\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n' + sty + '\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n' + ''.join(f'Dialogue: 0,{tc(a)},{tc(b)},S,,0,0,0,,{{\\fscx70\\fscy70\\t(0,90,\\fscx106\\fscy106)\\t(90,150,\\fscx100\\fscy100)}}{x}\n' for a, b, x in ((S['core'] + 1.15, S['core'] + 2.35, 'Закройте, дует.'), (S['reveal'] + .5, S['reveal'] + 1.45, 'Вам с собой?'))))
vf = f'scale=720:1280:flags=lanczos,unsharp=5:5:.45,eq=contrast=1.04:saturation=1.06,vignette=PI/11,ass={T}/t.ass:fontsdir={RT}/fonts,noise=alls=4:allf=t'
if '--sound' not in sys.argv: X('ffmpeg', '-y', '-framerate', FPS, '-i', T + '/f/%05d.png', '-vf', vf, '-c:v', 'libx264', '-crf', 21, '-preset', 'medium', '-pix_fmt', 'yuv420p', T + '/v.mp4')
X('ffmpeg', '-y', '-i', T + '/v.mp4', '-i', T + '/a.wav', '-c:v', 'copy', '-af', 'acompressor=threshold=-14dB:ratio=3:attack=4:release=80,loudnorm=I=-14:TP=-2:LRA=9', '-c:a', 'aac', '-b:a', '192k', '-ar', SR, '-t', D, '-movflags', '+faststart', OUT + '/shaurma-720.mp4'); print('готово', len(K), D)
q = []; SPEC(lambda i, t, g=1., sp=1., *a, **k: q.append(dict(type='lib', id=i, t=round(max(0, t), 3), gain=g))); json.dump(q, open(T + '/cues.json', 'w'))
o = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); [print('голос над фоном, дБ:', nm, round(o(V[a:b]) * 1 + 20 * np.log10(.95) - o(((A * .9 + M) * du[:, None])[a:b]), 1)) for nm, a, b in (('duet', int((S['core'] + 1.15) * SR), int((S['core'] + 2.23) * SR)), ('soboy', int((S['reveal'] + .55) * SR), int((S['reveal'] + 1.23) * SR)))]
