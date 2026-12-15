// v20c (2026-12-15, отзыв: «побольше вещей, обычной одежды, рисовку получше — плоско; тушёнку убери; паспорт и удостоверение
// по настоящему дизайну; полотенце, зубная щётка, зарядка, трусы, носки»): содержимое сумки Нурсултана — он ушёл из дома.
// Объём: у каждой вещи градиент, складки, блик и мягкая тень (фильтр bgSh). Документы — по образцам РК:
// паспорт — обложка цвета флага (голубая) с золотым гербом по центру; удостоверение — светлая карта, цветное фото слева, голограмма справа.
import React from 'react';

const G: React.FC<{ id: string; a: string; b: string; v?: boolean }> = ({ id, a, b, v }) =>
  <linearGradient id={id} x1="0" y1="0" x2={v ? 0 : 1} y2={1}><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>;

// сложенная вещь: прямоугольник со скруглением, градиент, складки, шов/кромка
const Folded: React.FC<{ x: number; y: number; r: number; w: number; h: number; g: string; edge: string; seam?: string; children?: React.ReactNode }> = ({ x, y, r, w, h, g, edge, seam, children }) =>
  <g transform={`translate(${x},${y}) rotate(${r})`} filter="url(#bgSh)">
    <path d={`M${-w / 2 + 14},${-h / 2} Q0,${-h / 2 - 8} ${w / 2 - 14},${-h / 2} Q${w / 2 + 4},${-h / 2} ${w / 2},${-h / 2 + 18} L${w / 2 + 3},${h / 2 - 16} Q${w / 2},${h / 2 + 2} ${w / 2 - 18},${h / 2} Q0,${h / 2 + 6} ${-w / 2 + 16},${h / 2} Q${-w / 2 - 2},${h / 2} ${-w / 2},${h / 2 - 16} L${-w / 2 - 2},${-h / 2 + 16} Q${-w / 2},${-h / 2} ${-w / 2 + 14},${-h / 2}Z`} fill={`url(#${g})`} stroke={edge} strokeWidth={3} />
    <path d={`M${-w / 2 + 20},${-h * .1} Q${-w * .1},${h * .05} ${w * .2},${-h * .12} M${-w * .3},${h * .3} Q${w * .05},${h * .2} ${w / 2 - 30},${h * .34}`} stroke={edge} strokeWidth={4} fill="none" opacity={.55} strokeLinecap="round" />
    <path d={`M${-w / 2 + 18},${-h / 2 + 8} L${w / 2 - 18},${-h / 2 + 8}`} stroke="#fff" strokeWidth={4} opacity={.18} strokeLinecap="round" />
    {seam && <path d={`M${-w / 2 + 10},${h / 2 - 10} L${w / 2 - 10},${h / 2 - 10}`} stroke={seam} strokeWidth={3} strokeDasharray="10 7" opacity={.8} />}
    {children}</g>;

export const BagStuff: React.FC = () => <g>
  <defs>
    <filter id="bgSh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#000" floodOpacity=".55" /></filter>
    <G id="bgJn" a="#5a7fb0" b="#2c4a78" /><G id="bgHd" a="#9aa0a8" b="#5e646e" /><G id="bgTb" a="#3a3a40" b="#18181c" /><G id="bgTw" a="#f4f1ea" b="#c8c2b4" />
    <G id="bgTo" a="#f0d6a8" b="#c89a5a" /><G id="bgBx" a="#3a4a8a" b="#1e2850" /><G id="bgBx2" a="#8a3030" b="#4a1818" /><G id="bgPs" a="#2ab8d8" b="#0a8ab0" /><G id="bgId" a="#e8f2f6" b="#b8d4e0" />
    <G id="bgCh" a="#ffffff" b="#c8ccd2" /><G id="bgPt" a="#ffffff" b="#d8dce4" v /><G id="bgGl" a="#c8302a" b="#7a1414" />
    <radialGradient id="bgHolo"><stop offset="0" stopColor="#f0c8ff" /><stop offset=".5" stopColor="#a8f0e8" /><stop offset="1" stopColor="#f8e8a0" /></radialGradient>
  </defs>
  {/* нижний слой: джинсы, худи, футболки — стопкой, как кидал в спешке */}
  <Folded x={330} y={1150} r={-8} w={420} h={150} g="bgJn" edge="#1e3458" seam="#e0a040">
    <circle cx={150} cy={-30} r={7} fill="#d8b060" /><circle cx={170} cy={-30} r={7} fill="#d8b060" /><path d="M-160,-40 Q-120,-10 -60,-30" stroke="#e0a040" strokeWidth={3} strokeDasharray="8 6" fill="none" /></Folded>
  <Folded x={720} y={1170} r={10} w={400} h={160} g="bgHd" edge="#464c56">
    <path d="M-60,-70 Q-40,-20 -50,40 M-20,-70 Q-10,-10 -24,50" stroke="#e8e8ec" strokeWidth={6} fill="none" strokeLinecap="round" /><circle cx={-50} cy={44} r={7} fill="#c0c0c4" /><circle cx={-24} cy={54} r={7} fill="#c0c0c4" /></Folded>
  <Folded x={300} y={1020} r={6} w={380} h={130} g="bgTb" edge="#08080a" />
  <Folded x={560} y={1060} r={-4} w={360} h={130} g="bgTw" edge="#a8a294"><path d="M-60,-65 Q0,-20 60,-65" stroke="#a8a294" strokeWidth={6} fill="none" /></Folded>
  {/* полотенце рулоном: махра полосками, спираль торца */}
  <g transform="translate(760,960) rotate(-14)" filter="url(#bgSh)">
    <rect x={-170} y={-70} width={300} height={140} rx={20} fill="url(#bgTo)" />
    {Array.from({ length: 14 }, (_, i) => <line key={i} x1={-160 + i * 21} y1={-66} x2={-160 + i * 21} y2={66} stroke="#b08048" strokeWidth={3} opacity={.4} />)}
    <rect x={-170} y={-24} width={300} height={16} fill="#c84a30" opacity={.8} /><rect x={-170} y={10} width={300} height={8} fill="#c84a30" opacity={.6} />
    <ellipse cx={130} cy={0} rx={44} ry={70} fill="#f6dfb4" stroke="#b08048" strokeWidth={3} />
    <path d="M130,0 m-8,0 a8,14 0 1,1 16,0 a18,30 0 1,1 -34,0 a28,46 0 1,1 52,0" stroke="#b08048" strokeWidth={4} fill="none" /></g>
  {/* трусы-боксеры: две пары */}
  {[[540, 860, -10, 'bgBx'], [690, 1260, 14, 'bgBx2']].map(([x, y, r, g], i) => <g key={'bx' + i} transform={`translate(${x},${y}) rotate(${r})`} filter="url(#bgSh)">
    <path d="M-90,-40 L90,-40 L96,20 Q60,60 20,40 L0,20 L-20,40 Q-60,60 -96,20Z" fill={`url(#${g})`} />
    <rect x={-92} y={-52} width={184} height={22} rx={6} fill="#e8e8ec" /><path d="M-80,-41 L80,-41" stroke="#9a9aa0" strokeWidth={3} />
    <path d="M0,-30 L0,20" stroke="#000" strokeWidth={3} opacity={.3} /><path d="M-70,-20 Q-40,0 -60,20" stroke="#fff" strokeWidth={4} opacity={.15} fill="none" /></g>)}
  {/* носки свёрнутыми клубками */}
  {[[840, 1060, '#f0f0f2', '#a8a8b0'], [210, 1000, '#2a2a30', '#101014'], [520, 1290, '#8a9aa8', '#5a6a78']].map(([x, y, c, d], i) => <g key={'sk' + i} transform={`translate(${x},${y})`} filter="url(#bgSh)">
    <ellipse rx={62} ry={46} fill={c as string} /><path d="M-62,0 Q0,-20 62,0" stroke={d as string} strokeWidth={10} fill="none" /><ellipse cx={18} cy={14} rx={26} ry={18} fill={d as string} opacity={.5} />
    {[-40, -24, -8, 8, 24, 40].map(k => <line key={k} x1={k} y1={-40} x2={k} y2={-14} stroke={d as string} strokeWidth={2} opacity={.6} />)}<ellipse cx={-20} cy={-26} rx={18} ry={8} fill="#fff" opacity={.2} /></g>)}
  {/* одна перчатка снизу — он всё-таки боксёр */}
  <g transform="translate(470,1250) rotate(-25) scale(.55)" filter="url(#bgSh)"><path d="M-150,-60 Q-170,-220 0,-240 Q170,-230 160,-40 Q150,120 40,150 L-60,150 Q-150,120 -150,-60Z" fill="url(#bgGl)" />
    <path d="M-100,-180 Q0,-220 100,-170" stroke="#fff" strokeWidth={14} opacity={.25} fill="none" strokeLinecap="round" /><rect x={-80} y={110} width={140} height={60} rx={14} fill="#f0e8dc" /></g>
  {/* зубная щётка и паста */}
  <g transform="translate(330,850) rotate(-22)" filter="url(#bgSh)">
    <rect x={-150} y={-12} width={250} height={24} rx={12} fill="#3ab0d8" /><rect x={-140} y={-6} width={180} height={8} rx={4} fill="#fff" opacity={.35} />
    <rect x={100} y={-16} width={60} height={32} rx={8} fill="#2a8ab0" />{Array.from({ length: 7 }, (_, i) => <rect key={i} x={104 + i * 8} y={-34} width={5} height={20} rx={2} fill={i % 2 ? '#f4f4f8' : '#8ad0f0'} />)}</g>
  <g transform="translate(300,1200) rotate(-8)" filter="url(#bgSh)">
    <path d="M-140,-30 L90,-30 L110,-16 L110,16 L90,30 L-140,30 Q-150,0 -140,-30Z" fill="url(#bgPt)" /><rect x={110} y={-14} width={34} height={28} rx={6} fill="#e8402a" />
    <rect x={-120} y={-18} width={120} height={36} rx={6} fill="#2a6ad8" /><path d="M-110,0 Q-80,-14 -40,0 Q-10,12 -10,0" stroke="#fff" strokeWidth={5} fill="none" />
    {[-140, -132, -124].map(x => <line key={x} x1={x} y1={-28} x2={x} y2={28} stroke="#b8bcc4" strokeWidth={2} />)}</g>
  {/* зарядка: евровилка, свёрнутый провод */}
  <g transform="translate(770,860)" filter="url(#bgSh)">
    <path d="M40,10 C140,-30 170,70 90,90 C10,110 30,190 120,180 C190,170 170,100 120,110" stroke="#eef0f4" strokeWidth={10} fill="none" strokeLinecap="round" />
    <rect x={-46} y={-40} width={92} height={92} rx={18} fill="url(#bgCh)" /><rect x={-38} y={-32} width={30} height={76} rx={10} fill="#fff" opacity={.5} />
    <circle cx={-16} cy={-52} r={8} fill="#b8bcc4" /><circle cx={16} cy={-52} r={8} fill="#b8bcc4" /><rect x={-20} y={-60} width={8} height={22} rx={4} fill="#9aa0a8" /><rect x={12} y={-60} width={8} height={22} rx={4} fill="#9aa0a8" /></g>
  {/* паспорт РК: голубая обложка, золотой герб, надписи золотом */}
  <g transform="translate(400,980) rotate(-10) scale(.85)" filter="url(#bgSh)">
    <rect x={-110} y={-150} width={220} height={300} rx={12} fill="url(#bgPs)" /><rect x={-100} y={-140} width={200} height={280} rx={8} fill="none" stroke="#076a8a" strokeWidth={2} />
    <text x={0} y={-104} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={17} fill="#f0d070" letterSpacing={1}>ҚАЗАҚСТАН</text>
    <text x={0} y={-82} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={17} fill="#f0d070" letterSpacing={1}>РЕСПУБЛИКАСЫ</text>
    <circle cx={0} cy={0} r={52} fill="none" stroke="#f0d070" strokeWidth={5} /><circle cx={0} cy={0} r={22} fill="#f0d070" />
    {Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return <line key={i} x1={Math.cos(a) * 24} y1={Math.sin(a) * 24} x2={Math.cos(a) * 46} y2={Math.sin(a) * 46} stroke="#f0d070" strokeWidth={4} />; })}
    <path d="M-52,10 Q-80,-30 -60,-60 M52,10 Q80,-30 60,-60" stroke="#f0d070" strokeWidth={6} fill="none" />
    <text x={0} y={100} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={24} fill="#f0d070" letterSpacing={4}>ПАСПОРТ</text>
    <text x={0} y={124} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={16} fill="#f0d070" letterSpacing={4}>PASSPORT</text>
    <path d="M-104,-146 L-40,-146" stroke="#fff" strokeWidth={4} opacity={.3} /></g>
  {/* удостоверение личности РК: светлая карта с орнаментом, цветное фото слева, голограмма справа */}
  <g transform="translate(660,1090) rotate(8)" filter="url(#bgSh)">
    <rect x={-160} y={-100} width={320} height={200} rx={16} fill="url(#bgId)" />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-150 + i * 60},90 q30,-40 60,0`} stroke="#9ac4d6" strokeWidth={3} fill="none" opacity={.6} />)}
    <rect x={-160} y={-100} width={320} height={34} rx={16} fill="#2ab0d0" /><rect x={-160} y={-80} width={320} height={14} fill="#2ab0d0" />
    <text x={0} y={-77} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={15} fill="#fff" letterSpacing={1}>ҚАЗАҚСТАН РЕСПУБЛИКАСЫ</text>
    <text x={30} y={-46} textAnchor="middle" fontFamily="Mont" fontWeight={800} fontSize={13} fill="#0a5a7a">ЖЕКЕ КУӘЛІК</text>
    <text x={30} y={-30} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={11} fill="#0a5a7a">УДОСТОВЕРЕНИЕ ЛИЧНОСТИ</text>
    <rect x={-145} y={-56} width={90} height={116} rx={6} fill="#c8b8a0" /><circle cx={-100} cy={-14} r={26} fill="#a87a58" /><path d="M-136,60 Q-100,10 -64,60Z" fill="#2a3444" /><path d="M-128,-28 Q-100,-56 -72,-28 Q-100,-44 -128,-28Z" fill="#1a1410" />
    {[-12, 6, 24, 42].map((y, i) => <rect key={y} x={-40} y={y} width={i === 0 ? 120 : 150 - i * 20} height={9} rx={3} fill="#5a7a8a" opacity={.55} />)}
    <circle cx={128} cy={50} r={24} fill="url(#bgHolo)" opacity={.85} /><circle cx={128} cy={44} r={9} fill="#7a6a8a" opacity={.4} />
    <rect x={-158} y={-98} width={316} height={6} rx={3} fill="#fff" opacity={.35} /></g>
</g>;
