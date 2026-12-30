# латент → сетка .npz: dec.py A 380
import re; s=open('run.py').read(); exec(s[:s.index("out,oct_")])
C=yaml.safe_load(open('mv/config.yaml')); f=safe_open('mv/model.fp16.safetensors','pt'); K=list(f.keys()); D=torch.bfloat16
exec(s[s.index("def part"):s.index("M={n:")])
v=part('vae'); v.enable_flashvdm_decoder(adaptive_kv_selection=False,mc_algo='mc'); lat=torch.load(sys.argv[1]+'.pt')
with torch.inference_mode(): x=v((1/v.scale_factor*lat).to(D)); L('декодер'); o=v.latents2mesh(x,bounds=1.01,mc_level=0.0,num_chunks=20000,octree_resolution=int(sys.argv[2]),mc_algo='mc',enable_pbar=False)[0]
V,F=o.mesh_v,o.mesh_f; ok=~np.isnan(V).any(1); F=F[ok[F].all(1)]; u,i=np.unique(F,return_inverse=True); V,F=V[u],i.reshape(-1,3); np.savez_compressed(sys.argv[1]+'.npz',v=V.astype('f4'),f=F.astype('i4')); L('сетка',V.shape,F.shape,V.min(0),V.max(0))
