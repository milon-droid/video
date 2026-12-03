import React from 'react';
import { AbsoluteFill, Composition } from 'remotion';
import { HOOK_DUR, Hook } from './Video';
import { FULL_DUR, Full } from './Full';
const Full720: React.FC = () => <AbsoluteFill style={{ overflow: 'hidden' }}><div style={{ width: 1080, height: 1920, transform: 'scale(0.6666667)', transformOrigin: '0 0', position: 'absolute' }}><Full /></div></AbsoluteFill>;
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Full" component={Full} durationInFrames={FULL_DUR} fps={30} width={1080} height={1920} />
    <Composition id="Full720" component={Full720} durationInFrames={FULL_DUR} fps={30} width={720} height={1280} />
    <Composition id="Hook" component={Hook} durationInFrames={HOOK_DUR} fps={30} width={1080} height={1920} />
  </>
);
