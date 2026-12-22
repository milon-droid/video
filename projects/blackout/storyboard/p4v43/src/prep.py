# Вырезки героев → карта объёма: силуэт «надувается», чтобы 3D-свет ложился по форме. python3 prep.py <папка png> <куда>
import sys,glob,os,numpy as np,cv2
from scipy import ndimage as nd
for f in sorted([x for x in glob.glob(sys.argv[1]+'/*.png') if not x.endswith('.t.png')]):
    b=os.path.join(sys.argv[2],os.path.basename(f)[:-4]); o=b+'.npz'
    if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(f): continue
    im=cv2.imread(f,cv2.IMREAD_UNCHANGED); H,W=im.shape[:2]; n=720; m=int(n*H/W)
    a=cv2.resize(im[...,3],(n,m),interpolation=cv2.INTER_AREA)>70
    d=nd.distance_transform_edt(a); R=52.; u=np.clip((d-2)/R,0,1); h=np.sqrt(1-(1-u)**2)          # в клетках сетки
    h=nd.gaussian_filter(h*a,3.6); h=np.maximum(h-.03,0)
    np.savez_compressed(o,h=h.astype(np.float32),a=nd.binary_dilation(a,iterations=3))
    # цвет за край силуэта — чтобы не было светлой каймы
    rgb=im[...,:3].copy(); al=im[...,3]; ii=nd.distance_transform_edt(al<200,return_distances=False,return_indices=True); rgb=rgb[ii[0],ii[1]]; cv2.imwrite(b+'.t.png',np.dstack([rgb,al]))
print('prep ok')
