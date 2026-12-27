"""Крупные планы в длинном матче: python3 z/close.py видео лист.jpg [с] [по] [шаг=4] — кадры, где мало газона и есть кожа/форма крупно; время подписано."""
import sys,subprocess,numpy as np
from PIL import Image,ImageDraw
v,o=sys.argv[1:3];a=float(sys.argv[3]) if len(sys.argv)>3 else 0;b=float(sys.argv[4]) if len(sys.argv)>4 else 1e9;st=float(sys.argv[5]) if len(sys.argv)>5 else 4;W,H=256,144
r=subprocess.run(['ffmpeg','-v','error','-skip_frame','nokey','-ss',str(a),*(['-t',str(b-a)] if b<1e9 else []),'-copyts','-i',v,'-vf',f'scale={W}:{H},showinfo','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24','-loglevel','info','-'],capture_output=True)
import re
T=[float(x) for x in re.findall(rb'pts_time:([\d.]+)',r.stderr)];F=np.frombuffer(r.stdout,'u1');n=min(len(T),len(F)//(W*H*3));F=F[:n*W*H*3].reshape(n,H,W,3);C=[];last=-99
for k in range(n):
    if T[k]-last<st: continue
    f=F[k].astype('i4');R,G,B=f[...,0],f[...,1],f[...,2];g=((G>R+12)&(G>B+12)).mean();sk=((R>95)&(R>G+12)&(G>B)&(R-B>25)&(R<250))[20:110,60:196].mean()
    if g<.62 and sk>.07: C.append((sk*(1-g),k));last=T[k]
C=sorted(sorted(C,reverse=True)[:108],key=lambda q:q[1]);c=9;S=Image.new('RGB',(c*200,-(-len(C)//c)*113))
for i,(s,k) in enumerate(C):
    m=Image.fromarray(F[k]).resize((200,113));ImageDraw.Draw(m).text((2,2),f'{T[k]:.0f}',fill='yellow',font_size=17,stroke_width=2,stroke_fill='black');S.paste(m,(i%c*200,i//c*113))
S.save(o,quality=80);print(n,'ключевых,',len(C),'на листе',S.size)
