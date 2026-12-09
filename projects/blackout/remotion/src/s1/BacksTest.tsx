// проверка «вид сзади» тем же ригом серии: сверху — спереди/сзади при свете, снизу — сзади в темноте
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Person } from './rig';
import { Frame } from './common';
const W = ['dias', 'alik', 'beka'] as const;
export const BacksTest: React.FC = () => (<AbsoluteFill><Frame bg="#e9e6e0" rim="#9fc8ff">
  <rect y={980} width={1080} height={940} fill="#1a1418" />
  {W.map((w, i) => <React.Fragment key={w}>
    <Person who={w} x={110 + i * 360} y={120} s={.42} t={0} />
    <Person who={w} x={250 + i * 360} y={120} s={.42} t={0} backView />
    <Person who={w} x={180 + i * 360} y={1080} s={.6} t={0} backView L={{ dark: .8 }} rimId="rimCold" />
  </React.Fragment>)}
</Frame></AbsoluteFill>);
