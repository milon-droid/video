"""Обтекание квадрата и круга: решёточный Больцман (D2Q9), потом пути частиц → ui/veter.js"""
import numpy as np, json, os
NX, NY = 260, 150; cx = np.array([0,1,0,-1,0,1,-1,-1,1]); cy = np.array([0,0,1,0,-1,1,1,-1,-1]); w = np.array([4/9]+[1/9]*4+[1/36]*4); opp = [0,3,4,1,2,7,8,5,6]
def sim(kind, U=.09, nu=.012, steps=5200, keep=110, ev=14):
    x, y = np.mgrid[0:NX, 0:NY]; X, Y, r = 80, 75, 20; S = (np.hypot(x-X, y-Y) < r) if kind == 'c' else ((abs(x-X) < r) & (abs(y-Y) < r)); om = 1/(3*nu+.5)
    ux = np.full((NX,NY), U); uy = 1e-3*np.sin(y/9.); rho = np.ones((NX,NY)); feq = lambda rho,ux,uy: np.stack([w[i]*rho*(1+3*(cx[i]*ux+cy[i]*uy)+4.5*(cx[i]*ux+cy[i]*uy)**2-1.5*(ux**2+uy**2)) for i in range(9)]); f = feq(rho,ux,uy); f0 = f[:,0].copy(); out = []
    for s in range(steps):
        f = np.stack([np.roll(np.roll(f[i],cx[i],0),cy[i],1) for i in range(9)]); b = f[:,S].copy(); f[:,S] = b[opp]; f[:,0] = f0; f[:,-1] = f[:,-2]; rho = f.sum(0); ux = (f*cx[:,None,None]).sum(0)/rho; uy = (f*cy[:,None,None]).sum(0)/rho; fe = feq(rho,ux,uy); fn = f-om*(f-fe); fn[:,S] = f[:,S]; f = fn
        if s >= steps-keep*ev and (s-(steps-keep*ev)) % ev == 0: q = np.stack([ux,uy]); q[:,S] = 0; out.append(q.astype('f4'))
    return out, S
def paths(k):
    F, S = sim(k); rs = np.random.RandomState(1); n = 420; P = np.stack([rs.uniform(0,NX,n), rs.uniform(2,NY-2,n)]); R = []
    for a in range(-1, len(F)*1):
        q = F[max(a,0)]
        for _ in range(30 if a < 0 else 1):
            i, j = np.clip(P[0].astype(int),0,NX-1), np.clip(P[1].astype(int),0,NY-1); V = q[:,i,j]; P = P+V*14*1.5; bad = (P[0]>NX-2)|S[np.clip(P[0].astype(int),0,NX-1),np.clip(P[1].astype(int),0,NY-1)]|(P[1]<1)|(P[1]>NY-2); P[0,bad] = rs.uniform(0,6,bad.sum()); P[1,bad] = rs.uniform(2,NY-2,bad.sum())
        if a >= 0: R.append([[round(float(u),1) for u in P[0]],[round(float(u),1) for u in P[1]]])
    return R
if __name__ == '__main__':
    from multiprocessing import Pool
    with Pool(2) as p: s, c = p.map(paths, ['s','c'])
    open(os.path.dirname(os.path.abspath(__file__))+'/../ui/veter.js','w').write('window.VET='+json.dumps({'s':s,'c':c},separators=(',',':')))
