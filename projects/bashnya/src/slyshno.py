"""Быстрая сверка обрезанных реплик: python3 slyshno.py p2 e1x"""
import sys
import subprocess, numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=3)
for k in sys.argv[1:]: print(k,''.join(s.text for s in m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'../assets/vo/ru/{k}.wav','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,'f4'),language='ru',beam_size=2)[0]),flush=True)
