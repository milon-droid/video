import subprocess,sys
R=sys.argv[1]
def cut(o,a,b,K,h,y0=0):
    w=int(h*9/16)//2*2;X=[max(0,min(1920-w,int(k*1920-w/2))) for k in K];n=len(X);st=(b-a)/(n-1)
    e=str(X[-1])
    for i in range(n-2,-1,-1):  # плавно между точками
        u=f'min(1,max(0,(t-{i*st:.3f})/{st:.3f}))';e=f'if(lt(t,{(i+1)*st:.3f}),{X[i]}+({X[i+1]-X[i]})*({u}*{u}*(3-2*{u})),{e})'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-t',str(b-a),'-i','seg/dast.mp4','-vf',f"crop={w}:{h}:'{e}':{y0},scale=720:1280:flags=lanczos,eq=brightness=0.05:contrast=1.12:gamma=1.18,unsharp=5:5:0.4",'-an','-c:v','libx264','-crf','15','-g','15','-pix_fmt','yuv420p',f'{R}/d-{o}.mp4'],check=True)
cut('da',7.05,9.95,[.70,.53,.53,.60],1000);cut('db',10.6,13.9,[.68,.64,.44,.45],870);cut('dc',25.0,30.6,[.60,.72,.67,.54,.57,.44],1000)
