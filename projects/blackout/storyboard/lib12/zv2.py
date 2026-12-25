# Место голоса: чистый / FFmpeg / Pedalboard на репликах серии 2. python zv2.py <куда>
import sys,os,subprocess,numpy as np
from pedalboard import *; from pedalboard.io import AudioFile
O=sys.argv[1]; A='/home/user/video/projects/blackout/assets/vo/s2/'; R=48000
def ld(k):
    with AudioFile(A+k+'-fit.wav').resampled_to(R) as g: x=g.read(g.frames)[:1]
    return np.pad(x,((0,0),(0,int(R*1.2)))).astype('f4')
nz=lambda n,l,h,g: Pedalboard([HighpassFilter(l),LowpassFilter(h)])(np.random.default_rng(1).normal(0,1,(1,n)).astype('f4'),R)*g
def wr(n,x):
    x=x/np.abs(x).max()*.8
    with AudioFile(f'{O}/{n}.wav','w',R,1) as g: g.write(x.astype('f4'))
ring=lambda n:(np.sin(2*np.pi*4200*np.arange(n)/R)*np.linspace(0,1,n)*.03)[None].astype('f4')
L=[('al3','aecho=0.8:0.6:70|140|260:0.4|0.28|0.18',[HighpassFilter(130),Delay(.13,.25,.2),Reverb(room_size=.93,damping=.3,wet_level=.38,dry_level=.55)],0),
('b6','highpass=f=480,lowpass=f=2800,acompressor=threshold=-28dB:ratio=6,acrusher=bits=6:mix=0.4,volume=6dB',[HighpassFilter(480),LowpassFilter(2800),Compressor(-28,6),Distortion(15),Bitcrush(9)],(900,3000,.02)),
('m1','lowpass=f=1500,equalizer=f=260:t=q:w=1:g=5',[LowpassFilter(1500),PeakFilter(260,5,1),Reverb(room_size=.18,wet_level=.22,dry_level=.8)],0),
('cd','highpass=f=180,aecho=0.8:0.5:22|37:0.35|0.22',[HighpassFilter(180),Reverb(room_size=.28,damping=.2,wet_level=.26,dry_level=.75),PeakFilter(900,4,.9)],0),
('d4','lowpass=f=520,volume=4dB',[LowpassFilter(620),LowpassFilter(620),PeakFilter(170,6,.8),Reverb(room_size=.35,wet_level=.3,dry_level=.6)],0),
('a4','highpass=f=700,lowpass=f=3200,volume=6dB,alimiter=limit=0.5,aecho=0.8:0.5:180|340:0.3|0.2',[HighpassFilter(700),LowpassFilter(3200),Distortion(22),Delay(.19,.3,.28),Reverb(room_size=.7,wet_level=.18,dry_level=.8)],0),
('b3','lowpass=f=420,aecho=0.8:0.6:60:0.4',[LowpassFilter(480),Chorus(.4,.5,12,.2,.5),PitchShift(-1.5),Reverb(room_size=.8,damping=.8,wet_level=.45,dry_level=.5)],'r'),
('d1','aecho=0.8:0.7:300|620|980:0.45|0.28|0.16',[HighpassFilter(200),Delay(.42,.45,.38),Reverb(room_size=.98,damping=.6,wet_level=.22,dry_level=.8)],0)]
for i,(k,f,p,n) in enumerate(L,1):
    x=ld(k); wr(f'v{i}-0',x); subprocess.run(['ffmpeg','-v','error','-y','-i',f'{O}/v{i}-0.wav','-af',f,'-ar','48000',f'{O}/v{i}-a.wav'],check=True); y=Pedalboard(p)(x,R); y=y/np.abs(y).max()
    if n=='r': y=y*.8+ring(y.shape[1])
    elif n: y=y+nz(y.shape[1],*n)
    wr(f'v{i}-b',y)
print('звук ок')
