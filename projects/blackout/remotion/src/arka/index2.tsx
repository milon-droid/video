// Показ инструментов: npx remotion still src/arka/index2.tsx Tuly out.jpg --frame=N
import React from 'react'; import { Composition, registerRoot, useCurrentFrame } from 'remotion'; import '../fonts'; import { TULY } from './tuly';
const K = Object.keys(TULY); const C0 = () => { const C = TULY[K[useCurrentFrame()]]; return <C />; }; registerRoot(() => <Composition id="Tuly" component={C0} durationInFrames={K.length} fps={30} width={1296} height={768} />);
