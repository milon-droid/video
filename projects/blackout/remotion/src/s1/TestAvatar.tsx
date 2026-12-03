import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../fonts';
import { AruAvatar, Person } from './rig';
// проверка внешности: Аружан (аватар + в рост) рядом с диктором
export const AvatarTest: React.FC = () => (<AbsoluteFill style={{ background: '#333' }}><svg width={1200} height={900}>
  <g transform="translate(150,150)"><AruAvatar r={120} ring="#ff6a8a" /></g>
  <Person who="aru" x={500} y={300} s={.9} t={1} expr="smile" /><Person who="anchor" x={900} y={300} s={.9} t={1} expr="neutral" />
</svg></AbsoluteFill>);
