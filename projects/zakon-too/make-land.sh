#!/bin/bash
# Горизонтальная версия 1920×1080: тот же scene.html с class="land" (раскладка — CSS-правила .land в scene.html)
cd "$(dirname "$0")/src" && sed 's/<html lang="ru">/<html lang="ru" class="land">/' scene.html > scene-land.html && echo "src/scene-land.html"
