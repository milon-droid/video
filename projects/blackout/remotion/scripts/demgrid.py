import sys, math, json, numpy as np
from PIL import Image
# Сетка рельефа 150 м вокруг точки сцены из тайлов Copernicus DEM GLO-30 (скачать 4 тайла N42/N43 × E076/E077 с copernicus-dem-30m.s3.amazonaws.com в папку DEM_DIR).
# python3 -I scripts/demgrid.py <lat> <lon> public/s3d/dem-<сцена>.bin ; печатает h0 (высота точки) — вписать в World3D.tsx
import os
D=os.environ.get('DEM_DIR','/tmp/dem')+'/'
T={}
for la,lo,f in [(43,76,'N43_00_E076.tif'),(42,76,'N42_00_E076.tif'),(43,77,'N43_00_E077.tif'),(42,77,'N42_00_E077.tif')]:
    T[(la,lo)]=np.array(Image.open(D+f),dtype=np.float32)
def h(lat,lon):
    la,lo=int(math.floor(lat)),int(math.floor(lon)); a=T[(la,lo)]; n=a.shape[1]
    r=(la+1-lat)*a.shape[0]-.5; c=(lon-lo)*n-.5; r=min(max(r,0),a.shape[0]-1.001); c=min(max(c,0),n-1.001)
    i,j=int(round(r)),int(round(c)); return float(a[max(0,i-2):i+3,max(0,j-2):j+3].min())  # минимум 150 м: убирает дома/деревья (DSM → почти DTM)
lat0,lon0=float(sys.argv[1]),float(sys.argv[2]); out=sys.argv[3]
kx,ky=111320*math.cos(math.radians(lat0)),110540
X0,X1,Z0,Z1,S=-30000,30000,-42000,12000,150
nx,nz=(X1-X0)//S+1,(Z1-Z0)//S+1
g=np.zeros((nz,nx),np.int16)
for iz in range(nz):
    lat=lat0+(Z0+iz*S)/ky
    for ix in range(nx): g[iz,ix]=int(round(h(lat,lon0+(X0+ix*S)/kx)))
g.astype('<i2').tofile(out)
print(json.dumps(dict(x0=X0,z0=Z0,step=S,nx=nx,nz=nz,h0=float(h(lat0,lon0)),max=int(g.max()))))
