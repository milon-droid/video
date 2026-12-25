# Глубина одного кадра (Depth Anything V2 small, Apache-2.0): карта, облёт, туман, свет фар
import sys,cv2,numpy as np,onnxruntime as o
s=o.InferenceSession('mod/depth.onnx'); 
def depth(im):
    h,w=im.shape[:2]; k=518/min(h,w); H,W=round(h*k/14)*14,round(w*k/14)*14; x=(cv2.cvtColor(cv2.resize(im,(W,H),interpolation=3),4)/255.-[.485,.456,.406])/[.229,.224,.225]
    d=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None].astype('f4')})[0][0]; d=(d-d.min())/(np.ptp(d)); return cv2.resize(d,(w,h),interpolation=2)
def move(im,d,dx,z):
    h,w=im.shape[:2]; Y,X=np.mgrid[0:h,0:w].astype('f4'); d=cv2.GaussianBlur(cv2.dilate(d,np.ones((7,7))),(0,0),2); k=1+z*(d-.15); return cv2.remap(im,(X-w/2)/k+w/2+dx*w*(d-.35),(Y-h/2)/k+h/2,1,borderMode=cv2.BORDER_REFLECT)
if __name__=='__main__':
    for p,n in zip(sys.argv[1::2],sys.argv[2::2]):
        im=cv2.imread(p); im=cv2.resize(im,None,fx=1280/im.shape[1],fy=1280/im.shape[1],interpolation=cv2.INTER_AREA) if im.shape[1]>1280 else im; d=depth(im)
        cv2.imwrite(f'out/d-{n}-0.jpg',im); cv2.imwrite(f'out/d-{n}-map.jpg',cv2.applyColorMap((d*255).astype('u1'),cv2.COLORMAP_INFERNO)); cv2.imwrite(f'out/d-{n}-l.jpg',move(im,d,-.05,0)); cv2.imwrite(f'out/d-{n}-r.jpg',move(im,d,.05,0)); cv2.imwrite(f'out/d-{n}-in.jpg',move(im,d,0,.45))
        f=(1-np.clip(d*2.2,0,1))[...,None]**1.3; cv2.imwrite(f'out/d-{n}-fog.jpg',im*(1-f*.94)+np.array([205,200,196])*f*.94)
        h,w=d.shape; gy,gx=np.gradient(cv2.GaussianBlur(d,(0,0),3)); Y,X=np.mgrid[0:h,0:w]; cone=np.exp(-(((X-w/2)/(w*.24))**2+((Y-h*.72)/(h*.2))**2)); a=np.clip(d*1.4,0,1)*cone; nt=im*np.array([.30,.17,.12])+im*a[...,None]*np.array([.75,1.05,1.3]); cv2.imwrite(f'out/d-{n}-night.jpg',np.clip(nt,0,255)); np.save(f'out/d-{n}.npy',d.astype('f2'))
        print(n,im.shape)
