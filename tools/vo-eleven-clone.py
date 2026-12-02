#!/usr/bin/env python3
"""ElevenLabs Instant Voice Clone: голос из образцов (wav/mp3) → voice_id.
  python3 tools/vo-eleven-clone.py "Имя" a.wav b.wav ...   (нужно право на создание голосов у ключа)"""
import os as _os, sys as _sys
if _os.environ.get("ELEVEN_USER_ASKED") != "1":  # 2026-12-02: «брать из елевенлабс только если я сам пишу» — платные кредиты
    _sys.exit("СТОП: ElevenLabs — только если пользователь САМ написал про ElevenLabs в этом чате. По умолчанию голос — Qwen (tools/vo-qwen.py). "
              "Если просил: ELEVEN_USER_ASKED=1 python3 ...")
import sys, json, urllib.request, uuid, os
name, files = sys.argv[1], sys.argv[2:]; b = "----" + uuid.uuid4().hex
body = f"--{b}\r\nContent-Disposition: form-data; name=\"name\"\r\n\r\n{name}\r\n--{b}\r\nContent-Disposition: form-data; name=\"remove_background_noise\"\r\n\r\nfalse\r\n".encode()
for f in files: body += f"--{b}\r\nContent-Disposition: form-data; name=\"files\"; filename=\"{os.path.basename(f)}\"\r\nContent-Type: audio/wav\r\n\r\n".encode() + open(f, "rb").read() + b"\r\n"
body += f"--{b}--\r\n".encode()
rq = urllib.request.Request("https://api.elevenlabs.io/v1/voices/add", data=body, headers={"xi-api-key": "proxy", "Content-Type": f"multipart/form-data; boundary={b}"})
try: print(json.loads(urllib.request.urlopen(rq, timeout=240).read())["voice_id"])
except urllib.error.HTTPError as e: print("ошибка", e.code, e.read()[:300].decode(errors="replace")); raise SystemExit(1)
