// Лента вставки: подряд идущие кадры (видно, движется ли). node scripts/strip.mjs <папка> <рисунок>:<длина, с>:<кадров> …
import React from 'react'; import { Composition, registerRoot } from 'remotion'; import '../fonts'; import { In } from './plan';
const C: React.FC<{ f: string; dur: number; flat?: boolean }> = p => <In {...p} />;
registerRoot(() => <Composition id="Strip" component={C} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={{ f: 'V7A', dur: 1, flat: false }} />);
