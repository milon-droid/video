import sys,numpy as np,onnxruntime as ort,subprocess
s=ort.InferenceSession(sys.argv[1]);names=[i.name for i in s.get_inputs()]
def p(f):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,'f4').copy();x*=.1/max(1e-6,np.sqrt((x**2).mean()));x=np.clip(x,-1,1);st=np.zeros((2,1,128),'f4');c=np.zeros(64,'f4');r=[]
    for i in range(0,len(x)-512,512):
        o,st=s.run(None,{'input':np.concatenate([c,x[i:i+512]])[None],'state':st,'sr':np.array(16000,'int64')});r.append(o.item());c=x[i+448:i+512]
    return np.mean(np.array(r)>.5)*100
for c in sys.argv[4:]:
    try: print(c,'речь: было %d%%, стало %d%%'%(p(f'{sys.argv[2]}/{c}.wav'),p(f'{sys.argv[3]}/{c}.wav')))
    except Exception as e: print(c,'—',str(e)[:80])
