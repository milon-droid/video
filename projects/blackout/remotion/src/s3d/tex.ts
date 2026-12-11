// Процедурные текстуры для 3D-города (canvas → THREE.CanvasTexture). Стены почти белые: цвет дома даёт цвет вершин.
import * as THREE from 'three';
import { hash } from '../s2/kit';

const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const tex = (c: HTMLCanvasElement, rep = true) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; };
const noise = (g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, seed: number) => { for (let i = 0; i < n; i++) {
  const v = hash(seed + i * 1.37) > .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${a * hash(seed + i * 7.1)})`; g.fillRect(hash(seed + i * 3.3) * w, hash(seed + i * 5.9) * h, 1 + hash(i) * 3, 1 + hash(i * 2) * 3); } };

export type Sty = 'stal' | 'panel' | 'low' | 'pub' | 'glass';
// атлас фасада: 8 пролётов × 8 этажей, ячейка 128 px = пролёт × этаж. map — цвет, em — свечи/телефоны в окнах (тёплое)
export const facadeAtlas = (sty: Sty, seed: number) => {
  const N = 8, C = 128; const [c, g] = cv(N * C, N * C); const [ce, ge] = cv(N * C, N * C); ge.fillStyle = '#000'; ge.fillRect(0, 0, N * C, N * C);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, N * C, N * C); noise(g, N * C, N * C, 9000, .06, seed);
  for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) { const x = k * C, y = r * C; const hs = hash(seed + r * 17 + k * 3.1);
    if (sty === 'glass') { // витраж: стойки, тёмные перекрытия, отражение неба
      const gr = g.createLinearGradient(x, y, x, y + C); gr.addColorStop(0, '#22384a'); gr.addColorStop(1, '#0a121c'); g.fillStyle = gr; g.fillRect(x, y, C, C);
      g.fillStyle = '#1a2430'; g.fillRect(x, y + C * .78, C, C * .22); g.fillStyle = '#8a94a4'; g.fillRect(x, y, 5, C); g.fillRect(x + C / 2 - 2, y, 4, C * .78); g.fillRect(x, y + C * .78, C, 3);
      if (hs < .08) { ge.fillStyle = 'rgba(255,170,90,.22)'; ge.fillRect(x + 8, y + C * .3, C - 16, C * .45); } continue; }
    const ww = sty === 'panel' ? .52 : sty === 'pub' ? .5 : sty === 'low' ? .55 : .42, wh = sty === 'pub' ? .62 : .56; const wx = x + C * (1 - ww) / 2, wy = y + C * .2, W = C * ww, H = C * wh;
    if (sty === 'panel') { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, y, C, 2); g.fillRect(x, y, 2, C); }
    if (sty === 'stal') { if (k % 2 === 0) { g.fillStyle = 'rgba(255,250,240,.5)'; g.fillRect(x, y, 12, C); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 12, y, 3, C); }
      g.fillStyle = 'rgba(255,250,235,.9)'; g.beginPath(); g.moveTo(wx - 8, wy - 4); g.lineTo(wx + W / 2, wy - 22); g.lineTo(wx + W + 8, wy - 4); g.closePath(); g.fill(); // сандрик
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(wx - 8, wy - 4, W + 16, 3); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(wx - 5, wy - 5, W + 10, H + 10); // откос
    const gl = g.createLinearGradient(wx, wy, wx + W, wy + H); const cur = hs > .62; const lit = hs < .035; const dark = hs > .9; /* блэкаут: электричества нет — редкие свечи, не горящие окна */
    gl.addColorStop(0, dark ? '#080a10' : '#2a3a5a'); gl.addColorStop(.5, dark ? '#0a0c14' : '#121a2c'); gl.addColorStop(1, '#0a0e18'); g.fillStyle = gl; g.fillRect(wx, wy, W, H);
    if (cur) { g.fillStyle = hash(hs * 9) > .5 ? 'rgba(170,150,130,.55)' : 'rgba(120,110,130,.5)'; g.fillRect(wx, wy, W * .3, H); g.fillRect(wx + W * .7, wy, W * .3, H); }
    if (lit) { const cx = wx + W * (.3 + hash(hs * 7) * .4), cy = wy + H * .8; const R = g.createRadialGradient(cx, cy, 1, cx, cy, W * .3); R.addColorStop(0, '#ffd08a'); R.addColorStop(1, 'rgba(58,36,16,0)'); g.fillStyle = R; g.fillRect(wx, wy, W, H);
      const E = ge.createRadialGradient(cx, cy, 1, cx, cy, W * .22); E.addColorStop(0, 'rgba(255,190,110,.9)'); E.addColorStop(1, 'rgba(120,60,20,0)'); ge.fillStyle = E; ge.fillRect(wx, wy, W, H); } // свеча на подоконнике
    g.fillStyle = '#e8e4dc'; g.fillRect(wx + W / 2 - 2, wy, 4, H); g.fillRect(wx, wy + H * .32, W, 3); g.strokeStyle = '#e8e4dc'; g.lineWidth = 3; g.strokeRect(wx, wy, W, H); // рамы
    g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(wx - 7, wy + H + 4, W + 14, 6); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(wx - 7, wy + H + 10, W + 14, 4); // подоконник
    if (!lit && !dark && hash(hs * 5) > .5) { g.fillStyle = 'rgba(160,180,220,.16)'; g.beginPath(); g.moveTo(wx, wy + H * .6); g.lineTo(wx + W * .55, wy); g.lineTo(wx + W * .8, wy); g.lineTo(wx, wy + H); g.fill(); } // блик неба
    if (sty === 'stal' && r % 4 === 3) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, y + C - 6, C, 6); } }
  return { map: tex(c), em: tex(ce) };
};
// первый этаж: ряд 0 — витрины магазинов, ряд 1 — цоколь с окнами. Ячейка 128×128 = пролёт × 4.2 м
export const groundAtlas = () => { const N = 8, C = 128; const [c, g] = cv(N * C, 2 * C);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, N * C, 2 * C); noise(g, N * C, 2 * C, 3000, .07, 5);
  for (let k = 0; k < N; k++) { const x = k * C; const hs = hash(k * 7.7);
    g.fillStyle = '#5a5e68'; g.fillRect(x, C - 18, C, 18); // гранитный цоколь
    const gl = g.createLinearGradient(x, 20, x, C - 18); gl.addColorStop(0, '#1c2638'); gl.addColorStop(1, '#080b12'); g.fillStyle = gl; g.fillRect(x + 8, 24, C - 16, C - 46);
    if (hs > .5) { g.fillStyle = 'rgba(140,150,170,.18)'; for (let m = 0; m < 4; m++) g.fillRect(x + 16 + m * 26, 60 + hash(k + m) * 30, 14, C - 100); } // полки внутри
    if (hs < .35) { g.fillStyle = 'rgba(60,64,74,.9)'; g.fillRect(x + 8, 24, C - 16, (C - 46) * (.4 + hs)); g.fillStyle = 'rgba(0,0,0,.35)'; for (let m = 0; m < 12; m++) g.fillRect(x + 8, 28 + m * 6, C - 16, 2); } // рольставни
    g.strokeStyle = '#2a2e38'; g.lineWidth = 5; g.strokeRect(x + 8, 24, C - 16, C - 46); g.fillStyle = '#2a2e38'; g.fillRect(x + C / 2 - 2, 24, 4, C - 46);
    const y = C; g.fillStyle = '#5a5e68'; g.fillRect(x, y + C - 30, C, 30); const W = C * .42, wx = x + (C - W) / 2; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(wx - 5, y + 30, W + 10, 62);
    g.fillStyle = '#121a2a'; g.fillRect(wx, y + 35, W, 52); g.strokeStyle = '#e8e4dc'; g.lineWidth = 3; g.strokeRect(wx, y + 35, W, 52); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(wx + 3, y + 38, W - 6, 52 * .9); }
  return tex(c); };
// вывески: 2 колонки × 8 строк, 512×128 (без брендов — по типу)
export const SIGN_T = ['АПТЕКА', 'КОФЕ', 'ОДЕЖДА', 'ОБУВЬ', 'ЦВЕТЫ', 'КНИГИ', 'СУВЕНИРЫ', 'ОПТИКА', 'ПЕКАРНЯ', 'ОБМЕН ВАЛЮТ', 'ЧАСЫ', 'ПРОДУКТЫ', 'РЕСТОРАН', 'САЛОН СВЯЗИ', 'ГАЛЕРЕЯ', 'ЧАЙХАНА'];
export const signAtlas = () => { const [c, g] = cv(1024, 1024); const BG = ['#1e4a8a', '#7a2a3a', '#2a5a4a', '#5a3a7a', '#8a5a1a', '#1a5a6a', '#6a1a2a', '#3a3a3a'];
  SIGN_T.forEach((t, i) => { const x = (i % 2) * 512, y = Math.floor(i / 2) * 128; g.fillStyle = BG[i % BG.length]; g.fillRect(x + 4, y + 8, 504, 112); g.strokeStyle = '#e8eef6'; g.lineWidth = 6; g.strokeRect(x + 10, y + 14, 492, 100);
    g.fillStyle = '#f4f0e8'; g.font = '800 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(t).width; const s = Math.min(1, 440 / w); g.save(); g.translate(x + 256, y + 66); g.scale(s, 1); g.fillText(t, 0, 0); g.restore(); });
  const t = tex(c, false); return t; };
// плитка Арбата: квадрат 2×2 м, гранит 0.5 м с перевязкой, светлые и тёмные
export const tileTex = () => { const [c, g] = cv(512, 512); g.fillStyle = '#5a5c62'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) { const off = r % 2 ? 64 : 0; const x = k * 128 + off, y = r * 64; const hs = hash(r * 13 + k * 7);
    g.fillStyle = r % 4 === 1 ? '#8a8680' : hs > .7 ? '#6e7076' : '#76787e'; [x, x - 512].forEach(xx => g.fillRect(xx + 2, y + 2, 124, 60)); }
  noise(g, 512, 512, 6000, .1, 9); g.fillStyle = 'rgba(30,30,36,.5)'; for (let r = 0; r <= 8; r++) g.fillRect(0, r * 64 - 1, 512, 2);
  const t = tex(c); t.center.set(.5, .5); t.rotation = Math.PI / 2; return t; }; // ряды — поперёк улицы
export const rosetteTex = () => { const [c, g] = cv(512, 512); g.clearRect(0, 0, 512, 512); const cx = 256;
  const ring = (r: number, col: string) => { g.fillStyle = col; g.beginPath(); g.arc(cx, cx, r, 0, Math.PI * 2); g.fill(); };
  ring(254, '#b0aea6'); ring(232, '#5a5c66'); ring(200, '#9a968c');
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.fillStyle = i % 2 ? '#8a4a3a' : '#5a5c66'; g.beginPath(); g.moveTo(cx + Math.cos(a) * 40, cx + Math.sin(a) * 40);
    g.lineTo(cx + Math.cos(a + .16) * 196, cx + Math.sin(a + .16) * 196); g.lineTo(cx + Math.cos(a - .16) * 196, cx + Math.sin(a - .16) * 196); g.fill(); }
  ring(60, '#b0aea6'); ring(40, '#8a4a3a'); noise(g, 512, 512, 4000, .12, 3); return tex(c, false); };
// мягкая точка для листвы/звёзд
export const dotTex = () => { const [c, g] = cv(64, 64); const R = g.createRadialGradient(32, 32, 0, 32, 32, 32); R.addColorStop(0, 'rgba(255,255,255,1)'); R.addColorStop(.6, 'rgba(255,255,255,1)'); R.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = R; g.fillRect(0, 0, 64, 64); return tex(c, false); };
export const leafTex = () => { const [c, g] = cv(64, 64); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(32, 32, 26, 16, .6, 0, Math.PI * 2); g.fill(); return tex(c, false); };
export const textTex = (t: string, col: string, stroke: string, w = 1024, h = 320) => { const [c, g] = cv(w, h); g.clearRect(0, 0, w, h); g.font = `900 ${h * .9}px Inter`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const tw = g.measureText(t).width; g.save(); g.translate(w / 2, h * .9); g.scale(Math.min(1, w * .96 / tw), 1); g.lineWidth = 10; g.strokeStyle = stroke; g.strokeText(t, 0, 0); g.fillStyle = col; g.fillText(t, 0, 0); g.restore(); return tex(c, false); };
export const moonTex = () => { const [c, g] = cv(256, 256); const R = g.createRadialGradient(128, 128, 20, 128, 128, 128); R.addColorStop(0, 'rgba(230,236,255,1)'); R.addColorStop(.28, 'rgba(230,236,255,1)'); R.addColorStop(.32, 'rgba(160,180,240,.35)'); R.addColorStop(1, 'rgba(80,100,180,0)');
  g.fillStyle = R; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(150,160,190,.35)'; [[110, 115, 10], [140, 135, 7], [125, 150, 5]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); return tex(c, false); };
// надпись в несколько строк на фоне (фриз Дворца спорта, табличка метро)
export const plateTex = (lines: string[], fg: string, bg: string | null, w = 2048, h = 256) => { const [c, g] = cv(w, h); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); noise(g, w, h, 4000, .06, 7); } else g.clearRect(0, 0, w, h);
  const lh = h / lines.length; lines.forEach((t, i) => { g.font = `800 ${lh * .72}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(t).width; g.save(); g.translate(w / 2, lh * (i + .54)); g.scale(Math.min(1, w * .94 / tw), 1); g.fillStyle = fg; g.fillText(t, 0, 0); g.restore(); });
  return tex(c, false); };
// синий указатель направлений: стрелки по полосам
export const blueSignTex = (k: number) => { const [c, g] = cv(256, 160); g.fillStyle = '#1a3c78'; g.fillRect(0, 0, 256, 160); g.strokeStyle = '#e8eef8'; g.lineWidth = 6; g.strokeRect(5, 5, 246, 150);
  g.lineWidth = 10; g.lineCap = 'round'; const ar = (x: number) => { g.beginPath(); g.moveTo(x, 130); g.lineTo(x, 40); g.moveTo(x - 18, 60); g.lineTo(x, 36); g.lineTo(x + 18, 60); g.stroke(); };
  if (k === 0) { ar(40); g.font = '800 30px Inter'; g.fillStyle = '#e8eef8'; g.fillText('СПОРТ', 80, 70); g.fillText('САРАЙЫ', 80, 110); } else { ar(85); ar(170); }
  return tex(c, false); };
// гладкая ткань стали/бетона без окон (для торцов и фризов)
export const concreteTex = () => { const [c, g] = cv(256, 256); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 3000, .08, 11); return tex(c); };
// гостиница «Казахстан»: сетка глубоких лоджий (белая рама, тёмная ниша, окно с отражением), 8×8 ячеек
export const hotelTex = () => { const N = 8, C = 128; const [c, g] = cv(N * C, N * C); const [ce, ge] = cv(N * C, N * C); ge.fillStyle = '#000'; ge.fillRect(0, 0, N * C, N * C);
  g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, N * C, N * C); noise(g, N * C, N * C, 6000, .05, 21);
  for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) { const x = k * C, y = r * C; const hs = hash(r * 17.3 + k * 5.1);
    g.fillStyle = '#9a9ca4'; g.fillRect(x + 12, y + 12, C - 24, C - 24); // откос ниши (тень)
    g.fillStyle = '#20283a'; g.fillRect(x + 20, y + 16, C - 34, C - 30);
    const gl = g.createLinearGradient(x, y, x + C, y + C); gl.addColorStop(0, hs > .5 ? '#3a4a6a' : '#1a2234'); gl.addColorStop(1, '#0c1018'); g.fillStyle = gl; g.fillRect(x + 26, y + 22, C - 46, C - 52);
    if (hs < .02) { g.fillStyle = '#ffc070'; g.fillRect(x + 26, y + 22, C - 46, C - 52); ge.fillStyle = 'rgba(255,180,100,.9)'; ge.fillRect(x + 26, y + 22, C - 46, C - 52); }
    g.fillStyle = 'rgba(230,232,236,.9)'; g.fillRect(x + 14, y + C - 44, C - 28, 5); for (let m = 0; m < 7; m++) g.fillRect(x + 18 + m * 15, y + C - 44, 2, 30); // перила
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 12, y + 12, C - 24, 6); }
  return { map: tex(c), em: tex(ce) }; };
// узор куполов собора: ряды ромбов (красный, синий, зелёный, белый, золото)
export const domeTex = (seed: number) => { const [c, g] = cv(512, 512); const P = ['#c83a3a', '#2a5aa8', '#3a8a5a', '#f0ece0', '#d8b040'];
  for (let r = 0; r < 16; r++) for (let k = 0; k < 16; k++) { const x = k * 32 + (r % 2) * 16, y = r * 32; g.fillStyle = P[(r + k * (seed % 2 ? 2 : 1)) % P.length];
    [x, x - 512].forEach(xx => { g.beginPath(); g.moveTo(xx + 16, y); g.lineTo(xx + 32, y + 16); g.lineTo(xx + 16, y + 32); g.lineTo(xx, y + 16); g.closePath(); g.fill(); }); }
  g.strokeStyle = 'rgba(255,240,200,.5)'; g.lineWidth = 2; for (let r = 0; r <= 16; r++) { g.beginPath(); g.moveTo(0, r * 32); g.lineTo(512, r * 32); g.stroke(); }
  noise(g, 512, 512, 3000, .1, seed); return tex(c); };
// флаг Казахстана (без мелких деталей): голубое полотно, солнце и орёл, орнамент у древка
export const flagTex = () => { const [c, g] = cv(512, 256); g.fillStyle = '#00a3d8'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(270, 110, 38, 0, 7); g.fill();
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.beginPath(); g.moveTo(270 + Math.cos(a) * 44, 110 + Math.sin(a) * 44); g.lineTo(270 + Math.cos(a + .1) * 60, 110 + Math.sin(a + .1) * 60); g.lineTo(270 + Math.cos(a - .1) * 60, 110 + Math.sin(a - .1) * 60); g.fill(); }
  g.beginPath(); g.moveTo(180, 175); g.quadraticCurveTo(270, 140, 360, 175); g.quadraticCurveTo(270, 160, 180, 175); g.fill(); for (let i = 0; i < 8; i++) g.fillRect(24, 16 + i * 30, 20, 18); return tex(c, false); };
// Дворец Балуана Шолака: белый казахский орнамент (бараньи рога) по красному граниту — фриз над входами
export const ornTex = () => { const [c, g] = cv(512, 64); g.fillStyle = '#8a5048'; g.fillRect(0, 0, 512, 64); noise(g, 512, 64, 800, .08, 5); g.strokeStyle = '#efe8dc'; g.lineWidth = 5; g.lineCap = 'round';
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x + 32, 54); g.lineTo(x + 32, 34); g.bezierCurveTo(x + 32, 14, x + 8, 10, x + 10, 28); g.bezierCurveTo(x + 12, 38, x + 22, 34, x + 20, 28);
    g.moveTo(x + 32, 34); g.bezierCurveTo(x + 32, 14, x + 56, 10, x + 54, 28); g.bezierCurveTo(x + 52, 38, x + 42, 34, x + 44, 28); g.stroke(); }
  g.fillStyle = '#efe8dc'; g.fillRect(0, 2, 512, 4); g.fillRect(0, 58, 512, 4); return tex(c); };
// металлические панели верхнего объёма: светло-серые кассеты со швами
export const panelTex = () => { const [c, g] = cv(256, 256); g.fillStyle = '#a4a8ae'; g.fillRect(0, 0, 256, 256); noise(g, 256, 256, 2500, .05, 9); g.fillStyle = '#7a7e84';
  for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 256, 3); for (let x = 0; x < 256; x += 128) g.fillRect(x, 0, 2, 256); return tex(c); };
