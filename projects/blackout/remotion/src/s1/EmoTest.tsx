// Тест эмоций: Диас лицом к камере, плавные «ползунки» лица (BS) по ключам. 2026-12-04
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Person, RigDefs, BS } from './rig';

type K = { t: number; name: string; bs: BS; talk?: boolean; look?: [number, number]; tilt?: number; dy?: number; shake?: number; bob?: number; fear?: number };
const N: BS = { smile: 0, jaw: 0, brow: 0, browR: 0, open: 1, squint: 0, pupil: 1, blush: 0, sweat: 0, tear: 0, round: 0, grim: 0 };
const KEYS: K[] = [
  { t: 0, name: 'спокойно', bs: N },
  { t: 1.2, name: 'улыбается', bs: { ...N, smile: 1, brow: -3, browR: 4, open: .97, squint: .12, blush: .3 }, tilt: 3 },
  { t: 2.6, name: 'говорит', bs: { ...N, smile: .2, brow: -4, browR: 2 }, talk: true, tilt: -2 },
  { t: 5.0, name: 'смеётся', bs: { ...N, smile: 1, jaw: .7, brow: -7, browR: 3, open: .95, squint: .28, blush: .6 }, tilt: -5, bob: 1 },
  { t: 6.4, name: 'смеётся до слёз', bs: { ...N, smile: 1, jaw: .75, brow: -8, browR: 2, open: .8, squint: .95, blush: .7 }, tilt: -6, bob: 1 },
  { t: 7.8, name: 'грустит', bs: { ...N, smile: -.6, brow: -7, browR: -24, open: .9, pupil: 1.05 }, look: [0, .55], tilt: 5, dy: 14 },
  { t: 9.8, name: 'боится', bs: { ...N, grim: 1, jaw: .35, brow: -15, browR: -22, open: 1.08, pupil: .55, sweat: 1 }, look: [.5, -.05], dy: 20, tilt: -4, shake: 1, fear: 1 },
  { t: 11.8, name: 'удивлён', bs: { ...N, jaw: .8, round: .6, brow: -18, browR: -4, open: 1.12, pupil: .85 }, dy: -10 },
  { t: 13.3, name: 'злится', bs: { ...N, smile: -.85, jaw: .3, brow: 9, browR: 22, open: .78, squint: .2, pupil: .85 }, tilt: -3, dy: 6 },
  { t: 15.0, name: 'улыбается', bs: { ...N, smile: 1, brow: -3, browR: 4, open: .97, squint: .12, blush: .25 }, tilt: 2 },
];
export const EMO_FRAMES = Math.round(16.5 * 30);
const TR = .35; // длительность перехода
const ease = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };

export const EmoTest: React.FC = () => {
  const t = useCurrentFrame() / 30;
  let i = 0; while (i + 1 < KEYS.length && KEYS[i + 1].t <= t) i++;
  const cur = KEYS[i], prev = KEYS[Math.max(0, i - 1)]; const k = i === 0 ? 1 : ease((t - cur.t) / TR);
  const mix = (a?: number, b?: number) => (a ?? 0) + ((b ?? 0) - (a ?? 0)) * k;
  const bs: BS = {}; for (const key of Object.keys(N) as (keyof BS)[]) bs[key] = mix(prev.bs[key], cur.bs[key]);
  const look: [number, number] = [mix(prev.look?.[0], cur.look?.[0]), mix(prev.look?.[1], cur.look?.[1])];
  const talkK = (cur.talk ? k : 0) + (prev.talk && !cur.talk ? 1 - k : 0);
  if (talkK > 0) { const syl = Math.abs(Math.sin(t * 9.1) * Math.sin(t * 2.9 + 1.3)); const pause = Math.sin(t * 1.3) > .82 ? .15 : 1;
    bs.jaw = (bs.jaw ?? 0) + talkK * pause * (.08 + .62 * syl); bs.round = (bs.round ?? 0) + talkK * (.5 + .5 * Math.sin(t * 4.3));
    bs.brow = (bs.brow ?? 0) - talkK * 7 * Math.max(0, Math.sin(t * 1.9)); }
  const nod = talkK * Math.sin(t * 3.6) * 6;
  const fear = mix(prev.fear, cur.fear);
  const bob = mix(prev.bob, cur.bob), shake = mix(prev.shake, cur.shake);
  const laughY = bob * Math.abs(Math.sin(t * 11)) * -14, laughTilt = bob * Math.sin(t * 11) * 2.5;
  const tremble = shake * Math.sin(t * 47) * 3;
  const tilt = mix(prev.tilt, cur.tilt) + laughTilt; const dy = mix(prev.dy, cur.dy) + laughY + nod;
  return (<AbsoluteFill style={{ background: 'linear-gradient(#8a6a54,#3a2620)' }}>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%">
      <RigDefs />
      <Person who="dias" x={540 + tremble} y={950 + dy} s={2.6} t={t} hx={.08} tilt={tilt} look={look} bs={bs}
        arms={fear > .05 ? [{ hand: [-115, 330 - 110 * fear], pose: 'open_palm', view: 'palm', hint: [-1, .5] }, { hand: [115, 330 - 110 * fear], pose: 'open_palm', view: 'palm', hint: [1, .5] }] : undefined} />
      <text x={540} y={250} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={64} fill="#fff" opacity={.9}>{cur.name}</text>
    </svg>
  </AbsoluteFill>);
};
