# Схема испытания 22.10.1962 (Manim): три шага
from manim import *; import numpy as np
config.pixel_width=864; config.pixel_height=1440; config.frame_height=16; config.frame_width=9.6; config.background_color='#0a0f1e'; F='Montserrat'
def base(sc,cap):
    sc.add(*[Dot([np.random.default_rng(i).uniform(-4.8,4.8),np.random.default_rng(i+99).uniform(-1,8),0],radius=.02+.02*(i%3),color='#c8d8ff',fill_opacity=.7) for i in range(90)])
    e=Circle(radius=26,color='#5a8ad8',stroke_width=5).move_to([0,-31.2,0]); e.set_fill('#16264a',1); a=Annulus(26,26.55,color='#4a7ad0',fill_opacity=.28,stroke_width=0).move_to(e); sc.add(a,e)
    x=np.linspace(-3.7,3.9,20); y=[-31.2+np.sqrt(26**2-t*t) for t in x]; T=VGroup(*[Line([a,b,0],[a,b+.42,0],stroke_width=4,color='#8a98b8') for a,b in zip(x,y)]); W=VMobject(color='#ffb050',stroke_width=6).set_points_smoothly([[a,b+.40,0] for a,b in zip(x,y)])
    sc.add(T,W); [sc.add(Text(t,font=F,font_size=30,color='#e8ecf8').move_to([a,-6.25,0])) for t,a in (('Жезказган',-3.2),('Караганда',2.9))]; sc.add(Text(cap,font=F,font_size=36,weight=BOLD,color='#ffffff').move_to([0,7.2,0])); return W
P0=np.array([-2.6,3.9,0])
def star(sc,k=1): [sc.add(Circle(radius=r*k,stroke_width=0,fill_opacity=o,color=c).move_to(P0)) for r,o,c in ((1.5,.10,'#ffd9a0'),(1.0,.18,'#ffd9a0'),(.6,.4,'#ffe6c0'),(.3,1,'#ffffff'))]
class A(Scene):
    def construct(s): base(s,'1. Взрыв в космосе'); star(s); s.add(DashedLine(P0,[-2.6,-5.2,0],color='#8aa0d0',stroke_width=4)); s.add(Text('290 км',font=F,font_size=42,color='#ffd9a0',weight=BOLD).move_to([-1.05,-.6,0]))
class B(Scene):
    def construct(s):
        base(s,'2. Удар поля'); star(s,.8)
        for i,r in enumerate(np.linspace(1.9,9.0,8)): s.add(Arc(radius=r,start_angle=-PI*.88,angle=PI*.80,arc_center=P0,color=interpolate_color(ManimColor('#fff0c8'),ManimColor('#ff5a3a'),i/7),stroke_width=9-i*.7,stroke_opacity=1-i*.09))
class C(Scene):
    def construct(s):
        W=base(s,'3. Линия мертва'); s.add(W.copy().set_stroke('#ff4a2a',26,.28),W.copy().set_stroke('#fff0c0',7,1)); 
        for i in range(9): p=W.point_from_proportion(i/8*.98+.01); s.add(Star(n=7,outer_radius=.32,inner_radius=.1,color='#ffe080',fill_opacity=1,stroke_width=0).move_to(p).rotate(i))
        s.add(Text('570 км линии',font=F,font_size=50,color='#ffb050',weight=BOLD).move_to([0,-.9,0]),Text('вышли из строя',font=F,font_size=32,color='#e8ecf8').move_to([0,-1.9,0]),Arrow([0,-2.4,0],[.2,-4.4,0],color='#ffb050',stroke_width=6))
