// «You called in sick over a paper cut»: рука, лист бумаги режет палец, лупа показывает «рану» 0,4 мм, пластырь + больничный.
import React from 'react';
import { clamp, eio, eout, lerp, pop } from './lib';
import { Layer, Stage, Svg } from './Stage';

const Bg: React.FC<{ t: number }> = ({ t }) => (
  <Svg>
    <defs><radialGradient id="pcBg" cx=".5" cy=".45" r=".7"><stop offset="0" stopColor="#4a4466" /><stop offset=".6" stopColor="#221e33" /><stop offset="1" stopColor="#0d0b14" /></radialGradient></defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#pcBg)" />
    {/* стол-офис в расфокусе: монитор и кружка */}
    <rect x={620} y={300} width={420} height={280} rx={20} fill="#15131f" /><rect x={640} y={320} width={380} height={240} rx={10} fill="#3a7ab8" opacity={.5 + .1 * Math.sin(t * 3)} />
    <rect x={60} y={420} width={120} height={150} rx={18} fill="#c0392b" /><path d="M180,450 C240,450 240,530 180,530" stroke="#c0392b" strokeWidth={18} fill="none" />
    <rect x={-400} y={1500} width={1880} height={900} fill="#2a2438" />
  </Svg>
);

const Hand: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const cut = clamp((u - .25) / .3); const slide = eio(clamp((u - .05) / .45)); const drop = clamp((u - .6) / .4);
  const band = eout(clamp((u - 2.0) / .35));
  return (
    <Svg>
      <defs>
        <linearGradient id="pcSkin" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c98a66" /><stop offset=".45" stopColor="#f2c19f" /><stop offset="1" stopColor="#d39a76" /></linearGradient>
        <linearGradient id="pcPaper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dfe3ec" /></linearGradient>
      </defs>
      <g transform={`translate(560,${1180 + Math.sin(t * 2) * 8}) rotate(-6)`}>
        {/* рукав рубашки */}
        <path d="M-130,700 L-120,470 L130,470 L140,700 Z" fill="#3b5f99" /><rect x={-128} y={450} width={262} height={44} rx={12} fill="#4d74b3" />
        <circle cx={-80} cy={472} r={8} fill="#dfe6f2" />
        {/* ладонь */}
        <path d="M-118,460 C-150,380 -150,250 -112,160 L128,150 C152,240 150,380 118,460 Z" fill="url(#pcSkin)" />
        <path d="M-60,440 C-40,380 -10,350 40,330" stroke="#c4886a" strokeWidth={4} fill="none" opacity={.5} />
        {/* указательный палец вверх (подушечка к нам) */}
        <rect x={28} y={-290} width={96} height={470} rx={48} fill="url(#pcSkin)" />
        <ellipse cx={76} cy={-232} rx={30} ry={40} fill="#f7d4bd" opacity={.7} />
        {[-130, 20].map((y) => <path key={y} d={`M40,${y} q36,12 72,0`} stroke="#c4886a" strokeWidth={4} fill="none" opacity={.7} />)}
        {/* три согнутых пальца поперёк ладони: средний, безымянный, мизинец */}
        {[[-118, 150, 156, 70], [-124, 216, 148, 66], [-116, 278, 122, 58]].map(([x, y, w, h], i) => (
          <g key={i}><rect x={x} y={y} width={w} height={h} rx={h / 2} fill="#eab593" stroke="#b97b58" strokeWidth={4} />
            <path d={`M${x + w * .45},${y + 8} q-6,${h / 2 - 8} 0,${h - 16}`} stroke="#c4886a" strokeWidth={4} fill="none" opacity={.6} /></g>))}
        {/* большой палец поверх */}
        <path d="M-128,430 C-170,360 -150,280 -86,262 L34,236 C70,230 82,278 46,292 L-58,316 C-96,330 -98,380 -86,440 Z" fill="#efbb98" stroke="#b97b58" strokeWidth={4} />
        <ellipse cx={34} cy={262} rx={22} ry={18} fill="#f7d4bd" opacity={.8} />
        {/* «рана» */}
        <path d={`M50,-196 L${lerp(50, 100, cut)},-204`} stroke="#d2202e" strokeWidth={4} strokeLinecap="round" />
        {drop > 0 && <ellipse cx={86} cy={-196 + drop * 12} rx={3 + drop * 2} ry={4 + drop * 3} fill="#d2202e" />}
        {/* пластырь */}
        {band > 0 && <g transform={`translate(76,-200) scale(${band * .8}) rotate(-4)`}>
          <rect x={-80} y={-34} width={160} height={68} rx={30} fill="#e9c08a" stroke="#b98a52" strokeWidth={3} /><rect x={-30} y={-28} width={60} height={56} rx={8} fill="#f6e2c0" />
          {[-60, -45, 45, 60].map((x) => [-12, 12].map((y) => <circle key={x + '' + y} cx={x} cy={y} r={3} fill="#b98a52" />))}</g>}
        {/* лист бумаги, скользит по пальцу */}
        <g transform={`translate(${lerp(-460, 420, slide)},${-290}) rotate(${-12 + slide * 6})`} opacity={1 - clamp((u - 1.1) / .3)}>
          <path d="M-220,-160 L220,-140 L230,170 L-230,180 Z" fill="url(#pcPaper)" stroke="#aab" strokeWidth={3} />
          {Array.from({ length: 7 }, (_, i) => <line key={i} x1={-180} y1={-100 + i * 38} x2={170 - (i % 3) * 40} y2={-98 + i * 38} stroke="#99a" strokeWidth={6} opacity={.6} />)}
          <text x={-180} y={-120} fontFamily="Mont" fontWeight={900} fontSize={30} fill="#445">TPS REPORT</text>
        </g>
      </g>
    </Svg>
  );
};

const Magnifier: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const k = eout(clamp((u - .9) / .4)); if (k <= 0) return null; const out = 1 - eio(clamp((u - 2.0) / .3));
  const x = lerp(1250, 720, k), y = lerp(900, 980, k);
  return (
    <Svg>
      <defs><clipPath id="pcLens"><circle cx={0} cy={0} r={190} /></clipPath>
        <radialGradient id="pcGlass" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#ffffff" stopOpacity=".35" /><stop offset="1" stopColor="#bfe6ff" stopOpacity=".05" /></radialGradient></defs>
      <g transform={`translate(${x},${y}) rotate(${-10 + Math.sin(t * 2) * 2})`} opacity={out}>
        <rect x={150} y={150} width={60} height={300} rx={26} fill="#3a2418" transform="rotate(-45 180 300)" />
        <g clipPath="url(#pcLens)">
          <rect x={-200} y={-200} width={400} height={400} fill="#f2c19f" />
          <path d="M-200,-60 q200,40 400,0" stroke="#d9a688" strokeWidth={8} fill="none" opacity={.5} />
          <path d="M-60,20 L60,-6" stroke="#d2202e" strokeWidth={10} strokeLinecap="round" />
          <ellipse cx={20} cy={30} rx={10} ry={14} fill="#d2202e" />
        </g>
        <circle r={190} fill="url(#pcGlass)" />
        <circle r={196} fill="none" stroke="#1d1d24" strokeWidth={26} /><circle r={196} fill="none" stroke="#8a8f9a" strokeWidth={6} />
        <g transform="translate(-150,-260) rotate(-6)"><rect x={-10} y={-48} width={300} height={66} rx={12} fill="#ff4b5c" stroke="#000" strokeWidth={5} />
          <text x={140} y={-2} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={36} fill="#fff">WOUND: 0.4 mm</text></g>
      </g>
    </Svg>
  );
};

const SickNote: React.FC<{ u: number }> = ({ u }) => {
  const k = pop(clamp((u - 2.15) / .35)); if (k <= 0) return null;
  return (
    <Svg><g transform={`translate(560,760) rotate(${-6 + (1 - k) * 20}) scale(${k})`}>
      <rect x={-300} y={-120} width={600} height={240} rx={16} fill="#fffdf4" stroke="#222" strokeWidth={6} />
      <text x={0} y={-50} textAnchor="middle" fontFamily="JBM" fontWeight={800} fontSize={34} fill="#333">SICK LEAVE</text>
      <text x={0} y={20} textAnchor="middle" fontFamily="Mont" fontWeight={900} fontSize={64} fill="#d2202e">3 DAYS</text>
      <text x={0} y={80} textAnchor="middle" fontFamily="JBM" fontWeight={700} fontSize={26} fill="#555">reason: paper cut</text>
    </g></Svg>
  );
};

export const PaperCut: React.FC<{ t: number; u: number }> = ({ t, u }) => {
  const cam = { x: Math.sin(u * .7) * 12, y: -20, z: 40 + u * 90 + eout(clamp((u - .9) / .4)) * 120, ry: Math.sin(u * .5) * 2, focus: 0, dof: .016 };
  return (
    <Stage cam={cam} bg="#0d0b14">
      <Layer z={-500}><Bg t={t} /></Layer>
      <Layer z={0} noBlur><Hand t={t} u={u} /></Layer>
      <Layer z={160} noBlur><Magnifier t={t} u={u} /></Layer>
      <Layer z={120} noBlur><SickNote u={u} /></Layer>
    </Stage>
  );
};
