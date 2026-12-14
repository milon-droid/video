import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import '../../fonts';
import { RigDefs, Person, Who } from '../../s1/rig';
// сравнение голов героев (Нурсултан ≠ Бека)
export const Heads: React.FC = () => { const t = useCurrentFrame() / 30; const W: Who[] = ['alish', 'beka', 'dias', 'alik'];
  return <AbsoluteFill style={{ background: '#3a3e4a' }}><svg viewBox="0 0 1080 1920" width="100%" height="100%"><RigDefs />
    {W.map((w, i) => <Person key={w} who={w} x={270 + (i % 2) * 540} y={180 + Math.floor(i / 2) * 900} s={.62} t={t} expr="neutral" L={{ dark: .2 }} />)}
    <Person who="nurK" x={540} y={1500} s={.4} t={t} L={{ dark: .2 }} /></svg></AbsoluteFill>; };
