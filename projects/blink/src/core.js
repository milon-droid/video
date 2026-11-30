// «DON'T BLINK» — кино-ночь: three.js со светом и тенями → HDR → пост-шейдер (ACES, грейд, блум, зерно,
// размытые края взгляда, веки, слеза, сбои, скример, «гравюра»/«укиё-э» для научной части).
import * as THREE from 'three';
export { THREE };

export const RS = window.RENDER_SCALE || 1;                  // 1 = 720p
export const W = Math.round(720 * RS), H = Math.round(1280 * RS), K = W / 1080; // 2D пишем в сетке 1080×1920
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const win = (t, a, b) => clamp((t - a) / (b - a));
export const sm = k => k * k * (3 - 2 * k);
export const outE = k => 1 - Math.pow(1 - k, 3);
export const inE = k => k * k * k;
export const inoutE = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const ease = (t, a, b, f = sm) => f(win(t, a, b));
export const h1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (seed, t) => { const i = Math.floor(t), f = t - i, a = h1(i + seed * 13.1), b = h1(i + 1 + seed * 13.1); return lerp(a, b, sm(f)) * 2 - 1; };
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// --- рендерер ---
export const glCanvas = document.createElement('canvas'); glCanvas.width = W; glCanvas.height = H;
export const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: false, preserveDrawingBuffer: true, alpha: false });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
export const camera = new THREE.PerspectiveCamera(50, W / H, .01, 40);

const rtMain = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 2 });
const BW = Math.round(W / 4), BH = Math.round(H / 4);
const rtA = new THREE.WebGLRenderTarget(BW, BH, { type: THREE.HalfFloatType });
const rtB = new THREE.WebGLRenderTarget(BW, BH, { type: THREE.HalfFloatType });
const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), qScene = new THREE.Scene();
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); qScene.add(quad);
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const blurMat = new THREE.ShaderMaterial({
  uniforms: { tS: { value: null }, uDir: { value: new THREE.Vector2() } }, vertexShader: VS,
  fragmentShader: `uniform sampler2D tS; uniform vec2 uDir; varying vec2 vUv;
  void main(){ vec3 c=texture2D(tS,vUv).rgb*.227; vec2 o1=uDir*1.385, o2=uDir*3.23;
  c+=(texture2D(tS,vUv+o1).rgb+texture2D(tS,vUv-o1).rgb)*.316; c+=(texture2D(tS,vUv+o2).rgb+texture2D(tS,vUv-o2).rgb)*.07; gl_FragColor=vec4(c,1.); }`
});
export const POST = {
  uT: { value: 0 }, uExp: { value: 1 }, uGrade: { value: 0 }, uEdge: { value: 0 }, uLid: { value: 0 }, uWet: { value: 0 },
  uChrom: { value: .3 }, uGrain: { value: .06 }, uFade: { value: 1 }, uScream: { value: 0 }, uGlitch: { value: 0 }, uBloom: { value: .35 },
  uMode: { value: 0 }, uSeed: { value: 0 }, uShake: { value: new THREE.Vector2() }, uRed: { value: 0 }, uFlash: { value: 0 },
  tS: { value: rtMain.texture }, tB: { value: rtA.texture }, uRes: { value: new THREE.Vector2(W, H) }
};
const postMat = new THREE.ShaderMaterial({
  uniforms: POST, vertexShader: VS,
  fragmentShader: `precision highp float;
  uniform sampler2D tS, tB; uniform vec2 uRes, uShake; uniform float uT,uExp,uGrade,uEdge,uLid,uWet,uChrom,uGrain,uFade,uScream,uGlitch,uBloom,uMode,uSeed,uRed,uFlash;
  varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
  float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
  vec3 tone(vec2 uv){ return aces(texture2D(tS,uv).rgb*uExp); }
  void main(){
    vec2 uv=vUv+uShake;
    float fr=floor(uT*30.);
    if(uGlitch>0.){ float band=floor(uv.y*28.); float r=h(vec2(band,fr+uSeed)); if(r<uGlitch*.45) uv.x+=(h(vec2(band,fr*3.1))-.5)*.09*uGlitch; }
    if(uWet>0.){ float m=smoothstep(.0,.6,1.-abs(uv.x-.32)*2.2)*smoothstep(1.,.2,uv.y); uv+=uWet*m*.012*vec2(sin(uv.y*38.+uT*2.3),cos(uv.x*26.-uT*1.7)); }
    vec2 c=uv-.5; c.y*=uRes.y/uRes.x; float r=length(c);
    float ca=uChrom*(.0015+r*.012)+uScream*.02;
    vec3 col; col.r=texture2D(tS,uv+c*ca).r; col.g=texture2D(tS,uv).g; col.b=texture2D(tS,uv-c*ca).b;
    vec3 bl=texture2D(tB,uv).rgb;
    float ek=smoothstep(.22,.78,r)*uEdge; col=mix(col,bl,clamp(ek,0.,1.));
    col+=max(bl-.35,0.)*uBloom*2.2;
    col*=uExp;
    col=aces(col);
    // грейд: 0 ночь (сине-бирюзовый), 1 лампа (тёплый), 2 наука (холодный циан, десатурация)
    float L=lum(col);
    vec3 night=mix(vec3(.0,.012,.03), vec3(.62,.82,1.05), pow(L,.9)); night=mix(night, col*vec3(.8,.95,1.12), .45);
    vec3 warm=col*vec3(1.12,.96,.78)+vec3(.012,.004,0.);
    vec3 sci=mix(vec3(L)*vec3(.75,.95,1.1), col, .55);
    vec3 g=uGrade<1.? mix(night,warm,uGrade) : mix(warm,sci,uGrade-1.);
    if(uGrade>=1.99) g=sci;
    col=g;
    if(uMode>.5){ // «старинные изображения» из того же кадра
      vec2 px=1./uRes; float l0=lum(tone(uv)), lx=lum(tone(uv+vec2(px.x*1.5,0.))), ly=lum(tone(uv+vec2(0.,px.y*1.5)));
      float edge=clamp((abs(lx-l0)+abs(ly-l0))*9.,0.,1.);
      vec2 q=uv*uRes;
      if(uMode<1.5){ // гравюра: штриховка сепией
        float Lg=pow(l0,.7);
        float h1=step(.5+.45*(Lg-.15)*1.8, fract((q.x+q.y)*.22+vn(q*.05)*.6));
        float h2=step(.5+.5*(Lg-.0)*2.5, fract((q.x-q.y)*.22+vn(q*.04+7.)*.6));
        float ink=max(1.-h1*h2, edge); if(Lg>.55) ink*=.15;
        vec3 paper=vec3(.86,.78,.62)*(.92+.08*vn(q*.02))-vn(q*.3)*.05;
        col=mix(paper, vec3(.12,.07,.04), clamp(ink*.95,0.,1.));
        col*=1.-.55*smoothstep(.35,.85,r);
      } else { // укиё-э: плоские цвета, контур, бумага васи
        float Lg=pow(l0,.6); float p=floor(Lg*3.99)/3.;
        vec3 a=mix(vec3(.10,.13,.24), vec3(.20,.30,.48), step(.3,p)); a=mix(a, vec3(.78,.70,.55), step(.6,p)); a=mix(a, vec3(.93,.87,.72), step(.95,p));
        if(lum(texture2D(tS,uv).rgb)>2.5) a=vec3(.72,.2,.14);
        col=mix(a, vec3(.06,.05,.07), smoothstep(.25,.6,edge));
        col*=.9+.1*vn(q*.15)*vn(q*.013);
      }
    }
    // скример: вспышка, контраст, мигание
    if(uScream>0.){ col=mix(col, pow(col,vec3(.8))*1.15, uScream); col+=vec3(.25,.27,.3)*uFlash; if(mod(fr,2.)<1.) col=mix(col, 1.-col*.85, uScream*.18*step(.5,h(vec2(fr,9.)))); }
    col+=vec3(.9,.95,1.)*uFlash*(1.-uScream);
    // веки: сверху и снизу, просвет кожи тёмно-красный, ресницы
    if(uLid>0.){
      float x=uv.x-.5; float yT=1.08-uLid*.62+x*x*.55*(1.-uLid*.5); float yB=-.08+uLid*.47-x*x*.35*(1.-uLid*.5);
      float s=.035+.04*(1.-uLid);
      float lashT=smoothstep(.0,.03,abs(uv.y-yT))*(.6+.4*vn(vec2(uv.x*160.,1.))); float lashB=smoothstep(.0,.02,abs(uv.y-yB));
      float mT=smoothstep(yT-s,yT+s*.3,uv.y), mB=1.-smoothstep(yB-s*.3,yB+s,uv.y);
      float m=clamp(mT+mB,0.,1.);
      vec3 lid=vec3(.045,.008,.006)*(1.+uRed*6.);
      col=mix(col, lid, m); col*=mix(1., .35+.65*min(lashT,lashB), (1.-m)*smoothstep(.0,.3,uLid));
    }
    col*=1.-.42*smoothstep(.45,1.05,r);
    float gr=h(uv*uRes+fr*1.37)-.5; col+=gr*uGrain*(1.2-L);
    col*=uFade;
    gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);
  }`
});

export function renderFrameGL() {
  renderer.setRenderTarget(rtMain); renderer.render(scene, camera);
  quad.material = blurMat;
  blurMat.uniforms.tS.value = rtMain.texture; blurMat.uniforms.uDir.value.set(1.6 / BW, 0); renderer.setRenderTarget(rtB); renderer.render(qScene, qCam);
  blurMat.uniforms.tS.value = rtB.texture; blurMat.uniforms.uDir.value.set(0, 1.6 / BH); renderer.setRenderTarget(rtA); renderer.render(qScene, qCam);
  blurMat.uniforms.tS.value = rtA.texture; blurMat.uniforms.uDir.value.set(3.2 / BW, 0); renderer.setRenderTarget(rtB); renderer.render(qScene, qCam);
  blurMat.uniforms.tS.value = rtB.texture; blurMat.uniforms.uDir.value.set(0, 3.2 / BH); renderer.setRenderTarget(rtA); renderer.render(qScene, qCam);
  quad.material = postMat; renderer.setRenderTarget(null); renderer.render(qScene, qCam);
}

// --- камера: смотреть из точки на точку, с креном ---
export function look(pos, tgt, fov = 50, roll = 0) {
  camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(tgt);
  if (roll) camera.rotateZ(roll);
  if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
}
// процедурная текстура из canvas
export function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
// шум для кожи/ткани
export function noiseTex(w, h, scale, seed = 1, lo = 0, hi = 255) {
  return canvasTex(w, h, (g, W2, H2) => {
    const im = g.createImageData(W2, H2);
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
      let v = 0, a = .5, f = scale; for (let o = 0; o < 4; o++) { v += a * vnoise(x * f / W2 * 8, y * f / H2 * 8, seed + o); a *= .5; f *= 2; }
      const c = lo + (hi - lo) * v, i = (y * W2 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = c; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }, false);
}
function vnoise(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const r = (a, b) => h1(a * 57.3 + b * 131.7 + s * 19.1);
  return lerp(lerp(r(xi, yi), r(xi + 1, yi), u), lerp(r(xi, yi + 1), r(xi + 1, yi + 1), u), v);
}
