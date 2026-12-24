# up.py: улучшение кадров (Real-ESRGAN general x4v3, вход уменьшен до h, выход → 960 по высоте)
import torch,torch.nn as nn,numpy as np,subprocess,sys,time
class N(nn.Module):
    def __init__(s):
        super().__init__();b=[nn.Conv2d(3,64,3,1,1),nn.PReLU(64)]
        for _ in range(32): b+=[nn.Conv2d(64,64,3,1,1),nn.PReLU(64)]
        b+=[nn.Conv2d(64,48,3,1,1)];s.body=nn.ModuleList(b);s.up=nn.PixelShuffle(4)
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return s.up(o)+nn.functional.interpolate(x,scale_factor=4,mode='nearest')
def load():
    m=N();d=torch.load('gen.pth',map_location='cpu',weights_only=True);m.load_state_dict(d.get('params',d));return m.eval().to(memory_format=torch.channels_last)
def frames(f,ss,t,vf,w,h):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(t),'-i',f,'-vf',vf,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    return np.frombuffer(r,np.uint8).reshape(-1,h,w,3)
@torch.inference_mode()
def run(m,a):
    x=torch.from_numpy(a.copy()).permute(2,0,1)[None].float().div(255).to(memory_format=torch.channels_last)
    return (m(x)[0].clamp(0,1).permute(1,2,0).numpy()*255).astype(np.uint8)
if __name__=='__main__':
    from PIL import Image
    torch.set_num_threads(4);m=load();o=[]
    for f,ss,c in(('trailerHQ.mp4',66.3,'684:506:18:3'),('trailerHQ.mp4',71.6,'684:506:18:3'),('arsenal.mp4',1030.6,'704:520:8:28')):
        a=frames(f,ss,.05,f'crop={c},scale=432:320:flags=area',432,320)[0];t=time.time();b=run(m,a);print(round(time.time()-t,2),'с')
        l=frames(f,ss,.05,f'crop={c},scale=864:640:flags=lanczos',864,640)[0];o.append(np.hstack([l,np.array(Image.fromarray(b).resize((864,640),Image.LANCZOS))]))
    Image.fromarray(np.vstack(o)).save('upt.jpg',quality=88)
