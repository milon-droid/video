// филлер v5c: общие планы, нарисованные кодом (НЕ картинки — «я ждал твоей рисовки», 2026-12-13).
// KbtuDusk — главный корпус КБТУ на Толе би (портик из 8 колонн, крылья, флаг), вечер, подсветка снизу.
// ArbatFront — Арбат фронтально (ряд домов через улицу, кофейня с неоном), без перспективы «в глубину».
import React from 'react';
import { FT } from './ftext';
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

// ── v5d: Арбат ФРОНТАЛЬНО (2026-12-13, «80,3 перекос в 3Д и неудачный»): через улицу — ряд старых домов,
// внизу кофейня с неоном (стык со следующим планом), перед ними фонари и деревья с гирляндами, мокрая плитка с отражениями.
type House = { x: number; w: number; top: number; c: string; c2: string; fl: number; arch?: boolean; balc?: boolean; shop: string; shopC: string; neon?: boolean };
const HOUSES: House[] = [
  { x: -40, w: 330, top: 560, c: '#D8B47A', c2: '#B8915A', fl: 3, arch: true, balc: true, shop: 'КІТАПТАР', shopC: '#2A5A4A' },
  { x: 290, w: 420, top: 470, c: '#C9A0A0', c2: '#A87E7E', fl: 3, balc: true, shop: 'КОФЕЙНЯ', shopC: '#3A2A24', neon: true },
  { x: 710, w: 400, top: 600, c: '#E2CDA0', c2: '#C2A878', fl: 2, arch: true, shop: 'ГҮЛДЕР', shopC: '#6A2A3A' }];
const GROUND = 1330; // низ фасадов = край тротуара
const HouseF: React.FC<{ h: House; t: number }> = ({ h, t }) => { const fh = (GROUND - 330 - h.top) / h.fl; const cols = Math.floor(h.w / 105);
  return <g>
    <rect x={h.x} y={h.top} width={h.w} height={GROUND - h.top} fill={h.c} />
    <rect x={h.x} y={h.top} width={h.w} height={GROUND - h.top} fill="url(#vUp)" opacity={.7} />
    {/* карниз и пояса между этажами */}
    <rect x={h.x - 12} y={h.top - 26} width={h.w + 24} height={30} fill={h.c2} /><rect x={h.x - 6} y={h.top + 4} width={h.w + 12} height={8} fill="#000" opacity={.18} />
    {Array.from({ length: h.fl }, (_, f) => <rect key={f} x={h.x} y={h.top + (f + 1) * fh - 6} width={h.w} height={10} fill={h.c2} />)}
    {/* окна: тёплые и тёмные, наличники, у арочных — полукруг */}
    {Array.from({ length: h.fl }, (_, f) => Array.from({ length: cols }, (_, i) => { const ww = 54, wh = fh * .58, x = h.x + (h.w - cols * 105) / 2 + 25 + i * 105, y = h.top + f * fh + fh * .22; const lit = rnd(i * 7 + f * 3 + h.x) > .35;
      return <g key={f + '-' + i}>
        <rect x={x - 8} y={y - 10} width={ww + 16} height={wh + 18} fill={h.c2} />
        {h.arch ? <path d={`M${x},${y + wh} V${y + ww / 2} A${ww / 2},${ww / 2} 0 0 1 ${x + ww},${y + ww / 2} V${y + wh}Z`} fill={lit ? 'url(#vWin)' : '#2E2C3A'} /> : <rect x={x} y={y} width={ww} height={wh} fill={lit ? 'url(#vWin)' : '#2E2C3A'} />}
        <path d={`M${x + ww / 2},${y + (h.arch ? 6 : 0)} V${y + wh} M${x},${y + wh * .45} H${x + ww}`} stroke={h.c2} strokeWidth={4} />
        {lit && <rect x={x - 20} y={y - 20} width={ww + 40} height={wh + 40} fill="#FFD890" opacity={.1} />}
        <rect x={x - 12} y={y + wh + 4} width={ww + 24} height={8} fill="#F2E6CC" opacity={.8} />
        {h.balc && f === 0 && i % 2 === 1 && <g><rect x={x - 22} y={y + wh + 12} width={ww + 44} height={10} fill="#3A3438" />{Array.from({ length: 7 }, (_, k) => <rect key={k} x={x - 20 + k * ((ww + 40) / 6)} y={y + wh - 30} width={3} height={42} fill="#3A3438" />)}<rect x={x - 22} y={y + wh - 34} width={ww + 44} height={5} fill="#3A3438" /></g>}
      </g>; }))}
    {/* первый этаж: витрина, тент, вывеска */}
    <rect x={h.x + 20} y={GROUND - 300} width={h.w - 40} height={300} fill="#2A2026" />
    <rect x={h.x + 34} y={GROUND - 240} width={h.w - 68} height={226} fill={h.neon ? '#FFC890' : '#FFE0A8'} opacity={.85} />
    {h.neon && <>{/* силуэты внутри кафе: столик у окна */}<rect x={h.x + 60} y={GROUND - 110} width={90} height={8} fill="#4A3020" /><circle cx={h.x + 250} cy={GROUND - 150} r={22} fill="#6A4A3A" opacity={.6} /></>}
    {Array.from({ length: 3 }, (_, k) => <rect key={k} x={h.x + 34 + (k + 1) * (h.w - 68) / 4} y={GROUND - 240} width={6} height={226} fill="#2A2026" />)}
    <path d={`M${h.x + 10},${GROUND - 300} L${h.x + h.w - 10},${GROUND - 300} L${h.x + h.w + 6},${GROUND - 250} L${h.x - 6},${GROUND - 250}Z`} fill={h.shopC} />
    {Array.from({ length: Math.floor(h.w / 40) }, (_, k) => <rect key={k} x={h.x + k * 40} y={GROUND - 300} width={20} height={50} fill="#fff" opacity={.12} />)}
    {h.neon ? <g><rect x={h.x + 50} y={GROUND - 372} width={h.w - 100} height={66} rx={8} fill="#2A1A22" /><g style={{ filter: 'drop-shadow(0 0 10px #ff6a8a)' }}><FT mw={h.w - 80} x={h.x + h.w / 2} y={GROUND - 322} textAnchor="middle" fontFamily="Unb" fontWeight={800} fontSize={42} letterSpacing={6} fill="#FFC4D4" opacity={.85 + .15 * Math.sin(t * 9)}>{h.shop}</FT></g></g>
      : <><rect x={h.x + h.w / 2 - 110} y={GROUND - 372} width={220} height={56} rx={8} fill={h.shopC} /><FT mw={196} x={h.x + h.w / 2} y={GROUND - 332} textAnchor="middle" fontFamily="Unb" fontWeight={800} fontSize={30} fill="#F4E8C8">{h.shop}</FT></>}
    {/* водосток, тень между домами */}
    <rect x={h.x + h.w - 14} y={h.top} width={10} height={GROUND - h.top} fill="#4A4448" opacity={.6} /><rect x={h.x + h.w - 4} y={h.top} width={8} height={GROUND - h.top} fill="#000" opacity={.25} />
  </g>; };
export const ArbatFront: React.FC<{ t: number }> = ({ t }) => {
  const lamps = [60, 400, 740, 1060];
  return <g><VistaDefs />
    <rect width={1080} height={1920} fill="url(#vSky)" />
    {/* горы в тучах за крышами */}
    <path d="M0,520 L120,430 L230,470 L360,380 L500,450 L640,360 L780,440 L900,400 L1080,470 L1080,640 L0,640Z" fill="#2A3352" />
    <path d="M360,380 L392,402 L376,408 M640,360 L676,388 L656,392 M900,400 L926,418" stroke="#B8C4DC" strokeWidth={8} opacity={.3} fill="none" />
    {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={(i * 260 + t * 12) % 1400 - 160} cy={300 + (i % 2) * 90} rx={260} ry={60} fill="#3A4466" opacity={.5} />)}
    {HOUSES.map((h, i) => <HouseF key={i} h={h} t={t} />)}
    {/* тротуар: бордюр, плитка рядами (ближе — крупнее), мокрые отражения окон и фонарей */}
    <rect x={0} y={GROUND} width={1080} height={22} fill="#8A8488" /><rect x={0} y={GROUND + 22} width={1080} height={1920 - GROUND} fill="url(#vPave)" />
    {Array.from({ length: 12 }, (_, i) => { const y = GROUND + 22 + Math.pow(i / 11, 1.5) * (1920 - GROUND - 22); const step = 60 + i * 14;
      return <g key={i}><line x1={0} y1={y} x2={1080} y2={y} stroke="#24202a" strokeWidth={1.5 + i * .2} opacity={.55} />
        {Array.from({ length: Math.ceil(1080 / step) + 1 }, (_, k) => <line key={k} x1={k * step + (i % 2) * step / 2} y1={y} x2={k * step + (i % 2) * step / 2} y2={y + 20 + i * 8} stroke="#24202a" strokeWidth={1.2} opacity={.45} />)}</g>; })}
    {HOUSES.map((h, i) => <rect key={i} x={h.x + 40} y={GROUND + 24} width={h.w - 80} height={260} fill={h.neon ? '#FFB0C4' : '#FFD890'} opacity={.09} />)}
    {/* деревья с гирляндами и фонари в ряд вдоль бордюра */}
    {[230, 570, 905].map((x, i) => <g key={i}><Tree x={x} y={GROUND + 90} s={.95} t={t} bare i={i + 4} />
      {Array.from({ length: 16 }, (_, k) => { const a = -2.8 + k * .34; return <circle key={k} cx={x + Math.cos(a) * 95} cy={GROUND + 90 - 190 + Math.sin(a) * 70} r={5} fill="#FFE6A0" opacity={.6 + .4 * Math.sin(t * 4 + k)} />; })}</g>)}
    {lamps.map((x, i) => <g key={i}><rect x={x - 26} y={GROUND + 70} width={52} height={420} fill="#FFD890" opacity={.08} /><Lamp x={x} y={GROUND + 80} s={1.0} /></g>)}
    <rect width={1080} height={1920} fill="#0a1830" opacity={.12} />
  </g>; };
