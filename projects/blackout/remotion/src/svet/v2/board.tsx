// вход для scripts/kadr.mjs: K1…K8
import React from 'react'; import { Composition, registerRoot, useCurrentFrame } from 'remotion'; import { KADRY } from './kadry';
const Board: React.FC<{ id: string }> = ({ id }) => { const f = useCurrentFrame(), C = KADRY[id]; return <C t={f / 30 + 1} />; };
registerRoot(() => <>{Object.keys(KADRY).map(id => <Composition key={id} id={id} component={() => <Board id={id} />} width={1080} height={1920} fps={30} durationInFrames={90} />)}</>);
