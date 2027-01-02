// 3D-рельеф региона: настоящие высоты (Terrarium/SRTM) + спутник NASA. Иран поднимается плитой.
// M3.render({lon,lat,dist,tilt,yaw,lift,paper,dim}) → canvas; M3.pr(lon,lat,h) → [x,y] экрана.
(() => {
  const KX = .86, LO = 53, LA = 32, W = window.MW || 1080, H = window.MH || 1920, OY = window.MOY ?? 140, RL = window.MREL ?? 1.5; let R, sc, cam, U, walls, hd, hw, hh;
  const vs = `uniform sampler2D hm;uniform float lift,rk;varying vec2 u;varying float d;void main(){u=uv;vec3 p=position;p.y=texture2D(hm,uv).r*${RL.toFixed(2)}*rk+lift;vec4 m=modelViewMatrix*vec4(p,1.);d=-m.z;gl_Position=projectionMatrix*m;}`;
  const fs = `uniform sampler2D sat,pap,mk;uniform float paper,dim,top,cut,fogN,fogF;varying vec2 u;varying float d;void main(){float m=texture2D(mk,u).r;if(top>.5&&m<.5)discard;vec3 c=mix(texture2D(sat,u).rgb,texture2D(pap,u).rgb*.82,paper);
    if(top<.5){float s=texture2D(mk,u+vec2(-.0035,.005)*cut,3.).r;c*=mix(1.,.35,s*min(1.,cut));float g=dot(c,vec3(.33));c=mix(c,vec3(g)*vec3(.8,.9,1.05),dim*.55)*(1.-dim*.45);}else c*=1.+.18*cut;
    c=mix(c,vec3(.03,.045,.065),smoothstep(fogN,fogF,d));gl_FragColor=vec4(c,1.);}`;
  const X = lo => (lo - LO) * KX, Z = la => -(la - LA);
  const hAt = (lo, la) => { const i = Math.min(hw - 1, Math.max(0, ((lo - 10) / 80 * hw) | 0)), j = Math.min(hh - 1, Math.max(0, ((60 - la) / 65 * hh) | 0)); return hd[(j * hw + i) * 4] / 255 * RL };
  const inIran = (x, y) => { let q = false; for (const r of GEO.Iran) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) q = !q; return q };
  window.M3 = { inIran, base: (x, y) => window.MREL ? hAt(x, y) * U.rk.value + (M3.L.value > .001 && inIran(x, y) ? M3.L.value : 0) : 0,
    lift: 0,
    init(im) {
      R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false); R.outputColorSpace = THREE.LinearSRGBColorSpace; sc = new THREE.Scene(); sc.background = new THREE.Color(.03, .045, .065); cam = new THREE.PerspectiveCamera(36, W / H, 1, 400);
      const tx = i => { const t = new THREE.Texture(i); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t };
      const c = document.createElement('canvas'); hw = c.width = im.h.width; hh = c.height = im.h.height; const q = c.getContext('2d'); q.drawImage(im.h, 0, 0); hd = q.getImageData(0, 0, hw, hh).data;
      const g = new THREE.PlaneGeometry(80 * KX, 65, 800, 650); g.rotateX(-Math.PI / 2); g.translate(X(50), 0, Z(27.5));
      U = { hm: { value: tx(im.h) }, sat: { value: tx(im.sat) }, pap: { value: tx(im.pap) }, mk: { value: tx(im.mk) }, paper: { value: 0 }, dim: { value: 0 }, cut: { value: 0 }, rk: { value: 1 }, fogN: { value: 60 }, fogF: { value: 110 } };
      const mat = (top, l) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { ...U, top: { value: top }, lift: l } }); M3.L = { value: 0 };
      sc.add(new THREE.Mesh(g, mat(0, { value: 0 }))); M3.top = new THREE.Mesh(g, mat(1, M3.L)); sc.add(M3.top);
      const v = [], ix = [], sh = []; for (const r of GEO.Iran) { const b = v.length / 3; r.forEach((p, i) => { const h = hAt(...p); v.push(X(p[0]), -.05, Z(p[1]), X(p[0]), h + .02, Z(p[1])); sh.push(0, 1); if (i) { const k = b + 2 * i; ix.push(k - 2, k, k - 1, k, k + 1, k - 1) } }) }
      const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); wg.setAttribute('s', new THREE.Float32BufferAttribute(sh, 1)); wg.setIndex(ix);
      walls = new THREE.Mesh(wg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { lift: M3.L }, vertexShader: `attribute float s;uniform float lift;varying float k;void main(){k=s;vec3 p=position;p.y+=s*lift;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: `varying float k;void main(){gl_FragColor=vec4(mix(vec3(.10,.06,.02),vec3(.55,.36,.10),k*k),1.);}` })); sc.add(walls);
    },
    render(o) {
      U.rk.value = window.MREL && !(o.lift > .001) ? Math.max(.34, Math.min(1, o.dist / 30)) : 1; U.paper.value = o.paper || 0; U.dim.value = o.dim || 0; U.cut.value = (o.lift || 0) / .9; M3.L.value = o.lift || 0; M3.top.visible = walls.visible = (o.lift || 0) > .001; U.fogN.value = o.dist * 1.15; U.fogF.value = o.dist * 1.15 + 42;
      const t = o.tilt, y = o.yaw || 0, tx = X(o.lon), tz = Z(o.lat); cam.position.set(tx + Math.sin(t) * Math.sin(y) * o.dist, Math.cos(t) * o.dist, tz + Math.sin(t) * Math.cos(y) * o.dist); cam.up.set(0, t < .02 ? 0 : 1, t < .02 ? -1 : 0); cam.lookAt(tx, 0, tz); cam.setViewOffset(W, H, 0, OY, W, H); cam.updateMatrixWorld(); R.render(sc, cam); return R.domElement;
    },
    pr(lo, la, h = 0, onTop = false) { const v = new THREE.Vector3(X(lo), (onTop === -1 ? 0 : window.MREL ? hAt(lo, la) * U.rk.value + (onTop === 2 || (M3.L.value > .001 && inIran(lo, la)) ? M3.L.value : 0) : onTop ? hAt(lo, la) + M3.L.value : 0) + h, Z(la)).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H] },
  };
})();
