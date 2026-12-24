import cv2,numpy as np,glob
v=cv2.VideoWriter('out/mp.avi',cv2.VideoWriter_fourcc(*'MJPG'),15,(1296,540))
for n,o,N in (('walk',0,150),('ona',150,180)):
    last=None
    for i in range(N):
        a=cv2.imread(f'out/pv/pose-{n}-{i:03d}.jpg'); a=last if a is None else a; last=a; k=540/a.shape[0]; a=cv2.resize(a,None,fx=k,fy=k); f=np.zeros((540,1296,3),'u1'); f[:]=(26,14,11)
        if a.shape[1]>860: a=a[:,150:1010]; f[:,:860]=a
        else: x=(860-a.shape[1])//2; f[:,x:x+a.shape[1]]=a
        f[:,864:]=cv2.imread(f'seqv/element-{o+i:03d}.jpeg'); v.write(f)
v.release()
