import React from 'react';
import { Composition } from 'remotion';
import { DUR, Video, Video720 } from './Video';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Clones" component={Video} durationInFrames={DUR} fps={30} width={1080} height={1920} />
    <Composition id="Clones720" component={Video720} durationInFrames={DUR} fps={30} width={720} height={1280} />
  </>
);
