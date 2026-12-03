import React from 'react';
import { AbsoluteFill } from 'remotion';
import '../fonts';
import { AruAvatar } from './rig';
export const AvatarTest: React.FC = () => (<AbsoluteFill style={{ background: '#222' }}><svg width={600} height={300}><g transform="translate(150,150)"><AruAvatar r={120} ring="#ff6a8a" /></g><g transform="translate(400,150)"><AruAvatar r={40} /></g></svg></AbsoluteFill>);
