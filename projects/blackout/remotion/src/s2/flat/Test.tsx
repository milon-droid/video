import React from 'react';
import '../../fonts';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { RigDefs, Person } from '../../s1/rig';
import { AbayBack, RoadLayer, NearWalk, YardSet, ABAY } from './sets';
import { Layer, Crowd, Fig } from './street';
import * as Kz from './kzcities';
export const FlatTest: React.FC<{ k?: string }> = ({ k = 'abay' }) => { const t = useCurrentFrame() / 30; const cam = { x: t * 10 };
  if (k === 'lift') return <Kz.KzLift t={t} T={t} dur={13.4} />;
  return <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1920" width="100%" height="100%"><RigDefs />
    {k === 'abay' ? <g><AbayBack t={t} cam={cam} />
      <RoadLayer t={t} cam={cam} cars={[{ x0: -200, v: 220, lane: 4, col: '#d8d8dc' }, { x0: 900, v: -180, lane: 1, col: '#2a3e6a', kind: 'taxi' }, { x0: 300, v: 200, lane: 5, kind: 'suv', col: '#1e2028' }]} />
      <NearWalk t={t} cam={cam} stop={{ x: 560, broke: 0 }} sign={{ x: 40, kz: 'Абай даңғылы', ru: 'проспект Абая' }} />
      <Layer cam={cam} p={1}><Crowd y0={1360} y1={1560} n={10} t={t} s0={.2} s1={.26} /></Layer>
      <Layer cam={cam} p={1}><Fig who="dias" x={420} y={1780} s={.36} t={t} walk={1} outfit="jacket" /><Fig who="beka" x={600} y={1800} s={.36} t={t} walk={1} phone={1} /><Fig who="alik" x={240} y={1830} s={.37} t={t} walk={1} torch={1} /><Fig who="alish" x={800} y={1760} s={.35} t={t} walk={1} /></Layer>
    </g> : <YardSet t={t} cam={cam} />}
  </svg></AbsoluteFill>; };
