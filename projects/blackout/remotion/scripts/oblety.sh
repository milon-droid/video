#!/bin/bash
# облёты всех мест выпуска 1 (200 кадров): bash scripts/oblety.sh [имена]
cd /home/user/video/projects/blackout/remotion/src/svet/v2; for n in ${@:-orbit step step2 lager aero krysha mimo}; do case $n in
orbit) a="16 60 1.10 -10 -10 1.0 0.3 orbit2";; step) a="60 10 1.0 -70 -16 1.10 0.05";; step2) a="16 0 1 -22 0 1.08 .3";; lager) a="34 14 1.0 -34 -10 1.10 .05";; aero) a="30 12 1.0 -26 -8 1.12 .05";; krysha) a="26 8 1.0 -24 -8 1.08 .05";; mimo) a="22 0 1.0 -22 0 1.08 .3";; esac; python3 oblet.py $n 200 $a; done
