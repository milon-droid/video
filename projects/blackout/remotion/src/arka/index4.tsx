// Пробы инструментов в движении. Рендер: node ../storyboard/lib10/render.mjs <куда> [имена]
import React from 'react'; import { Composition, registerRoot } from 'remotion'; import '../fonts'; import { PROBY } from './proby';
registerRoot(() => <>{Object.entries(PROBY).map(([k, [C, n, w, h]]) => <Composition key={k} id={k} component={C} durationInFrames={n} fps={25} width={w ?? 1080} height={h ?? 1920} />)}</>);
