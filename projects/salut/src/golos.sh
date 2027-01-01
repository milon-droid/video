#!/bin/bash
# Голос (Qwen, ударения по словарю): bash golos.sh [id,id…]  → assets/vo/v1/<id>.wav
cd "$(dirname "$0")/.."; python3 src/lines.py
~/.venvs/qwentts/bin/python ../../tools/vo-qwen.py assets/vo/lines.json -o assets/vo/v1 --stress --chisto ${1:+--only $1}
