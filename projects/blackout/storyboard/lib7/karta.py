# OpenStreetMap → картинки в стиле серии. python3 karta.py <папка json> <out dir>  (html → jpg делает snap.cjs)
import json,sys,math,heapq,html
from collections import defaultdict
D,O=sys.argv[1:3]; L=lambda f:json.load(open(f'{D}/{f}.json'))['elements']
LA,LO=43.2594,76.9474; KX=111320*math.cos(math.radians(LA)); m=lambda p:((p['lon']-LO)*KX,-(p['lat']-LA)*110950)
B=L('bld');R=L('rd');P=L('pts');G=L('oth');BIG=L('big')
SH={'Абылай Хан даңғылы':'Абылай хана','Назарбаев даңғылы':'Назарбаева','Панфилов көшесі':'Панфилова','Қонаев көшесі':'Кунаева','Төле би көшесі':'Толе би','Мұқағали Мақатаев көшесі':'Макатаева','Әйтеке Би көшесі':'Айтеке би','Жібек Жолы даңғылы':'Жибек Жолы (Арбат)','Бөгенбай Батыр көшесі':'Богенбай батыра','Мұқан Төлебаев көшесі':'Тулебаева','Достық даңғылы':'Достык','Гоголь көшесі':'Гоголя','Қазыбек Би көшесі':'Казыбек би','Қазыбек би көшесі':'Казыбек би'}
road=[r for r in R if r['tags']['highway'] in('primary','secondary','tertiary','residential','pedestrian','living_street')]
nod=lambda p:(round(p['lat'],6),round(p['lon'],6))
pts=lambda n:[nod(p) for r in R if r['tags'].get('name')==n for p in r['geometry']]
def cross(a,b):
    A,Bb=pts(a),pts(b); return min(((x[0]-y[0])**2+(x[1]-y[1])**2,x) for x in A for y in Bb)[1]
g=defaultdict(dict)
for r in R:
    if r['tags']['highway'] in('service','steps','cycleway','corridor'): continue
    q=[nod(p) for p in r['geometry']]; w=1 if r['tags']['highway']!='footway' else 1.6
    for a,b in zip(q,q[1:]): d=math.hypot((a[0]-b[0])*110950,(a[1]-b[1])*KX)*w; g[a][b]=g[b][a]=d
def path(a,b):
    q=[(0,a)];s={a:0};p={}
    while q:
        d,u=heapq.heappop(q)
        if u==b: break
        if d>s[u]: continue
        for v,w in g[u].items():
            if d+w<s.get(v,1e9): s[v]=d+w;p[v]=u;heapq.heappush(q,(d+w,v))
    r=[b]
    while r[-1]!=a: r.append(p[r[-1]])
    return r[::-1]
C=[cross('Назарбаев даңғылы','Төле би көшесі'),cross('Назарбаев даңғылы','Әйтеке Би көшесі'),cross('Мұқан Төлебаев көшесі','Әйтеке Би көшесі'),cross('Назарбаев даңғылы','Жібек Жолы даңғылы')]
W=lambda p:m({'lat':p[0],'lon':p[1]}); leg=[path(a,b) for a,b in zip(C,C[1:])]
dl=lambda q:sum(math.dist(W(a),W(b)) for a,b in zip(q,q[1:])); LEN=[round(dl(q)) for q in leg]; print('маршрут, м',LEN,sum(LEN))
INK='#07080d'; d=lambda q,z=False:'M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in q)+('Z' if z else '')
def T(x,y,s,t,c='#f4efe4',a='middle',r=0,halo='#10152a'): return f'<text transform="translate({x:.1f},{y:.1f}) rotate({r:.1f})" font-size="{s}" fill="{c}" text-anchor="{a}" stroke="{halo}" stroke-width="{s*.22:.1f}" paint-order="stroke" stroke-linejoin="round">{html.escape(t)}</text>'
def lab(rs,view,s,c='#aebbe4'):
    o=[];done=set(); x0,y0,x1,y1=view
    for r in sorted(rs,key=lambda r:-len(r['geometry'])):
        n=SH.get(r['tags'].get('name'))
        if not n or n in done: continue
        q=[m(p) for p in r['geometry']]; best=max(zip(q,q[1:]),key=lambda e:math.dist(*e) if all(x0+90<p[0]<x1-90 and y0+60<p[1]<y1-60 for p in e) else 0); a,b=best
        if not all(x0+90<p[0]<x1-90 and y0+60<p[1]<y1-60 for p in best): continue
        an=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0])); an=an-180 if an>90 else an+180 if an<-90 else an; done.add(n); o.append(T((a[0]+b[0])/2,(a[1]+b[1])/2+s*.35,s,n,c,r=an))
    return ''.join(o)
def svg(n,w,h,vb,body,css=''): open(f'{O}/{n}.html','w').write(f'<!doctype html><meta charset=utf-8><style>@font-face{{font-family:M;src:url(file:///home/user/video/fonts/Inter-Bold.otf)}}body{{margin:0;background:#141a30}}svg{{display:block;font-family:M}}{css}</style><svg width="{w}" height="{h}" viewBox="{vb}">{body}</svg>')
WD={'primary':20,'secondary':17,'tertiary':12,'residential':9,'pedestrian':13,'living_street':7}
def base(rs=road,col='#3a4468'):
    o=[f'<path d="{d([m(p) for p in e["geometry"]],True)}" fill="#1d3a38"/>' for e in G if e.get('geometry')]
    o+=[f'<path d="{d([m(p) for p in r["geometry"]])}" fill="none" stroke="{"#5a4a6a" if r["tags"]["highway"]=="pedestrian" else col}" stroke-width="{WD.get(r["tags"]["highway"],12)}" stroke-linecap="round" stroke-linejoin="round"/>' for r in rs]
    return ''.join(o)
bl=lambda:''.join(f'<path d="{d([m(p) for p in b["geometry"]],True)}" fill="#28315a" stroke="{INK}" stroke-width="1.6"/>' for b in B)
pin=lambda p,t,c='#ffc44d',dx=0,dy=-26,s=30,a='middle':f'<circle cx="{W(p)[0]:.1f}" cy="{W(p)[1]:.1f}" r="13" fill="{c}" stroke="{INK}" stroke-width="4"/>'+T(W(p)[0]+dx,W(p)[1]+dy,s,t,c,a)
# 1 маршрут
rt=''.join(f'<path d="{d([W(p) for p in q])}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>' for q in leg for c,w in((INK,17),('#ff9a3a',10)))
V=(-760,-470,760,430)
svg('m1',1620,960,f'{V[0]} {V[1]} {V[2]-V[0]} {V[3]-V[1]}',base()+bl()+rt+lab(road,V,21)+pin(C[0],'затор',dx=30,dy=10,a='start')+pin(C[2],'«Арасан», 20:43',dx=30,dy=34,a='start')+pin(C[3],'Арбат',dy=-24)+T(-740,-425,30,f'Весь путь {sum(LEN)} м: шагом {round(sum(LEN)/80)} минут, бегом {round(sum(LEN)/190)}','#fff','start'))
# 2 район в объёме
th=math.radians(-32);ct,st=math.cos(th),math.sin(th); iso=lambda x,y,z=0:((x*ct-y*st),(x*st+y*ct)*.52-z*1.25)
def H(b):
    t=b['tags']
    try: return float(t.get('height','').split()[0])
    except Exception: pass
    try: return float(t['building:levels'])*3.2+1
    except Exception: return 6
o=[f'<path d="{d([iso(*m(p)) for p in r["geometry"]])}" fill="none" stroke="#3a4468" stroke-width="{WD.get(r["tags"]["highway"],10)*.8}" stroke-linecap="round"/>' for r in road]
o+=[f'<path d="{d([iso(*W(p)) for p in q])}" fill="none" stroke="#ff9a3a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' for q in leg]
mix=lambda a,b,k:'#'+''.join(f'{round(int(a[i:i+2],16)*(1-k)+int(b[i:i+2],16)*k):02x}' for i in(1,3,5))
def house(q,h,ars=False):
    s='';area=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(q,q[1:]+q[:1])); q=q if area>0 else q[::-1]
    for a,b in sorted(zip(q,q[1:]+q[:1]),key=lambda e:iso(*e[0])[1]+iso(*e[1])[1]):
        A,Bb=iso(*a),iso(*b)
        if A[0]<=Bb[0]: continue
        n=math.atan2(b[1]-a[1],b[0]-a[0])-math.pi/2; k=max(0,math.cos(n-math.radians(142))); c=mix('#1a2144','#6a4a30' if ars else '#5c74b8',.12+.8*k); s+=f'<path d="{d([iso(*a),iso(*b),iso(*b,h),iso(*a,h)],True)}" fill="{c}" stroke="{INK}" stroke-width="1.3" stroke-linejoin="round"/>'
        w=math.dist(a,b)
        if w>9:
            for f in range(1,int(h/3.2)): z=f*3.2-.6; s+=f'<path d="{d([iso(a[0]+(b[0]-a[0])*.04,a[1]+(b[1]-a[1])*.04,z),iso(a[0]+(b[0]-a[0])*.96,a[1]+(b[1]-a[1])*.96,z)])}" stroke="#0d1228" stroke-width="1.5" stroke-dasharray="2.6 3" fill="none" opacity=".75"/>'
    return s+f'<path d="{d([iso(*p,h) for p in q],True)}" fill="{"#c8873a" if ars else "#46568e"}" stroke="{INK}" stroke-width="1.6" stroke-linejoin="round"/>'
it=[]
for b in B:
    q=[m(p) for p in b['geometry']][:-1]
    if len(q)<3: continue
    cx=sum(p[0] for p in q)/len(q);cy=sum(p[1] for p in q)/len(q); it.append((cx*st+cy*ct,house(q,H(b),'Арасан' in b['tags'].get('name',''))))
for p in P:
    if p['tags'].get('natural')=='tree': x,y=m(p); X_,Y_=iso(x,y); it.append((x*st+y*ct,f'<path d="M{X_:.1f},{Y_:.1f}v-9" stroke="{INK}" stroke-width="2"/><circle cx="{X_:.1f}" cy="{Y_-12:.1f}" r="5" fill="#2c4a48" stroke="{INK}"/>'))
o+=[s for _,s in sorted(it,key=lambda t:t[0])]; c2=iso(*W(C[2]),20)
svg('m2',1620,960,'-560 -340 1120 664',''.join(o)+T(c2[0]+60,c2[1]-75,26,'«Арасан»','#ffc44d')+f'<path d="M{c2[0]+60},{c2[1]-66}L{c2[0]+40},{c2[1]-24}" stroke="#ffc44d" stroke-width="4"/>')
# 3 звук от взрыва
S=(43.2383743,76.9241807); sx,sy=W(S); hero=W(C[2]); dist=math.dist((sx,sy),hero); print('до стадиона',round(dist))
ex=''.join(f'<circle cx="{sx:.0f}" cy="{sy:.0f}" r="{343*i}" fill="none" stroke="{"#ff8a3a" if i<9 else "#ffc44d"}" stroke-width="{11 if i==9 else 6}" opacity="{1-.06*i if i<9 else 1:.2f}"/>'+T(sx+343*i*math.cos(-.25),sy+343*i*math.sin(-.25)+20,62,f'{i} с','#ffd9a0') for i in range(1,10))
svg('m3',1620,960,'-3950 -620 5700 3378',base(BIG)+f'<g>{ex}</g><circle cx="{sx:.0f}" cy="{sy:.0f}" r="90" fill="#ff6a2a" stroke="{INK}" stroke-width="16"/>'+T(sx,sy+190,84,'Центральный стадион','#ff9a5a')+f'<circle cx="{hero[0]:.0f}" cy="{hero[1]:.0f}" r="48" fill="#ffc44d" stroke="{INK}" stroke-width="12"/>'+T(hero[0]-80,hero[1]-70,84,'герои','#ffc44d'))
# 4 угол по предметам
cx,cy=W(C[2]); V=(cx-150,cy-89,cx+150,cy+89); IC={'tree':('#4c8a6a','деревья'),'street_lamp':('#ffe28a','фонари'),'bench':('#c8874a','скамейки'),'crossing':('#ffffff','переходы'),'traffic_signals':('#ff5a5a','светофоры'),'bus_stop':('#6ab0ff','остановки'),'waste_basket':('#9aa4bc','урны')}
cnt=defaultdict(int); o=''
for p in P:
    k=next((p['tags'][z] for z in('natural','highway','amenity') if p['tags'].get(z) in IC),None)
    if not k: continue
    x,y=m(p)
    if V[0]<x<V[2] and V[1]<y<V[3]: cnt[k]+=1; o+=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{3.4 if k=="tree" else 2.5}" fill="{IC[k][0]}" stroke="{INK}" stroke-width=".8"/>'
foot=''.join(f'<path d="{d([m(p) for p in r["geometry"]])}" fill="none" stroke="#4a557e" stroke-width="2.4"/>' for r in R if r['tags']['highway']=='footway')
nm=''.join(T(sum(m(p)[0] for p in b['geometry'])/len(b['geometry']),sum(m(p)[1] for p in b['geometry'])/len(b['geometry']),5,(b['tags'].get('addr:housenumber','')+(' · '+b['tags']['building:levels']+' эт.' if 'building:levels' in b['tags'] else '')).strip(' ·'),'#c8d2f0') for b in B)
lg=''.join(f'<circle cx="{V[0]+9}" cy="{V[1]+11+i*8.6}" r="2.8" fill="{IC[k][0]}" stroke="{INK}" stroke-width=".7"/>'+T(V[0]+15,V[1]+13+i*8.6,5.8,f'{IC[k][1]}: {cnt[k]}','#fff','start') for i,k in enumerate(sorted(cnt,key=lambda k:-cnt[k])))
svg('m4',1620,960,f'{V[0]} {V[1]} 300 178',base()+foot+bl()+o+nm+lab(road,(V[0]-80,V[1]-50,V[2]+80,V[3]+50),7)+f'<rect x="{V[0]+3}" y="{V[1]+3}" width="62" height="{len(cnt)*8.6+6}" rx="3" fill="#0b0e1a" opacity=".9"/>'+lg)
print(dict(cnt))
# 5 запрос: где ночью укрыться
Q=[('cafe','кафе','#ffc44d'),('pharmacy','аптеки','#5ae0a0'),('hospital','больницы','#ff5a5a'),('school','школы','#6ab0ff'),('bank','банки','#c89aff')]; V=(-760,-470,760,430); o='';lg=''
for i,(k,n,c) in enumerate(Q):
    e=[p for p in P if p['tags'].get('amenity')==k]; e2=[b for b in B if b['tags'].get('amenity')==k]; xy=[m(p) for p in e]+[m(b['geometry'][0]) for b in e2]; xy=[q for q in xy if V[0]<q[0]<V[2] and V[1]<q[1]<V[3]]
    if not xy: continue
    o+=''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="9" fill="{c}" stroke="{INK}" stroke-width="3"/>' for x,y in xy); y=-430+len(lg.split('<circle'))*40-40; lg+=f'<circle cx="-732" cy="{y}" r="12" fill="{c}" stroke="{INK}" stroke-width="3"/>'+T(-708,y+10,28,f'{n}: {len(xy)}','#fff','start')
svg('m5',1620,960,f'{V[0]} {V[1]} 1520 900',base()+bl()+o+pin(C[2],'герои','#ff9a3a')+f'<rect x="-756" y="-462" width="230" height="{lg.count("<circle")*40+16}" rx="12" fill="#0b0e1a" opacity=".9"/>'+lg)
# 6 вид глазами: стоим на Тулебаева, смотрим на север к Арбату
q=leg[2]; a=W(q[0]); b=W(q[min(len(q)-1,8)]); yaw=math.atan2(b[0]-a[0],-(b[1]-a[1])); cam=(a[0]-math.sin(yaw)*14,a[1]+math.cos(yaw)*14,1.7); F_=820; NEAR=1.2
def vw(x,y): dx,dy=x-cam[0],-(y-cam[1]); return dx*math.cos(yaw)-dy*math.sin(yaw),dx*math.sin(yaw)+dy*math.cos(yaw)
def pr(X,Z,h): return 810+F_*X/Z,560-F_*(h-1.7)/Z
def seg(A,Bb):
    if A[1]<NEAR and Bb[1]<NEAR: return None
    f=lambda u,v:(u[0]+(v[0]-u[0])*(NEAR-u[1])/(v[1]-u[1]),NEAR); return (f(Bb,A) if A[1]<NEAR else A),(f(A,Bb) if Bb[1]<NEAR else Bb)
S6=[]
for b in B:
    q=[m(p) for p in b['geometry']]; h=H(b); ars='Арасан' in b['tags'].get('name','')
    for u,v in zip(q,q[1:]):
        s=seg(vw(*u),vw(*v))
        if not s: continue
        A,Bb=s; z=(A[1]+Bb[1])/2
        if z>520: continue
        w=math.dist(A,Bb); n=abs(math.cos(math.atan2(v[1]-u[1],v[0]-u[0])-.6)); fog=min(.8,z/520); c=mix(mix('#2a3460','#8a6a50' if ars else '#7484bc',.15+.6*n),'#27335e',fog); g_=f'<path d="{d([pr(*A,0),pr(*Bb,0),pr(*Bb,h),pr(*A,h)],True)}" fill="{c}" stroke="{INK}" stroke-width="{max(.6,4-z/60):.1f}" stroke-linejoin="round"/>'
        if z<260 and w>5:
            for f in range(int((h-1)/3.2)):
                for i in range(int(w/3.4)):
                    p=lambda k:(A[0]+(Bb[0]-A[0])*k,A[1]+(Bb[1]-A[1])*k); k0=(i+.25)*3.4/w;k1=(i+.75)*3.4/w
                    if k1<1: P0,P1=p(k0),p(k1); g_+=f'<path d="{d([pr(*P0,f*3.2+1.2),pr(*P1,f*3.2+1.2),pr(*P1,f*3.2+2.8),pr(*P0,f*3.2+2.8)],True)}" fill="{mix("#0c1126","#27335e",fog)}"/>'
        S6.append((z,g_))
for p in P:
    if p['tags'].get('natural')=='tree' or p['tags'].get('highway')=='street_lamp':
        X_,Z=vw(*m(p))
        if 3<Z<260: x,y=pr(X_,Z,0); k=F_/Z; lamp=p['tags'].get('highway'); S6.append((Z,(f'<path d="M{x:.1f},{y:.1f}v{-7*k:.1f}h{1.2*k:.1f}" fill="none" stroke="{INK}" stroke-width="{max(1,.16*k):.1f}"/>' if lamp else f'<path d="M{x:.1f},{y:.1f}v{-4*k:.1f}m0,{1.6*k:.1f}l{1.3*k:.1f},{-2.6*k:.1f}m{-1.3*k:.1f},{2*k:.1f}l{-1.4*k:.1f},{-2.7*k:.1f}m{1.4*k:.1f},{1.6*k:.1f}l{.5*k:.1f},{-3*k:.1f}" fill="none" stroke="{INK}" stroke-width="{max(1,.17*k):.1f}" stroke-linecap="round"/>')))
gr=''
for r in road:
    w=WD[r['tags']['highway']]*.42; q=[m(p) for p in r['geometry']]
    for u,v in zip(q,q[1:]):
        L_=math.dist(u,v) or 1; nx,ny=-(v[1]-u[1])/L_*w,(v[0]-u[0])/L_*w; e=1.5; ux,uy=(v[0]-u[0])/L_*e,(v[1]-u[1])/L_*e
        l=seg(vw(u[0]+nx-ux,u[1]+ny-uy),vw(v[0]+nx+ux,v[1]+ny+uy)); r_=seg(vw(u[0]-nx-ux,u[1]-ny-uy),vw(v[0]-nx+ux,v[1]-ny+uy))
        if l and r_: gr+=f'<path d="{d([pr(*l[0],0),pr(*l[1],0),pr(*r_[1],0),pr(*r_[0],0)],True)}" fill="#2a2f42"/>'
S6.sort(key=lambda t:-t[0])
svg('m6',1620,960,'0 0 1620 960','<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1330"/><stop offset="1" stop-color="#33446f"/></linearGradient></defs><rect width="1620" height="560" fill="url(#s)"/><rect y="558" width="1620" height="420" fill="#3a4260"/>'+gr+''.join(s for _,s in S6))
