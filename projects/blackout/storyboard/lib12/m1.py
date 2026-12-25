# Manim: восемь схем. manim -s кадр 480×600
from manim import *
import numpy as np
config.background_color='#0e1630'; config.pixel_width=480; config.pixel_height=600; config.frame_width=6.4; config.frame_height=8
A,Bl,G,R,M='#ffb040','#7ac8ff','#8fe0a0','#ff6a5a','#9fb0cc'
T=lambda s,z=26,c='#ffffff': Text(s,font='Rubik',font_size=z,color=c,weight=BOLD)
class S1(Scene):
    def construct(s):
        ax=Axes(x_range=[0,24,6],y_range=[0,10,2],x_length=5.2,y_length=4.6,axis_config={'color':M,'stroke_width':3}).shift(DOWN*.4); g=ax.plot(lambda x:8 if x<20.05 else .1,color=A,stroke_width=7,use_smoothing=False,discontinuities=[20.05]); d=DashedLine(ax.c2p(20.05,0),ax.c2p(20.05,9.6),color=R,stroke_width=5); s.add(ax,ax.get_area(g,x_range=[0,20],color=[A,'#7a3a10'],opacity=.6),g,d,T('свет в городе').to_edge(UP,buff=.4),T('20:03',24,R).next_to(d,UP,buff=.08),*[T(str(h),18,M).next_to(ax.c2p(h,0),DOWN,buff=.12) for h in (6,12,18)])
class S2(Scene):
    def construct(s):
        t=T('как импульс губит технику').scale(.72).to_edge(UP,buff=.4); h=Circle(.4,color=WHITE,fill_color=A,fill_opacity=1).shift(UP*2.3); w=VGroup(*[Arc(radius=.7+i*.5,start_angle=-2.5,angle=1.86,color=A,stroke_width=7-i*1.2,arc_center=h.get_center()) for i in range(4)]); l=Line(LEFT*2.7+DOWN*1,RIGHT*2.7+DOWN*1,color=M,stroke_width=6); p=VGroup(*[Line([x,-1,0],[x,-2.9,0],color=M,stroke_width=8) for x in (-2.2,2.2)]); ar=VGroup(*[Arrow([x,-1.35,0],[x+1,-1.35,0],color=R,buff=0,stroke_width=8) for x in (-1.7,-.5,.7)]); b=Square(.9,color=R,fill_opacity=.4).shift(DOWN*2.5); s.add(t,h,w,l,p,ar,b,Cross(b,stroke_color=R,stroke_width=8),T('ток в проводах',22,R).shift(DOWN*.55))
class S3(Scene):
    def construct(s):
        s.add(T('что сломалось, что живо').scale(.8).to_edge(UP,buff=.4)); 
        for i,(a,ok) in enumerate((('телефон',0),('лифт',0),('светофор',0),('старый КамАЗ',1),('свечи',1),('рация в железе',1))): y=2.1-i*.95; r=RoundedRectangle(corner_radius=.15,width=5.4,height=.75,color=G if ok else R,fill_opacity=.22).shift(UP*y); q=Line([-.13,0,0],[0,-.14,0],color=G,stroke_width=8).append_points(Line([0,-.14,0],[.24,.2,0]).points) if ok else Cross(Square(.3),stroke_color=R,stroke_width=8); s.add(r,T(a,24).move_to(r).align_to(r,LEFT).shift(RIGHT*.3),q.move_to(r.get_right()+LEFT*.5))
class S4(Scene):
    def construct(s):
        P={'Алихан':(0,1.9),'Бека':(-2,.6),'Диас':(2,.6),'Нұрсұлтан':(-1.5,-1.4),'Аружан':(1.9,-1.5),'девочка':(-2,-3)}; L=[('Алихан','Бека',G),('Алихан','Диас',G),('Диас','Аружан',A),('Нұрсұлтан','девочка',Bl),('Алихан','Нұрсұлтан',G)]
        for a,b,c in L: s.add(Line([*P[a],0],[*P[b],0],color=c,stroke_width=7))
        for n,p in P.items(): s.add(Circle(.62,color=WHITE,fill_color='#2a3a6a',fill_opacity=1,stroke_width=4).move_to([*p,0]),T(n,17).move_to([*p,0]))
        s.add(T('кто с кем связан').scale(.9).to_edge(UP,buff=.4))
class S5(Scene):
    def construct(s):
        f=lambda x:1.1*np.sin(3*x)*np.exp(-.12*(x+2.6)**1.6 if x>-2.6 else 0); a=FunctionGraph(f,x_range=[-2.7,2.7],color=Bl,stroke_width=6).shift(UP*1.2); q=FunctionGraph(lambda x:.9*np.sign(np.sin(6*x)) if abs(x)>.9 else .12*np.sin(60*x),x_range=[-2.7,2.7,.01],color=R,stroke_width=5,use_smoothing=False).shift(DOWN*2); s.add(T('сигнал рации').to_edge(UP,buff=.4),a,q,T('уходит всё дальше',20,M).next_to(a,DOWN,buff=.25),T('помеха глушит середину',20,M).next_to(q,DOWN,buff=.25))
class S6(Scene):
    def construct(s):
        c=Circle(2.2,color=M,stroke_width=5).shift(DOWN*.4); s.add(T('уйдёт за час пешком').scale(.8).to_edge(UP,buff=.4)); [s.add(Circle(r,color=k,fill_opacity=.16,stroke_width=5).shift(DOWN*.4),T(t,20,k).move_to([0,r-.4+.02,0]).shift(DOWN*.27)) for r,k,t in ((2.7,G,'60 мин'),(1.8,A,'40 мин'),(.95,R,'20 мин'))]; s.add(Dot([0,-.4,0],radius=.13,color=WHITE))
class S7(Scene):
    def construct(s):
        s.add(T('почему выбрали запад').scale(.8).to_edge(UP,buff=.4)); r=Dot([0,2.2,0],radius=.18,color=WHITE); s.add(r)
        for x,t,k,sub in ((-2,'север','#7ac8ff',('мороз','нет людей')),(0,'город',R,('опасно','нет воды')),(2,'запад',G,('река','родня'))): 
            n=RoundedRectangle(corner_radius=.15,width=1.75,height=.7,color=k,fill_opacity=.3).move_to([x,.6,0]); s.add(Line(r.get_center(),n.get_top(),color=k,stroke_width=6),n,T(t,22).move_to(n))
            for i,q in enumerate(sub): m=RoundedRectangle(corner_radius=.12,width=1.75,height=.6,color=M,stroke_width=2).move_to([x,-.6-i*.85,0]); s.add(Line(n.get_bottom() if not i else [x,-.9,0],m.get_top(),color=k,stroke_width=4),m,T(q,17).move_to(m))
        s.add(Arrow([2,-2.3,0],[2,-3.3,0],color=G,stroke_width=10,buff=0))
class S8(ThreeDScene):
    def construct(s):
        s.set_camera_orientation(phi=62*DEGREES,theta=-50*DEGREES,zoom=.72); f=lambda u,v:np.array([u,v,1.7*np.exp(-(u*u+v*v)/2.2)*np.cos(2.6*np.sqrt(u*u+v*v))]); q=Surface(f,u_range=[-3,3],v_range=[-3,3],resolution=(28,28),checkerboard_colors=['#3a68b0','#7ac8ff'],stroke_width=.6); s.add(q); t=T('волна в объёме').to_edge(UP,buff=.4); s.add_fixed_in_frame_mobjects(t)
