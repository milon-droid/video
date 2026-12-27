// вход: ролики прогрева (быстрая сборка)
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { PG, film } from './PG';
const K = ['ent', 'blk', 'noch', 'diy', 'show', 'prod', 'kino'];
registerRoot(() => <>{K.map(f => { const n = Math.round(film(f).DUR * 30); return <React.Fragment key={f}><Composition id={f} component={PG as any} defaultProps={{ f }} durationInFrames={n} fps={30} width={1080} height={1920} /><Composition id={f + '-720'} component={PG as any} defaultProps={{ f }} durationInFrames={n} fps={30} width={720} height={1280} /></React.Fragment>; })}</>);
