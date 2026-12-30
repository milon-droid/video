"""Темп каждой реплики: ровно TS знаков в секунду (≈ «быстрее в 1,2» от v5, выбор автора), atempo 1,0–1,32. python3 tempo6.py → «реплика темп»"""
import os, subprocess, sys
from lines import L
H = os.path.dirname(os.path.abspath(__file__)) + '/../assets/vo/v9/'; TS = float(os.environ.get('TS', 15.8))
for i, s, _ in L:
    f = f'{H}{i}.wav'
    CAP = {'k2': 1.24, 'q7': 1.12, 'c1': 1.12, 'q4': 1.03, 'q5': 1.0, 'q6': 1.0}.get(i, 1.32)                                             # на большей скорости «хвастался» → «хватался»
    if os.path.exists(f): d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout); r = len(s) / d; print(i, round(min(CAP, max(1.0 if i in ('q4', 'q5', 'q6') else 1.08, TS / r if len(s) > 45 else 1.164)), 3), round(r, 1))
