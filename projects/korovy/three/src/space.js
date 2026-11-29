// Космос: Земля (континенты шумом, океан с бликом, облака, атмосфера), линии магнитного поля диполя, звёзды.
// Отдельная сцена: story переключает renderPass.scene.
import { THREE, U_TIME, rng } from './core.js';
export const space = new THREE.Scene(); space.background = new THREE.Color('#02040a');
export const scam = new THREE.PerspectiveCamera(30, 9 / 16, .01, 100);
const NOISE = `
  vec3 h3(vec3 p){ p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))); return -1.+2.*fract(sin(p)*43758.5453); }
  float n3(vec3 p){ vec3 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
    return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
               mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z); }
  float fb(vec3 p){ float a=0.,s=.5; for(int i=0;i<6;i++){ a+=s*n3(p); p*=2.02; s*=.5; } return a; }`;
const SUN = new THREE.Vector3(.8, .35, .6).normalize();
export const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), new THREE.ShaderMaterial({
  uniforms: { uSun: { value: SUN }, uT: U_TIME, uRot: { value: 0 } },
  vertexShader: `varying vec3 vN, vP, vW; uniform float uRot; void main(){ vP=position; float c=cos(uRot),s=sin(uRot); vP=vec3(c*position.x+s*position.z,position.y,-s*position.x+c*position.z);
    vN=normalize(normalMatrix*normal); vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
  fragmentShader: `uniform vec3 uSun; uniform float uT; varying vec3 vN, vP, vW; ${NOISE}
    void main(){ vec3 n=normalize(vW); float e=fb(vP*1.6)+.12*fb(vP*7.);
      float land=smoothstep(.02,.06,e); float lat=abs(vP.y);
      vec3 ocean=mix(vec3(.02,.12,.32),vec3(.04,.25,.48),smoothstep(-.3,.05,e));
      vec3 grn=mix(vec3(.17,.38,.10),vec3(.55,.48,.26),smoothstep(.1,.35,e)+smoothstep(.15,.0,lat)*.0);
      grn=mix(grn,vec3(.62,.55,.36),smoothstep(.2,.45,fb(vP*3.+4.)));
      vec3 c=mix(ocean,grn,land); c=mix(c,vec3(.92,.95,1.),smoothstep(.9,.95,lat));
      float cl=smoothstep(.1,.45,fb(vP*2.6+vec3(uT*.02,0.,0.))); c=mix(c,vec3(1.),cl*.85);
      float d=max(dot(n,uSun),0.); vec3 V=normalize(cameraPosition-vW);
      float spec=pow(max(dot(reflect(-uSun,n),V),0.),40.)*(1.-land)*(1.-cl)*.8;
      vec3 col=c*(d*1.15+.03)+spec*vec3(1.,.9,.7);
      float fr=pow(1.-max(dot(n,V),0.),3.); col+=vec3(.3,.55,1.)*fr*(d*.9+.1);
      gl_FragColor=vec4(col,1.); }` }));
space.add(earth);
// атмосферный ореол
space.add(new THREE.Mesh(new THREE.SphereGeometry(1.06, 64, 48), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uSun: { value: SUN } },
  vertexShader: `varying vec3 vW; void main(){ vW=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
  fragmentShader: `uniform vec3 uSun; varying vec3 vW; void main(){ vec3 n=normalize(vW), V=normalize(cameraPosition-vW); float r=1.-abs(dot(n,V)); float a=pow(clamp((r-.0)/1.,0.,1.),5.)*2.2;
    gl_FragColor=vec4(vec3(.35,.6,1.)*a*(.25+max(dot(n,uSun),0.)),1.); }` })));
// линии поля: r = L·sin²θ, бегущие штрихи
export const U_FIELD = { value: 0 }; // 0..1 появление
const lineMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U_TIME, uA: U_FIELD },
  vertexShader: `attribute float aS; varying float vS; void main(){ vS=aS; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float uT,uA; varying float vS; void main(){ float dash=.55+.45*smoothstep(.3,.9,fract(vS*6.-uT*.8)); float grow=smoothstep(1.-uA*1.15,1.-uA*1.15+.15,1.-abs(vS-.5)*2.);
    gl_FragColor=vec4(vec3(.45,.85,1.)*1.1*dash,grow*.7); }` });
export const field = new THREE.Group(); space.add(field);
for (const L of [1.6, 2.1, 2.8, 3.7]) for (let k = 0; k < 8; k++) { const ph = k / 8 * Math.PI * 2; const pts = [], S = [];
  for (let i = 0; i <= 90; i++) { const th = .2 + (Math.PI - .4) * i / 90; const r = L * Math.sin(th) ** 2; if (r < 1.0) continue; pts.push(new THREE.Vector3(r * Math.sin(th) * Math.cos(ph), r * Math.cos(th), r * Math.sin(th) * Math.sin(ph))); S.push(i / 90); }
  if (pts.length < 4) continue; const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .007 * L, 5);
  const n = geo.attributes.position.count, aS = new Float32Array(n); for (let i = 0; i < n; i++) aS[i] = Math.floor(i / 6) / 120; geo.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
  field.add(new THREE.Mesh(geo, lineMat)); }
field.rotation.z = .19; // магнитная ось наклонена к оси вращения
// звёзды
{ const r = rng(3), N = 2500, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const u = r() * 2 - 1, a = r() * 6.28, s = Math.sqrt(1 - u * u); p.set([s * Math.cos(a) * 60, u * 60, s * Math.sin(a) * 60], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); space.add(new THREE.Points(g, new THREE.PointsMaterial({ size: .12, color: '#cfe0ff', sizeAttenuation: true }))); }
// метка «пастбище» на поверхности (точка, к которой ныряем)
export const PIN = new THREE.Vector3(.35, .62, .7).normalize();
