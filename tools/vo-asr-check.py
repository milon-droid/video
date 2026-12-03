#!/usr/bin/env python3
"""Автопроверка «голос говорит не те слова» (2026-12-02: после Speech-to-Speech Желе сказал «девственный» вместо «девственность»).
Распознаёт каждую реплику (faster-whisper) и сравнивает со сценарием; печатает реплики, где совпадение слов < порога. Код 1 — есть ошибки.
  python3 tools/vo-asr-check.py lines.json vo_dir [--min .8]      (lines.json: [{"id","text"}] — как для words.py)"""
import argparse, json, re, subprocess, sys, difflib
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument("lines"); ap.add_argument("vo"); ap.add_argument("--min", type=float, default=.8); ap.add_argument("--model", default="small"); ap.add_argument("--lang", default="ru", help="en — английская озвучка (иначе Whisper переводит её на русский)"); a = ap.parse_args()
from faster_whisper import WhisperModel
m = WhisperModel(a.model, device="cpu", compute_type="int8")
norm = lambda s: re.sub(r"[^а-яa-z ]", " ", s.lower().replace("ё", "е").replace("*", "")).split()
bad = 0
for ln in json.load(open(a.lines, encoding="utf-8")):
    f = next((p for p in [f"{a.vo}/{ln['id']}.wav", f"{a.vo}/{ln['id']}.mp3"] if __import__("os").path.exists(p)), None)
    if not f: continue
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, dtype=np.float32)
    heard = " ".join(s.text for s in m.transcribe(x, language=a.lang)[0])
    r = difflib.SequenceMatcher(None, " ".join(norm(ln["text"])), " ".join(norm(heard))).ratio()
    if r < a.min: bad += 1; print(f"✗ {ln['id']} {r:.2f} | ждём: {ln['text']} | слышно: {heard.strip()}")
print("ошибок:", bad); sys.exit(1 if bad else 0)
