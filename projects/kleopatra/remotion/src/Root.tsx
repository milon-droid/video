import React from 'react';
import { Composition } from 'remotion';
import { DUR, Video } from './Video';
import { Test } from './Test';
import { DUR2, Video2 } from './Video2';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Cleopatra" component={Video} durationInFrames={DUR} fps={30} width={1080} height={1920} />
    <Composition id="TimeFacts" component={Video2} durationInFrames={DUR2} fps={30} width={1080} height={1920} />
    <Composition id="Test" component={Test} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
