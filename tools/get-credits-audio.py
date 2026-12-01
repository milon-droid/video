#!/usr/bin/env python3
"""Докачать аудио, которое не хранится в git, по его CREDITS.md (Jamendo / Freesound).
  python3 tools/get-credits-audio.py projects/ten/audio/ep2/cc projects/ten/audio/ep2/kiss
Jamendo — прямой mp3 с prod-1.storage.jamendo.com; Freesound — превью HQ через Openverse (поиск по названию и автору).
Уже скачанные файлы пропускаются."""
import json, re, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

UA = {"User-Agent": "video-tools/1.0"}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()


def page(url):  # Freesound отдаёт страницу с кодом 403, но ссылка на превью в ней есть
    try:
        return get(url)
    except urllib.error.HTTPError as e:
        return e.read()


def freesound_url(title, creator, landing):
    try:
        q = urllib.parse.urlencode({"q": title, "source": "freesound", "page_size": 20})
        for it in json.loads(get(f"https://api.openverse.org/v1/audio/?{q}"))["results"]:
            if it["foreign_landing_url"].rstrip("/") == landing.rstrip("/"):
                return it["url"]
    except Exception:
        pass  # Openverse ограничивает частоту (429) — берём со страницы звука
    sid = landing.rstrip("/").split("/")[-1]
    m = re.search(rb'cdn\.freesound\.org/previews/[^"]+?-[lh]q\.mp3', page(f"https://freesound.org/s/{sid}/"))
    return "https://" + re.sub(r"-lq\.mp3$", "-hq.mp3", m.group(0).decode()) if m else None


for d in map(Path, sys.argv[1:]):
    text = (d / "CREDITS.md").read_text()
    for name, title, creator, src in re.findall(r'- \*\*(.+?)\*\* — "(.+?)" by (.+?) (?:is licensed|\().*?Source: (\S+)', text, re.S):
        out = d / name
        if out.exists() and out.stat().st_size > 1000:
            continue
        time.sleep(4)  # Openverse ограничивает частые запросы (429)
        try:
            if "jamendo.com/track/" in src:
                url = f"https://prod-1.storage.jamendo.com/?trackid={src.rstrip('/').split('/')[-1]}&format=mp31"
            else:
                url = freesound_url(title, creator, src)
            out.write_bytes(get(url))
            print(f"ок  {out} ({out.stat().st_size // 1024} КБ)")
        except Exception as e:
            print(f"НЕТ {out}: {e}")
