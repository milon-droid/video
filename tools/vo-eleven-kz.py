#!/usr/bin/env python3
"""Казахская озвучка ElevenLabs с таймингом каждого слова (без whisper: он плохо слышит казахский).
  ELEVEN_USER_ASKED=1 python3 tools/vo-eleven-kz.py lines.json out_dir [--voice ID] [--model eleven_v4]
lines.json: [{"id","text","caption"?}]. Готовые реплики не переозвучиваются (кредиты): удалить mp3, чтобы переписать.
На выходе <id>.mp3 и words.json: {id: {dur, words: [{w, s, e}]}}. Ключ подставляет прокси."""
import argparse, json, os, subprocess, sys, urllib.request
from pathlib import Path
if os.environ.get("ELEVEN_USER_ASKED") != "1": sys.exit("СТОП: ElevenLabs — только если пользователь сам попросил (ELEVEN_USER_ASKED=1).")
import base64
p = argparse.ArgumentParser(); p.add_argument("lines"); p.add_argument("out"); p.add_argument("--voice", default="wbGUrCE6cHpRbU9idaMy"); p.add_argument("--model", default="eleven_v4"); p.add_argument("--lang", default="kk"); p.add_argument("--stability", type=float, help="0..1: выше — спокойнее, без переигрывания")
a = p.parse_args(); out = Path(a.out); out.mkdir(parents=True, exist_ok=True); wj = out / "words.json"
W = json.loads(wj.read_text()) if wj.exists() else {}; spent = 0
for l in json.loads(Path(a.lines).read_text(encoding="utf-8")):
    f = out / f"{l['id']}.mp3"
    if f.exists() and l["id"] in W: continue
    r = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{a.voice}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps({"text": l["text"], "model_id": a.model, "language_code": a.lang, **({"voice_settings": {"stability": a.stability}} if a.stability is not None else {})}).encode(), headers={"Content-Type": "application/json", "xi-api-key": "proxy"})
    d = json.load(urllib.request.urlopen(r, timeout=90)); f.write_bytes(base64.b64decode(d["audio_base64"])); spent += len(l["text"])
    al = d["alignment"]; ws = []; cur = None
    for ch, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace(): cur = None; continue
        if cur is None: cur = {"w": "", "s": round(s, 3), "e": 0}; ws.append(cur)
        cur["w"] += ch; cur["e"] = round(e, 3)
    ws2 = []
    for w in ws:  # отдельное тире — к предыдущему слову
        if w["w"] in "—-" and ws2: ws2[-1]["w"] += " —"
        else: ws2.append(w)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)], capture_output=True, text=True).stdout)
    W[l["id"]] = {"dur": round(dur, 2), "words": ws2}; wj.write_text(json.dumps(W, ensure_ascii=False)); print(l["id"], round(dur, 2), "с")
print("символов потрачено:", spent)
