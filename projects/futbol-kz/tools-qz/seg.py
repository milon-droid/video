import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from smp import V
J=[('lg',14,16),('lg',76,10),('lg',6192,12),('jm',638,20),('jm',2082,14),('lg',186,8)]
def f(a):
    k,s,d=a;o=f'seg/{k}{s}.mp4';r=subprocess.run(['ffmpeg','-v','error','-y','-ss',str(s),'-i',V[k],'-t',str(d),'-an','-vf','fps=30','-c:v','libx264','-crf','14','-preset','ultrafast',o],capture_output=True,text=True,timeout=110);return o,r.stderr[-100:]
with ThreadPoolExecutor(3) as e: print(list(e.map(f,J)))
