"""Три чистых цвета → вектор. python3 brand/v3/vector.py up.png brand/znak.svg"""
import sys,re,numpy as np,vtracer
from PIL import Image,ImageFilter
im=Image.open(sys.argv[1]).convert('RGB').filter(ImageFilter.GaussianBlur(2.2));a=np.asarray(im).astype(int);r,g=a[...,0],a[...,1]
o=np.zeros(a.shape,'uint8');W=g>118;R=(r>105)&(g<=118)&(r-g>75);o[R]=(227,6,19);o[W]=(255,255,255)
Image.fromarray(o).save('/tmp/claude-0/s/593694171505/scratchpad/q.png')
c=vtracer.Config(color_precision=6,filter_speckle=6,layer_difference=16,corner_threshold=60,mode='spline')
c.convert_file('/tmp/claude-0/s/593694171505/scratchpad/q.png',sys.argv[2])
s=open(sys.argv[2]).read();print(len(s)//1000,'КБ',s.count('<path'),set(re.findall(r'fill="(#\w+)"',s)));print(s[:250])
