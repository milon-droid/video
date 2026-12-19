// с.2: общий холст плана (как s1/common) + «говорит ли персонаж» по таймлайну серии 2
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { RigDefs } from '../s1/rig';
import { talking } from './timeline.mjs';
import { CarDefs } from './kit';
export const Frame2: React.FC<{ children: React.ReactNode; bg?: string; rim?: string; id?: string }> = ({ children, bg = '#000', rim, id = 'f2' }) => (<AbsoluteFill style={{ background: bg }}>
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
    <RigDefs rim={rim || '#8fc8ff'} /><RigDefs id="rimCold" rim="#8fc8ff" /><RigDefs id="rimWarm" rim="#ffd9a0" /><RigDefs id="rimCU" rim="#a8c8e8" thin /><CarDefs id={id} />
    {children}</svg></AbsoluteFill>);
export const tk = (who: string, T: number) => talking(who, T);
export type ShotP = { t: number; T: number; dur: number };
