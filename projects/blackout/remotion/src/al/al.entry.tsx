// ролики Алихана: AB — «Экран, который молчал»; AE — «Готовимся к ЕНТ»; *-720 — превью
import React from 'react'; import { AbsoluteFill, Composition, registerRoot } from 'remotion'; import { MainB } from './B'; import { B } from './t5';
const Sm = (C: React.FC): React.FC => () => <AbsoluteFill><div style={{ width: 1080, height: 1920, transform: 'scale(.66666667)', transformOrigin: '0 0', position: 'absolute' }}><C /></div></AbsoluteFill>; const L: [string, React.FC, number][] = [['AB', MainB, B.FRAMES]];
registerRoot(() => <>{L.flatMap(([id, C, n]) => [<Composition key={id} id={id} component={C} width={1080} height={1920} fps={30} durationInFrames={n} />, <Composition key={id + 7} id={id + '-720'} component={Sm(C)} width={720} height={1280} fps={30} durationInFrames={n} />])}</>);
