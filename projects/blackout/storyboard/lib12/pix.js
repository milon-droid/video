import { Application, Sprite, Texture, Rectangle } from 'pixi.js'; import * as F from 'pixi-filters'; const W=480,H=600;
window.run=async src=>{const a=new Application();await a.init({width:W,height:H,preference:'webgl',antialias:true,preserveDrawingBuffer:true,background:0});const o={};const B=(t,b)=>new F.AdvancedBloomFilter({threshold:t,bloomScale:b,blur:8,quality:6});const S={
 'pxb-1':[1,()=>[new F.ShockwaveFilter({center:{x:250,y:330},speed:350,amplitude:52,wavelength:150,brightness:1.5,radius:-1,time:.6}),B(.5,.6),new F.RGBSplitFilter({red:{x:-4,y:0},green:{x:0,y:0},blue:{x:4,y:0}})]],
 'pxb-2':[2,()=>[new F.GodrayFilter({angle:-28,gain:.42,lacunarity:2.3,alpha:.6,time:.4,parallel:true})]],
 'pxb-3':[3,()=>[new F.GlitchFilter({slices:12,offset:46,seed:.4,red:{x:6,y:2},green:{x:0,y:0},blue:{x:-6,y:1}}),new F.CRTFilter({curvature:3,lineWidth:2,lineContrast:.3,noise:.2,vignetting:.3,vignettingAlpha:.6,time:2})]],
 'pxb-4':[4,()=>[new F.OldFilmFilter({sepia:.55,noise:.32,noiseSize:1,scratch:.6,scratchDensity:.5,scratchWidth:1.6,vignetting:.32,vignettingAlpha:.85,vignettingBlur:.3,seed:.37})]],
 'pxb-5':[5,()=>[new F.ZoomBlurFilter({strength:.26,center:{x:240,y:330},innerRadius:50})]],
 'pxb-6':[6,()=>[new F.TiltShiftFilter({blur:18,gradientBlur:420,start:{x:0,y:380},end:{x:480,y:380}})]],
 'pxb-7':[7,()=>[B(.55,1.1)]],
 'pxb-8':[8,()=>[new F.DotFilter({scale:.9,angle:.78,grayscale:true})]]};
 for(const k in S){const[f,mk]=S[k],im=new Image();im.src=src[f];await im.decode();const s=new Sprite(Texture.from(im));a.stage.removeChildren();a.stage.addChild(s);a.stage.filters=mk();a.stage.filterArea=new Rectangle(0,0,W,H);a.renderer.render(a.stage);o[k]=a.canvas.toDataURL('image/jpeg',.92)}return o};
