# Люди для Blender: MPFB (MakeHuman, CC0) + свои волосы прядями, одежда, позы, мимика.
# chelovek(имя, спецификация) → арматура (0,0) на полу, лицом к −Y. Метры. Библиотека типажей — tipazhi.py
import bpy,os,math,random,numpy as np,sys
from mathutils import Vector,Matrix,Quaternion,noise,kdtree
import logging
from bl_ext.user_default.mpfb.services import HumanService,TargetService,ObjectService
D=os.path.expanduser('~/.config/blender/5.3/extensions/.user/user_default/mpfb/data')
def _find(kind,name):
    for q in os.listdir(f'{D}/{kind}/{name}'):
        if q.endswith('.mhclo'): return f'{D}/{kind}/{name}/{q}'
def _mhmat(name):
    p=f'{D}/skins/{name}'; return p+'/'+[q for q in os.listdir(p) if q.endswith('.mhmat')][0]
def col(c): # sRGB '#rrggbb' → линейный
    if isinstance(c,str): c=[int(c[i:i+2],16)/255 for i in(1,3,5)]; c=[x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in c]
    return (*c[:3],1)
def nt(name):
    m=bpy.data.materials.new(name); m.use_fake_user=True; m.use_nodes=True; t=m.node_tree; return m,t,next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED')
def tkan(name,c,c2=None,kind='хлопок',sc=1.):
    """ткань: переплетение, складки-шум, ворс; kind: хлопок, флис, клетка, деним, кожа, вязка, болонь"""
    m,t,b=nt(name); N=lambda k,**a: (lambda n:[setattr(n,q,v) for q,v in a.items()] and n or n)(t.nodes.new(k)); L=t.links.new; co=N('ShaderNodeTexCoord').outputs['Object']
    ns=N('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=9*sc; ns.inputs['Detail'].default_value=6; L(co,ns.inputs['Vector'])
    mx=N('ShaderNodeMix',data_type='RGBA'); a=col(c); mx.inputs[6].default_value=(*[x*.72 for x in a[:3]],1); mx.inputs[7].default_value=(*[min(1,x*1.18) for x in a[:3]],1); L(ns.outputs[0],mx.inputs[0]); out=mx.outputs[2]
    if kind=='клетка':
        sp=N('ShaderNodeSeparateXYZ'); L(co,sp.inputs[0]); g=[]
        for ax,f,w in((0,11,.32),(2,11,.32),(0,11,.05),(2,11,.05)):
            q=N('ShaderNodeMath',operation='MULTIPLY_ADD'); L(sp.outputs[ax],q.inputs[0]); q.inputs[1].default_value=f; q.inputs[2].default_value=.5 if w<.1 else 0; r=N('ShaderNodeMath',operation='FRACT'); L(q.outputs[0],r.inputs[0]); s=N('ShaderNodeMath',operation='LESS_THAN'); L(r.outputs[0],s.inputs[0]); s.inputs[1].default_value=w; g.append(s.outputs[0])
        for q,cc,f in((g[0],c2 or '#2a2320',.55),(g[1],c2 or '#2a2320',.55),(g[2],'#e8c48a',.6),(g[3],'#e8c48a',.6)):
            x=N('ShaderNodeMix',data_type='RGBA'); v=N('ShaderNodeMath',operation='MULTIPLY'); L(q,v.inputs[0]); v.inputs[1].default_value=f; L(v.outputs[0],x.inputs[0]); L(out,x.inputs[6]); x.inputs[7].default_value=col(cc); out=x.outputs[2]
    L(out,b.inputs['Base Color']); R=dict(хлопок=.85,флис=.95,клетка=.9,деним=.8,кожа=.38,вязка=.95,болонь=.42)[kind]; b.inputs['Roughness'].default_value=R
    if kind not in('кожа','болонь'): b.inputs['Sheen Weight'].default_value=.35; b.inputs['Sheen Roughness'].default_value=.5
    wv=N('ShaderNodeTexWave' if kind in('вязка','деним') else 'ShaderNodeTexNoise'); wv.inputs['Scale'].default_value=dict(вязка=62,деним=260).get(kind,dict(кожа=140,болонь=30).get(kind,420))
    L(co,wv.inputs['Vector']); bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=dict(вязка=.55,болонь=.5).get(kind,.22); bp.inputs['Distance'].default_value=.004 if kind in('вязка','болонь') else .0012; L(wv.outputs[0],bp.inputs['Height'])
    f2=N('ShaderNodeTexNoise'); f2.inputs['Scale'].default_value=7; f2.inputs['Detail'].default_value=3; f2.inputs['Distortion'].default_value=1.6; L(co,f2.inputs['Vector']); b2=N('ShaderNodeBump'); b2.inputs['Strength'].default_value=.55; b2.inputs['Distance'].default_value=.02; L(f2.outputs[0],b2.inputs['Height']); L(bp.outputs[0],b2.inputs['Normal']); L(b2.outputs[0],b.inputs['Normal'])
    return m
def pod(o,vyn=0.,raskr=0.,tol=0.,nizh=None):
    '''vyn — отодвинуть слой от тела, м; raskr — расстегнуть: полуширина выреза внизу, м; tol — толщина ткани; nizh — удлинить подол вниз, м'''
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bm.verts.layers.deform.verify()
    if raskr:
        zs=[v.co.z for v in bm.verts]; z0,z1=min(zs),max(zs)
        bm.normal_update(); kill=[f for f in bm.faces if f.normal.y<.25 and abs(f.calc_center_median().x)<raskr*(1-.55*(f.calc_center_median().z-z0)/(z1-z0)) and f.calc_center_median().z<z1-.005]; bmesh.ops.delete(bm,geom=kill,context='FACES'); seen=set(); lone=[]
        for f in list(bm.faces):
            if f in seen: continue
            st=[f]; isl=[]; seen.add(f)
            while st:
                g=st.pop(); isl.append(g)
                for e in g.edges:
                    for h in e.link_faces:
                        if h not in seen: seen.add(h); st.append(h)
            if len(isl)<120 and sum(q.calc_center_median().y for q in isl)/len(isl)<.02 and abs(sum(q.calc_center_median().x for q in isl)/len(isl))<raskr*1.3: lone+=isl
        bmesh.ops.delete(bm,geom=lone,context='FACES')
    if nizh:
        zs=[v.co.z for v in bm.verts]; z0=min(zs); h=.22
        for v in bm.verts:
            if v.co.z<z0+h and abs(v.co.x)<.24: q=1-(v.co.z-z0)/h; v.co.z-=nizh*q*q; v.co.x*=1+.10*q; v.co.y*=1+.10*q
    if o.data.shape_keys: bpy.context.view_layer.objects.active=o; o.shape_key_clear()
    bm.to_mesh(o.data); bm.free(); o.data.update()
    if vyn: d=o.modifiers.new('vyn','DISPLACE'); d.strength=vyn; d.mid_level=0
    if tol: d=o.modifiers.new('tol','SOLIDIFY'); d.thickness=tol; d.offset=1; d.use_rim=True
def recol(o,c,k=1.): # цвет поверх родной текстуры одежды: яркость текстуры × цвет
    for m in o.data.materials:
        if not m or not m.use_nodes: continue
        t=m.node_tree; b=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None)
        if not b: continue
        i=b.inputs['Base Color']; bw=t.nodes.new('ShaderNodeRGBToBW'); mu=t.nodes.new('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs[0].default_value=1; mu.inputs[7].default_value=(*[x*k for x in col(c)[:3]],1)
        if i.links: L=i.links[0].from_socket; t.links.new(L,bw.inputs[0]); t.links.new(bw.outputs[0],mu.inputs[6]); t.links.new(mu.outputs[2],i)
        else: i.default_value=col(c)
        b.inputs['Roughness'].default_value=.8
def volos_mat(c,rough=.32):
    m=bpy.data.materials.new('volos'); m.use_nodes=True; t=m.node_tree; [t.nodes.remove(n) for n in list(t.nodes) if n.type!='OUTPUT_MATERIAL']; h=t.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization='COLOR'; h.inputs['Color'].default_value=col(c); h.inputs['Roughness'].default_value=rough; h.inputs['Radial Roughness'].default_value=.45; h.inputs['Random Roughness'].default_value=.3
    if 'Random Color' in h.inputs: h.inputs['Random Color'].default_value=.2
    t.links.new(h.outputs[0],next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL').inputs[0]); return m
def _eval(o):
    g=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(g); me=e.to_mesh(); v=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',v); n=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('normal',n); t=me.loop_triangles if len(me.loop_triangles) else (me.calc_loop_triangles(),me.loop_triangles)[1]; f=np.zeros(len(t)*3,int); t.foreach_get('vertices',f); e.to_mesh_clear(); return v.reshape(-1,3),n.reshape(-1,3),f.reshape(-1,3)
def volosy(body,rig,c,stil='korotkie',n=9000,seed=1,**k):
    """пряди по скальпу. stil: korotkie (ёжик-кроп), kudri, chelka (растрёпанные с чёлкой), dlinnye, sedye"""
    # L — длина, lift — насколько стоят у корня, gr — тяга вниз, klok — сбивка в пряди, chel — чёлка, lob — чёлка вперёд (1) или назад (−1)
    r=np.random.default_rng(seed); P=dict(korotkie=dict(L=.032,kudr=0,klok=.45,lift=.55,gr=.10,chel=.045,lob=.8),kudri=dict(L=.060,kudr=1,klok=.8,lift=.95,gr=.35,chel=.062,lob=.7),chelka=dict(L=.075,kudr=0,klok=.78,lift=.50,gr=.45,chel=.088,lob=.9),dlinnye=dict(L=.34,kudr=0,klok=.6,lift=.18,gr=1.0,chel=.30,lob=-.2),ezhik=dict(L=.009,kudr=0,klok=0,lift=.8,gr=.0,chel=.010,lob=.5),nazad=dict(L=.085,kudr=0,klok=.6,lift=.3,gr=.12,chel=.10,lob=-1))[stil]; P={**P,**k}
    v,nn,f=_eval(body); hb=rig.data.bones['head']; hz=rig.matrix_world@hb.head_local; top=v[(abs(v[:,0])<.09)&(v[:,2]>hz.z)][:,2].max(); H=top-hz.z
    hv=(v[:,2]>hz.z-.02)&(abs(v[:,0])<.12); y0,y1=v[hv&(v[:,2]>hz.z+H*.5)][:,1].min(),v[hv][:,1].max(); cy=(y0+y1)/2; cz=hz.z+H*.55; ctr=np.array([0,cy,cz]); sk=v[hv&(v[:,2]>hz.z+H*.62)]; el=np.array([abs(sk[:,0]).max(),max(sk[:,1].max()-cy,cy-sk[:,1].min()),top-cz])+.0015
    fc=v[f].mean(1); u=(fc-ctr); front=(y1-fc[:,1])/(y1-y0) # 1 — лоб, 0 — затылок
    lin=np.interp(front,[0,.45,.60,.72,1.],[.13,.30,.40,.72,.80]) # линия роста по высоте головы
    lin=lin-P.get('lin',0)*np.clip((front-.6)/.2,0,1)+.05*np.clip(abs(fc[:,0])/.075,0,1)**4*(front>.72)
    A=v[f]; fn=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]); ar=np.linalg.norm(fn,axis=1)/2; fn/=ar[:,None]*2+1e-12; rad=np.linalg.norm(u,axis=1); out=(fn*u).sum(1)/rad
    ok=((fc[:,2]-hz.z)/H>lin)&(out>.35)&(abs(fc[:,0])<.105)&(rad<H*.95); ear=(abs(fc[:,0])>.072)&((fc[:,2]-hz.z)/H<.56)&(front>.36)&(front<.62); ok&=~ear
    if k.get('shapka'): ok&=(fc[:,2]-hz.z)/H<.60
    id=np.nonzero(ok)[0]; pr=ar[id]*(1+3*(abs(fc[id][:,0])<.03)*(stil=='dlinnye')); pr=pr/pr.sum()
    def pick(m): q=r.choice(id,m,p=pr); a=r.random((m,2)); s=a.sum(1)>1; a[s]=1-a[s]; T=v[f[q]]; return T[:,0]+(T[:,1]-T[:,0])*a[:,:1]+(T[:,2]-T[:,0])*a[:,1:],fn[q],front[q]
    G,GN,GF=pick(k.get('klokov',340)); R,RN,RF=pick(n); d=((R[:,None]-G[None])**2).sum(2); gi=d.argmin(1); S=16 if P['kudr'] and not k.get('kloch') else 10; pts=np.zeros((n,S,3))
    kr=np.array([.012,cy+.045,top]); lobz=(hz.z+H*.72) # макушка
    def flow(p): # от макушки во все стороны по голове; у лба — вперёд или назад; у длинных пробор
        q=p-kr; 
        if stil=='dlinnye': q=np.stack([np.sign(p[:,0]-.012)*(.05+abs(p[:,0]))*1.6,(p[:,1]-kr[1])*.35,-np.abs(p[:,2]-kr[2])*.9-.03],1)
        q=q+np.array([0,-1,0])*(.06*P['lob'])*np.clip((kr[1]-p[:,1])/.06,0,1)[:,None]; m=(p-ctr)/el**2; m/=np.linalg.norm(m,axis=1)[:,None]; q=q-m*(q*m).sum(1)[:,None]; return q/(np.linalg.norm(q,axis=1)[:,None]+1e-9)
    gu=r.normal(0,1,(len(G),3))*k.get('razbros',.30 if stil!='dlinnye' else .12); ln=P['L']*(.70+.45*r.random(n))*np.where(RF>.62,P['chel']/P['L'],1)*np.where((R[:,2]-hz.z)/H<.5,k.get('visok',.6 if stil not in('dlinnye',) else 1),1)
    pod_=r.random(n)<.35; ln=np.where(pod_&(P['L']>.02),.016,ln)
    ph=gi*2.399+r.normal(0,.25,n); gl=np.sin(gi*7.77)*.5+.5; p=R.copy(); pts[:,0]=p-RN*.002; d=flow(p)*(1-P['lift']*.7)+RN*P['lift']+gu[gi]*.5; d/=np.linalg.norm(d,axis=1)[:,None]; lay=1.0+(.30 if P['kudr'] and not k.get('kloch') else .09)*r.random(n)*(.4+P['lift'])
    for s in range(1,S):
        x=s/(S-1); t=flow(p)*(.55+.25*x)*(np.clip((p[:,2]-hz.z-H*.45)/(H*.3),0,1)[:,None] if stil=='dlinnye' else 1)+np.array([0,0,-1.])*P['gr']*(.4+x)+gu[gi]*.35; d=d*.62+t*.5+r.normal(0,.035,(n,3)); d/=np.linalg.norm(d,axis=1)[:,None]; p=p+d*(ln/(S-1))[:,None]
        q=p-ctr; rr=np.linalg.norm(q/el,axis=1); m=(rr<lay)&(p[:,2]>hz.z-.01)&(P['L']>.02); p[m]=ctr+q[m]*(lay/rr)[m][:,None]
        if stil=='dlinnye': m=(rr>lay+.05)&(p[:,2]>hz.z+.03); p[m]=ctr+q[m]*((lay+.05)/rr)[m][:,None]
        if stil=='dlinnye': # по шее, плечам и груди — не сквозь них
            m=p[:,2]<hz.z+.02; q=(hz.z+.02-p[:,2]).clip(0,.3); rx=.066+q*.55*P.get('rs',1); ry=.066+q*.42*P.get('rs',1); a=np.sqrt((p[:,0]/rx)**2+((p[:,1]-cy-.012)/ry)**2); z=m&(a<1); p[z,0]/=a[z]; p[z,1]=(p[z,1]-cy-.012)/a[z]+cy+.012; fr=(p[:,2]<lobz)&(abs(p[:,0])<.066)&(p[:,1]<cy-.03)&(p[:,2]>hz.z-.12); p[fr,0]=np.sign(p[fr,0]+1e-6)*.068
        pts[:,s]=p
    for s in range(1,S): # сбить в пряди
        x=s/(S-1); c0=np.zeros((len(G),3)); cn=np.bincount(gi,minlength=len(G))[:,None].clip(1); [np.add.at(c0[:,a],gi,pts[:,s,a]) for a in range(3)]; c0/=cn; pts[:,s]+=(c0[gi]-pts[:,s])*(P['klok']*x**.8)
        if P['kudr']: a=ph+x*((8.5 if k.get('kloch') else 11.)+3*gl); rd=(.0095 if k.get('kloch') else .0165)*min(1,x*2.2)*(.8+.5*gl); e1=np.cross(RN,[0,0,1.]); e1/=np.linalg.norm(e1,axis=1)[:,None]+1e-6; e2=np.cross(RN,e1); pts[:,s]+=(e1*np.cos(a)[:,None]+e2*np.sin(a)[:,None])*rd[:,None]
    if stil!='ezhik': # подложка цвета корней: кожа не просвечивает на проборе
        q=f[ok]; un,iv=np.unique(q,return_inverse=True); cap=bpy.data.meshes.new('podlozhka'); cap.from_pydata((v[un]+nn[un]*.0013).tolist(),[],iv.reshape(q.shape).tolist()); cap.polygons.foreach_set('use_smooth',[True]*len(cap.polygons)); cm=bpy.data.materials.new('podl'); cm.use_nodes=True; cb=next(n_ for n_ in cm.node_tree.nodes if n_.type=='BSDF_PRINCIPLED'); cb.inputs['Base Color'].default_value=(*[x*.55 for x in col(c)[:3]],1); cb.inputs['Roughness'].default_value=.7; cap.materials.append(cm); co=bpy.data.objects.new('podlozhka',cap); bpy.context.scene.collection.objects.link(co); co.parent=rig; co.parent_type='BONE'; co.parent_bone='head'; bpy.context.view_layer.update(); co.matrix_world=Matrix()
    if k.get('kloch'): return lokony(pts,k['kloch'],k.get('rk',.010),c,rig,P['kudr'],RN)
    cv=bpy.data.hair_curves.new('volosy'); cv.add_curves([S]*n); cv.position_data.foreach_set('vector',pts.reshape(-1).astype(np.float32)); at=cv.attributes.new('radius','FLOAT','POINT') if 'radius' not in cv.attributes else cv.attributes['radius']; ra=np.tile(np.linspace(1,.35,S),n)*k.get('tol',.00022); at.data.foreach_set('value',ra.astype(np.float32)); cv.materials.append(volos_mat(c))
    o=bpy.data.objects.new('volosy',cv); bpy.context.scene.collection.objects.link(o); o.parent=rig; o.parent_type='BONE'; o.parent_bone='head'; bpy.context.view_layer.update(); o.matrix_world=Matrix(); return o
def lokony(pts,N,rk,c,rig,kudr,RN): # волосы стиля: крупные локоны; кудри — шарики
    r=np.random.default_rng(2); m=krm('lok'+c,c,.12,.5); id=r.permutation(len(pts)); G=[]
    for i in id: # равномерно по голове
        if all(((pts[i,0]-pts[j,0])**2).sum()>(rk*(1.05 if kudr else .95))**2 for j in G): G.append(i)
        if len(G)>=N: break
    if kudr:
        import bmesh; bm=bmesh.new()
        for i in G:
            for q,z in((.6,1.),)+(((1.6,.9),) if r.random()<.5 else ()): p=pts[i,0]+RN[i]*rk*q*.8+r.normal(0,rk*.12,3); bmesh.ops.create_icosphere(bm,subdivisions=2 if len(G)>90 else 3,radius=rk*z*r.uniform(.85,1.15),matrix=Matrix.Translation(p))
        me=bpy.data.meshes.new('lok'); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m); o=bpy.data.objects.new('volosy',me)
    else:
        cu=bpy.data.curves.new('lok','CURVE'); cu.dimensions='3D'; cu.bevel_depth=rk; cu.bevel_resolution=2; cu.resolution_u=2; pr=[.75,1.05,1.12,1.1,1.02,.92,.78,.58,.34,.03]
        for i in G:
            sp=cu.splines.new('BEZIER' if 0 else 'NURBS'); P=pts[i]; sp.points.add(len(P)-1); f=r.uniform(.8,1.2)
            for j,p in enumerate(P): sp.points[j].co=(*p,1); sp.points[j].radius=pr[j]*f
            sp.use_endpoint_u=True; sp.order_u=4
        cu.materials.append(m); t=bpy.data.objects.new('t',cu); bpy.context.scene.collection.objects.link(t); bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); o=bpy.data.objects.new('volosy',me)
    bpy.context.scene.collection.objects.link(o); o.parent=rig; o.parent_type='BONE'; o.parent_bone='head'; bpy.context.view_layer.update(); o.matrix_world=Matrix(); return o
def krm(name,c,sss=.15,ro=.55,teni=1): # краска стиля: ровный цвет, мягкая тень двумя тонами, без текстуры
    m,t,b=nt(name); b.inputs['Base Color'].default_value=col(c); b.inputs['Roughness'].default_value=ro; b.inputs['Subsurface Weight'].default_value=0; b.inputs['Subsurface Radius'].default_value=(.02,.008,.005); b.inputs['Specular IOR Level'].default_value=.3; return m
def kontur(o,w=.0021,c=(.012,.010,.014)): # чернильный контур: копия-оболочка чуть больше, видна только камере и только изнанкой (лучи света её не замечают — в 10+ раз быстрее)
    m=bpy.data.materials.get('kontur')
    if not m:
        m=bpy.data.materials.new('kontur'); m.use_fake_user=True; m.use_nodes=True; t=m.node_tree; [t.nodes.remove(n) for n in list(t.nodes) if n.type!='OUTPUT_MATERIAL']; e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*c,1); g=t.nodes.new('ShaderNodeNewGeometry'); tr=t.nodes.new('ShaderNodeBsdfTransparent'); mx=t.nodes.new('ShaderNodeMixShader'); t.links.new(g.outputs['Backfacing'],mx.inputs[0]); t.links.new(tr.outputs[0],mx.inputs[1]); t.links.new(e.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL').inputs[0]); m.cycles.emission_sampling='NONE'
    if not o.data.materials: o.data.materials.append(m)
    k=o.copy(); k.name=o.name+'.kont'; bpy.context.scene.collection.objects.link(k)
    for sl in k.material_slots: sl.link='OBJECT'; sl.material=m
    d=k.modifiers.new('kontur','DISPLACE'); d.strength=w; d.mid_level=0
    k.visible_shadow=k.visible_diffuse=k.visible_glossy=k.visible_transmission=k.visible_volume_scatter=False; return k
STAR={'eyes/l-eye-scale-incr':3.0,'eyes/l-eye-height2-incr':1.1,'eyes/l-eye-height1-incr':.5,'nose/nose-scale-horiz-decr':.7,'nose/nose-scale-depth-decr':.35,'mouth/mouth-scale-horiz-decr':.45,'neck/neck-scale-horiz-decr':1.,'neck/neck-scale-depth-decr':.8,'neck/neck-scale-vert-incr':.8,'head/head-fat-incr':.35,'chin/chin-width-decr':.3,'eyes/l-eye-corner2-up':.5}
def stilizuy(rig,koja,brow,golova=1.38,plecho=.9):
    """настоящий → наш стиль: те же кости и одежда, крупная голова, чистые краски, стрелки, контур"""
    body=bpy.data.objects[rig['telo']]; sk=krm('koja'+koja,koja,.22,.5); t=sk.node_tree; b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED')
    # родная текстура кожи остаётся только намёком: губы, румянец, тени век
    im=next((n.image for mm in body.data.materials if mm and mm.use_nodes for n in walk(mm.node_tree) if n.type=='TEX_IMAGE' and n.image),None)
    if im: i=t.nodes.new('ShaderNodeTexImage'); i.image=im; x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MIX'; x.inputs[0].default_value=.42 if 'old' not in im.name and 'middle' not in im.name else .62; x.inputs[6].default_value=col(koja); t.links.new(i.outputs[0],x.inputs[7]); t.links.new(x.outputs[2],b.inputs['Base Color'])
    for k in range(len(body.data.materials)): body.data.materials[k]=sk
    for n in rig['chasti']:
        o=bpy.data.objects.get(n)
        if not o: continue
        v=o.get('vid','')
        if v.startswith(('eyebrow','mindfront_eyebrows')): tint_(o,brow); jirno(o)
        elif v.startswith('eyelash'): tint_(o,'#0a0708'); d=o.modifiers.new('v','DISPLACE'); d.strength=.0006; d.mid_level=0
        elif v in('high-poly','teeth_base','tongue01') or o.type!='MESH' : pass
        else: kontur(o,.0024 if n!='volosy' else .0020)
    kontur(body,.0017); b=rig.pose.bones['head']; b.scale=(golova,)*3
    for q in('clavicle_l','clavicle_r'): rig.pose.bones[q].scale=(1,plecho,1)
    bpy.context.view_layer.update(); return rig
def walk(t):
    for n in t.nodes:
        yield n
        if n.type=='GROUP' and n.node_tree: yield from walk(n.node_tree)
def jirno(o,k=1.55): # бровь толще вверх-вниз, как плоская бровь серии
    V=np.array([v.co for v in o.data.vertices])
    for s_ in(-1,1):
        m=np.nonzero(V[:,0]*s_>0)[0]
        if not len(m): continue
        a=np.polyfit(V[m,0],V[m,2],2); z=np.polyval(a,V[m,0])
        for i,zz in zip(m,z): c=o.data.vertices[i].co; c.z=zz+(c.z-zz)*k; c.y-=.0012
def tint_(o,c): # альфа текстуры, цвет — свой
    for m in o.data.materials:
        t=m.node_tree; b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED'); i=b.inputs['Base Color']; [t.links.remove(l) for l in list(i.links)]; i.default_value=col(c); a=b.inputs['Alpha']
        if a.links: q=t.nodes.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.use_clamp=True; q.inputs[1].default_value=3.2; t.links.new(a.links[0].from_socket,q.inputs[0]); t.links.new(q.outputs[0],a)
def usishki(body,rig,c,n=2600,boroda=False):
    r=np.random.default_rng(5); v,nn,f=_eval(body); hz=(rig.matrix_world@rig.data.bones['head'].head_local).z; q=v[(abs(v[:,0])<.02)&(v[:,2]>hz+.02)&(v[:,2]<hz+.11)]; tip=q[q[:,1].argmin()]; fc=v[f].mean(1); dz=fc[:,2]-tip[2]; ax=abs(fc[:,0])
    ok=(ax<.030)&(dz<-.0155-ax*.15)&(dz>-.024-ax*.35)&(fc[:,1]<tip[1]+.045)&(nn[f].mean(1)[:,1]<-.2)
    if boroda: ok|=(ax<.03)&(dz<-.052)&(dz>-.085)&(fc[:,1]<tip[1]+.06)
    id=np.nonzero(ok)[0]; q=r.choice(id,n); a=r.random((n,2)); s=a.sum(1)>1; a[s]=1-a[s]; T=v[f[q]]; p=T[:,0]+(T[:,1]-T[:,0])*a[:,:1]+(T[:,2]-T[:,0])*a[:,1:]; N=nn[f[q]].mean(1); d=N*.5+np.stack([np.sign(p[:,0])*.7,np.zeros(n),-np.ones(n)*.7],1)+r.normal(0,.15,(n,3)); d/=np.linalg.norm(d,axis=1)[:,None]; S=4; L=.008+.005*r.random(n); pts=np.stack([p+d*(L*s/(S-1))[:,None]+np.array([0,0,-1])*(L*.3*(s/(S-1))**2)[:,None] for s in range(S)],1)
    cv=bpy.data.hair_curves.new('usy'); cv.add_curves([S]*n); cv.position_data.foreach_set('vector',pts.reshape(-1).astype(np.float32)); at=cv.attributes.get('radius') or cv.attributes.new('radius','FLOAT','POINT'); at.data.foreach_set('value',np.tile(np.linspace(1,.3,S),n).astype(np.float32)*.0002); cv.materials.append(volos_mat(c)); o=bpy.data.objects.new('usy',cv); bpy.context.scene.collection.objects.link(o); o.parent=rig; o.parent_type='BONE'; o.parent_bone='head'; bpy.context.view_layer.update(); o.matrix_world=Matrix(); return o
BAZ=dict(gender=1.,age=.5,muscle=.55,weight=.48,proportions=.6,height=.52,cupsize=.5,firmness=.5,race=dict(asian=.8,caucasian=.2,african=0.))
EU='expression/units/asian/'
MIM=dict(krik={'mouth-open':.62,'eyebrows-left-down':.9,'eyebrows-right-down':.9,'eye-left-opened-up':.25,'eye-right-opened-up':.25,'nose-left-elevation':.7,'nose-right-elevation':.7,'mouth-parling':.35,'neck-platysma':.5},
 strah={'mouth-open':.4,'eyebrows-left-inner-up':.9,'eyebrows-right-inner-up':.9,'eye-left-opened-up':.8,'eye-right-opened-up':.8,'mouth-retraction':.4},
 ulybka={'mouth-corner-puller':.8,'mouth-parling':.2,'eye-left-slit':.25,'eye-right-slit':.25},trevoga={'eyebrows-left-inner-up':.7,'eyebrows-right-inner-up':.7,'mouth-compression':.4,'eye-left-opened-up':.2,'eye-right-opened-up':.2},
 zlost={'eyebrows-left-down':.9,'eyebrows-right-down':.9,'mouth-compression':.7,'eye-left-slit':.3,'eye-right-slit':.3},rech={'mouth-open':.45,'mouth-parling':.3},spokoyno={})
def chelovek(name,mac={},tar={},kozha='young_asian_male',glaza='brown',brovi='eyebrow001',resn='eyelashes01',vol=None,odezhda=(),mim='spokoyno',poza=None,usy=None,sub=1,stil=0,vc=None):
    """odezhda: [(имя, None | '#цвет' | материал)], vol: (цвет, стиль, {…}) — пряди, или ('mhclo',имя,'#цвет')"""
    ph={**BAZ,**mac}; body=HumanService.create_human(scale=.1,macro_detail_dict=ph); body.name=name; body.data.name=name
    T=[(k,v) for k,v in tar.items()]; ex=MIM[mim] if isinstance(mim,str) else mim; T+=[(EU+k,v) for k,v in ex.items()]
    for k,v in T:
        for q in ([k] if '/l-' not in k else [k,k.replace('/l-','/r-')]):
            p=TargetService.target_full_path(q.split('/')[-1]) if '/' not in q else os.path.expanduser('~/.config/blender/5.3/extensions/user_default/mpfb/data/targets/')+q+'.target.gz'; TargetService.load_target(body,p,weight=v,name=q.replace('/','-'))
    z=ObjectService.get_lowest_point(body); body.location.z=-z; bpy.context.view_layer.objects.active=body; bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); bpy.ops.object.transform_apply()
    rig=HumanService.add_builtin_rig(body,'game_engine'); rig.name=name+'.rig'
    HumanService.set_character_skin(_mhmat(kozha),body,skin_type='ENHANCED_SSS')
    P={}
    def add(kind,nm,ty):
        o=HumanService.add_mhclo_asset(_find(kind,nm),body,asset_type=ty,subdiv_levels=sub,material_type='MAKESKIN'); o['vid']=nm; P[nm]=o; return o
    e=add('eyes','high-poly','Eyes'); glaz(e,glaza); add('teeth','teeth_base','Teeth'); add('tongue','tongue01','Tongue') if os.path.exists(D+'/tongue/tongue01') else 0
    if brovi: o=add('eyebrows',brovi,'Eyebrows'); vc and recol(o,vc,1.6)
    if resn: add('eyelashes',resn,'Eyelashes')
    for q in odezhda:
        nm,m,*r=q; r=r[0] if r else {}; o=add('clothes',nm,'Clothes'); pod(o,**r)
        if isinstance(m,str): recol(o,m)
        elif m: o.data.materials.clear(); o.data.materials.append(m)
    if vol and vol[0]=='mhclo': o=add('hair',vol[1],'Hair'); vol[2] and recol(o,vol[2],2.2)
    if sub: s=body.modifiers.new('s','SUBSURF'); s.levels=1; s.render_levels=1
    for o in P.values():
        for m in o.modifiers:
            if m.type=='SUBSURF': m.levels=m.render_levels
    bpy.context.view_layer.update()
    if vol and vol[0]!='mhclo': P['volosy']=volosy(body,rig,vol[0],vol[1],**(vol[2] if len(vol)>2 else {}))
    if usy: P['usy']=usishki(body,rig,usy)
    if poza: postav(rig,poza)
    rig['chasti']=[o.name for o in P.values()]; rig['telo']=body.name; return rig
def glaz(o,c):
    m,t,b=nt('glaz'); i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f'{D}/eyes/materials/{c}_eye.png',check_existing=True); t.links.new(i.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.06; b.inputs['Coat Weight'].default_value=1; b.inputs['Coat Roughness'].default_value=.01; b.inputs['Subsurface Weight'].default_value=.05
    # роговица прозрачная: у high-poly она отдельной оболочкой, альфа текстуры = 0
    t.links.new(i.outputs[1],b.inputs['Alpha']); o.data.materials.clear(); o.data.materials.append(m)
# ── позы. Правая сторона = суффикс _r. Направления в осях фигуры: x вправо от зрителя? нет — мировые: −Y вперёд, +X её левая
def aim(rig,bone,d,roll=0):
    pb=rig.pose.bones[bone]; bpy.context.view_layer.update(); M=pb.matrix.copy(); y=M.to_3x3()@Vector((0,1,0)); q=y.rotation_difference(Vector(d).normalized()); R=q.to_matrix()
    if roll: R=Matrix.Rotation(math.radians(roll),3,Vector(d).normalized())@R
    N=(R@M.to_3x3()).to_4x4(); N.translation=M.translation; sc,lc=pb.scale.copy(),pb.location.copy(); pb.matrix=N; pb.scale=sc; pb.location=lc; bpy.context.view_layer.update()
def rot(rig,bone,ax,deg):
    pb=rig.pose.bones[bone]; bpy.context.view_layer.update(); M=pb.matrix.copy(); N=(Matrix.Rotation(math.radians(deg),3,ax)@M.to_3x3()).to_4x4(); N.translation=M.translation; sc,lc=pb.scale.copy(),pb.location.copy(); pb.matrix=N; pb.scale=sc; pb.location=lc; bpy.context.view_layer.update()
def kulak(rig,s,k=1.):
    for f in('index','middle','ring','pinky'):
        for j,a in((1,70),(2,85),(3,55)):
            b=rig.pose.bones.get(f'{f}_0{j}_{s}')
            if b: b.rotation_mode='XYZ'; b.rotation_euler=(math.radians(a*k),0,0)
    for j,a in((1,18),(2,30),(3,40)):
        b=rig.pose.bones.get(f'thumb_0{j}_{s}')
        if b: b.rotation_mode='XYZ'; b.rotation_euler=(math.radians(a*k*.8),0,0)
def postav(rig,p):
    """p: {'aim':[(кость,(x,y,z)[,крен])], 'rot':[(кость,'X|Y|Z',град)], 'kulak':{'l':k,'r':k}, 'z':опустить таз}"""
    if p.get('z') or p.get('dy'): b=rig.pose.bones['pelvis']; bpy.context.view_layer.update(); M=b.matrix.copy(); M.translation+=Vector((0,p.get('dy',0),-p.get('z',0))); b.matrix=M; bpy.context.view_layer.update()
    for q in p.get('rot',[]): rot(rig,*q)
    for q in p.get('aim',[]): aim(rig,*q)
    for s,k in p.get('kulak',{'l':.25,'r':.25}).items(): kulak(rig,s,k)
STOIT=dict(aim=[('upperarm_l',(.16,.03,-1)),('lowerarm_l',(.06,-.16,-1)),('hand_l',(.0,-.12,-1)),('upperarm_r',(-.16,.03,-1)),('lowerarm_r',(-.06,-.16,-1)),('hand_r',(0,-.12,-1)),('thigh_l',(.05,-.02,-1)),('thigh_r',(-.07,.02,-1)),('calf_l',(.02,.05,-1)),('calf_r',(-.04,.06,-1))])
def shag(f=0.,k=1.,ruki=1): # шаг: f — фаза 0..1, k — размах
    a=math.sin(f*2*math.pi); A=[]; 
    for s,g,x in(('l',1,1),('r',-1,-1)):
        q=a*g; th=.46*q*k; kn=(.15+.75*max(0,-math.cos(f*2*math.pi)*g))*k*(1 if q<.6 else .5); A+=[('thigh_'+s,(x*.03,-math.sin(th),-math.cos(th))),('calf_'+s,(x*.01,-math.sin(th-kn),-math.cos(th-kn)))]; ft=max(-.5,min(.35,th*.6-kn*.4)); A+=[('foot_'+s,(x*.12,-math.cos(ft)*1,-.38-ft*.5))]
        if ruki: ar=-.42*q*k; A+=[('upperarm_'+s,(x*.13,-math.sin(ar),-math.cos(ar))),('lowerarm_'+s,(x*.03,-math.sin(ar+.42),-math.cos(ar+.42))),('hand_'+s,(0,-math.sin(ar+.5),-math.cos(ar+.5)))]
    return dict(aim=A,rot=[('spine_02','Z',5*a*k),('pelvis','Z',-4*a*k)])
def SIDIT(ruki=True): # сидит, таз над сиденьем; корпус слегка назад
    A=[('thigh_l',(.13,-1,.08)),('thigh_r',(-.13,-1,.08)),('calf_l',(.05,-.5,-1)),('calf_r',(-.05,-.5,-1)),('foot_l',(.06,-1,-.3)),('foot_r',(-.06,-1,-.3))]
    return dict(aim=A+([('upperarm_l',(.2,-.55,-.8)),('lowerarm_l',(-.12,-1,.25)),('hand_l',(-.1,-1,.1)),('upperarm_r',(-.2,-.55,-.8)),('lowerarm_r',(.12,-1,.25)),('hand_r',(.1,-1,.1))] if ruki else []))
