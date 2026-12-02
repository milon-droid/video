import React from 'react';
import { Composition } from 'remotion';
import { HOOK_DUR, Hook } from './Video';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Hook" component={Hook} durationInFrames={HOOK_DUR} fps={30} width={1080} height={1920} />
  </>
);
