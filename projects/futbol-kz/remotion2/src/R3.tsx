// C1 «Кардиограмма» — вся история одной непрерывной линией на миллиметровке; камера едет за пером
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {getLength, getPointAtLength} from '@remotion/paths';
import {clamp, FONT, kick, ramp, spring, Stage, UI, useT} from './k';
import {keys, W} from './m';
import {Cap, Credit, img, Paper, RImg} from './r';
const INK = '#15151b', RED = '#e2322a';
const BEAT = 'L60,0 Q80,-46 100,0 L150,0 L176,-230 L212,150 L238,0 L330,0';
const man = (x: number) => `L${x + 44},0 L${x + 56},-205 L${x + 50},-350 L${x + 30},-200 L${x + 6},-200 L${x + 22},-400 Q${x + 30},-440 ${x + 82},-446 C${x + 40},-560 ${x + 80},-570 ${x + 90},-566 C${x + 74},-612 ${x + 126},-612 ${x + 110},-566 C${x + 120},-570 ${x + 160},-560 ${x + 118},-446 Q${x + 170},-440 ${x + 178},-400 L${x + 194},-200 L${x + 170},-200 L${x + 150},-350 L${x + 144},-205 L${x + 156},0 L${x + 116},0 L${x + 100},-190 L${x + 84},0 L${x + 156},0`;
/* станции: [ширина, путь от (0,0) до (ширина, конец)] — только L/Q/C в местных координатах */
const ST: [number, string][] = [
  [660, BEAT + ' L660,0'],
  [900, 'L215,0 L215,-96 L298,-96 L298,-195 C149,-244 116,-393 116,-558 C-66,-558 -66,-343 136,-360 C116,-442 116,-558 116,-624 L611,-624 C611,-558 611,-442 591,-360 C792,-343 792,-558 611,-558 C611,-393 578,-244 430,-195 L430,-96 L512,-96 L512,0 L900,0'],
  [900, 'L150,0 C150,-60 220,-66 268,-84 L290,-330 Q262,-420 306,-486 L268,-770 L496,-770 L500,-486 L372,-452 L452,-414 L338,-380 L506,-346 L470,-70 Q470,0 520,0 L900,0'],
  [1180, `L60,0 ${man(60)} ${man(290)} ${man(520)} ${man(750)} L1180,0`],
  [1500, 'L320,0 C530,0 530,-420 320,-420 C110,-420 110,0 320,0 L320,-70 C440,-70 440,-350 320,-350 C200,-350 200,-70 320,-70 L320,0 L740,0 L740,-270 L1290,-270 L1290,0 L1015,0 L1015,-52 C1120,-52 1120,-218 1015,-218 C910,-218 910,-52 1015,-52 L1015,0 L1500,0'],
  [860, 'L140,0 L140,-520 L250,-520 L250,-585 L282,-585 L282,-520 L520,-520 L520,-585 L552,-585 L552,-520 L660,-520 L660,-400 L140,-400 L660,-400 L660,0 L860,0'],
  [1300, 'L100,0 L130,-90 L160,60 L190,0 L460,0 L480,-34 L500,20 L520,0 L1300,0'],
  [760, 'L150,0 L190,-60 L250,250 L290,0 L760,0'],
  [2100, Array.from({length: 16}, (_, i) => { const x = i * 92, y = -i * 62; return `L${x + 22},${y} L${x + 42},${y - 190} L${x + 64},${y + 44} L${x + 92},${y - 62}`; }).join(' ') + ' L1600,-992 L1600,-1050 L1650,-1050 L1650,-1110 C1560,-1140 1540,-1230 1540,-1330 C1430,-1330 1430,-1200 1552,-1210 C1540,-1260 1540,-1330 1540,-1370 L1840,-1370 C1840,-1330 1840,-1260 1828,-1210 C1950,-1200 1950,-1330 1840,-1330 C1840,-1230 1820,-1140 1730,-1110 L1730,-1050 L1780,-1050 L1780,-992 L2100,-992'],
  [700, 'L60,-992 L176,-1120 L212,-900 L238,-992 L700,-992'],
];
const X0 = ST.reduce<number[]>((a, [w], i) => { a.push(i ? a[i - 1] + ST[i - 1][0] : 0); return a; }, []); X0[7] += 240; X0[8] += 240; X0[9] += 240; /* разрыв перед Лацио */
const PATHS = ST.map(([, d], i) => `M${X0[i]},${i === 9 ? -992 : 0} ` + d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${+a + X0[i]},${b}`));
const LEN = PATHS.map((d) => getLength(d));
export const C1: React.FC = () => <Stage bg="#f6f0e2"><Cx /></Stage>;
const Cx: React.FC = () => {
  const t = useT(), v = 'C1' as const, w = (i: number, x?: string, k = 0) => W(v, i, x, k);
  /* когда чертится станция: [начало, конец] */
  const TM: [number, number][] = [[0, 1.9], [w(1) - 0.2, w(1, 'чемпионы')], [w(2) - 0.2, w(2, 'үзілді') + 0.9], [w(3) - 0.2, w(3, 'төртеу') + 1.1], [w(4) - 0.1, w(4, 'өз') + 0.6], [w(5) - 0.15, w(5, 'екі') + 0.5], [w(6) - 0.2, w(6, 'үзілді') + 0.15], [w(7) - 0.2, w(7, 'жеңіліс') + 0.5], [w(8) - 0.1, w(8, 'суперкубок') + 0.7], [w(9) - 0.1, w(9, 'чемпион') + 0.9]];
  const pr = TM.map(([a, b]) => ramp(t, a, b, 0, 1, 'lin')); let c = 0; pr.forEach((k, i) => { if (k > 0) c = i; });
  const cut = w(6, 'үзілді'), dead = t > cut && t < w(7) - 0.2, hd = getPointAtLength(PATHS[c], Math.max(0.01, pr[c] * LEN[c]))!;
  /* камера: [время, x, y, масштаб] */
  const cx = (i: number, dx: number) => X0[i] + dx; const [x, y, z] = keys(t, [[0, cx(0, 160), -40, 1.45], [1.9, cx(0, 420), -60, 1.15], [w(1) + 0.1, cx(1, 330), -330, 1.05], [w(1, 'чемпионы') + 0.3, cx(1, 370), -340, 1.12], [w(2) + 0.2, cx(2, 380), -360, 1.0], [w(2, 'үзілді') - 0.1, cx(2, 400), -400, 1.12], [w(2, 'үзілді') + 0.9, cx(2, 420), -400, 1.55], [w(2, 'бірақ') + 0.2, cx(2, 420), -400, 1.0], [w(3) - 0.25, cx(2, 440), -390, 1.02], [w(3) + 0.4, cx(3, 200), -330, 1.25], [w(3, 'төртеу') + 1, cx(3, 580), -330, 0.93], [w(4) - 0.2, cx(3, 600), -330, 0.96], [w(4, 'грек') + 0.3, cx(4, 320), -250, 1.25], [w(4, 'гаттузо') - 0.1, cx(4, 330), -250, 1.32], [w(4, 'өз') + 0.5, cx(4, 1010), -220, 1.35], [w(5) - 0.2, cx(4, 1020), -220, 1.4], [w(5) + 0.5, cx(5, 400), -300, 1.2], [w(6) - 0.2, cx(5, 410), -300, 1.25], [w(6) + 0.7, cx(6, 360), -140, 1.0], [cut, cx(6, 1160), -60, 1.15], [w(7) - 0.3, cx(6, 1230), -40, 1.2], [w(7) + 0.4, cx(7, 250), 0, 1.2], [w(8) - 0.1, cx(7, 420), 0, 1.1], [w(8, 'италияда') + 0.1, cx(8, 1360), -860, 0.95], [w(8, 'суперкубок') + 0.8, cx(8, 1690), -1190, 1.35], [w(9) + 0.2, cx(9, 150), -1010, 1.1], [w(9, 'чемпион') + 1.2, cx(9, 420), -1010, 1.15]]);
  const L = (i: number, q: number, dx: number, dy: number, s: number, tx: string, col = INK, fnt = FONT.ye) => { const k = ramp(t, q, q + 0.25, 0, 1, 'out'); return k > 0 ? <text key={tx + i} x={X0[i] + dx} y={dy + (1 - k) * 30} opacity={k} textAnchor="middle" fontFamily={fnt} fontSize={s} fontWeight={fnt === FONT.ye ? 400 : 800} fill={col}>{tx}</text> : null; };
  const Ph = (n: string, i: number, dx: number, dy: number, h: number, a: number, b: number, asp: number) => { const k = ramp(t, a, a + 0.5, 0, 1, 'out'); return t > a && t < b ? <image href={img(n)} x={X0[i] + dx - (h * asp) / 2} y={dy - h} width={h * asp} height={h} opacity={k} style={{filter: 'grayscale(1) contrast(1.25) brightness(1.08)', mixBlendMode: 'multiply'}} /> : null; };
  const grid = 90 * z, ox = 540 - x * z, oy = 860 - y * z, sh = kick(t, cut, 0.5) * 14;
  return <><AbsoluteFill style={{background: dead ? '#e9e2d3' : '#f6f0e2'}} /><UI style={{transform: undefined}}><div /></UI><UI>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, backgroundImage: `linear-gradient(#d9776a55 3px,transparent 3px),linear-gradient(90deg,#d9776a55 3px,transparent 3px),linear-gradient(#d9776a2b 2px,transparent 2px),linear-gradient(90deg,#d9776a2b 2px,transparent 2px)`, backgroundSize: `${grid}px ${grid}px,${grid}px ${grid}px,${grid / 5}px ${grid / 5}px,${grid / 5}px ${grid / 5}px`, backgroundPosition: `${ox}px ${oy}px`, opacity: dead ? 0.35 : 1}} />
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><g transform={`translate(${ox + Math.sin(t * 90) * sh} ${oy + Math.cos(t * 80) * sh}) scale(${z})`}>
      {Ph('gat-cut.png', 0, 380, 500, 1330, 0.05, w(1), 1280 / 720)}{Ph('gat2-cut.png', 6, 820, 420, 760, w(6) + 0.1, w(7) + 0.3, 1200 / 630)}{t > w(8, 'он') + 0.2 && <g transform={`translate(${X0[8] + 1250} -390) rotate(3) scale(${spring(t, w(8, 'он') + 0.2, 9, 7)})`}><image href={img('gat.jpg')} x={-300} y={-190} width={600} height={380} preserveAspectRatio="xMidYMid slice" style={{filter: 'grayscale(1) contrast(1.2)'}} /><rect x={-300} y={-190} width={600} height={380} fill="none" stroke={INK} strokeWidth={13} /></g>}
      {PATHS.map((d, i) => pr[i] > 0 ? <path key={i} d={d} fill="none" stroke={i >= 8 || (i === 0 && t < w(1)) ? RED : INK} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${pr[i]} 2`} /> : null)}
      {/* связка колена — красным */}
      {t > w(2, 'үзілді') && <path d={`M${X0[2] + 500},-486 L${X0[2] + 372},-452 L${X0[2] + 452},-414 L${X0[2] + 338},-380 L${X0[2] + 506},-346`} stroke={RED} strokeWidth={24 + 12 * kick(t, w(2, 'үзілді'), 0.6)} fill="none" strokeLinejoin="round" strokeLinecap="round" />}
      {L(1, w(1) + 0.1, 364, -720, 150, '2006')}{L(1, w(1, 'чемпионы'), 364, -330, 190, '1', RED)}
      {L(2, w(2) + 0.1, 380, -820, 130, '2008')}{L(2, w(2, 'тоқсан'), 700, -420, 190, '90′', RED)}
      {L(3, w(3) + 0.1, 570, -690, 130, '2011')}{[0, 1, 2, 3].map((k) => L(3, w(3, 'төртеу') + k * 0.16, 160 + k * 230, -270, 88, `${k + 1}`, RED))}
      {L(4, w(4, 'грек') + 0.1, 320, -480, 86, 'Грекия, 2014')}{L(4, w(4, 'тамаққа'), 320, -170, 120, '0', RED)}{L(4, w(4, 'отыз'), 1015, -330, 130, '30 000 €', RED)}{L(4, w(4, 'отыз'), 1015, -97, 110, '€', INK)}
      {L(5, w(5) + 0.15, 400, -640, 96, 'Фиорентина')}{L(5, w(5, 'жиырма'), 400, -120, 260, '22', RED)}
      {L(6, w(6) + 0.3, 300, -430, 150, '2026')}{L(6, w(6, 'шықпай'), 300, -250, 84, 'ӘЧ жоқ', RED)}
      {L(7, w(7) + 0.3, 300, -200, 110, 'Лацио')}{L(7, w(7, 'жеңіліс') - 0.2, 420, 220, 170, '0:2', RED)}
      {L(8, w(8, 'он') + 0.1, 560, -960, 120, '13 жеңіс')}{L(8, w(8, 'үш', 1), 560, -840, 100, '3 тең')}{L(8, w(8, 'бірінші'), 1690, -1210, 130, '1', INK)}
      {L(9, w(9, 'чемпион') + 0.3, 440, -1120, 260, '?', RED)}
      {!dead && <g><circle cx={hd.x} cy={hd.y} r={20} fill={RED} /><circle cx={hd.x} cy={hd.y} r={20 + 46 * ((t * 1.6) % 1)} fill="none" stroke={RED} strokeWidth={6} opacity={1 - ((t * 1.6) % 1)} /></g>}
      {dead && <path d={`M${X0[6] + 1300},0 q26 10 34 46 M${X0[7]},0 q-22 -8 -30 -40`} stroke={INK} strokeWidth={13} fill="none" strokeLinecap="round" />}
    </g></svg>
    <div style={{position: 'absolute', left: 0, top: 1450, width: 1080, height: 470, background: 'linear-gradient(transparent,#f6f0e2 24%)'}} />
    <Cap v={v} y={1540} size={64} max={25} color={INK} hot={RED} />
    {t < w(1) && <Credit s="AFP / France 24" c="#00000077" />}{t > w(6) && t < w(7) && <Credit s="Reuters / Al Jazeera" c="#00000077" />}{t > w(8) && t < w(9) && <Credit s="AFP / France 24" c="#00000077" />}
  </UI><Paper o={0.7} /></>;
};
