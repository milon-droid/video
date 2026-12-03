import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Person, RigDefs, Phone, PhoneGlow } from './rig';
export const S1Test: React.FC = () => { const t = useCurrentFrame() / 30;
  return (<AbsoluteFill style={{ background: 'linear-gradient(#5a3a2a,#2a1a18)' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <RigDefs /><RigDefs id="rimCold" rim="#8fc8ff" />
    <Person who="dias" x={280} y={260} s={.8} t={t} expr="smile" talk arms={[{ hand: [-40, 420], grip: 'phone', item: <Phone /> }, { hand: [60, 440] }]} />
    <Person who="beka" x={800} y={260} s={.8} t={t} expr="grin" hx={-.4} />
    <rect x={0} y={960} width={1080} height={960} fill="#05070d" />
    <Person who="alik" x={280} y={1240} s={.8} t={t} expr="worried" hx={.3} L={{ dark: 1 }} rimId="rimCold" />
    <Person who="anchor" x={800} y={1240} s={.8} t={t} expr="neutral" talk L={{ tv: .5 }} />
    <PhoneGlow x={280} y={1560} />
  </svg></AbsoluteFill>); };
