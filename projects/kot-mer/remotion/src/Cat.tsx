// Кот Стаббс анфас (рыжий табби), объёмная светотень. Центр головы (0,0). turn −1..1 — поворот головы (2.5D-сдвиг черт).
import React from 'react';
import { clamp, lerp } from './lib';

type P = { id: string; t: number; turn?: number; lid?: number; look?: [number, number]; smirk?: number; suit?: boolean; tilt?: number; ear?: number; cone?: number; mouth?: number; lick?: number; coat?: 'orange' | 'grey'; kitten?: number };

export const Cat: React.FC<P> = ({ id, t, turn = 0, lid = .38, look = [0, 0], smirk = .6, suit = true, tilt = 0, ear = 0, cone = 0, mouth = 0, lick = 0, coat = 'orange', kitten = 0 }) => {
  const C = coat === 'grey' ? ['#e9eef2', '#b9c2cc', '#8a95a3', '#5c6672', '#6b7684'] : ['#ffd08a', '#f3a24c', '#d37a2e', '#9c4f18', '#b8571d'];
  const g = (n: string) => `${id}-${n}`;
  const bt = (t + .9) % 4.1; const blink = bt < .16 ? Math.sin(bt / .16 * Math.PI) : 0;
  const L = clamp(Math.max(lid, blink));
  const fx = turn * 26; // сдвиг черт лица
  const breathe = Math.sin(t * 2.2) * 3;
  const eye = (m: number) => {
    const cx = m * (54 - kitten * 4) + fx * (m === Math.sign(turn) ? 1.25 : .8); const sc = 1 - Math.abs(turn) * .18 * (m === Math.sign(turn) ? 1 : -.6);
    return (
      <g transform={`translate(${cx},-8) scale(${sc * (1 + kitten * .35)},${1 + kitten * .35})`}>
        <clipPath id={g('e' + m)}><path d="M-36,2 C-26,-22 24,-24 36,-2 C26,20 -24,22 -36,2 Z" /></clipPath>
        <path d="M-40,2 C-28,-28 28,-30 40,-2 C28,24 -28,26 -40,2 Z" fill="#7a3a14" opacity={.5} />
        <g clipPath={`url(#${g('e' + m)})`}>
          <rect x={-40} y={-30} width={80} height={60} fill={`url(#${g('iris')})`} />
          <ellipse cx={look[0] * 10} cy={look[1] * 6} rx={7} ry={19} fill="#140c06" />
          <ellipse cx={-10 + look[0] * 8} cy={-9} rx={6} ry={4.5} fill="#fff" opacity={.9} />
          <circle cx={9 + look[0] * 8} cy={6} r={2.4} fill="#fff" opacity={.6} />
          {/* веко */}
          <rect x={-42} y={-32} width={84} height={6 + 52 * L} fill={`url(#${g('fur')})`} />
          <path d={`M-38,${-26 + 52 * L} Q0,${-20 + 52 * L + 6 * L} 38,${-26 + 52 * L}`} stroke="#5a2a0e" strokeWidth={3.5} fill="none" />
          <rect x={-42} y={-32} width={84} height={6 + 52 * L} fill="#000" opacity={.08} />
        </g>
        <path d="M-36,2 C-26,-22 24,-24 36,-2" stroke="#3a1a08" strokeWidth={3} fill="none" opacity={.7} />
      </g>
    );
  };
  return (
    <g>
      <defs>
        <radialGradient id={g('fur')} gradientUnits="userSpaceOnUse" cx={-60} cy={-90} r={330}>
          <stop offset="0" stopColor={C[0]} /><stop offset=".35" stopColor={C[1]} /><stop offset=".75" stopColor={C[2]} /><stop offset="1" stopColor={C[3]} />
        </radialGradient>
        <radialGradient id={g('body')} gradientUnits="userSpaceOnUse" cx={-60} cy={140} r={360}>
          <stop offset="0" stopColor={C[1]} /><stop offset=".6" stopColor={C[2]} /><stop offset="1" stopColor={C[3]} />
        </radialGradient>
        <radialGradient id={g('iris')} cx=".45" cy=".4" r=".7"><stop offset="0" stopColor="#f4f08a" /><stop offset=".55" stopColor="#b7c83c" /><stop offset="1" stopColor="#5d7a1e" /></radialGradient>
        <radialGradient id={g('white')} cx=".4" cy=".3" r=".8"><stop offset="0" stopColor="#ffffff" /><stop offset=".7" stopColor="#fbeedd" /><stop offset="1" stopColor="#e2c9aa" /></radialGradient>
        <linearGradient id={g('rim')} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfe6ff" /><stop offset=".35" stopColor="#bfe6ff" stopOpacity="0" /></linearGradient>
        <clipPath id={g('hc')}><path d={HEAD} /></clipPath>
      </defs>
      {/* тело */}
      <g transform={`translate(0,${breathe * .3})`}>
        <path d="M-120,110 C-170,170 -190,330 -170,460 L170,460 C190,330 170,170 120,110 C60,90 -60,90 -120,110 Z" fill={`url(#${g('body')})`} />
        <path d="M-60,110 C-80,200 -70,330 -40,460 L40,460 C70,330 80,200 60,110 Z" fill={`url(#${g('white')})`} />
        {suit && <>
          <path d="M-125,112 C-175,175 -195,330 -175,460 L-40,460 C-70,330 -78,220 -46,118 Z" fill="#23262e" />
          <path d="M125,112 C175,175 195,330 175,460 L40,460 C70,330 78,220 46,118 Z" fill="#1c1f26" />
          <path d="M-46,118 L-20,230 L-70,175 Z" fill="#2f333d" /><path d="M46,118 L20,230 L70,175 Z" fill="#2a2e37" />
          <path d="M-130,140 C-150,170 -160,200 -150,230" stroke="#3a3f4a" strokeWidth={3} fill="none" />
          <rect x={-150} y={250} width={34} height={16} rx={4} fill="#f3ead2" transform="rotate(-8 -133 258)" />
          {/* галстук */}
          <path d="M-14,118 L14,118 L10,138 L-10,138 Z" fill="#b8202a" />
          <path d="M-10,138 L10,138 L22,250 L0,276 L-22,250 Z" fill="#d42a35" />
          <path d="M-4,150 L4,150 L10,240 L0,252 Z" fill="#ff6b74" opacity={.4} />
        </>}
      </g>
      {/* голова */}
      <g transform={`rotate(${tilt}) translate(0,${breathe})`}>
        {/* уши */}
        {[-1, 1].map((m) => { const fl = m < 0 ? ear : 0; return (
          <g key={m} transform={`translate(${m * 92 + fx * .5},-92) rotate(${m * (14 + fl * 30)})`}>
            <path d="M-46,30 C-40,-20 -20,-74 -4,-92 C10,-70 40,-20 46,30 Z" fill={`url(#${g('fur')})`} />
            <path d="M-28,24 C-24,-10 -12,-50 -3,-66 C8,-48 26,-10 28,24 Z" fill="#f2a6a0" />
            <path d="M-20,20 C-16,0 -10,-24 -4,-40" stroke="#fff3e2" strokeWidth={3} fill="none" opacity={.8} />
          </g>); })}
        <path d={HEAD} fill={`url(#${g('fur')})`} />
        <g clipPath={`url(#${g('hc')})`}>
          {/* «M» на лбу и полосы */}
          {[-1, 0, 1].map((k) => <path key={k} d={`M${k * 26 + fx * .9},-118 C${k * 22 + fx * .9},-96 ${k * 16 + fx * .9},-80 ${k * 14 + fx * .9},-62`} stroke={C[4]} strokeWidth={10 - Math.abs(k) * 2} strokeLinecap="round" fill="none" opacity={.75} />)}
          {[-1, 1].map((m) => [0, 1, 2].map((k) => <path key={m + '' + k} d={`M${m * (150 - k * 6)},${-20 + k * 26} Q${m * (120 - k * 4)},${-14 + k * 26} ${m * (102 - k * 4)},${-2 + k * 28}`} stroke={C[4]} strokeWidth={8} strokeLinecap="round" fill="none" opacity={.7} />))}
          <path d={HEAD} fill="none" stroke={`url(#${g('rim')})`} strokeWidth={22} style={{ filter: 'blur(5px)' }} />
          <ellipse cx={0} cy={120} rx={160} ry={50} fill="#7a3a10" opacity={.35} style={{ filter: 'blur(14px)' }} />
        </g>
        {eye(-1)}{eye(1)}
        {/* морда */}
        <g transform={`translate(${fx * 1.1},0)`}>
          <ellipse cx={-26} cy={52} rx={36} ry={28} fill={`url(#${g('white')})`} /><ellipse cx={26} cy={52} rx={36} ry={28} fill={`url(#${g('white')})`} />
          <ellipse cx={0} cy={80} rx={26} ry={16} fill={`url(#${g('white')})`} />
          {[-1, 1].map((m) => [0, 1, 2].map((k) => <circle key={m + '' + k} cx={m * (22 + k * 9)} cy={46 + k * 7 - (k === 1 ? 4 : 0)} r={2.2} fill="#c79a74" />))}
          <path d="M-14,26 C-14,18 14,18 14,26 C14,34 4,40 0,42 C-4,40 -14,34 -14,26 Z" fill="#e8858c" />
          <ellipse cx={-4} cy={25} rx={5} ry={3} fill="#ffc2c6" />
          <path d={`M0,42 L0,52 M0,52 C-6,${60 + mouth * 6} -16,${60 - smirk * 2} -24,${54 - smirk * 0} M0,52 C6,${60 - smirk * 4} 16,${56 - smirk * 10} 26,${46 - smirk * 12}`} stroke="#5a2a14" strokeWidth={3.5} strokeLinecap="round" fill="none" />
          {mouth > 0 && <path d={`M-14,60 Q0,${60 + 30 * mouth} 14,60 Z`} fill="#7a2030" />}
          {/* усы */}
          {[-1, 1].map((m) => [0, 1, 2].map((k) => { const sw = Math.sin(t * 2 + k + m) * 3; return <path key={m + 'w' + k} d={`M${m * 44},${48 + k * 8} Q${m * 110},${36 + k * 14 + sw} ${m * 180},${30 + k * 22 + sw}`} stroke="#fffaf0" strokeWidth={2.2} fill="none" opacity={.85} />; }))}
        </g>
        {/* лижет лапу */}
        {lick > 0 && <g>
          <ellipse cx={8 + fx} cy={74} rx={10} ry={14 + 6 * Math.abs(Math.sin(t * 14))} fill="#e8707e" />
          <g transform={`translate(${70 - 30 * lick},${300 - 230 * lick}) rotate(${-30 * lick})`}>
            <path d="M-36,120 C-44,40 -40,-10 -30,-30 C-10,-52 22,-50 34,-28 C44,-6 40,60 36,120 Z" fill={`url(#${g('fur')})`} />
            <ellipse cx={0} cy={-30} rx={36} ry={26} fill="#fff3e2" />
            {[-14, 0, 14].map((x) => <ellipse key={x} cx={x} cy={-44} rx={7} ry={6} fill="#e8a0a4" />)}<ellipse cx={0} cy={-22} rx={13} ry={10} fill="#e8a0a4" />
          </g></g>}
        {/* конус ветклиники */}
        {cone > 0 && <g opacity={cone}><path d="M-110,90 L-230,-200 L230,-200 L110,90 Z" fill="#e8f2f8" opacity={.55} stroke="#9fc3da" strokeWidth={5} /><path d="M-110,90 L110,90" stroke="#9fc3da" strokeWidth={10} /></g>}
      </g>
    </g>
  );
};

const HEAD = 'M-150,10 C-160,-60 -120,-128 -40,-140 C0,-146 40,-144 70,-136 C130,-120 162,-60 152,10 C168,30 170,58 150,70 C140,96 120,112 90,120 C40,134 -40,134 -90,120 C-122,112 -142,96 -150,70 C-170,58 -168,30 -150,10 Z';
export const catLerp = lerp;
