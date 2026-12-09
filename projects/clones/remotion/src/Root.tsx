import React from 'react';
import { Composition } from 'remotion';
import { DUR, Video, Video720 } from './Video';
import { Test } from './v4/Test';
import { StyleTest } from './v4/Styles';
import { StyleTest2 } from './v4/Styles2';
import { StyleTest3 } from './v4/Styles3';
import { DUR5, Mix, Mix720 } from './v4/Mix';
import { DUR6, Tik, Tik720 } from './v4/Tik';
import { BoardB, BoardC } from './v4/Boards';
import { Cover } from './v4/Cover';
import { DUR7, Depth, Depth720 } from './v4/Depth';
import { Rich1, Rich2, Rich3, Rich4, DURR, DUR4R } from './v4/Rich';
import { DUR4, Full, Full720 } from './v4/Full';
import { DUR2, Edit, Edit720 } from './v2/Edit';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Clones" component={Video} durationInFrames={DUR} fps={30} width={1080} height={1920} />
    <Composition id="Clones720" component={Video720} durationInFrames={DUR} fps={30} width={720} height={1280} />
    <Composition id="Clones2" component={Edit} durationInFrames={DUR2} fps={30} width={1080} height={1920} />
    <Composition id="Clones2-720" component={Edit720} durationInFrames={DUR2} fps={30} width={720} height={1280} />
    <Composition id="Test4" component={Test} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="Clones4" component={Full} durationInFrames={DUR4} fps={30} width={1080} height={1920} />
    <Composition id="Clones4-720" component={Full720} durationInFrames={DUR4} fps={30} width={720} height={1280} />
    <Composition id="Styles4" component={StyleTest} durationInFrames={270} fps={30} width={1080} height={1920} />
    <Composition id="Styles5" component={StyleTest2} durationInFrames={270} fps={30} width={1080} height={1920} />
    <Composition id="Styles6" component={StyleTest3} durationInFrames={450} fps={30} width={1080} height={1920} />
    <Composition id="Clones5" component={Mix} durationInFrames={DUR5} fps={30} width={1080} height={1920} />
    <Composition id="Clones5-720" component={Mix720} durationInFrames={DUR5} fps={30} width={720} height={1280} />
    <Composition id="Clones6" component={Tik} durationInFrames={DUR6} fps={30} width={1080} height={1920} />
    <Composition id="Clones6-720" component={Tik720} durationInFrames={DUR6} fps={30} width={720} height={1280} />
    <Composition id="BoardB" component={BoardB} durationInFrames={DUR6} fps={30} width={1080} height={1920} />
    <Composition id="BoardC" component={BoardC} durationInFrames={DUR6} fps={30} width={1080} height={1920} />
    <Composition id="Rich1" component={Rich1} durationInFrames={DURR} fps={30} width={1080} height={1920} />
    <Composition id="Rich2" component={Rich2} durationInFrames={DURR} fps={30} width={1080} height={1920} />
    <Composition id="Cover" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Clones7" component={Depth} durationInFrames={DUR7} fps={30} width={1080} height={1920} />
    <Composition id="Clones7-720" component={Depth720} durationInFrames={DUR7} fps={30} width={720} height={1280} />
    <Composition id="Rich4" component={Rich4} durationInFrames={DUR4R} fps={30} width={1080} height={1920} />
    <Composition id="Rich3" component={Rich3} durationInFrames={DURR} fps={30} width={1080} height={1920} />
  </>
);
