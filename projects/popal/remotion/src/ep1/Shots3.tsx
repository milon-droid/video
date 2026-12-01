// Планы серии 1 v5 (правки пользователя к v4): душа Макса над телом и плавный уход в свет, золотой талон избранного,
// простая инфографика системы, Король на троне, прогулка Макса с Желе, развилка (чиби поменьше), сплит-экран с эльфийкой и драконом.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { SHOT, VO_AT, WORD_AT , SLIME_K, SLIME_GROUND } from './timeline.mjs';
import { clamp, lerp, out, io, spr, win, shake, noise } from '../anim';
import { C, FONT, DISPLAY } from '../theme';
import { Person, POSES, blendPose, runPose } from '../chars/Person';
import { Slime, KingBull, ChibiSlime, Elf, Dragon, DragonFront, Goose } from '../chars/Cast';
import { DragonLord } from '../chars/DragonLord';
import { Street, Hall, Pond, Throne, Glow, Fork, Motes, PaintTree } from '../bg/Bg';
import { Street3, StreetUp } from '../bg/City';
import { Frame, Cam, InfoStand, Choice, rpgPanel, Corners, Shine } from '../ui/Ui';
import { mouth } from './Shots';

type P = { t: number; T: number };
const dur = (id: string) => SHOT[id].b - SHOT[id].a;
const html = (s: React.CSSProperties): React.CSSProperties => ({ position: 'absolute', fontFamily: FONT, whiteSpace: 'nowrap', ...s });

// ───────────── Душа Макса поднимается над телом → свет → тот свет ─────────────
export const Soul: React.FC<P> = ({ t, T }) => { const d = dur('soul'), up = io(win(t, 0, 2.2)), light = clamp((t - (d - 1.1)) / 1.1), s1 = VO_AT('s1') - SHOT.soul.a;
  return (<><Frame bg="#0b1430"><Cam z={lerp(1.0, 1.12, io(win(t, 0, d)))} fy={1300} dy={-120}><Street3 t={T} />
    <rect width={1080} height={1920} fill="#0b1430" opacity={.35} />
    {/* тело на асфальте */}
    <Person x={420} y={1700} s={1.0} t={T} rot={-88} pose={{ armL: [-.6, .3], armR: [1.9, -.4], legL: [-.2, .1], legR: [.25, -.2] }} expr="ko" noBlink shadow={false} />
    <g transform="translate(700,1730) rotate(30)"><path d="M-26,40 L-26,-30 Q-26,-56 -12,-70 L12,-70 Q26,-56 26,-30 L26,40 Z" fill="#5a1a14" /><rect x={-28} y={-6} width={56} height={30} fill="#e5383b" /></g>
    {/* душа: полупрозрачный Макс с хвостиком */}
    <g opacity={.72} style={{ filter: 'drop-shadow(0 0 30px #9fe3ff)' }}>
      <path d={`M540,${1620 - up * 300} C${560 + Math.sin(t * 3) * 30},${1700 - up * 200} ${500 + Math.sin(t * 2) * 40},${1760 - up * 100} 470,1700`} stroke="#bff3ff" strokeWidth={40} fill="none" strokeLinecap="round" opacity={.5} />
      <Person x={540} y={1620 - up * 300} s={1.05} t={T} pose={t > s1 ? blendPose({ ...POSES.stand, armL: [-.4, .3], armR: [.4, -.3] }, POSES.shrug, out(win(t, s1, s1 + .15))) : { armL: [-.4, .3], armR: [.4, -.3] }} expr={t > s1 ? 'shock' : 'sad'} mouth={mouth('max', T)} eye={[-.4, .9]} shadow={false} />
    </g>
    <Glow x={540} y={0} r={900} c="#ffffff" o={light} id="soulLight" />
    <path d={`M${540 - 160 * light},-100 L${540 + 160 * light},-100 L${540 + 320 * light},2000 L${540 - 320 * light},2000 Z`} fill="#fffbe8" opacity={light * .7} />
  </Cam><rect width={1080} height={1920} fill="#ffffff" opacity={clamp((t - (d - .5)) / .5)} /></Frame></>); };

// ───────────── Тот свет: очередь из душ, у Макса — золотой талон избранного ─────────────
// призрак v2 (2026-12-01, «призраки очень скучно выглядят»): у каждого — кем был при жизни (портфель и часы, вязание, гарнитура, фотоаппарат,
// удочка, гантеля, кофе), живое лицо, светящееся полупрозрачное тело, колышущийся хвост; look=1 — зло косятся на «избранного»
const Ghost: React.FC<{ x: number; y: number; s: number; t: number; look: number; kind: number }> = ({ x, y, s, t, look, kind }) => {
  const w = Math.sin(t * 3 + x), tail = Array.from({ length: 5 }, (_, i) => `Q${-64 + i * 32 + 16},${-6 + Math.sin(t * 4 + i * 1.3) * 14 + (i % 2 ? 18 : -4)} ${-64 + (i + 1) * 32},${(i % 2 ? -8 : 6)}`).join(' ');
  const angry = look > 0, ex = look * 10;
  return (<g transform={`translate(${x},${y + Math.sin(t * 2 + x) * 10}) scale(${s}) rotate(${w * 3})`}>
    <ellipse cx={0} cy={40} rx={70} ry={12} fill="#8aa0d8" opacity={.25} />
    <Glow x={0} y={-130} r={170} c="#cfe2ff" o={.5} id={'gh' + kind} />
    <path d={`M-80,-6 ${tail} L80,-6 C96,-150 64,-250 0,-250 C-64,-250 -96,-150 -80,-6 Z`} fill="#f4f8ff" opacity={.9} stroke="#b8c8f0" strokeWidth={4} />
    <path d="M-50,-200 Q-30,-232 6,-236" stroke="#fff" strokeWidth={12} opacity={.9} fill="none" strokeLinecap="round" />
    {/* лицо */}
    {[-1, 1].map(sd => <g key={sd}><ellipse cx={sd * 28 + ex} cy={-160} rx={13} ry={angry ? 9 : 18} fill="#2a2a4a" /><circle cx={sd * 28 + ex + 4} cy={-166} r={4} fill="#fff" />
      {angry && <path d={`M${sd * 14 + ex},-184 L${sd * 44 + ex},${-176}`} stroke="#2a2a4a" strokeWidth={6} strokeLinecap="round" />}</g>)}
    <ellipse cx={-48} cy={-130} rx={14} ry={8} fill="#ffb8c8" opacity={.6} /><ellipse cx={48} cy={-130} rx={14} ry={8} fill="#ffb8c8" opacity={.6} />
    {angry ? <path d="M-16,-118 Q0,-128 16,-118" stroke="#2a2a4a" strokeWidth={5} fill="none" strokeLinecap="round" /> : kind === 1 || kind === 6 ? <path d="M-14,-122 L14,-122" stroke="#2a2a4a" strokeWidth={5} strokeLinecap="round" /> : <ellipse cx={0} cy={-120} rx={10} ry={kind === 3 ? 10 : 6} fill="#2a2a4a" />}
    {/* кем был */}
    {kind === 0 && <g><path d="M-8,-104 L8,-104 L12,-40 L0,-28 L-12,-40 Z" fill="#e5383b" /><rect x={60} y={-80} width={70} height={54} rx={6} fill="#6a4a2a" /><rect x={84} y={-92} width={22} height={14} rx={4} fill="none" stroke="#6a4a2a" strokeWidth={5} /><circle cx={-74} cy={-80} r={14} fill="#e8c060" stroke="#8a6a20" strokeWidth={3} /></g>}
    {kind === 1 && <g><path d="M-74,-196 Q0,-280 74,-196 Q60,-150 74,-120 L-74,-120 Q-60,-150 -74,-196 Z" fill="#c86aa8" opacity={.85} /><circle cx={70} cy={-50} r={24} fill="#ff8a5a" /><path d="M40,-80 L100,-20 M60,-90 L96,-14" stroke="#c8b8a0" strokeWidth={5} /></g>}
    {kind === 2 && <g><path d="M-82,-170 Q0,-280 82,-170" stroke="#2a2c38" strokeWidth={12} fill="none" /><rect x={-96} y={-186} width={22} height={44} rx={8} fill="#2a2c38" /><rect x={74} y={-186} width={22} height={44} rx={8} fill="#2a2c38" /><rect x={-30} y={-80} width={60} height={34} rx={6} fill="#14121c" /><rect x={-26} y={-76} width={52} height={26} rx={4} fill="#4ae0ff" /><Glow x={0} y={-130} r={90} c="#4ae0ff" o={.35} id={'ghG' + x} /></g>}
    {kind === 3 && <g><rect x={-40} y={-90} width={80} height={56} rx={8} fill="#2a2c38" /><circle cx={0} cy={-62} r={18} fill="#4a5070" stroke="#9aa" strokeWidth={4} /><path d="M-60,-112 Q0,-96 60,-112" stroke="#ff6a8a" strokeWidth={12} strokeDasharray="10 8" fill="none" /><path d="M-70,-236 L70,-236 L50,-262 L-50,-262 Z" fill="#e8d08a" /></g>}
    {kind === 4 && <g><path d="M70,-60 L150,-300" stroke="#8a6a3a" strokeWidth={6} /><path d={`M150,-300 Q190,-200 ${176 + w * 6},-90`} stroke="#cfd8ff" strokeWidth={2} fill="none" /><path d={`M${170 + w * 6},-90 q16,-10 30,0 q-14,10 -30,0 l-10,-8 l0,16 Z`} fill="#4ac0ff" /><path d="M-74,-226 Q0,-266 74,-226 L84,-212 L-84,-212 Z" fill="#5a7a4a" /></g>}
    {kind === 5 && <g><rect x={-130} y={-70} width={260} height={16} rx={6} fill="#5a5e70" /><rect x={-150} y={-94} width={30} height={64} rx={8} fill="#2a2c38" /><rect x={120} y={-94} width={30} height={64} rx={8} fill="#2a2c38" /><path d="M-74,-212 L74,-212" stroke="#e5383b" strokeWidth={14} /></g>}
    {kind === 6 && <g><rect x={50} y={-94} width={44} height={54} rx={6} fill="#fffaf0" stroke="#c8b8a0" strokeWidth={3} /><rect x={50} y={-80} width={44} height={14} fill="#7a4a2a" />{[0, 1].map(i => <path key={i} d={`M${64 + i * 14},-100 q6,-12 0,-24`} stroke="#fff" strokeWidth={4} opacity={.6} fill="none" />)}<text x={-30} y={-250 - ((t * 20) % 40)} fontSize={34} fontWeight={900} fill="#8aa0d8" opacity={.8} fontFamily="Unb, Mont">z</text></g>}
    {kind === 7 && <g><path d="M-60,-232 L-40,-290 L-14,-240 Z M60,-232 L40,-290 L14,-240 Z" fill="#f4f8ff" stroke="#b8c8f0" strokeWidth={4} /><path d={`M70,-40 Q${120 + w * 20},-80 ${110 + w * 10},-150`} stroke="#f4f8ff" strokeWidth={14} fill="none" strokeLinecap="round" />{[-1, 1].map(sd => <path key={sd} d={`M${sd * 40},-128 l${sd * 50},-8 M${sd * 40},-120 l${sd * 50},6`} stroke="#8aa0c8" strokeWidth={3} />)}</g>}
    {angry && <g opacity={.8}>{[0, 1].map(i => { const k = (t * 1.4 + i * .5) % 1; return <path key={i} d={`M${60 + i * 20},${-230 - k * 60} q10,-10 0,-20 q-10,-10 0,-20`} stroke="#ff6a6a" strokeWidth={5} fill="none" opacity={1 - k} />; })}</g>}
  </g>); };
export const HallGold: React.FC<P> = ({ t, T }) => { const g0 = WORD_AT('e1', 6) - SHOT.hall.a - .1, b0 = WORD_AT('e1', 7) - SHOT.hall.a + .6, tk = spr(t, g0, { damping: 11 }), board = out(win(t, b0, b0 + .3)), cheer = t > SHOT.hall.b - SHOT.hall.a - 1.2, fadeIn = clamp(1 - t / .5);
  return (<><Frame bg="#eef7ff"><Cam z={lerp(1.0, 1.08, io(win(t, 0, dur('hall'))))}><Hall t={T} />
    {Array.from({ length: 10 }, (_, i) => 9 - i).map(i => <Ghost key={i} x={130 + i * 52} y={1150 + i * 2} s={.42 - i * .02} t={T + i} look={t > g0 ? 1 : 0} kind={(i * 3 + 1) % 8} />)}
    <Ghost x={170} y={1640} s={.85} t={T} look={t > g0 ? 1 : 0} kind={0} /><Ghost x={400} y={1680} s={.8} t={T + 1} look={t > g0 ? 1 : 0} kind={2} /><Ghost x={960} y={1620} s={.7} t={T + 2} look={t > g0 ? 1 : 0} kind={1} />
    <Person x={720} y={1780} s={1.1} t={T} pose={cheer ? blendPose(POSES.stand, POSES.armsUp, spr(t, SHOT.hall.b - SHOT.hall.a - 1.2, { damping: 9 })) : { armL: [-1.2, -.3], armR: [.12, -.15] }} expr={cheer ? 'happy' : t > g0 ? 'shock' : 'neutral'} mouth={mouth('max', T)} eye={[-.6, .1]} />
    <rect x={160} y={340} width={760} height={190} rx={24} fill="#eef7ff" opacity={board * .72} />
  </Cam><rect width={1080} height={1920} fill="#fff" opacity={fadeIn} /></Frame>
    {t > g0 && t < b0 + .1 && <div style={html({ left: 250, top: 560, width: 580, transform: `rotate(-5deg) scale(${tk})`, background: 'linear-gradient(135deg,#fff3b0,#ffc94d)', border: '6px solid #b8860b', borderRadius: 18, boxShadow: '0 0 60px #ffd23f', textAlign: 'center', padding: '22px 10px' })}>
      <div style={{ fontSize: 34, fontWeight: 900, color: '#7a5200', fontFamily: DISPLAY }}>ТАЛОН</div><div style={{ fontSize: 50, fontWeight: 900, color: '#5a3a00', lineHeight: 1.1, fontFamily: DISPLAY }}>★ ИЗБРАННЫЙ ★</div>
      <div style={{ fontSize: 30, fontWeight: 800, color: '#7a5200', marginTop: 6 }}>ОДИН НА ТЫСЯЧУ ЛЕТ</div></div>}
    {t > b0 && <div style={html({ left: 140, top: 600, width: 800, transform: `scale(${lerp(.6, 1, board)})`, opacity: board, ...rpgPanel('#ffd23f'), borderRadius: 28, textAlign: 'center', padding: '22px 0', fontFamily: DISPLAY })}><Corners col="#ffd23f" /><Shine t={t} />
      <div style={{ fontSize: 46, fontWeight: 900, color: '#9fe3ff' }}>ВНЕ ОЧЕРЕДИ</div><div style={{ fontSize: 96, fontWeight: 900, color: '#ffd23f', lineHeight: 1.1 }}>★ → ОКНО 3</div></div>}</>); };

// ───────────── Простая инфографика «Система героя» ─────────────
export const Lore2Simple: React.FC<P> = ({ t }) => { const rows: [string, string, string, string, number][] = [['⚔', 'СИЛА', 'растёт с опытом', '#ff8a5a', .3], ['❤', 'ЗДОРОВЬЕ', 'растёт с опытом', '#ff4a6a', 1.0], ['✦', 'АУРА', 'за победы и эпик', '#ffc94d', 2.2]];
  const art = (<g>{rows.map(([ic, nm, txt, col, t0], i) => { const k = out(win(t, t0, t0 + .4));
    return (<g key={i} opacity={clamp(k * 2)} transform={`translate(${(1 - k) * -40},${i * 125})`}><rect x={0} y={0} width={860} height={105} rx={22} fill="rgba(255,255,255,.07)" stroke={col} strokeWidth={4} />
      <text x={40} y={72} fontSize={56}>{ic}</text><text x={120} y={70} fontSize={48} fontWeight={900} fill={col} fontFamily="Mont">{nm}</text><text x={830} y={68} fontSize={36} fontWeight={800} textAnchor="end" fill="#fff" fontFamily="Mont">{txt}</text></g>); })}</g>);
  return <InfoStand t={t} num="ЗАКОН №2" title="Система героя" art={art} col="#ffc94d" top={420} lines={[{ t: 3.2, icon: '✖', text: 'Позор — минус аура', col: '#ff5a5a', big: true }]} />; };

// ───────────── Король демонов сидит на троне ─────────────
export const Silh: React.FC<{ x: number; y: number; s: number; kind: 'succ' | 'knight'; t: number }> = ({ x, y, s, kind, t }) => (<g transform={`translate(${x},${y}) scale(${s})`}>
  {kind === 'succ' ? <><path d="M-60,0 L-40,-300 Q0,-330 40,-300 L60,0 Z" fill="#12060e" /><circle cx={0} cy={-360} r={56} fill="#12060e" /><path d="M-30,-400 L-60,-470 L-10,-410 M30,-400 L60,-470 L10,-410" fill="#12060e" stroke="#12060e" strokeWidth={10} />
    <path d="M-40,-260 L-220,-420 L-170,-300 L-220,-260 Z M40,-260 L220,-420 L170,-300 L220,-260 Z" fill="#12060e" />{[-1, 1].map(sd => <ellipse key={sd} cx={sd * 20} cy={-362} rx={9} ry={5} fill="#ff3aa8" />)}</>
    : <><path d="M-90,0 L-80,-330 Q0,-360 80,-330 L90,0 Z" fill="#0c0a10" /><rect x={-50} y={-470} width={100} height={130} rx={30} fill="#0c0a10" /><rect x={-36} y={-420} width={72} height={10} fill="#5affd9" opacity={.8 + .2 * Math.sin(t * 5)} />
      <rect x={110} y={-520} width={18} height={520} fill="#0c0a10" /><path d="M119,-520 L90,-580 L148,-580 Z" fill="#0c0a10" /></>}</g>);
export const ThroneSeated: React.FC<P> = ({ t, T }) => { const bx = 540, by = 1380, s = 1.1; /* v2: нижний ракурс, наезд на лицо, тряска на «посмел» */ const sh = shake(t, (WORD_AT('m2', 4) - T + t), 10, .4);
  return (<Frame bg="#1a0a1e"><Cam z={lerp(1.0, 1.14, io(win(t, 0, dur('throne'))))} fy={820} dx={sh[0]} dy={sh[1]}><Throne t={T} />
    <Silh x={130} y={1640} s={1.0} kind="succ" t={T} /><Silh x={950} y={1640} s={1.0} kind="knight" t={T} />
    {/* подлокотники трона */}
    {[-1, 1].map(sd => <g key={sd}><rect x={bx + sd * 300 - 80} y={by - 20} width={160} height={80} rx={18} fill="#2a1424" /><rect x={bx + sd * 300 - 70} y={by + 60} width={140} height={360} fill="#1a0c18" />
      <path d={`M${bx + sd * 300 - 80},${by - 20} L${bx + sd * 300 + 80},${by - 20}`} stroke="#5a2a3a" strokeWidth={10} /></g>)}
    {/* ноги сидя: кожаные бёдра вперёд, сапоги */}
    {[-1, 1].map(sd => <g key={'l' + sd}><path d={`M${bx + sd * 40},${by + 40} L${bx + sd * 230},${by + 40} L${bx + sd * 250},${by + 230} L${bx + sd * 60},${by + 240} Z`} fill="#1c1820" />
      <path d={`M${bx + sd * 80},${by + 230} L${bx + sd * 230},${by + 230} L${bx + sd * 220},${by + 470} L${bx + sd * 100},${by + 470} Z`} fill="#141118" />
      <path d={`M${bx + sd * 70},${by + 460} L${bx + sd * 250},${by + 460} L${bx + sd * 260},${by + 520} L${bx + sd * 60},${by + 520} Z`} fill="#0a080c" /></g>)}
    <KingBull x={bx} y={by + 30} s={s} t={T} mouth={mouth('king', T)} />
    <g transform={`translate(${bx + 250 * s},${by + 30 - 160 * s}) scale(.2)`}><Goose x={0} y={120} s={1} t={T} state="ko" rot={90} /></g>
  </Cam></Frame>); };

// ───────────── Прогулка: Макс и Желе идут по лесной тропе ─────────────
export const walkPose = (ph: number) => { const r = runPose(ph); return { armL: [r.armL[0] * .5, -.3] as [number, number], armR: [r.armR[0] * .5, .3] as [number, number], legL: [r.legL[0] * .7, r.legL[1] * .55] as [number, number], legR: [r.legR[0] * .7, r.legR[1] * .55] as [number, number], lean: .03 }; };
export const Walk: React.FC<P> = ({ t, T }) => { const sp = 160, V = 420, off = (t * V) % 2160, ph = t * V / 300 * Math.PI; /* шаг 300 px = ход опорной ноги: стопа стоит на земле */
  return (<Frame bg="#9c7ad8"><Cam z={1.04}><Pond t={T} />
    {[0, 1].map(k => <g key={k} transform={`translate(${-off + k * 2160},0)`}>{Array.from({ length: 9 }, (_, i) => <PaintTree key={i} x={i * 240 + 60} y={1480} h={720 + (i % 3) * 80} t={T} i={i} far={0} />)}</g>)}
    <rect x={0} y={1460} width={1080} height={460} fill="#4f9e5a" /><path d="M0,1600 L1080,1600 L1080,1720 L0,1720 Z" fill="#d8b888" /><path d="M0,1612 L1080,1612" stroke="#f0d8a8" strokeWidth={6} opacity={.7} />{Array.from({ length: 12 }, (_, i) => { const x = ((i * 130 - t * 420 * 1.0) % 1560 + 1560) % 1560 - 240; return <ellipse key={'pb' + i} cx={x} cy={1660 + (i % 3) * 18} rx={14} ry={7} fill="#a88a5a" />; })}
    <Person x={470} y={1690 - Math.abs(Math.cos(ph)) * 12} s={1.05} t={T} pose={walkPose(ph)} hold="pan" expr="neutral" mouth={mouth('max', T)} eye={[.8, 0]} />
    {Array.from({ length: 6 }, (_, i) => { const fx = ((1300 - t * V * 1.8 + i * 400) % 2400 + 2400) % 2400 - 200; return <path key={i} d={`M${fx},1920 Q${fx - 20},1640 ${fx + 30},1480`} stroke="#1f4a2a" strokeWidth={40} fill="none" strokeLinecap="round" />; })}
    <Slime x={740} y={1730 - Math.abs(Math.sin(t * 5)) * 70} s={1.05 * SLIME_GROUND} t={T} mouth={mouth('slime', T)} squish={1 - Math.abs(Math.sin(t * 5))} look={[-.8, -.3]} />
  </Cam></Frame>); };

// ───────────── Развилка: Макс и Желе, чиби-Желе спрашивает зрителей ─────────────
export const ForkAsk: React.FC<P> = ({ t, T }) => { const look = t < 1.6 ? -1 : t < 2.6 ? 1 : Math.sin(t * 3), point = clamp((t - .75) / .3), hop = io(win(t, .05, .6)); /* Желе прыгает с земли к камере — поэтому крупнее */
  return (<Frame bg="#ff9a7a"><Cam z={lerp(1.0, 1.05, t / dur('forkAsk'))}><Fork t={T} />
    <Person x={190} y={1540} s={.74} t={T} pose={POSES.stand} hold="pan" expr="neutral" eye={[look * .8, -.5]} headTilt={look * 5} />
    <ellipse cx={lerp(450, 690, hop)} cy={1530} rx={lerp(50, 110, hop)} ry={14} fill="#000" opacity={.18} />
    <ChibiSlime x={lerp(450, 690, hop)} y={lerp(1500, 1160, hop) - Math.sin(hop * Math.PI) * 170} s={lerp(.24, .7, hop)} t={T} mouth={mouth('slime', T)} point={point} look={look} />
  </Cam></Frame>); };

// ───────────── Сплит-экран выбора: эльфийка или дракон ─────────────
const ElfSide: React.FC<{ t: number }> = ({ t }) => (<g>{/* v2: волшебный лес — лучи сквозь кроны, стволы в глубину, руны, грибы, туман */}
  <defs><linearGradient id="elfBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a2a2a" /><stop offset=".5" stopColor="#14503a" /><stop offset="1" stopColor="#0a2a1e" /></linearGradient>
    <linearGradient id="elfRay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d8ffe8" stopOpacity=".5" /><stop offset="1" stopColor="#d8ffe8" stopOpacity="0" /></linearGradient>
    <linearGradient id="elfFog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfffe0" stopOpacity="0" /><stop offset="1" stopColor="#bfffe0" stopOpacity=".35" /></linearGradient></defs>
  <rect width={540} height={1920} fill="url(#elfBg)" />
  {[[60, 60, .45], [470, 50, .45], [160, 90, .7], [400, 110, .75], [-10, 150, 1], [540, 160, 1]].map(([x, w, d], i) => <g key={i} opacity={.5 + d * .5}>
    <rect x={x - w / 2} y={0} width={w} height={1920} fill={d < .6 ? '#1f5a4a' : d < .9 ? '#163e30' : '#0c2418'} />
    <rect x={x - w / 2} y={0} width={w * .25} height={1920} fill="#7dffb0" opacity={.12} />
    {d > .6 && [500, 980, 1400].map(y => <text key={y} x={x} y={y + i * 40} textAnchor="middle" fontSize={w * .4} fill="#7dffd0" opacity={.35 + .3 * Math.sin(t * 2 + i + y)} fontFamily="serif">ᛟ</text>)}</g>)}
  {[0, 1, 2].map(i => <path key={i} d={`M${120 + i * 140},0 L${40 + i * 160 + Math.sin(t * .5 + i) * 20},1800 L${110 + i * 160 + Math.sin(t * .5 + i) * 20},1800 L${170 + i * 140},0 Z`} fill="url(#elfRay)" opacity={.55 + .2 * Math.sin(t + i)} />)}
  <Glow x={270} y={760} r={460} c="#7dffb0" o={.35} id="elfS" />
  <Elf x={270} y={1180} s={1.0} t={t} />
  <path d="M0,1700 Q270,1640 540,1700 L540,1920 L0,1920 Z" fill="#0c2418" />
  {[[70, 1700], [140, 1730], [430, 1710], [480, 1740]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><rect x={-6} y={-40} width={12} height={40} fill="#e8f0d8" /><ellipse cx={0} cy={-40} rx={30} ry={16} fill="#5affc8" /><Glow x={0} y={-40} r={50} c="#5affc8" o={.5 + .3 * Math.sin(t * 2 + i)} id={`elM${i}`} /></g>)}
  <rect y={1300} width={540} height={620} fill="url(#elfFog)" />
  <Motes n={34} t={t} c="#d8ffe8" seed={61} area={[0, 200, 540, 1500]} vy={-26} size={8} /></g>);
const DragonSide: React.FC<{ t: number }> = ({ t }) => { const r = Math.max(0, Math.sin(t * 2.2)), f = Math.max(0, r - .45) / .55;
  return (<g>{/* v2: логово в вулкане — скалы с подсветкой лавы, гора золота, лава, дым; дракон DragonLord */}
  <defs><linearGradient id="drBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c0406" /><stop offset=".6" stopColor="#3a0c0c" /><stop offset="1" stopColor="#8a2a10" /></linearGradient></defs>
  <rect width={540} height={1920} fill="url(#drBg)" />
  <path d="M-40,0 L-40,1920 L80,1920 L60,1300 L120,900 L60,500 L110,0 Z M580,0 L580,1920 L470,1920 L520,1200 L480,700 L540,300 Z" fill="#140606" />
  <path d="M60,1300 L120,900 L60,500 M520,1200 L480,700 L540,300" stroke="#ff6a1a" strokeWidth={6} fill="none" opacity={.4} />
  <Glow x={270} y={1500} r={600} c="#ff5a1a" o={.45} id="drS" />
  <DragonLord t={t} roar={r * .8} />
  {f > 0 && <g opacity={f} transform={`translate(${30 + Math.sin(t * .9) * 10},${800})`}><path d={`M0,0 Q${-120 - f * 60},${-40} ${-260 - f * 120},${20 + Math.sin(t * 30) * 14} Q${-120 - f * 60},${80} 10,40 Z`} fill="#ff8a1a" /><path d={`M0,10 Q${-90 - f * 40},-10 ${-170 - f * 80},24 Q${-90 - f * 40},56 6,32 Z`} fill="#ffe27a" /></g>}
  {/* гора золота с бликами */}
  <path d="M0,1920 L0,1720 Q130,1620 270,1690 Q400,1610 540,1700 L540,1920 Z" fill="#c8901e" />
  {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={(i * 47) % 540} cy={1720 + (i * 37) % 160} r={14} fill={i % 3 ? '#ffd23f' : '#e8a82a'} stroke="#8a5a10" strokeWidth={3} />)}
  {Array.from({ length: 5 }, (_, i) => { const k = (t * .8 + i * .2) % 1; return <path key={'g' + i} d={`M${60 + i * 100},${1730 + (i % 2) * 60} m-14,0 l14,-4 l14,4 l-14,4 Z M${60 + i * 100},${1716 + (i % 2) * 60} l4,14 l-4,14 l-4,-14 Z`} fill="#fff" opacity={Math.sin(k * 3.14)} />; })}
  <Motes n={30} t={t} c="#ffb04a" seed={63} area={[0, 400, 540, 1300]} vy={-70} size={6} /></g>); };
export const Split: React.FC<P> = ({ t, T }) => (<Choice t={t} left={{ title: 'ЭЛЬФИЙКИ', sub: 'ЛЕС ЭЛЬФИЕК', col: '#7dffb0', art: <ElfSide t={T} /> }} right={{ title: 'ДРАКОН', sub: 'ЛОГОВО ДРАКОНА', col: '#ff9a5a', art: <DragonSide t={T} /> }}
  center={<div style={html({ left: 0, width: 1080, top: 1330, textAlign: 'center', opacity: out(win(t, 1.2, 1.4)) })}><div style={{ transform: `scale(${spr(t, 1.2, { damping: 10 })})`, fontWeight: 900, fontSize: 70, lineHeight: 1.08, color: '#ffd23f', WebkitTextStroke: '13px #14121c', paintOrder: 'stroke fill' }}>ПИШИТЕ В КОММЕНТАХ:<br /><span style={{ color: '#7dffb0' }}>А</span><span style={{ color: '#fff' }}> или </span><span style={{ color: '#ff9a5a' }}>Б</span><span style={{ color: '#fff' }}>?</span></div>
    <div style={{ marginTop: 26, opacity: out(win(t, 2.2, 2.5)) }}><span style={{ background: '#ffd23f', color: '#14121c', fontWeight: 900, fontSize: 40, padding: '8px 24px', borderRadius: 12 }}>СЕРИЯ 2 — ПО ВАШЕМУ ВЫБОРУ</span></div></div>} />);
