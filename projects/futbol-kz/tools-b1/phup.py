from up import *
from PIL import Image
P='/home/user/video/projects/futbol-kz/remotion2/public/img/';m=load();torch.set_num_threads(4)
for n in('bartram','fogpitch','valley'):
    im=Image.open(P+n+'.jpg').convert('RGB');k=min(1,520/im.height);im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS);r=Image.fromarray(run(m,np.asarray(im)));r.thumbnail((2400,1900));r.save(P+n+'-hq.jpg',quality=90);print(n,r.size,flush=True)
