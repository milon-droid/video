import React from 'react';
import {Audio, Composition, staticFile} from 'remotion';
import {F1} from './F1Karymta'; import {F2} from './F2Mynnukte'; import {F3} from './F3Karta'; import {F4} from './F4Var'; import {F5} from './F5Tablo'; import {F6} from './F6Quiz';

export const LIST: [string, React.FC, number][] = [['f1', F1, 8.8], ['f2', F2, 7.8], ['f3', F3, 7.2], ['f4', F4, 7.4], ['f5', F5, 7.4], ['f6', F6, 13]];
const WITH = LIST.map(([id, C, d]) => ({id, d, W: () => <><C /><Audio src={staticFile(`mix/${id}.wav`)} /></>}));
export const Root: React.FC = () => (
  <>{WITH.map(({id, d, W}) => <Composition key={id} id={id} component={W} durationInFrames={Math.round(d * 30)} fps={30} width={720} height={1280} />)}</>
);
