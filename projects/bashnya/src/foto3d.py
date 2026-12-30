import sys,time; sys.path[:0]=['/tmp/claude-0/s/935394983640/scratchpad/big/h3/code']; sys.path.append('/tmp/claude-0/s/935394983640/scratchpad/big/h3/lib')
import types; pm=types.ModuleType('pymeshlab'); pm.MeshSet=object; sys.modules['pymeshlab']=pm
import torch,yaml,gc,numpy as np
from PIL import Image
from safetensors import safe_open
torch.set_num_threads(4); t0=time.time(); L=lambda *a:print(round(time.time()-t0),*a,flush=True)
from hy3dgen.shapegen.pipelines import instantiate_from_config, Hunyuan3DDiTFlowMatchingPipeline as P
from hy3dgen.shapegen.models.autoencoders import volume_decoders
steps=int(sys.argv[1]); J=sys.argv[2:]; 
C=yaml.safe_load(open('mv/config.yaml')); f=safe_open('mv/model.fp16.safetensors','pt'); K=list(f.keys()); D=torch.bfloat16
def part(n):
    with torch.device('meta'): pass
    torch.set_default_dtype(D); m=instantiate_from_config(C[n]); torch.set_default_dtype(torch.float32); sd={k[len(n)+1:]:f.get_tensor(k).to(D) for k in K if k.startswith(n+'.')}; r=m.load_state_dict(sd,strict=False); L(n,'загружено',len(sd),'нет',len(r.missing_keys)); return m.to(D).eval()
M={n:part(n) for n in ('conditioner','model','vae')}; gc.collect()
p=P(vae=M['vae'],model=M['model'],scheduler=instantiate_from_config(C['scheduler']),conditioner=M['conditioner'],image_processor=instantiate_from_config(C['image_processor']),device='cpu',dtype=D)
L('считаю')
with torch.inference_mode():
    for j in J:
        n,seed=j.split(':'); im={k:Image.open(f'{n}_{k}.png').convert('RGBA') for k in ('front','left')}
        lat=p(image=im,num_inference_steps=steps,generator=torch.manual_seed(int(seed)),output_type='latent',enable_pbar=True); torch.save(lat,n+'.pt'); L(n,'форма готова')
