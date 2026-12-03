# ElevenLabs v3, один нарратор Obsidian, одна пометка на весь ролик. Реплики режутся на куски «про кота / про тебя»,
# каждый кусок проверяется: тон (медиана) и скорость; отклонился — пересинтез с другим seed (до 2 раз).
# ELEVEN_USER_ASKED=1 python3 eleven-v8.py  → e8/<id>.wav (+ e8/lines.json для assemble.py)
import os, sys, json, subprocess, urllib.request
import numpy as np, librosa, soundfile as sf
if os.environ.get("ELEVEN_USER_ASKED") != "1": sys.exit("СТОП: ElevenLabs только по просьбе пользователя")
D = os.path.dirname(os.path.abspath(__file__)); O = f"{D}/e8"; os.makedirs(O, exist_ok=True)
V = "acrqYoDVmcpJemOxjC39"; TAG = "[sarcastic, mocking] "; SET = {"stability": .5, "similarity_boost": .85}
L = json.load(open(f"{D}/q4/lines.json"))["lines"]
SPLIT = {"s3": "Meanwhile, your", "s4": "And you?", "s5": "And you can't"}
F0, RATE = 75.0, 14.0  # эталон: тон h1 пробы C; символов в секунду не меньше

def synth(text, seed):
  body = {"text": TAG + text, "model_id": "eleven_v3", "voice_settings": SET, "seed": seed}
  req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_128", data=json.dumps(body).encode(),
                               headers={"xi-api-key": "x", "Content-Type": "application/json", "Accept": "audio/mpeg"})
  p = f"{O}/_tmp.mp3"
  with urllib.request.urlopen(req, timeout=180) as r: open(p, "wb").write(r.read())
  y, _ = librosa.load(p, sr=44100)
  y, _ = librosa.effects.trim(y, top_db=40)
  # паузы внутри куска ≤ 0.25 с
  iv = librosa.effects.split(y, top_db=38); parts = []
  for i, (a, b) in enumerate(iv):
    if i: parts.append(np.zeros(min(a - iv[i - 1][1], int(.25 * 44100))))
    parts.append(y[a:b])
  y = np.concatenate(parts)
  f, _, _ = librosa.pyin(librosa.resample(y, orig_sr=44100, target_sr=16000), fmin=55, fmax=300, sr=16000); v = f[~np.isnan(f)]
  return y, float(np.median(v)), len(text) / (len(y) / 44100)

used = 0; report = []
for l in L:
  t = l["text"]; cut = SPLIT.get(l["id"]); chunks = [t[:t.index(cut)].strip(), t[t.index(cut):].strip()] if cut else [t]
  ys = []
  for ci, c in enumerate(chunks):
    best = None
    for seed in (7, 11, 23):
      y, f0, rate = synth(c, seed); used += len(TAG + c)
      ok = abs(f0 - F0) / F0 < .1 and rate >= RATE
      score = abs(f0 - F0) / F0 + max(0, RATE - rate) / RATE
      if best is None or score < best[0]: best = (score, y, f0, rate, seed)
      if ok: break
    report.append(f"{l['id']}.{ci} тон {best[2]:.0f} Гц, {best[3]:.1f} симв/с, seed {best[4]}")
    ys.append(best[1])
  gap = np.zeros(int(.15 * 44100))
  y = np.concatenate([x for c in ys for x in (c, gap)][:-1])
  sf.write(f"{O}/{l['id']}.wav", y / max(1e-9, np.abs(y).max()) * .9, 44100)
json.dump({"lines": L}, open(f"{O}/lines.json", "w"), ensure_ascii=False, indent=1)
print("\n".join(report)); print("символов ушло ≈", used)
