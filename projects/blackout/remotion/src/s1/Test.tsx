import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Person, RigDefs, Phone, PhoneGlow } from './rig';
export const S1Test: React.FC = () => { const t = useCurrentFrame() / 30;
  return (<AbsoluteFill style={{ background: 'linear-gradient(#6a4a36,#2a1a18)' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <RigDefs /><RigDefs id="rimCold" rim="#8fc8ff" />
    <Person who="dias" x={160} y={130} s={.7} t={t} expr="smile" arms={[{ hand: [-40, 420], grip: 'phone', item: <Phone /> }, { hand: [60, 440], grip: 'hold' }]} />
    <Person who="beka" x={420} y={130} s={.7} t={t} expr="grin" hx={-.3} />
    <Person who="alik" x={680} y={130} s={.7} t={t} expr="focus" hx={.3} />
    <Person who="anchor" x={930} y={130} s={.7} t={t} talk />
    <rect x={0} y={960} width={1080} height={960} fill="#05070d" />
    <Person who="dias" x={200} y={1100} s={.7} t={t} expr="worried" L={{ dark: 1 }} rimId="rimCold" outfit="jacket" glare="url(#gg)" />
    <Person who="beka" x={540} y={1100} s={.7} t={t} expr="shock" L={{ dark: 1 }} rimId="rimCold" />
    <Person who="alik" x={860} y={1180} s={.7} t={t} expr="sad" L={{ dark: .6, tv: 1 }} rimId="rimCold" pose="sit" />
    <PhoneGlow x={540} y={1500} />
  </svg></AbsoluteFill>); };
