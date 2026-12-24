import cv2,numpy as np,sys; sys.path[:0]=['py']; from depth import move,depth
W,H=960,564; a=cv2.resize(cv2.imread('src/NHQ202607110058.jpg'),None,fx=.75,fy=.75); a=a[:,:]; d=depth(a); b=cv2.imread('/home/user/video/projects/blackout/remotion/public/arka/k-fonari.jpg'); b=cv2.resize(b,(540,960)); db=depth(b)
v=cv2.VideoWriter('out/obl.avi',cv2.VideoWriter_fourcc(*'MJPG'),25,(1296,768))
for i in range(125):
    s=float(np.sin(i/125*2*np.pi)); z=float(.10+.10*np.cos(i/125*2*np.pi)); A=move(a,d,.03*s,z); k=768/A.shape[0]; A=cv2.resize(A,None,fx=k,fy=k); x=(A.shape[1]-860)//2; A=A[:,x:x+860]; B=cv2.resize(move(b,db,.03*s,z),(432,768)); f=np.zeros((768,1296,3),'u1'); f[:,:860]=A; f[:,864:]=B; v.write(f)
v.release()
