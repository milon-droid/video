from krita import *
from PyQt5.QtGui import QImage
from PyQt5.QtCore import QByteArray
import traceback
S='/tmp/claude-0/s/539531042971/scratchpad/'
def main(*a):
    try:
        k=Krita.instance(); k.setBatchmode(True); d=k.createDocument(1440,2560,'f','RGBA','U8','',144.0); d.setBatchmode(True); root=d.rootNode()
        for n,f in (('Наш кадр','kb.png'),('Дымка сзади','kbk.png'),('Пыль','kd.png'),('Брызги','ks.png')):
            im=QImage(S+f).convertToFormat(QImage.Format_ARGB32); b=im.constBits(); b.setsize(im.byteCount()); l=d.createNode(n,'paintlayer'); l.setPixelData(QByteArray(bytes(b)),0,0,1440,2560); 
            if f=='ks.png': l.setBlendingMode('screen')
            root.addChildNode(l,None)
        d.refreshProjection(); d.waitForDone(); print(d.saveAs(S+'kamaz-krita.kra')); print(d.exportImage(S+'kout.png',InfoObject())); d.close()
    except Exception: print(traceback.format_exc())
