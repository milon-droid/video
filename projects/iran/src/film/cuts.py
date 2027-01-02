"""Вертикальные нарезки из голоса фильма -> src/film/cuts/<имя>.js/.json + assets/vo/cut_<имя>.wav
~/.venvs/qwentts/bin/python src/film/cuts.py   Куски: (реплика, с какого слова, по какое слово, пауза после). Слова — по счёту с 0."""
import json,os,numpy as np,soundfile as sf
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));SR=24000;T=json.load(open(R+'/src/film/tl.json'));V,sr=sf.read(R+'/assets/vo/film.wav');assert sr==SR
CUTS={
 # имя: (крючок-титр поверх первого плана, музыка, с какой секунды, реплики)
 'mine':(['A $1,500 mine','vs a US warship'],'Impact_Prelude',20,['m4','m5',('m6',0,None),'m7','z1','z2',('z4',0,None)]),
 'coup':(['The coup the CIA','admitted 60 years later'],'Hitman',0,['n2','o5','o6',('n3',0,None),'n4','n6','n7','n8']),
 'virus':(['The virus that','broke uranium machines'],'Hitman',60,['u2','u3','u6','u7']),
 'reactor':(['America supplied','Iran’s first reactor'],'Echoes_of_Time_v2',100,[('r1',2,None),'r2','r3','r6','p6','p7']),
 'shred':(['They rebuilt','secret files by hand'],'Dark_Walk',16,[('s1',2,None),'s3','s4','s5','s6','s7']),
 'uranium':(['440 kg of uranium,','unaccounted for'],'Lightless_Dawn',170,['f4','f5','f7']),
}
os.makedirs(R+'/src/film/cuts',exist_ok=True)
for name,(hook,mus,ss,ls) in CUTS.items():
    t=.12;out=[np.zeros(int(t*SR))];L={};W=[];caps=[]
    for x in ls:
        k,a,b=x if isinstance(x,tuple) else (x,0,None);w=[q for q in T['W'] if q['l']==k];w=w[a:b];l=T['L'][k]
        s=l['a'] if a==0 else w[0]['t0']-.06;e=l['b'];y=V[int(s*SR):int(e*SR)].copy();n=int(.02*SR);y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n)
        d=len(y)/SR;L[k]={'a':round(t,3),'b':round(t+d,3)};ws=[{**q,'t0':round(q['t0']-s+t,3),'t1':round(q['t1']-s+t,3)} for q in w];W+=ws
        # субтитр: 2–4 слова, до 20 знаков, рвём на знаках
        g=[];cs=[]
        for i,q in enumerate(ws):
            g.append({'w':q['w'],'t0':q['t0']});nx=ws[i+1]['w'] if i+1<len(ws) else ''
            if q['w'][-1] in '.,:;?!' and (len(g)>1 or q['w'][-1]!=',') or sum(len(z['w'])+1 for z in g)+len(nx)>21:cs.append(g);g=[]
        if g:cs.append(g)
        for i,g in enumerate(cs):caps.append({'w':g,'a':round(g[0]['t0']-.05,3),'b':round(cs[i+1][0]['t0']-.05 if i+1<len(cs) else t+d+.16,3)})
        out+=[y,np.zeros(int(.2*SR))];t+=d+.2
    t+=.25;dur=round(round(t*30)/30,3);D={'cut':name,'hook':hook,'dur':dur,'L':L,'W':W,'caps':caps};J=json.dumps(D,ensure_ascii=False)
    sf.write(f'{R}/assets/vo/cut_{name}.wav',np.concatenate(out),SR);open(f'{R}/src/film/cuts/{name}.js','w').write('const TL='+J);open(f'{R}/src/film/cuts/{name}.json','w').write(J)
    json.dump([[next(iter(L)),mus,ss,.055]],open(f'{R}/src/film/cuts/{name}_music.json','w'));print(name,dur,'с')
