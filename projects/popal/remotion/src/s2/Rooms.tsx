// Сезон 2 «МиСайд»: комнаты квартиры Миты в стиле сериала (по образу игры: тёплое дерево, пастель, розовые обои в ромб).
// Коробка комнаты: задняя стена x 150…930, y 420…1250; пол и потолок — трапеции до краёв кадра (1080×1920).
import React from 'react';
import { Glow, Motes } from '../bg/Bg';

const BX0 = 150, BX1 = 930, BY0 = 420, BY1 = 1250;
const Box: React.FC<{ wall: string; wall2: string; side: string; floor: string; floor2: string; ceil: string; pat?: string; children?: React.ReactNode }> =
  ({ wall, wall2, side, floor, floor2, ceil, pat, children }) => (<>
  <defs>
    <linearGradient id="rbWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={wall} /><stop offset="1" stopColor={wall2} /></linearGradient>
    <linearGradient id="rbFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={floor} /><stop offset="1" stopColor={floor2} /></linearGradient>
  </defs>
  <rect x={0} y={0} width={1080} height={1920} fill={ceil} />
  <rect x={BX0} y={BY0} width={BX1 - BX0} height={BY1 - BY0} fill="url(#rbWall)" />
  {pat && <rect x={BX0} y={BY0} width={BX1 - BX0} height={BY1 - BY0} fill={`url(#${pat})`} />}
  <path d={`M0,120 L${BX0},${BY0} L${BX0},${BY1} L0,1640 Z`} fill={side} /><path d={`M1080,120 L${BX1},${BY0} L${BX1},${BY1} L1080,1640 Z`} fill={side} />
  {pat && <><path d={`M0,120 L${BX0},${BY0} L${BX0},${BY1} L0,1640 Z`} fill={`url(#${pat})`} opacity={.6} /><path d={`M1080,120 L${BX1},${BY0} L${BX1},${BY1} L1080,1640 Z`} fill={`url(#${pat})`} opacity={.6} /></>}
  <path d={`M0,1640 L${BX0},${BY1} L${BX1},${BY1} L1080,1640 L1080,1920 L0,1920 Z`} fill="url(#rbFloor)" />
  {/* доски пола в перспективу */}
  {Array.from({ length: 11 }, (_, i) => { const u = i / 10; return <path key={i} d={`M${BX0 + (BX1 - BX0) * u},${BY1} L${-300 + 1680 * u},1920`} stroke="#000" strokeWidth={3} opacity={.07} />; })}
  {/* плинтус и карниз */}
  <path d={`M0,1640 L${BX0},${BY1} L${BX1},${BY1} L1080,1640`} stroke="#fff4e4" strokeWidth={12} fill="none" />
  <path d={`M0,120 L${BX0},${BY0} L${BX1},${BY0} L1080,120`} stroke="#e8c89a" strokeWidth={14} fill="none" />
  {children}
</>);

const Pats: React.FC = () => (<defs>
  <pattern id="pStripe" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="none" /><rect x="0" width="10" height="46" fill="#fff" opacity=".22" /></pattern>
  <pattern id="pDiamond" width="70" height="70" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="70" height="70" fill="none" /><path d="M0,0 L70,0 M0,0 L0,70" stroke="#fff" strokeWidth="3" opacity=".55" /><circle cx="35" cy="35" r="4" fill="#fff" opacity=".5" /></pattern>
</defs>);

const Window: React.FC<{ x: number; y: number; w: number; h: number; cur: string; night?: boolean }> = ({ x, y, w, h, cur, night }) => (<g>
  <rect x={x} y={y} width={w} height={h} rx={6} fill={night ? '#1a2250' : '#cfeeff'} stroke="#fff" strokeWidth={14} />
  {!night && <path d={`M${x + 20},${y + h * .7} Q${x + w * .4},${y + h * .5} ${x + w - 20},${y + h * .68} L${x + w - 20},${y + h - 10} L${x + 20},${y + h - 10} Z`} fill="#b8e0a8" />}
  {night && <circle cx={x + w * .7} cy={y + h * .3} r={26} fill="#fff6d8" />}
  <path d={`M${x + w / 2},${y} L${x + w / 2},${y + h} M${x},${y + h * .45} L${x + w},${y + h * .45}`} stroke="#fff" strokeWidth={10} />
  {[-1, 1].map(sd => <path key={sd} d={sd < 0 ? `M${x - 30},${y - 20} L${x + 50},${y - 20} Q${x + 30},${y + h * .5} ${x + 40},${y + h + 30} L${x - 30},${y + h + 30} Z` : `M${x + w + 30},${y - 20} L${x + w - 50},${y - 20} Q${x + w - 30},${y + h * .5} ${x + w - 40},${y + h + 30} L${x + w + 30},${y + h + 30} Z`} fill={cur} />)}
  <rect x={x - 50} y={y - 34} width={w + 100} height={14} rx={7} fill="#c89a6a" />
</g>);
const Plant: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (<g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-30,0 L30,0 L24,-60 L-24,-60 Z" fill="#e8a070" />{[-50, -20, 10, 40].map((a, i) => <ellipse key={i} cx={Math.sin(a / 40) * 40} cy={-110 - (i % 2) * 30} rx={20} ry={50} fill={i % 2 ? '#5aa860' : '#3e8a4a'} transform={`rotate(${a} ${Math.sin(a / 40) * 40} -70)`} />)}</g>);
const Frames: React.FC<{ x: number; y: number }> = ({ x, y }) => (<g>{[[0, 0, 90, 70, '#ffd0a0'], [110, 10, 70, 90, '#a0d0ff'], [200, -10, 80, 80, '#ffb0c8']].map(([dx, dy, w, h, c], i) =>
  <g key={i}><rect x={x + +dx} y={y + +dy} width={+w} height={+h} fill="#fff" stroke="#c89a6a" strokeWidth={6} /><rect x={x + +dx + 12} y={y + +dy + 12} width={+w - 24} height={+h - 24} fill={String(c)} /></g>)}</g>);

// ───── гостиная: кремовые стены в полоску, окно с салатовыми шторами, белый диван, ТВ на тумбе, вентилятор ─────
export const MsLiving: React.FC<{ t: number; night?: number }> = ({ t, night = 0 }) => (<g>
  <Pats />
  <Box wall="#fbeed8" wall2="#f0dcbc" side="#ecd2aa" floor="#e0a868" floor2="#b87a44" ceil="#f6e8d0" pat="pStripe">
    <Window x={210} y={560} w={230} h={300} cur="#c8e070" night={night > .5} />
    <Frames x={560} y={560} />
    {/* полка с книгами */}
    <rect x={560} y={700} width={300} height={16} fill="#c89a6a" />{[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={572 + i * 22} y={640 + (i % 2) * 8} width={18} height={60 - (i % 2) * 8} fill={['#e46a6a', '#6aa0e4', '#f0c060', '#7ac080', '#c07ae0', '#e4906a'][i]} />)}
    <Plant x={800} y={700} s={.5} />
    {/* ТВ на низкой тумбе */}
    <rect x={560} y={1080} width={330} height={120} rx={8} fill="#d8a878" /><rect x={570} y={1130} width={310} height={6} fill="#b88050" />
    <rect x={600} y={880} width={250} height={170} rx={10} fill="#22242c" /><rect x={612} y={892} width={226} height={146} fill="#3a4050" /><rect x={705} y={1050} width={40} height={30} fill="#22242c" />
    <path d="M630,900 L700,900 L640,960 Z" fill="#fff" opacity={.08} />
    {/* потолочный вентилятор */}
    <g transform="translate(540,250)"><rect x={-5} y={-130} width={10} height={110} fill="#c89a6a" /><circle cx={0} cy={-20} r={30} fill="#e8d0b0" />
      {[0, 1, 2, 3].map(i => <ellipse key={i} cx={0} cy={0} rx={190} ry={20} fill="#d8b890" transform={`scale(1,.3) rotate(${i * 90 + t * 120})`} />)}</g>
    {/* ковёр, журнальный столик, диван */}
    <ellipse cx={540} cy={1500} rx={430} ry={120} fill="#f6e6e0" />
    <rect x={380} y={1360} width={330} height={26} rx={8} fill="#d8a878" /><rect x={400} y={1386} width={16} height={90} fill="#b88050" /><rect x={674} y={1386} width={16} height={90} fill="#b88050" />
    <rect x={430} y={1340} width={70} height={20} rx={4} fill="#e46a8a" /><rect x={560} y={1336} width={90} height={24} rx={4} fill="#fff" />
    <g transform="translate(-40,1260)"><rect x={0} y={0} width={300} height={130} rx={40} fill="#f8f4ee" /><rect x={-20} y={90} width={340} height={150} rx={40} fill="#efe8dc" />
      <rect x={20} y={30} width={90} height={80} rx={20} fill="#a8d070" transform="rotate(-8 65 70)" /><rect x={-20} y={230} width={20} height={40} fill="#c89a6a" /></g>
  </Box>
  {night > 0 && <rect width={1080} height={1920} fill="#141a48" opacity={night * .62} style={{ mixBlendMode: 'multiply' }} />}
</g>);

// ───── кухня: бирюзовый холодильник, деревянные шкафы, окно с розовыми шторами, лампа, стол в розовой скатерти ─────
export const MsKitchen: React.FC<{ t: number; fridgeOpen?: number }> = ({ t, fridgeOpen = 0 }) => (<g>
  <Pats />
  <Box wall="#fde8e0" wall2="#f4d2c4" side="#f0cdb8" floor="#e0a868" floor2="#b87a44" ceil="#fbeee0" pat="pStripe">
    {/* верхние шкафы */}
    <rect x={430} y={480} width={480} height={200} rx={8} fill="#e0b080" />{[0, 1, 2].map(i => <g key={i}><rect x={446 + i * 156} y={494} width={140} height={172} rx={6} fill="#ebc090" /><rect x={506 + i * 156} y={640} width={24} height={8} rx={4} fill="#b88050" /></g>)}
    <Window x={520} y={730} w={200} h={180} cur="#ffb8c8" />
    {/* столешница и нижние шкафы */}
    <rect x={420} y={980} width={510} height={24} fill="#f4e4d0" /><rect x={430} y={1004} width={490} height={220} fill="#e0b080" />
    {[0, 1, 2].map(i => <g key={i}><rect x={446 + i * 160} y={1020} width={144} height={190} rx={6} fill="#ebc090" /><rect x={506 + i * 160} y={1040} width={24} height={8} rx={4} fill="#b88050" /></g>)}
    <g transform="translate(820,930)"><ellipse cx={0} cy={44} rx={50} ry={10} fill="#000" opacity={.1} /><path d="M-40,40 Q-46,-10 0,-14 Q46,-10 40,40 Z" fill="#c8ccd4" /><path d="M36,0 Q70,-6 62,26" stroke="#a8acb4" strokeWidth={10} fill="none" /><circle cx={0} cy={-20} r={10} fill="#33363e" /></g>
    {/* бирюзовый холодильник */}
    <g transform="translate(180,620)"><rect x={0} y={0} width={220} height={620} rx={40} fill="#58c8b8" /><rect x={0} y={0} width={220} height={620} rx={40} fill="#fff" opacity={.08} />
      <path d="M8,230 L212,230" stroke="#3a9a8c" strokeWidth={6} /><rect x={180} y={80} width={14} height={110} rx={7} fill="#e8f0f0" /><rect x={180} y={270} width={14} height={150} rx={7} fill="#e8f0f0" />
      {[[40, 60, '#ffd84a'], [80, 120, '#ff8ab0'], [120, 70, '#8ad0ff']].map(([px, py, c], i) => <rect key={i} x={+px} y={+py} width={40} height={40} fill={String(c)} transform={`rotate(${i * 7 - 7} ${px} ${py})`} />)}
      {fridgeOpen > 0 && <g><rect x={6} y={236} width={208} height={380} rx={20} fill="#eaf6ff" />
        {/* полки с картриджами-кассетами: «лица» прошлых игроков */}
        {[0, 1, 2].map(r => <g key={r}><rect x={12} y={330 + r * 96} width={196} height={8} fill="#c8d8e8" />{[0, 1, 2].map(c => <g key={c} transform={`translate(${24 + c * 62},${270 + r * 96})`}>
          <rect x={0} y={0} width={50} height={58} rx={6} fill={['#4a4a5a', '#5a4a6a', '#3a4a5a'][(r + c) % 3]} /><rect x={8} y={8} width={34} height={26} rx={4} fill="#f8d8c0" />
          <circle cx={18} cy={18} r={3} fill="#222" /><circle cx={32} cy={18} r={3} fill="#222" /><path d="M18,28 Q25,24 32,28" stroke="#222" strokeWidth={2.5} fill="none" /><rect x={10} y={40} width={30} height={8} fill="#ddd" /></g>)}</g>)}
        <Glow x={110} y={420} r={200} c="#cfe8ff" o={.6} id="frGl" />
        <path d={`M214,236 L${214 + 180 * fridgeOpen},210 L${214 + 180 * fridgeOpen},640 L214,616 Z`} fill="#4ab8a8" /></g>}
    </g>
    {/* лампа над столом и стол в розовой скатерти */}
    <path d={`M560,0 L560,300`} stroke="#444" strokeWidth={4} /><path d="M480,300 L640,300 L600,240 L520,240 Z" fill="#7a7f88" /><Glow x={560} y={320} r={160} c="#fff0c8" o={.5} id="kLamp" />
  </Box>
  <path d="M-40,1480 L1120,1480 L1120,1920 L-40,1920 Z" fill="#f6b8c8" /><path d="M-40,1480 L1120,1480" stroke="#ffd8e2" strokeWidth={10} />
  {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={40 + i * 90} cy={1560 + (i % 2) * 60} r={10} fill="#fff" opacity={.6} />)}
</g>);

// ───── розовая комната Миты: обои в ромб, кровать с балдахином, белые полки, дверь, столик с лампой ─────
export const MsPink: React.FC<{ t: number; night?: number }> = ({ t, night = 0 }) => (<g>
  <Pats />
  <Box wall="#ffd2e0" wall2="#f6b8cc" side="#f4b4c8" floor="#e8b088" floor2="#c08860" ceil="#ffe6ee" pat="pDiamond">
    {/* дверь */}
    <rect x={190} y={700} width={190} height={550} rx={6} fill="#e0a070" /><rect x={208} y={720} width={154} height={240} rx={4} fill="#eab080" /><rect x={208} y={980} width={154} height={250} rx={4} fill="#eab080" /><circle cx={350} cy={990} r={11} fill="#c8c8c8" />
    {/* белые полки с розовыми коробками и сердечками */}
    <rect x={430} y={560} width={200} height={240} fill="#fff" /><path d="M430,640 L630,640 M430,720 L630,720 M530,560 L530,800" stroke="#f0d8e0" strokeWidth={8} />
    {[[450, 660], [550, 660], [450, 740]].map(([px, py], i) => <rect key={i} x={px} y={py} width={60} height={50} rx={6} fill="#ff8ab0" />)}
    <path d="M565,590 c-14,-16 -36,0 -18,16 l18,16 l18,-16 c18,-16 -4,-32 -18,-16 Z" fill="#ff6a90" />
    {/* кровать с балдахином */}
    <g transform="translate(640,760)"><path d="M0,0 L290,0 L290,490 L0,490 Z" fill="none" /><rect x={10} y={-20} width={270} height={30} rx={14} fill="#fff" />
      <path d="M20,0 Q60,200 30,420 L0,420 Z M270,0 Q230,200 260,420 L290,420 Z" fill="#fff" opacity={.85} />
      <rect x={20} y={330} width={250} height={170} rx={30} fill="#fff6fa" /><rect x={10} y={380} width={270} height={120} rx={24} fill="#ffb8cc" /><ellipse cx={90} cy={350} rx={60} ry={30} fill="#fff" /></g>
    {/* туалетный столик с лампой */}
    <Glow x={500} y={1000} r={120} c="#ffe0b0" o={.5 + night * .4} id="pLamp" />
    <rect x={440} y={1080} width={180} height={20} rx={6} fill="#fff" /><rect x={450} y={1100} width={20} height={150} fill="#fff" /><rect x={590} y={1100} width={20} height={150} fill="#fff" />
    <path d="M470,1080 L530,1080 L520,1040 L480,1040 Z" fill="#fff" /><path d="M465,1040 L535,1040 L515,990 L485,990 Z" fill="#ffc8d8" />
    <Plant x={590} y={1080} s={.4} />
    <rect x={460} y={420} width={150} height={10} fill="#fff" opacity={.4} />
  </Box>
  <ellipse cx={540} cy={1560} rx={360} ry={110} fill="#ff9ab8" opacity={.7} /><ellipse cx={540} cy={1560} rx={300} ry={84} fill="#ffb8cc" opacity={.7} />
  {night > 0 && <><rect width={1080} height={1920} fill="#1a1450" opacity={night * .62} style={{ mixBlendMode: 'multiply' }} /><Glow x={540} y={760} r={420} c="#6a7aff" o={night * .25} id="pNight" /></>}
</g>);

// ───── внутри шкафа: темнота, вешалки с одеждой, щель света между створками ─────
export const MsCloset: React.FC<{ t: number }> = ({ t }) => (<g>
  <rect width={1080} height={1920} fill="#1e1420" />
  <rect x={60} y={300} width={960} height={14} rx={7} fill="#5a4a3a" />
  {[[120, '#e44a5a'], [260, '#4a6ae4'], [400, '#ffb8d0'], [700, '#e44a5a'], [850, '#f8f4ee']].map(([x, c], i) => <g key={i} transform={`translate(${x},314) rotate(${Math.sin(t + i) * 2})`}>
    <path d="M0,0 L0,30 M-60,70 L0,30 L60,70" stroke="#8a7a6a" strokeWidth={6} fill="none" /><path d="M-64,70 L64,70 L80,560 L-80,560 Z" fill={String(c)} opacity={.55} /></g>)}
  <rect x={528} y={0} width={24} height={1920} fill="#ffd8e8" opacity={.85} /><Glow x={540} y={900} r={300} c="#ffc8dc" o={.35} id="clSlit" />
  <path d="M552,600 L1080,560 L1080,1300 L552,1200 Z" fill="#ffc8dc" opacity={.08} />
</g>);

// ───── тёмный коридор: бесконечный, дверь в конце, красный свет ─────
export const MsCorridor: React.FC<{ t: number; red?: number }> = ({ t, red = 0 }) => (<g>
  <defs><radialGradient id="corG" cx=".5" cy=".42" r=".7"><stop offset="0" stopColor={red ? '#5a1020' : '#2a2a5a'} /><stop offset="1" stopColor="#06060e" /></radialGradient></defs>
  <rect width={1080} height={1920} fill="url(#corG)" />
  {[0, 1, 2, 3, 4, 5].map(i => { const k = Math.pow(.72, i), w = 1080 * k, h = 1920 * k * .9, x = 540 - w / 2, y = 820 - h * .45;
    return <rect key={i} x={x} y={y} width={w} height={h} fill="none" stroke="#3a3a6a" strokeWidth={10 * k + 2} opacity={.7} />; })}
  <path d="M0,1920 L470,1020 L610,1020 L1080,1920 Z" fill="#2a1e1e" /><path d="M540,1020 L540,1920" stroke="#000" strokeWidth={4} opacity={.2} />
  <rect x={500} y={880} width={80} height={140} fill={red ? '#ff2a3a' : '#c8a070'} opacity={.85} /><Glow x={540} y={950} r={160} c={red ? '#ff2a3a' : '#ffd8a0'} o={.5 + .2 * Math.sin(t * 5)} id="corDoor" />
  <Motes n={16} t={t} c="#8a8ac8" seed={5} />
</g>);

// ───── мобильная игра сверху: квартира-разрез на фиолетовом космосе ─────
export const MsTopDown: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (<g>
  <defs><linearGradient id="tdBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a1a8a" /><stop offset="1" stopColor="#2a0a4a" /></linearGradient></defs>
  <rect width={1080} height={1920} fill="url(#tdBg)" />
  {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 263) % 1080} cy={(i * 457) % 1920} r={2 + (i % 3)} fill="#fff" opacity={.3 + .3 * Math.sin(t * 2 + i)} />)}
  <rect x={70} y={560} width={940} height={800} rx={18} fill="#6a3a2a" />
  {/* гостиная, спальня, ванная, кухня */}
  <rect x={86} y={576} width={440} height={380} fill="#f0c898" /><rect x={540} y={576} width={454} height={380} fill="#ffd0e0" />
  <rect x={86} y={970} width={440} height={374} fill="#f6e0c0" /><rect x={540} y={970} width={454} height={374} fill="#d8eef8" />
  <rect x={120} y={600} width={160} height={50} rx={6} fill="#33363e" /><rect x={110} y={820} width={240} height={90} rx={24} fill="#fff" />
  <rect x={760} y={600} width={200} height={240} rx={20} fill="#fff" /><rect x={770} y={720} width={180} height={110} rx={16} fill="#ffb8cc" />
  <ellipse cx={700} cy={860} rx={110} ry={50} fill="#ff9ab8" />
  <rect x={110} y={990} width={110} height={180} rx={14} fill="#58c8b8" /><rect x={260} y={1180} width={200} height={130} rx={10} fill="#f6b8c8" />
  <rect x={880} y={990} width={100} height={150} rx={10} fill="#fff" /><ellipse cx={640} cy={1260} rx={60} ry={40} fill="#fff" />
  <path d="M526,700 L540,700 M526,800 L540,800" stroke="#6a3a2a" strokeWidth={0} />
  {children}
</g>);

// ───── больничная палата на Земле: Бобик в коме, монитор, капельница ─────
export const Hospital: React.FC<{ t: number }> = ({ t }) => { const beat = (t * 1.1) % 1;
  return (<g>
  <rect width={1080} height={1920} fill="#cfe2e0" /><rect y={1250} width={1080} height={670} fill="#9ab4b4" /><path d="M0,1250 L1080,1250" stroke="#e8f4f2" strokeWidth={12} />
  <rect x={120} y={420} width={300} height={360} fill="#e8f4ff" stroke="#fff" strokeWidth={14} /><path d="M270,420 L270,780" stroke="#fff" strokeWidth={10} />
  {/* монитор сердца */}
  <g transform="translate(700,560)"><rect x={0} y={0} width={280} height={200} rx={14} fill="#22303a" /><rect x={14} y={14} width={252} height={150} fill="#0a1a14" />
    <path d={`M20,90 L${60 + beat * 40},90 l10,-50 l12,90 l10,-40 L240,90`} stroke="#4aff8a" strokeWidth={5} fill="none" /><rect x={120} y={200} width={40} height={300} fill="#8a9aa4" /></g>
  <g transform="translate(560,500)"><rect x={-4} y={0} width={8} height={740} fill="#b8c4cc" /><rect x={-40} y={40} width={80} height={120} rx={20} fill="#e8f6ff" opacity={.85} /><path d="M0,160 Q40,500 -40,760" stroke="#c8e0f0" strokeWidth={4} fill="none" /></g>
  {/* кровать */}
  <rect x={60} y={1160} width={960} height={70} rx={20} fill="#e8eef2" /><rect x={60} y={1230} width={960} height={120} fill="#c0ccd4" />
  <rect x={40} y={980} width={40} height={460} rx={14} fill="#a8b4bc" /><rect x={1000} y={1080} width={40} height={360} rx={14} fill="#a8b4bc" />
  <path d="M260,1170 Q300,1040 700,1060 Q960,1070 990,1170 Z" fill="#dfeaf6" /><ellipse cx={170} cy={1130} rx={110} ry={50} fill="#fff" />
</g>); };
