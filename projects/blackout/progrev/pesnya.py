# своя песня на казахском для «Ночного Алматы»: голос Piper (ISSAI, CC BY 4.0) → слоги по нотам (pyworld) → wav-дорожка вокала
# ~/.venvs/pg/bin/python pesnya.py <модель.onnx> <куда.wav>
import sys, wave, numpy as np, pyworld as pw, soundfile as sf
from scipy.signal import resample_poly, find_peaks
from piper import PiperVoice, SynthesisConfig
SR = 48000; BPM = 78; BEAT = 60 / BPM
V = 'аәеёиоөуұүыіэюя'
# строка: слова и [нота, доли] на каждый слог; ля-минор, пентатоника
L = [
 ('Түнгі Алматы', [('A3', .5), ('C4', .5), ('D4', .5), ('E4', .5), ('D4', 1.5)], 0),
 ('шамдарың сөнбесін', [('C4', .5), ('D4', .5), ('C4', .5), ('A3', .5), ('G3', .5), ('A3', 1.5)], 4),
 ('қар жауып тұр', [('E4', 1), ('D4', .5), ('C4', .5), ('D4', 1.5)], 8),
 ('асықпа бірге жүрейік', [('C4', .5), ('D4', .5), ('C4', .5), ('A3', .5), ('G3', .5), ('A3', .5), ('C4', .5), ('A3', 1.5)], 11.5),
]
N = {'G3': 196., 'A3': 220., 'C4': 261.63, 'D4': 293.66, 'E4': 329.63}
def line(voice, text, notes, tr):
    x = np.concatenate([np.frombuffer(c.audio_int16_bytes, np.int16) for c in voice.synthesize(text, syn_config=SynthesisConfig(length_scale=1.35, noise_scale=.4, noise_w_scale=.3))]) / 32768.
    fs = voice.config.sample_rate; x = x.astype(np.float64); f0, t = pw.harvest(x, fs, f0_floor=70, f0_ceil=500); f0 = pw.stonemask(x, f0, t, fs); sp = pw.cheaptrick(x, f0, t, fs); ap = pw.d4c(x, f0, t, fs)
    e = np.sqrt(sp[:, :200].sum(1)); e = np.convolve(e * (f0 > 0), np.hanning(9) / 4, 'same'); n = len(notes)
    # n самых сильных гласных ядер, границы слогов — в минимумах между ними
    act = np.where(e > e.max() * .03)[0]; a, b = act[0], act[-1] + 1; gap = (b - a) / n * .45; pk, pr = find_peaks(e[a:b], distance=max(3, gap), prominence=e.max() * .01)
    if len(pk) >= n: pk = np.sort(pk[np.argsort(-e[a:b][pk])[:n]]) + a
    else: pk = a + ((np.arange(n) + .5) * (b - a) / n).astype(int)
    cut = [a] + [pk[i] + int(np.argmin(e[pk[i]:pk[i + 1] + 1])) for i in range(n - 1)] + [b]
    idx, tgt = [], []; prev = None
    for i, (nt, d) in enumerate(notes):
        m = int(round(d * BEAT / .005)); src = np.arange(cut[i], cut[i + 1]); k = pk[i] - cut[i]; h = len(src)
        # согласные — как есть, тянется гласная вокруг ядра
        head = max(1, min(h - 1, int(k * .8))); tail = max(1, min(h - head, int((h - k) * .35))) if h - head > 1 else 0; mid = max(1, m - head - tail)
        s = np.concatenate([np.linspace(0, head, head, endpoint=False), np.linspace(head, h - tail - 1 if h - tail > head else head, mid), np.linspace(h - tail, h - 1, tail) if tail else []])[:m]
        s = np.pad(s, (0, max(0, m - len(s))), 'edge'); idx.append(cut[i] + s); f = N[nt] * tr; g = np.full(m, f)
        if prev: r = min(12, m); g[:r] = np.geomspace(prev, f, r)
        tt = np.arange(m) * .005; vib = np.clip((tt - .35) / .3, 0, 1); g *= 2 ** (vib * .22 * np.sin(2 * np.pi * 5.4 * tt) / 12); tgt.append(g); prev = f
    idx = np.concatenate(idx); g = np.concatenate(tgt); i0 = np.clip(np.round(idx).astype(int), 0, len(f0) - 1); vo = f0[i0] > 0
    y = pw.synthesize(np.where(vo, g, 0.), sp[i0].copy(order='C'), ap[i0].copy(order='C'), fs); y /= np.abs(y).max() + 1e-9; k = int(.02 * fs); y[:k] *= np.linspace(0, 1, k); k = int(.12 * fs); y[-k:] *= np.linspace(1, 0, k)
    return resample_poly(y, SR, fs)
if __name__ == '__main__':
    v = PiperVoice.load(sys.argv[1]); tr = float(sys.argv[3]) if len(sys.argv) > 3 else 1.
    out = np.zeros(int(SR * BEAT * 16) + SR)
    for text, notes, at in L:
        y = line(v, text, notes, tr); i = int(at * BEAT * SR); out[i:i + len(y)] += y[:len(out) - i] * .8
    sf.write(sys.argv[2], out, SR); print(len(out) / SR)
