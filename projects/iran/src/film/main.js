// Сборка: времена планов, склейки, субтитры, линейка лет.
const N0 = { cable: 'cable79.png', cia: 'd_cia.png', blank: 'd_blank.png', unts: 'd_unts.png', iaea: 'd_iaea.png', memo: 'memo.png', vien: 'vien.jpg', dem: 'l_dem.jpg', gate: 'h_gate.jpg', host: 'h_2.jpg', liberty: 'liberty.jpg', rob2: 'rob2.jpg', rob1: 'rob1.jpg', ajr2: 'ajr2.jpg', ajr1: 'ajr1.jpg', teh: 'teh1.jpg', grain: 'grain.png', region: 'map_sat.jpg', paper: 'map_paper.jpg', hm: 'map_h.png', mk: 'map_mask.png', ht: 'hormuz_t.jpg', ft: 'fordow_t.jpg', world: 'world.jpg', tehm: 'teh_m.webp', iss: 'iss_iran.jpg', wakes: 'hormuz_sts4.jpg', hls: 'hormuz_ls.jpg', cen1: 'cent1.jpg', cen2: 'cent2.jpg', cen3: 'cent3.jpg', wood: 'wood.jpg', mt1: 'mt1.jpg', mt2: 'mt2.jpg', mt3: 'mt3.jpg', mt4: 'mt4.jpg', mt5: 'mt5.jpg', mt6: 'mt6.jpg', shn: 'shn.jpg', shc: 'shc.jpg', ret1: 'ret1.jpg', sahand: 'sahand.jpg', vin: 'vin.jpg' };
window.SCENE = { duration: TL.dur, fps: 30, width: W, height: H };
const DEF = {}; for (const s of SHOTS) { }
const TS = SHOTS.map(([l, w, f, k]) => ({ l, f, k: k === 'zoom' && l !== 'h2' ? 'cut' : k || 'cut', a: Math.max(0, typeof w === 'number' ? LN(l).a + w : at(l, w.split('#')[0], +(w.split('#')[1] || 0)) - .08) })); TS.forEach((s, i) => s.b = i + 1 < TS.length ? TS[i + 1].a : TL.dur); window.TS = TS; window.PACE = () => TS.flatMap(s => { CUR = { a: s.a, b: s.b, pace: s.a > PACE0 }; const k = s.f.toString(); return /beat\(|m3\(/.test(k) && !(/m3\(/.test(k) && s.b - s.a <= 3.6) ? cuts(s.a, s.b).map(x => [s.l, +x.toFixed(2)]) : [] });
window.READY = Promise.all([...Object.entries(N0).map(async ([k, f]) => IM[k] = await load('../../assets/img/' + f)), ...[['Archivo', 'archivo-latin-wdth-normal', { weight: '100 900', stretch: '62% 125%' }], ['Serif', 'instrument-serif-latin-400-italic', {}]].map(async ([n, f, o]) => { const q = new FontFace(n, `url(../../../../fonts/${f}.woff2)`, o); await q.load(); document.fonts.add(q) })]).then(() => { IM.hh = HZ; IM.fh = FD; M3.init({ h: IM.hm, sat: IM.region, pap: IM.paper, mk: IM.mk }); O3.init(IM) });
const PACE0 = LN('o2').a - .2; // хук принят — его монтаж не трогаем
const caps = T => { const g = TL.caps.find(q => T >= q.a && T < q.b); if (!g) return; G(() => { F(43, 600, 'Archivo', -.2, 'normal'); c.textAlign = 'center'; sh(16, .95); c.shadowOffsetY = 2; c.fillStyle = '#fff'; const s = g.w.map(q => q.w).join(' '); let x = W / 2 - c.measureText(s).width / 2; c.textAlign = 'left'; for (const q of g.w) { c.globalAlpha = .5 + .5 * sm(pr(T, q.t0 - .05, .12)); c.fillText(q.w, x, 985); x += c.measureText(q.w + ' ').width } }) };
const off = document.createElement('canvas'); off.width = W; off.height = H; const oc = off.getContext('2d');
const b1 = document.createElement('canvas'); b1.width = 240; b1.height = 135; const bc = b1.getContext('2d');
const draw = async (s, T) => { HT = T; CUR = { a: s.a, b: s.b, pace: s.a > PACE0 }; c.globalAlpha = 1; fill(); await s.f(T - s.a, s.b - s.a, T) };
window.renderFrame = async T => {
  T = Math.min(T, TL.dur - .001); let j = TS.findIndex(s => T < s.b); if (j < 0) j = TS.length - 1; const s = TS[j], n = TS[j + 1], p = TS[j - 1], D = .17;
  await draw(s, T);
  const push = q => { oc.globalAlpha = 1; oc.drawImage(cv, 0, 0); fill(); for (let i = 0; i < 8; i++) { const v = q * (1 + .55 * i / 8), z = 1 + .4 * v; G(() => { c.globalAlpha = 1 / (i + 1); c.translate(W / 2, H / 2); c.scale(z, z); c.drawImage(off, -W / 2, -H / 2) }) } };
  if (n && n.k === 'zoom' && T > s.b - D) push(((T - (s.b - D)) / D) ** 2);
  if (p && s.k === 'zoom' && T < s.a + D) push(.42 * (1 - (T - s.a) / D) ** 2);
  if (p && s.k === 'mix' && T < s.a + .4) { oc.globalAlpha = 1; oc.drawImage(cv, 0, 0); await draw(p, Math.min(T, T)); G(() => { c.globalAlpha = io((T - s.a) / .4); c.drawImage(off, 0, 0) }) }
  // плёнка: мягкое свечение светлого, виньетка
  bc.filter = 'blur(5px) brightness(.8) contrast(1.5)'; bc.drawImage(cv, 0, 0, 240, 135); G(() => { c.globalCompositeOperation = 'screen'; c.globalAlpha = .2; c.imageSmoothingQuality = 'high'; c.drawImage(b1, 0, 0, W, H) });
  G(() => { const g = c.createRadialGradient(W / 2, H / 2, H * .55, W / 2, H / 2, H * 1.12); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = g; c.fillRect(0, 0, W, H) });
  caps(T);
  G(() => { c.globalCompositeOperation = 'overlay'; c.globalAlpha = .14; const q = Math.floor(T * 12), x = (q * 137) % 256, y = (q * 211) % 256; for (let a = -x; a < W; a += 512) for (let b = -y; b < H; b += 512) c.drawImage(IM.grain, a, b) });
  if (T > TL.dur - .8) { c.globalAlpha = pr(T, TL.dur - .8, .75); fill(); c.globalAlpha = 1 }
};
