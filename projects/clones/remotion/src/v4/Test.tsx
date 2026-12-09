import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import '../fonts';
import { AwardStage, Cut, GreatHall, Gym, Rays, Shanghai, VidSlot } from './Sets';
import { Scoreboard } from './Fx';
import { ArchivePhoto } from './Photo';
const Cap: React.FC<{ s: string; y?: number }> = ({ s, y = 1430 }) => <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', fontFamily: 'Mont', fontWeight: 900, fontSize: 88, color: '#fff', WebkitTextStroke: '11px #000', paintOrder: 'stroke fill' }} dangerouslySetInnerHTML={{ __html: s }} />;
export const Test: React.FC = () => { const f = useCurrentFrame(); const sc = Math.floor(f / 30); const t = 2 + (f % 30) / 30;
  if (sc === 0) return <AbsoluteFill><GreatHall t={t} />
    <Cut t={t} src="s_smile.png" at={0} x={250} y={1250} h={430} ar={1.092} rot={-6} hat={[.5, .18, 300]} />
    <Cut t={t} src="s_tongue.png" at={.2} x={830} y={1250} h={430} ar={.98} rot={6} hat={[.48, .17, 280]} />
    <Cut t={t} src="s_close.png" at={.1} x={540} y={1060} h={420} ar={1.109} hat={[.5, .14, 300]} />
    <Cut t={t} src="h_hand.png" at={.4} x={540} y={1800} h={560} ar={.789} from="up" />
    <Cap s='SPEED HAS <span style="color:#ffd23f">CLONES?</span>' y={240} /></AbsoluteFill>;
  if (sc === 1) return <AbsoluteFill><Shanghai t={t} />
    <VidSlot t={t} at={0} dur={9} file="clones-02-mandarin.mp4" poster="img/tower_flag.jpg" asset="ASSET #02" y={560} w={760} h={560} />
    <Cut t={t} src="s_flag.png" at={0} x={560} y={1480} h={430} ar={1.589} />
    <div style={{ position: 'absolute', left: 620, top: 960, background: '#fff', border: '6px solid #111', borderRadius: 30, padding: '10px 30px', fontFamily: 'ZH', fontSize: 90, transform: 'rotate(4deg)' }}>大家好!</div>
    <Cap s='IN <span style="color:#ffd23f">MANDARIN</span>' /></AbsoluteFill>;
  if (sc === 2) return <AbsoluteFill><Gym t={t} />
    <ArchivePhoto t={t} p={{ src: 'img/bumstead.jpg', at: 0, dur: 9, caption: 'NEXT TO MR. OLYMPIA', credit: 'REAL PHOTO · 2025', w: 560, ar: 1.2, y: 520, x: 640, rot: 4 }} />
    <Cut t={t} src="s_pullup.png" at={0} x={300} y={1420} h={680} ar={.833} />
    <div style={{ position: 'absolute', left: 60, top: 160, fontFamily: 'JBM', fontWeight: 800, fontSize: 40, color: '#7dffa5', background: '#111', border: '5px solid #7dffa5', borderRadius: 16, padding: '8px 20px' }}>REPS: 1,247</div>
    <Cap s='A <span style="color:#ffd23f">PULL-UP BAR</span>' /></AbsoluteFill>;
  return <AbsoluteFill><Rays t={t} c1="#2a1a5a" c2="#1a1036" cy={1300} />
    <Scoreboard t={t} show={1} y={170} rows={[{ at: 0, label: 'Mandarin', a: '3 MONTHS', b: 'DUOLINGO' }, { at: 0, label: 'Indonesian', a: 'SPEECH', b: '"TERIMA..."' }, { at: 0, label: 'Body', a: 'ABS', b: 'NAP' }, { at: 0, label: 'Countries', a: '13', b: '1 COUCH' }]} />
    <Cut t={t} src="s_headhands.png" at={0} x={540} y={1600} h={560} ar={1.59} />
    <Cap s='WHICH <span style="color:#ffd23f">ONE?</span>' y={1640} /></AbsoluteFill>;
};
