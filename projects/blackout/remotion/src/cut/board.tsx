// Раскадровка v45: node scripts/board.mjs <папка> [F01 F02:0 …] — кадры p4v45 по одному, «:0» — без света
import React from 'react'; import { registerRoot, Still } from 'remotion'; import '../fonts'; import { BOARD } from '../s2/flat/p4v45';
const Board: React.FC<{ f: string; lit: number }> = ({ f, lit }) => { const C = BOARD[f]; return <C lit={lit} />; };
registerRoot(() => <Still id="Board" component={Board} width={1080} height={1920} defaultProps={{ f: 'F01', lit: 1 }} />);
