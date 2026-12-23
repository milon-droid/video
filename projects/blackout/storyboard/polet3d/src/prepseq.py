# вырезки → объём для видео: python3 prepseq.py <папка SEQ>   (raw_A0038.png → A0038.npz + A0038.png)
import sys,glob,os,numpy as np,cv2
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor
def one(f):
    b=os.path.join(os.path.dirname(f),os.path.basename(f)[4:-4]); im=cv2.imread(f,cv2.IMREAD_UNCHANGED); H,W=im.shape[:2]; n=400; m=int(n*H/W); a=cv2.resize(im[...,3],(n,m),interpolation=cv2.INTER_AREA)>70
    d=nd.distance_transform_edt(a); u=np.clip((d-1.1)/(52*n/720),0,1); h=nd.gaussian_filter(np.sqrt(1-(1-u)**2)*a,2.0); h=np.maximum(h-.03,0); np.savez(b+'.npz',h=h.astype(np.float32),a=nd.binary_dilation(a,iterations=2))
    al=im[...,3]; ii=nd.distance_transform_edt(al<200,return_distances=False,return_indices=True); cv2.imwrite(b+'.png',np.dstack([im[...,:3][ii[0],ii[1]],al])); os.remove(f)
if __name__=='__main__':
    F=glob.glob(sys.argv[1]+'/raw_*.png')
    with ProcessPoolExecutor(3) as p: list(p.map(one,F))
    print('prep',len(F))
