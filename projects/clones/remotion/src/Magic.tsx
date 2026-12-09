// Волшебные предметы и рисованные чернилами персонажи: Маховик времени, карта-«план мира» со следами, котёл, Спид, «мы».
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { C, cl, mix, pop, ramp, rnd } from './lib';

const INK = C.ink;

// Маховик времени: кольцо вращается вокруг вертикальной оси, песок пересыпается.
export const TimeTurner: React.FC<{ x: number; y: number; s?: number; spin: number; sand?: number }> = ({ x, y, s = 1, spin, sand = .5 }) => {
  const k = Math.cos(spin); const top = 1 - sand;
  return (
    <svg width={460 * s} height={640 * s} viewBox="0 0 460 640" style={{ position: 'absolute', left: x - 230 * s, top: y - 320 * s, overflow: 'visible', filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.5))' }}>
      <defs>
        <linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff0b8" /><stop offset=".35" stopColor="#c8902c" /><stop offset=".6" stopColor="#f6d77c" /><stop offset="1" stopColor="#6e460e" /></linearGradient>
        <radialGradient id="glow"><stop offset="0" stopColor="#ffe9a0" stopOpacity=".75" /><stop offset="1" stopColor="#ffe9a0" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx={230} cy={380} r={260} fill="url(#glow)" />
      {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={230} cy={14 + i * 22} rx={8} ry={12} fill="none" stroke="url(#tg)" strokeWidth={5} />)}
      <circle cx={230} cy={380} r={175} fill="none" stroke="url(#tg)" strokeWidth={26} />
      <circle cx={230} cy={380} r={175} fill="none" stroke="#5a3a0c" strokeWidth={2} strokeDasharray="4 18" />
      <ellipse cx={230} cy={380} rx={Math.max(4, Math.abs(k) * 140)} ry={140} fill="none" stroke="url(#tg)" strokeWidth={18} />
      <rect x={224} y={196} width={12} height={20} fill="url(#tg)" />
      {/* песочные часы */}
      <path d="M190 300 L270 300 L236 380 L270 460 L190 460 L224 380 Z" fill="rgba(220,240,255,.35)" stroke="#f6e3a6" strokeWidth={4} />
      <path d={`M${190 + top * 34} ${300 + top * 76} L${270 - top * 34} ${300 + top * 76} L232 378 L228 378 Z`} fill="#e9b949" />
      <path d={`M${190 + (1 - sand) * 0} 460 L270 460 L${270 - (1 - sand) * 30} ${460 - sand * 70} L${190 + (1 - sand) * 30} ${460 - sand * 70} Z`} fill="#e9b949" opacity={sand > .02 ? 1 : 0} />
      <line x1={230} y1={380} x2={230} y2={455} stroke="#e9b949" strokeWidth={3} />
      <rect x={176} y={290} width={108} height={14} rx={5} fill="url(#tg)" /><rect x={176} y={456} width={108} height={14} rx={5} fill="url(#tg)" />
    </svg>
  );
};

// Циферблат, стрелки бегут назад.
export const Clock: React.FC<{ x: number; y: number; r: number; t: number; opacity?: number }> = ({ x, y, r, t, opacity = 1 }) => (
  <svg width={r * 2} height={r * 2} style={{ position: 'absolute', left: x - r, top: y - r, opacity }}>
    <circle cx={r} cy={r} r={r - 6} fill="none" stroke={C.ink2} strokeWidth={6} opacity={.6} />
    <circle cx={r} cy={r} r={r - 34} fill="none" stroke={C.ink2} strokeWidth={2} opacity={.4} />
    {['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((n, i) => {
      const a = i / 12 * Math.PI * 2 - Math.PI / 2;
      return <text key={n} x={r + Math.cos(a) * (r - 70)} y={r + Math.sin(a) * (r - 70) + 16} textAnchor="middle" fontFamily="Fell" fontSize={r * .14} fill={C.ink2} opacity={.7}>{n}</text>;
    })}
    <line x1={r} y1={r} x2={r + Math.sin(-t * .05) * r * .45} y2={r - Math.cos(-t * .05) * r * .45} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
    <line x1={r} y1={r} x2={r + Math.sin(-t * .6) * r * .7} y2={r - Math.cos(-t * .6) * r * .7} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

// ---------- Карта: мир как поэтажный план замка ----------
type Room = { n: string; x: number; y: number; w: number; h: number };
export const ROOMS: Room[] = [
  { n: 'U.S.A.', x: 70, y: 330, w: 360, h: 330 },
  { n: 'CHINA', x: 570, y: 300, w: 440, h: 380 },
  { n: 'HOGWARTS', x: 70, y: 860, w: 330, h: 300 },
  { n: 'INDONESIA', x: 560, y: 960, w: 450, h: 220 },
  { n: 'JAPAN', x: 870, y: 760, w: 140, h: 150 },
  { n: 'MALAYSIA', x: 430, y: 870, w: 100, h: 160 },
];
export const MapPlan: React.FC<{ reveal?: number }> = ({ reveal = 1 }) => (
  <svg width={1080} height={1300} style={{ position: 'absolute', left: 0, top: 0, opacity: reveal }}>
    <g fill="none" stroke={INK} strokeLinecap="round">
      {ROOMS.map(r => (
        <g key={r.n}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} strokeWidth={6} strokeDasharray={`${r.w * .42} 46 ${r.w * 2} 0`} />
          <rect x={r.x + 12} y={r.y + 12} width={r.w - 24} height={r.h - 24} strokeWidth={2} opacity={.6} />
          {/* лестницы/колонны внутри */}
          {Array.from({ length: 5 }, (_, i) => <line key={i} x1={r.x + r.w - 70} y1={r.y + r.h - 20 - i * 12} x2={r.x + r.w - 22} y2={r.y + r.h - 20 - i * 12} strokeWidth={2} opacity={.5} />)}
        </g>
      ))}
      <path d="M20 700 H1060 M20 820 H1060 M455 260 V1240 M545 260 V1240" strokeWidth={4} opacity={.55} strokeDasharray="22 10" />
    </g>
    {ROOMS.map(r => <text key={r.n} x={r.x + r.w / 2} y={r.y + 56} textAnchor="middle" fontFamily="FellSC" fontSize={r.w < 200 ? 28 : 46} fill={INK} letterSpacing={3}>{r.n}</text>)}
    {/* роза ветров */}
    <g transform="translate(250 1200)" stroke={INK} fill="none" strokeWidth={3} opacity={.7}>
      <circle r={46} /><path d="M0 -70 L10 0 L0 70 L-10 0 Z M-70 0 L0 10 L70 0 L0 -10 Z" fill={C.ink2} fillOpacity={.3} />
    </g>
  </svg>
);

// След: шаги вдоль ломаной, «Darren Watkins Jr.» на голове следа.
export const Trail: React.FC<{ pts: [number, number][]; at: number; speed?: number; label?: string; dy?: number }> = ({ pts, at, speed = 1.3, label = 'Darren Watkins Jr.', dy = 0 }) => {
  const f = useCurrentFrame(); const t = f - at; if (t < 0) return null;
  const steps: { x: number; y: number; a: number; i: number }[] = [];
  let acc = 0, i = 0;
  for (let s = 0; s < pts.length - 1; s++) {
    const [x1, y1] = pts[s], [x2, y2] = pts[s + 1]; const L = Math.hypot(x2 - x1, y2 - y1); const a = Math.atan2(y2 - y1, x2 - x1);
    for (; acc < L; acc += 30) { const u = acc / L; const side = i % 2 ? 1 : -1; steps.push({ x: x1 + (x2 - x1) * u - Math.sin(a) * side * 9, y: y1 + (y2 - y1) * u + Math.cos(a) * side * 9, a, i }); i++; }
    acc -= L;
  }
  const shown = Math.min(steps.length, Math.floor(t * speed));
  const head = steps[Math.max(0, shown - 1)];
  return (
    <>
      <svg width={1080} height={1300} style={{ position: 'absolute', left: 0, top: dy }}>
        {steps.slice(0, shown).map(s => {
          const age = (shown - s.i) / speed; const o = cl(1.2 - age / 50, .25, 1);
          return <g key={s.i} transform={`translate(${s.x} ${s.y}) rotate(${s.a * 180 / Math.PI + 90})`} opacity={o}><ellipse cx={0} cy={-3} rx={6} ry={10} fill={INK} /><ellipse cx={0} cy={11} rx={5} ry={5} fill={INK} /></g>;
        })}
      </svg>
      {head && label && (
        <div style={{ position: 'absolute', left: head.x, top: head.y + dy - 62, transform: 'translateX(-50%)', background: '#f3e6c4', border: `3px solid ${INK}`, padding: '2px 14px', fontFamily: 'Fell', fontStyle: 'italic', fontSize: 38, color: INK, whiteSpace: 'nowrap', borderRadius: 6 }}>{label}</div>
      )}
    </>
  );
};

// Котёл с бурлящим зельем.
export const Cauldron: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = C.green }) => {
  const f = useCurrentFrame();
  return (
    <svg width={520 * s} height={520 * s} viewBox="0 0 520 520" style={{ position: 'absolute', left: x - 260 * s, top: y - 260 * s, overflow: 'visible' }}>
      {Array.from({ length: 12 }, (_, i) => {
        const ph = ((f * (1 + rnd(i) * .6) + rnd(i + 4) * 60) % 60) / 60; const bx = 150 + rnd(i + 1) * 220;
        return <circle key={i} cx={bx + Math.sin(ph * 6 + i) * 10} cy={190 - ph * 240} r={(8 + rnd(i + 2) * 16) * (1 - ph * .4)} fill={color} opacity={(1 - ph) * .8} stroke={INK} strokeWidth={2} />;
      })}
      <ellipse cx={260} cy={210} rx={200} ry={44} fill={color} stroke={INK} strokeWidth={6} />
      <ellipse cx={260} cy={204} rx={150} ry={24} fill="#9be38a" opacity={.5} />
      <path d="M60 215 Q40 470 260 480 Q480 470 460 215 Q260 270 60 215 Z" fill="#1d1712" stroke={INK} strokeWidth={6} />
      <path d="M110 300 Q130 420 250 440" stroke="#5d5249" strokeWidth={10} fill="none" strokeLinecap="round" opacity={.6} />
      <path d="M110 470 L80 515 M410 470 L440 515 M260 480 L260 515" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};

// ---------- Спид чернилами (по стримам: твисты на макушке, красная куртка с белым, крик) ----------
export const InkSpeed: React.FC<{ x: number; y: number; s?: number; pose?: 'yell' | 'run' | 'proud'; t?: number; flip?: boolean }> = ({ x, y, s = 1, pose = 'yell', t = 0, flip }) => {
  const run = pose === 'run'; const ph = t * .55;
  const legA = run ? Math.sin(ph) * 38 : 4, legB = run ? -Math.sin(ph) * 38 : -4;
  const armA = run ? -Math.sin(ph) * 50 : pose === 'proud' ? -150 : -20, armB = run ? Math.sin(ph) * 50 : pose === 'proud' ? 150 : 20;
  const bob = run ? Math.abs(Math.sin(ph)) * -12 : Math.sin(t * .2) * 3;
  const SK = '#8a5636', SKD = '#5e3620', JK = '#c3262c';
  const mouthO = pose === 'proud' ? .55 : .85 + .15 * Math.sin(t * .9);
  return (
    <svg width={400 * s} height={720 * s} viewBox="0 0 400 720" style={{ position: 'absolute', left: x - 200 * s, top: y - 720 * s, overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined }}>
      <g transform={`translate(0 ${bob})`} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
        {/* ноги */}
        {[legA, legB].map((a, i) => (
          <g key={i} transform={`rotate(${a} ${i ? 222 : 178} 470)`}>
            <path d={`M${i ? 200 : 152} 465 L${i ? 248 : 204} 465 L${i ? 244 : 200} 640 L${i ? 206 : 160} 640 Z`} fill="#2c3552" />
            <path d={`M${i ? 198 : 150} 640 L${i ? 256 : 212} 640 Q${i ? 266 : 222} 672 ${i ? 250 : 206} 676 L${i ? 192 : 146} 676 Z`} fill="#f4f1ea" />
          </g>
        ))}
        {/* руки сзади */}
        <g transform={`rotate(${armB} 282 300)`}><path d="M270 290 L304 296 L300 430 L268 428 Z" fill={JK} /><circle cx={285} cy={448} r={22} fill={SK} /></g>
        {/* торс: красная куртка с белыми плечами */}
        <path d="M120 285 Q200 262 280 285 L292 478 L108 478 Z" fill={JK} />
        <path d="M120 285 Q200 262 280 285 L284 330 Q200 306 116 330 Z" fill="#f2efe6" />
        <line x1={200} y1={300} x2={200} y2={476} strokeWidth={4} />
        <g transform={`rotate(${armA} 118 300)`}><path d="M96 296 L130 290 L132 428 L100 430 Z" fill={JK} /><circle cx={115} cy={448} r={22} fill={SK} /></g>
        {/* шея и голова */}
        <path d="M178 250 L222 250 L224 290 L176 290 Z" fill={SKD} />
        <ellipse cx={200} cy={188} rx={80} ry={98} fill={SK} />
        <ellipse cx={116} cy={196} rx={14} ry={22} fill={SK} /><ellipse cx={284} cy={196} rx={14} ry={22} fill={SK} />
        {/* волосы: выбритые бока + твисты на макушке */}
        <path d="M118 160 Q118 92 200 86 Q282 92 282 160 Q262 128 200 126 Q138 128 118 160 Z" fill="#2a1b12" strokeWidth={3} />
        {Array.from({ length: 13 }, (_, i) => {
          const hx = 128 + i * 12; const hh = 46 + rnd(i) * 26 - Math.abs(i - 6) * 3; const w = Math.sin(t * .3 + i) * 3;
          return <path key={i} d={`M${hx} 120 q${-6 + w} ${-hh / 2} ${4 + w} ${-hh} q8 ${hh / 2} 4 ${hh}`} fill="#140c07" strokeWidth={3} />;
        })}
        {/* брови, глаза: миндалевидные, без карикатуры */}
        <path d="M138 146 Q160 134 186 142" fill="none" strokeWidth={9} /><path d="M214 142 Q240 134 262 146" fill="none" strokeWidth={9} />
        <path d="M144 170 Q164 156 184 170 Q164 182 144 170 Z" fill="#fff" strokeWidth={3.5} /><path d="M216 170 Q236 156 256 170 Q236 182 216 170 Z" fill="#fff" strokeWidth={3.5} />
        <circle cx={165} cy={170} r={7} fill={INK} strokeWidth={0} /><circle cx={235} cy={170} r={7} fill={INK} strokeWidth={0} />
        <path d="M194 176 Q188 200 184 206 Q200 214 216 206 Q212 200 206 176" fill="none" strokeWidth={4} />
        <path d="M176 222 Q200 216 224 222" fill="none" stroke={SKD} strokeWidth={4} />
        {/* рот: крик, без «губ» — тёмный проём, верхние зубы */}
        <path d={`M164 230 Q200 ${226} 236 230 Q232 ${232 + 40 * mouthO} 200 ${236 + 42 * mouthO} Q168 ${232 + 40 * mouthO} 164 230 Z`} fill="#24100c" stroke={SKD} strokeWidth={4} />
        <path d="M170 232 Q200 228 230 232 L227 241 Q200 237 173 241 Z" fill="#f4efe6" strokeWidth={0} />
        <path d="M150 196 Q152 238 182 262 M250 196 Q248 238 218 262" fill="none" stroke={SKD} strokeWidth={3} opacity={.6} />
      </g>
    </svg>
  );
};

// «Мы»: человек в худи без сил на диване.
export const InkYou: React.FC<{ x: number; y: number; s?: number; t?: number }> = ({ x, y, s = 1, t = 0 }) => {
  const sag = Math.sin(t * .08) * 4;
  return (
    <svg width={460 * s} height={420 * s} viewBox="0 0 460 420" style={{ position: 'absolute', left: x - 230 * s, top: y - 420 * s, overflow: 'visible' }}>
      <g stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
        <path d="M20 250 Q20 180 80 180 L380 180 Q440 180 440 250 L440 360 L20 360 Z" fill="#8a5a3a" />
        <rect x={40} y={290} width={380} height={70} rx={14} fill="#a06c48" />
        <path d={`M150 300 Q160 ${200 + sag} 230 ${200 + sag} Q300 ${200 + sag} 310 300 Z`} fill="#7b8794" />
        <path d="M200 300 L180 380 M260 300 L300 380" strokeWidth={26} stroke="#46506a" />
        <path d="M180 380 L150 385 M300 380 L330 385" strokeWidth={18} />
        <g transform={`rotate(${-24 + sag} 232 200)`}>
          <circle cx={232} cy={160} r={48} fill="#c99a76" />
          <path d="M184 150 Q232 92 280 150 Q260 120 232 118 Q204 120 184 150 Z" fill="#3b2a1e" strokeWidth={3} />
          <path d="M210 160 L226 160 M240 160 L256 160" strokeWidth={5} />
          <path d="M222 184 Q232 180 242 184" fill="none" strokeWidth={4} />
        </g>
        <path d="M160 250 Q120 300 140 330 M300 250 Q340 300 330 330" strokeWidth={22} stroke="#7b8794" fill="none" />
      </g>
    </svg>
  );
};
