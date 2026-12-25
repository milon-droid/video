# ролик из кусков с заплатками: python3 scripts/skleyka.py R3 → render/kto-vyklyuchil-*.mp4. Куски sv3-R3-a-b.mp4, заплатки sv3p-R3-a-b.mp4 (главнее)
import glob,re,subprocess,sys; V=sys.argv[1]; R='/home/user/video/projects/blackout/'; f=lambda g:sorted((int(m[1]),int(m[2]),p) for p in glob.glob(R+'render/'+g) if (m:=re.search(r'-(\d+)-(\d+)\.mp4',p)))
B,P=(f('sv4-*'),f('sv4p-*')) if V=='M4' else (f(f'sv3-{V}-*'),f(f'sv3p-{V}-*')); N=max(b for _,b,_ in B)+1; own=[None]*N
for L in(B,P):
    for a,b,p in L:
        for i in range(a,min(b+1,N)): own[i]=(p,a)
assert None not in own; S=[]; i=0
while i<N:
    j=i
    while j<N and own[j]==own[i]: j+=1
    S.append((own[i][0],i-own[i][1],j-own[i][1])); i=j
I=sum((['-i',p] for p,_,_ in S),[]); fl=''.join(f'[{k}:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{k}];' for k,(_,a,b) in enumerate(S))+''.join(f'[v{k}]' for k in range(len(S)))+f'concat=n={len(S)}:v=1:a=0,format=yuv420p[v]'; O=R+'render/kto-vyklyuchil-'+{'R3':'risovka','M4':'vse-3d'}.get(V,'3d')+'.mp4'
subprocess.run(['ffmpeg','-nostdin','-v','error','-y',*I,'-i',R+f"out/{'sv4' if V=='M4' else 'sv3'}-m.wav",'-filter_complex',fl,'-map','[v]','-map',f'{len(S)}:a','-r','30','-c:v','libx264','-crf','20','-color_range','tv','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',O],check=True)
print(len(S),'кусков',N,'кадров',O); print(subprocess.run(f"ffmpeg -hide_banner -nostdin -i {O} -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|Peak):|Duration|frame='|tail -4",shell=True,capture_output=True,text=True).stdout)
