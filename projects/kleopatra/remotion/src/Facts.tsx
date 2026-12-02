// v2: иллюстрации фактов (бумага). Основание фигур — y=0, вверх отрицательные y.
import React from 'react';

export const TRex: React.FC<{ t: number; roar?: number }> = ({ t, roar = 0 }) => {
  const jaw = 4 + 26 * roar + 3 * Math.sin(t * 3); const sw = Math.sin(t * 2.2) * 6; const bob = Math.abs(Math.sin(t * 3)) * 5;
  return (
    <g transform={`translate(0,${-bob})`}>
      <path d="M-40,-200 C-60,-120 -40,-90 -20,-80 L-34,-8 L30,-8 L18,-88 C40,-120 40,-190 10,-210 Z" fill="#3f6b37" />
      <path d="M-34,-8 L-60,0 L40,0 L30,-8 Z" fill="#3f6b37" />
      <path d={`M-300,${-262 + sw} C-210,-268 -110,-306 0,-306 C80,-306 124,-292 154,-268 L172,-226 C152,-186 112,-158 60,-148 C0,-138 -86,-168 -156,-200 C-210,-222 -260,${-240 + sw} -300,${-262 + sw} Z`} fill="#5f8f4e" />
      <path d="M-120,-200 C-60,-170 20,-150 80,-160 C40,-175 -40,-185 -120,-200 Z" fill="#c9d27a" opacity={.8} />
      <path d="M40,-220 C30,-140 60,-110 80,-100 L68,-8 L126,-8 L116,-108 C140,-150 130,-210 96,-232 Z" fill="#5f8f4e" />
      <path d="M68,-8 L44,0 L140,0 L126,-8 Z" fill="#4f7d42" />
      <path d="M128,-216 C146,-206 150,-190 140,-180" stroke="#4f7d42" strokeWidth={10} strokeLinecap="round" fill="none" />
      <g transform={`rotate(${jaw * .6} 150 -286)`}>
        <path d="M150,-290 L290,-296 C288,-282 272,-272 252,-270 L160,-266 Z" fill="#4f7d42" />
        {[0, 1, 2, 3, 4].map((i) => <polygon key={i} points={`${170 + i * 22},-292 ${180 + i * 22},-306 ${190 + i * 22},-292`} fill="#fff6e4" />)}
      </g>
      <g transform={`rotate(${-jaw * .4} 150 -296)`}>
        <path d="M118,-300 C136,-352 232,-366 294,-334 C304,-324 302,-306 294,-300 L170,-292 Z" fill="#5f8f4e" />
        {[0, 1, 2, 3, 4, 5].map((i) => <polygon key={i} points={`${172 + i * 20},-300 ${182 + i * 20},-284 ${192 + i * 20},-300`} fill="#fff6e4" />)}
        <circle cx={220} cy={-330} r={8} fill="#fff6e4" /><circle cx={223} cy={-330} r={4.5} fill="#1a1410" />
        <path d="M200,-344 L240,-340" stroke="#3f6b37" strokeWidth={7} strokeLinecap="round" />
      </g>
    </g>
  );
};

export const Stego: React.FC<{ t: number }> = ({ t }) => {
  const leg = (x: number, ph: number, c: string) => <g transform={`translate(${x},-100) rotate(${Math.sin(t * 4 + ph) * 8})`}><rect x={-18} y={0} width={36} height={100} rx={12} fill={c} /></g>;
  return (
    <g>
      {leg(-140, 0, '#7a6a3e')}{leg(120, Math.PI, '#7a6a3e')}
      {Array.from({ length: 9 }, (_, i) => { const u = i / 8; const x = -170 + u * 330; const y = -150 - Math.sin(u * Math.PI) * 110; const s = 30 + Math.sin(u * Math.PI) * 32;
        return <polygon key={i} points={`${x - s * .6},${y + 20} ${x - s * .5},${y - s * .7} ${x},${y - s * 1.2} ${x + s * .5},${y - s * .7} ${x + s * .6},${y + 20}`} fill={i % 2 ? '#c8643e' : '#d97a48'} />; })}
      <path d="M-250,-120 C-180,-140 -100,-250 0,-250 C100,-250 170,-170 230,-110 C250,-95 265,-80 270,-70 L250,-62 C220,-80 190,-90 170,-90 L-200,-90 C-240,-95 -280,-100 -310,-112 Z" fill="#a8935a" />
      <path d="M-200,-100 C-100,-120 80,-120 170,-96 L170,-90 L-200,-90 Z" fill="#d6c58c" />
      <ellipse cx={272} cy={-70} rx={30} ry={18} fill="#a8935a" /><circle cx={282} cy={-76} r={4} fill="#1a1410" />
      {[[-300, -112, -350, -150], [-306, -108, -360, -110], [-290, -112, -320, -160]].map(([a, b, c, d], i) => <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#efe3c2" strokeWidth={9} strokeLinecap="round" />)}
      {leg(-100, Math.PI, '#8f7d4a')}{leg(160, 0, '#8f7d4a')}
    </g>
  );
};

export const You: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <circle cx={0} cy={-170} r={26} fill="#3a1d12" />
    <rect x={-26} y={-142} width={52} height={80} rx={18} fill="#2c6aa8" />
    <rect x={-22} y={-66} width={18} height={66} rx={8} fill="#3a1d12" /><rect x={4} y={-66} width={18} height={66} rx={8} fill="#3a1d12" />
    <path d="M18,-130 L34,-150" stroke="#2c6aa8" strokeWidth={14} strokeLinecap="round" />
    <rect x={28} y={-176} width={16} height={26} rx={3} fill="#1a1410" /><rect x={30} y={-173} width={12} height={19} fill="#9be0ff" opacity={.6 + .4 * Math.sin(t * 6)} />
  </g>
);

export const Shark: React.FC<{ t: number }> = ({ t }) => {
  const wag = Math.sin(t * 6) * 14;
  return (
    <g>
      <g transform={`rotate(${wag} -200 5)`}><path d="M-200,5 L-290,-80 L-262,5 L-290,80 Z" fill="#5f7f98" /></g>
      <path d="M-220,0 C-150,-60 60,-72 180,-26 C212,-12 222,0 216,6 C180,30 60,42 -160,22 Z" fill="#6f8fa8" />
      <path d="M-160,22 C-60,40 120,36 200,14 C160,4 -40,10 -160,22 Z" fill="#e8eef2" />
      <path d="M-10,-58 L30,-140 L70,-56 Z" fill="#5f7f98" />
      <path d="M40,20 L10,80 L80,24 Z" fill="#5f7f98" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${110 - i * 14},-18 Q${104 - i * 14},0 ${110 - i * 14},14`} stroke="#4b6680" strokeWidth={4} fill="none" />)}
      <circle cx={160} cy={-16} r={6} fill="#1a1410" />
      <path d="M180,8 Q196,12 208,6" stroke="#3a4f63" strokeWidth={3} fill="none" />
    </g>
  );
};

export const Tree: React.FC<{ grow: number; t: number }> = ({ grow, t }) => {
  const br: React.ReactNode[] = []; let k = 0;
  const go = (x: number, y: number, a: number, l: number, d: number) => {
    if (d > 5) return; const g = Math.min(1, Math.max(0, grow * 6 - d)); if (g <= 0) return;
    const x2 = x + Math.cos(a) * l * g, y2 = y + Math.sin(a) * l * g;
    br.push(<line key={k++} x1={x} y1={y} x2={x2} y2={y2} stroke="#6b4428" strokeWidth={Math.max(3, 30 - d * 6)} strokeLinecap="round" />);
    if (g >= 1) { go(x2, y2, a - .45 + Math.sin(t + d) * .03, l * .72, d + 1); go(x2, y2, a + .4, l * .7, d + 1); }
  };
  go(0, 0, -Math.PI / 2, 170, 0);
  const leaf = Math.min(1, Math.max(0, grow * 3 - 2));
  return (
    <g>
      {[[-110, -330, 110], [90, -340, 120], [0, -420, 140], [-60, -260, 90], [80, -250, 90]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * leaf} fill={i % 2 ? '#4f8a4a' : '#5f9e55'} />)}
      {br}
    </g>
  );
};

export const Cathedral: React.FC<{ rise: number }> = ({ rise }) => (
  <g>
    <rect x={-300} y={-160} width={600} height={160} fill="#cfc4ab" />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-270 + i * 72},-30 L${-270 + i * 72},-110 Q${-254 + i * 72},-134 ${-238 + i * 72},-110 L${-238 + i * 72},-30 Z`} fill="#4a4058" />)}
    <polygon points="-310,-160 0,-220 310,-160" fill="#a8977a" />
    {[-260, 260].map((x) => <g key={x}><rect x={x - 30} y={-300} width={60} height={300} fill="#bfb398" /><polygon points={`${x - 34},-300 ${x},-380 ${x + 34},-300`} fill="#a8977a" /></g>)}
    <rect x={-50} y={-360} width={100} height={200} fill="#bfb398" />
    <polygon points={`-56,-360 0,${-360 - 420 * rise} 56,-360`} fill="#a8977a" />
    <line x1={0} y1={-360 - 420 * rise} x2={0} y2={-380 - 420 * rise} stroke="#a8977a" strokeWidth={6} />
  </g>
);

export const BrickHall: React.FC<{ w: number }> = ({ w }) => (
  <g>
    <rect x={-w / 2} y={-w * .45} width={w} height={w * .45} fill="#a9463a" />
    <polygon points={`${-w / 2 - 12},${-w * .45} 0,${-w * .62} ${w / 2 + 12},${-w * .45}`} fill="#5b4a46" />
    {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-w / 2 + 14 + (i % 5) * w / 5.4} y={-w * (i < 5 ? .38 : .2)} width={w / 9} height={w * .1} fill="#f3ead2" />)}
    <rect x={-20} y={-w * .76} width={40} height={w * .16} fill="#f3ead2" /><polygon points={`-26,${-w * .76} 0,${-w * .86} 26,${-w * .76}`} fill="#5b4a46" />
    <rect x={-18} y={-w * .14} width={36} height={w * .14} fill="#3a1d12" />
  </g>
);

export const Chalk: React.FC<{ t: number; draw: number; apple: number }> = ({ t, draw, apple }) => (
  <g>
    <rect x={-190} y={-320} width={380} height={250} rx={8} fill="#7a4a2e" /><rect x={-176} y={-306} width={352} height={222} fill="#2f5a46" />
    <text x={0} y={-220} textAnchor="middle" fontFamily="JBM" fontWeight={700} fontSize={56} fill="none" stroke="#f3f3e8" strokeWidth={2.5} strokeDasharray={900} strokeDashoffset={900 * (1 - draw)}>∫ f(x) dx</text>
    <text x={0} y={-140} textAnchor="middle" fontFamily="JBM" fontWeight={700} fontSize={50} fill="none" stroke="#f3f3e8" strokeWidth={2.5} strokeDasharray={900} strokeDashoffset={900 * (1 - Math.max(0, draw * 1.4 - .4))}>dy/dx</text>
    <rect x={-40} y={-70} width={80} height={70} fill="#7a4a2e" />
    <g transform={`translate(150,${-460 + 360 * apple}) rotate(${apple * 200})`}><circle r={24} fill="#c0392b" /><path d="M0,-24 L4,-36" stroke="#5a3420" strokeWidth={4} /><ellipse cx={10} cy={-34} rx={9} ry={5} fill="#4f8a4a" /></g>
  </g>
);

export const Fax: React.FC<{ t: number; print: number }> = ({ t, print }) => (
  <g>
    <rect x={-150} y={-140} width={300} height={140} rx={16} fill="#e6e1d6" />
    <rect x={-150} y={-60} width={300} height={60} rx={10} fill="#cfc8b8" />
    <rect x={40} y={-122} width={90} height={40} rx={6} fill="#3a4a5a" /><rect x={48} y={-116} width={74} height={28} fill="#8fd18a" opacity={.6 + .4 * Math.sin(t * 8)} />
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-130 + (i % 3) * 40} y={-120 + Math.floor(i / 3) * 30} width={28} height={20} rx={4} fill="#9a9284" />)}
    <g transform={`translate(-40,${-150 + 0}) `}><rect x={-80} y={-170 * print} width={160} height={170 * print} fill="#fffdf6" />
      {Array.from({ length: Math.floor(print * 8) }, (_, i) => <line key={i} x1={-64} x2={64 - (i % 3) * 20} y1={-170 * print + 20 + i * 18} y2={-170 * print + 20 + i * 18} stroke="#3a1d12" strokeWidth={3} opacity={.5} />)}</g>
    <rect x={-130} y={-156} width={180} height={14} rx={6} fill="#3a4a5a" />
  </g>
);

export const Phone: React.FC<{ t: number; ring: number }> = ({ t, ring }) => {
  const sh = Math.sin(t * 60) * 5 * ring;
  return (
    <g transform={`rotate(${sh} 0 0)`}>
      <ellipse cx={0} cy={-8} rx={70} ry={14} fill="#2a1f1a" /><rect x={-14} y={-260} width={28} height={252} fill="#2a1f1a" />
      <path d="M-50,-300 Q 0,-330 50,-300 L 40,-260 L -40,-260 Z" fill="#2a1f1a" />
      <g transform="translate(80,-150) rotate(-10)"><rect x={-12} y={-80} width={24} height={150} rx={12} fill="#2a1f1a" /><ellipse cx={0} cy={-80} rx={30} ry={20} fill="#2a1f1a" /><ellipse cx={0} cy={70} rx={26} ry={16} fill="#2a1f1a" /></g>
      {ring > 0 && [0, 1, 2].map((i) => <path key={i} d={`M${-80 - i * 22},${-310 - i * 10} Q ${-100 - i * 22},${-270} ${-80 - i * 22},${-230 + i * 10}`} stroke="#c0392b" strokeWidth={6} fill="none" opacity={ring * (Math.sin(t * 20 - i) > 0 ? 1 : .3)} strokeLinecap="round" />)}
    </g>
  );
};

const Flame: React.FC<{ t: number; s: number }> = ({ t, s }) => s > 0 ? (
  <g transform={`scale(${s * (1 + .08 * Math.sin(t * 30))},${s * (1 + .12 * Math.sin(t * 23))})`}>
    <path d="M0,0 C-26,-20 -20,-60 0,-96 C20,-60 26,-20 0,0 Z" fill="#ffb12e" /><path d="M0,0 C-12,-12 -10,-40 0,-60 C10,-40 12,-12 0,0 Z" fill="#fff1b0" />
  </g>) : null;

export const Lamp: React.FC<{ t: number; fire: number }> = ({ t, fire }) => (
  <g>
    <rect x={-90} y={-30} width={180} height={30} rx={6} fill="#8a5a3a" />
    <path d="M-80,-30 L-80,-200 Q-80,-230 -50,-230 L50,-230 Q80,-230 80,-200 L80,-30 Z" fill="#cfe6ee" opacity={.75} />
    <path d="M-60,-40 L-60,-180 Q-60,-200 -40,-200 L40,-200 Q60,-200 60,-180 L60,-40 Z" fill="#a8d3e0" opacity={.6} />
    <rect x={-90} y={-250} width={180} height={26} rx={6} fill="#c9a24a" />
    <path d="M30,-250 L30,-290 L90,-300" stroke="#c9a24a" strokeWidth={12} fill="none" strokeLinecap="round" />
    <g transform="translate(100,-302) rotate(80)"><Flame t={t} s={fire * .6} /></g>
  </g>
);

export const Match: React.FC<{ t: number; fire: number }> = ({ t, fire }) => (
  <g transform="rotate(-20)">
    <rect x={-8} y={-260} width={16} height={260} rx={4} fill="#e9c98f" />
    <ellipse cx={0} cy={-266} rx={15} ry={20} fill="#b13c3c" />
    <g transform="translate(0,-276)"><Flame t={t} s={fire} /></g>
  </g>
);

export const Guillotine: React.FC<{ drop: number }> = ({ drop }) => (
  <g>
    <rect x={-110} y={-520} width={30} height={520} fill="#7a4a2e" /><rect x={80} y={-520} width={30} height={520} fill="#7a4a2e" />
    <rect x={-130} y={-550} width={260} height={36} rx={6} fill="#5a3420" />
    <rect x={-80} y={-150} width={160} height={40} fill="#5a3420" />
    <g transform={`translate(0,${-500 + 300 * drop})`}>
      <polygon points="-80,0 80,0 80,40 -80,90" fill="#cfd6dc" /><polygon points="-80,60 80,10 80,40 -80,90" fill="#eef3f6" />
      <rect x={-80} y={-50} width={160} height={50} fill="#5a3420" />
    </g>
    <rect x={-150} y={-20} width={300} height={20} fill="#5a3420" />
  </g>
);

export const Cinema: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-300} y={-560} width={600} height={340} rx={10} fill="#0d1026" />
    {Array.from({ length: 40 }, (_, i) => { const a = (i * 137.5) % 360 * Math.PI / 180; const r0 = ((t * 120 + i * 37) % 260); return <line key={i} x1={Math.cos(a) * r0} y1={-390 + Math.sin(a) * r0 * .55} x2={Math.cos(a) * (r0 + 14 + r0 * .1)} y2={-390 + Math.sin(a) * (r0 + 14 + r0 * .1) * .55} stroke="#fff" strokeWidth={2 + r0 / 120} opacity={Math.min(1, r0 / 120)} />; })}
    <g transform={`translate(${-120 + (t * 80) % 240},-420)`}><polygon points="0,0 60,-12 60,12" fill="#d7d9de" /><rect x={-10} y={-4} width={12} height={8} fill="#ffb12e" /></g>
    <line x1={-200} y1={-300} x2={40} y2={-460} stroke="#ff3b3b" strokeWidth={5} opacity={Math.sin(t * 9) > .3 ? 1 : 0} />
    <polygon points="0,-40 -300,-560 300,-560" fill="#fff6c8" opacity={.08} />
    {Array.from({ length: 9 }, (_, i) => <g key={i}><circle cx={-280 + i * 70} cy={-70} r={30} fill="#1a1410" /><rect x={-310 + i * 70} y={-50} width={60} height={50} rx={14} fill="#1a1410" /></g>)}
  </g>
);

export const Brain: React.FC<{ v: number; t: number }> = ({ v, t }) => {
  const sh = v > .8 ? Math.sin(t * 50) * 2 * (v - .8) * 5 : 0;
  return (
    <g transform={`translate(${sh},0)`}>
      <path d="M-34,10 C-50,8 -54,-12 -42,-20 C-48,-36 -30,-48 -16,-40 C-10,-54 12,-54 18,-40 C32,-48 50,-36 42,-20 C54,-10 50,8 34,10 C30,22 -30,22 -34,10 Z" fill="#f3a0b4" />
      <path d="M0,-40 L0,14 M-24,-24 Q-14,-14 -24,-2 M24,-24 Q14,-14 24,-2" stroke="#c96a84" strokeWidth={3} fill="none" />
      {v > .6 && [0, 1, 2].map((i) => { const u = (t * 1.5 + i / 3) % 1; return <circle key={i} cx={-20 + i * 20 + Math.sin(u * 6) * 6} cy={-50 - u * 50} r={6 + u * 10} fill="#fff" opacity={(1 - u) * .8} />; })}
    </g>
  );
};
