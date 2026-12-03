#!/usr/bin/env bash
# Лёгкая подготовка нового облачного контейнера (~1–2 мин). Запускается скриптом окружения «Videocontent».
# Тяжёлое (голоса Qwen / Kokoro / CosyVoice, ~17 ГБ) — НЕ здесь: ставится в фоне, только когда ролику нужен голос:
#   bash tools/setup-voice.sh qwen|kokoro|cosy
# Музыка, не хранящаяся в git: projects/odinochka/get-music.sh, python3 tools/get-credits-audio.py <папка с CREDITS.md>
cd "$(dirname "$0")/.."
pip install -q --break-system-packages faster-whisper yt-dlp librosa 2>&1 | grep -v -i warning || true   # субтитры, референсы, анализ звука
bash tools/get-sfx.sh >/dev/null 2>&1 || echo "get-sfx: не удалось (сеть?) — запустить вручную"            # 875 звуков CC0 / CC BY
echo "setup-cloud: ок"
