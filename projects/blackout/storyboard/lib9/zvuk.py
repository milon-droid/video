import sys,numpy as np; from pedalboard import *; from pedalboard.io import AudioFile
src=sys.argv[1]
with AudioFile(src) as f: r=48000; x=f.resampled_to(r).read(f.frames*4)
x=x[:1]; x=np.pad(x,((0,0),(0,int(r*1.2)))); x/=abs(x).max()/.7; t=np.arange(x.shape[1])/r; g=np.random.default_rng(1)
nz=g.normal(0,1,x.shape); L=lambda a,*p: Pedalboard(list(p))(a.astype('f4'),r)
o={'0-chistyi':x,
 '1-raciya':L(x,HighpassFilter(500),LowpassFilter(2600),Compressor(-28,6),Distortion(17),Bitcrush(9),Gain(-9))+L(nz,HighpassFilter(900),LowpassFilter(3000))*.012*(t<t[-1]-1),
 '2-tunnel':L(x,HighpassFilter(140),Delay(.11,.28,.25),Reverb(room_size=.92,damping=.35,wet_level=.42,dry_level=.5)),
 '3-za-dveryu':L(x,LowpassFilter(420),LowpassFilter(700),Reverb(room_size=.35,wet_level=.2,dry_level=.8),Gain(7)),
 '4-lampovoe-radio':L(x*(1+.12*np.sin(2*np.pi*.7*t)),HighpassFilter(300),LowpassFilter(3400),Distortion(12),PeakFilter(1200,6,1.2),Gain(-8))+L(nz,LowpassFilter(5000),HighpassFilter(200))*.02+.012*np.sin(2*np.pi*100*t)+.03*np.sin(2*np.pi*(900+500*np.sin(2*np.pi*.23*t))*t/6)*(np.sin(2*np.pi*.31*t)>.8)}
for k,a in o.items():
    a=np.nan_to_num(a); a=a/abs(a).max()*.8
    with AudioFile(f'snd/pb-{k}.wav','w',r,1) as f: f.write(a.astype('f4'))
print(list(o),t[-1])
