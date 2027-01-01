#!/bin/bash
# Вся съёмка: bash vse3d.sh <папка>. Один Blender разом: два на 4 ядрах не быстрее. Кадры между досчитывает rife3.sh.
cd "$(dirname "$0")"; T=$1; export J=1
[ -d $T/fin ] || PCT=100 SPP=40 bash snyat.sh $T duga:15:0 sravn:15:0 shkola:15:0 nebo:15:0 groza:15:0 fin:15:0
export PCT=80 SPP=10
MASKA=1 bash snyat.sh $T motor:8 stup:8 rez:8 signal3:8 signal:8 rekord:6
bash snyat.sh $T truba:10 palka:8 signal2:8 burj:6 telefon:8 polet:8 bashnya:6
