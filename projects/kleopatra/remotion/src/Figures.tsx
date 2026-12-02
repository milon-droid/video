// Клеопатра (профиль вправо), мамонт, Оксфорд, храм ацтеков — бумажные фигуры.
import React from 'react';

const FACE = 'M30,-92 C40,-80 46,-64 47,-50 C48,-44 46,-40 46,-37 C50,-28 58,-16 63,-8 C66,-4 65,0 60,1 C57,2 55,3 54,4 C55,7 57,9 59,11 C62,13 60,16 56,17 C59,19 60,23 56,26 C52,28 50,30 51,33 C54,40 53,46 46,49 C36,54 24,58 16,64 L16,122 L-40,122 L-30,40 L-20,-92 Z';
const HAIR = 'M44,-62 L47,-90 C42,-128 -10,-142 -52,-120 C-88,-98 -95,-40 -90,20 L-84,98 L-2,98 L0,44 C3,12 6,-20 12,-44 L22,-62 Z';

export const CleoHead: React.FC<{ t: number; blink?: number }> = ({ t, blink = 0 }) => {
  const bt = (t + .4) % 3.4; const b = Math.max(blink, bt < .14 ? Math.sin(bt / .14 * Math.PI) : 0);
  return (
    <g>
      {/* плечи и платье под воротником */}
      <path d="M-86,150 C-76,108 -30,100 16,100 C56,102 88,118 98,150 Z" fill="#d49a6a" />
      <path d={FACE} fill="#d9a070" />
      <path d="M16,64 L16,122 L-10,122 L-4,70 Z" fill="#b97d52" opacity={.6} />
      <path d="M46,49 C36,54 24,58 16,64 L16,80 C26,68 36,58 46,49 Z" fill="#a86c44" opacity={.5} />
      {/* румянец, губы */}
      <ellipse cx={36} cy={-4} rx={11} ry={7} fill="#e07a6a" opacity={.25} />
      <path d="M59,11 C62,13 60,16 56,17 C59,19 60,23 56,26 C53,23 53,19 55,17 C54,15 56,12 59,11 Z" fill="#b8404a" /><path d="M58,13 Q59,14 58,15" stroke="#f3b0a8" strokeWidth={1.4} fill="none" /><path d="M56,17 L51,18" stroke="#7a2a2e" strokeWidth={1.4} />
      {/* глаз: тени, белок, радужка, подводка, бровь */}
      <path d="M33,-38 Q42,-48 50,-41 L49,-37 Q41,-43 33,-35 Z" fill="#2f8f95" />
      <path d="M36,-34 Q43,-39 49,-34 Q43,-30 36,-34 Z" fill="#f6efe6" />
      <circle cx={45} cy={-34} r={3.6} fill="#2b1a12" />
      {b > 0 && <path d={`M35,-35 Q43,${-40 + 6 * b} 50,-35 Q43,-33 35,-35 Z`} fill="#c88b5e" />}
      <path d="M50,-35 Q42,-40 34,-35 L20,-31" stroke="#120c10" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <path d="M36,-32 Q30,-30 21,-30" stroke="#120c10" strokeWidth={1.6} fill="none" />
      <path d="M28,-49 Q40,-54 51,-47" stroke="#1c1418" strokeWidth={3} fill="none" strokeLinecap="round" />
      {/* парик-каре с чёлкой */}
      <path d={HAIR} fill="#1d1622" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-78 + i * 9},${-100 + Math.abs(i - 4) * 4} L${-82 + i * 9.5},96`} stroke="#3a3152" strokeWidth={2} opacity={.55} />)}
      {Array.from({ length: 6 }, (_, i) => <line key={'f' + i} x1={24 + i * 4} y1={-88} x2={23 + i * 4} y2={-63} stroke="#3a3152" strokeWidth={1.6} opacity={.6} />)}
      {Array.from({ length: 9 }, (_, i) => <circle key={'b' + i} cx={-80 + i * 9.6} cy={100} r={3.6} fill="#e2b33c" />)}
      {/* золотой обруч и урей */}
      <path d="M-92,-74 C-60,-84 10,-86 48,-80 L48,-71 C10,-77 -60,-74 -92,-64 Z" fill="#e7b83f" />
      <path d="M-92,-74 C-60,-84 10,-86 48,-80" stroke="#fff2b0" strokeWidth={2} fill="none" opacity={.7} />
      <path d="M44,-80 C40,-92 52,-96 50,-106 C48,-114 56,-118 58,-110" stroke="#e7b83f" strokeWidth={6} fill="none" strokeLinecap="round" />
      <circle cx={58} cy={-111} r={4.5} fill="#e7b83f" />
      {/* серьга */}
      <g transform={`rotate(${Math.sin(t * 2.2) * 6} 6 18)`}><line x1={6} y1={18} x2={6} y2={28} stroke="#e7b83f" strokeWidth={2} /><circle cx={6} cy={36} r={8} fill="none" stroke="#e7b83f" strokeWidth={3.5} /><circle cx={6} cy={44} r={3.2} fill="#2f8f95" /></g>
      {/* воротник-ускх */}
      {[['#e7b83f', 0], ['#2b5fa8', 9], ['#e7b83f', 17], ['#b13c3c', 25], ['#e7b83f', 33]].map(([c, o], i) => (
        <path key={i} d={`M${-72 - +o * .4},${110 + +o} Q 8,${136 + +o * 1.3} ${86 + +o * .4},${112 + +o} L ${88 + +o * .4},${121 + +o} Q 8,${146 + +o * 1.3} ${-74 - +o * .4},${119 + +o} Z`} fill={c as string} />
      ))}
    </g>
  );
};

export const Cleo: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <path d="M-66,150 C-74,270 -62,420 -78,566 L78,566 C62,420 76,270 70,150 Z" fill="#f4ead6" />
    {[-40, -15, 10, 35].map((x, i) => <path key={i} d={`M${x},290 Q ${x + 4},420 ${x - 4},560`} stroke="#d9cbb0" strokeWidth={3} fill="none" />)}
    <rect x={-70} y={270} width={142} height={16} fill="#e7b83f" />
    <path d="M10,286 L26,286 L34,470 L14,470 Z" fill="#b13c3c" />
    {/* рука с браслетом */}
    <path d="M60,150 C78,200 80,240 92,290 L76,296 C64,250 54,210 44,170 Z" fill="#cf9566" />
    <rect x={78} y={256} width={18} height={10} rx={4} fill="#e7b83f" transform="rotate(-14 86 261)" />
    <ellipse cx={60} cy={568} rx={22} ry={8} fill="#cf9566" /><ellipse cx={-30} cy={568} rx={22} ry={8} fill="#b97d52" />
    <g transform="translate(0,22)"><CleoHead t={t} /></g>
  </g>
);

export const Mammoth: React.FC<{ t: number; walk?: number }> = ({ t, walk = 1 }) => {
  const leg = (x: number, ph: number, c: string) => { const a = Math.sin(t * 5 + ph) * 12 * walk;
    return <g transform={`translate(${x},-110) rotate(${a})`}><path d="M-22,0 L-20,104 Q0,114 20,104 L22,0 Z" fill={c} /><path d="M-20,96 Q0,112 20,96" stroke="#3a2214" strokeWidth={4} fill="none" /></g>; };
  const bob = Math.abs(Math.sin(t * 5)) * 4 * walk;
  return (
    <g transform={`translate(0,${-bob})`}>
      {leg(-110, Math.PI, '#5b3420')}{leg(100, 0, '#5b3420')}
      <path d="M-176,-130 C-186,-262 -40,-312 84,-292 C156,-280 182,-216 176,-156 C170,-104 124,-86 62,-86 L-124,-86 C-164,-86 -180,-106 -176,-130 Z" fill="#7a4a2e" />
      <path d="M-160,-180 C-120,-280 20,-300 90,-286 C30,-276 -80,-250 -160,-180 Z" fill="#9a6440" opacity={.8} />
      <path d={`M-170,-110 ${Array.from({ length: 16 }, (_, i) => `L${-170 + i * 21},${i % 2 ? -58 : -92}`).join(' ')} L170,-110 Z`} fill="#5b3420" />
      {leg(-80, 0, '#6a3e26')}{leg(132, Math.PI, '#6a3e26')}
      <circle cx={150} cy={-268} r={70} fill="#7a4a2e" />
      <path d="M150,-338 C120,-350 100,-330 110,-312" stroke="#5b3420" strokeWidth={10} fill="none" />
      {/* хобот */}
      <path d={`M190,-240 C230,-200 222,-120 ${214 + Math.sin(t * 2) * 6},-60 C210,-30 232,-20 240,-36 L226,-44 C222,-38 216,-40 220,-58 C ${232 + Math.sin(t * 2) * 6},-120 226,-210 172,-250 Z`} fill="#6a3e26" />
      {/* бивни */}
      <path d="M176,-180 C236,-120 290,-150 282,-222" stroke="#f3ead2" strokeWidth={18} fill="none" strokeLinecap="round" />
      <path d="M166,-176 C214,-120 256,-140 252,-196" stroke="#e1d6b8" strokeWidth={13} fill="none" strokeLinecap="round" />
      <circle cx={178} cy={-262} r={6} fill="#1a0f0a" /><circle cx={180} cy={-264} r={2} fill="#fff" />
      <path d="M120,-280 C96,-250 98,-210 124,-200 C136,-230 136,-262 120,-280 Z" fill="#5b3420" />
      {/* снег на спине */}
      <path d="M-120,-262 C-60,-300 40,-306 90,-292 C40,-284 -40,-280 -120,-250 Z" fill="#f7fbff" />
      <path d={`M-176,-140 C-196,-130 ${-206 + Math.sin(t * 4) * 6},-110 -200,-96`} stroke="#5b3420" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  );
};

export const Oxford: React.FC<{ w: number }> = ({ w }) => {
  const h = w * .5;
  const spire = (x: number, hh: number) => <g><rect x={x - 22} y={-hh} width={44} height={hh} fill="#cbbd9e" /><polygon points={`${x - 26},${-hh} ${x},${-hh - 110} ${x + 26},${-hh}`} fill="#b3a382" />
    {[0, 1, 2].map((i) => <path key={i} d={`M${x - 7},${-hh * (.25 + i * .25) + 22} L${x - 7},${-hh * (.25 + i * .25)} L${x},${-hh * (.25 + i * .25) - 10} L${x + 7},${-hh * (.25 + i * .25)} L${x + 7},${-hh * (.25 + i * .25) + 22} Z`} fill="#4a4058" />)}</g>;
  return (
    <g>
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#ddd0b2" />
      <polygon points={`${-w / 2 - 10},${-h} 0,${-h - 70} ${w / 2 + 10},${-h}`} fill="#a8977a" />
      {Array.from({ length: 5 }, (_, i) => { const x = -w / 2 + w * (i + .5) / 5;
        return <path key={i} d={`M${x - 16},${-h * .15} L${x - 16},${-h * .7} Q${x},${-h * .9} ${x + 16},${-h * .7} L${x + 16},${-h * .15} Z`} fill="#4a4058" />; })}
      {spire(-w / 2, h * 1.25)}{spire(w / 2, h * 1.25)}
    </g>
  );
};

export const Aztec: React.FC<{ w: number }> = ({ w }) => {
  const steps = 5, h = w * .56, sh = h / steps;
  return (
    <g>
      {Array.from({ length: steps }, (_, i) => { const ww = w * (1 - i * .15); return <rect key={i} x={-ww / 2} y={-sh * (i + 1)} width={ww} height={sh} fill={i % 2 ? '#c99a5e' : '#d8ab6e'} />; })}
      <polygon points={`${-w * .12},0 ${-w * .06},${-h} ${w * .06},${-h} ${w * .12},0`} fill="#a87642" />
      {Array.from({ length: 10 }, (_, i) => <line key={i} x1={-w * .11 + i * .3} x2={w * .11 - i * .3} y1={-h * i / 10} y2={-h * i / 10} stroke="#7a512c" strokeWidth={2} />)}
      {[-1, 1].map((m) => <g key={m}><rect x={m * w * .14 - 38} y={-h - 76} width={76} height={76} fill={m < 0 ? '#c0392b' : '#2c6aa8'} />
        <rect x={m * w * .14 - 16} y={-h - 44} width={32} height={44} fill="#2a1a12" /><polygon points={`${m * w * .14 - 44},${-h - 76} ${m * w * .14},${-h - 112} ${m * w * .14 + 44},${-h - 76}`} fill="#7a512c" /></g>)}
    </g>
  );
};
