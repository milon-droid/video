// Кадры «от фото и кино»: npx remotion still src/arka/index3.tsx K3 out.jpg --frame=N
import React from 'react'; import { Composition, registerRoot, useCurrentFrame } from 'remotion'; import '../fonts'; import { KADRY3, MP, MpV } from './kadry3';
const K = Object.keys(KADRY3); const C0 = () => { const C = KADRY3[K[useCurrentFrame()]]; return <C />; }; const C1 = () => { const C = MP[useCurrentFrame()]; return <C />; };
registerRoot(() => <><Composition id="K3" component={C0} durationInFrames={K.length} fps={30} width={1080} height={1920} /><Composition id="Mp" component={C1} durationInFrames={MP.length} fps={30} width={1296} height={768} /><Composition id="MpV" component={MpV} durationInFrames={330} fps={15} width={432} height={540} /></>);
