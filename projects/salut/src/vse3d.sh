#!/bin/bash
# Вся съёмка: bash vse3d.sh <папка>. Готовые кадры пропускает. Один Blender разом: два на 4 ядрах не быстрее.
cd "$(dirname "$0")"; T=$1; export J=1
[ -d $T/fin ] || PCT=100 SPP=40 bash snyat.sh $T duga:15:0 sravn:15:0 shkola:15:0 nebo:15:0 groza:15:0 fin:15:0
export PCT=80 SPP=10
bash snyat.sh $T truba:12; MASKA=1 bash snyat.sh $T motor:10 signal:8 signal3:10 rekord:6 stup:12
bash snyat.sh $T palka:12 signal2:12 burj:12 polet:8 telefon:8 bashnya:8; MASKA=1 bash snyat.sh $T rez:8
