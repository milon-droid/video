// вход киношных кадров KN: NN-<имя> (1080) и NN-<имя>-720
import React from 'react'; import { AbsoluteFill, Composition, registerRoot } from 'remotion'; import { DN, N, mkN } from './KN';
const Sm = (C: React.FC): React.FC => () => <AbsoluteFill><div style={{ width: 1080, height: 1920, transform: 'scale(.66666667)', transformOrigin: '0 0', position: 'absolute' }}><C /></div></AbsoluteFill>;
registerRoot(() => <>{Object.keys(N).map(k => { const C = mkN(k), d = Math.round(DN * 30); return <React.Fragment key={k}><Composition id={'N-' + k} component={C} width={1080} height={1920} fps={30} durationInFrames={d} /><Composition id={'N-' + k + '-720'} component={Sm(C)} width={720} height={1280} fps={30} durationInFrames={d} /></React.Fragment>; })}</>);
