import React from 'react'; import { Composition } from 'remotion';
import { Probe } from './Probe';
import { Wide } from './Wide';
import { S1_FRAMES } from '../s1/S1'; import { S2_FRAMES } from '../s2/S2';
export const WideRoot: React.FC = () => <>
  <Composition id="P1" component={Probe} defaultProps={{ ep: 1 }} durationInFrames={S1_FRAMES} fps={30} width={3400} height={1920} />
  <Composition id="P2" component={Probe} defaultProps={{ ep: 2 }} durationInFrames={S2_FRAMES} fps={30} width={3400} height={1920} />
  <Composition id="W1" component={Wide} defaultProps={{ ep: 1 }} durationInFrames={S1_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="W2" component={Wide} defaultProps={{ ep: 2 }} durationInFrames={S2_FRAMES} fps={30} width={1920} height={1080} />
</>;
