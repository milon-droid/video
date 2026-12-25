# Установка: pip install diffusers transformers accelerate vtracer; модель 16 ГБ: huggingface_hub.snapshot_download("black-forest-labs/FLUX.2-klein-4B", local_dir="k4"). 512 px ≈ 28 с.
"""FLUX.2 klein 4B (Apache 2.0) на процессоре, bf16/AMX. python3 gt.py список.txt размер [шаги]; строка: имя|seed|промпт. Сначала текст, потом сеть — иначе не хватит памяти."""
import sys,time,gc,torch
from diffusers import Flux2KleinPipeline as P
torch.set_num_threads(4);D='k4';B=torch.bfloat16;L=[l.split('|',2) for l in open(sys.argv[1]).read().strip().split('\n')];Wd,Hg=(map(int,sys.argv[2].split("x")) if "x" in sys.argv[2] else [int(sys.argv[2])]*2);n=int(sys.argv[3]) if len(sys.argv)>3 else 4
with torch.inference_mode():
    t=time.time();p=P.from_pretrained(D,transformer=None,vae=None,torch_dtype=B);E=[p.encode_prompt(prompt=x[2],max_sequence_length=256)[0] for x in L];print('текст',round(time.time()-t),flush=True);del p;gc.collect()
    p=P.from_pretrained(D,text_encoder=None,tokenizer=None,torch_dtype=B)
    for (a,s,_),e in zip(L,E):
        t=time.time();p(prompt_embeds=e,height=Hg,width=Wd,num_inference_steps=n,guidance_scale=1.0,generator=torch.Generator().manual_seed(int(s))).images[0].save(a+'.png');print(a,round(time.time()-t),flush=True)
