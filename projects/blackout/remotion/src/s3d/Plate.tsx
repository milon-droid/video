// Подложка уличного плана с.2: 3D-город с камерой 2D-плана (src/s2/plates.ts). Рендер — кадрами JPEG в public/s3d/plates/<id>/.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { PLATES, to3, LAYER_IDS, LAYER_KINDS, O25 } from '../s2/plates';
import { World } from './World3D';

export const S3Plate: React.FC<{ id: string }> = ({ id }) => { const f = useCurrentFrame(); const P = PLATES[id];
  return <World scene={P.scene} cam={to3(P.a, P.cam3(f / 30))} seed={f + id.length * 1000} cel={CEL} />; };
export const CEL = true; // v7: «единый стиль» — уличные подложки в рисовке с.1 (Kuwahara), не псевдореализм
export const plateFrames = (id: string) => Math.max(1, Math.round(PLATES[id].need * 30) + 1);

// 2,5Д: кадр i = план LAYER_IDS[i/4], слой LAYER_KINDS[i%4]; рисованная заливка (cel). Кадр шире на O25 — запас под сдвиги.
export const S3Layers: React.FC = () => { const f = useCurrentFrame(); const id = LAYER_IDS[Math.floor(f / 4)], kind = LAYER_KINDS[f % 4]; const P = PLATES[id];
  const c = to3(P.a, P.cam25(P.t0)); const cam = { ...c, f: c.f / O25, cy: 960 + (c.cy - 960) / O25 };
  return <World scene={P.scene} cam={cam} seed={f} alpha={kind !== 'far'} cel layer={{ kind, dn: P.dn, dm: P.dm }} />; };
export const LAYERS_FRAMES = LAYER_IDS.length * 4;
