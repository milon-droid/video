# Движение с обычного видео → клип для motions (MediaPipe Pose). python pose.py video t0 t1 out.json [x0 x1 доли кадра]
import sys,json,cv2,numpy as np,base64,mediapipe as mp
from mediapipe.tasks.python import vision,BaseOptions
v,t0,t1,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]; x0,x1=map(float,sys.argv[5:7]) if len(sys.argv)>6 else (0,1)
L=vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path='mod/pose_landmarker_heavy.task'),running_mode=vision.RunningMode.VIDEO))
c=cv2.VideoCapture(v); F=c.get(5); n=lambda a:a/(np.linalg.norm(a)+1e-9); P=[]; im=[]; c.set(0,int(t0*F)); T=int((t1-t0)*15); step=F/15; cur=0
for i in range(T):
    while cur<=round(i*step): ok,f=c.read(); cur+=1
    if not ok: break
    h,w=f.shape[:2]; f=f[:,int(x0*w):int(x1*w)].copy(); r=L.detect_for_video(mp.Image(mp.ImageFormat.SRGB,cv2.cvtColor(f,4)),int(i*1000/15))
    if not r.pose_world_landmarks: P.append(P[-1] if P else None); im.append((f,None)); continue
    q=np.array([[a.x,-a.y,-a.z] for a in r.pose_world_landmarks[0]]); m=lambda a,b:(q[a]+q[b])/2
    # левая сторона героя — +X при взгляде в камеру: у MediaPipe так же (левое плечо справа в кадре)
    hip,nk=m(23,24),m(11,12); d=dict(spine=nk-hip,head=n(m(7,8)-nk)+np.array([0,.6,0]),hfwd=q[0]-m(7,8),plat=q[23]-q[24],slat=q[11]-q[12],uarmL=q[13]-q[11],farmL=q[15]-q[13],uarmR=q[14]-q[12],farmR=q[16]-q[14],thighL=q[25]-q[23],shinL=q[27]-q[25],thighR=q[26]-q[24],shinR=q[28]-q[26],footL=q[31]-q[29],footR=q[32]-q[30])
    P.append({k:n(a) for k,a in d.items()}); im.append((f,[(a.x,a.y,a.visibility) for a in r.pose_landmarks[0]]))
first=next(p for p in P if p); P=[p or first for p in P]; K=list(first); A=np.array([[p[k] for k in K] for p in P])
g=np.exp(-np.arange(-3,4)**2/3.); g/=g.sum(); B=np.pad(A,((3,3),(0,0),(0,0)),'edge'); A=np.stack([np.tensordot(g,B[i:i+7],1) for i in range(len(A))]); A/=np.linalg.norm(A,axis=2,keepdims=True)+1e-9
leg=np.maximum(-(A[:,K.index('thighL'),1]*215+A[:,K.index('shinL'),1]*215),-(A[:,K.index('thighR'),1]*215+A[:,K.index('shinR'),1]*215)); bs=b''.join(np.array([0,l,0],'<i2').tobytes()+np.clip(a*127,-127,127).astype('i1').tobytes() for a,l in zip(A,leg))
json.dump(dict(n=len(A),keys=K,data=base64.b64encode(bs).decode()),open(out,'w')); print(K,len(A),sum(p is not None for p in P))
S=[(11,12),(11,13),(13,15),(12,14),(14,16),(11,23),(12,24),(23,24),(23,25),(25,27),(24,26),(26,28),(27,31),(28,32),(0,11),(0,12)]
for k,(f,l) in enumerate(im):
    if l:
        h,w=f.shape[:2]; pt=lambda a:(int(l[a][0]*w),int(l[a][1]*h))
        for a,b in S: cv2.line(f,pt(a),pt(b),(60,170,255),4,16)
        for a in {x for s in S for x in s}: cv2.circle(f,pt(a),6,(255,255,255),-1,16)
        cv2.imwrite(f'out/pv/pose-{out.split("_")[-1][:-5]}-{k:03d}.jpg',f)
