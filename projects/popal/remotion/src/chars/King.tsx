// Король демонов Азгарот v2 (2026-12-01, отзыв «демон нелепо, неугрожающе — гачи оставь, рисовку получше»).
// Угроза: массивный V-силуэт, огромные рога вперёд, свет лавы снизу + багровый контровой ореол, глаза-щели со свечением,
// клыки, дым из ноздрей, шипастые наплечники, рваный плащ. Гачи: портупея крест-накрест с кольцом, ошейник с шипами, кожа.
// Начало координат — пояс по центру (как у прежнего KingBull — замена без правок сцен).
import React from 'react';

const SK = { dk: '#2a0610', md: '#6e1220', lt: '#a8282e', lava: '#ff7a2a', rim: '#ff3a2a' };

// голова отдельно — для крупного плана глаз
export const KingHead: React.FC<{ t: number; mouth?: number; glow?: number; steam?: boolean; id?: string }> = ({ t, mouth = 0, glow = 1, steam = true, id = 'k' }) => {
  const fl = .85 + .15 * Math.sin(t * 13) * Math.sin(t * 7.3), jaw = mouth * 26;
  const puff = (sd: number, ph: number) => { const k = (t * .8 + ph) % 1; return <ellipse key={ph} cx={sd * (60 + k * 90)} cy={95 + k * 70} rx={16 + k * 46} ry={12 + k * 30} fill="#cdb8c0" opacity={.42 * (1 - k)} />; };
  const horn = (sd: number) => (<g>
    {/* рог: толстое основание, изгиб вверх-вперёд, кольца-гребни, тёмный кончик */}
    <path d={`M${sd * 70},-118 C${sd * 170},-150 ${sd * 300},-170 ${sd * 360},-290 C${sd * 390},-350 ${sd * 372},-430 ${sd * 330},-470
      C${sd * 352},-405 ${sd * 335},-345 ${sd * 290},-300 C${sd * 230},-240 ${sd * 160},-200 ${sd * 96},-178 Z`} fill={`url(#${id}Horn)`} stroke="#120408" strokeWidth={5} strokeLinejoin="round" />
    {[0, 1, 2, 3, 4, 5].map(i => { const u = i / 6, x0 = sd * (110 + u * 230), y0 = -150 - u * 150 - u * u * 60; return <path key={i} d={`M${x0 - sd * 10},${y0 + 26} Q${x0 + sd * 18},${y0} ${x0 + sd * 4},${y0 - 30}`} stroke="#5a4636" strokeWidth={5} fill="none" opacity={.75} />; })}
    <path d={`M${sd * 335},-360 C${sd * 350},-400 ${sd * 345},-440 ${sd * 330},-470 C${sd * 318},-430 ${sd * 318},-400 ${sd * 310},-372 Z`} fill="#120408" />
    <path d={`M${sd * 120},-165 C${sd * 210},-195 ${sd * 300},-230 ${sd * 345},-330`} stroke="#ffd9a0" strokeWidth={4} fill="none" opacity={.35} strokeLinecap="round" />
  </g>);
  return (<g>
    <defs>
      <radialGradient id={`${id}Eye`}><stop offset="0" stopColor="#fffbe0" /><stop offset=".25" stopColor="#ffd040" /><stop offset=".55" stopColor="#ff5a10" /><stop offset="1" stopColor="#ff1a00" stopOpacity="0" /></radialGradient>
      <linearGradient id={`${id}Horn`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#e8d6b0" /><stop offset=".55" stopColor="#a8906a" /><stop offset="1" stopColor="#3a2a20" /></linearGradient>
      <linearGradient id={`${id}Face`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1e040a" /><stop offset=".45" stopColor={SK.md} /><stop offset="1" stopColor="#c0402c" /></linearGradient>
      <radialGradient id={`${id}Mouth`}><stop offset="0" stopColor="#ffd060" /><stop offset=".5" stopColor="#ff4a10" /><stop offset="1" stopColor="#3a0404" /></radialGradient>
    </defs>
    {horn(-1)}{horn(1)}
    {/* уши */}
    {[-1, 1].map(sd => <path key={sd} d={`M${sd * 100},-60 C${sd * 170},-80 ${sd * 210},-50 ${sd * 200},-20 C${sd * 170},-10 ${sd * 130},-20 ${sd * 104},-24 Z`} fill={SK.dk} stroke="#120408" strokeWidth={4} />)}
    {/* череп: широкий лоб, скулы, тяжёлая челюсть */}
    <path d="M-118,-96 C-128,-176 -66,-214 0,-216 C66,-214 128,-176 118,-96 L150,-40 L112,-18 C104,20 90,48 74,70 L-74,70 C-90,48 -104,20 -112,-18 L-150,-40 Z" fill={`url(#${id}Face)`} stroke="#120408" strokeWidth={6} strokeLinejoin="round" />
    {/* скулы-шипы и тени под ними — клиновидный череп вместо «коробки» */}
    {[-1, 1].map(sd => <path key={'ck' + sd} d={`M${sd * 112},-30 L${sd * 150},-40 L${sd * 100},-4 Z`} fill="#14030a" />)}
    <path d="M-96,0 Q-60,30 -40,70 M96,0 Q60,30 40,70" stroke="#14030a" strokeWidth={8} fill="none" opacity={.55} strokeLinecap="round" />
    {/* морщины-складки ярости на лбу */}
    <path d="M-60,-150 Q0,-128 60,-150 M-44,-178 Q0,-160 44,-178" stroke="#14030a" strokeWidth={6} fill="none" opacity={.8} strokeLinecap="round" />
    {/* корона: чёрное железо, золотая кромка */}
    <path d="M-66,-196 L-56,-262 L-34,-214 L-18,-290 L0,-222 L18,-290 L34,-214 L56,-262 L66,-196 Q0,-214 -66,-196 Z" fill="#0e080c" stroke="#d6a23a" strokeWidth={5} strokeLinejoin="round" />
    <circle cx={0} cy={-232} r={9} fill="#ff3a2a" opacity={fl} />
    {/* надбровная дуга — тень на глаза (злой взгляд сверху вниз) */}
    <path d="M-124,-86 Q-70,-126 -6,-74 L-6,-58 Q-70,-92 -122,-66 Z M124,-86 Q70,-126 6,-74 L6,-58 Q70,-92 122,-66 Z" fill="#14030a" />
    {/* глаза-щели со свечением */}
    {[-1, 1].map(sd => <g key={sd}>
      <circle cx={sd * 56} cy={-58} r={70 * glow} fill={`url(#${id}Eye)`} opacity={.75 * fl} />
      <path d={`M${sd * 18},-62 Q${sd * 56},-80 ${sd * 98},-66 Q${sd * 60},-46 ${sd * 22},-52 Z`} fill="#fff4c0" opacity={fl} />
      <path d={`M${sd * 52},-74 L${sd * 58},-48`} stroke="#2a0404" strokeWidth={6} strokeLinecap="round" />
    </g>)}
    {/* морда: длинная, тёмная, ноздри тлеют */}
    <path d="M-78,20 C-90,110 -56,176 0,182 C56,176 90,110 78,20 C50,4 -50,4 -78,20 Z" fill="#3a0a12" stroke="#120408" strokeWidth={5} />
    <path d="M-70,40 C-74,100 -40,150 0,152" stroke="#c0402c" strokeWidth={5} fill="none" opacity={.5} />
    {[-1, 1].map(sd => <g key={sd}><ellipse cx={sd * 40} cy={104} rx={19} ry={25} fill="#0a0204" /><ellipse cx={sd * 40} cy={110} rx={9} ry={12} fill="#ff5a1a" opacity={.55 * fl} /></g>)}
    {/* пасть: открывается по голосу, внутри огонь; клыки снизу вверх */}
    <path d={`M-62,${146} Q0,${160 + jaw * 1.6} 62,${146} Q40,${172 + jaw} 0,${176 + jaw} Q-40,${172 + jaw} -62,146 Z`} fill={`url(#${id}Mouth)`} stroke="#120408" strokeWidth={5} />
    {[-1, 1].map(sd => <path key={sd} d={`M${sd * 50},${168 + jaw} L${sd * 60},${118 + jaw * .4} L${sd * 34},${162 + jaw} Z`} fill="#f4ead0" stroke="#120408" strokeWidth={3} />)}
    {/* кольцо в носу (гачи) */}
    <circle cx={0} cy={140} r={30} fill="none" stroke="#e8b030" strokeWidth={9} /><circle cx={-12} cy={118} r={5} fill="#fff6c0" />
    {steam && <g>{puff(-1, 0)}{puff(1, .5)}{puff(-1, .33)}{puff(1, .83)}</g>}
  </g>);
};

export const KingBull: React.FC<{ x: number; y: number; s?: number; t: number; mouth?: number; glow?: number; orb?: boolean; steam?: boolean }> = ({ x, y, s = 1, t, mouth = 0, glow = 1, orb = true, steam = true }) => {
  const br = Math.sin(t * 1.3) * 6, hy = -590 + br, pulse = .8 + .2 * Math.sin(t * 2.1);
  return (<g transform={`translate(${x},${y}) scale(${s})`}>
    <defs>
      <radialGradient id="kAura"><stop offset="0" stopColor="#ff3a1a" stopOpacity=".75" /><stop offset=".45" stopColor="#a0101e" stopOpacity=".35" /><stop offset="1" stopColor="#3a0010" stopOpacity="0" /></radialGradient>
      <linearGradient id="kCape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a0208" /><stop offset=".7" stopColor="#3a0612" /><stop offset="1" stopColor="#8a1a14" /></linearGradient>
      <linearGradient id="kSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SK.dk} /><stop offset=".45" stopColor={SK.md} /><stop offset=".85" stopColor={SK.lt} /><stop offset="1" stopColor="#e0602e" /></linearGradient>
      <linearGradient id="kArm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#ff5a2a" /><stop offset=".18" stopColor={SK.md} /><stop offset=".7" stopColor={SK.dk} /><stop offset="1" stopColor="#ff3a2a" /></linearGradient>
      <linearGradient id="kLeather" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#060408" /><stop offset=".45" stopColor="#2c2430" /><stop offset=".55" stopColor="#3c3040" /><stop offset="1" stopColor="#060408" /></linearGradient>
      <linearGradient id="kIron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a3440" /><stop offset=".6" stopColor="#141018" /><stop offset="1" stopColor="#ff6a2a" /></linearGradient>
    </defs>
    {/* контровой ореол — силуэт читается на любом фоне */}
    <ellipse cx={0} cy={-560} rx={560 * pulse} ry={520 * pulse} fill="url(#kAura)" />
    {/* рваный плащ */}
    <path d="M-330,-470 Q0,-540 330,-470 L420,60 L370,20 L340,110 L290,40 L250,130 L200,50 L-200,50 L-250,130 L-290,40 L-340,110 L-370,20 L-420,60 Z" fill="url(#kCape)" stroke="#0a0204" strokeWidth={6} strokeLinejoin="round" />
    {/* руки: массивные, свет лавы с внешней стороны */}
    {[-1, 1].map(sd => <g key={sd}>
      <path d={`M${sd * 236},-420 C${sd * 360},-400 ${sd * 384},-260 ${sd * 350},-140 C${sd * 330},-60 ${sd * 280},-10 ${sd * 246},30 L${sd * 168},0 C${sd * 210},-90 ${sd * 220},-210 ${sd * 196},-340 Z`} fill="url(#kArm)" stroke="#120408" strokeWidth={6} />
      <path d={`M${sd * 330},-330 C${sd * 360},-270 ${sd * 362},-210 ${sd * 340},-160`} stroke="#ff8a4a" strokeWidth={10} fill="none" opacity={.45} strokeLinecap="round" />
      <path d={`M${sd * 262},-260 Q${sd * 290},-220 ${sd * 276},-170 M${sd * 286},-120 Q${sd * 300},-90 ${sd * 290},-60`} stroke="#3a0610" strokeWidth={5} fill="none" opacity={.8} />
      {/* наручи с шипами и когти */}
      <g transform={`translate(${sd * 236},0) rotate(${sd * 20})`}><rect x={-66} y={-46} width={132} height={64} rx={12} fill="url(#kIron)" stroke="#0a0204" strokeWidth={4} />
        {[-40, -14, 14, 40].map(cx => <path key={cx} d={`M${cx - 10},-46 L${cx},-82 L${cx + 10},-46 Z`} fill="#d8d0d8" stroke="#0a0204" strokeWidth={3} />)}
        {[-30, -10, 10, 30].map(cx => <path key={'c' + cx} d={`M${cx - 9},18 Q${cx},56 ${cx + 4},70 Q${cx + 6},50 ${cx + 9},18 Z`} fill="#140408" />)}</g>
      {/* шипастый наплечник */}
      <g transform={`translate(${sd * 250},-430)`}><path d={`M${-sd * 90},30 Q0,-70 ${sd * 120},10 L${sd * 110},60 Q0,0 ${-sd * 80},70 Z`} fill="url(#kIron)" stroke="#0a0204" strokeWidth={5} />
        {[0, 1, 2].map(i => <path key={i} d={`M${sd * (-30 + i * 50)},${-30 + i * 8} L${sd * (-10 + i * 60)},${-120 + i * 18} L${sd * (10 + i * 50)},${-24 + i * 8} Z`} fill="#e0d8e0" stroke="#0a0204" strokeWidth={3} />)}</g>
    </g>)}
    {/* торс: V-силуэт, грудь, пресс, свет снизу */}
    <path d="M-236,44 L-262,-430 Q0,-484 262,-430 L236,44 Z" fill="url(#kSkin)" stroke="#120408" strokeWidth={6} />
    <path d="M-244,-430 Q-130,-300 -12,-336 L-12,-246 Q-136,-214 -244,-282 Z M244,-430 Q130,-300 12,-336 L12,-246 Q136,-214 244,-282 Z" fill="#14030a" opacity={.45} />
    <path d="M-214,-296 Q-116,-238 -14,-262 M214,-296 Q116,-238 14,-262" stroke="#ff8a4a" strokeWidth={6} fill="none" opacity={.35} strokeLinecap="round" />
    {[0, 1, 2].map(r => [-1, 1].map(sd => <g key={`${r}${sd}`}><rect x={sd > 0 ? 16 : -100} y={-200 + r * 72} width={84} height={60} rx={24} fill="#14030a" opacity={.32} />
      <path d={`M${sd > 0 ? 22 : -94},${-150 + r * 72} Q${sd * 58},${-140 + r * 72} ${sd > 0 ? 94 : -22},${-150 + r * 72}`} stroke="#ff9a5a" strokeWidth={5} fill="none" opacity={.4 + r * .12} /></g>))}
    <path d="M0,-270 L0,30" stroke="#14030a" strokeWidth={8} opacity={.6} />
    {/* шрамы */}
    <path d="M-150,-380 L-90,-300 M-140,-370 L-120,-382 M-118,-342 L-100,-352" stroke="#ff9a6a" strokeWidth={5} opacity={.5} strokeLinecap="round" />
    {/* гачи-портупея: ремни крест-накрест, кольцо, ремень под грудью, заклёпки */}
    <path d="M-210,-440 L-22,-256 M210,-440 L22,-256" stroke="#0c0a0e" strokeWidth={36} strokeLinecap="round" />
    <path d="M-210,-440 L-22,-256 M210,-440 L22,-256" stroke="#4a4050" strokeWidth={6} opacity={.7} />
    <path d="M-250,-234 Q0,-204 250,-234" stroke="#0c0a0e" strokeWidth={32} fill="none" />
    <circle cx={0} cy={-246} r={42} fill="none" stroke="#e8e0e8" strokeWidth={14} /><circle cx={-10} cy={-262} r={8} fill="#fff" opacity={.85} />
    {[-160, -80, 80, 160].map(cx => <circle key={cx} cx={cx} cy={-224} r={8} fill="#d8d0d8" />)}
    {/* кожаные штаны, пряжка-череп */}
    <path d="M-246,24 L246,24 L276,140 L-276,140 Z" fill="url(#kLeather)" /><rect x={-262} y={2} width={524} height={46} rx={8} fill="#141018" stroke="#0a0204" strokeWidth={4} />
    <g transform="translate(0,24)"><path d="M-44,-30 L44,-30 L48,14 L24,34 L-24,34 L-48,14 Z" fill="#c8982e" stroke="#3a2008" strokeWidth={4} />
      {[-1, 1].map(sd => <ellipse key={sd} cx={sd * 16} cy={-6} rx={11} ry={9} fill="#2a1408" />)}<path d="M-14,18 L-14,28 M0,18 L0,30 M14,18 L14,28" stroke="#2a1408" strokeWidth={5} /></g>
    {/* ошейник с шипами */}
    <rect x={-128} y={-486} width={256} height={52} rx={18} fill="#0c0a0e" stroke="#0a0204" strokeWidth={4} />
    {[-96, -48, 0, 48, 96].map(cx => <path key={cx} d={`M${cx - 13},-486 L${cx},-532 L${cx + 13},-486 Z`} fill="#e0d8e0" stroke="#0a0204" strokeWidth={3} />)}
    {/* шея */}
    <path d="M-110,-500 L-90,-560 L90,-560 L110,-500 Z" fill={SK.dk} />
    <g transform={`translate(0,${hy})`}><KingHead t={t} mouth={mouth} glow={glow} steam={steam} id="kh" /></g>
    {orb && <g transform="translate(270,-110)"><circle cx={0} cy={-60} r={100} fill="#ff2a2a" opacity={.22 * pulse} /><circle cx={0} cy={-60} r={78} fill="#1a0610" opacity={.95} />
      <circle cx={0} cy={-60} r={50} fill="#ff3a3a" opacity={.25 + .15 * Math.sin(t * 4)} /><circle cx={0} cy={-60} r={78} fill="none" stroke="#ff8a8a" strokeWidth={5} />
      <ellipse cx={-26} cy={-92} rx={22} ry={12} fill="#fff" opacity={.3} transform="rotate(-30 -26 -92)" /></g>}
  </g>); };
