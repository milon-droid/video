import struct,sys,numpy as np
from PIL import Image
S='/tmp/claude-0/s/539531042971/scratchpad/'
def gih(n):
    b=open(S+'kb/brushes/'+n,'rb').read(); p=0
    if n.endswith('gih'): p=b.index(b'\n')+1; p=b.index(b'\n',p)+1
    o=[]
    while p+28<=len(b):
        h,v,w,H,c,m,s=struct.unpack('>7I',b[p:p+28]); d=np.frombuffer(b[p+h:p+h+w*H*c],np.uint8)
        if d.size<w*H*c: break
        o.append(Image.fromarray(d.reshape(H,w)) if c==1 else Image.fromarray(d.reshape(H,w,4)).getchannel('A')); p+=h+w*H*c
    return o
if __name__=='__main__':
    N=['watercolor.gih','snow.gih','rock_pitted.gih','rock_light.gih','crackles.gbr','noise.gih','graphite_grain.gih','floor.gih','water_still.gih','mountains_distant.gih','impressionism_brush.gih','paint_splats.gih']
    o=Image.new('L',(1200,900))
    for i,n in enumerate(N):
        try:
            g=gih(n); print(n,len(g),g[0].size); o.paste(g[0].resize((290,290)),(i%4*300,i//4*300))
        except Exception as e: print(n,e)
    o.save(S+'g.png')
