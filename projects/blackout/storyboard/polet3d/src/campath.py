# Путь камеры 3D-пролёта: P1 из rugan.tsx, но у водителей кадр как в утверждённой раскадровке (лицо крупно, взгляд точно на голову). python3 campath.py → cam.json
import re,json,math,os
H=os.path.dirname(os.path.abspath(__file__)); s=open(H+'/../../../remotion/src/s2/flat/rugan.tsx').read(); m=re.search(r'const P1 = (\[\[.*?\]\]);',s).group(1).replace('RUG_END + 1.2','12.4').replace('RUG_END','11.2'); P=json.loads(re.sub(r'(?<![\d])\.(\d)',r'0.\1',m)); D=math.pi/180
HEAD={'A':(-6.65,-2.17),'B':(-1.17,2.66),'W':(2.17,-1.74)}; K={2.5:('A',2150,.55),3.65:('A',2600,.8),4.5:('B',1950,.55),6.05:('B',2600,.8),6.75:('W',2150,.55),7.9:('W',2500,.8)} # кто, f, мягкость фона
o=[]
for p in P:
    t,x,y,z,yaw,pi,f,cx=p; bl,fd=.05,12
    if t in K:
        n,f,bl=K[t]; hx,hz=HEAD[n]; y=1.26; d=math.hypot(hx-x,hz-z); a=math.atan2(hx-x,hz-z)/D; yaw=a+360*round((yaw-a)/360); pi=math.atan2(1.05-y,d)/D; cx=570; fd=d-.12
    elif t==4.1: bl,fd,f,y,z,yaw=.2,4,1300,1.62,-.35,-108 # выше и дальше от капота красной: не задевать лобовое
    o.append([t,x,y,z,yaw,pi,f,cx,bl,fd])
json.dump(o,open(H+'/cam.json','w')); print([(q[0],round(q[4]),q[6]) for q in o])
