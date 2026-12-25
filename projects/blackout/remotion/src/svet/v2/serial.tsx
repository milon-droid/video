// чистые куски серий 1–2 (без субтитров) для подводки рубрики: npx remotion render src/svet/v2/serial.tsx S1c out --frames=a-b
import React from 'react'; import { AbsoluteFill, Composition, registerRoot } from 'remotion'; import { S1, S1_FRAMES } from '../../s1/S1'; import { S2, S2_FRAMES } from '../../s2/S2';
const css = <style>{`[data-box="capwrap"]{display:none!important}`}</style>;
registerRoot(() => <><Composition id="S1c" component={() => <AbsoluteFill><S1 audio={false} clean />{css}</AbsoluteFill>} width={720} height={1280} fps={30} durationInFrames={S1_FRAMES} /><Composition id="S2c" component={() => <AbsoluteFill><S2 audio={false} />{css}</AbsoluteFill>} width={720} height={1280} fps={30} durationInFrames={S2_FRAMES} /></>);
