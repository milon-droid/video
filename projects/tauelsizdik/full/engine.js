/* ТӘУЕЛСІЗДІК — движок «живая графическая новелла»: чернильный контур, плоский цвет + тень, бумага, «кипение» линий. */
const W = 1080, H = 1920, INK = '#1d1b29';
const cl = x => Math.max(0, Math.min(1, x));
const eo = x => 1 - Math.pow(1 - cl(x), 4);
const eio = x => { x = cl(x); return x < .5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2; };
const lerp = (a, b, k) => a + (b - a) * k;
const ramp = (t, a, b) => cl((t - a) / (b - a));
function rng(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hexmix(a, b, k) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join('');
}

// контур+заливка; lw — в пикселях экрана (s — текущий масштаб)
let LWS = 1;
function ink(c, path, fill, lw = 6) {
  c.beginPath(); path(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw * Math.pow(LWS, .6) / LWS; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
}
function line(c, pts, lw = 5, col = INK) {
  c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
  c.lineWidth = lw * Math.pow(LWS, .6) / LWS; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}
function shadeClip(c, path, fn) { c.save(); c.beginPath(); path(c); c.clip(); fn(); c.restore(); }
function glow(c, x, y, r, col, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
  c.save(); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
}
function vgrad(c, y0, y1, stops) { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([k, col]) => g.addColorStop(k, col)); return g; }

// снег
function snow(c, t, seed, n, size, speed, wind, col = 'rgba(255,255,255,.9)', x0 = -50, y0 = -50, w = W + 100, h = H + 100) {
  const r = rng(seed); c.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const px = r(), py = r(), ph = r() * 6.28, s = size * (.5 + r());
    const y = y0 + ((py * h + t * speed * (.6 + .5 * s / size)) % h);
    const x = x0 + ((((px * w + t * wind + Math.sin(t * 1.1 + ph) * 22) % w) + w) % w);
    c.beginPath(); c.arc(x, y, s, 0, 6.28); c.fill();
  }
}
// пар изо рта
function breath(c, x, y, t, t0, dir = 1, size = 1) {
  for (let k = 0; k < 3; k++) {
    const lt = ((t - t0 - k * .45) % 1.4 + 1.4) % 1.4; if (t - t0 - k * .45 < 0) continue;
    const a = Math.sin(Math.PI * lt / 1.4) * .5;
    const g = c.createRadialGradient(x + dir * lt * 90 * size, y - lt * 40 * size, 0, x + dir * lt * 90 * size, y - lt * 40 * size, (30 + lt * 70) * size);
    g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(x - 300 * size, y - 300 * size, 700 * size, 600 * size);
  }
}

// ---------- текст: бумажные плашки ----------
function fitFont(c, txt, font, size, maxW) { c.font = `${size}px ${font}`; while (c.measureText(txt).width > maxW && size > 24) { size -= 2; c.font = `${size}px ${font}`; } return size; }
function wrap(c, txt, maxW) {
  const words = txt.split(' '), lines = []; let cur = '';
  for (const w of words) { const tr = cur ? cur + ' ' + w : w; if (c.measureText(tr).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tr; }
  if (cur) lines.push(cur); return lines;
}
// плашка-вырезка: дата (мелко) + фраза (крупно), въезжает и уходит
function caption(c, t, a, b, date, txt, y = 250, opt = {}) {
  const pin = eo((t - a) / .35), pout = eo((t - (b - .3)) / .3); if (pin <= 0 || pout >= 1) return;
  const size = opt.size || 60, maxW = 860;
  c.save(); c.font = `${size}px SerifB`; const lines = wrap(c, txt, maxW);
  const lh = size * 1.18, hh = (date ? 58 : 0) + lines.length * lh + 44;
  const tw = Math.max(...lines.map(l => c.measureText(l).width)); c.font = '30px SerifB';
  const bw = Math.max(tw, date ? c.measureText(date).width : 0) + 70;
  const x = 540 - bw / 2 + (1 - pin) * -60 + pout * 60, rot = (opt.rot ?? -.012);
  c.globalAlpha = pin * (1 - pout); c.translate(x + bw / 2, y + hh / 2); c.rotate(rot); c.translate(-bw / 2, -hh / 2);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(8, 10, bw, hh);
  c.fillStyle = '#f3ecdc'; c.beginPath(); // рваный край
  c.moveTo(0, 0); for (let i = 0; i <= 20; i++) c.lineTo(bw * i / 20, (i % 2) * 3); c.lineTo(bw, hh);
  for (let i = 20; i >= 0; i--) c.lineTo(bw * i / 20, hh - (i % 2) * 3); c.closePath(); c.fill();
  c.textAlign = 'left'; let yy = 26;
  if (date) { c.fillStyle = '#a3241f'; c.font = '30px SerifB'; c.textBaseline = 'top'; c.fillText(date, 35, yy); yy += 58; }
  c.fillStyle = INK; c.font = `${size}px SerifB`; c.textBaseline = 'top';
  lines.forEach((l, i) => { const p = eo((t - a - .15 - i * .12) / .3); c.globalAlpha = pin * (1 - pout) * p; c.fillText(l, 35, yy + i * lh); });
  c.restore();
}

// ---------- архивное фото-отпечаток ----------
const ARCH = {};
function loadArch() {
  return Promise.all(Object.entries(window.ARCHDATA).map(([k, v]) => { const im = new Image(); im.src = v; ARCH[k] = im; return im.decode(); }));
}
function printPhoto(c, key, t, t0, x, y, w, rot, credit) {
  const im = ARCH[key], p = eo((t - t0) / .45); if (p <= 0) return;
  const h = w * im.height / im.width, B = 22;
  c.save(); c.translate(x, y + (1 - p) * 140); c.rotate(rot + (1 - p) * .15); c.scale(lerp(1.15, 1, p), lerp(1.15, 1, p)); c.globalAlpha = Math.min(1, p * 1.5);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w / 2 - B + 14, -h / 2 - B + 18, w + 2 * B, h + 2 * B + (credit ? 50 : 0));
  c.fillStyle = '#f4efe3'; c.fillRect(-w / 2 - B, -h / 2 - B, w + 2 * B, h + 2 * B + (credit ? 50 : 0));
  c.filter = 'grayscale(1) sepia(.25) contrast(1.1)'; const z = 1 + .06 * cl((t - t0) / 3);
  c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); c.drawImage(im, -w * z / 2, -h * z / 2, w * z, h * z); c.restore();
  c.filter = 'none';
  if (credit) { c.fillStyle = '#3a3530'; c.font = '28px SerifI'; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillText(credit, -w / 2, h / 2 + 18); }
  c.restore();
}

// ---------- пост-обработка: бумага, кипение линий, зерно ----------
function makePost(canvas, src) {
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true });
  const VS = `attribute vec2 p; varying vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0,1); }`;
  const FS = `precision highp float; varying vec2 v; uniform sampler2D uS; uniform float uT, uBoil, uFade; uniform vec2 uR;
  float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){
    vec2 px = vec2(v.x, 1.-v.y)*uR;
    float st = floor(uT*12.);                       // кипение 12 раз в секунду
    vec2 d = vec2(n(px*.045+st*7.1)-.5, n(px*.045+st*3.3+40.)-.5)*uBoil;
    vec3 col = texture2D(uS, (px+d)/uR).rgb;
    float fib = n(px*vec2(.5,.07))*.5 + n(px*1.3)*.3 + n(px*.04)*.5;
    col *= .93 + .07*fib;                           // бумага
    col += (h(px+st)-.5)*.035;                      // зерно
    vec2 q = (px/uR-.5)*vec2(1.,.75); col *= 1.-.32*dot(q,q)*1.4;   // виньетка
    col *= uFade;
    gl_FragColor = vec4(col,1.);
  }`;
  const sh = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.uniform2f(gl.getUniformLocation(pr, 'uR'), W, H);
  const U = n => gl.getUniformLocation(pr, n);
  return (t, boil = 2.2, fade = 1) => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.uniform1f(U('uT'), t); gl.uniform1f(U('uBoil'), boil); gl.uniform1f(U('uFade'), fade);
    gl.viewport(0, 0, W, H); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}
