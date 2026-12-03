// «Блэкаут» с.1 v6 — декорации 2.5D: слои с параллаксом (стена · герои · стол · передний план), свет люстры, жизнь фона.
import React, { useId } from 'react';
import { clamp, lerp, mix, noise } from '../anim';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export type View = { cx: number; cy: number; z: number; dx?: number; dy?: number; rot?: number };
// Слой мира: f — глубина (1 — плоскость героев, <1 дальше, >1 ближе); blur — расфокус
export const Layer: React.FC<{ v: View; f?: number; blur?: number; children: React.ReactNode; o?: number }> = ({ v, f = 1, blur = 0, children, o = 1 }) => {
  const k = v.z * f; return <g opacity={o} transform={`translate(${540 + (v.dx || 0) * f},${960 + (v.dy || 0) * f}) rotate(${v.rot || 0}) scale(${k}) translate(${-v.cx},${-v.cy})`} style={blur ? { filter: `blur(${blur}px)` } : undefined}>{children}</g>; };

export const Grad: React.FC<{ id: string; stops: [number, string, number?][]; x2?: number; y2?: number; r?: boolean; cx?: number; cy?: number; rr?: number }> = ({ id, stops, x2 = 0, y2 = 1, r, cx = .5, cy = .5, rr = .5 }) => r
  ? <radialGradient id={id} cx={cx} cy={cy} r={rr}>{stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}</radialGradient>
  : <linearGradient id={id} x1={0} y1={0} x2={x2} y2={y2}>{stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}</linearGradient>;

// ── вид из окна: смог, горы Алатау, дома с окнами; off — доля погасших (волна с запада), outT — момент для волны ──
export const CityView: React.FC<{ t: number; w: number; h: number; dark?: number; wave?: number; dusk?: number; jet?: number; crows?: number; moon?: boolean }> = ({ t, w, h, dark = 0, wave = -1, dusk = 0, jet = -1, crows = -1, moon = true }) => {
  const id = useId().replace(/:/g, ''); const lit = (x: number) => wave < 0 ? 1 - dark : clamp((x / w - wave * 1.25 + .1) * 8);
  const B: React.ReactNode[] = [];
  for (let i = 0; i < 26; i++) { const bx = (i / 26) * w * 1.05 - 20, bw = w / 26 * (0.8 + hash(i) * .5), bh = h * (.16 + hash(i + 9) * .28) * (i % 5 === 2 ? 1.6 : 1), by = h * .98 - bh;
    const far = i % 2; B.push(<rect key={'b' + i} x={bx} y={by + far * 30} width={bw} height={bh} fill={far ? '#151a2c' : '#0e1220'} />);
    for (let r = 0; r < bh / 26 - 1; r++) for (let c = 0; c < bw / 18 - 1; c++) { const q = hash(i * 131 + r * 17 + c * 3); if (q < .45) continue;
      const on = lit(bx + c * 18) * (q > .97 ? (.6 + .4 * Math.sin(t * 3 + q * 40)) : 1); if (on < .02) continue;
      B.push(<rect key={`w${i}-${r}-${c}`} x={bx + 6 + c * 18} y={by + far * 30 + 10 + r * 26} width={9} height={13} fill={q > .8 ? '#ffe2a6' : '#f2b34d'} opacity={on * (.55 + .45 * hash(q * 999))} />); } }
  return (<g>
    <defs><Grad id={id + 's'} stops={[[0, mix('#1b2850', '#05070f', dark)], [.6, mix('#3b3a5c', '#0a0d18', dark)], [1, mix('#8a6a6a', '#11141f', dark)]]} />
      <Grad id={id + 'm'} stops={[[0, '#b9c6ff', .25], [1, '#b9c6ff', 0]]} r /></defs>
    <rect width={w} height={h} fill={`url(#${id}s)`} />
    {moon && <><circle cx={w * .78} cy={h * .16} r={h * .2} fill={`url(#${id}m)`} /><circle cx={w * .78} cy={h * .16} r={h * .035} fill="#e8ecff" opacity={.85} /></>}
    {/* горы: снежные вершины, смог */}
    <path d={`M0,${h * .62} L${w * .12},${h * .44} L${w * .22},${h * .52} L${w * .38},${h * .3} L${w * .5},${h * .46} L${w * .63},${h * .34} L${w * .8},${h * .5} L${w * .92},${h * .4} L${w},${h * .48} L${w},${h} L0,${h}Z`} fill={mix('#3d4a72', '#121828', dark)} />
    <path d={`M${w * .33},${h * .36} L${w * .38},${h * .3} L${w * .43},${h * .37} L${w * .4},${h * .35} L${w * .37},${h * .38}Z M${w * .6},${h * .37} L${w * .63},${h * .34} L${w * .67},${h * .39}Z`} fill={mix('#dfe6ff', '#3a4466', dark)} opacity={.8} />
    <rect y={h * .5} width={w} height={h * .2} fill={mix('#c9a08a', '#1a1d2a', dark)} opacity={.25} />
    {B}
    {/* истребитель: силуэт без огней, справа налево? нет — с запада (слева) на восток (вправо) */}
    {jet >= 0 && jet <= 1 && <g transform={`translate(${lerp(-200, w + 200, jet)},${h * .24 - jet * h * .08}) scale(${.6 + jet * .3})`}><path d="M60,0 L-40,-10 L-70,-40 L-80,-40 L-62,-8 L-90,-4 L-96,-16 L-104,-16 L-98,0 L-104,16 L-96,16 L-90,4 L-62,8 L-80,40 L-70,40 L-40,10Z" fill="#05060a" /></g>}
    {crows >= 0 && <Crows t={crows} w={w} h={h} />}
    <rect width={w} height={h} fill="#000" opacity={dark * .25} />
  </g>);
};
// стая ворон: молча летит на восток (вправо), быстро
export const Crows: React.FC<{ t: number; w: number; h: number; n?: number }> = ({ t, w, h, n = 34 }) => (<g fill="#0b0b10">{Array.from({ length: n }, (_, i) => {
  const sp = .26 + hash(i) * .1, x = ((hash(i + 3) * .9 - .6 + t * sp) % 1.4) * w, y = h * (.1 + hash(i + 7) * .3) + Math.sin(t * 2 + i) * 8, fl = Math.sin(t * 14 + i * 2) * 9, s = .6 + hash(i + 1) * .7;
  return <path key={i} transform={`translate(${x},${y}) scale(${s})`} d={`M-16,${fl} Q-8,${-4 + fl * .3} 0,0 Q8,${-4 + fl * .3} 16,${fl} Q8,3 0,4 Q-8,3 -16,${fl}Z`} />; })}</g>);

// ── кухня сталинки: ширина мира 2400 ──
export type KitchenP = { t: number; v: View; dark?: number; tvOn?: React.ReactNode; tvLight?: number; swing?: number; mid?: React.ReactNode; front?: React.ReactNode; fore?: React.ReactNode;
  noTable?: boolean; boxes?: number; jetShadow?: number; monitor?: boolean; ironOn?: number; routerRed?: boolean; city?: { wave?: number; jet?: number }; spill?: number; tremble?: number };
export const Kitchen: React.FC<KitchenP> = ({ t, v, dark = 0, tvOn, tvLight = 0, swing = 0, mid, front, fore, noTable, boxes = 3, jetShadow = 0, monitor = true, ironOn = 1, routerRed, city, spill = 0, tremble = 0 }) => {
  const id = useId().replace(/:/g, ''); const W = 2400; const dk = (c: string) => mix(c, '#04060c', dark * .9);
  const sw = Math.sin(t * 2.4) * swing; const tr = tremble ? Math.sin(t * 61) * tremble : 0;
  return (<g>
    <defs>
      <Grad id={id + 'wall'} stops={[[0, dk('#c79a72')], [1, dk('#8f6548')]]} />
      <pattern id={id + 'wp'} width={80} height={110} patternUnits="userSpaceOnUse"><path d="M40,10 q14,20 0,40 q-14,20 0,40" fill="none" stroke={dk('#a87a58')} strokeWidth={3} opacity={.7} /><circle cx={0} cy={55} r={5} fill={dk('#b88a64')} /><circle cx={80} cy={55} r={5} fill={dk('#b88a64')} /></pattern>
      <Grad id={id + 'lamp'} stops={[[0, '#ffd89a', .55 * (1 - dark)], [.5, '#ffb35a', .16 * (1 - dark)], [1, '#ff9a40', 0]]} r />
      <Grad id={id + 'table'} stops={[[0, dk('#e8e2d2')], [1, dk('#b9ae96')]]} />
      <pattern id={id + 'oil'} width={120} height={120} patternUnits="userSpaceOnUse"><rect width={120} height={120} fill={`url(#${id}table)`} /><g opacity={1 - dark * .8}><circle cx={30} cy={30} r={12} fill="#d9534f" /><circle cx={30} cy={30} r={5} fill="#f2c14e" /><circle cx={90} cy={90} r={12} fill="#4f7fd9" /><circle cx={90} cy={90} r={5} fill="#f2e14e" /><path d="M40,36 q16,8 24,26 M80,84 q-14,-10 -22,-24" stroke="#4a8f4a" strokeWidth={4} fill="none" /></g></pattern>
      <Grad id={id + 'tvl'} stops={[[0, '#8fb0ff', tvLight * .5], [1, '#8fb0ff', 0]]} r />
      <Grad id={id + 'floor'} stops={[[0, dk('#6b4a36')], [1, dk('#3a271c')]]} />
    </defs>
    {/* дальний план: стена, окно */}
    <Layer v={v} f={.92}>
      <rect x={-400} y={-200} width={W + 800} height={2400} fill={`url(#${id}wall)`} /><rect x={-400} y={-200} width={W + 800} height={2400} fill={`url(#${id}wp)`} />
      <rect x={-400} y={1150} width={W + 800} height={1200} fill={`url(#${id}floor)`} />
      <rect x={-400} y={1150} width={W + 800} height={22} fill={dk('#5a3a28')} />
      {/* окно */}
      <g transform="translate(860,260)">
        <svg x={0} y={0} width={640} height={760} viewBox="0 0 640 760"><CityView t={t} w={640} h={760} dark={city ? 0 : dark} wave={city?.wave ?? -1} jet={city?.jet ?? -1} /></svg>
        <rect x={0} y={0} width={640} height={760} fill="none" stroke={dk('#efe9dc')} strokeWidth={26} />
        <path d="M320,0 L320,760 M0,300 L640,300" stroke={dk('#efe9dc')} strokeWidth={18} />
        <rect x={-30} y={760} width={700} height={36} fill={dk('#efe9dc')} />
        {/* занавески */}
        <path d="M-60,-40 Q-20,300 -80,820 L40,820 Q70,400 30,-40Z" fill={dk('#b35a3c')} /><path d="M700,-40 Q660,300 720,820 L600,820 Q570,400 610,-40Z" fill={dk('#b35a3c')} />
        <rect x={-90} y={-60} width={820} height={26} rx={10} fill={dk('#6a4630')} />
        {jetShadow > 0 && <rect x={0} y={0} width={640} height={760} fill="#000" opacity={jetShadow * .85} />}
      </g>
      {/* холодильник + телевизор */}
      <g transform="translate(1780,470)">
        <rect x={0} y={0} width={340} height={700} rx={26} fill={dk('#e9e6df')} /><rect x={0} y={250} width={340} height={8} fill={dk('#c6c2b8')} />
        <rect x={290} y={90} width={14} height={120} rx={7} fill={dk('#aaa59a')} /><rect x={290} y={300} width={14} height={170} rx={7} fill={dk('#aaa59a')} />
        <rect x={40} y={320} width={70} height={50} rx={6} fill={dk('#e8c25a')} transform="rotate(-6 75 345)" /><circle cx={190} cy={360} r={18} fill={dk('#5aa0e8')} />
        <g transform="translate(20,-250)"><rect width={300} height={240} rx={14} fill="#16171c" /><rect x={16} y={14} width={268} height={190} rx={6} fill="#060709" />
          {tvOn && <svg x={16} y={14} width={268} height={190} viewBox="0 0 268 190">{tvOn}</svg>}<circle cx={270} cy={222} r={5} fill={tvOn ? '#5f5' : '#a22'} /></g>
      </g>
      {/* полка с роутером */}
      <g transform="translate(1560,520)"><rect width={190} height={16} fill={dk('#6a4630')} /><rect x={30} y={-46} width={110} height={46} rx={8} fill={dk('#ece9e2')} />
        <path d="M50,-46 l-10,-50 M120,-46 l10,-50" stroke={dk('#cfcabf')} strokeWidth={6} />{[0, 1, 2, 3].map(i => <circle key={i} cx={52 + i * 22} cy={-16} r={5} fill={routerRed ? (Math.sin(t * 9) > 0 ? '#ff3b3b' : '#3a0a0a') : '#3cff7a'} opacity={dark > .9 && !routerRed ? 0 : 1} />)}</g>
      {/* угол Алихана: стол, монитор, лампа */}
      <g transform="translate(60,640)">
        <rect x={0} y={420} width={560} height={30} fill={dk('#6a4630')} /><rect x={20} y={450} width={24} height={330} fill={dk('#4a3020')} /><rect x={516} y={450} width={24} height={330} fill={dk('#4a3020')} />
        <rect x={130} y={150} width={330} height={220} rx={12} fill="#15161b" /><rect x={142} y={162} width={306} height={196} rx={4} fill={monitor ? '#dfe8f5' : '#07080b'} />
        {monitor && <g fill="#3a4a6a" opacity={.85}>{Array.from({ length: 8 }, (_, i) => <rect key={i} x={158} y={178 + i * 22} width={80 + hash(i) * 190} height={9} rx={3} />)}<text x={300} y={340} fontFamily="JBM" fontSize={18} fill="#2b4a8a">∫ f(x)dx = F(b) − F(a)</text></g>}
        <rect x={270} y={370} width={50} height={50} fill="#15161b" /><rect x={180} y={404} width={190} height={16} rx={6} fill="#22232a" />
        <path d="M520,420 L500,250 L440,210" fill="none" stroke={dk('#2a2a2a')} strokeWidth={10} /><path d="M410,190 l60,-10 l10,40 l-60,10Z" fill={dk('#3a6a4a')} />
      </g>
      {/* часы на стене */}
      <g transform="translate(1600,250)"><circle r={60} fill={dk('#f5efe2')} stroke={dk('#5a3a28')} strokeWidth={10} /><path d={`M0,0 L0,-40 M0,0 L${Math.sin(t * .5) * 30},${-Math.cos(t * .5) * 30}`} stroke="#222" strokeWidth={5} strokeLinecap="round" /></g>
      {/* свет люстры на стене */}
      <ellipse cx={1150 + sw * 30} cy={420} rx={1000} ry={720} fill={`url(#${id}lamp)`} />
      {tvLight > 0 && <ellipse cx={1950} cy={360} rx={900} ry={700} fill={`url(#${id}tvl)`} />}
    </Layer>
    {mid}
    {/* средний план: гладильная доска */}
    <Layer v={v} f={.97}>
      <g transform="translate(1500,980)"><path d="M0,0 L480,-10 Q520,0 480,30 L0,40 Q-40,20 0,0Z" fill={dk('#8fb3d9')} /><path d="M60,40 L380,300 M380,40 L60,300" stroke={dk('#9a9a9a')} strokeWidth={10} />
        <g transform="translate(230,-34)"><path d="M0,40 L130,40 Q140,0 80,-6 L20,-6 Q-20,10 0,40Z" fill={dk('#e6e6ea')} /><path d="M40,-6 Q60,-40 100,-6" fill="none" stroke={dk('#5a7ab0')} strokeWidth={12} /><circle cx={30} cy={20} r={5} fill={ironOn > .5 && dark < .5 ? '#ff7a3a' : '#331'} /></g></g>
    </Layer>
    {/* стол с клеёнкой и дошираками */}
    {!noTable && <Layer v={v} f={1.06}>
      <g transform={`translate(${tr},0)`}>
        <path d="M560,1330 L1760,1330 L1880,1700 L440,1700Z" fill={`url(#${id}oil)`} /><path d="M440,1700 L1880,1700 L1880,1760 L440,1760Z" fill={dk('#8a7a60')} />
        {Array.from({ length: boxes }, (_, i) => { const bx = 820 + i * 260, by = 1430 + (i % 2) * 40 - (spill ? Math.abs(Math.sin(t * 22 + i)) * 26 * spill : 0);
          return (<g key={i} transform={`translate(${bx},${by})`}><path d="M-80,0 L80,0 L66,120 L-66,120Z" fill={dk('#c8202c')} /><path d="M-80,0 L80,0 L80,14 L-80,14Z" fill={dk('#f5d04a')} />
            <text x={0} y={70} textAnchor="middle" fontFamily="Unb" fontWeight={900} fontSize={24} fill={dk('#ffe7a0')}>ДОШИРАК</text>
            <ellipse cx={0} cy={0} rx={78} ry={18} fill={dk('#e8c87a')} /><path d="M-50,-4 q10,-10 20,0 q10,10 20,0 q10,-10 20,0 q10,10 20,0" fill="none" stroke={dk('#f5e2a0')} strokeWidth={5} /></g>); })}
        {spill > 0 && <path d="M1060,1520 q60,-30 120,10 q40,30 -20,40 q-80,6 -100,-50Z" fill={dk('#e8c87a')} opacity={spill} />}
      </g>
    </Layer>}
    {front}
    {/* люстра (ближе камеры — параллакс), качается */}
    <Layer v={v} f={1.1}>
      <g transform={`translate(1150,-140) rotate(${sw * 9})`}>
        <path d="M0,0 L0,240" stroke={dk('#c9a24a')} strokeWidth={6} /><ellipse cx={0} cy={260} rx={120} ry={26} fill={dk('#c9a24a')} />
        {[-100, -60, -20, 20, 60, 100].map((x, i) => <g key={i}><path d={`M${x},270 L${x * 1.1},330`} stroke={dk('#e9e2f5')} strokeWidth={3} /><path d={`M${x * 1.1 - 8},330 l8,24 l8,-24 l-8,-14Z`} fill={mix('#f7f2ff', '#223', dark)} opacity={.9} />
          {dark < .5 && <circle cx={x * 1.1} cy={338} r={4} fill="#fff" opacity={.5 + .5 * Math.sin(t * 6 + i * 2 + sw * 20)} />}</g>)}
        {[-70, 0, 70].map((x, i) => <g key={'b' + i}><path d={`M${x - 26},240 L${x + 26},240 L${x + 16},200 L${x - 16},200Z`} fill={dark < .5 ? '#fff2cc' : '#222632'} />{dark < .5 && <circle cx={x} cy={230} r={60} fill="#ffd27a" opacity={.25 * (1 - dark)} />}</g>)}
      </g>
    </Layer>
    {fore}
    {/* темнота: общий спад света */}
    {dark > 0 && <rect x={-2000} y={-2000} width={6000} height={6000} fill="#03050b" opacity={dark * .35} />}
  </g>);
};

// ── фасад сталинки на Абая — Байтурсынова: снизу вверх; tilt 0…1 — подъём камеры к окну 3 этажа ──
export const Facade: React.FC<{ t: number; tilt: number }> = ({ t, tilt }) => {
  const id = useId().replace(/:/g, ''); const y0 = lerp(-980, -170, tilt);
  return (<g>
    <defs><Grad id={id + 'f'} stops={[[0, '#d9b88e'], [1, '#a5825e']]} x2={1} y2={.2} /><Grad id={id + 'sky'} stops={[[0, '#2a3256'], [.7, '#7a5f74'], [1, '#c4887a']]} /><Grad id={id + 'smog'} stops={[[0, '#c9a08a', 0], [1, '#c9a08a', .55]]} /></defs>
    <svg x={0} y={0} width={1080} height={1920} viewBox="0 0 1080 1920"><rect width={1080} height={1920} fill={`url(#${id}sky)`} />
      <g transform={`translate(0,${y0 * .25})`}><path d="M0,900 L180,680 L330,800 L520,560 L700,760 L880,620 L1080,780 L1080,1100 L0,1100Z" fill="#59618a" opacity={.55} />
        <path d="M480,600 L520,560 L565,610Z M850,650 L880,620 L915,660Z" fill="#e7ecff" opacity={.55} /><rect y={780} width={1080} height={300} fill={`url(#${id}smog)`} /></g>
      <g transform={`translate(${-tilt * 60},${y0 * .45})`}><Crows t={t} w={1300} h={900} n={46} /></g>
    </svg>
    <g transform={`translate(0,${y0})`}>
      {/* фасад в перспективе: левая стена */}
      <path d="M-40,40 L760,220 L760,2400 L-40,2400Z" fill={`url(#${id}f)`} />
      <path d="M-40,40 L760,220 L760,250 L-40,90Z" fill="#8a6a4c" /><path d="M-40,20 L780,205" stroke="#efe0c6" strokeWidth={18} />
      {[0, 1, 2, 3].map(fl => [0, 1, 2].map(c => { const x = 60 + c * 230, top = 330 + fl * 460 + c * 50 * (1 - fl * .05); const on = fl === 1 && c === 1 ? 1 : hash(fl * 7 + c) > .4 ? 1 : 0;
        return (<g key={fl + '-' + c}><path d={`M${x},${top} L${x + 150},${top + 34} L${x + 150},${top + 300} L${x},${top + 280}Z`} fill={on ? '#f2b34d' : '#2a2430'} opacity={.95} />
          {on && <path d={`M${x},${top} L${x + 150},${top + 34} L${x + 150},${top + 300} L${x},${top + 280}Z`} fill="#fff1c0" opacity={.25 + .1 * Math.sin(t * 2 + fl)} />}
          <path d={`M${x + 75},${top + 17} L${x + 75},${top + 290} M${x},${top + 110} L${x + 150},${top + 140}`} stroke="#efe0c6" strokeWidth={8} />
          <path d={`M${x - 10},${top + 290} L${x + 160},${top + 310} L${x + 160},${top + 326} L${x - 10},${top + 304}Z`} fill="#efe0c6" />
          <path d={`M${x - 14},${top - 18} Q${x + 75},${top - 70} ${x + 164},${top + 18}`} fill="none" stroke="#efe0c6" strokeWidth={10} /></g>); }))}
      {/* табличка */}
      <g transform="translate(150,1720) skewY(12)"><rect width={300} height={120} rx={10} fill="#1e4a8a" stroke="#fff" strokeWidth={6} /><text x={150} y={52} textAnchor="middle" fontFamily="Int" fontWeight={700} fontSize={30} fill="#fff">пр. АБАЯ</text><text x={150} y={96} textAnchor="middle" fontFamily="Int" fontWeight={600} fontSize={24} fill="#cfe0ff">ул. Байтурсынова</text></g>
      {/* улица внизу: фары */}
      <rect x={-40} y={2050} width={1200} height={300} fill="#1a1820" />
      {Array.from({ length: 9 }, (_, i) => { const x = ((i * 170 + t * 90 * (i % 2 ? 1 : -1)) % 1300 + 1300) % 1300 - 110; return <g key={i}><circle cx={x} cy={2120 + (i % 2) * 60} r={14} fill={i % 2 ? '#fff6d0' : '#ff3a3a'} /><circle cx={x + 40} cy={2120 + (i % 2) * 60} r={14} fill={i % 2 ? '#fff6d0' : '#ff3a3a'} /><circle cx={x + 20} cy={2120 + (i % 2) * 60} r={80} fill={i % 2 ? '#fff0b0' : '#ff3a3a'} opacity={.12} /></g>; })}
    </g>
    {/* листья */}
    {Array.from({ length: 10 }, (_, i) => { const x = (hash(i) * 1200 + t * 60 * (1 + hash(i + 2))) % 1200 - 60, y = (hash(i + 5) * 1900 + t * 140) % 2000 - 40; return <ellipse key={i} cx={x} cy={y} rx={14} ry={7} fill={i % 2 ? '#c98a2a' : '#a85a1a'} transform={`rotate(${t * 200 + i * 40} ${x} ${y})`} opacity={.8} />; })}
  </g>);
};

// ── прихожая: дерматиновая дверь с пуговицами, луч фонарика ──
export const Hallway: React.FC<{ t: number; hits: number[]; beam?: number; under?: number }> = ({ t, hits, beam = 1, under = 0 }) => {
  const id = useId().replace(/:/g, ''); const last = hits.filter(h => h <= t).pop() ?? -9; const k = Math.max(0, 1 - (t - last) * 6); const bx = 540 + Math.sin(t * 7) * 12 * beam + noise('bm', t, 3) * 14;
  return (<g>
    <defs><Grad id={id + 'b'} stops={[[0, '#fff3d0', .85], [.35, '#ffe9b0', .35], [1, '#ffe9b0', 0]]} r /></defs>
    <rect width={1080} height={1920} fill="#07080c" />
    <g transform={`translate(${k * 4 * Math.sin(t * 90)},0)`}>
      <rect x={250} y={380} width={580} height={1300} fill="#24120e" /><rect x={230} y={360} width={620} height={1340} fill="none" stroke="#3a2a22" strokeWidth={30} />
      {Array.from({ length: 5 }, (_, r) => Array.from({ length: 3 }, (_, c) => <circle key={r + '-' + c} cx={340 + c * 200} cy={520 + r * 250} r={10} fill="#5a3a28" />))}
      <path d="M340,520 L540,770 L740,520 M340,770 L540,1020 L740,770 M340,1020 L540,1270 L740,1020 M340,1270 L540,1520 L740,1270" fill="none" stroke="#1a0c08" strokeWidth={5} opacity={.7} />
      <circle cx={540} cy={640} r={14} fill="#c9a24a" /><circle cx={540} cy={640} r={6} fill="#000" />
      <rect x={760} y={980} width={50} height={110} rx={10} fill="#a8883a" /><circle cx={785} cy={1060} r={10} fill="#222" />
    </g>
    {under > 0 && <rect x={260} y={1676} width={560} height={10} fill="#ffe9b0" opacity={under} />}
    <circle cx={bx} cy={900} r={520} fill={`url(#${id}b)`} opacity={beam} style={{ mixBlendMode: 'screen' }} />
    {/* пыль от ударов */}
    {hits.filter(h => h <= t && t - h < 1.2).map((h, i) => Array.from({ length: 6 }, (_, j) => <circle key={i + '-' + j} cx={300 + hash(h * 10 + j) * 480} cy={400 + (t - h) * 260 + hash(j) * 200} r={2 + hash(j + h) * 3} fill="#d8c8b0" opacity={(1 - (t - h) / 1.2) * .7} />))}
  </g>);
};
