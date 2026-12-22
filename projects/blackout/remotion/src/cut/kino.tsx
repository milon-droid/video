// Рисунки «как в кино»: ENTRY=src/cut/kino.tsx node scripts/board.mjs <папка> K1A K1B …
import React from 'react'; import { registerRoot, Still } from 'remotion'; import '../fonts'; import { KINO1 } from '../s2/flat/kino';
const Board: React.FC<{ f: string; lit: number }> = ({ f }) => { const C = KINO1[f]; return <C />; };
registerRoot(() => <Still id="Board" component={Board} width={1080} height={1920} defaultProps={{ f: 'K1A', lit: 1 }} />);
