import React from 'react';
import { Composition } from 'remotion';
import { HOOK_DUR, Hook } from './Video';
import { FULL_DUR, Full } from './Full';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Full" component={Full} durationInFrames={FULL_DUR} fps={30} width={1080} height={1920} />
    <Composition id="Hook" component={Hook} durationInFrames={HOOK_DUR} fps={30} width={1080} height={1920} />
  </>
);
