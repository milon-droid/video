// варианты наушников Тома на шее (2026-12-18, выбор автора) — только для превью
import React from 'react';
import { useCurrentFrame, AbsoluteFill } from 'remotion';
import { Fig } from './flat/street';
import { ease, lerp } from './kit';
const HP = <g transform="scale(.9)"><path d="M-60,0 Q-64,-80 0,-84 Q64,-80 60,0" fill="none" stroke="#1A1A1E" strokeWidth={12} />{[-1, 1].map(sx => <g key={sx}><ellipse cx={sx * 60} cy={10} rx={26} ry={34} fill="#0e0e12" stroke="#b8bcc6" strokeWidth={4} /><ellipse cx={sx * 60} cy={10} rx={16} ry={22} fill="#1c1c22" /></g>)}</g>;
const mk = (sty: string) => () => { const f = useCurrentFrame(); const t = f / 30; const n = ease(t, .1, .7);
  const hand: [number, number] = sty === 'D' ? [lerp(lerp(150, 172, ease(t, 0, .1)), 120, n), lerp(lerp(420, 20, ease(t, 0, .1)), 330, n)] : [lerp(lerp(150, 172, ease(t, 0, .1)), 150, n), lerp(lerp(420, 20, ease(t, 0, .1)), 230, n) + ease(t, .8, 1.0) * 190];
  return <AbsoluteFill style={{ background: '#5a3820' }}><svg width={1080} height={1920}>
    <g><Fig who="tom" x={560} y={3200} s={2.3} t={t} seed={12} dark={.15} expr="focus" look={[.7, 0]} hx={.25} bs={{ phonesNeck: n, phonesStyle: sty }}
      arms={[undefined, { hand, pose: 'fist', view: 'back', hint: [.35, 1], item: sty === 'D' && n > .2 ? HP : undefined }]} /></g>
    <text x={40} y={1860} fontFamily="Int" fontWeight={900} fontSize={70} fill="#fff">Вариант {sty === 'D' ? 'В' : sty === 'B' ? 'Б' : 'А'}</text></svg></AbsoluteFill>; };
export const PhA = mk('A'), PhB = mk('B'), PhD = mk('D');
