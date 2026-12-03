import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../fonts';
import { AruAvatar, Person } from './rig';
// проверка внешности: Аружан крупно + аватар + диктор для сравнения
export const AvatarTest: React.FC = () => (<AbsoluteFill style={{ background: '#333' }}><svg width={1200} height={900}>
  <Person who="aru" x={300} y={330} s={1.1} t={1} expr="smile" look={[.1, .1]} seed={7} arms={[{ hand: [-90, 560], pose: 'relaxed' }, { hand: [90, 560], pose: 'relaxed' }]} />
  <g transform="translate(720,300)"><AruAvatar r={150} /></g>
  <Person who="anchor" x={1020} y={330} s={.7} t={1} expr="smile" seed={3} />
</svg></AbsoluteFill>);
