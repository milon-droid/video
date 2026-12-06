// «Блэкаут» с.2 — подборка ракурсов (2026-12-06, отзыв: «кадр сверху, но объёмнее», «люди по тротуару», «грабёж — начало хаоса»,
// «к Арбату; на соседнем переходе водитель сбил людей и едет к ним»). Часть A: грейд, лестница сверху (3D-колодец), тротуар снизу, кран.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Person, Who, RigDefs } from '../s1/rig';
import { P, Cam, ease, clamp, lerp, mix, hash, handheld, InWorld, Walker, Car, HeadBeam, CarDefs, poly, noise } from './kit';
import { StreetSet } from './sets2';
import { fog } from './city3';

// ── грейд «как кино»: свечение ярких мест (bloom), холодные тени / тёплые света, виньетка, зерно
export const Grade: React.FC<{ t: number; children: React.ReactNode; id: string; bloom?: number; bg?: string }> = ({ t, children, id, bloom = 1, bg = '#04060c' }) => (
  <AbsoluteFill style={{ background: bg }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <RigDefs rim="#8fc8ff" /><RigDefs id="rimCold" rim="#8fc8ff" /><RigDefs id="rimWarm" rim="#ffd9a0" /><CarDefs id={id} />
      <defs>
        <filter id={id + 'bl'} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feComponentTransfer in="SourceGraphic" result="hi"><feFuncR type="linear" slope={2.6} intercept={-1.45} /><feFuncG type="linear" slope={2.6} intercept={-1.45} /><feFuncB type="linear" slope={2.6} intercept={-1.45} /></feComponentTransfer>
          <feGaussianBlur in="hi" stdDeviation={22} result="b1" /><feGaussianBlur in="hi" stdDeviation={6} result="b2" />
          <feMerge result="glow"><feMergeNode in="b1" /><feMergeNode in="b2" /></feMerge>
          <feComponentTransfer in="glow" result="glow2"><feFuncA type="linear" slope={bloom} /></feComponentTransfer>
          <feBlend in="SourceGraphic" in2="glow2" mode="screen" />
        </filter>
        <radialGradient id={id + 'vg'} cx=".5" cy=".46" r=".78"><stop offset=".5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".7" /></radialGradient>
        <filter id={id + 'gr'}><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={2} seed={Math.floor(t * 24) % 50} /><feColorMatrix type="saturate" values="0" /></filter>
      </defs>
      <g filter={`url(#${id}bl)`}>{children}</g>
      <rect width={1080} height={1920} fill="#1a2a50" opacity={.12} style={{ mixBlendMode: 'soft-light' } as any} />
      <rect width={1080} height={1920} fill={`url(#${id}vg)`} />
      <rect width={1080} height={1920} filter={`url(#${id}gr)`} opacity={.07} style={{ mixBlendMode: 'overlay' } as any} />
    </svg></AbsoluteFill>);

// подпись кадра для обсуждения (номер и ракурс)
export const Label: React.FC<{ n: number; txt: string }> = ({ n, txt }) => (<div style={{ position: 'absolute', left: 40, top: 150, padding: '14px 26px', borderRadius: 14, background: 'rgba(8,10,18,.72)',
  border: '2px solid rgba(255,255,255,.18)', color: '#fff', fontFamily: 'Inter', fontWeight: 800, fontSize: 38, letterSpacing: .5 }}><span style={{ color: '#f2b33d' }}>КАДР {n}</span> · {txt}</div>);

// человек СВЕРХУ (для планов «с потолка»): плечи, голова, шапка/волосы, рука с телефоном-фонариком
const TOPC: Record<string, { j: string; h: string; hat?: string }> = { dias: { j: '#24324F', h: '#1A1512' }, beka: { j: '#8E2436', h: '#120E0C' }, alik: { j: '#B4532E', h: '#4A2A16' }, alish: { j: '#5E6B3A', h: '#3A3F4A', hat: '#3A3F4A' },
  c1: { j: '#3a3f4a', h: '#1a1412' }, c2: { j: '#5a3a2a', h: '#2a2018' }, c3: { j: '#2a4a5a', h: '#141010' } };
export const TopPerson: React.FC<{ x: number; y: number; k: number; a: number; who: string; t: number; walk?: number; torch?: number; look?: number }> = ({ x, y, k, a, who, t, walk = 1, torch = 1, look = 0 }) => {
  const C = TOPC[who] || TOPC.c1; const sw = Math.sin(t * 6 + x * .01) * 8 * walk; const deg = a * 180 / Math.PI;
  return (<g transform={`translate(${x},${y}) scale(${k}) rotate(${deg + 90})`}>
    <ellipse cx={4} cy={6} rx={30} ry={20} fill="#000000" opacity={.35} style={{ filter: 'blur(3px)' }} />
    {/* ступни/ноги выглядывают при шаге */}<ellipse cx={-9} cy={-sw} rx={5} ry={9} fill="#14161c" /><ellipse cx={9} cy={sw} rx={5} ry={9} fill="#14161c" />
    {/* плечи (куртка) с объёмом: светлее сверху-слева */}<ellipse cx={0} cy={0} rx={26} ry={14} fill={C.j} /><ellipse cx={-5} cy={-3} rx={18} ry={8} fill="#ffffff" opacity={.12} />
    {/* руки: правая вперёд с телефоном */}<path d={`M-24,0 Q-30,${10 + sw * .4} -26,${18 + sw * .6}`} stroke={C.j} strokeWidth={9} strokeLinecap="round" fill="none" />
    <path d={`M22,-2 Q30,-14 20,-30`} stroke={C.j} strokeWidth={9} strokeLinecap="round" fill="none" />{torch > 0 && <><rect x={15} y={-38} width={8} height={12} rx={2} fill="#0a0a0c" /><circle cx={19} cy={-38} r={2.5} fill="#ffffff" /></>}
    {/* голова: волосы/шапка, чуть вперёд, поворот на look */}<g transform={`rotate(${look * 60})`}><ellipse cx={0} cy={-4} rx={11} ry={12} fill={C.hat || C.h} />
      {C.hat ? <circle cx={0} cy={-4} r={4} fill="#5a5f6a" /> : <ellipse cx={-3} cy={-8} rx={6} ry={4} fill="#ffffff" opacity={.1} />}<ellipse cx={0} cy={-15} rx={5} ry={3} fill="#c08a68" opacity={.8} /></g>
  </g>); };

// ── КАДР 1. ЛЕСТНИЦА СВЕРХУ: настоящий колодец — четыре марша вокруг квадратного пролёта, этажи уходят вниз в темноту,
// у внутреннего края — торцы маршей и перила (концентрические квадраты = головокружение), стены шахты с окнами и дверью со свечой.
const FH = 300, RI = 110, RO = 300, LS = 220 / 6;
const sideP = (s: number, a: number, r: number): [number, number] => [[a, -r], [r, a], [-a, r], [-r, -a]][s] as [number, number];
const DIRS: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const StairsTop: React.FC<{ t: number }> = ({ t }) => {
  const c: Cam = { x: 0, y: 0, z: -330 + t * 55, f: 700, cx: 540, cy: 900 }; const p = P(c); const rot = 12 + t * 7;
  const q = (pts: [number, number, number][]) => poly(pts.map(v => p(...v)));
  // путь героев: u — в маршах от верхней площадки; на марше глубина растёт ступенями
  const at = (u0: number) => { const u = Math.max(0, u0); const n = Math.floor(u / 4), s = Math.floor(u) % 4, fr = u - Math.floor(u); const a = -110 + fr * 220; const [X, Y] = sideP(s, a, 205);
    const Z = n * FH + s * 75 + Math.min(6, Math.ceil(fr * 6)) * 12.5; return { X, Y, Z, s, seg: Math.floor(u) }; };
  const heroes = (['dias', 'beka', 'alik', 'alish'] as Who[]).map((w, i) => ({ w, ...at(1.15 + t * .5 - i * .42) }));
  const lit = (X: number, Y: number, Z: number) => clamp(heroes.reduce((m, h) => { const [dx, dy] = DIRS[h.s]; const tx = h.X + dx * 120, ty = h.Y + dy * 120;
    return Math.max(m, 1 - Math.hypot(X - tx, Y - ty, (Z - h.Z) * 1.4) / 330); }, 0));
  const sh = (col: string, X: number, Y: number, Z: number, amb = .09) => mix(mix(col, '#020306', 1 - amb - lit(X, Y, Z) * .85), '#020306', clamp((Z - c.z) / 2300) * .85);
  const out: React.ReactNode[] = [];
  // стены шахты (дальние полосы первыми): побелка / зелёная панель / красная полоса; окно на правой стене каждого этажа; дверь со свечой
  for (let z = 2400; z > c.z + 25; z -= 50) { const z2 = Math.max(c.z + 25, z - 50), zz = ((z % FH) + FH) % FH; const base = zz < 170 ? '#b9b09e' : zz < 178 ? '#7a2a22' : '#2f5446';
    [0, 1, 2, 3].forEach(w => { const pts: [number, number][] = [[-RO, -RO], [RO, -RO], [RO, RO], [-RO, RO]]; const A = pts[w], B = pts[(w + 1) % 4];
      out.push(<path key={'w' + w + z} d={q([[A[0], A[1], z2], [B[0], B[1], z2], [B[0], B[1], z], [A[0], A[1], z]])} fill={sh(base, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, z, w === 1 ? .12 : .06)} stroke="#000000" strokeOpacity={.15} strokeWidth={.5} />); }); }
  for (let n = 0; n < 8; n++) { const z0 = n * FH + 40; if (z0 + 140 < c.z + 30) continue; const k = 1 - clamp((z0 - c.z) / 2300);
    out.push(<path key={'win' + n} d={q([[RO - 1, -70, Math.max(c.z + 30, z0)], [RO - 1, 70, Math.max(c.z + 30, z0)], [RO - 1, 70, z0 + 140], [RO - 1, -70, z0 + 140]])} fill={mix('#020306', '#5a78b0', k * .8)} />);
    if (n === 2) out.push(<path key="door" d={q([[-120, RO - 1, z0 - 160], [-20, RO - 1, z0 - 160], [-20, RO - 1, z0 + 40], [-120, RO - 1, z0 + 40]])} fill="#ffb24a" opacity={.55 + .15 * Math.sin(t * 9)} style={{ filter: 'blur(3px)' }} />); }
  // марши и площадки: от нижних этажей к верхним, внутри этажа — от глубокого к мелкому
  for (let n = 6; n >= 0; n--) for (let s = 3; s >= 0; s--) { const Zc = n * FH + s * 75; if (Zc + 120 < c.z) continue;
    const cx = s === 0 || s === 3 ? -1 : 1, cy2 = s < 2 ? -1 : 1; // площадка в углу s
    for (let j = 5; j >= 0; j--) { const a0 = -110 + j * LS, a1 = a0 + LS, Z = Zc + (j + 1) * 12.5; const pA = (a: number, r: number, zz: number): [number, number, number] => [...sideP(s, a, r), zz] as [number, number, number];
      const m = sideP(s, (a0 + a1) / 2, 205);
      out.push(<path key={`r${n}${s}${j}`} d={q([pA(a0, RI, Z - 12.5), pA(a0, RO, Z - 12.5), pA(a0, RO, Z), pA(a0, RI, Z)])} fill={sh('#3a322c', m[0], m[1], Z, .1)} />);
      out.push(<path key={`t${n}${s}${j}`} d={q([pA(a0, RI, Z), pA(a0, RO, Z), pA(a1, RO, Z), pA(a1, RI, Z)])} fill={sh(j % 2 ? '#7a6c5e' : '#716354', m[0], m[1], Z)} />);
      out.push(<path key={`e${n}${s}${j}`} d={q([pA(a0, RI, Z), pA(a0, RO, Z), pA(a0 + 3, RO, Z), pA(a0 + 3, RI, Z)])} fill={sh('#cdbca4', m[0], m[1], Z, .3)} />); }
    // торец марша со стороны пролёта (толщина плиты) — главный объём при взгляде сверху
    const e0 = sideP(s, -110, RI), e1 = sideP(s, 110, RI);
    out.push(<path key={`sf${n}${s}`} d={q([[e0[0], e0[1], Zc], [e1[0], e1[1], Zc + 75], [e1[0], e1[1], Zc + 75 + 45], [e0[0], e0[1], Zc + 45]])} fill={sh('#8a8070', 0, 0, Zc + 40, .2)} />);
    // площадка в углу (на уровне Zc)
    const L0 = [cx * RI, cy2 * RI], L1 = [cx * RO, cy2 * RO];
    out.push(<path key={`l${n}${s}`} d={q([[L0[0], L0[1], Zc], [L1[0], L0[1], Zc], [L1[0], L1[1], Zc], [L0[0], L1[1], Zc]])} fill={sh('#5e5246', (L0[0] + L1[0]) / 2, (L0[1] + L1[1]) / 2, Zc)} />);
    // перила по краю пролёта: стойки на каждой ступени + деревянный поручень (на 90 см выше)
    for (let j = 0; j <= 6; j++) { const a = -110 + j * LS, Z = Zc + Math.min(6, j) * 12.5 + 12.5; const b = sideP(s, a, RI + 4);
      const p1 = p(b[0], b[1], Z), p2 = p(b[0], b[1], Z - 90); out.push(<path key={`b${n}${s}${j}`} d={`M${p1[0]},${p1[1]} L${p2[0]},${p2[1]}`} stroke={sh('#2a2a30', b[0], b[1], Z, .25)} strokeWidth={Math.max(.6, 3 * p2[2])} />); }
    const h0 = sideP(s, -110, RI + 4), h1 = sideP(s, 110, RI + 4); const P0 = p(h0[0], h0[1], Zc - 90 + 12.5), P1 = p(h1[0], h1[1], Zc + 75 - 90 + 12.5);
    out.push(<path key={`h${n}${s}`} d={`M${P0[0]},${P0[1]} L${P1[0]},${P1[1]}`} stroke={sh('#8a5228', 0, 0, Zc, .4)} strokeWidth={Math.max(1, 9 * P0[2])} strokeLinecap="round" />);
    out.push(<path key={`hh${n}${s}`} d={`M${P0[0]},${P0[1]} L${P1[0]},${P1[1]}`} stroke="#e0a060" strokeOpacity={.35 * (1 - clamp((Zc - c.z) / 1500))} strokeWidth={Math.max(.5, 2.5 * P0[2])} />);
    // герои на этом марше
    heroes.filter(h => h.seg === n * 4 + s).forEach((h, i) => { const [hx, hy, k] = p(h.X, h.Y, h.Z - 150); const [dx, dy] = DIRS[h.s];
      const f = p(h.X + dx * 150, h.Y + dy * 150, h.Z + 40); const a = Math.atan2(f[1] - hy, f[0] - hx);
      out.push(<g key={'hero' + h.w}><ellipse cx={f[0]} cy={f[1]} rx={150 * f[2]} ry={110 * f[2]} fill="#eaf2ff" opacity={.18} style={{ filter: 'blur(10px)', mixBlendMode: 'screen' } as any} />
        <TopPerson x={hx} y={hy} k={k} a={a} who={h.w} t={t + i} /></g>); }); }
  const [jx, jy] = handheld(t, 3, 'stt');
  return (<g transform={`translate(${jx},${jy}) rotate(${rot} 540 900)`}><rect x={-600} y={-600} width={2400} height={3200} fill="#020306" />{out}</g>); };

// ── КАДР 2. ТРОТУАР СНИЗУ: камера у самого асфальта, четверо идут на нас по тротуару, справа нависают витрины, слева — поток машин
export const SidewalkLow: React.FC<{ t: number }> = ({ t }) => {
  const c: Cam = { x: 960, y: -45, z: -300 - t * 40, f: 820, cy: 1150 }; const [jx, jy] = handheld(t, 2.5, 'swl');
  const heroes: [Who, number, number][] = [['dias', 880, 0], ['beka', 1030, 90], ['alik', 900, 260], ['alish', 1060, 330]];
  const cars = [[-420, 2600, '#8a8a90', 1], [-430, 4200, '#2a3a5a', 1], [380, 3100, '#5a5a6a', 0]] as const;
  return (<g transform={`translate(${jx},${jy})`}><StreetSet c={c} t={t} id="r2" lights={cars.filter(q => q[3]).map(([X, Z]) => ({ X, Z: Z - t * 300 }))}>
    {cars.map(([X, Z, col, f], i) => <g key={i}>{f ? <HeadBeam c={c} X={X} Z={Z - t * 300} id="r2" /> : null}<Car c={c} X={X} Z={Z - (f ? t * 300 : -t * 200)} col={col} front={!!f} t={t} id="r2" /></g>)}
    {Array.from({ length: 8 }, (_, i) => <Walker key={i} c={c} X={(i % 2 ? 1 : -1) * (800 + hash(i + 4) * 300)} Z={1800 + hash(i) * 4000} t={t} seed={i + 50} />)}
    {[...heroes].sort((a, b) => b[2] - a[2]).map(([w, X, dz], i) => <InWorld key={w} c={c} who={w} X={X} Z={c.z + lerp(1000, 230, ease(t, 0, 3.4)) + dz} t={t} walk={1} ph={i * .37} seed={i + 1} dark={.6}
      outfit={w === 'dias' ? 'jacket' : undefined} expr="worried" look={[w === 'beka' ? -.5 : 0, -.1]} phone={i % 2 ? 1 : -1} />)}
  </StreetSet>
    {/* у камеры: листья и мелкий мусор на плитке, сильно размыты */}{Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={hash(i * 5) * 1080} cy={1700 + hash(i + 2) * 200} rx={60 + hash(i) * 60} ry={18} fill={['#6a5222', '#4a3a1a'][i % 2]} opacity={.8} style={{ filter: 'blur(8px)' }} transform={`rotate(${hash(i + 9) * 40 - 20} ${hash(i * 5) * 1080} 1780)`} />)}
  </g>); };

// ── КАДР 3. КРАН над проспектом: высоко сверху опускаемся к людям — тротуары полны фонариков, по дороге — машины с фарами, магазин мигает красным
export const Crane: React.FC<{ t: number }> = ({ t }) => { const k = ease(t, 0, 4); const c: Cam = { x: lerp(300, 700, k), y: lerp(-1500, -330, k), z: lerp(-1700, -250, k), f: 900, cy: lerp(160, 760, k) };
  const cars = [[-420, 1200, '#8a8a90', 1], [-430, 2600, '#2a3a5a', 1], [-400, 4400, '#5a2a2a', 1], [380, 900, '#9a9aa0', 0], [400, 2300, '#3a4a3a', 0], [390, 3900, '#5a5a6a', 0]] as const;
  const alarm = Math.sin(t * 10) > .3; const [ax, ay, ak] = P(c)(-1150, -300, 2600);
  return (<g><StreetSet c={c} t={t} id="r3" lights={cars.filter(q => q[3]).map(([X, Z]) => ({ X, Z: Z - t * 150 }))}>
    {cars.map(([X, Z, col, f], i) => <g key={i}>{f ? <HeadBeam c={c} X={X} Z={Z - t * 150} id="r3" /> : null}<Car c={c} X={X} Z={Z - (f ? t * 150 : -t * 90)} col={col} front={!!f} t={t} id="r3" brake={f ? 0 : 1} /></g>)}
    {Array.from({ length: 60 }, (_, i) => { const X = (hash(i) > .5 ? 1 : -1) * (760 + hash(i + 4) * 360), Z = 300 + hash(i + 2) * 5500 - t * (hash(i + 5) - .5) * 160; return <Walker key={i} c={c} X={X} Z={Z} t={t} seed={i + 70} />; })}
    {(['dias', 'beka', 'alik', 'alish'] as Who[]).map((w, i) => <InWorld key={w} c={c} who={w} X={860 + (i % 2) * 150} Z={500 + i * 60 + t * 70} t={t} walk={1} back ph={i * .4} seed={i + 1} dark={.6} outfit={w === 'dias' ? 'jacket' : undefined} />)}
  </StreetSet>
    {/* красная мигалка сигнализации магазина (на батарейке) — первые признаки грабежа */}
    {alarm && <circle cx={ax} cy={ay} r={260 * ak} fill="#ff2a2a" opacity={.5} style={{ filter: 'blur(14px)', mixBlendMode: 'screen' } as any} />}<circle cx={ax} cy={ay} r={Math.max(3, 18 * ak)} fill={alarm ? '#ff6050' : '#4a1010'} />
  </g>); };
