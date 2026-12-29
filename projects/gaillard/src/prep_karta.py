import json,math,io,urllib.request as U,numpy as np
from concurrent.futures import ThreadPoolExecutor as P
from PIL import Image
from shapely.geometry import shape,box
from shapely.ops import unary_union
O='/home/user/video/projects/gaillard/assets/karta/';import os;os.makedirs(O,exist_ok=True)
mx=lambda lo:(lo+180)/360; my=lambda la:(1-math.log(math.tan(math.radians(la))+1/math.cos(math.radians(la)))/math.pi)/2
def relief(z,x0,x1,y0,y1,name,vz,k=1.):
    def g(a):
        x,y=a
        for _ in range(3):
            try:return a,np.array(Image.open(io.BytesIO(U.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=20).read())).convert('RGB')).astype('f4')
            except Exception as e:er=e
        raise er
    H=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),'f4')
    with P(12) as ex:
        for (x,y),a in ex.map(g,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]):H[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    px=40075000*.65/(256*2**z);gy,gx=np.gradient(H*vz/px);n=np.sqrt(gx**2+gy**2+1);sh=(gx*.55+gy*.55+.75)/n;sh=np.clip(sh/.75,.45,1.45)[...,None]
    t=np.clip(H/ (1400 if z<7 else 230),0,1)[...,None]**.6;lo,mi,hi=map(np.array,((126,150,96),(196,186,132),(238,226,200)));C=np.where(t<.5,lo+(mi-lo)*t*2,mi+(hi-mi)*(t*2-1))*sh
    if z<7: d=np.clip(-H/3500,0,1)[...,None]**.5;C=np.where(H[...,None]<=0,np.array((38,86,118))*(1-.55*d)*np.clip(sh,.85,1.15),C)
    Image.fromarray(np.clip(C,0,255).astype('u1')).save(O+name,quality=86);n=2**z;return [x0/n,y0/n,(x1+1)/n,(y1+1)/n]
z=6;b1=relief(6,int(mx(-13)*64),int(mx(19)*64),int(my(57)*64),int(my(40)*64),'evropa.jpg',7)
b2=relief(10,int(mx(.2)*1024),int(mx(2.7)*1024),int(my(49.75)*1024),int(my(48.7)*1024),'sena.jpg',4)
L=lambda f:json.load(open(f))['features']
def pol(g,e):
    g=g.simplify(e);R=[]
    for q in (g.geoms if hasattr(g,'geoms') else [g]):
        if q.geom_type=='Polygon':
            if q.area>.02:R.append([[round(mx(x),6),round(my(y),6)] for x,y in q.exterior.coords])
        elif q.geom_type=='LineString':R.append([[round(mx(x),6),round(my(y),6)] for x,y in q.coords])
    return R
W=box(-14,39,20,58);C=[(f['properties']['NAME_RU'],shape(f['geometry']).intersection(W)) for f in L('ne_50m_admin_0_countries.geojson') if shape(f['geometry']).intersects(W)]
fr=next(g for n,g in C if n=='Франция');A1=[f for f in L('ne_10m_admin_1_states_provinces.geojson') if f['properties'].get('admin')=='France'];N=unary_union([shape(f['geometry']).buffer(.004) for f in A1 if 'ormandie' in (f['properties'].get('region') or '')])
se=[shape(f['geometry']) for f in L('ne_10m_rivers_lake_centerlines.geojson')+L('ne_10m_rivers_europe.geojson') if (f['properties'].get('name') or '')=='Seine'];print(len(C),N.area,len(se))
from shapely.ops import linemerge
s=max([linemerge(q) if q.geom_type=='MultiLineString' else q for q in se],key=lambda q:q.length)
D=dict(b1=b1,b2=b2,strany=[p for n,g in C if n!='Франция' for p in pol(g,.03)],fr=pol(fr,.012),nor=pol(N,.004),seine=pol(s,.0005),gor={n:[mx(x),my(y)] for n,x,y in (('Париж',2.35,48.857),('Руан',1.099,49.443),('Лондон',-.12,51.507),('зам',1.4030,49.2380))})
open('/home/user/video/projects/gaillard/ui/karta.js','w').write('const KR='+json.dumps(D,ensure_ascii=False,separators=(',',':')));print(b1,b2,[len(p) for p in D['seine']],len(D['fr']),len(D['nor']))
