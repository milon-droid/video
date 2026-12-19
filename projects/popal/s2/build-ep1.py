#!/usr/bin/env python3
"""С2-1 «Милая»: сборка таймлайна и звука по готовой озвучке.
  ~/.venvs/qwentts/bin/python projects/popal/s2/build-ep1.py
vo/ep1/*.mp3 → обрезка тишины (vo/ep1t/*.wav) → тайминг планов (по длине реплик) → слова субтитров (faster-whisper) →
рот по громкости (30 к/с) → remotion/src/s2/ep1-timeline.json; звук: голос + OST MiSide + эффекты → remotion/public/s2ep1-mix.wav (tools/sfx.py)."""
import json, re, subprocess, pathlib, numpy as np, librosa
R = pathlib.Path(__file__).resolve().parent; ROOT = R.parents[2]
L = json.load(open(R / "vo/ep1-lines.json"))["lines"]; T = R / "vo/ep1t"; T.mkdir(exist_ok=True)
FPS, SR = 30, 22050
WHO = {"nar": "zk", "bobik": "max", "cour": "courier", "slime": "slime", "mita": "mita"}
ACC = {"бобик", "бобика", "мита", "мите", "миту", "миту", "мисайд", "шаурма", "девяносто", "сорок", "семь", "один", "тетрисом", "холодильнике", "ножом", "флирт",
       "табуреткой", "ждала", "игрок", "коллекция", "лицами", "прятки", "шкаф", "шкафу", "вдвоём", "уйдёшь", "смерть", "забыла", "сбежать", "довериться", "бесплатно", "пожизненно", "коме", "живым"}
# 1) обрезка тишины и длительности
D = {}
for l in L:
    src, dst = R / "vo/ep1" / f"{l['id']}.mp3", T / f"{l['id']}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.04",
                    "-ac", "1", "-ar", "44100", str(dst)], check=True)
    D[l["id"]] = librosa.get_duration(path=str(dst))
# 2) тайминг: реплики плана подряд, план держится минимум MIN с; паузы под шутки
MIN = {15: 2.6, 18: 3.2, 19: 5.0, 3: 3.0, 4: 3.2, 8: 3.6, 12: 3.4}
GAP = {"p14a": .6, "p16b": .15, "p17b": .35, "p17c": .3}   # пауза перед репликой
TAIL = {1: .5, 14: .9, 13: .5, 17: .6, 19: 1.2}
panels, vo, t = [], [], 0.0
for n in range(1, 20):
    ls = [l for l in L if l["p"] == n]; a = t; c = t + (.15 if n == 1 else .3)
    for l in ls:
        c += GAP.get(l["id"], .22 if l is not ls[0] else 0); vo.append({"id": l["id"], "role": l["role"], "t": round(c, 3), "d": round(D[l["id"]], 3)}); c += D[l["id"]]
    b = max(a + MIN.get(n, 2.4), c + TAIL.get(n, .35)); panels.append({"n": n, "a": round(a, 3), "b": round(b, 3)}); t = b
DUR = round(t + .1, 3)
# 3) слова субтитров: распознавание даёт времена слов, текст — из сценария (выравнивание по порядку/долям)
from faster_whisper import WhisperModel
wm = WhisperModel("small", device="cpu", compute_type="int8")
caps = []
for v in vo:
    l = next(x for x in L if x["id"] == v["id"]); words = l["text"].replace("—", " ").split()
    words = [w for w in words if re.search(r"[\wА-Яа-яЁё*]", w)]
    y, _ = librosa.load(str(T / f"{v['id']}.wav"), sr=16000)
    ws = [w for s in wm.transcribe(y.astype(np.float32), language="ru", word_timestamps=True)[0] for w in (s.words or [])]
    if len(ws) == len(words): st = [w.start for w in ws]
    else:  # доли по длине слов
        tot = sum(len(w) for w in words); acc = 0; st = []
        for w in words: st.append(v["d"] * .92 * acc / tot); acc += len(w)
    # куски по 5–6 слов, режем по знакам препинания
    chunk = []
    def flush(end):
        if chunk: caps.append({"who": WHO[v["role"]], "a": round(chunk[0]["t"] - .05, 3), "b": round(end, 3), "words": list(chunk)}); chunk.clear()
    for i, (w, s) in enumerate(zip(words, st)):
        key = re.sub(r"[^а-яёa-z*]", "", w.lower())
        chunk.append({"text": w, "t": round(v["t"] + s, 3), "accent": key in ACC})
        nxt = v["t"] + (st[i + 1] if i + 1 < len(st) else v["d"])
        if (re.search(r"[.!?…:]$", w) and len(chunk) >= 2) or len(chunk) >= 6: flush(nxt)
    flush(v["t"] + v["d"] + .25)
for i in range(len(caps) - 1): caps[i]["b"] = min(caps[i]["b"], caps[i + 1]["a"])
# 4) рот: огибающая громкости 30 к/с, 0..1
for v in vo:
    y, _ = librosa.load(str(T / f"{v['id']}.wav"), sr=SR); hop = SR // FPS
    e = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y), hop)]); e = np.clip(e / (np.percentile(e, 92) + 1e-6), 0, 1)
    v["env"] = [round(float(x), 2) for x in e]
out = {"dur": DUR, "panels": panels, "vo": vo, "caps": caps}
json.dump(out, open(ROOT / "projects/popal/remotion/src/s2/ep1-timeline.json", "w"), ensure_ascii=False)
P = {p["n"]: p for p in panels}; V = {v["id"]: v for v in vo}
print("длительность", DUR, "с;", " ".join(f"{p['n']}:{p['a']:.1f}" for p in panels))
# 5) звук: голос, музыка (OST MiSide), эффекты
OST = "projects/popal/assets/miside-ost/"
cues = [{"type": "file", "path": f"projects/popal/s2/vo/ep1t/{v['id']}.wav", "t": v["t"], "gain": 1.0} for v in vo]
def mus(f, a, b, g=.32, frm=0, fin=.6, fout=.8): cues.append({"type": "file", "path": OST + f, "t": a, "from": frm, "dur": b - a, "gain": g, "fin": fin, "fout": fout})
mus("14-awakening.mp3", 0, P[2]["b"], .3, 20)
mus("03-ambient-first-day.mp3", P[3]["a"], P[13]["b"], .3, 8)
mus("05-ambient-loop-room.mp3", P[14]["a"], P[15]["b"], .34, 0, .2, .4)
mus("10-life-evening.mp3", P[16]["a"], P[18]["b"], .3, 5)
mus("01-menu.mp3", P[19]["a"], DUR, .32, 3)
def fx(t, id, g=.7, **k): cues.append({"type": "lib", "id": id, "t": round(t, 3), "gain": g, **k})
fx(.05, "cinematic-slam-big", .55); fx(.3, "oc-WEAPKnif_KnifeScrape_OS_01", .6)
fx(P[2]["a"] + .1, "bsb-ecg-60bpm", .35, dur=P[2]["b"] - P[2]["a"])
fx(P[3]["a"] + .05, "whoosh-fast-hard", .8); fx(P[3]["a"] + .5, "shimmer-long-bright", .5)
fx(P[4]["a"] + .02, "notification-success-sparkle", .45)
fx(P[5]["a"] + .05, "shimmer-long-soft", .55); fx(P[16]["a"] + .05, "shimmer-long-soft", .55)
fx(P[6]["a"] + .1, "pop-large-bubble", .6)
fx(P[8]["a"] + .2, "notification-alert-clear", .55)
fx(P[10]["a"] + .1, "oc-DOORGlas_GlassDoorOpen_OS_01", .55)
fx(P[12]["a"] + .05, "bsb-door-creak-close", .55)
fx(P[14]["a"] + .05, "digital-corrupt", .6); fx(V["p14a"]["t"] + V["p14a"]["d"] + .1, "oc-WEAPKnif_KnifeScrape_OS_01", .8)
fx(P[15]["a"] + .02, "cinematic-slam-big", .8); fx(P[15]["a"] + .5, "bsb-ecg-flatline", .3, dur=1.6)
fx(P[16]["a"] - .05, "digital-breach", .55)
fx(V["p17a"]["t"] + V["p17a"]["d"] + .05, "whoosh-fast-medium", .8); fx(V["p17b"]["t"] + 1.6, "whoosh-fast-soft", .7); fx(V["p17b"]["t"] + 2.0, "impact-heavy-firm", .8)
fx(P[17]["a"] + .3, "notification-error-clear", .55)
for i, k in enumerate((.3, 1.1, 1.9)): fx(P[18]["a"] + k, "faller-1s-soft", .5)
fx(P[19]["a"] + .1, "sting-playful-long", .6); fx(P[19]["a"] + .6, "pop-medium-bubble", .6)
json.dump(cues, open(R / "sfx-ep1.json", "w"), ensure_ascii=False, indent=0)
subprocess.run(["python3", str(ROOT / "tools/sfx.py"), str(R / "sfx-ep1.json"), "-o", str(ROOT / "projects/popal/remotion/public/s2ep1-mix.wav"), "--duration", str(DUR),
                "--stems", str(R / "stems")], check=True, cwd=ROOT)
print("ok")
