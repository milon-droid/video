// Раскадровка новой арки (вход отдельный): npx remotion still src/arka/index.tsx Arka out.jpg --frame=N
import React from 'react'; import { Composition, registerRoot, useCurrentFrame } from 'remotion'; import '../fonts'; import { DOROGA } from './doroga'; import { GOROD } from './gorod';
const ALL = { ...DOROGA, ...GOROD }; const K = Object.keys(ALL); const Arka = () => { const C = (ALL as any)[K[useCurrentFrame()]]; return <C />; };
registerRoot(() => <Composition id="Arka" component={Arka} durationInFrames={K.length} fps={30} width={1080} height={1920} />);
