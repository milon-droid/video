// Отдельный вход для проб: npx remotion still src/lib7/index.tsx Lib7w out.jpg --frame=N (в сборку серий не входит)
import React from 'react'; import { Composition, registerRoot } from 'remotion'; import '../fonts'; import { Lib7a, Lib7w } from './lib7';
registerRoot(() => <><Composition id="Lib7a" component={Lib7a} durationInFrames={9} fps={30} width={1080} height={1920} /><Composition id="Lib7w" component={Lib7w} durationInFrames={18} fps={30} width={1620} height={960} /></>);
