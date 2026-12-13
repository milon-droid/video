// филлер v5c: общие планы, нарисованные кодом (НЕ картинки — «я ждал твоей рисовки», 2026-12-13).
// KbtuDusk — главный корпус КБТУ на Толе би (портик из 8 колонн, крылья, флаг), вечер, подсветка снизу.
// ArbatDusk — пешеходный Арбат (Жибек жолы): аллея фонарей в перспективе, плитка, дома справа, деревья слева, дождь.
import React from 'react';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const Tree: React.FC<{ x: number; y: number; s: number; t: number; c?: string[]; bare?: boolean; i?: number }> = ({ x, y, s, t, c = ['#8a4a18', '#b8641c', '#d88a2a', '#e8b040'], bare, i = 0 }) => {
  const sw = Math.sin(t * 1.3 + i) * 3 * s;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-7,0 L-4,-120 L-22,-190 M-4,-120 L18,-200 M-4,-150 L-2,-230 M0,0 L5,-120" stroke="#2a1a12" strokeWidth={12} fill="none" strokeLinecap="round" />
    {bare ? Array.from({ length: 14 }, (_, k) => { const a = -2.6 + k * .38; return <path key={k} d={`M0,-150 q${Math.cos(a) * 60},${-40} ${Math.cos(a) * 120 + sw},${Math.sin(a) * 110 - 60}`} stroke="#2a1e18" strokeWidth={3} fill="none" />; })
      : Array.from({ length: 26 }, (_, k) => { const a = rnd(k + i * 31) * 6.28, r = 30 + rnd(k * 3 + i) * 75; return <circle key={k} cx={Math.cos(a) * r * 1.1 + sw} cy={-200 + Math.sin(a) * r * .8} r={26 + rnd(k * 7 + i) * 22} fill={c[k % c.length]} opacity={.95} />; })}
    {!bare && <ellipse cx={30} cy={-170} rx={70} ry={50} fill="#ffd890" opacity={.18} />}
  </g>; };

const Lamp: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <ellipse cx={0} cy={-300} rx={120} ry={120} fill="url(#vLampG)" opacity={o} />
  <rect x={-4} y={-300} width={8} height={300} fill="#1e1c1e" /><rect x={-9} y={-30} width={18} height={30} fill="#1e1c1e" />
  <path d="M0,-280 q-30,-10 -46,-26 M0,-280 q30,-10 46,-26 M0,-300 q-6,-14 0,-24 q6,10 0,24" stroke="#1e1c1e" strokeWidth={4} fill="none" />
  {[-46, 46, 0].map((dx, k) => <g key={k}><ellipse cx={dx} cy={k === 2 ? -336 : -312} rx={11} ry={14} fill="#ffe2a0" /><ellipse cx={dx} cy={k === 2 ? -336 : -312} rx={22} ry={24} fill="#ffd27a" opacity={.35 * o} /></g>)}
</g>;

export const VistaDefs: React.FC = () => <defs>
  <radialGradient id="vLampG"><stop offset="0" stopColor="#ffd890" stopOpacity={.45} /><stop offset=".5" stopColor="#ffb860" stopOpacity={.12} /><stop offset="1" stopColor="#ff9a40" stopOpacity={0} /></radialGradient>
  <linearGradient id="vSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c1430" /><stop offset=".55" stopColor="#1e2a52" /><stop offset=".8" stopColor="#4a4a6a" /><stop offset="1" stopColor="#8a6a6a" /></linearGradient>
  <linearGradient id="vCol" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff2d0" /><stop offset=".45" stopColor="#f0d8a8" /><stop offset="1" stopColor="#a8875a" /></linearGradient>
  <linearGradient id="vUp" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ffcf80" stopOpacity={.55} /><stop offset=".6" stopColor="#ffcf80" stopOpacity={.08} /><stop offset="1" stopColor="#ffcf80" stopOpacity={0} /></linearGradient>
  <linearGradient id="vWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c8b088" /><stop offset="1" stopColor="#e8d0a0" /></linearGradient>
  <linearGradient id="vPave" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3640" /><stop offset="1" stopColor="#5a5058" /></linearGradient>
  <linearGradient id="vWin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe6a8" /><stop offset="1" stopColor="#e8a850" /></linearGradient>
</defs>;

// ── КБТУ: фронтально, как в с.1 (центр — портик, по бокам крылья, перед — площадь с клумбой) ──
export const KbtuDusk: React.FC<{ t: number }> = ({ t }) => {
  const B = 1080; // линия земли у здания
  const cols = Array.from({ length: 8 }, (_, i) => 318 + i * 62);
  const stars = Array.from({ length: 60 }, (_, i) => [rnd(i) * 1080, rnd(i + 99) * 600, .6 + rnd(i + 7) * 1.4]);
  return <g><VistaDefs />
    <rect width={1080} height={1920} fill="url(#vSky)" />
    {stars.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={.35 + .3 * Math.sin(t * 2 + i)} />)}
    {/* дальние горы в сумерках */}
    <path d="M0,930 L90,860 L180,900 L300,820 L420,880 L560,800 L700,870 L820,830 L960,890 L1080,850 L1080,1000 L0,1000Z" fill="#2a3050" opacity={.7} />
    <path d="M300,820 L340,840 L330,850 M560,800 L600,825 L585,832 M820,830 L850,848" stroke="#c8d0e8" strokeWidth={6} opacity={.35} fill="none" />
    <g transform="translate(540,1080) scale(1.34) translate(-540,-1080)">
    {/* крылья */}
    {[[40, 300], [780, 1040]].map(([a, b], k) => <g key={k}>
      <rect x={a} y={800} width={b - a} height={B - 800} fill="url(#vWall)" />
      <rect x={a} y={792} width={b - a} height={14} fill="#e8d8b8" /><rect x={a} y={806} width={b - a} height={6} fill="#8a7050" opacity={.5} />
      {[0, 1].map(r => Array.from({ length: 5 }, (_, i) => { const x = a + 18 + i * ((b - a - 36) / 5), y = 840 + r * 110; const lit = rnd(i + r * 7 + k * 31) > .25;
        return <g key={r + '-' + i}><rect x={x} y={y - 6} width={36} height={6} fill="#f0e0c0" /><rect x={x + 2} y={y} width={32} height={70} fill={lit ? 'url(#vWin)' : '#3a3a4a'} />
          <path d={`M${x + 18},${y} V${y + 70} M${x + 2},${y + 26} H${x + 34}`} stroke="#5a4630" strokeWidth={2.5} />{lit && <rect x={x - 6} y={y - 10} width={48} height={90} fill="#ffd890" opacity={.12} />}</g>; }))}
      <rect x={a} y={800} width={b - a} height={B - 800} fill="url(#vUp)" /></g>)}
    {/* центральный объём за портиком */}
    <rect x={290} y={690} width={500} height={B - 690} fill="#d8c09a" />
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={330 + i * 62} y={800} width={26} height={150} fill="url(#vWin)" opacity={.85} />)}
    {/* аттик, флагшток, флаг */}
    <rect x={300} y={640} width={480} height={50} fill="#e4d2ae" /><rect x={290} y={630} width={500} height={12} fill="#f2e6cc" />
    {Array.from({ length: 24 }, (_, i) => <rect key={i} x={304 + i * 20} y={618} width={8} height={14} fill="#e8dcc0" />)}
    <rect x={292} y={616} width={496} height={4} fill="#e8dcc0" />
    <circle cx={540} cy={665} r={18} fill="#c8a050" stroke="#8a6a30" strokeWidth={3} />
    <rect x={538} y={470} width={4} height={148} fill="#ccc" />
    <path d={`M542,474 q30,${8 + Math.sin(t * 3) * 6} 60,0 t60,0 v40 q-30,${-8 - Math.sin(t * 3 + 1) * 6} -60,0 t-60,0Z`} fill="#00AFCA" /><circle cx={600} cy={494} r={8} fill="#FEC50C" />
    {/* антаблемент */}
    <rect x={296} y={700} width={488} height={44} fill="#ecdcbc" /><rect x={296} y={744} width={488} height={10} fill="#bfa47a" />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={300 + i * 16.2} y={706} width={8} height={10} fill="#c8b08a" />)}
    {/* колонны с каннелюрами, база, капитель; свет снизу */}
    {cols.map((x, i) => <g key={i}>
      <rect x={x - 20} y={754} width={40} height={12} fill="#f4e8cc" /><rect x={x - 16} y={766} width={32} height={8} fill="#d8c09a" />
      <rect x={x - 15} y={774} width={30} height={B - 40 - 774} fill="url(#vCol)" />
      {[-8, -2, 4, 10].map(d => <line key={d} x1={x + d} y1={778} x2={x + d} y2={B - 44} stroke="#a8875a" strokeWidth={1.4} opacity={.45} />)}
      <rect x={x - 20} y={B - 48} width={40} height={10} fill="#efe2c4" />
      <rect x={x + 15} y={774} width={30} height={B - 40 - 774} fill="#000" opacity={.18} /></g>)}
    <rect x={296} y={760} width={488} height={B - 760} fill="url(#vUp)" />
    {/* двери между колонн */}
    {[2, 4].map(i => <g key={i}><rect x={cols[i] + 6} y={930} width={50} height={110} fill="#5a3a22" /><rect x={cols[i] + 10} y={934} width={42} height={50} fill="#ffcf80" opacity={.75} /></g>)}
    {/* ступени */}
    {Array.from({ length: 5 }, (_, i) => <rect key={i} x={270 - i * 14} y={B - 38 + i * 10} width={540 + i * 28} height={10} fill={i % 2 ? '#c8b89a' : '#d8c8aa'} />)}
    </g>
    {/* площадь: плитка в перспективе, клумба, фонари */}
    <rect x={0} y={B + 12} width={1080} height={1920 - B} fill="url(#vPave)" />
    {Array.from({ length: 14 }, (_, i) => { const y = B + 12 + Math.pow(i / 13, 1.8) * (1920 - B); return <line key={'h' + i} x1={0} y1={y} x2={1080} y2={y} stroke="#2a2630" strokeWidth={1 + i * .2} opacity={.6} />; })}
    {Array.from({ length: 23 }, (_, i) => { const x = -1100 + i * 150; return <line key={'v' + i} x1={540 + (x - 540) * .12} y1={B + 12} x2={x} y2={1920} stroke="#2a2630" strokeWidth={1.5} opacity={.5} />; })}
    <ellipse cx={540} cy={1180} rx={360} ry={34} fill="#2a3a20" /><ellipse cx={540} cy={1172} rx={344} ry={24} fill="#3a5028" />
    {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={210 + i * 20} cy={1166 + (i % 3) * 5} r={6} fill={['#d84040', '#f0c040', '#f08040'][i % 3]} />)}
    <rect x={0} y={B + 12} width={1080} height={300} fill="#ffcf80" opacity={.07} />
    {/* отражения подсветки на мокрой плитке */}
    {cols.map((x, i) => <rect key={i} x={x - 10} y={B + 30} width={20} height={140} fill="#ffd890" opacity={.06} />)}
    <Tree x={20} y={1150} s={1.1} t={t} i={1} /><Tree x={1070} y={1150} s={1.05} t={t} i={2} />
    <Tree x={-60} y={1620} s={2.0} t={t} i={3} c={['#7a3a14', '#a85418', '#c8741c']} />
    <Lamp x={170} y={1260} s={.9} /><Lamp x={910} y={1260} s={.9} />
  </g>; };

// ── Арбат: точка схода в центре, фонари рядами, дома справа, деревья слева ──
export const ArbatDusk: React.FC<{ t: number }> = ({ t }) => {
  const VX = 560, VY = 1010; const P = (x: number, z: number) => [VX + x / z, VY + 900 / z] as const; // x — смещение в «метрах·900», z — глубина
  const lamps = [1.9, 2.8, 4.2, 6.2, 9, 13];
  return <g><VistaDefs />
    <rect width={1080} height={1920} fill="url(#vSky)" />
    {/* дома справа: фасад-плоскость в перспективе */}
    {(() => { const z0 = 1, z1 = 14; const [x0, yb0] = P(560, z0), [x1, yb1] = P(560, z1); const H0 = 1000 / z0, H1 = 1000 / z1;
      const q = (u: number, v: number) => { const z = lerp(z0, z1, u), [x, yb] = P(560, z), H = 1000 / z; return [x, yb - H * v] as const; };
      return <g>
        <path d={`M${x0},${yb0} L${x1},${yb1} L${x1},${yb1 - H1} L${x0},${yb0 - H0}Z`} fill="#c89a6a" /><path d={`M${x0},${yb0} L${x1},${yb1} L${x1},${yb1 - H1} L${x0},${yb0 - H0}Z`} fill="url(#vUp)" />
        {Array.from({ length: 20 }, (_, i) => Array.from({ length: 4 }, (_, r) => { const u0 = i / 20 + .01, u1 = u0 + .025, v0 = .34 + r * .16, v1 = v0 + .08; const a = q(u0, v1), b = q(u1, v1), c = q(u1, v0), d = q(u0, v0); const lit = rnd(i * 5 + r) > .35;
          return <path key={i + '-' + r} d={`M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]} L${d[0]},${d[1]}Z`} fill={lit ? 'url(#vWin)' : '#3a3444'} />; }))}
        {/* витрины первого этажа: кафе, тёплый свет */}
        {Array.from({ length: 8 }, (_, i) => { const u0 = i / 8 + .02, u1 = u0 + .09; const a = q(u0, .2), b = q(u1, .2), c = q(u1, .02), d = q(u0, .02);
          return <path key={i} d={`M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]} L${d[0]},${d[1]}Z`} fill={i % 3 === 1 ? '#ffb0c0' : '#ffd890'} opacity={.85} />; })}
        {Array.from({ length: 8 }, (_, i) => { const u0 = i / 8 + .02; const a = q(u0, .24), b = q(u0 + .1, .24), c = q(u0 + .1, .2), d = q(u0, .2);
          return <path key={'aw' + i} d={`M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]} L${d[0]},${d[1]}Z`} fill={['#8a2a2a', '#2a5a4a', '#5a3a2a'][i % 3]} />; })}
      </g>; })()}
    {/* дальние дома: силуэты с окнами у точки схода и слева за деревьями */}
    {[[VX - 380, 230, 210], [VX - 170, 150, 150], [VX + 20, 120, 120], [VX - 600, 300, 260]].map(([x, w, h], i) => <g key={i}><rect x={x} y={VY - h} width={w} height={h + 10} fill={i % 2 ? '#2a2a3e' : '#34304a'} />
      {Array.from({ length: Math.floor(w / 22) * Math.floor(h / 30) }, (_, k) => { const cx = x + 8 + (k % Math.floor(w / 22)) * 22, cy = VY - h + 10 + Math.floor(k / Math.floor(w / 22)) * 30; return rnd(k + i * 50) > .45 ? <rect key={k} x={cx} y={cy} width={10} height={14} fill="#ffd27a" opacity={.8} /> : null; })}</g>)}
    {/* дальний конец аллеи: огни */}
    {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={VX - 120 + rnd(i) * 240} cy={VY - 10 + rnd(i + 5) * 30} r={2 + rnd(i + 3) * 3} fill="#ffd890" opacity={.7} />)}
    {/* земля: газон слева, плитка */}
    <path d={`M0,${VY + 40} L${VX - 30},${VY} L${VX + 60},${VY} L1080,1920 L0,1920Z`} fill="url(#vPave)" />
    <path d={`M0,${VY + 60} L${VX - 40},${VY + 4} L${VX - 160},${VY + 30} L0,1250Z`} fill="#24361e" />
    {Array.from({ length: 30 }, (_, i) => { const z = 1 + Math.pow(i / 29, 1.6) * 20; const [, y] = P(0, z); return <line key={'h' + i} x1={0} y1={y} x2={1080} y2={y} stroke="#24202a" strokeWidth={Math.max(.6, 3 / z)} opacity={.55} />; })}
    {Array.from({ length: 16 }, (_, i) => { const x = -1400 + i * 190; const [xa, ya] = P(x, 1), [xb, yb] = P(x, 25); return <line key={'v' + i} x1={xa} y1={ya} x2={xb} y2={yb} stroke="#24202a" strokeWidth={1.4} opacity={.45} />; })}
    {/* фонари двумя рядами + блики на мокрой плитке */}
    {lamps.map((z, i) => [-360, 380].map((x, k) => { const [px, py] = P(x, z); const s = 1.5 / z;
      return <g key={i + '-' + k}><rect x={px - 30 * s} y={py} width={60 * s} height={420 * s} fill="#ffd890" opacity={.13} /><Lamp x={px} y={py} s={s * 1.4} /></g>; }))}
    {/* кашпо с кустами */}
    {[2, 4, 7].map((z, i) => { const [px, py] = P(-200, z), s = 1.4 / z; return <g key={i} transform={`translate(${px},${py}) scale(${s})`}><path d="M-110,0 L110,0 L90,-60 L-90,-60Z" fill="#d8d0c0" /><ellipse cx={0} cy={-80} rx={110} ry={50} fill="#3a5a2a" /></g>; })}
    {/* голые деревья слева (ноябрь) */}
    {[2.0, 3.2, 5, 8].map((z, i) => { const [px, py] = P(-600, z); return <Tree key={i} x={px} y={py} s={2.0 / z} t={t} bare i={i} />; })}
    {/* холодный дождливый воздух */}
    <rect width={1080} height={1920} fill="#0a1830" opacity={.18} />
  </g>; };
