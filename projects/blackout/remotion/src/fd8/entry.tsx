// вход: только филлер v8 и доп. кадры (быстрая сборка)
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { FD8, FD8_FRAMES as N, Ex } from './FD8';
import { EXTRA } from './shots';
registerRoot(() => <><Composition id="FD8-720" component={FD8} durationInFrames={N} fps={30} width={720} height={1280} /><Composition id="FD8" component={FD8} durationInFrames={N} fps={30} width={1080} height={1920} /><Composition id="FD8-clean" component={FD8} defaultProps={{ clean: true }} durationInFrames={N} fps={30} width={1080} height={1920} />{Object.keys(EXTRA).map(id => <Composition key={id} id={id} component={Ex} defaultProps={{ id }} durationInFrames={90} fps={30} width={1080} height={1920} />)}</>);
