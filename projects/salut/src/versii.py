"""Две версии из одной озвучки: python3 versii.py a|b → assets/vo/<v>/z_*.wav, words.json, lines_v.json. Реплика = выбранные фразы исходной (номера с 0).
a — обычный темп, короче; b — темп ×1.2, фраз больше. Длина обеих ≤ 2:00."""
import json, os, re, subprocess, sys, wave, numpy as np
from lines import L
H = os.path.dirname(os.path.abspath(__file__)); D = dict(L); SRC = f'{H}/../assets/vo/v1'
# новая реплика: (откуда, номера фраз)
OBSH = dict(h1='01', h2='012', h3='12', a1='1', a2='012', a3='12', a4='012', a5='1', b1='01', b2='01234', b3='01', g1='0', g2='12', g3='02', c1='02', c2='012', c3='34', c4='01234', f1='0', d1='0', d2='012', d4='012', d5='0', p1='01234', d6='23', d7='012', e1='0', e2='1', e3='01')
VER = {'b': (1.2, OBSH)}                                                                   # v3: выбрана версия 1,2×
ORD = 'h1 h2 h3 a1 a2 a3 a4 a5 b1 b2 b3 g1 g2 g3 c1 c2 c3 c4 f1 d1 d2 d4 d5 p1 d6 d7 e1 e2 e3'.split()
def frazy(s): w = s.split(); o = [[]]; [(o[-1].append(j), re.search(r'[.!?…]$', x) and o.append([])) for j, x in enumerate(w)]; return [x for x in o if x]
if __name__ == '__main__':
    v = sys.argv[1]; tempo, S = VER[v]; O = f'{H}/../assets/vo/{v}'; os.makedirs(O, exist_ok=True); [os.remove(f'{O}/{f}') for f in os.listdir(O)]; W = json.load(open(SRC + '/words.json')); NW, NL = {}, []
    for i in ORD:
        q = S.get(i)
        if not q: continue
        src, nn = q if isinstance(q, tuple) else (i, q); ws = D[src].split(); F = frazy(D[src]); w_ = wave.open(f'{SRC}/z_{src}.wav'); sr, ch = w_.getframerate(), w_.getnchannels(); x = np.frombuffer(w_.readframes(w_.getnframes()), '<i2').reshape(-1, ch).astype('f4'); dur = len(x) / sr
        h = sr // 100; e = np.sqrt((x[:len(x) // h * h].mean(1).reshape(-1, h) ** 2).mean(1)); tih = lambda a, b: a + int(np.argmin(np.convolve(e[a:b], np.ones(5) / 5, 'same'))) if b > a + 1 else a
        def gran(k):                                                                  # граница перед фразой k: самая тихая точка рядом с началом её первого слова
            if k == 0: return 0.
            if k >= len(F): return dur
            t = W[src][F[k][0]]; return tih(max(0, int((t - .30) * 100)), min(len(e), int((t + .06) * 100))) / 100
        out, words, txt, t0 = [], [], [], 0.
        kk = [int(c) for c in nn]; gr = []
        for k in kk: gr[-1].append(k) if gr and gr[-1][-1] == k - 1 else gr.append([k])
        for g in gr:
            a, b = gran(g[0]), gran(g[-1] + 1); y = x[int(a * sr):int(b * sr)].copy(); n = int(.008 * sr); y[:n] *= np.linspace(0, 1, n)[:, None]; y[-n:] *= np.linspace(1, 0, n)[:, None]; out.append(y)
            for k in g: words += [round((t0 + W[src][j] - a) / tempo, 3) for j in F[k]]; txt += [ws[j] for j in F[k]]
            t0 += len(y) / sr
        y = np.concatenate(out); tmp = f'{O}/t_{i}.wav'; o = wave.open(tmp, 'wb'); o.setnchannels(ch); o.setsampwidth(2); o.setframerate(sr); o.writeframes(y.astype('<i2').tobytes()); o.close()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'atempo={tempo}' if tempo > 1 else 'anull', f'{O}/z_{i}.wav'], check=True); os.remove(tmp); t = ' '.join(txt); NW[i] = [max(0, z) for z in words]; NL.append([i, t[0].upper() + t[1:]])
    json.dump(NW, open(O + '/words.json', 'w')); json.dump(NL, open(O + '/lines_v.json', 'w'), ensure_ascii=False, indent=0); print(v, len(NL), 'реплик', round(sum(wave.open(f'{O}/z_{i}.wav').getnframes() / wave.open(f'{O}/z_{i}.wav').getframerate() for i, _ in NL), 1), 'с')
