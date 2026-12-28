"""Убрать голос комментатора, оставить трибуны и удар. python3 -I tools/novoice.py вход.wav выход.wav [сила 0..1=1]
Модель UVR-MDX-NET-Inst_HQ_3 (ONNX, ~64 МБ, бесплатно): bash-строка загрузки —
curl -L -o /root/models/mdx-inst.onnx https://github.com/TRvlvr/model_repo/releases/download/all_public_uvr_models/UVR-MDX-NET-Inst_HQ_3.onnx"""
import sys, subprocess, numpy as np, torch, onnxruntime as ort
SR, N, HOP, DF, DT = 44100, 6144, 1024, 3072, 256
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,'f4').reshape(-1,2).T.copy()
def sep(x, m='/root/models/mdx-inst.onnx'):
    o = ort.SessionOptions(); o.intra_op_num_threads = 4; s = ort.InferenceSession(m, o, providers=['CPUExecutionProvider']); nm = s.get_inputs()[0].name
    w = torch.hann_window(N); size = HOP*(DT-1); trim = N//2; gen = size-2*trim; L = x.shape[1]
    y = np.zeros((2, L+2*size), 'f4'); acc = np.zeros(L+2*size, 'f4'); X = np.pad(x, ((0,0),(trim, 2*size))); st = gen//2
    win = np.hanning(gen+2)[1:-1].astype('f4')
    for i in range(-(gen//2), L, st):
        a = i+trim-trim; seg = np.zeros((2,size),'f4'); lo = max(0,a); src = X[:, lo:a+size]; seg[:, lo-a:lo-a+src.shape[1]] = src
        z = torch.stft(torch.from_numpy(seg), N, HOP, window=w, center=True, return_complex=True)
        r = torch.view_as_real(z).permute(0,3,1,2).reshape(1,4,N//2+1,DT)[:,:,:DF].numpy().copy(); r[:,:,:3] = 0
        q = torch.from_numpy(s.run(None,{nm:r})[0]); q = torch.cat([q, torch.zeros(1,4,N//2+1-DF,DT)],2).reshape(2,2,N//2+1,DT).permute(0,2,3,1).contiguous()
        t = torch.istft(torch.view_as_complex(q), N, HOP, window=w, center=True, length=size).numpy()[:, trim:-trim]*1.022
        b = max(0,-i); y[:, i+b:i+gen] += (t*win)[:, b:]; acc[i+b:i+gen] += win[b:]
    return y[:, :L]/np.maximum(acc[:L],1e-4)
if __name__ == '__main__':
    x = load(sys.argv[1]); k = float(sys.argv[3]) if len(sys.argv) > 3 else 1; y = sep(x); o = y*k+x*(1-k)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-ar','48000',sys.argv[2]],input=o.T.astype('f4').tobytes(),check=True)
    v = x-y; d = lambda a: 20*np.log10(np.sqrt((a**2).mean())+1e-9); print(sys.argv[1].split('/')[-1], 'всего %.1f дБ, без голоса %.1f, снятый голос %.1f' % (d(x), d(y), d(v)))
