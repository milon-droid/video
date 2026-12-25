# Смаз от поворота камеры (выдержка 180°) по пути камеры; одинаковые функции — для сборки пролёта
import re,os,json,math,cv2,numpy as np
HD=os.path.dirname(os.path.abspath(__file__)); PV=HD+'/../polet3d/src/polet_video.py'
def put():
    src=open(PV).read(); m=re.search(r'^def path\(.*?(?=^\S)',src,re.S|re.M); g=dict(CAM=json.load(open(HD+'/../polet3d/src/cam.json')),math=math,np=np); exec(m.group(0),g); return g['path']
P=put()
def smaz(im,t,k=.5):
    a,b=P(t-1/60),P(t+1/60); H,W=im.shape[:2]; f=(a[6]+b[6])/2/1080*W; dy=((b[4]-a[4]+180)%360-180); dx=-f*math.tan(math.radians(dy))*k; dv=f*math.tan(math.radians(b[5]-a[5]))*k; L=math.hypot(dx,dv)
    if L<4: return im
    n=int(min(48,max(3,L/3))); s=np.zeros(im.shape,np.float32); q=(im.astype(np.float32)/255)**2.2
    for u in np.linspace(-.5,.5,n): s+=cv2.warpAffine(q,np.float32([[1,0,dx*u],[0,1,dv*u]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    if L/n>1.5: s=cv2.blur(s,(max(1,int(L/n*abs(dx)/L)|1),1))
    return (np.clip(s/n,0,1)**(1/2.2)*255).astype(np.uint8)
