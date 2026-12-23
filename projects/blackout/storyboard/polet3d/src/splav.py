# Сплав рисовки и 3D: рисовка → 3D (свет фар раскрывает объём) → рисовка. Надписи и часы серии лежат поверх обоих.
# python3 splav.py <папка кусков серии full/> <папка 3D png> <hud чёрный> <hud белый> <куда png> [кадры] — кадры серии A…B-1
import sys,os,cv2,numpy as np
from concurrent.futures import ProcessPoolExecutor
RUG,A,B=3859,3785,4275; IN,OUT=(.42,1.75),(8.55,9.97); W,H=720,1280
def G(im): # цветокор серии: eq gamma 1.34, contrast 1.07, saturation 1.05
    y=cv2.cvtColor(im.astype(np.float32),cv2.COLOR_BGR2YUV); l=np.clip((y[...,0]-.5)*1.07+.5,0,1)**(1/1.34); y[...,0]=l; y[...,1:]=(y[...,1:]-.5)*1.05+.5; return np.clip(cv2.cvtColor(y,cv2.COLOR_YUV2BGR),0,1)
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def mask(t):
    """0 — рисовка, 1 — 3D. Объём растекается мягким кругом от затора с фарами, назад стягивается туда же"""
    def ring(u,cx,cy): r=np.hypot((xx-cx*W)/W,(yy-cy*H)/W); return ss(0,1,(u*(1.2+1.3)-r)/1.3)
    a=ring((t-IN[0])/(IN[1]-IN[0]),.5,.60) if t<IN[1] else 1.; b=ring(1-(t-OUT[0])/(OUT[1]-OUT[0]),.5,.42) if t>OUT[0] else 1.
    return np.minimum(a,b)*np.ones((H,W),np.float32)
_v=None
def VIG(HB,HW): # виньетка серии (одинакова во всех кадрах) отдельно от надписей: на 3D кладём треть, у него своя
    global _v
    if _v is None:
        _v=np.min([1-(cv2.imread(f'{HW}/element-{a}.png').astype(np.float32)-cv2.imread(f'{HB}/element-{a}.png')).mean(2)/255 for a in range(3875,4159,24)],0); _v[:360,:380]=_v[:360,::-1][:,:380]; _v=np.clip(cv2.GaussianBlur(_v,(0,0),3),0,.98)
    return _v
def job(k):
    a=k; D3,HB,HW,O,TMP=sys.argv[2:6]+[sys.argv[5]+'/src']; n=a-RUG; t=n/30; two=cv2.imread(f'{TMP}/{a}.png').astype(np.float32)/255; im=two
    if t>IN[0] and t<OUT[1]:
        m=mask(t)[...,None]; d=cv2.imread(f'{D3}/{n:04d}.png').astype(np.float32)/255; hb=cv2.imread(f'{HB}/element-{a}.png').astype(np.float32)/255; hw=cv2.imread(f'{HW}/element-{a}.png').astype(np.float32)/255
        al=np.clip(1-(hw-hb).mean(2,keepdims=True),0,1); v=VIG(HB,HW)[...,None]; al=np.clip(1-(1-al)/(1-v*.999+1e-3),0,1); al=np.where(al<.03,0,al); c=G(np.clip(hb/np.maximum(al,.03),0,1)); d=c*al+d*(1-.35*v)*(1-al)
        e=4*m*(1-m); g=np.clip(d*(1+.10*e),0,1); im=two*(1-m)+g*m # на границе лёгкое тепло света
    cv2.imwrite(f'{O}/{a-A:04d}.png',(np.clip(im,0,1)*255+.5).astype(np.uint8))
if __name__=='__main__':
    cv2.setNumThreads(1); O=sys.argv[5]; os.makedirs(O+'/src',exist_ok=True); F=[int(q) for q in sys.argv[6].split(',')] if len(sys.argv)>6 else range(A,B)
    if not os.path.exists(f'{O}/src/{B-1}.png'):
        os.system(f"ffmpeg -v error -y -i {sys.argv[1]}/3780-4619.mp4 -vf \"trim=start_frame={A-3780}:end_frame={B-3780},eq=gamma=1.34:contrast=1.07:saturation=1.05\" -vsync 0 -start_number {A} {O}/src/%d.png")
    with ProcessPoolExecutor(3) as p: list(p.map(job,F,chunksize=8))
