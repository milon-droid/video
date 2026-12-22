from krita import *
from PyQt5.QtGui import QImage
from PyQt5.QtCore import QByteArray
import traceback,json
S='/tmp/claude-0/s/539531042971/scratchpad/'
def main(*a):
    try:
        k=Krita.instance(); k.setBatchmode(True); J=json.load(open(S+'kx.json'))
        for key,ls in J.items():
            d=k.createDocument(1440,2560,key,'RGBA','U8','',144.0); d.setBatchmode(True); root=d.rootNode()
            for n,f,m in ls:
                im=QImage(S+f).convertToFormat(QImage.Format_ARGB32); b=im.constBits(); b.setsize(im.byteCount()); l=d.createNode(n,'paintlayer'); l.setPixelData(QByteArray(bytes(b)),0,0,1440,2560); l.setBlendingMode(m); root.addChildNode(l,None)
            d.refreshProjection(); d.waitForDone(); d.saveAs(S+'kx_'+key+'.kra'); print(key,d.exportImage(S+'kxo_'+key+'.png',InfoObject()))
            if key=='sky': print([f for f in k.filters()])
            d.close()
    except Exception: print(traceback.format_exc())
