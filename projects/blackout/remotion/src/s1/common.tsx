// общий холст плана: SVG 1080×1920 + определения света героев
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { RigDefs } from './rig';
import { talking } from './timeline.mjs';
export const Frame: React.FC<{ children: React.ReactNode; bg?: string; rim?: string }> = ({ children, bg = '#000', rim }) => (<AbsoluteFill style={{ background: bg }}>
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
    <RigDefs rim={rim || '#ffe2b0'} /><RigDefs id="rimCold" rim="#8fc8ff" />
    <defs><linearGradient id="glassGlare" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff4a4a" stopOpacity=".5" /><stop offset=".6" stopColor="#ff8a8a" stopOpacity=".15" /><stop offset="1" stopColor="#fff" stopOpacity=".05" /></linearGradient>
      <linearGradient id="glassBlue" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#9fd4ff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity=".05" /></linearGradient></defs>
    {children}</svg></AbsoluteFill>);
export const tk = (who: string, T: number) => talking(who, T);
export type ShotP = { t: number; T: number; dur: number };
