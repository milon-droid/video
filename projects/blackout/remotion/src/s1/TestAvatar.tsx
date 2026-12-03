import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../fonts';
import { ToyShow } from './tv';
// проверка внешности: Аружан крупно + аватар + диктор для сравнения
export const AvatarTest: React.FC = () => (<AbsoluteFill style={{ background: '#333' }}><svg width={1200} height={900}>
  <g transform="translate(60,70)"><ToyShow t={1.3} /></g>
</svg></AbsoluteFill>);
