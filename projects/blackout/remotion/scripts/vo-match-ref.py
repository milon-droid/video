# Дубли ElevenLabs по ЭТАЛОНУ пользователя (2026-12-05): пользователь записал голосом, КАК сыграть; ElevenLabs запись-образец не понимает →
# делаем N дублей голосом персонажа и берём ближайший к эталону по паузам и мелодии (F0-контур, DTW). Голос — персонажа, не пользователя.
#   ELEVEN_USER_ASKED=1 python3 vo-match-ref.py VOICE_ID ref.wav "текст для v3" out.mp3 [N]
import os, sys, json, subprocess, urllib.request, numpy as np
if os.environ.get('ELEVEN_USER_ASKED') != '1': sys.exit('ElevenLabs — только по просьбе пользователя: ELEVEN_USER_ASKED=1')
VID, REF, TXT, OUT = sys.argv[1:5]; N = int(sys.argv[5]) if len(sys.argv) > 5 else 4
pcm = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(float)
def feat(f):  # по 20 мс: громкость (дБ отн. макс.) и log-F0 (0 — нет голоса); края без тишины
    a = pcm(f); n, h = 1024, 320; E, P = [], []
    for i in range(0, len(a) - n, h):
        x = a[i:i + n]; r = np.sqrt((x ** 2).mean()) + 1; E.append(20 * np.log10(r)); x = x - x.mean(); c = np.correlate(x, x, 'full')[n - 1:]; k = 26 + np.argmax(c[26:290])
        P.append(np.log(16000 / k) if c[k] > .45 * c[0] and r > 300 else 0)
    E = np.array(E) - max(E); on = np.where(E > -35)[0]; s, e = on[0], on[-1] + 1
    E, P = E[s:e], np.array(P[s:e]); v = P > 0
    if v.any(): P[v] -= np.median(P[v])  # мелодия относительно своей середины (у персонажа голос выше/ниже — не важно)
    return E, P, v
def pauses(E):
    sil = E < -35; out, run = [], 0
    for s in sil:
        if s: run += 1
        else:
            if run >= 6: out.append(run * .02)
            run = 0
    return out
def dtw(A, B):
    n, m = len(A), len(B); D = np.full((n + 1, m + 1), np.inf); D[0, 0] = 0
    for i in range(1, n + 1):
        W = max(40, abs(n - m) + 20)
        for j in range(max(1, i - W), min(m, i + W) + 1): D[i, j] = np.abs(A[i - 1] - B[j - 1]).sum() + min(D[i - 1, j], D[i, j - 1], D[i - 1, j - 1])
    return D[n, m] / (n + m)
def score(f, R):
    E, P, v = feat(f); Er, Pr, vr = R
    x = np.stack([E / 20, P * 3, v * 1.], 1); y = np.stack([Er / 20, Pr * 3, vr * 1.], 1)
    pa, pb = pauses(E), pauses(Er); k = max(len(pa), len(pb)); pa += [0] * (k - len(pa)); pb += [0] * (k - len(pb))
    return dtw(x, y) + 2 * np.abs(np.array(pa) - np.array(pb)).sum() + abs(len(E) - len(Er)) * .02, pauses(E), round(len(E) * .02, 2)
R = feat(REF); print('эталон: паузы', pauses(R[0]), 'длина', round(len(R[0]) * .02, 2))
best = None; base = OUT.rsplit('.', 1)[0]
for i in range(N):
    f = f'{base}.take{i}.mp3'
    if not os.path.exists(f):
        b = json.dumps({'text': TXT, 'model_id': 'eleven_v3', 'language_code': 'ru', 'voice_settings': {'stability': 0.0, 'similarity_boost': .75, 'style': .35, 'use_speaker_boost': True}}).encode()
        open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VID}?output_format=mp3_44100_128', data=b, headers={'xi-api-key': 'd', 'Content-Type': 'application/json'}), timeout=120).read())
    s, p, d = score(f, R); print('дубль', i, 'отличие', round(s, 2), 'паузы', p, 'длина', d)
    if best is None or s < best[0]: best = (s, f)
subprocess.run(['cp', best[1], OUT], check=True); print('лучший', best[1])
