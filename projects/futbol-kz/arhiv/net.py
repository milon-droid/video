import sys,time,os,torch
from diffusers import Flux2KleinPipeline as P
torch.set_num_threads(4);L=[l.split('|',2) for l in open(sys.argv[1]).read().strip().split('\n')];E=torch.load(sys.argv[2])
with torch.inference_mode():
    p=P.from_pretrained('k4',text_encoder=None,tokenizer=None,torch_dtype=torch.bfloat16)
    for a,s,t in L:
        if os.path.exists(a+'.png'): continue
        z=time.time();p(prompt_embeds=E[t],height=1024,width=576,num_inference_steps=4,guidance_scale=1.0,generator=torch.Generator().manual_seed(int(s))).images[0].save(a+'.png');print(a,round(time.time()-z),flush=True)
