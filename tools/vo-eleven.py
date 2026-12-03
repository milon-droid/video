#!/usr/bin/env python3
"""ElevenLabs — облачная озвучка (запасной вариант, 2026-12-01; пока НЕ использовать без «да» пользователя).
Ключ хранится в облаке (секрет окружения для api.elevenlabs.io) — прокси подставляет его сам,
в коде и в git ключа нет. Бесплатный план ≈10 000 символов в месяц, без коммерческого использования
и с указанием «elevenlabs.io» в подписи — перед публикацией проверить условия плана.

  python3 tools/vo-eleven.py --quota                      — сколько символов осталось
  python3 tools/vo-eleven.py --voices                     — список голосов (id, имя)
  python3 tools/vo-eleven.py "Текст" out.mp3 [--voice ID] [--model eleven_multilingual_v2]
"""
import os as _os, sys as _sys
if _os.environ.get("ELEVEN_USER_ASKED") != "1":  # 2026-12-02: «брать из елевенлабс только если я сам пишу» — платные кредиты
    _sys.exit("СТОП: ElevenLabs — только если пользователь САМ написал про ElevenLabs в этом чате. По умолчанию голос — Qwen (tools/vo-qwen.py). "
              "Если просил: ELEVEN_USER_ASKED=1 python3 ...")
import argparse, json, sys, urllib.request

API = "https://api.elevenlabs.io/v1"
HDR = {"xi-api-key": "proxy-injects-real-key", "Content-Type": "application/json"}


def call(path, body=None, accept="application/json"):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, headers={**HDR, "Accept": accept})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def main():
    p = argparse.ArgumentParser()
    p.add_argument("text", nargs="?")
    p.add_argument("out", nargs="?")
    p.add_argument("--voice", default="JBFqnCBsd6RMkjVDRZzb")  # стандартный голос «George»
    p.add_argument("--model", default="eleven_multilingual_v2")  # понимает русский
    p.add_argument("--quota", action="store_true")
    p.add_argument("--voices", action="store_true")
    a = p.parse_args()
    if a.quota:
        s = json.loads(call("/user/subscription"))
        print(f"план {s.get('tier')}: использовано {s.get('character_count')} из {s.get('character_limit')} символов")
        return
    if a.voices:
        for v in json.loads(call("/voices")).get("voices", []):
            print(v["voice_id"], v["name"], v.get("labels", {}).get("language", ""))
        return
    if not (a.text and a.out):
        p.error("нужны текст и файл, или --quota / --voices")
    audio = call(f"/text-to-speech/{a.voice}", {"text": a.text, "model_id": a.model}, accept="audio/mpeg")
    open(a.out, "wb").write(audio)
    print(f"{a.out}: {len(audio)} байт, {len(a.text)} символов из квоты")


if __name__ == "__main__":
    sys.exit(main())
