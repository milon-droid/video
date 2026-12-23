// Рисунки «как в кино»: ENTRY=src/cut/kino.tsx node scripts/board.mjs <папка> K1A Z01 A01 …
import React from 'react'; import { registerRoot, Still } from 'remotion'; import '../fonts';
import { ALL } from './plan';
const Board: React.FC<{ f: string; lit: number }> = ({ f }) => { const C = ALL[f]; return <C />; };
registerRoot(() => <Still id="Board" component={Board} width={1080} height={1920} defaultProps={{ f: 'K1A', lit: 1 }} />);
