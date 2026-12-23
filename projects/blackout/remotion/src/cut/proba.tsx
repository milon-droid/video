// Проба: рисунок внутри готовой серии. node scripts/proba.mjs <папка> 1:B11:55.23:56.23:53.2:58.2 … (серия:рисунок:с:по:клип с:клип по)
import React from 'react'; import { Composition, registerRoot } from 'remotion'; import '../fonts';
import { S1, S1_FRAMES } from '../s1/S1'; import { S2, S2_FRAMES } from '../s2/S2'; import { Vst } from './plan';
const Pr: React.FC<{ ep: number; f: string; a: number; b: number }> = ({ ep, f, a, b }) => { const ins = <Vst f={f} a={a} b={b} />; return ep === 1 ? <S1 audio={false} ins={ins} /> : <S2 audio={false} ins={ins} />; };
registerRoot(() => <>{[1, 2].map(ep => <Composition key={ep} id={'P' + ep} component={Pr} durationInFrames={ep === 1 ? S1_FRAMES : S2_FRAMES} fps={30} width={720} height={1280} defaultProps={{ ep, f: 'K3A', a: 24, b: 25 }} />)}</>);
