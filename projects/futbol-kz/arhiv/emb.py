import sys,torch
from diffusers import Flux2KleinPipeline as P
torch.set_num_threads(4);L=[l.split('|',2) for l in open(sys.argv[1]).read().strip().split('\n')];u=list(dict.fromkeys(x[2] for x in L))
with torch.inference_mode():
    p=P.from_pretrained('k4',transformer=None,vae=None,torch_dtype=torch.bfloat16);torch.save({t:p.encode_prompt(prompt=t,max_sequence_length=256)[0] for t in u},sys.argv[2])
print('ok',len(u))
