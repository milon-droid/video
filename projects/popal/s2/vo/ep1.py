#!/usr/bin/env python3
"""С2-1: озвучка. ELEVEN_USER_ASKED=1 python3 ep1.py [id ...] → ep1/<id>.mp3
nar/cour/mita — ElevenLabs v3 TTS; bobik/slime — уже готовые Qwen-файлы qwen-ep1/<id>.wav → Speech-to-Speech в тембр с.1."""
import os, sys, json, re, subprocess, urllib.request, pathlib
if os.environ.get("ELEVEN_USER_ASKED") != "1": sys.exit("СТОП: ElevenLabs — только по просьбе пользователя в чате")
R = pathlib.Path(__file__).parent; L = json.load(open(R / "ep1-lines.json"))["lines"]; O = R / "ep1"; O.mkdir(exist_ok=True)
V = {"nar": ("TUQNWEvVPBLzMBSVDPUA", 1.0, ""), "cour": ("HcaxAsrhw4ByUo4CBCBN", 1.0, ""), "mita": ("lPkXnOVLAntdL9rlwtDt", 0.5, "")}
STS = {"bobik": ("wbE4t8VFSrBo7A3bdL4W", .5, 0), "slime": ("3DP0tobnB9Bdh4IS9v70", 0, 5)}
VOW = "аеёиоуыэюяАЕЁИОУЫЭЮЯ"
acc = lambda t: re.sub(r"\+([" + VOW + "])", "\\1\u0301", t).replace("ё\u0301", "ё")
ff = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
for l in L:
    if sys.argv[1:] and l["id"] not in sys.argv[1:]: continue
    out = O / f"{l['id']}.mp3"
    if l["role"] in V:
        vid, st, _ = V[l["role"]]; t = (l.get("tags", "") + " " + acc(l["say"])).strip()
        b = json.dumps({"text": t, "model_id": "eleven_v3", "voice_settings": {"stability": st}, "seed": int(os.environ.get("SEED", 7))}).encode()
        rq = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128", data=b, headers={"xi-api-key": "proxy", "Content-Type": "application/json"})
        open(out, "wb").write(urllib.request.urlopen(rq, timeout=180).read())
        if l["role"] == "cour":
            ff("-i", str(out), "-af", "rubberband=tempo=1.25", str(out) + ".wav"); ff("-i", str(out) + ".wav", "-b:a", "160k", str(out)); os.remove(str(out) + ".wav")
    else:
        vid, st, pitch = STS[l["role"]]
        subprocess.run([sys.executable, str(R.parents[3] / "tools/vo-eleven-sts.py"), vid, str(R / "qwen-ep1" / f"{l['id']}.wav"), str(out), "--stability", str(st)], check=True, env={**os.environ})
        if pitch: ff("-i", str(out), "-af", f"rubberband=pitch={2 ** (pitch / 12):.4f}:formant=shifted", str(out) + ".wav"); ff("-i", str(out) + ".wav", "-b:a", "160k", str(out)); os.remove(str(out) + ".wav")
    if l.get("fx") == "muffled": ff("-i", str(out), "-af", "lowpass=f=900,volume=0.8", str(out) + ".mp3"); os.replace(str(out) + ".mp3", out)
    print(l["id"], l["role"], "ok")
