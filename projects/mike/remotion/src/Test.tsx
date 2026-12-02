import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Mike } from './Mike';
export const Test: React.FC = () => { const t = useCurrentFrame() / 30;
  return <AbsoluteFill style={{ background: '#6a7f8f' }}><svg width={1080} height={1920}>
    <g transform="translate(300,700) scale(.8)"><Mike id="a" t={t} /></g>
    <g transform="translate(780,700) scale(.8)"><Mike id="b" t={t} walk={t * 9 + 1} flap={.6} /></g>
    <g transform="translate(300,1300) scale(.8)"><Mike id="c" t={t} head /></g>
    <g transform="translate(780,1300) scale(.8)"><Mike id="d" t={t} peck={.8} fat={1} hat={1} /></g>
    <g transform="translate(540,1850) scale(.6)"><Mike id="e" t={t} head coat="brown" walk={2} /></g>
  </svg></AbsoluteFill>; };
