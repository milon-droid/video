#!/bin/bash
# arc.sh ID папка
S=${S:?папка для исходников}
curl -s -m 40 "https://archive.org/metadata/$1" | python3 -I -c "
import json,sys,urllib.parse
c=[]
for f in json.load(sys.stdin).get('files',[]):
  if f['name'].lower().endswith(('.mp4','.mkv','.webm')) and '.ia.' not in f['name']: c.append((f.get('source')=='original',int(f.get('height') or 0),f['name'],f.get('size'),f.get('length')))
c.sort(reverse=True);print(c[:3]);open('u.txt','w').write('https://archive.org/download/$1/'+urllib.parse.quote(c[0][2]))"
for i in 1 2 3 4 5; do curl -s -L -C - -m 280 -o w.mp4 "$(cat u.txt)" && break; done
ls -la w.mp4; ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration -of csv=p=0 w.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 w.mp4); timeout 100 ffmpeg -v error -y -i w.mp4 -vf "fps=120/$D,scale=200:-2,drawtext=text='%{pts\:flt}':fontcolor=yellow:fontsize=22:box=1:boxcolor=black,tile=10x12" -frames:v 1 $S/$2.jpg
