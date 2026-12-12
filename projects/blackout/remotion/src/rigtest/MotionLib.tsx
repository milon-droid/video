// Витрина библиотеки движений (char/motion.ts): все клипы сеткой на героях сериала, по кругу. Композиции MotionLib / MotionLib-720.
// Параметры: ?yaw — ракурс. Лист кадров: SCALE=.5 node scripts/still.mjs MotionLib <dir> 0.5 1.5 2.5
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { RigDefs, Person, LOOKS, Who } from '../s1/rig';
import { MOTIONS, motion, motionDur } from '../char/motion';
import LIB from '../char/motions.json';

const WHO: Who[] = ['dias', 'aru', 'beka', 'alik', 'diasK', 'aruK'];
const COLS = 4, CW = 270, CH = 272;
export const MOTIONLIB_FRAMES = 30 * 8;
export const MotionLib: React.FC<{ yaw?: number; only?: string[] }> = ({ yaw = 25, only }) => {
  const f = useCurrentFrame(); const t = f / 30; const list = only ? MOTIONS.filter(m => only.includes(m)) : MOTIONS;
  return (<AbsoluteFill style={{ background: '#EFE8DF' }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%"><RigDefs />
      {list.map((name, i) => { const who = WHO[i % WHO.length]; const cx = (i % COLS) * CW + CW / 2, cy = Math.floor(i / COLS) * CH;
        const d = motionDur(name); const loc = (LIB.clips as any)[name].loop ? t : t % (d + .6);
        const m = motion(name, loc, { yaw, sw: LOOKS[who].sw, inPlace: true });
        return (<g key={name}>
          <rect x={cx - CW / 2 + 3} y={cy + 3} width={CW - 6} height={CH - 6} rx={10} fill="#F6F1EA" />
          <line x1={cx - CW / 2 + 12} x2={cx + CW / 2 - 12} y1={cy + 236} y2={cy + 236} stroke="#CDB89D" strokeWidth={3} />
          <Person who={who} x={cx} y={cy + 236 - 1022 * .2} s={.2} t={t} {...m.person} expr={m.expr} />
          <text x={cx - CW / 2 + 12} y={cy + 262} fontFamily="Inter" fontSize={17} fill="#3a2a22">{name} · {(LIB.clips as any)[name].ru}</text>
        </g>); })}
    </svg></AbsoluteFill>);
};
