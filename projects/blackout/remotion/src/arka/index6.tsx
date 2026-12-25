// Серия 2 с губами по Rhubarb (проба замены, storyboard/lib12). Сама серия не меняется: крючок LIP.vis пуст по умолчанию
import React from 'react'; import { Composition, registerRoot } from 'remotion'; import '../fonts'; import { S2, S2_FRAMES } from '../s2/S2'; import { LIP } from '../s1/rig'; import { VO } from '../s2/timeline.mjs'; import R from './rhubarb-s2.json';
LIP.vis = (who, T) => { const v: any = (VO as any[]).find(q => q.who === who && T >= q.t && T < q.t + q.d); const c = v && (R as any)[v.id]; if (!c) return null; return c.filter((q: any) => q[0] <= T - v.t).at(-1)?.[1] ?? 'X'; };
registerRoot(() => <Composition id="S2rh" component={S2} defaultProps={{ audio: false }} durationInFrames={S2_FRAMES} fps={30} width={720} height={1280} />);
