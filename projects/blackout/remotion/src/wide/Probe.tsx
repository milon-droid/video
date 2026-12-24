// Проба: что нарисовано за краями вертикального кадра (жёлтые линии — прежние края; розовое — пусто)
import React from 'react'; import { AbsoluteFill, useCurrentFrame } from 'remotion'; import { Stage } from './Stage';
export const Probe: React.FC<{ ep: number }> = ({ ep }) => { useCurrentFrame(); return <AbsoluteFill style={{ background: '#f0f', overflow: 'hidden' }}>
  <div style={{ position: 'absolute', left: 1160, top: 0 }}><Stage ep={ep} /></div>{[1158, 2240].map(x => <div key={x} style={{ position: 'absolute', left: x, top: 0, width: 4, height: 1920, background: '#ff0' }} />)}</AbsoluteFill>; };
