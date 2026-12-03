import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { PaperDefs, Pyramid, Palm, Colosseum, Castle, Ship, Train, Lander, Astronaut, Flag, Obelisk } from './Paper';
import { CleoHead, Cleo, Mammoth, Oxford, Aztec } from './Figures';
export const Test: React.FC = () => { const t = useCurrentFrame() / 30;
  return <AbsoluteFill style={{ background: '#f3d3a8' }}><svg width={1080} height={1920}><PaperDefs />
    <g filter="url(#pp)" transform="translate(470,420) scale(2.4)"><CleoHead t={t} /></g>
    <g filter="url(#pp)" transform="translate(180,1300) scale(.5)"><Cleo t={t} /></g>
    <g filter="url(#pp)" transform="translate(600,1250) scale(.9)"><Mammoth t={t} /></g>
    <g filter="url(#pp)" transform="translate(180,1800)"><Pyramid w={260} build={.7} /></g>
    <g filter="url(#pp)" transform="translate(420,1800)"><Colosseum w={200} /></g>
    <g filter="url(#pp)" transform="translate(650,1800)"><Castle w={180} /></g>
    <g filter="url(#pp)" transform="translate(900,1800)"><Ship w={200} t={t} /></g>
    <g filter="url(#pp)" transform="translate(150,1520)"><Train w={200} t={t} /></g>
    <g filter="url(#pp)" transform="translate(900,1520)"><Lander w={160} /></g>
    <g filter="url(#pp)" transform="translate(1000,1520)"><Astronaut h={110} t={t} wave={1} /></g>
    <g filter="url(#pp)" transform="translate(780,1520)"><Flag h={120} /></g>
    <g filter="url(#pp)" transform="translate(400,1520) scale(.6)"><Oxford w={260} /></g>
    <g filter="url(#pp)" transform="translate(620,1520) scale(.5)"><Aztec w={260} /></g>
    <g filter="url(#pp)" transform="translate(60,1000)"><Palm h={200} t={t} /></g>
    <g filter="url(#pp)" transform="translate(1040,1000)"><Obelisk h={180} /></g>
  </svg></AbsoluteFill>; };
