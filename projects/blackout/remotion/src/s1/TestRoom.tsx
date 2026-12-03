import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Frame } from './common';
import { Kitchen, View } from './sets';
import { Trio } from './ShotsA';
// 4 ракурса одной кухни: общий, снизу, сбоку, сверху
const V: View[] = [{ cx: 1150, cy: 950, z: .45 }, { cx: 1150, cy: 820, z: .62, dy: -140 }, { cx: 1500, cy: 900, z: .62, dx: 380 }, { cx: 1100, cy: 950, z: .5, dy: 320 }];
export const RoomT: React.FC<{ i: number }> = ({ i }) => { const v = V[i]; return (<AbsoluteFill><Frame bg="#000"><Kitchen t={1} v={v} mid={<Trio t={1} T={20} v={v} />} /></Frame></AbsoluteFill>); };
export const RoomGrid: React.FC = () => (<AbsoluteFill style={{ background: '#000' }}>{[0, 1, 2, 3].map(i => <div key={i} style={{ position: 'absolute', left: (i % 2) * 540, top: Math.floor(i / 2) * 960, width: 1080, height: 1920, transform: 'scale(.5)', transformOrigin: '0 0', overflow: 'hidden' }}><RoomT i={i} /></div>)}</AbsoluteFill>);
