"""Куски хроники → кадры assets/ff/<имя>/0001.jpg (16:9, 30 к/с). Окно сдвигается так, чтобы внутри не было чужой склейки.
python3 -I src/film/clips.py <папка dl> <папка cuts> <папка вывода> [имена…]"""
import sys,os,subprocess,json,shutil
from concurrent.futures import ThreadPoolExecutor as T
DL,CU,OUT=sys.argv[1:4];only=sys.argv[4:]
PF='crop=iw*.748:iw*.748*9/16:iw*.126:ih*.02';F14='crop=iw*.748:iw*.748*9/16:iw*.126:ih*.015';A43='crop=iw:iw*9/16:0:(ih-iw*9/16)*{}';AH='crop=iw*.70:iw*.70*9/16:iw*.145:(ih-oh)*.45'
MR=lambda y=.3:f'crop=iw*.735:iw*.735*9/16:iw*.132:(ih-oh)*{y}'
IR='crop=iw*.84:ih*.84:iw*.08:ih*.16'
n=lambda y=.4:A43.format(y)
C={ # имя: файл, секунда, длина, кадрирование
'cic1':('737483',31,5,''),'cic2':('737483',76,4,''),'cic3':('737483',98,4,''),'op':('px38779108',2,8,''),'ctl':('px28886877',1,7,''),'air':('px36248500',.1,2.3,''),'safe':('px6573544',.4,3.4,''),
# свободная съёмка вместо 3D (Pexels — бесплатная лицензия; 611043 — NATO Channel через DVIDS, с подписью; print47 — общественное достояние)
'pump':('px39051310',1.5,8,''),'drum':('px2674784',.5,5,''),'tkd':('px4911815',1,9,''),'tkd2':('px4911815',17,6,''),'tkf':('px9654558',1,6,''),'shred':('px11798288',50,6,''),'usb':('px17741155',2.2,3.4,''),'usb2':('px17741155',7.4,3.4,''),'ink':('px11137423',3,6,''),'sign':('px8439245',.5,5,''),'serv':('px5028622',8,7,''),'money':('px5909916',5,6,''),'mtn':('px3059062',1,8,''),'mtn2':('px3059062',8.5,6,''),'press':('px38826405',1,5,''),'teh':('px9431571',0,9,''),'teh2':('px9431576',0,9,''),'tehs':('px3078540',0,8,''),'night':('px10557668',2,7,''),
'mfloor':('minedet',2.5,6,'crop=iw*.96:ih*.96'),'plume':('611043',20.15,3.3,''),'mdiv':('611043',54.9,4,''),'msonar':('611043',46.6,1.9,''),'press47':('print47',48,8,n(.4)),'type47':('print47',91.4,5,n(.5)),'sheet47':('print47',126,5,n(.4)),
'l1':('1034785',5,2.6,''),'l2':('1034785',9,3,''),'l3':('1034785',24,2.5,''),'jet1':('1034784',12,3,''),'jet2':('1034784',23,3,''),'moab':('1034786',15.5,5,IR),'ir1':('1034794',0,3,'crop=iw*.84:ih*.84:iw*.08:ih*.16'),'ir2':('1034794',17,4,'crop=iw*.84:ih*.84:iw*.08:ih*.16'),'ir3':('1034788',2,4,IR),'ir4':('1034788',14,4,IR),
'tk1':('1006058',3,8,'crop=iw*.83:ih*.83:0:ih*.08'),'tk2':('1007639',20,4,''),'tk3':('1015574',15,1.9,''),'tk4':('1007639',13,5,''),'day1':('997733',24,5,''),'day2':('997733',40,5,''),'day3':('997733',54,4,''),'deck1':('1034789',8,2.4,''),'deck2':('1034789',15,3,''),'carr':('476132',40,8,''),
'ohill':('bp56',190,5,PF),'orig':('bp56',238,4,PF),'orig2':('bp56',310,5,PF),'opipe':('bp56',456,4,PF),'oref':('bp56',528,4,PF),'oref2':('bp56',696,5,PF),'oref3':('bp56',840,5,PF),'omen':('bp56',168,4,PF),'oship':('bp56',1198,6,PF),'osmoke':('bp56',1224,4,PF),'ogun':('bp56',264,4,PF),
'street':('iran54',318,7,n(.35)),'street2':('persia60',143,5,PF),'street3':('persia60',160,4,PF),'mos':('merev',926,12,MR(.2)),'mref':('merev',908,6,MR()),'shah1':('merev',840,6,MR(.2)),'shah2':('merev',944,6,MR(.2)),'sh59':('shah59',6,5,n(.3)),'shfw':('shah59',20,5,n()),'pal':('persia60',354,5,PF),
'atit':('atoms',18,4,n(.5)),'aplant':('atoms',440,4,n()),'adial':('atoms',500,4,n()),'apan':('atoms',578,5,n()),'alab':('atoms',720,5,n()),'aend':('atoms',1019,5,n(.5)),
'f14a':('f14',602,4,F14),'f14b':('f14',783,5,F14),'f14c':('f14',588,4,F14),'f14d':('f14',210,3,F14),'weave1':('persia60',592,5,PF),'weave2':('persia60',609,6,PF),'weave3':('persia60',625,5,PF),'carpet':('persia60',640,5,PF),'perse1':('persia60',1232,5,PF),'perse2':('persia60',1248,5,PF),'perse3':('persia60',1424,3,PF),
'rev1':('merev',1251,3.4,MR(.3)),'rev2':('merev',1263,4,MR(.3)),'rev3':('merev',1336,8,MR(.3)),'ab1':('abc79',40,4,n(.3)),'ab2':('abc79',680,4,n(.3)),'ab3':('abc79',760,4,n(.3)),
'w1':('war80',50,4,n()),'w2':('war80',144,5,n()),'w3':('war80',216,4,n()),'w4':('war80',336,4,n()),'w5':('war80',552,4,n()),'t1':('war80',1440,4,n()),'t2':('war80',1488,5,n()),'t3':('war80',1512,4,n()),'t4':('war80',1584,5,n()),'t5':('war80',1608,4,n()),'t6':('war80',1656,5,n()),'burn':('war80',1824,5,n()),
'ma1':('673804',49,5,AH),'ma2':('673804',145,3,AH),'ma3':('673804',185,5,AH),'ma4':('673804',158,4,AH),'oba':('obama',64,7,''),'b1':('967783',1,6,''),'b2':('967783',9,6,''),'b3':('967783',47,7,''),'b4':('967783',64,7,''),
'mop1':('968143',11,6,'crop=iw*.53:ih*.53:iw*.238:ih*.2'),'mop2':('968143',28,7,'crop=iw*.68:ih*.68:iw*.155:ih*.06'),'mop3':('968143',39,4,'crop=iw*.68:ih*.68:iw*.155:ih*.02'),'bl1':('1007639',0,4,''),'bl2':('1007639',30,1.9,''),'bl3':('1003055',6,6,''),'usb0':('atoms',960,3,n())}
HD={'611043','737483',*[f'px{i}' for i in(39051310,2674784,4911815,9654558,11798288,17741155,11137423,8439245,5028622,5909916,3059062,38826405,9431571,9431576,3078540,10557668,38779108,28886877,36248500,6573544)],'1034785','1034784','1034786','1034794','1034788','1006058','1007639','1015574','997733','1034789','476132','967783','1003055','obama'}
def win(f,t,d):
    p=f'{CU}/{f}.txt';c=[float(x) for x in open(p)] if os.path.exists(p) else [];c=[-1]+sorted(c)+[1e9];best=None
    for a,b in zip(c,c[1:]):
        a=max(a,0)+.09;b-=.09
        if b-a<min(d,2.2):continue
        s=min(max(t,a),max(a,b-d));e=min(s+d,b);q=abs(s-t)+(d-(e-s))*1.5
        if best is None or q<best[0]:best=(q,s,e-s)
    return best
def go(k):
    f,t,d,cr=C[k];q,s,l=win(f,t,d);o=f'{OUT}/{k}';shutil.rmtree(o,ignore_errors=True);os.makedirs(o);w=1600 if f in HD else 1280
    vf=','.join(x for x in[cr,'hqdn3d=2:2:5:5' if f not in HD else '',f'scale={w}:{w*9//16}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{w*9//16}','fps=30'] if x)
    subprocess.run(['ffmpeg','-v','error','-ss',f'{s:.3f}','-i',f'{DL}/{f}.mp4','-t',f'{l:.3f}','-vf',vf,'-q:v','3',o+'/%04d.jpg']);return k,f,round(s,2),round(l,2),len(os.listdir(o))
with T(3) as p:R=list(p.map(go,[k for k in C if not only or k in only]))
M=json.load(open(OUT+'/clips.json')) if os.path.exists(OUT+'/clips.json') else {}
M.update({r[0]:{'src':r[1],'t':r[2],'n':r[4]} for r in R});json.dump(M,open(OUT+'/clips.json','w'));[print(*r) for r in R if r[3]<2.5 or abs(r[2]-C[r[0]][1])>4]
