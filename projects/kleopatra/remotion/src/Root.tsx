import React from 'react';
import { Composition } from 'remotion';
import { DUR, Video } from './Video';
import { Test } from './Test';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Cleopatra" component={Video} durationInFrames={DUR} fps={30} width={1080} height={1920} />
    <Composition id="Test" component={Test} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
