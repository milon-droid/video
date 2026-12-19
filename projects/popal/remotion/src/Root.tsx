import React from 'react';
import { Composition, Still } from 'remotion';
import { BoardBobik } from './BoardBobik';
import { MitaTest } from './s2/MitaTest';
import { S2Board1 } from './s2/Board1';
import { S2Ep1, S2EP1_FRAMES } from './s2/S2Ep1';
import './fonts';
import { Test } from './Test';
import { Ep1, EP1_FRAMES } from './ep1/Ep1';
import { Sheet } from './ep2/Sheet';
import { Ep2, EP2_FRAMES } from './ep2/Ep2';
import { Sheet3 } from './ep3/Sheet';
import { Ep3, EP3_FRAMES } from './ep3/Ep3';
import { StarsClip, STARS_FRAMES } from './stars/Clip';
import { NeSheet } from './ne/Sheet';
import { Banner, Avatar } from './brand/Brand';
import { NeEyeTest } from './ne/CutTest';
import { NeCutTest } from './ne/CutTest';
import { NeTv } from './ne/TvTest';
import { NeClip, NE_FRAMES } from './ne/Ne';
// «ПОПАЛ» с.1: Ep1-720 — сдача (720×1280 по ТЗ), Ep1 — 1080×1920, Ep1-mute — для кадров-превью без звука.
export const RemotionRoot: React.FC = () => (<>
  <Composition id="Ep1-720" component={Ep1} durationInFrames={EP1_FRAMES} fps={30} width={720} height={1280} defaultProps={{ audio: true }} />
  <Composition id="Ep1" component={Ep1} durationInFrames={EP1_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ audio: true }} />
  <Composition id="Ep1-mute" component={Ep1} durationInFrames={EP1_FRAMES} fps={30} width={720} height={1280} defaultProps={{ audio: false }} />
  <Composition id="Ep1-clean" component={Ep1} durationInFrames={EP1_FRAMES} fps={30} width={720} height={1280} defaultProps={{ audio: false, noCaps: true }} />{/* v15: без субтитров — автопроверка cap-cover */}
  <Composition id="Ep2-720" component={Ep2} durationInFrames={EP2_FRAMES} fps={30} width={720} height={1280} defaultProps={{ audio: true }} />
  <Composition id="Ep2-mute" component={Ep2} durationInFrames={EP2_FRAMES} fps={30} width={720} height={1280} defaultProps={{ audio: false }} />
  <Composition id="Ep3-720" component={Ep3} durationInFrames={EP3_FRAMES} fps={30} width={720} height={1280} defaultProps={{ audio: true }} />
  <Composition id="Ep3-mute" component={Ep3} durationInFrames={EP3_FRAMES} fps={30} width={720} height={1280} defaultProps={{ audio: false }} />
  {/* «Звёзды 2026» (projects/stars-2026): Сэди Синк и Винисиус Жуниор, 10 с, 720p */}
  <Composition id="Stars-720" component={StarsClip} durationInFrames={STARS_FRAMES} fps={30} width={720} height={1280} defaultProps={{ audio: true }} />
  <Composition id="Stars-mute" component={StarsClip} durationInFrames={STARS_FRAMES} fps={30} width={720} height={1280} defaultProps={{ audio: false }} />
  {/* «Didn't Want To Anyway» (projects/ne-ochen) */}
  <Composition id="Ne-720" component={NeClip} durationInFrames={NE_FRAMES} fps={30} width={720} height={1280} defaultProps={{ audio: true }} />
  <Composition id="Ne-1080" component={NeClip} durationInFrames={NE_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ audio: true }} />
  <Composition id="Ne-1440" component={NeClip} durationInFrames={NE_FRAMES} fps={30} width={1440} height={2560} defaultProps={{ audio: true }} />
  <Composition id="Ne-mute" component={NeClip} durationInFrames={NE_FRAMES} fps={30} width={720} height={1280} defaultProps={{ audio: false }} />
  <Composition id="Ne-tv" component={NeTv} durationInFrames={170} fps={30} width={720} height={1280} />
  <Still id="Banner" component={Banner} width={2560} height={1440} />
  <Still id="BoardBobik" component={BoardBobik} width={4800} height={1200} />
  <Still id="MitaTest" component={MitaTest} width={1080} height={1920} />
  <Composition id="S2Ep1-720" component={S2Ep1} durationInFrames={S2EP1_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="S2Ep1" component={S2Ep1} durationInFrames={S2EP1_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="S2Ep1-mute" component={S2Ep1} defaultProps={{ audio: false }} durationInFrames={S2EP1_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="S2Board1" component={S2Board1} durationInFrames={19} fps={1} width={1080} height={1920} />
  <Still id="Avatar" component={Avatar} width={1080} height={1080} />
  <Still id="NeSheet" component={NeSheet} width={1440} height={1280} />
  <Still id="NeEyeTest" component={NeEyeTest} width={1600} height={1200} />
  <Still id="NeCutTest" component={NeCutTest} width={1600} height={1200} />
  <Still id="Sheet3" component={Sheet3} width={2160} height={3300} />
  <Still id="Sheet2" component={Sheet} width={1080} height={1920} />
  <Still id="Test" component={Test} width={1080} height={1920} />
</>);
