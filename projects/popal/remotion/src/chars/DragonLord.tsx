// Дракон v2 (2026-12-01, «дракона тоже перерисуй»): для половины сплит-экрана 540×1920, смотрит влево (к центру).
// Тёмно-багровая чешуя с золотыми кромками, S-шея, раскрытые крылья с просвечивающей перепонкой (контровой свет лавы),
// рога назад, гребень, щели зрачков, огонь в горле (пульсирует; roar — пасть открыта), коготь на камне.
import React from 'react';

export const DragonLord: React.FC<{ t: number; roar?: number; charge?: number }> = ({ t, roar = 0, charge = 0 }) => {
  /* v3 (2026-12-01, «дракона ещё лучше»): чешуя рядами, жилки крыльев, контровой свет лавы, искры; charge — набирает огонь перед финальным выстрелом */
  const br = Math.sin(t * 1.2), sway = Math.sin(t * .9) * 10, wf = Math.sin(t * 1.6) * 6, jaw = roar * 70;
  const fire = Math.min(1, .6 + .4 * Math.max(0, Math.sin(t * 2.2)) + charge), blink = (t % 3.7) < .12 ? .15 : 1;
  const hx = 210 + sway, hy = 760 + br * 8;
  const wing = (sd: number) => { const ox = 430, oy = 1010; const tip = (k: number) => [ox + sd * (-120 - k * 120) + wf * k, oy - 520 - k * 80 + wf * 2];
    const pts = [0, 1, 2, 3].map(tip);
    return (<g opacity={sd > 0 ? .55 : 1}>
      <path d={`M${ox},${oy} ${pts.map(([x, y], k) => `L${x},${y} Q${(x + (pts[k + 1]?.[0] ?? ox + sd * 40)) / 2 + 30},${(y + (pts[k + 1]?.[1] ?? oy - 60)) / 2 + 120} `).join('')} L${ox + sd * 40},${oy - 60} Z`} fill="url(#dlMem)" stroke="#1a0408" strokeWidth={5} strokeLinejoin="round" />
      {pts.map(([x, y], k) => <path key={k} d={`M${ox},${oy - 20} L${x},${y}`} stroke="#2a0a10" strokeWidth={14 - k * 2} strokeLinecap="round" />)}
      <path d={`M${ox},${oy - 20} L${pts[0][0]},${pts[0][1]}`} stroke="#d6a23a" strokeWidth={3} opacity={.5} />
      {pts.map(([x, y], k) => <path key={'c' + k} d={`M${x},${y} l${-8},-26 l14,18 Z`} fill="#e8dcc8" />)}
      {pts.slice(0, 3).map(([x, y], k) => { const [x2, y2] = pts[k + 1]; return [.3, .55, .8].map(u => <path key={'v' + k + u} d={`M${x + (x2 - x) * u},${y + (y2 - y) * u} Q${ox + (x - ox) * .5 + 20},${oy - 200} ${ox},${oy - 20}`} stroke="#ffb07a" strokeWidth={3} fill="none" opacity={.35} />); })}</g>); };
  return (<g>
    <defs>
      <linearGradient id="dlMem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff6a2a" stopOpacity=".85" /><stop offset=".5" stopColor="#8a1418" stopOpacity=".9" /><stop offset="1" stopColor="#2a0408" /></linearGradient>
      <linearGradient id="dlScale" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1a0408" /><stop offset=".5" stopColor="#6a0e18" /><stop offset="1" stopColor="#b8302a" /></linearGradient>
      <linearGradient id="dlBelly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8b060" /><stop offset="1" stopColor="#ff7a2a" /></linearGradient>
      <radialGradient id="dlEye"><stop offset="0" stopColor="#fffbe0" /><stop offset=".4" stopColor="#ffd23f" /><stop offset="1" stopColor="#ff6a00" stopOpacity="0" /></radialGradient>
      <radialGradient id="dlThroat"><stop offset="0" stopColor="#fff2a0" /><stop offset=".4" stopColor="#ff8a1a" /><stop offset="1" stopColor="#ff3a00" stopOpacity="0" /></radialGradient>
    </defs>
    {wing(1)}{wing(-1)}
    {/* тело и грудь с пластинами (внутренний огонь светится) */}
    <path d="M330,1700 C300,1400 380,1180 470,1060 L620,1040 L620,1760 Z" fill="url(#dlScale)" stroke="#1a0408" strokeWidth={6} />
    {[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M${352 + i * 8},${1210 + i * 80} Q${410 + i * 4},${1236 + i * 80} ${470},${1206 + i * 80}`} stroke="url(#dlBelly)" strokeWidth={26} fill="none" opacity={.55 + .35 * fire} strokeLinecap="round" />)}
    {/* шея S-образная с гребнем */}
    <path d={`M470,1080 C520,960 470,900 ${hx + 120},${hy + 60} L${hx + 60},${hy + 10} C${430},880 480,980 380,1120 Z`} fill="url(#dlScale)" stroke="#1a0408" strokeWidth={6} />
    <path d={`M${hx + 70},${hy + 60} C430,930 450,1010 400,1110`} stroke="url(#dlBelly)" strokeWidth={22} fill="none" opacity={.6} strokeLinecap="round" />
    {Array.from({ length: 7 }, (_, i) => { const u = i / 7, x = (hx + 120) * (1 - u) + 500 * u + 20, y = (hy + 40) * (1 - u) + 1010 * u - 30 * Math.sin(u * 3.14); return <path key={i} d={`M${x - 14},${y + 10} L${x + 10},${y - 34} L${x + 16},${y + 8} Z`} fill="#d6a23a" stroke="#1a0408" strokeWidth={3} />; })}
    {/* чешуя рядами по шее и телу, контровой свет лавы по спине */}
    {Array.from({ length: 40 }, (_, i) => { const r = Math.floor(i / 8), c = i % 8, x = 380 + c * 28 + r * 10 - (r % 2) * 14, y = 1100 + r * 120 + (c % 2) * 10; return <path key={'sc' + i} d={`M${x - 14},${y} q14,16 28,0`} stroke="#c8404a" strokeWidth={4} fill="none" opacity={.45} />; })}
    <path d={`M${hx + 120},${hy + 60} C480,920 520,980 470,1080 C560,1200 600,1400 620,1760`} stroke="#ff7a2a" strokeWidth={7} fill="none" opacity={.55 + .3 * fire} />
    {Array.from({ length: 12 }, (_, i) => { const k = (t * .35 + i / 12) % 1, x = 60 + (i * 97) % 440 + Math.sin(t * 2 + i) * 20; return <circle key={'em' + i} cx={x} cy={1800 - k * 1500} r={3 + (i % 3)} fill="#ffb04a" opacity={.9 * (1 - k)} />; })}
    {charge > 0 && <g opacity={charge}><ellipse cx={420} cy={1240} rx={90} ry={160} fill="#ffb04a" opacity={.35} /><path d={`M${hx + 60},${hy + 40} C430,930 450,1010 400,1110`} stroke="#fff2a0" strokeWidth={30} fill="none" opacity={.6} strokeLinecap="round" /></g>}
    {/* голова 3/4 влево */}
    <g transform={`translate(${hx},${hy}) rotate(${-4 + sway * .3})`}>
      {/* рога назад */}
      {[[0, 1], [30, .8]].map(([dy, k], i) => <path key={i} d={`M${60},${-50 + dy} C${150},${-120 + dy} ${230},${-150 + dy} ${300 * k + 40},${-250 * k + dy} C${220},${-110 + dy} ${150},${-70 + dy} ${90},${-20 + dy} Z`} fill={i ? '#a8906a' : '#e8d6b0'} stroke="#1a0408" strokeWidth={4} />)}
      {/* череп и морда: клин влево */}
      <path d={`M120,-60 C70,-110 -20,-90 -90,-60 L-200,-20 C-224,-10 -226,18 -200,26 L-120,40 L40,70 C110,70 150,20 120,-60 Z`} fill="url(#dlScale)" stroke="#1a0408" strokeWidth={6} strokeLinejoin="round" />
      {/* надбровный гребень и шипы на скуле */}
      <path d="M-40,-62 Q20,-104 90,-80 L70,-60 Q10,-76 -30,-48 Z" fill="#1a0408" />
      {[0, 1, 2].map(i => <path key={i} d={`M${70 + i * 20},${30 - i * 10} l${30},${10 + i * 6} l-20,-28 Z`} fill="#d6a23a" stroke="#1a0408" strokeWidth={2} />)}
      {/* глаз-щель со свечением */}
      <circle cx={10} cy={-46} r={70} fill="url(#dlEye)" opacity={.9} />
      <path d={`M-20,-48 Q10,${-66 * blink} 44,-50 Q12,${-32 * blink + -14} -20,-48 Z`} fill="#ffe27a" stroke="#1a0408" strokeWidth={3} />
      <path d={`M12,${-60 * blink + 0} L14,-38`} stroke="#140204" strokeWidth={5} strokeLinecap="round" opacity={blink > .5 ? 1 : 0} />
      {/* ноздри, дым */}
      <ellipse cx={-186} cy={-8} rx={10} ry={6} fill="#140204" /><ellipse cx={-186} cy={-8} rx={5} ry={3} fill="#ff6a1a" opacity={fire} />
      {[0, .5].map(ph => { const k = (t * .7 + ph) % 1; return <ellipse key={ph} cx={-200 - k * 60} cy={-20 - k * 90} rx={14 + k * 40} ry={10 + k * 26} fill="#7a6a6a" opacity={.4 * (1 - k)} />; })}
      {/* нижняя челюсть: открывается на рёве, огонь в горле, зубы */}
      <g transform={`rotate(${roar * 14} 60 40)`}>
        <path d="M-180,30 L-110,44 L50,74 C90,74 110,60 100,40 L-60,30 Z" fill="#3a0810" stroke="#1a0408" strokeWidth={5} />
        {[-160, -130, -100, -70].map(x => <path key={x} d={`M${x},${32 + (x + 180) * .06} l10,-20 l10,${20} Z`} fill="#f4ead0" />)}
      </g>
      {[-170, -140, -110, -80].map(x => <path key={'u' + x} d={`M${x},${22 + (x + 180) * .05} l10,${16} l10,-16 Z`} fill="#f4ead0" />)}
      <circle cx={-60} cy={44 + jaw * .3} r={30 + roar * 60} fill="url(#dlThroat)" opacity={fire * (.4 + roar)} />
    </g>
    {/* лапа с когтями на камне */}
    <path d="M300,1640 Q240,1560 160,1600 L120,1700 L360,1720 Z" fill="#2a1418" />
    <path d="M380,1480 C330,1520 290,1560 250,1590 L330,1640 C360,1600 400,1560 430,1530 Z" fill="url(#dlScale)" stroke="#1a0408" strokeWidth={5} />
    {[0, 1, 2].map(i => <path key={i} d={`M${250 + i * 26},${1592 + i * 10} q-30,10 -44,46 q24,-18 52,-28 Z`} fill="#e8dcc8" stroke="#1a0408" strokeWidth={2} />)}
  </g>); };
