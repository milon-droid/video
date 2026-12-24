# Схема испытания 22.10.1962 (Manim): три шага
from manim import *; import numpy as np
config.pixel_width=540; config.pixel_height=960; config.frame_rate=25; config.frame_height=17.0667; config.frame_width=9.6; config.background_color='#0a0f1e'; F='Montserrat'
def base(sc,cap):
    sc.add(*[Dot([np.random.default_rng(i).uniform(-4.8,4.8),np.random.default_rng(i+99).uniform(-1,8),0],radius=.02+.02*(i%3),color='#c8d8ff',fill_opacity=.7) for i in range(90)])
    e=Circle(radius=26,color='#5a8ad8',stroke_width=5).move_to([0,-31.2,0]); e.set_fill('#16264a',1); a=Annulus(26,26.55,color='#4a7ad0',fill_opacity=.28,stroke_width=0).move_to(e); sc.add(a,e)
    x=np.linspace(-3.7,3.9,20); y=[-31.2+np.sqrt(26**2-t*t) for t in x]; T=VGroup(*[Line([a,b,0],[a,b+.42,0],stroke_width=4,color='#8a98b8') for a,b in zip(x,y)]); W=VMobject(color='#ffb050',stroke_width=6).set_points_smoothly([[a,b+.40,0] for a,b in zip(x,y)])
    sc.add(T,W); [sc.add(Text(t,font=F,font_size=30,color='#e8ecf8').move_to([a,-6.25,0])) for t,a in (('Жезказган',-3.2),('Караганда',2.9))]; sc.add(Text(cap,font=F,font_size=36,weight=BOLD,color='#ffffff').move_to([0,7.2,0])); return W
P0=np.array([-2.6,3.9,0])
def star(sc,k=1): [sc.add(Circle(radius=r*k,stroke_width=0,fill_opacity=o,color=c).move_to(P0)) for r,o,c in ((1.5,.10,'#ffd9a0'),(1.0,.18,'#ffd9a0'),(.6,.4,'#ffe6c0'),(.3,1,'#ffffff'))]

class D(Scene):
    def construct(s):
        W=base(s,''); t1=Text('290 км над землёй',font=F,font_size=40,weight=BOLD).move_to([0,7.2,0]); r=Dot([-2.6,-5.2,0],radius=.12,color='#ffffff'); l=TracedPath(r.get_center,stroke_color='#8aa0d0',stroke_width=4)
        s.add(l,r); s.play(r.animate.move_to(P0),FadeIn(t1),run_time=1.1,rate_func=rush_from)
        s.play(*[GrowFromCenter(Circle(radius=q*.8,stroke_width=0,fill_opacity=o,color=c).move_to(P0)) for q,o,c in ((1.5,.12,'#ffd9a0'),(1.0,.2,'#ffd9a0'),(.6,.45,'#ffe6c0'),(.3,1,'#ffffff'))],run_time=.25)
        A=[Arc(radius=.6,start_angle=-PI*.88,angle=PI*.80,arc_center=P0,color=interpolate_color(ManimColor('#fff0c8'),ManimColor('#ff5a3a'),i/6),stroke_width=9-i*.7) for i in range(7)]
        s.play(LaggedStart(*[a.animate.scale(16,about_point=P0).set_stroke(opacity=.1) for a in A],lag_ratio=.12),run_time=1.7)
        g=W.copy().set_stroke('#ff4a2a',26,.35); h=W.copy().set_stroke('#fff0c0',8,1); s.play(FadeOut(*A),Create(g),Create(h),run_time=.7)
        S=[Star(n=7,outer_radius=.34,inner_radius=.1,color='#ffe080',fill_opacity=1,stroke_width=0).move_to(W.point_from_proportion(i/8*.98+.01)).rotate(i) for i in range(9)]
        s.play(LaggedStart(*[GrowFromCenter(q) for q in S],lag_ratio=.15),FadeIn(Text('570 км линии',font=F,font_size=50,color='#ffb050',weight=BOLD).move_to([0,-.9,0]),shift=UP*.3),FadeIn(Text('вышли из строя',font=F,font_size=32,color='#e8ecf8').move_to([0,-1.9,0])),run_time=1); s.wait(.7)
