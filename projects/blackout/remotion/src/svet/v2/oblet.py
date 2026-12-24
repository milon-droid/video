# облёт места по глубине: python3 oblet.py <имя> <кадров> <dx0> <dy0> <зум0> <dx1> <dy1> <зум1> [фокус 1/z] [второе место для гашения] → public/svet/v2/o_<имя>/0000.jpg (720×1280)
import sys,cv2,numpy as np,os; from concurrent.futures import ThreadPoolExecutor
n,N=sys.argv[1],int(sys.argv[2]); A=[float(v) for v in sys.argv[3:9]]; F=float(sys.argv[9]) if len(sys.argv)>9 else 0; O=os.path.dirname(os.path.abspath(__file__))+'/../../../public/svet/v2/'
def ld(k): return cv2.resize(cv2.imread(O+k+'.jpg'),(720,1280),interpolation=cv2.INTER_AREA)
im=ld(n); z=cv2.resize(cv2.imread(O+n+'_z.png',0),(720,1280)).astype('f4')/255; 
if n.startswith('orbit'): z=cv2.inpaint((z*255).astype('u1'),cv2.circle(np.zeros((1280,720),'u1'),(302,603),34,255,-1),5,cv2.INPAINT_TELEA).astype('f4')/255  # вспышка едет вместе с фоном
z=cv2.dilate(z,np.ones((5,5))); z=cv2.GaussianBlur(z,(0,0),1.6); hi=np.percentile(z,99.5)+1e-6; z=(z/hi).clip(0,1); F=float(z[603,302]) if n.startswith('orbit') else F
Y,X=np.mgrid[0:1280,0:720].astype('f4'); D=f'{O}o_{n}/'; os.makedirs(D,exist_ok=True)
def fr(i):
    u=i/max(1,N-1); u=u*u*(3-2*u)*.6+u*.4; dx,dy,zo=[A[j]+(A[j+3]-A[j])*u for j in range(3)]; x=360+(X-360)/zo; y=640+(Y-640)/zo; d=z
    for _ in range(3): d=cv2.remap(z,x-dx*(d-F),y-dy*(d-F),1,borderMode=1)
    k=1+(zo-1)*(d-F)*.5; mx=360+(x-360)/k-dx*(d-F); my=640+(y-640)/k-dy*(d-F); cv2.imwrite(f'{D}{i:04d}.jpg',cv2.remap(im,mx.astype('f4'),my.astype('f4'),cv2.INTER_CUBIC,borderMode=1),[1,90])
    if len(sys.argv)>10: cv2.imwrite(f'{D}b{i:04d}.jpg',cv2.remap(im2,mx.astype('f4'),my.astype('f4'),cv2.INTER_CUBIC,borderMode=1),[1,90])
if len(sys.argv)>10: im2=ld(sys.argv[10])
if n.startswith('orbit'): # диск вспышки рисуется в Remotion, из фона убираем: иначе двоится
    M=cv2.circle(np.zeros((1280,720),'u1'),(302,603),34,255,-1); im=cv2.inpaint(im,M,7,cv2.INPAINT_TELEA); im2=cv2.inpaint(im2,M,7,cv2.INPAINT_TELEA) if len(sys.argv)>10 else None
with ThreadPoolExecutor(3) as e: list(e.map(fr,range(N)))
print(n,N,'ok')
