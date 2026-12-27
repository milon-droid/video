import torch,torch.nn as nn,torch.nn.functional as F,numpy as np,sys
from PIL import Image
S='/tmp/claude-0/s/593694171505/scratchpad/'
class Net(nn.Module):
    def __init__(s,n=64,c=32):
        super().__init__();s.body=nn.ModuleList([nn.Conv2d(3,n,3,1,1),nn.PReLU(n)]+[m for _ in range(c) for m in(nn.Conv2d(n,n,3,1,1),nn.PReLU(n))]+[nn.Conv2d(n,48,3,1,1)])
    def forward(s,x):
        o=x
        for m in s.body:o=m(o)
        return F.pixel_shuffle(o,4)+F.interpolate(x,scale_factor=4,mode='nearest')
d=torch.load(S+'sr/x4v3.pth',map_location='cpu',weights_only=True);n=Net();n.load_state_dict(d.get('params',d));n.eval();torch.set_num_threads(4)
im=Image.open('brand/v3/src-final.png').convert('RGB').resize((1024,1024),Image.LANCZOS)
x=torch.from_numpy(np.asarray(im).copy()).permute(2,0,1)[None].float()/255
with torch.inference_mode(): y=n(x)[0].clamp(0,1).permute(1,2,0).numpy()
Image.fromarray((y*255).round().astype('uint8')).save(S+'up.png');print(y.shape)
