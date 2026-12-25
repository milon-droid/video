# MediaPipe на кадрах фильма (CC BY): python md.py <куда>
import sys,cv2,numpy as np,mediapipe as mp; from mediapipe.tasks.python import vision as V,BaseOptions as B; O=sys.argv[1]
c=cv2.VideoCapture('src/tears_of_steel_720p.mov')
def fr(t): c.set(0,t*1000); return c.read()[1]
I=lambda a:mp.Image(mp.ImageFormat.SRGB,cv2.cvtColor(a,4)); OR,WH=(50,160,255),(255,255,255)
P=V.PoseLandmarker.create_from_options(V.PoseLandmarkerOptions(base_options=B(model_asset_path='mod/pose_landmarker_heavy.task'),num_poses=4,output_segmentation_masks=True)); F=V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(base_options=B(model_asset_path='mod/face_landmarker.task'),num_faces=4,output_face_blendshapes=True)); K=V.HandLandmarker.create_from_options(V.HandLandmarkerOptions(base_options=B(model_asset_path='mod/hand_landmarker.task'),num_hands=4,min_hand_detection_confidence=.3))
S=[(11,12),(11,13),(13,15),(12,14),(14,16),(11,23),(12,24),(23,24),(23,25),(25,27),(24,26),(26,28),(0,11),(0,12)]; HS=[(0,1),(1,2),(2,3),(3,4),(0,5),(5,6),(6,7),(7,8),(5,9),(9,10),(10,11),(11,12),(9,13),(13,14),(14,15),(15,16),(13,17),(0,17),(17,18),(18,19),(19,20)]
def dr(a,q,S,w=5): 
    h,b=a.shape[:2]; p=[(int(l.x*b),int(l.y*h)) for l in q]
    for i,j in S: cv2.line(a,p[i],p[j],OR,w,16)
    for i in {i for s in S for i in s}: cv2.circle(a,p[i],w,WH,-1,16)
def crop(a,cx):
    h,w=a.shape[:2]; b=int(h*.8); x=int(np.clip(cx*w-b/2,0,w-b)); return cv2.resize(a[:,x:x+b],(480,600),interpolation=cv2.INTER_AREA)
def sv(n,a,b,cx): cv2.imwrite(f'{O}/md{n}-a.jpg',crop(a,cx),[1,90]); cv2.imwrite(f'{O}/md{n}-b.jpg',crop(b,cx),[1,90])
def cxs(q): return float(np.mean([l.x for r in q for l in r]))
a=fr(26); r=P.detect(I(a)); b=a.copy(); [dr(b,q,S) for q in r.pose_landmarks]; print('двое',len(r.pose_landmarks)); sv(2,a,b,cxs(r.pose_landmarks) if r.pose_landmarks else .5)
best=None
for t in list(range(395,415,2))+list(range(61,75,3))+list(range(290,300,2)):
    a=fr(t); r=K.detect(I(a)); 
    if r.hand_landmarks and (best is None or len(r.hand_landmarks)>best[0]): best=(len(r.hand_landmarks),t,a,r)
if best: a,r=best[2:]; b=a.copy(); [dr(b,q,HS,3) for q in r.hand_landmarks]; print('кисти',best[:2]); sv(3,a,b,cxs(r.hand_landmarks[:1]))
a=fr(385); r=F.detect(I(a)); b=(a*.55).astype('u1'); h,w=a.shape[:2]
for q in r.face_landmarks: [cv2.circle(b,(int(l.x*w),int(l.y*h)),2,(120,230,255),-1,16) for l in q]
print('лицо',len(r.face_landmarks)); sv(4,a,b,cxs(r.face_landmarks))
from PIL import Image,ImageDraw,ImageFont
bs=sorted(r.face_blendshapes[0],key=lambda s:-s.score); RU={'browInnerUp':'брови вверх','browDownLeft':'левая бровь вниз','browDownRight':'правая бровь вниз','eyeSquintLeft':'прищур слева','eyeSquintRight':'прищур справа','eyeLookInLeft':'взгляд вбок','eyeLookOutRight':'взгляд вбок','mouthPressLeft':'губы сжаты','jawOpen':'рот открыт','eyeBlinkLeft':'веко слева','eyeBlinkRight':'веко справа','eyeLookUpLeft':'взгляд вверх','eyeLookDownLeft':'взгляд вниз','mouthShrugLower':'нижняя губа','eyeLookInRight':'взгляд вбок','eyeLookOutLeft':'взгляд вбок','mouthFrownLeft':'уголок вниз','mouthRollLower':'губа внутрь'}; seen=[]
for s in bs:
    k=RU.get(s.category_name)
    if k and k not in [x[0] for x in seen]: seen.append((k,s.score))
g=crop(a,cxs(r.face_landmarks)); im=Image.fromarray(cv2.cvtColor((g*.4).astype('u1'),4)); d=ImageDraw.Draw(im); ft=ImageFont.truetype('/home/user/video/projects/blackout/remotion/public/fonts/Rubik-VF.ttf',22)
for i,(k,s) in enumerate(seen[:7]): d.text((36,120+i*62),f'{k}: {round(s*100)}%',font=ft,fill='#fff'); d.rectangle((36,152+i*62,36+400*s,162+i*62),fill='#ffaa5e')
im.save(f'{O}/md5-b.jpg',quality=90); cv2.imwrite(f'{O}/md5-a.jpg',g); print(seen[:5])
a=fr(277); r=P.detect(I(a)); m=r.segmentation_masks[0].numpy_view(); m=m[...,None] if m.ndim==2 else m; bgi=cv2.imread('/home/user/video/projects/blackout/remotion/public/arka/zakat.jpg'); k=max(w/bgi.shape[1],h/bgi.shape[0]); bgi=cv2.resize(bgi,None,fx=k,fy=k)[:h,:w]; b=(a*m+bgi*(1-m)).astype('u1'); sv(6,a,b,cxs(r.pose_landmarks)); print('фон ок')
