# Фото → рисованный фон в духе сериала: крупные пятна, ступени света, тушь по краям. python kist.py in.jpg out.jpg W [тон]
import sys,cv2,numpy as np
def kist(im,ink=.8,lev=11,s=26):
    a=cv2.bilateralFilter(im,9,40,9)
    a=cv2.pyrMeanShiftFiltering(a,14,s,maxLevel=2); a=cv2.edgePreservingFilter(a,flags=1,sigma_s=22,sigma_r=.28); a=cv2.medianBlur(a,5)
    L=cv2.cvtColor(a,cv2.COLOR_BGR2LAB).astype('f4'); q=np.round(L[...,0]/255*lev)/lev*255; L[...,0]=L[...,0]*.45+q*.55; L[...,1:]=(L[...,1:]-128)*1.22+128; a=cv2.cvtColor(L.clip(0,255).astype('u1'),cv2.COLOR_LAB2BGR)
    g=cv2.cvtColor(cv2.bilateralFilter(im,9,45,9),6).astype('f4')/255; k=max(1.1,im.shape[1]/1100); d=cv2.GaussianBlur(g,(0,0),k)-.982*cv2.GaussianBlur(g,(0,0),k*1.7); e=np.where(d>.004,1,1+np.tanh(26*(d-.004))); e=cv2.GaussianBlur(e.astype('f4'),(0,0),.7).clip(0,1)
    e=1-(1-e)*ink; return (a*e[...,None]+np.array([20,12,8])*(1-e[...,None])).clip(0,255).astype('u1')
if __name__=='__main__':
    im=cv2.imread(sys.argv[1]); W=int(sys.argv[3]); im=cv2.resize(im,(W,round(im.shape[0]*W/im.shape[1])),interpolation=cv2.INTER_AREA if W<im.shape[1] else cv2.INTER_CUBIC); cv2.imwrite(sys.argv[2],kist(im),[1,93])
