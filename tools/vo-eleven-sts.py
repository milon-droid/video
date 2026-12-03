#!/usr/bin/env python3
"""ElevenLabs Speech-to-Speech: перенести тембр голоса на готовую запись (эмоции, паузы и интонация — из исходника).
  python3 tools/vo-eleven-sts.py VOICE_ID src.wav out.mp3 [--stability .5] [--similarity .9]
Ключ подставляет прокси (api.elevenlabs.io); у ключа должно быть право speech_to_speech."""
import os as _os, sys as _sys
if _os.environ.get("ELEVEN_USER_ASKED") != "1":  # 2026-12-02: «брать из елевенлабс только если я сам пишу» — платные кредиты
    _sys.exit("СТОП: ElevenLabs — только если пользователь САМ написал про ElevenLabs в этом чате. По умолчанию голос — Qwen (tools/vo-qwen.py). "
              "Если просил: ELEVEN_USER_ASKED=1 python3 ...")
import argparse, json, urllib.request, uuid
p = argparse.ArgumentParser(); p.add_argument("voice"); p.add_argument("src"); p.add_argument("out")
p.add_argument("--stability", type=float, default=.5); p.add_argument("--similarity", type=float, default=.9); a = p.parse_args()
b = "----" + uuid.uuid4().hex
f = lambda n, v: f"--{b}\r\nContent-Disposition: form-data; name=\"{n}\"\r\n\r\n{v}\r\n"
body = (f("model_id", "eleven_multilingual_sts_v2") + f("voice_settings", json.dumps({"stability": a.stability, "similarity_boost": a.similarity}))
        + f("remove_background_noise", "false") + f"--{b}\r\nContent-Disposition: form-data; name=\"audio\"; filename=\"a.wav\"\r\nContent-Type: audio/wav\r\n\r\n").encode() \
       + open(a.src, "rb").read() + f"\r\n--{b}--\r\n".encode()
rq = urllib.request.Request(f"https://api.elevenlabs.io/v1/speech-to-speech/{a.voice}?output_format=mp3_44100_128", data=body,
                            headers={"xi-api-key": "proxy", "Content-Type": f"multipart/form-data; boundary={b}"})
try: open(a.out, "wb").write(urllib.request.urlopen(rq, timeout=240).read()); print("ok", a.out)
except urllib.error.HTTPError as e: print("ошибка", e.code, e.read()[:300].decode(errors="replace")); raise SystemExit(1)
