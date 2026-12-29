# постеры на стену: выдуманные, без чужих марок
from PIL import Image, ImageDraw, ImageFont as F
import math,os
D=os.path.dirname(os.path.abspath(__file__)); f=lambda s:F.truetype(D+'/../../../fonts/Inter-Bold.otf',s)
def T(d,y,s,z,c,W): d.text((W/2,y),s,font=f(z),fill=c,anchor='mm')
a=Image.new('RGB',(460,660),'#e8502f'); d=ImageDraw.Draw(a)
for i in range(24):
    t=i*math.pi/12; d.polygon([(230,300),(230+700*math.cos(t),300+700*math.sin(t)),(230+700*math.cos(t+.13),300+700*math.sin(t+.13))],fill='#f0a030')
d.ellipse((90,160,370,440),fill='#fff3dc'); d.rounded_rectangle((170,215,290,385),20,fill='#1b2b4a'); d.polygon([(205,260),(205,340),(270,300)],fill='#fff3dc'); T(d,530,'ЛЕНЬ',104,'#1b2b4a',460); T(d,608,'мировой тур',38,'#1b2b4a',460); a.save(D+'/../assets/post0.png')
a=Image.new('RGB',(420,600),'#123a4a'); d=ImageDraw.Draw(a); d.ellipse((130,70,290,230),fill='#ffd36b')
for k,(c,y) in enumerate((('#1f6f78',270),('#17525e',350),('#0c2a36',430))): d.polygon([(0,600),(0,y+30)]+[(x,y+40*math.sin(x/50+k*2)) for x in range(0,421,10)]+[(420,600)],fill=c)
T(d,520,'ЗАВТРА',72,'#ffd36b',420); T(d,570,'начну точно',30,'#fff3dc',420); a.save(D+'/../assets/post1.png')
a=Image.new('RGB',(540,360),'#f4d9a8'); d=ImageDraw.Draw(a); T(d,120,'ВСТАТЬ',88,'#b3271e',540); T(d,215,'В 9:00',88,'#b3271e',540); d.line((40,225,500,105),fill='#222',width=10); T(d,305,'в 10:00 (в 11:00)',42,'#222',540); a.save(D+'/../assets/post2.png')
