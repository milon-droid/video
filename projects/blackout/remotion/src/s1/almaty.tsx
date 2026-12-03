// Алматы ночью — собран кодом (2026-12-03, отзыв: «город не в стиле Алматы»).
// Узнаваемое: стена Заилийского Алатау со снегом прямо за крышами, Кок-Тобе с телебашней (слева, юго-восток),
// гостиница «Казахстан» с «короной», Esentai Tower — стеклянная призма, панельки и сталинки в кронах карагачей,
// натриевые фонари, смог над городом. Слои с параллаксом: pan — сдвиг камеры (px).
// wave 0…1 — линия тьмы идёт с запада (слева) на восток; dark — весь город погас. Когда город гаснет — появляются звёзды.
import React, { useId } from 'react';
import { clamp, lerp, mix } from '../anim';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export type CityP = { t: number; w: number; h: number; dark?: number; wave?: number; jet?: number; crows?: number; moon?: boolean; pan?: number; horizon?: number };

export const Almaty: React.FC<CityP> = ({ t, w, h, dark = 0, wave = -1, jet = -1, crows = -1, moon = true, pan = 0, horizon = .62 }) => {
  const id = useId().replace(/:/g, ''); const u = w / 1080; const H0 = h * horizon; // линия города
  // освещённость точки x (0…1 по ширине): волна с запада
  const litAt = (xf: number) => wave < 0 ? 1 - dark : clamp((xf - wave * 1.25 + .12) * 9);
  const cityLit = wave < 0 ? 1 - dark : clamp(1 - wave * 1.1); // общая доля света (смог, ореол)
  const L = (f: number, c: React.ReactNode) => <g transform={`translate(${pan * f},0)`}>{c}</g>;

  // ── горы: хребет из вершин и седловин; каждая вершина — две грани (к луне светлая, от луны тёмная), снег сверху рваной кромкой ──
  const mtn = (seed: number, top: number, amp: number, n: number, base: number, rock: [string, string], snowK: number) => {
    const pts: [number, number][] = []; for (let i = 0; i <= n; i++) { const xf = -.12 + i / n * 1.24; let r = 0; [[1.3, 1, .3], [3.1, .5, 1.9], [7.1, .28, .7], [17, .1, 2.6]].forEach(([f, a2, ph]) => { r += Math.pow(1 - Math.abs(Math.sin(xf * f * 3 + ph + seed)), 2) * a2; });
      pts.push([xf * w, base - (top + r * amp) * h]); }
    const facets: React.ReactNode[] = [], snowF: React.ReactNode[] = [];
    for (let i = 1; i < pts.length - 1; i++) { const [px, py] = pts[i]; if (!(py < pts[i - 1][1] && py < pts[i + 1][1])) continue;
      let l = i - 1; while (l > 0 && pts[l - 1][1] > pts[l][1]) l--; let r = i + 1; while (r < pts.length - 1 && pts[r + 1][1] > pts[r][1]) r++;
      const foot = px + (hash(i + seed) - .5) * 30 * u; const L1 = pts.slice(l, i + 1), R1 = pts.slice(i, r + 1);
      facets.push(<path key={'l' + i} d={`M${L1.map(q => q.join(',')).join(' L')} L${foot},${base} L${L1[0][0]},${base}Z`} fill={rock[0]} />);
      facets.push(<path key={'r' + i} d={`M${R1.map(q => q.join(',')).join(' L')} L${R1[R1.length - 1][0]},${base} L${foot},${base}Z`} fill={rock[1]} />);
      // рёбра-кулуары
      for (let k = 0; k < 3; k++) { const kx = lerp(px, L1[0][0], .2 + k * .25), ky = lerp(py, L1[0][1], .2 + k * .25); facets.push(<path key={`c${i}-${k}`} d={`M${kx},${ky} L${lerp(kx, foot, .5)},${lerp(ky, base, .45)}`} stroke={rock[1]} strokeWidth={2.5 * u} opacity={.5} />); }
      if (base - py > snowK * h) { const sd = (base - py) * .42; const sl = (q: [number, number], k: number) => [q[0], q[1] + sd * (.55 + .45 * hash(q[0] * .1 + k)) * (1 - Math.abs(q[0] - px) / (Math.abs(L1[0][0] - px) + Math.abs(R1[R1.length - 1][0] - px) + 1) * 1.2)];
        const Ls = L1.map((q, k) => sl(q, k)), Rs = R1.map((q, k) => sl(q, k + 9));
        snowF.push(<path key={'sl' + i} d={`M${L1.map(q => q.join(',')).join(' L')} L${px + (foot - px) * .3},${py + sd} ${[...Ls].reverse().map(q => 'L' + q.join(',')).join(' ')}Z`} fill={mix('#f2f5ff', '#5a6688', dark * .6)} />);
        snowF.push(<path key={'sr' + i} d={`M${R1.map(q => q.join(',')).join(' L')} ${[...Rs].reverse().map(q => 'L' + q.join(',')).join(' ')} L${px + (foot - px) * .3},${py + sd}Z`} fill={mix('#9eaad6', '#323a58', dark * .6)} />); } }
    return <g>{facets}{snowF}</g>; };
  const R = [[0, 0]] as any; const ridgeD = ''; const snow = null;
  // предгорья (адыры) и холм Кок-Тобе
  const foot = `M${-.1 * w},${h} L${-.1 * w},${H0 - h * .06} Q${.05 * w},${H0 - h * .1} ${.12 * w},${H0 - h * .085} Q${.2 * w},${H0 - h * .14} ${.27 * w},${H0 - h * .1} Q${.4 * w},${H0 - h * .06} ${.55 * w},${H0 - h * .08} Q${.7 * w},${H0 - h * .11} ${.85 * w},${H0 - h * .07} Q${w},${H0 - h * .09} ${1.1 * w},${H0 - h * .06} L${1.1 * w},${h}Z`;
  const ktX = .2 * w, ktY = H0 - h * .138; // вершина Кок-Тобе
  const towerLit = litAt(.2);

  // ── силуэт города: ориентиры + массовая застройка ──
  // ── дома-коробки в перспективе: фасад + боковая грань к точке схода, крыша, если ниже глаз; дальние ряды в дымке ──
  const VPx = w * .5, VPy = H0 - h * .06; const haze = '#3a3f62';
  const bld = (key: string, x: number, base: number, bw: number, bh: number, col: string, hz: number, on: number, seed: number, kind: 'panel' | 'stal' | 'tower' | 'glass' = 'panel', dep = .1) => {
    const top = base - bh, x2 = x + bw; const P = (px: number, py: number): [number, number] => [px + (VPx - px) * dep, py + (VPy - py) * dep];
    const rightSide = VPx > x2, leftSide = VPx < x; const fc = mix(col, haze, hz), sc = mix(mix(col, '#05060c', rightSide ? .45 : .1), haze, hz), rc = mix(mix(col, '#9aa6d0', .25), haze, hz);
    const out: React.ReactNode[] = [];
    if (rightSide) { const [a1, a2] = P(x2, top), [b1, b2] = P(x2, base); out.push(<path key="s" d={`M${x2},${top} L${a1},${a2} L${b1},${b2} L${x2},${base}Z`} fill={sc} />); }
    if (leftSide) { const [a1, a2] = P(x, top), [b1, b2] = P(x, base); out.push(<path key="s" d={`M${x},${top} L${a1},${a2} L${b1},${b2} L${x},${base}Z`} fill={sc} />); }
    if (top > VPy) { const [p1, p2] = P(x, top), [q1, q2] = P(x2, top); out.push(<path key="r" d={`M${x},${top} L${x2},${top} L${q1},${q2} L${p1},${p2}Z`} fill={rc} />); }
    out.push(<rect key="f" x={x} y={top} width={bw} height={bh} fill={fc} />);
    // фасад: окна, межэтажные полосы; у сталинки — карниз, пилястры
    const ws = Math.max(5, bw / 9), fl = kind === 'stal' ? ws * 2 : ws * 1.5; const cols = Math.max(1, Math.floor(bw / (ws * 1.7))), rows = Math.max(1, Math.floor((bh - ws) / fl));
    for (let r = 0; r < rows; r++) { if (kind === 'panel' && r % 1 === 0) out.push(<rect key={'l' + r} x={x} y={top + ws * .5 + r * fl + fl * .82} width={bw} height={Math.max(1, fl * .08)} fill={mix(fc, '#000', .25)} />);
      for (let c = 0; c < cols; c++) { const q = hash(seed * 131 + r * 17.3 + c * 3.1); const wx = x + (bw - cols * ws * 1.7) / 2 + c * ws * 1.7 + ws * .35, wy = top + ws * .5 + r * fl;
        const lit = q > .4 ? on * (q > .97 ? .6 + .4 * Math.sin(t * 3 + q * 40) : 1) : 0;
        out.push(<rect key={`w${r}-${c}`} x={wx} y={wy} width={ws} height={fl * .6} fill={lit > .02 ? (q > .9 ? '#d9ecff' : q > .65 ? '#ffd48a' : '#f2a94a') : mix('#1a2034', haze, hz)} opacity={lit > .02 ? (.55 + .45 * q) * (1 - hz * .5) : 1} />);
        if (lit > .02 && q > .85 && hz < .5) out.push(<rect key={`g${r}-${c}`} x={wx - ws * .4} y={wy - ws * .3} width={ws * 1.8} height={fl * .6 + ws * .6} fill="#ffcf8a" opacity={.12 * lit} />); } }
    if (kind === 'stal') out.push(<rect key="k" x={x - bw * .03} y={top - fl * .2} width={bw * 1.06} height={fl * .25} fill={mix(mix(col, '#fff', .2), haze, hz)} />, <path key="rf" d={`M${x - bw * .03},${top - fl * .2} L${x + bw * .5},${top - fl * 1.1} L${x + bw * 1.03},${top - fl * .2}Z`} fill={mix('#3a2a34', haze, hz)} />);
    // лунный свет — блик по левому ребру
    out.push(<rect key="e" x={x} y={top} width={Math.max(1, bw * .04)} height={bh} fill="#c8d6ff" opacity={.18 * (1 - hz)} />);
    return <g key={key}>{out}</g>; };
  // ряды кварталов: 0 — дальний … 3 — ближний
  const ROWS = [ { y: H0 + h * .0, k: .45, hz: .7, n: 22 }, { y: H0 + h * .035, k: .65, hz: .45, n: 16 }, { y: H0 + h * .075, k: .9, hz: .2, n: 11 }, { y: H0 + h * .125, k: 1.25, hz: 0, n: 7 } ];
  const rowNodes = ROWS.map((R, ri) => { const items: React.ReactNode[] = []; let x0 = -w * .1; const step = w * 1.2 / R.n;
    for (let i = 0; i < R.n; i++) { const q = hash(ri * 50 + i); const stal = q > .7, tall = q < .18; const bw = step * (.7 + hash(i + ri) * .25) * (stal ? 1.1 : 1), bh = (stal ? 70 : tall ? 190 + q * 300 : 80 + q * 90) * u * R.k;
      const x = x0 + (step - bw) / 2; items.push(bld(`r${ri}-${i}`, x, R.y, bw, bh, stal ? '#6a5860' : tall ? '#2c3450' : '#3a4258', R.hz, litAt((x + bw / 2) / w), ri * 100 + i, stal ? 'stal' : 'panel', .06 + ri * .02)); x0 += step; }
    // ориентиры во втором ряду
    if (ri === 1) { const xh = .6 * w, on = litAt(.6), bw = 60 * u, bh = h * .26; items.push(bld('hk', xh - bw / 2, R.y, bw, bh, '#2a3248', R.hz, on, 999, 'tower', .08));
      const top = R.y - bh, cc = on > .5 ? '#ffd27a' : '#3a3a48'; items.push(<g key="crown"><path d={`M${xh - bw * .55},${top} L${xh - bw * .55},${top - 22 * u} Q${xh},${top - 64 * u} ${xh + bw * .55},${top - 22 * u} L${xh + bw * .55},${top}Z`} fill="none" stroke={cc} strokeWidth={5 * u} />
        {[-.3, 0, .3].map(k2 => <path key={k2} d={`M${xh + bw * k2},${top} L${xh + bw * k2},${top - 38 * u + Math.abs(k2) * 40 * u}`} stroke={cc} strokeWidth={3 * u} />)}{on > .5 && <ellipse cx={xh} cy={top - 26 * u} rx={bw} ry={36 * u} fill="#ffcf70" opacity={.18} />}</g>);
      const xe = .84 * w, oe = litAt(.84), ew = 56 * u, eh = h * .34; items.push(<g key="es"><path d={`M${xe - ew / 2},${R.y - eh + 30 * u} L${xe + ew / 2},${R.y - eh} L${xe + ew / 2},${R.y} L${xe - ew / 2},${R.y}Z`} fill="#1a2a46" />
        <path d={`M${xe - ew / 2},${R.y - eh + 30 * u} L${xe - ew / 2 - 22 * u},${R.y - eh + 40 * u} L${xe - ew / 2 - 22 * u},${R.y} L${xe - ew / 2},${R.y}Z`} fill="#2e4670" />
        {Array.from({ length: 40 }, (_, r) => <rect key={r} x={xe - ew / 2 + 3 * u} y={R.y - eh + 44 * u + r * (eh - 50 * u) / 40} width={ew - 6 * u} height={2 * u} fill="#9fd0ff" opacity={oe * (.25 + .4 * hash(r))} />)}
        <path d={`M${xe - ew / 2},${R.y - eh + 30 * u} L${xe + ew / 2},${R.y - eh}`} stroke={oe > .5 ? '#bfe4ff' : '#2a3448'} strokeWidth={3 * u} /></g>); }
    // деревья между рядами
    for (let i = 0; i < R.n * 2; i++) { const tx = (i / (R.n * 2)) * w * 1.2 - w * .1 + hash(i + ri * 7) * 20, ty = R.y + 4 * u * R.k, r = (14 + hash(i * 3 + ri) * 12) * u * R.k, pop = hash(i + 9 + ri) > .75;
      items.push(<g key={'t' + i}>{pop ? <ellipse cx={tx} cy={ty - r * 1.6} rx={r * .45} ry={r * 2.2} fill={mix('#14261e', haze, R.hz)} /> : <><circle cx={tx} cy={ty - r * .4} r={r} fill={mix('#1a3024', haze, R.hz)} /><circle cx={tx - r * .3} cy={ty - r * .8} r={r * .55} fill={mix('#2a4836', haze, R.hz)} /></>}</g>); }
    return items; });
  // кроны карагачей и тополей; снизу подсвечены фонарями
  const trees: React.ReactNode[] = [];
  for (let i = 0; i < 26; i++) { const xf = i / 25 * 1.16 - .08, x = xf * w, y = H0 + h * (.1 + hash(i + 3) * .04), r = (30 + hash(i) * 26) * u, pop = hash(i + 9) > .72, on = litAt(xf);
    trees.push(<g key={'tr' + i}>{pop ? <ellipse cx={x} cy={y - r * 1.4} rx={r * .45} ry={r * 2.1} fill="#0f1a1a" /> : <><circle cx={x} cy={y} r={r} fill="#101c1c" /><circle cx={x + r * .6} cy={y + r * .2} r={r * .8} fill="#0d1717" /><circle cx={x - r * .6} cy={y + r * .25} r={r * .75} fill="#122020" /></>}
      <ellipse cx={x} cy={y + r * .7} rx={r * 1.2} ry={r * .5} fill="#ffb24a" opacity={.16 * on} /></g>); }
  const lamps = Array.from({ length: 14 }, (_, i) => { const xf = i / 13 * 1.1 - .05; return { x: xf * w, on: litAt(xf) }; });
  const stars = Array.from({ length: 70 }, (_, i) => [hash(i + 200) * w, hash(i + 300) * H0 * .7, hash(i + 400)]);

  return (<g>
    <defs>
      <linearGradient id={id + 'sky'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix('#0e1730', '#03050c', 1 - cityLit)} /><stop offset=".55" stopColor={mix('#25305a', '#070a16', 1 - cityLit)} /><stop offset="1" stopColor={mix('#6a4a5a', '#0b0e1a', 1 - cityLit)} /></linearGradient>
      <linearGradient id={id + 'mt'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3c4a78" /><stop offset="1" stopColor="#141b30" /></linearGradient>
      <linearGradient id={id + 'smog'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff9a50" stopOpacity="0" /><stop offset=".6" stopColor="#d9805a" stopOpacity=".35" /><stop offset="1" stopColor="#ffb070" stopOpacity=".1" /></linearGradient>
      <radialGradient id={id + 'moon'}><stop offset="0" stopColor="#cfdcff" stopOpacity=".35" /><stop offset="1" stopColor="#cfdcff" stopOpacity="0" /></radialGradient>
      <radialGradient id={id + 'kt'}><stop offset="0" stopColor="#ffffff" stopOpacity=".5" /><stop offset="1" stopColor="#9fc8ff" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={w} height={h} fill={`url(#${id}sky)`} />
    {/* звёзды проступают, когда город гаснет */}
    <g opacity={clamp((1 - cityLit) * 1.2)}>{stars.map(([x, y, q], i) => <circle key={i} cx={x} cy={y} r={(q > .9 ? 2.4 : 1.3) * u} fill="#fff" opacity={.4 + .6 * Math.abs(Math.sin(t * (1 + q * 2) + i))} />)}</g>
    {moon && L(.05, <><circle cx={w * .84} cy={h * .1} r={h * .14} fill={`url(#${id}moon)`} /><circle cx={w * .84} cy={h * .1} r={h * .022} fill="#eef2ff" /></>)}
    {/* горы */}
    {L(.08, <g opacity={.9}>{mtn(2.1, .14, .22, 34, H0 - h * .02, ['#6a76a0', '#3e4872'], .26)}</g>)}
    {L(.12, <>{mtn(0, .1, .24, 22, H0 - h * .02, ['#8290bc', '#46507a'], .2)}<rect y={H0 - h * .3} width={w} height={h * .3} fill="#141b30" opacity={.3} /></>)}
    {L(.18, <>{mtn(5, .015, .07, 40, H0 + h * .01, ['#34484e', '#1e2a34'], 1)}<g fill="#111a30">{Array.from({ length: 160 }, (_, i) => { const x = (hash(i + 500) * 1.2 - .1) * w, y = H0 - h * (.02 + hash(i + 600) * .05), s2 = (5 + hash(i) * 5) * u; return <path key={i} d={`M${x},${y - s2 * 2.4} L${x + s2},${y} L${x - s2},${y}Z`} />; })}</g></>)}
    {L(.25, <><path d={foot} fill="#0c1222" />
      {/* Кок-Тобе: телебашня-решётка с площадками, подсветка, красные огни */}
      <g transform={`translate(${ktX},${ktY})`}>
        <circle cy={-h * .07} r={h * .09} fill={`url(#${id}kt)`} opacity={towerLit * .7} />
        <path d={`M${-16 * u},0 L${-3 * u},${-h * .16} L${3 * u},${-h * .16} L${16 * u},0`} fill="none" stroke={towerLit > .5 ? '#e8f0ff' : '#2a3146'} strokeWidth={2.4 * u} />
        {Array.from({ length: 9 }, (_, k) => { const yy = -h * .16 * k / 9, ww = 16 * u * (1 - k / 9 * .8); return <path key={k} d={`M${-ww},${yy} L${ww * .85},${yy - h * .016} M${ww},${yy} L${-ww * .85},${yy - h * .016}`} stroke={towerLit > .5 ? '#bcd4ff' : '#232a3e'} strokeWidth={1.2 * u} />; })}
        {[.35, .62].map(k => <rect key={k} x={-10 * u * (1 - k * .5)} y={-h * .16 * k - 3 * u} width={20 * u * (1 - k * .5)} height={6 * u} fill={towerLit > .5 ? '#fff' : '#2a3146'} />)}
        <path d={`M0,${-h * .16} L0,${-h * .2}`} stroke={towerLit > .5 ? '#fff' : '#2a3146'} strokeWidth={2 * u} />
        {[.0, .45, 1].map((k, i) => <circle key={i} cy={-h * .2 * k} r={3.5 * u} fill="#ff2a2a" opacity={towerLit * (Math.sin(t * 2.4 + i) > 0 ? 1 : .15)} />)}
        {/* канатка */}<path d={`M${-30 * u},${h * .02} Q${-120 * u},${h * .1} ${-260 * u},${h * .16}`} stroke="#3a4560" strokeWidth={1.4 * u} fill="none" />
      </g></>)}
    {/* смог и ореол города */}
    <rect y={H0 - h * .22} width={w} height={h * .3} fill={`url(#${id}smog)`} opacity={cityLit} />
    {rowNodes.map((n, i) => <g key={'row' + i}>{L([.35, .45, .6, .75][i], <g>{n}</g>)}{i < 3 && <rect y={ROWS[i].y - h * .02} width={w} height={h * .05} fill={haze} opacity={.12} />}</g>)}
    {L(.85, <g>{trees}
      <rect y={H0 + h * .15} width={w} height={h} fill="#0b0e18" /><rect y={H0 + h * .15} width={w} height={3 * u} fill="#2a3040" />
      {lamps.map((l, i) => <g key={i}><path d={`M${l.x},${H0 + h * .2} L${l.x},${H0 + h * .115} l${14 * u},${-4 * u}`} stroke="#2a3040" strokeWidth={3 * u} fill="none" />
        <g opacity={l.on}><ellipse cx={l.x + 14 * u} cy={H0 + h * .2} rx={60 * u} ry={10 * u} fill="#ffb347" opacity={.3} /><path d={`M${l.x + 14 * u},${H0 + h * .112} L${l.x - 20 * u},${H0 + h * .2} L${l.x + 48 * u},${H0 + h * .2}Z`} fill="#ffc46a" opacity={.12} /><circle cx={l.x + 14 * u} cy={H0 + h * .112} r={4 * u} fill="#fff1c4" /></g></g>)}
      {[0, 1, 2, 3].map(i => { const dir = i % 2 ? -1 : 1, x = ((hash(i) + t * .05 * dir * (1 + i * .3)) % 1 + 1) % 1 * w * 1.2 - w * .1, y = H0 + h * (.215 + (i % 2) * .03), on = litAt(x / w);
        return <g key={'car' + i}><rect x={x - 26 * u} y={y - 12 * u} width={52 * u} height={14 * u} rx={5 * u} fill="#1a1f2c" /><path d={`M${x - 14 * u},${y - 12 * u} L${x - 8 * u},${y - 22 * u} L${x + 12 * u},${y - 22 * u} L${x + 18 * u},${y - 12 * u}Z`} fill="#141824" />
          <path d={`M${x + dir * 26 * u},${y - 6 * u} L${x + dir * 120 * u},${y - 16 * u} L${x + dir * 120 * u},${y + 8 * u}Z`} fill="#fff4c8" opacity={.28} /><circle cx={x + dir * 25 * u} cy={y - 6 * u} r={3 * u} fill="#fff8e0" /><circle cx={x - dir * 25 * u} cy={y - 6 * u} r={2.5 * u} fill="#ff3a3a" opacity={.9} />
          {on < .5 && null}</g>; })}
    </g>)}
    {/* истребитель: с запада на восток */}
    {jet >= 0 && jet <= 1 && <g transform={`translate(${lerp(-200 * u, w + 200 * u, jet)},${h * .2 - jet * h * .06}) scale(${(.6 + jet * .3) * u})`}><path d="M60,0 L-40,-10 L-70,-40 L-80,-40 L-62,-8 L-90,-4 L-96,-16 L-104,-16 L-98,0 L-104,16 L-96,16 L-90,4 L-62,8 L-80,40 L-70,40 L-40,10Z" fill="#05060a" /><circle cx={-100} cy={0} r={10} fill="#ff8a3a" opacity={.8} /></g>}
    {crows >= 0 && <g fill="#0b0b10">{Array.from({ length: 30 }, (_, i) => { const sp = .26 + hash(i) * .1, x = ((hash(i + 3) * .9 - .6 + crows * sp) % 1.4) * w, y = h * (.1 + hash(i + 7) * .3) + Math.sin(crows * 2 + i) * 8, fl = Math.sin(crows * 14 + i * 2) * 9, s = (.6 + hash(i + 1) * .7) * u;
      return <path key={i} transform={`translate(${x},${y}) scale(${s})`} d={`M-16,${fl} Q-8,${-4 + fl * .3} 0,0 Q8,${-4 + fl * .3} 16,${fl} Q8,3 0,4 Q-8,3 -16,${fl}Z`} />; })}</g>}
  </g>);
};
