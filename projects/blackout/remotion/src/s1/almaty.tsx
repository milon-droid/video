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

  // ── горы: гребень (x, y) в долях; вершины с ледниками ──
  const ridge: [number, number][] = [[-.1, .4], [-.02, .22], [.08, .3], [.17, .14], [.26, .24], [.34, .17], [.43, .08], [.5, .2], [.58, .13], [.67, .26], [.76, .11], [.84, .19], [.93, .1], [1.03, .23], [1.12, .3]];
  const R = ridge.map(([x, y]) => [x * w, H0 - (H0 - y * h) * 1] as [number, number]);
  const ridgeD = `M${R[0][0]},${h} ` + R.map(([x, y]) => `L${x},${y}`).join(' ') + ` L${R[R.length - 1][0]},${h}Z`;
  const snow: React.ReactNode[] = [];
  for (let i = 1; i < R.length - 1; i++) { const [px, py] = R[i]; if (py > R[i - 1][1] || py > R[i + 1][1]) continue; // только вершины
    const [lx, ly] = R[i - 1], [rx, ry] = R[i + 1]; const dep = (Math.min(ly, ry) - py) * .85 + h * .03; const mx = px + (hash(i) - .5) * 20 * u;
    const lpt = (k: number) => [lerp(px, lx, k), lerp(py, ly, k)], rpt = (k: number) => [lerp(px, rx, k), lerp(py, ry, k)];
    const [l1x, l1y] = lpt(.55), [r1x, r1y] = rpt(.55);
    // освещённый луной склон (левый) и теневой (правый); нижний край — рваный
    snow.push(<path key={'sl' + i} d={`M${px},${py} L${l1x},${l1y} L${lerp(l1x, mx, .4)},${l1y + 14 * u} L${lerp(l1x, mx, .7)},${l1y - 4 * u} L${mx},${py + dep}Z`} fill={mix('#dfe8ff', '#5a6688', dark * .6)} />);
    snow.push(<path key={'sr' + i} d={`M${px},${py} L${mx},${py + dep} L${lerp(mx, r1x, .35)},${r1y + 10 * u} L${lerp(mx, r1x, .7)},${r1y - 6 * u} L${r1x},${r1y}Z`} fill={mix('#9aa8d4', '#323a58', dark * .6)} />);
    // кулуары
    for (let k = 0; k < 3; k++) { const a = .25 + k * .22; snow.push(<path key={`c${i}-${k}`} d={`M${lerp(px, lx, a * .6)},${lerp(py, ly, a * .6)} L${lerp(lerp(px, lx, a), mx, .5)},${lerp(lerp(py, ly, a), py + dep, .6)}`} stroke="#3a4670" strokeWidth={3 * u} opacity={.5} />); }
  }
  // предгорья (адыры) и холм Кок-Тобе
  const foot = `M${-.1 * w},${h} L${-.1 * w},${H0 - h * .06} Q${.05 * w},${H0 - h * .1} ${.12 * w},${H0 - h * .085} Q${.2 * w},${H0 - h * .14} ${.27 * w},${H0 - h * .1} Q${.4 * w},${H0 - h * .06} ${.55 * w},${H0 - h * .08} Q${.7 * w},${H0 - h * .11} ${.85 * w},${H0 - h * .07} Q${w},${H0 - h * .09} ${1.1 * w},${H0 - h * .06} L${1.1 * w},${h}Z`;
  const ktX = .2 * w, ktY = H0 - h * .138; // вершина Кок-Тобе
  const towerLit = litAt(.2);

  // ── силуэт города: ориентиры + массовая застройка ──
  const towers: React.ReactNode[] = [];
  // гостиница «Казахстан»: высокая пластина с золотой «короной»-аркой
  { const x = .6 * w, bw = 70 * u, top = H0 - h * .2, on = litAt(.6);
    towers.push(<g key="hk"><rect x={x - bw / 2} y={top} width={bw} height={H0 - top + h * .1} fill="#1b2238" /><rect x={x - bw / 2} y={top} width={bw * .35} height={H0 - top + h * .1} fill="#232c48" />
      {Array.from({ length: 22 }, (_, r) => Array.from({ length: 5 }, (_, c) => { const q = hash(r * 7 + c); return q > .35 && <rect key={`${r}-${c}`} x={x - bw / 2 + 6 * u + c * 12.5 * u} y={top + 30 * u + r * 9.2 * u} width={7 * u} height={5 * u} fill={q > .85 ? '#fff0c8' : '#ffc966'} opacity={on * (.5 + .5 * q)} />; }))}
      <path d={`M${x - bw * .55},${top} L${x - bw * .55},${top - 26 * u} Q${x},${top - 70 * u} ${x + bw * .55},${top - 26 * u} L${x + bw * .55},${top}Z`} fill="none" stroke={on > .5 ? '#ffd27a' : '#3a3a48'} strokeWidth={5 * u} />
      {[-.3, 0, .3].map(k => <path key={k} d={`M${x + bw * k},${top} L${x + bw * k},${top - 40 * u + Math.abs(k) * 40 * u}`} stroke={on > .5 ? '#ffd27a' : '#3a3a48'} strokeWidth={3 * u} />)}
      {on > .5 && <ellipse cx={x} cy={top - 30 * u} rx={bw} ry={40 * u} fill="#ffcf70" opacity={.18 * on} />}</g>); }
  // Esentai Tower: стеклянная призма со скошенной крышей
  { const x = .82 * w, bw = 64 * u, top = H0 - h * .27, on = litAt(.82);
    towers.push(<g key="es"><path d={`M${x - bw / 2},${top + 30 * u} L${x + bw / 2},${top} L${x + bw / 2},${H0 + h * .1} L${x - bw / 2},${H0 + h * .1}Z`} fill="#16243c" />
      <path d={`M${x},${top + 15 * u} L${x + bw / 2},${top} L${x + bw / 2},${H0 + h * .1} L${x},${H0 + h * .1}Z`} fill="#0f1a2e" />
      {Array.from({ length: 34 }, (_, r) => <rect key={r} x={x - bw / 2 + 3 * u} y={top + 40 * u + r * 8 * u} width={bw - 6 * u} height={2.2 * u} fill="#9fd0ff" opacity={on * (.25 + .4 * hash(r))} />)}
      <path d={`M${x - bw / 2},${top + 30 * u} L${x + bw / 2},${top}`} stroke={on > .5 ? '#bfe4ff' : '#2a3448'} strokeWidth={3 * u} /></g>); }
  // жилые высотки и «Алматы Тауэрс»
  [[.36, .13, 52], [.41, .16, 46], [.7, .14, 58], [.94, .15, 54], [.08, .11, 60], [.5, .1, 70]].forEach(([xf, hf, bw], i) => {
    const x = xf * w, top = H0 - h * hf, B = bw * u, on = litAt(xf);
    towers.push(<g key={'t' + i}><rect x={x - B / 2} y={top} width={B} height={H0 - top + h * .1} fill={i % 2 ? '#1a2034' : '#20273d'} /><rect x={x - B / 2} y={top - 6 * u} width={B} height={8 * u} fill="#141a2a" />
      {Array.from({ length: Math.floor((H0 - top) / (10 * u)) }, (_, r) => Array.from({ length: Math.floor(B / (12 * u)) }, (_, c) => { const q = hash(i * 97 + r * 13 + c); return q > .5 && <rect key={`${r}-${c}`} x={x - B / 2 + 4 * u + c * 12 * u} y={top + 8 * u + r * 10 * u} width={6 * u} height={5 * u} fill={q > .9 ? '#d8ecff' : '#ffc25a'} opacity={on * (.45 + .5 * q)} />; }))}
      <circle cx={x} cy={top - 8 * u} r={3 * u} fill="#ff3030" opacity={on * (Math.sin(t * 3 + i) > .3 ? 1 : .2)} /></g>);
  });

  // ── средний план: панельки и сталинки в кронах ──
  const mid: React.ReactNode[] = []; let mx0 = -.08;
  for (let i = 0; mx0 < 1.08; i++) { const bw = (.07 + hash(i + 40) * .07), hf = .05 + hash(i + 50) * .07, x = mx0 * w, B = bw * w, top = H0 + h * .02 - h * hf, on = litAt(mx0 + bw / 2);
    const stal = hash(i + 60) > .7; // сталинка: светлая, с карнизом и скатной крышей
    mid.push(<g key={'m' + i}><rect x={x} y={top} width={B} height={h} fill={stal ? '#4a3f48' : '#262c40'} />
      {stal && <><path d={`M${x - 4 * u},${top} L${x + B / 2},${top - 18 * u} L${x + B + 4 * u},${top}Z`} fill="#30283a" /><rect x={x - 4 * u} y={top} width={B + 8 * u} height={5 * u} fill="#5a4c56" /></>}
      {Array.from({ length: 8 }, (_, r) => Array.from({ length: Math.floor(B / (16 * u)) }, (_, c) => { const q = hash(i * 131 + r * 17 + c * 3); if (q < .42) return null;
        const fl = q > .96 ? (.6 + .4 * Math.sin(t * 3 + q * 40)) : 1;
        return <rect key={`${r}-${c}`} x={x + 5 * u + c * 16 * u} y={top + 10 * u + r * 15 * u} width={8 * u} height={9 * u} fill={q > .88 ? '#cfe4ff' : q > .6 ? '#ffd48a' : '#f2a94a'} opacity={on * fl * (.55 + .45 * q)} />; }))}</g>);
    mx0 += bw + .006; }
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
    {L(.12, <><path d={ridgeD} fill={`url(#${id}mt)`} />{snow}<rect y={H0 - h * .3} width={w} height={h * .3} fill="#141b30" opacity={.3} /></>)}
    {L(.18, <><path d={`M${-.1 * w},${h} L${-.1 * w},${h * .38} L${.06 * w},${h * .31} L${.15 * w},${h * .36} L${.3 * w},${h * .28} L${.45 * w},${h * .37} L${.6 * w},${h * .3} L${.74 * w},${h * .36} L${.9 * w},${h * .29} L${1.1 * w},${h * .36} L${1.1 * w},${h}Z`} fill="#1a2440" />
      <g fill="#111a30">{Array.from({ length: 90 }, (_, i) => { const x = (hash(i + 500) * 1.2 - .1) * w, y = h * (.37 + hash(i + 600) * .2), s2 = (8 + hash(i) * 8) * u; return <path key={i} d={`M${x},${y - s2 * 2.4} L${x + s2},${y} L${x - s2},${y}Z`} />; })}</g>
      <path d={`M${.3 * w},${h * .28} L${.45 * w},${h * .37} L${.6 * w},${h * .3}`} stroke="#4a5a88" strokeWidth={2 * u} fill="none" opacity={.6} /></>)}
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
    {L(.4, <g>{towers}</g>)}
    {L(.6, <g>{mid}</g>)}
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
