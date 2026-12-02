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
        <clipPath id="pcSil"><path d="M-50,510 C-60,420 -75,330 -66,250 C-72,190 -40,110 0,80 L0,-250 C0,-300 84,-300 84,-250 L84,40 C96,10 136,14 150,44 C170,30 204,40 210,74 C232,70 256,92 252,128 C268,150 262,210 240,260 C236,330 232,420 220,510 Z" /></clipPath>
        <linearGradient id="pcShade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#4a1e10" stopOpacity=".35" /></linearGradient>
        <linearGradient id="pcPaper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dfe3ec" /></linearGradient>
      </defs>
      <g transform={`translate(${470 + Math.sin(u * 40) * 14 * Math.exp(-Math.max(0, u - .3) * 8) * (u > .3 ? 1 : 0)},${1180 + Math.sin(t * 2) * 8}) rotate(${-4 + Math.sin(t * 1.4) * 2.5 + (u > .3 ? -6 * Math.exp(-(u - .3) * 5) : 0)} 100 500)`}>
        {/* тыльная сторона правой руки (как на референсе): указательный вверх, три пальца в кулаке справа, большой поджат слева */}
        <path d="M-50,510 C-60,420 -75,330 -66,250 C-72,190 -40,110 0,80 L0,-250 C0,-300 84,-300 84,-250 L84,40 C96,10 136,14 150,44 C170,30 204,40 210,74 C232,70 256,92 252,128 C268,150 262,210 240,260 C236,330 232,420 220,510 Z" fill="#000" opacity={.45} transform="translate(46,40)" style={{ filter: 'blur(22px)' }} />
        <g stroke="#7a4a30" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
          {/* рукав */}
          <path d="M-80,1100 L-60,500 L230,500 L270,1100 Z" fill="#3b5f99" /><path d="M150,500 L230,500 L270,1100 L190,1100 Z" fill="#1f3560" stroke="none" opacity={.6} />
          {/* вся кисть одним контуром: большой палец слева, указательный вверх, костяшки кулака уступами справа */}
          <path d="M-50,510 C-60,420 -75,330 -66,250 C-72,190 -40,110 0,80 L0,-250 C0,-300 84,-300 84,-250 L84,40 C96,10 136,14 150,44 C170,30 204,40 210,74 C232,70 256,92 252,128 C268,150 262,210 240,260 C236,330 232,420 220,510 Z" fill="url(#pcSkin)" />
          {/* кулак чуть темнее, без своего контура */}
          <path d="M86,44 C96,10 136,14 150,44 C170,30 204,40 210,74 C232,70 256,92 252,128 C268,150 262,210 240,260 C190,270 120,262 86,240 Z" fill="#e2a682" stroke="none" opacity={.55} />
          {/* внутренний край большого пальца */}
          <path d="M2,86 C14,150 10,220 -22,292" fill="none" strokeWidth={5} />
          <path d="M-44,200 C-36,186 -24,182 -12,184" fill="none" strokeWidth={3} opacity={.5} />
          {/* разделение согнутых пальцев и низ кулака */}
          <path d="M86,48 C88,120 86,180 84,236" fill="none" strokeWidth={4} opacity={.8} />
          <path d="M150,48 C154,100 150,160 142,214" fill="none" strokeWidth={4} opacity={.7} />
          <path d="M210,78 C214,124 208,170 196,218" fill="none" strokeWidth={4} opacity={.7} />
          <path d="M84,238 C130,258 190,258 238,250" fill="none" strokeWidth={4} opacity={.55} />
          <g stroke="none" clipPath="url(#pcSil)">
            <rect x={-120} y={-320} width={420} height={860} fill="url(#pcShade)" />
            <ellipse cx={-10} cy={-120} rx={120} ry={260} fill="#fff4e6" opacity={.22} style={{ filter: 'blur(20px)' }} />
            <ellipse cx={170} cy={150} rx={120} ry={140} fill="#6a2e18" opacity={.25} style={{ filter: 'blur(24px)' }} />
            <path d="M-50,510 C-60,420 -75,330 -66,250 C-72,190 -40,110 0,80 L0,-250 C0,-300 84,-300 84,-250 L84,40 C96,10 136,14 150,44 C170,30 204,40 210,74 C232,70 256,92 252,128 C268,150 262,210 240,260 C236,330 232,420 220,510 Z" fill="none" stroke="#9fb4ff" strokeWidth={26} opacity={.35} transform="translate(-14,0)" style={{ filter: 'blur(8px)' }} />
            <rect x={-120} y={420} width={420} height={120} fill="#3a1a10" opacity={.35} style={{ filter: 'blur(18px)' }} />
          </g>
          {/* ноготь */}
          <path d="M18,-246 C18,-282 66,-282 66,-246 L66,-200 C52,-192 32,-192 18,-200 Z" fill="#f6d8c8" strokeWidth={4} />
          {/* складки на суставах */}
          {[-110, -30].map((y) => <g key={y}><path d={`M22,${y} q20,8 40,0`} fill="none" strokeWidth={3} opacity={.6} /><path d={`M28,${y + 10} q14,5 28,0`} fill="none" strokeWidth={3} opacity={.45} /></g>)}
        </g>
        {/* «рана» сбоку у кончика */}
        <path d={`M4,-176 L${lerp(4, 34, cut)},-186`} stroke="#d2202e" strokeWidth={5} strokeLinecap="round" />
        {drop > 0 && <ellipse cx={14} cy={-174 + drop * 14} rx={3 + drop * 2} ry={4 + drop * 3} fill="#d2202e" />}
        {/* пластырь */}
        {band > 0 && <g transform={`translate(42,-180) scale(${band * .72}) rotate(-4)`}>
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
