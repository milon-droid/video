import React from 'react';
import {Audio, Composition, staticFile} from 'remotion';
import TL from './timeline.json';
import {V1} from './V1'; import {V2} from './V2'; import {V3} from './V3'; import {V4} from './V4'; import {V5} from './V5'; import {V6} from './V6';
import {G1, G2, G3m, G4, G5, G6} from './G';
const C: Partial<Record<keyof typeof TL, React.FC>> = {f1: V1, f2: V2, f3: V3, f4: V4, f5: V5, f6: V6, g1: G1, g2: G2, g3: G3m, g4: G4, g5: G5, g6: G6};
const W = Object.entries(C).map(([id, X]) => ({id, F: () => <><X /><Audio src={staticFile(`mix/${id}.wav`)} /></>}));
export const Root: React.FC = () => <>{W.map(({id, F}) => <Composition key={id} id={id} component={F} durationInFrames={Math.round(TL[id as keyof typeof TL].dur * 30)} fps={30} width={720} height={1280} />)}</>;
