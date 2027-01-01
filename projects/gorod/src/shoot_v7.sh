#!/bin/bash
# Сцены v7, которые остаются как были: тот же код и настройки bashnya/src/shoot.sh (80→100 %, 6 сэмплов), кадры в $BIG/f8
S=/tmp/claude-0/s/093717525681/scratchpad; export BIG=$S/big O=$S/big/f8 J=${J:-1}; cd /home/user/video/projects/bashnya/src
ENV_SHOTS=/home/user/video/projects/gorod/src/shots.py; sed "s#SHOTS=\$PWD/shots.py#SHOTS=$ENV_SHOTS#" shoot.sh > $S/shoot_g.sh; sed -i "s#cd \"\$(dirname \"\$0\")\"#cd /home/user/video/projects/bashnya/src#" $S/shoot_g.sh; bash $S/shoot_g.sh "$@"
