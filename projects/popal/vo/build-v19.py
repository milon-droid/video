#!/usr/bin/env python3
"""ПОПАЛ с.1 v19 — сборка папки озвучки assets/vo/ep1v19 из источников:
нарратор/курьер/Король/Лилиана — ElevenLabs (ep1el19/*.mp3); Люмина — Qwen (ep1v14); Бобик и Желе — Qwen через копию голоса (ep1sts19/*.mp3, иначе ep1v14).
Каждая реплика: громкость к −25,8 LUFS (медиана прежней озвучки), ОДНА общая цепочка для всех голосов (срез низа/верха, мягкий компрессор,
короткая «комната») — чтобы голоса из разных движков звучали как один мир и садились в микс; темп отдельных реплик; паузы ужаты (vo-tighten)."""
import subprocess, json, re, os, glob, shutil
from pathlib import Path
R = Path(__file__).resolve().parents[3]; V = R / "projects/popal/assets/vo"; OUT = V / "ep1v19"; RAW = V / "ep1v19raw"
src = open(R / "projects/popal/remotion/src/ep1/timeline.mjs", encoding="utf-8").read()
SPK = dict(re.findall(r"(\w+): '(\w+)'", src.split("export const SPEAKER = {")[1].split("};")[0]))
used = json.load(open(R / "projects/popal/remotion/src/data/durations.json")); ids = [k for k in SPK if k in used or os.path.exists(V / f"ep1v14/{k}.wav")]
ids = [k for k in ids if k not in ("h4", "l1", "g2")]
TEMPO = {"m2": 1.15, "m4": 1.2, "m3": 1.1}
CHAIN = "highpass=f=85,lowpass=f=11500,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,aecho=0.85:0.6:23|41:0.10|0.06"
shutil.rmtree(RAW, ignore_errors=True); shutil.rmtree(OUT, ignore_errors=True); RAW.mkdir(); OUT.mkdir()
for k in ids:
    w = SPK[k]
    s = V / f"ep1el19/{k}.mp3" if w in ("n", "courier", "king", "succ") else V / f"ep1sts19/{k}.mp3" if w in ("max", "slime") and (V / f"ep1sts19/{k}.mp3").exists() else V / f"ep1v14/{k}.wav"
    if not s.exists(): print("нет источника", k); continue
    af = (f"rubberband=tempo={TEMPO[k]}," if k in TEMPO else "") + "loudnorm=I=-25.8:TP=-1.5:LRA=11," + CHAIN
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(s), "-af", af, "-ar", "48000", "-ac", "1", str(RAW / f"{k}.wav")], check=True)
    print(k, s.parent.name)
subprocess.run(["python3", str(R / "tools/vo-tighten.py"), str(RAW), "-o", str(OUT), "--gap", ".06", "--edge", ".03"], check=True, capture_output=True)
print("готово", len(list(OUT.glob("*.wav"))))
