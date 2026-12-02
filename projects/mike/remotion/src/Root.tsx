import React from 'react';
import { AbsoluteFill, Composition } from 'remotion';
import { FULL_DUR, Full } from './Full';
import { Test } from './Test';
// 720p — отдельная композиция (scale 0.6667 даёт нецелую высоту); внутри всегда 1080×1920
const Full720: React.FC = () => <AbsoluteFill><div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, overflow: 'hidden', transform: 'scale(0.6666667)', transformOrigin: '0 0' }}><Full /></div></AbsoluteFill>;
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Full" component={Full} durationInFrames={FULL_DUR} fps={30} width={1080} height={1920} />
    <Composition id="Full-720" component={Full720} durationInFrames={FULL_DUR} fps={30} width={720} height={1280} />
    <Composition id="Test" component={Test} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
