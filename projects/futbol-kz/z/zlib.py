"""DSL для Z: сценарий z/<ID>.py → remotion2/src/z/<ID>.json (+ index.ts). Запуск: python3 z/zlib.py RN [RB …]
В сценарии: META=dict(acc='#..', bed='mk/738', bs=сек) и LN=[ dict(t='казахский текст, *акцент*', ru='…', s=[планы], i=[графика], gap=.12, vo=('ENx-3',speed,(w0,w1))|None, d=мин. длительность, snd=('файл.wav',dB)) ]
Время в планах и графике: 'префикс' слова этой реплики, 'префикс#2' — второе такое, число — секунды от начала реплики, None — начало; '+.3' к префиксу: 'сев+.3'
планы: v(клип, at, s0, x, y, z=(1.03,1.1), tr='l', r=1, hit=[(слово,.2)]), p(фото, at, [(x,y,h),…,'слово'…], cut=…, mid=[…]), sp(at, A, B), x(имя, at, …), c(цвет, at)
графика: n(число), T(текст), tag, img, bar, dots — at, to='слово'|'end'|'+k' (конец k-й следующей реплики)"""
import sys,os,re,json,glob
from PIL import Image
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PUB=f'{P}/remotion2/public/'
def _f(n,ext):
    for q in(n,f'img/{n}',f'rv/{n}',f'z/{n}'):
        for e in('',*ext):
            if os.path.isfile(PUB+q+e): return q+e
    raise SystemExit(f'НЕТ ФАЙЛА {n}')
v=lambda n,at=None,s0=0,x=50,y=42,**k:dict(k='v',n=n,at=at,s0=s0,x=x,y=y,**k)
p=lambda n,at=None,q=((.5,.45,1),(.5,.45,.88)),**k:dict(k='p',n=n,at=at,q=q,**k)
sp=lambda at,A,B,**k:dict(k='sp',at=at,s=[A,B],**k)
x=lambda n,at=None,tr=None,**k:dict(k='x',n=n,at=at,tr=tr,p=k)
c=lambda bg,at=None,**k:dict(k='c',bg=bg,at=at,**k)
n=lambda val,at=None,to='end',u='',s=420,**k:dict(k='n',v=val,at=at,to=to,u=u,s=s,**k)
T=lambda t,at=None,to='end',s=150,**k:dict(k='t',t=t,at=at,to=to,s=s,**k)
tag=lambda t,at=None,to='end',y=1200,**k:dict(k='tag',t=t,at=at,to=to,y=y,**k)
img=lambda q,at=None,to='end',w=700,y=600,**k:dict(k='img',n=q,at=at,to=to,w=w,y=y,**k)
bar=lambda r,at=None,to='end',**k:dict(k='bar',r=r,at=at,to=to,**k)
dots=lambda val,at=None,to='end',**k:dict(k='dots',v=val,at=at,to=to,**k)
CPS=14.2
def words(L):
    ws=L['t'].split();o=[];t=0
    if L.get('vo'):
        i,sp_,rg=(L['vo']+(None,))[:3] if len(L['vo'])<3 else L['vo'];W=json.load(open(PUB+'vo/words.json'))[i]['words'];a,b=rg or(0,len(W));W=W[a:b];st=max(0,W[0]['s']-.04)
        L['_vo']=[i,sp_,round(st,3),round(W[-1]['e']+.1,3)]
        raw=[w for w in ws if re.search(r'\w',w)]
        if len(raw)!=len(W): print('  ! слов',len(raw),'в голосе',len(W),i,[q['w'] for q in W])
        for k,q in enumerate(W): o.append(dict(w=raw[k] if k<len(raw) else q['w'],s=(q['s']-st)/sp_,e=(q['e']-st)/sp_))
    else:
        for w in ws:
            if not re.search(r'\w',w): t+=.12;continue
            m=len(re.sub(r'\W','',w));digits=len(re.findall(r'\d',w));d=max(.17,(m+1.2+digits*2.2)/CPS);o.append(dict(w=w,s=t,e=t+d-.03));t+=d+(.3 if re.search(r'[.!?]»?\*?$',w) else .13 if re.search(r'[,:;]\*?$',w) else 0)
    return o
def build(ID):
    g={};exec(open(f'{P}/z/{ID}.py').read(),{**globals()},g);LN,ME=g['LN'],g['META'];t=.1;SH=[];IT=[];caps=[];hide=[];ink=[];low=[];VO=[];SN=[];Lt=[];ru=[]
    for L in LN:
        W=words(L);D=max([L.get('d',0)]+[W[-1]['e'] if W else 0]);L['_a']=t;L['_w']=W;L['_e']=t+D;Lt.append((t,t+D+L.get('gap',.14)));t+=D+L.get('gap',.14)
    end=t+ME.get('tail',.5)
    for li,L in enumerate(LN):
        A=L['_a'];W=L['_w']
        def at(z,df=None):
            if z is None: return A if df is None else df
            if isinstance(z,(int,float)): return A+z
            if z=='end': return Lt[li][1]
            if re.fullmatch(r'\+\d+',z): return Lt[min(len(LN)-1,li+int(z[1:]))][1]
            m=re.fullmatch(r'(.*?)(?:#(\d+))?([+-]\d*\.\d+)?',z);k=int(m[2] or 1)
            for w in W:
                if re.sub(r'[^\w]','',w['w'].lower()).startswith(m[1].lower()):
                    k-=1
                    if not k: return A+w['s']-.04+float(m[3] or 0)
            raise SystemExit(f'{ID} реплика {li}: нет слова «{z}» в «{L["t"]}»')
        def fix(q,a):
            q=dict(q)
            if q['k']=='v': q['n']=_f(q['n'],('.mp4',));q['hit']=[[round(at(h),3),.2] if not isinstance(h,tuple) else [round(at(h[0]),3),h[1]] for h in q.get('hit',[])]
            if q['k']=='p':
                q['n']=_f(q['n'],('.jpg','.png','.webp'));q['w'],q['h']=Image.open(PUB+q['n']).size;K=[];cur=a
                if q.get('cut'): q['cut']=_f(q['cut'],('.png',))
                for z in q['q']:
                    if isinstance(z,(str,int,float)): cur=at(z);K and K.append([cur,*K[-1][1:4]]) ;continue
                    K.append([cur,*z[:3],*([1] if len(z)>3 else [])])
                q['q']=K;q['mid']=[itm(z) for z in q.get('mid',[])]
            if q['k']=='sp': q['s']=[fix(z,a) for z in q['s']]
            return q
        def itm(q):
            q=dict(q);q['a']=round(at(q.pop('at')),3);q['b']=round(at(q.pop('to')),3)
            if q['k']=='img': q['n']=_f(q['n'],('.png','.webp','.jpg'))
            if q['k']=='img' and q['n'].endswith('.svg'): pass
            return q
        for q in L.get('s',[]): a=at(q['at']);q=fix(q,a);q.pop('at');q['a']=round(a,3);SH.append(q)
        for q in L.get('i',[]): IT.append(itm(q))
        ew=[]
        G=[];cur=[]
        for w in W:
            z=dict(s=round(A+w['s'],3),e=round(A+w['e'],3),w=re.sub(r'[*«»"]','',w['w']));
            if '*' in w['w'] : z['x']=1
            if cur and (len(' '.join(q['w'] for q in cur)+z['w'])>21 or len(cur)>=4): G.append(cur);cur=[]
            cur.append(z)
            if re.search(r'[.,!?:;…]$',z['w']): z['w']=re.sub(r'[.,:;]$','',z['w']);G.append(cur);cur=[]
        if cur: G.append(cur)
        caps+=G
        for nm,arr in(('hide',hide),('ink',ink),('low',low)):
            if L.get(nm): z=L[nm];arr.append([round(A,3),round(Lt[li][1],3)] if z is True else [round(at(z[0]),3),round(at(z[1]),3)])
        if L.get('_vo'): VO.append(dict(t=round(A,3),v=L['_vo']))
        if L.get('snd'): SN.append(dict(t=round(at(L['snd'][2]) if len(L['snd'])>2 else A,3),f=L['snd'][0],db=L['snd'][1]))
        ru.append((A,L['t'].replace('*',''),L.get('ru','')))
    SH.sort(key=lambda q:q['a']);SH[0]['a']=0
    for i,q in enumerate(SH): # короткий клип: сдвиг начала назад, затем замедление (не ниже 0.5) — чтобы кадр не застывал
        need=(SH[i+1]['a'] if i+1<len(SH) else end)-q['a']+.06
        for z in[q]+(q.get('s') or []):
            if z['k']=='v':
                du=_dur(z['n']);r=z.get('r',1)
                if du<z.get('s0',0)+need*r: z['s0']=round(max(0,du-need*r),3)
                if du<z['s0']+need*r: z['r']=round(max(.38,(du-.02)/need),3);z['s0']=0
    for i,q in enumerate(SH): # точка камеры без конца → до конца плана
        e=SH[i+1]['a'] if i+1<len(SH) else end;q['d']=round(e-q['a'],3)
        for z in[q]+(q.get('s') or []):
            if z['k']=='p':
                K=z['q'];M=len(K)
                if M>1 and K[-1][0]<=K[-2][0]+1e-3:  # точки без своих слов — равномерно
                    j=M-1
                    while j>0 and K[j][0]<=K[0][0]+1e-3: j-=1
                    b=K[j][0]
                    for h in range(j+1,M): K[h][0]=round(b+(e-b)*(h-j)/(M-1-j),3)
                for h in K: h[0]=round(h[0],3)
    long=[(round(q['a'],1),round(q['d'],1),q['n'] if 'n' in q else q['k']) for q in SH if q['d']>3.6 and q['k']!='x']
    D=dict(id=ID,dur=round(end,2),acc=ME.get('acc','#ffd23f'),shots=SH,items=IT,caps=caps,hide=hide,ink=ink,low=low,vo=VO,snd=SN,bed=ME['bed'],bs=ME.get('bs',0),bdb=ME.get('bdb',0),sfx=ME.get('sfx',[]),lines=[[round(a,2),k,r] for a,k,r in ru])
    os.makedirs(f'{P}/remotion2/src/z',exist_ok=True);json.dump(D,open(f'{P}/remotion2/src/z/{ID}.json','w'),ensure_ascii=False,indent=0)
    ids=sorted(os.path.basename(f)[:-5] for f in glob.glob(f'{P}/remotion2/src/z/*.json'));open(f'{P}/remotion2/src/z/index.ts','w').write(''.join(f"import {i} from './{i}.json';\n" for i in ids)+'export const ZD: Record<string, any> = {'+', '.join(ids)+'};\n')
    miss=[(q.get('n'),q['a']) for q in SH if q['k']=='v' and _dur(q['n'])<q.get('s0',0)+q['d']*q.get('r',1)-.05]
    print(ID,'длина',D['dur'],'планов',len(SH),'средний',round(end/len(SH),2),'| висит:',long or 'нет','| клип короче плана:',miss or 'нет')
_c={}
def _dur(f):
    if f not in _c:
        import subprocess;_c[f]=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',PUB+f],capture_output=True,text=True).stdout or 0)
    return _c[f]
if __name__=='__main__':
    for i in sys.argv[1:]: build(i)
