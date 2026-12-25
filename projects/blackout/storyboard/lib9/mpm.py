# Taichi MPM 2D: снег и песок (по мотивам mpm88/mpm99 из примеров Taichi, Apache-2.0). python mpm.py snow|sand
import sys,numpy as np,taichi as ti; from PIL import Image,ImageFilter
ti.init(arch=ti.cpu,cpu_max_num_threads=2,log_level=ti.ERROR); mode=sys.argv[1]; snow=mode=='snow'
N=192; dx=1/N; dt=6e-5; n=36000 if snow else 42000; vol=(dx*.5)**2; rho=1.; E=(1.4e3 if snow else 2.0e3); nu=.2; mu0=E/(2*(1+nu)); la0=E*nu/((1+nu)*(1-2*nu)); al=np.sqrt(2/3)*2*np.sin(np.radians(34))/(3-np.sin(np.radians(34)))
x=ti.Vector.field(2,float,n); v=ti.Vector.field(2,float,n); C=ti.Matrix.field(2,2,float,n); F=ti.Matrix.field(2,2,float,n); J=ti.field(float,n); gv=ti.Vector.field(2,float,(N,N)); gm=ti.field(float,(N,N)); car=ti.field(float,())
@ti.kernel
def init():
    for p in range(n):
        a=ti.random(); b=ti.random(); x[p]=[.03+a*.94,.035+b*(.21 if snow else .012)]
        if not snow and p%8: x[p]=[.33+a*.34,.30+b*.62]
        v[p]=[0,0]; F[p]=ti.Matrix.identity(float,2); J[p]=1. if snow else 0.
@ti.kernel
def step(cx:float,cv:float):
    for i in ti.grouped(gm): gv[i]=[0,0]; gm[i]=0
    for p in x:
        b=(x[p]/dx-.5).cast(int); fx=x[p]/dx-b; w=[.5*(1.5-fx)**2,.75-(fx-1)**2,.5*(fx-.5)**2]
        F[p]=(ti.Matrix.identity(float,2)+dt*C[p])@F[p]; U,s,V=ti.svd(F[p]); st=ti.Matrix.zero(float,2,2)
        if snow:
            for d in ti.static(range(2)):
                q=ti.min(ti.max(s[d,d],1-2.5e-2),1+5e-3); J[p]*=s[d,d]/q; s[d,d]=q
            J[p]=ti.min(ti.max(J[p],.1),4.); h=ti.exp(8*(1-J[p])); h=ti.min(h,12.); F[p]=U@s@V.transpose(); jj=s[0,0]*s[1,1]
            st=2*mu0*h*(F[p]-U@V.transpose())@F[p].transpose()+ti.Matrix.identity(float,2)*la0*h*jj*(jj-1)
        else:
            e=ti.Vector([ti.log(ti.max(s[0,0],1e-4)),ti.log(ti.max(s[1,1],1e-4))]); tr=e.sum()+J[p]; eh=e-e.sum()/2; m=eh.norm()+1e-9
            if tr>=0: e=ti.Vector([0.,0.]); J[p]=tr
            else:
                J[p]=0.; y=m+(2*la0+2*mu0)/(2*mu0)*tr*al
                if y>0: e=e-eh/m*y
            for d in ti.static(range(2)): s[d,d]=ti.exp(e[d])
            F[p]=U@s@V.transpose(); t=ti.Matrix([[2*mu0*e[0]+la0*e.sum(),0.],[0.,2*mu0*e[1]+la0*e.sum()]]); st=U@t@U.transpose()
        A=-dt*vol*4/dx**2*st+rho*vol*C[p]
        for i in ti.static(range(3)):
            for j in ti.static(range(3)):
                o=ti.Vector([i,j]); dp=(o.cast(float)-fx)*dx; ww=w[i][0]*w[j][1]; gv[b+o]+=ww*(rho*vol*v[p]+A@dp); gm[b+o]+=ww*rho*vol
    for i,j in gm:
        if gm[i,j]>0:
            g=gv[i,j]/gm[i,j]; g[1]-=dt*30; X=i*dx; Y=j*dx
            if snow:   # машина с бампером пробивает занос
                if X<cx and X>cx-.34 and Y>.055+ti.max(0.,(X-(cx-.05))*.8) and Y<.36: g=ti.Vector([cv,ti.max(g[1],0.)])
            else:      # крыша машины
                if X>.33 and X<.67 and Y<.17+.10*(X>.42)*(X<.60): 
                    if g[1]<0: g=ti.Vector([g[0]*.6,0.])
                    if X<.35: g[0]=ti.min(g[0],0.)
                    if X>.65: g[0]=ti.max(g[0],0.)
            if i<4 and g[0]<0: g[0]=0
            if i>N-4 and g[0]>0: g[0]=0
            if j<6: g=ti.Vector([g[0]*.2,ti.max(g[1],0.)])
            gv[i,j]=g
    for p in x:
        b=(x[p]/dx-.5).cast(int); fx=x[p]/dx-b; w=[.5*(1.5-fx)**2,.75-(fx-1)**2,.5*(fx-.5)**2]; nv=ti.Vector.zero(float,2); nc=ti.Matrix.zero(float,2,2)
        for i in ti.static(range(3)):
            for j in ti.static(range(3)):
                dp=ti.Vector([i,j]).cast(float)-fx; g=gv[b+ti.Vector([i,j])]; ww=w[i][0]*w[j][1]; nv+=ww*g; nc+=4*ww*g.outer_product(dp)/dx
        v[p]=nv; C[p]=nc; x[p]=ti.min(ti.max(x[p]+dt*nv,3*dx),1-3*dx)
init(); T=30; cx=-.02; R=[]
for f in range(T):
    for _ in range(190): cv=2.0 if snow else 0; cx+=dt*cv; step(cx,cv)
    R.append((cx,x.to_numpy().astype('f2')))
np.savez_compressed(f'out/mpm-{mode}.npz',cx=np.array([r[0] for r in R]),x=np.stack([r[1] for r in R])); print(mode,np.isfinite(R[-1][1]).all(),R[-1][1].max(0))
