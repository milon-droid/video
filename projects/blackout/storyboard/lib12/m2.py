# Схема «Тоннель → наша дверь» из серии 2 (42-я секунда), собранная в Manim: python -m manim -t -s
from manim import *
config.pixel_width=720; config.pixel_height=1280; config.frame_width=7.2; config.frame_height=12.8
B,O,W='#7ac8f0','#e8c47a','#eef4ff'
class Shema(Scene):
    def construct(s):
        T=lambda t,z,c: Text(t,font='JetBrains Mono',font_size=z,color=c,weight=BOLD)
        k=lambda x,c: RoundedRectangle(corner_radius=.18,width=2.3,height=2.95,color=c,stroke_width=5,fill_color='#0c1424',fill_opacity=.9).move_to([x,3.65,0])
        a,b=k(-2.3,B),k(2.3,O); tun=VGroup(Arc(radius=.5,start_angle=0,angle=PI,color=B,stroke_width=7),Line([-.5,0,0],[-.5,-.6,0],color=B,stroke_width=7),Line([.5,0,0],[.5,-.6,0],color=B,stroke_width=7),Line([-.1,0,0],[-.25,-.6,0],color=B,stroke_width=5),Line([.1,0,0],[.25,-.6,0],color=B,stroke_width=5)).move_to([-2.3,3.8,0]); dv=VGroup(Rectangle(width=.8,height=1.15,color=O,stroke_width=7),Dot([.25,-.05,0],radius=.06,color=O)).move_to([2.3,3.8,0])
        ar=CurvedArrow([-1.1,3.6,0],[1.1,3.6,0],angle=-1.0,color=W,stroke_width=7); q=T('2 мин?',30,'#ff8a70').move_to([0,4.45,0]); s.add(a,b,tun,dv,ar,q,T('ТОННЕЛЬ',21,B).move_to([-2.3,4.8,0]),T('НАША ДВЕРЬ',18,O).move_to([2.3,4.8,0]),T('20:03',42,W).move_to([-2.3,2.6,0]),T('20:05',42,W).move_to([2.3,2.6,0]))
