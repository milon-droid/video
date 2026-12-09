// проба с.2: Алишер, водитель, шаг; улица
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { RigDefs, Person } from '../s1/rig';
import { walkRig, walkArms } from './kit';
import { StreetSet } from './sets2';
export const Chars2: React.FC = () => { const t = useCurrentFrame() / 30;
  return (<AbsoluteFill style={{ background: '#1a2238' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><RigDefs rim="#8fc8ff" /><RigDefs id="rimCold" rim="#8fc8ff" />
    <Person who="alish" x={200} y={200} s={.6} t={t} expr="worried" L={{ dark: .4 }} arms={[{ hand: [-90, 500], pose: 'relaxed' }, { hand: [70, 330], pose: 'phone_grip', item: 'phone' }]} />
    <Person who="alish" x={540} y={200} s={.6} t={t} backView L={{ dark: .4 }} />
    <Person who="drv" x={880} y={200} s={.6} t={t} expr="shock" L={{ dark: .4 }} />
    {[0, .25, .5, .75].map((ph, i) => <Person key={i} who={(['dias', 'beka', 'alik', 'alish'] as const)[i]} outfit={i === 0 ? 'jacket' : undefined} x={150 + i * 260} y={1000} s={.5} t={t} rig={walkRig(ph, 110, 1.9, 0)} arms={walkArms(ph, 110, 1.9, 0, i === 1 ? 1 : 0)} L={{ dark: .5 }} expr="worried" />)}
  </svg></AbsoluteFill>); };
import { Car, CarDefs, HeadBeam, Walker, InWorld } from './kit';
import { TruckFront } from './sets2';
export const Street2: React.FC = () => { const t = useCurrentFrame() / 30; const c = { x: 0, y: -170, z: -600, f: 900, cy: 1060, slope: .045, sz: 2500 };
  return (<AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><RigDefs id="rimCold" rim="#8fc8ff" /><CarDefs id="st" />
    <StreetSet c={c} t={t} id="st" zx={4200}>
      <TruckFront c={c} X={200} Z={9000} t={t} id="st" />
      <HeadBeam c={c} X={-300} Z={5200} id="st" /><Car c={c} X={-300} Z={5200} col="#5a6a8a" t={t} id="st" />
      <Car c={c} X={380} Z={3000} col="#8a2a2a" front={false} t={t} id="st" />
      {Array.from({ length: 18 }, (_, i) => <Walker key={i} c={c} X={(hash(i) > .5 ? 1 : -1) * (760 + hash(i + 4) * 300)} Z={1500 + hash(i + 2) * 7000} t={t} seed={i} />)}
      <InWorld c={c} who="beka" X={-250} Z={700} t={t} walk={1} phone={1} back />
      <InWorld c={c} who="alik" X={60} Z={600} t={t} walk={1} ph={.5} back />
    </StreetSet></svg></AbsoluteFill>); };
import { hash } from './kit';
