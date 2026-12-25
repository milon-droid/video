import { TagVar, TagVar2 } from './s2/flat/open';
import React from "react";
import { Composition, Still } from "remotion";
import { PhA, PhB, PhD } from "./s2/PhonesTest";
import { FaceSheet, SherTest, FaceGroups } from "./s2/FaceSheet";
import { Ep1Native } from "./ep1/Ep1";
import { CharTest } from "./CharTest";
import { EmoTest, EMO_FRAMES } from "./s1/EmoTest";
import { MocapTest, MOCAP_FRAMES, SideBoTest, SIDEBO_FRAMES } from "./rigtest/MocapTest";
import { HandsA, HandsB, HandPoses, SmoothClip } from "./s1/HandTest";
import { FrontTest, FRONT_FRAMES, KeysTest, KEYS_FRAMES } from "./rigtest/FrontTest";
import { MotionLib, MOTIONLIB_FRAMES } from "./rigtest/MotionLib";
import { S1Test } from "./s1/Test";
import { BacksTest } from "./s1/BacksTest";
import { CtaVariant, ctaVDur } from "./s1/CtaVariants";
import { S1City } from "./s1/TestCity";
import { DiasV, Faces, AlikV, BekaV, NursV, NursFace, TvGrid, SeatTest } from "./s1/TestDias";
import { HandSheet, ArmTest } from "./s1/TestHands";
import { RoomGrid } from "./s1/TestRoom";
import { AvatarTest } from "./s1/TestAvatar";
import { S1, S1_FRAMES } from "./s1/S1";
import { Chars2, Street2 } from "./s2/Test2";
import { S2, S2_FRAMES } from "./s2/S2";
import { S3 as Ep3, S3_FRAMES as EP3_FRAMES } from "./s3/S3";
import { Ep3X } from "./s3/extra";
import { SB25, SB25_FRAMES } from "./s2/flat/loc25";
import { TolebiFlatShot } from "./s2/flat/flat25";
import { F2, F2_FRAMES } from "./s2/F2";
import { FD, FD_FRAMES } from "./fd/FD";
import { FD8, FD8_FRAMES } from "./fd8/FD8";
import { Reel, REEL_FRAMES } from "./s2/Reel";
import { FlatTest } from "./s2/flat/Test";
import { Heads } from "./s2/flat/Heads";
import { WorldTest, WT_FRAMES } from "./s2/WorldTest";
import { World3D, S3_FRAMES } from "./s3d/World3D";
import { S3Plate, plateFrames, S3Layers, LAYERS_FRAMES } from "./s3d/Plate";
import { Ep1Cover } from "./ep1/Cover";
import { Ep2, EP2_FRAMES } from "./ep2/Ep2";
import { V4Test } from "./v4/Test";
import { Ep1v4 } from "./v4/Ep1v4";

// Серия 1 v3 — нативный Remotion (SVG/HTML). Ep1 — 1080×1920 (финал), Ep1-720 — черновик.
export const RemotionRoot: React.FC = () => (<>
  <Composition id="Ep1" component={Ep1Native} durationInFrames={2514} fps={30} width={1080} height={1920} />
  <Composition id="Ep1-720" component={Ep1Native} durationInFrames={2514} fps={30} width={720} height={1280} />
  <Composition id="Ep2" component={Ep2} durationInFrames={EP2_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Ep2-720" component={Ep2} durationInFrames={EP2_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="Ep2-silent" component={Ep2} defaultProps={{ audio: false }} durationInFrames={EP2_FRAMES} fps={30} width={720} height={1280} />
  <Still id="Ep1Cover" component={Ep1Cover} width={1080} height={1920} />
  <Composition id="Ep1v4" component={Ep1v4} durationInFrames={2514} fps={30} width={1080} height={1920} />
  <Composition id="Ep1v4-720" component={Ep1v4} durationInFrames={2514} fps={30} width={720} height={1280} />
  <Still id="V4Test" component={V4Test} width={1080} height={1920} />
  <Composition id="MocapTest" component={MocapTest} durationInFrames={MOCAP_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="MocapTest-720" component={MocapTest} durationInFrames={MOCAP_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="MotionLib" component={MotionLib} durationInFrames={MOTIONLIB_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="MotionLib-720" component={MotionLib} durationInFrames={MOTIONLIB_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="FrontTest" component={FrontTest} durationInFrames={FRONT_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="FrontTest-720" component={FrontTest} durationInFrames={FRONT_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="SideBoTest" component={SideBoTest} durationInFrames={SIDEBO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="SideBoTest-720" component={SideBoTest} durationInFrames={SIDEBO_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="KeysTest" component={KeysTest} durationInFrames={KEYS_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="KeysTest-720" component={KeysTest} durationInFrames={KEYS_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="HandPoses" component={HandPoses} durationInFrames={30} fps={30} width={1080} height={1920} />
  <Composition id="SmoothClip" component={SmoothClip} durationInFrames={75} fps={30} width={1080} height={1080} />
  <Composition id="HandsA" component={HandsA} durationInFrames={30} fps={30} width={1080} height={1920} />
  <Composition id="HandsB" component={HandsB} durationInFrames={30} fps={30} width={1080} height={1920} />
  <Composition id="EmoTest" component={EmoTest} durationInFrames={EMO_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="EmoTest-720" component={EmoTest} durationInFrames={EMO_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="PhA" component={PhA} durationInFrames={40} fps={30} width={1080} height={1920} />
  <Composition id="PhB" component={PhB} durationInFrames={40} fps={30} width={1080} height={1920} />
  <Composition id="SherTest" component={SherTest} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="FaceGroups" component={FaceGroups} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="FaceSheet" component={FaceSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
  <Composition id="PhD" component={PhD} durationInFrames={40} fps={30} width={1080} height={1920} />
  <Composition id="Ep3" component={Ep3} durationInFrames={EP3_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="S3-mute" component={Ep3} defaultProps={{ audio: false }} durationInFrames={EP3_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="Ep3X" component={Ep3X} durationInFrames={16} fps={30} width={1080} height={1920} />
  <Composition id="S2" component={S2} durationInFrames={S2_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="S2-720" component={S2} durationInFrames={S2_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="S2Reel" component={Reel} durationInFrames={REEL_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="FlatTest" component={FlatTest} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Composition id="FlatTestL" component={FlatTest} defaultProps={{ k: "lift" }} durationInFrames={450} fps={30} width={1080} height={1920} />
  <Composition id="FlatTestY" component={FlatTest} defaultProps={{ k: "yard" }} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Composition id="Heads" component={Heads} durationInFrames={30} fps={30} width={1080} height={1920} />
  <Composition id="S2World" component={WorldTest} durationInFrames={WT_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="S3World" component={World3D} durationInFrames={S3_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="S3Plate" component={S3Plate} durationInFrames={1} fps={30} width={720} height={1280} defaultProps={{ id: "avenue" }} calculateMetadata={({ props }) => ({ durationInFrames: plateFrames(props.id) })} />
  <Composition id="S3Layers" component={S3Layers} durationInFrames={LAYERS_FRAMES} fps={30} width={1008} height={1792} />
  <Composition id="F2-mute" component={F2} durationInFrames={F2_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="FD8-720" component={FD8} durationInFrames={FD8_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="FD8" component={FD8} durationInFrames={FD8_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="FD-720" component={FD} durationInFrames={FD_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="FD" component={FD} durationInFrames={FD_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="TBF" component={TolebiFlatShot} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Composition id="SB25" component={SB25} durationInFrames={SB25_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="S2-mute" component={S2} defaultProps={{ audio: false }} durationInFrames={S2_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="S2-mute-25" component={S2} defaultProps={{ audio: false, look: "25" as const }} durationInFrames={S2_FRAMES} fps={30} width={720} height={1280} />
  <Still id="Chars2" component={Chars2} width={1080} height={1920} />
  <Composition id="Street2" component={Street2} durationInFrames={90} fps={30} width={1080} height={1920} />
  <Still id="CharTest" component={CharTest} width={1080} height={1920} />
  <Still id="HandSheet" component={HandSheet} width={1400} height={3500} />
  <Composition id="ArmTest" component={ArmTest} durationInFrames={60} fps={30} width={1080} height={1920} />
  <Composition id="S1" component={S1} durationInFrames={S1_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="S1-720" component={S1} durationInFrames={S1_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="Cta-door-720" component={CtaVariant} defaultProps={{ v: "door" as const }} durationInFrames={Math.round(ctaVDur("door") * 30)} fps={30} width={720} height={1280} />
  <Composition id="Cta-peep-720" component={CtaVariant} defaultProps={{ v: "peep" as const }} durationInFrames={Math.round(ctaVDur("peep") * 30)} fps={30} width={720} height={1280} />
  <Composition id="Cta-board-720" component={CtaVariant} defaultProps={{ v: "board" as const }} durationInFrames={Math.round(ctaVDur("board") * 30)} fps={30} width={720} height={1280} />
  <Still id="NursTagA" component={TagVar} defaultProps={{ v: 'A' }} width={1080} height={1920} />
  <Still id="NursTagB" component={TagVar} defaultProps={{ v: 'B' }} width={1080} height={1920} />
  <Still id="NursTagC" component={TagVar} defaultProps={{ v: 'C' }} width={1080} height={1920} />
  <Still id="NursTagD" component={TagVar2} defaultProps={{ v: 'D' }} width={1080} height={1920} />
  <Still id="NursTagE" component={TagVar2} defaultProps={{ v: 'E' }} width={1080} height={1920} />
  <Still id="NursTagF" component={TagVar2} defaultProps={{ v: 'F' }} width={1080} height={1920} />
  <Still id="NursTagG" component={TagVar2} defaultProps={{ v: 'G' }} width={1080} height={1920} />
  <Composition id="S1-clean" component={S1} defaultProps={{ audio: false, clean: true }} durationInFrames={S1_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="S1-mute" component={S1} defaultProps={{ audio: false }} durationInFrames={S1_FRAMES} fps={30} width={720} height={1280} />
  <Still id="BacksTest" component={BacksTest} width={1080} height={1920} />
  <Still id="S1Test" component={S1Test} width={1080} height={1920} />
  <Still id="S1Faces" component={Faces} width={1080} height={1920} />
  <Still id="S1City" component={S1City} width={1080} height={1920} />
  <Still id="DiasV" component={DiasV} width={1080} height={1920} />
  <Still id="AlikV" component={AlikV} width={1080} height={1920} />
  <Still id="BekaV" component={BekaV} width={1080} height={1920} />
  <Still id="TvGrid" component={TvGrid} width={1080} height={1920} />
  <Still id="SeatTest" component={SeatTest} width={1080} height={1920} />
  <Still id="NursFace" component={NursFace} width={1080} height={1920} />
  <Still id="NursV" component={NursV} width={1080} height={1920} />
  <Still id="AvatarTest" component={AvatarTest} width={1200} height={900} />
  <Still id="RoomGrid" component={RoomGrid} width={1080} height={1920} />
</>);
