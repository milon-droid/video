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
import { Trail } from '../bg/Trail';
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
  return (<><Frame bg="#9c7ad8"><Cam z={1.04}><Trail t={T} go={t * V} />{/* v15: тропа вместо пруда */}
    {[0, 1].map(k => <g key={k} transform={`translate(${-off + k * 2160},0)`}>{Array.from({ length: 4 }, (_, i) => <PaintTree key={i} x={i * 540 + 140} y={1480} h={640 + (i % 2) * 120} t={T} i={i} far={0} />)}</g>)}
    <rect x={0} y={1460} width={1080} height={460} fill="#4f9e5a" /><path d="M0,1600 L1080,1600 L1080,1720 L0,1720 Z" fill="#d8b888" /><path d="M0,1612 L1080,1612" stroke="#f0d8a8" strokeWidth={6} opacity={.7} />{Array.from({ length: 12 }, (_, i) => { const x = ((i * 130 - t * 420 * 1.0) % 1560 + 1560) % 1560 - 240; return <ellipse key={'pb' + i} cx={x} cy={1660 + (i % 3) * 18} rx={14} ry={7} fill="#a88a5a" />; })}
    <Person x={470} y={1690 - Math.abs(Math.cos(ph)) * 12} s={1.05} t={T} pose={walkPose(ph)} hold="pan" expr="neutral" mouth={mouth('max', T)} eye={[.8, 0]} />
    {Array.from({ length: 6 }, (_, i) => { const fx = ((1300 - t * V * 1.8 + i * 400) % 2400 + 2400) % 2400 - 200; return <path key={i} d={`M${fx},1920 Q${fx - 20},1640 ${fx + 30},1480`} stroke="#1f4a2a" strokeWidth={40} fill="none" strokeLinecap="round" />; })}
    <Slime x={740} y={1730 - Math.abs(Math.sin(t * 5)) * 70} s={1.05 * SLIME_GROUND} t={T} mouth={mouth('slime', T)} squish={1 - Math.abs(Math.sin(t * 5))} look={[-.8, -.3]} />
  </Cam></Frame><JellyDex t={t} T={T} /></>); };
// v17 («информацию про желе — когда идут и Бобик спрашивает куда; окно покреативнее; слабость не указывать»):
// окно-желе: прицел ловит Желе → сверху плюхается желейная плашка (качается, с подтёками), пузырьки-факты, шкала дружелюбия зашкаливает → плашка стекает вниз
const JellyDex: React.FC<{ t: number; T: number }> = ({ t, T }) => { const d = dur('walk'), drop = spr(t, .25, { damping: 9, stiffness: 140 }), melt = io(win(t, d - .55, d - .05));
  const L = 80, Tp = 380, Wd = 920, Ht = 470, wob = (x: number, k: number) => Math.sin(x * .02 + T * 4 + k) * 10 * (1 - melt * .5);
  const top = Array.from({ length: 24 }, (_, i) => { const x = L + i * Wd / 23; return `${x},${Tp + wob(x, 0)}`; }).join(' L');
  const drips: [number, number, number][] = [[L + 70, 46, .2], [L + 330, 30, 1.1], [L + 640, 58, 2.3], [L + 840, 38, .7]];
  const bot = Array.from({ length: 24 }, (_, i) => { const x = L + Wd - i * Wd / 23; return `${x},${Tp + Ht + wob(x, 2)}`; }).join(' L');
  const fill = clamp((t - 1.5) / .9), over = spr(t, 2.45, { damping: 7 }), pct = Math.round(fill * 100 + (t > 2.45 ? 900 * clamp((t - 2.45) / .25) : 0));
  const facts: [string, string][] = [['🫧', 'слайм-проводник'], ['🗣', 'болтает без умолку']];
  const rt = clamp(t / .5), rk = 1 - out(win(t, .45, .7));
  return (<><svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
    {rk > 0 && <g transform={`translate(748,1640) scale(${lerp(2.2, 1, out(rt))}) rotate(${(1 - rt) * 90})`} opacity={rk}>{[0, 1, 2, 3].map(i => <path key={i} transform={`rotate(${i * 90})`} d="M-150,-90 L-150,-150 L-90,-150" stroke="#7dffb0" strokeWidth={12} fill="none" strokeLinecap="round" />)}<circle r={14} fill="#7dffb0" /></g>}
    <g transform={`translate(540,${Tp}) scale(${1 + (1 - drop) * .25 - melt * .1},${drop * (1 + melt * .5)}) translate(-540,${-Tp + melt * 260})`} opacity={1 - melt * .9}>
      <defs><linearGradient id="jdG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8affc0" stopOpacity=".95" /><stop offset="1" stopColor="#1f9a6a" stopOpacity=".95" /></linearGradient></defs>
      <path d={`M${top} L${bot} Z`} fill="url(#jdG)" stroke="#d8ffe8" strokeWidth={6} />
      {drips.map(([x, w, ph], i) => { const len = 60 + 50 * (.5 + .5 * Math.sin(T * 1.6 + ph)) + melt * 220; return <g key={i}><path d={`M${x - w / 2},${Tp + Ht - 4} L${x - w / 2},${Tp + Ht + len} A${w / 2},${w / 2} 0 0 0 ${x + w / 2},${Tp + Ht + len} L${x + w / 2},${Tp + Ht - 4} Z`} fill="#1f9a6a" /><ellipse cx={x - w * .2} cy={Tp + Ht + len - 4} rx={w * .12} ry={w * .2} fill="#fff" opacity={.5} /></g>; })}
      <path d={`M${L + 40},${Tp + 40} Q${L + 300},${Tp + 10} ${L + 560},${Tp + 34}`} stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" opacity={.45} />
      {Array.from({ length: 9 }, (_, i) => { const y = Tp + Ht - ((T * 70 + i * 61) % (Ht - 30)); return <circle key={i} cx={L + 40 + ((i * 113) % (Wd - 80))} cy={y} r={6 + (i % 3) * 5} fill="none" stroke="#fff" strokeWidth={3} opacity={.35} />; })}
      <circle cx={L + 150} cy={Tp + 150} r={105} fill="#0c3a28" stroke="#d8ffe8" strokeWidth={6} />
      <g clipPath="url(#jdC)"><clipPath id="jdC"><circle cx={L + 150} cy={Tp + 150} r={100} /></clipPath><Slime x={L + 150} y={Tp + 225 - Math.abs(Math.sin(T * 5)) * 12} s={.75} t={T} squish={1 - Math.abs(Math.sin(T * 5))} look={[.3, -.2]} mouth={.2} /></g>
    </g></svg>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `540px ${Tp}px`, transform: `scale(${1 + (1 - drop) * .25 - melt * .1},${drop * (1 + melt * .5)}) translateY(${melt * 260}px)`, opacity: 1 - melt * .95, fontFamily: DISPLAY }}>
      <div style={{ position: 'absolute', left: L + 290, top: Tp + 34, fontSize: 28, letterSpacing: 4, color: '#0c3a28', fontWeight: 900 }}>СОЮЗНИК · УР. 1</div>
      <div style={{ position: 'absolute', left: L + 284, top: Tp + 62, fontSize: 120, lineHeight: 1, fontWeight: 900, color: '#fff', WebkitTextStroke: '12px #0c3a28', paintOrder: 'stroke fill', transform: `rotate(${Math.sin(T * 3) * 2}deg)` }}>ЖЕЛЕ</div>
      <div style={{ position: 'absolute', left: L + 40, top: Tp + 272, width: Wd - 80, display: 'flex', flexWrap: 'wrap', gap: 12 }}>{facts.map(([ic, tx], i) => { const k = spr(t, .75 + i * .24, { damping: 8 }); return <div key={i} style={{ transform: `scale(${k}) rotate(${[-2, 2, -1][i]}deg)`, background: '#fff', color: '#0c3a28', borderRadius: 40, padding: '6px 20px', fontSize: 32, whiteSpace: 'nowrap', fontWeight: 800, fontFamily: FONT, boxShadow: '0 6px 0 #0c3a28' }}>{ic} {tx}</div>; })}</div>
      <div style={{ position: 'absolute', left: L + 40, top: Tp + 400, width: Wd - 80, display: 'flex', alignItems: 'center', gap: 16, opacity: clamp((t - 1.35) / .15) }}>
        <div style={{ fontSize: 30, fontWeight: 900, color: '#0c3a28', whiteSpace: 'nowrap' }}>ДРУЖЕЛЮБНОСТЬ</div>
        <div style={{ flex: 1, height: 34, borderRadius: 17, background: 'rgba(12,58,40,.45)', overflow: 'visible', position: 'relative' }}><div style={{ width: `${Math.min(100, fill * 100)}%`, height: '100%', borderRadius: 17, background: t > 2.45 ? '#ff5a8a' : '#fff' }} /></div>
        <div style={{ fontSize: 46, fontWeight: 900, color: t > 2.45 ? '#ff5a8a' : '#fff', WebkitTextStroke: '6px #0c3a28', paintOrder: 'stroke fill', transform: `scale(${t > 2.45 ? .7 + over * .5 : 1}) rotate(${t > 2.45 ? -8 : 0}deg)`, minWidth: 170, textAlign: 'right' }}>{pct}%</div></div>
      {t > 2.45 && [0, 1, 2, 3, 4].map(i => { const k = t - 2.45 - i * .06; return k > 0 && <div key={i} style={{ position: 'absolute', left: 640 + Math.sin(i * 2.3) * 120 * k * 2, top: Tp + 380 - 300 * k + 160 * k * k, fontSize: 54, opacity: clamp(1.4 - k) }}>💚</div>; })}
    </div></>); };

// v16: «перед "куда мы идём" — их знакомство: что за желе и что это за мир; интерактивно, динамично, разными кадрами»
const H = (st: React.CSSProperties): React.CSSProperties => ({ position: 'absolute', fontFamily: DISPLAY, ...st });
// 1) карточка персонажа «ЖЕЛЕ»: стоп-кадр, наезд, характеристики выщёлкиваются
export const MeetSlime: React.FC<P> = ({ t, T }) => { const z = lerp(1.0, 1.25, out(win(t, 0, .35))), card = spr(t, .2, { damping: 12 });
  const rows: [string, string][] = [['ВИД', 'слайм-проводник'], ['УРОВЕНЬ', '1 (как и ты)'], ['НАВЫК', 'болтать без умолку'], ['СЛАБОСТЬ', 'солнце, соль, гуси']];
  return (<><Frame bg="#7ac8a0"><Cam z={z} fy={1250}><Trail t={T} go={0} /><rect x={0} y={1460} width={1080} height={460} fill="#4f9e5a" />
    <Person x={300} y={1760} s={1.0} t={T} hold="pan" expr="deadpan" eye={[.9, .2]} headTilt={6} />
    <Slime x={720} y={1720 - Math.abs(Math.sin(t * 4)) * 30} s={2.3} t={T} squish={1 - Math.abs(Math.sin(t * 4))} look={[-.4, -.6]} mouth={.3 + .3 * Math.sin(t * 12)} /></Cam></Frame>
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 66% 75%, transparent 30%, rgba(10,30,20,.55) 80%)' }} />
    <div style={H({ left: 90, top: 260, width: 900, transform: `translateX(${(1 - card) * -1100}px) rotate(-2deg)`, ...rpgPanel('#7dffb0', { padding: '24px 34px', borderRadius: 24 }) })}><Corners col="#7dffb0" />
      <div style={{ fontSize: 26, color: '#7dffb0', letterSpacing: 6 }}>◆ НОВЫЙ СОЮЗНИК</div>
      <div style={{ fontSize: 86, fontWeight: 900, color: '#fff', lineHeight: 1.05, textShadow: '0 0 26px #3aff8a' }}>ЖЕЛЕ</div>
      {rows.map(([a, b], k) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 32, color: '#e8fff0', marginTop: 10, opacity: clamp((t - .45 - k * .22) / .12), transform: `translateX(${(1 - clamp((t - .45 - k * .22) / .15)) * 60}px)` }}>
        <span style={{ color: '#9adfb8' }}>{a}</span><span style={{ fontFamily: FONT, fontWeight: 800 }}>{b}</span></div>)}</div>
    <div style={H({ left: 600, top: 1160, fontSize: 40, color: '#fff', fontWeight: 900, padding: '8px 20px', background: '#1a3a2a', borderRadius: 16, transform: `scale(${spr(t, 1.3, { damping: 9 })}) rotate(4deg)` })}>ДРУЖЕЛЮБНОСТЬ: 100% 💚</div></>); };
// 2) карта Эльдории: метки выпрыгивают, пунктир маршрута, «ВЫ ЗДЕСЬ»
export const MeetWorld: React.FC<P> = ({ t, T }) => { const z = lerp(1.15, 1.0, out(win(t, 0, .5)));
  const pins: [string, string, number, number, string][] = [['🌙🌙', 'Две луны', 760, 330, '#c8b8ff'], ['🏝', 'Летающие острова', 270, 520, '#9fd8ff'], ['🦢', 'Пруд с гусём-шпионом', 330, 1030, '#7fd6e6'], ['☠', 'Земли демонов', 790, 760, '#ff4a3a'], ['🍄', 'Лес-гриб', 700, 1260, '#ff8ac8'], ['📍', 'ВЫ ЗДЕСЬ', 470, 1450, '#ffd23f']];
  return (<><Frame bg="#2a1f45"><Cam z={z}>
    <defs><radialGradient id="mwBg" cx=".5" cy=".45" r=".7"><stop offset="0" stopColor="#3a2a6a" /><stop offset="1" stopColor="#140c28" /></radialGradient></defs>
    <rect width={1080} height={1920} fill="url(#mwBg)" />
    {Array.from({ length: 13 }, (_, i) => <path key={'g' + i} d={`M${i * 90},150 L${i * 90},1700 M0,${150 + i * 120} L1080,${150 + i * 120}`} stroke="#7a6ac8" strokeWidth={1.5} opacity={.18} />)}
    {/* материк + острова-пятна */}
    <path d="M140,900 C120,700 260,620 420,660 C560,560 760,560 880,700 C1000,820 960,1050 900,1180 C860,1380 700,1520 520,1540 C330,1560 180,1420 170,1240 C110,1120 160,1000 140,900 Z" fill="#4f9e6a" stroke="#b8ffb8" strokeWidth={6} opacity={.9} />
    <path d="M680,620 C760,600 900,660 930,760 C950,880 860,900 780,880 C700,860 640,720 680,620 Z" fill="#5a1a2a" stroke="#ff4a3a" strokeWidth={5} />
    {[[270, 520, 70], [420, 400, 44], [880, 420, 50]].map(([x, y, r], k) => <ellipse key={k} cx={x} cy={y + Math.sin(t * 2 + k) * 8} rx={r} ry={r * .5} fill="#7fbf8a" stroke="#dff" strokeWidth={4} />)}
    <ellipse cx={330} cy={1030} rx={90} ry={50} fill="#7fd6e6" />
    <path d={`M470,1450 C420,1300 330,1180 330,1030 C330,900 600,900 790,760`} stroke="#ffd23f" strokeWidth={8} fill="none" strokeDasharray="22 18" strokeDashoffset={-t * 80} opacity={clamp((t - .9) / .3)} />
  </Cam></Frame>
    <div style={H({ left: 0, top: 110, width: 1080, textAlign: 'center', fontSize: 30, color: '#c8b8ff', letterSpacing: 8 })}>КАРТА МИРА</div>
    <div style={H({ left: 0, top: 150, width: 1080, textAlign: 'center', fontSize: 92, fontWeight: 900, color: '#fff', textShadow: '0 0 30px #8a5aff', transform: `scale(${spr(t, 0, { damping: 11 })})` })}>ЭЛЬДОРИЯ</div>
    {pins.map(([e, txt, x, y, col], k) => { const k0 = spr(t, .15 + k * .17, { damping: 9 }); return <div key={k} style={H({ left: x - 200, top: y - 70, width: 400, textAlign: 'center', transform: `scale(${k0}) translateY(${Math.sin(t * 4 + k) * 6}px)` })}>
      <div style={{ fontSize: 66 }}>{e}</div><div style={{ display: 'inline-block', fontSize: 28, fontWeight: 900, color: '#14102a', background: col, borderRadius: 12, padding: '4px 14px' }}>{txt}</div></div>; })}</>); };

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
  {/* v15 (2026-12-01, «лес эльфиек понаполненнее… и пускай эльфийка тоже двигается»): домики в кронах, фонарики, лианы с цветами, качели, подружки вдали */}
  {[[40, 520, 1], [500, 760, -1]].map(([x, y, sd], i) => <g key={'th' + i} transform={`translate(${x},${y})`}>
    <ellipse cx={sd * 40} cy={0} rx={90} ry={70} fill="#2a5a3a" /><path d={`M${sd * 40 - 90},-10 Q${sd * 40},-110 ${sd * 40 + 90},-10 Z`} fill="#1f4a30" />
    <circle cx={sd * 40} cy={6} r={28} fill="#ffe27a" opacity={.85 + .15 * Math.sin(t * 3 + i)} /><path d={`M${sd * 40 - 28},6 L${sd * 40 + 28},6 M${sd * 40},-22 L${sd * 40},34`} stroke="#5a3a1a" strokeWidth={5} />
    <Glow x={sd * 40} y={6} r={120} c="#ffe27a" o={.45} id={'thG' + i} />
    <path d={`M${sd * 40 - 70},64 L${sd * 40 + 70},64`} stroke="#5a3a1a" strokeWidth={8} />{[0, 1, 2, 3, 4].map(k => <path key={k} d={`M${sd * 40 - 60 + k * 30},64 l0,26`} stroke="#5a3a1a" strokeWidth={4} />)}</g>)}
  {/* гирлянда фонариков по дуге */}
  {[0, 1].map(r => { const y0 = 330 + r * 260, sag = 90; return <g key={'lr' + r}><path d={`M-10,${y0} Q270,${y0 + sag * 2} 550,${y0}`} stroke="#3a2a1a" strokeWidth={3} fill="none" />
    {Array.from({ length: 7 }, (_, i) => { const u = (i + .5) / 7, x = -10 + 560 * u, y = y0 + sag * 4 * u * (1 - u) + Math.sin(t * 1.5 + i) * 4, c = ['#ffe27a', '#ff9ad8', '#7dffd0'][(i + r) % 3];
      return <g key={i}><path d={`M${x},${y} l0,14`} stroke="#3a2a1a" strokeWidth={2} /><ellipse cx={x} cy={y + 30} rx={13} ry={17} fill={c} opacity={.9} /><Glow x={x} y={y + 30} r={50} c={c} o={.5 + .2 * Math.sin(t * 4 + i)} id={`ln${r}${i}`} /></g>; })}</g>; })}
  {/* лианы с цветами сверху */}
  {[30, 150, 300, 430, 520].map((x, i) => <g key={'v' + i}><path d={`M${x},0 Q${x + 20 + Math.sin(t + i) * 10},${180 + i * 30} ${x - 10},${300 + i * 50}`} stroke="#2f7a4a" strokeWidth={6} fill="none" />
    {[0, 1, 2].map(k => <circle key={k} cx={x + 8 - k * 4 + Math.sin(t + i) * 6} cy={100 + k * 90 + i * 15} r={9} fill={['#ff9ad8', '#ffffff', '#c8a8ff'][(i + k) % 3]} />)}</g>)}
  {/* качели с подружкой-эльфийкой вдали (силуэт машет) */}
  <g transform={`translate(400,${640}) rotate(${Math.sin(t * 1.6) * 14} 0 -200)`}><path d="M-30,-200 L-30,0 M30,-200 L30,0" stroke="#c8e8d0" strokeWidth={3} opacity={.7} /><rect x={-40} y={-4} width={80} height={10} rx={4} fill="#8a6a3a" />
    <circle cx={0} cy={-56} r={18} fill="#2a6a4a" /><path d="M-18,-40 L-22,0 L22,0 L18,-40 Z" fill="#2a6a4a" /><path d={`M14,-40 L${36 + Math.sin(t * 8) * 8},-70`} stroke="#2a6a4a" strokeWidth={8} strokeLinecap="round" /><path d="M-14,-66 L-30,-84 L-8,-72 Z M14,-66 L30,-84 L8,-72 Z" fill="#2a6a4a" /></g>
  {/* эльфийка двигается: дыхание, покачивание, манит рукой */}
  <g transform={`translate(${Math.sin(t * 1.1) * 8},${Math.sin(t * 2.2) * 10}) rotate(${Math.sin(t * 1.4) * 3} 270 1180)`}>
    <Elf x={270} y={1180} s={1.0} t={t} />
    {(() => { const bk = Math.sin(t * 6) * .5 + .5; return <g><path d={`M400,990 Q470,930 ${470 + bk * 6},${850}`} stroke="#f0f4e4" strokeWidth={38} fill="none" strokeLinecap="round" />
      <path d={`M${470 + bk * 6},850 L${440 + bk * 10},${760}`} stroke="#f8dcc8" strokeWidth={30} strokeLinecap="round" />
      <circle cx={440 + bk * 10} cy={748} r={24} fill="#f8dcc8" /><path d={`M${430 + bk * 10},730 q${-14 + bk * 22},${-20} ${-4 + bk * 26},${-34}`} stroke="#f8dcc8" strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d="M404,986 Q440,960 456,920" stroke="#c89a40" strokeWidth={4} fill="none" /></g>; })()}
  </g>
  {/* бабочки и светлячки, ручей у ног */}
  {[0, 1, 2].map(i => { const x = 100 + ((t * 40 + i * 160) % 440), y = 1000 + Math.sin(t * 2 + i) * 120 + i * 140, w = Math.abs(Math.sin(t * 14 + i)); return <g key={'bf' + i} transform={`translate(${x},${y})`}><ellipse cx={-9} cy={0} rx={10 * w + 2} ry={12} fill={['#ff9ad8', '#7dffd0', '#ffe27a'][i]} /><ellipse cx={9} cy={0} rx={10 * w + 2} ry={12} fill={['#ff9ad8', '#7dffd0', '#ffe27a'][i]} /><rect x={-1.5} y={-8} width={3} height={16} fill="#2a1a0a" /></g>; })}
  <Motes n={26} t={t} c="#e8ffb0" seed={93} area={[0, 300, 540, 1400]} vy={-18} size={7} />
  <path d={`M0,1640 Q140,1610 270,1650 Q400,1690 540,1650 L540,1700 Q400,1730 270,1700 Q140,1670 0,1690 Z`} fill="#7fd6e6" opacity={.8} />
  {[0, 1, 2, 3].map(i => <ellipse key={'sw' + i} cx={(i * 150 + t * 80) % 560} cy={1668 + (i % 2) * 14} rx={20} ry={3} fill="#fff" opacity={.7} />)}
  {[60, 200, 360, 480].map((x, i) => <g key={'fl' + i} transform={`translate(${x},${1780 + (i % 2) * 40})`}>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx={0} cy={-12} rx={8} ry={14} fill={['#ff9ad8', '#ffffff', '#c8a8ff', '#ffe27a'][i]} transform={`rotate(${a + Math.sin(t + i) * 6})`} />)}<circle r={7} fill="#ffd23f" /></g>)}
  <path d="M0,1700 Q270,1640 540,1700 L540,1920 L0,1920 Z" fill="#0c2418" />
  {[[70, 1700], [140, 1730], [430, 1710], [480, 1740]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><rect x={-6} y={-40} width={12} height={40} fill="#e8f0d8" /><ellipse cx={0} cy={-40} rx={30} ry={16} fill="#5affc8" /><Glow x={0} y={-40} r={50} c="#5affc8" o={.5 + .3 * Math.sin(t * 2 + i)} id={`elM${i}`} /></g>)}
  <rect y={1300} width={540} height={620} fill="url(#elfFog)" />
  <Motes n={34} t={t} c="#d8ffe8" seed={61} area={[0, 200, 540, 1500]} vy={-26} size={8} /></g>);
export const FIRE_AT = 3.1; /* v15: финальный выстрел огнём (с от начала плана split) */
export const DragonSide: React.FC<{ t: number; k?: number }> = ({ t, k = 0 }) => { const ch = clamp((k - FIRE_AT + .8) / .8), r = Math.max(Math.max(0, Math.sin(t * 2.2)) * (1 - ch), ch), f = Math.max(0, r - .45) / .55 * (1 - ch);
  return (<g>{/* v2: логово в вулкане — скалы с подсветкой лавы, гора золота, лава, дым; дракон DragonLord */}
  <defs><linearGradient id="drBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c0406" /><stop offset=".6" stopColor="#3a0c0c" /><stop offset="1" stopColor="#8a2a10" /></linearGradient></defs>
  <rect width={540} height={1920} fill="url(#drBg)" />
  <path d="M-40,0 L-40,1920 L80,1920 L60,1300 L120,900 L60,500 L110,0 Z M580,0 L580,1920 L470,1920 L520,1200 L480,700 L540,300 Z" fill="#140606" />
  <path d="M60,1300 L120,900 L60,500 M520,1200 L480,700 L540,300" stroke="#ff6a1a" strokeWidth={6} fill="none" opacity={.4} />
  <Glow x={270} y={1500} r={600} c="#ff5a1a" o={.45} id="drS" />
  <DragonLord t={t} roar={r * .8 + ch * .2} charge={ch} />
  {f > 0 && <g opacity={f} transform={`translate(${30 + Math.sin(t * .9) * 10},${800})`}><path d={`M0,0 Q${-120 - f * 60},${-40} ${-260 - f * 120},${20 + Math.sin(t * 30) * 14} Q${-120 - f * 60},${80} 10,40 Z`} fill="#ff8a1a" /><path d={`M0,10 Q${-90 - f * 40},-10 ${-170 - f * 80},24 Q${-90 - f * 40},56 6,32 Z`} fill="#ffe27a" /></g>}
  {/* гора золота с бликами */}
  <path d="M0,1920 L0,1720 Q130,1620 270,1690 Q400,1610 540,1700 L540,1920 Z" fill="#c8901e" />
  {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={(i * 47) % 540} cy={1720 + (i * 37) % 160} r={14} fill={i % 3 ? '#ffd23f' : '#e8a82a'} stroke="#8a5a10" strokeWidth={3} />)}
  {Array.from({ length: 5 }, (_, i) => { const k = (t * .8 + i * .2) % 1; return <path key={'g' + i} d={`M${60 + i * 100},${1730 + (i % 2) * 60} m-14,0 l14,-4 l14,4 l-14,4 Z M${60 + i * 100},${1716 + (i % 2) * 60} l4,14 l-4,14 l-4,-14 Z`} fill="#fff" opacity={Math.sin(k * 3.14)} />; })}
  <Motes n={30} t={t} c="#ffb04a" seed={63} area={[0, 400, 540, 1300]} vy={-70} size={6} /></g>); };
// финал v15 (2026-12-01, «пускай стрельнет огнём в конце и это прям перекроет всё окно, весь текст закроет, этим и закончим»)
export const FinalFire: React.FC<{ t: number }> = ({ t }) => { const k = (t - FIRE_AT) / .9; if (k <= 0) return null; const kk = clamp(k), mx = 600, my = 790;
  return (<svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
    <defs><radialGradient id="ffBlob"><stop offset="0" stopColor="#fff6c0" /><stop offset=".35" stopColor="#ffc23a" /><stop offset=".7" stopColor="#ff6a1a" stopOpacity=".9" /><stop offset="1" stopColor="#c81e0a" stopOpacity="0" /></radialGradient>
      <filter id="ffSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
      <radialGradient id="ffCore"><stop offset="0" stopColor="#ffffff" /><stop offset=".5" stopColor="#fff6c0" stopOpacity=".8" /><stop offset="1" stopColor="#ffd23f" stopOpacity="0" /></radialGradient>
      <linearGradient id="ffSmoke" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a0804" stopOpacity=".6" /><stop offset="1" stopColor="#2a0804" stopOpacity="0" /></linearGradient>
      <linearGradient id="ffTongue" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#ff5a14" /><stop offset=".6" stopColor="#ffb02a" /><stop offset="1" stopColor="#fff2a0" stopOpacity=".2" /></linearGradient>
      <radialGradient id="ffFull" cx=".55" cy=".41"><stop offset="0" stopColor="#fffbe0" /><stop offset=".3" stopColor="#ffd23f" /><stop offset=".7" stopColor="#ff7a1a" /><stop offset="1" stopColor="#b8200a" /></radialGradient></defs>
    {Array.from({ length: 70 }, (_, i) => { const del = (i % 10) * .05, d = Math.max(0, k * 1.5 - del) * 1500, spread = .25 + kk * 1.6, a = Math.PI + (((i * 37) % 70) / 70 - .5) * 2 * spread + Math.sin(t * 9 + i) * .08;
      const r = 40 + d * .32 + (i % 5) * 14, cx = mx + Math.cos(a) * d, cy = my + Math.sin(a) * d * 1.25 + Math.sin(t * 13 + i) * 12; return d > 0 ? <ellipse key={i} cx={cx} cy={cy} rx={r * 1.7} ry={r * .9} transform={`rotate(${a * 57.3} ${cx} ${cy})`} fill="url(#ffBlob)" opacity={.9} /> : null; })}
    <rect width={1080} height={1920} fill="url(#ffFull)" opacity={clamp((k - .55) / .45)} />
    {k > .5 && [0, 1, 2].map(L => <g key={'fl' + L} filter="url(#ffSoft)" opacity={clamp((k - .5) / .3) * (.75 - L * .15)}>{Array.from({ length: 14 }, (_, i) => { const x = ((i * 83 + L * 41) % 1180) - 50, u = (t * (1.2 + L * .5) + i * .17) % 1, y0 = 1920 - L * 500 - u * 700, h = 260 + ((i * 53) % 300) - L * 60;
      return <path key={i} d={`M${x - 90},${y0} C${x - 70},${y0 - h * .5} ${x + Math.sin(t * 6 + i) * 60},${y0 - h * .7} ${x + Math.sin(t * 5 + i) * 40},${y0 - h} C${x + 50},${y0 - h * .6} ${x + 80},${y0 - h * .3} ${x + 90},${y0} Z`} fill={L === 0 ? 'url(#ffTongue)' : ['#fff2a0', '#ffb02a', '#ff5a14'][L]} />; })}</g>)}
    {k > .7 && Array.from({ length: 30 }, (_, i) => { const u = (t * .9 + i * .033) % 1; return <circle key={'em' + i} cx={(i * 131) % 1080 + Math.sin(t * 4 + i) * 30} cy={1920 - u * 2000} r={3 + (i % 4)} fill="#fff6c0" opacity={1 - u} />; })}
    {k > .8 && <rect width={1080} height={700} fill="url(#ffSmoke)" opacity={clamp((k - .8) / .5)} />}
    {k > .6 && Array.from({ length: 18 }, (_, i) => { const x = (i * 61) % 1080, h = 300 + ((i * 97) % 400), u = (t * 1.6 + i * .13) % 1; return <path filter="url(#ffSoft)" key={'tg' + i} d={`M${x - 60},${1960 - u * 400} Q${x + Math.sin(t * 7 + i) * 50},${1960 - u * 400 - h} ${x + 60},${1960 - u * 400} Z`} fill={i % 2 ? '#ffb02a' : '#ff6a1a'} opacity={.5} />; })}
    <circle cx={mx} cy={my} r={120 + kk * 380} fill="url(#ffCore)" opacity={.9 * (1 - clamp((k - .8) / .4))} />
  </svg>); };
export const Split: React.FC<P> = ({ t, T }) => { const sh = t > FIRE_AT ? [Math.sin(t * 70) * 14 * clamp(1.6 - (t - FIRE_AT)), Math.cos(t * 63) * 12 * clamp(1.6 - (t - FIRE_AT))] : [0, 0];
  return (<div style={{ position: 'absolute', inset: 0, transform: `translate(${sh[0]}px,${sh[1]}px)` }}><Choice t={t} left={{ title: 'ЭЛЬФИЙКИ', sub: 'ЛЕС ЭЛЬФИЕК', col: '#7dffb0', art: <ElfSide t={T} /> }} right={{ title: 'ДРАКОН', sub: 'ЛОГОВО ДРАКОНА', col: '#ff9a5a', art: <DragonSide t={T} k={t} /> }}
  center={<div style={html({ left: 0, width: 1080, top: 1360, textAlign: 'center', opacity: out(win(t, 1.2, 1.4)) })}><div style={{ display: 'inline-block', ...rpgPanel('#ffd23f'), borderRadius: 30, padding: '22px 34px', transform: `scale(${spr(t, 1.2, { damping: 10 }) * (1 + .03 * Math.sin(t * 6))})`, fontWeight: 900, fontSize: 54, lineHeight: 1.08, color: '#ffd23f', fontFamily: DISPLAY, WebkitTextStroke: '10px #14121c', paintOrder: 'stroke fill', filter: 'drop-shadow(0 0 22px rgba(255,210,63,.6))' }}>ПИШИТЕ В КОММЕНТАХ:<br /><span style={{ color: '#7dffb0' }}>А</span><span style={{ color: '#fff' }}> или </span><span style={{ color: '#ff9a5a' }}>Б</span><span style={{ color: '#fff' }}>?</span></div>
    <div style={{ marginTop: 26, opacity: out(win(t, 2.2, 2.5)) }}><span style={{ background: '#ffd23f', color: '#14121c', fontWeight: 900, fontSize: 46, padding: '12px 30px', borderRadius: 16, fontFamily: DISPLAY, boxShadow: '0 0 40px rgba(255,210,63,.7)' }}>СЕРИЯ 2 — ПО ВАШЕМУ ВЫБОРУ</span></div></div>} /><FinalFire t={t} /></div>); };

// ───────────── CTA v15b (2026-12-01, «пускай в конце желе потушит огонь огнетушителем и скажет: И не забудьте подписаться…») ─────────────
export const Cta: React.FC<P> = ({ t, T }) => { const m = mouth('slime', T), foam = out(win(t, .25, 1.3)), sub = spr(t, 1.3, { damping: 11 }), tap = t > 3.85, roll = out(win(t, 0, .35));
  /* v16: «Бобик с озабоченным взглядом нажмёт подписаться, сверху; желе прогонит его, брызгая огнетушителем, экран всё белое» */
  const nx = 700, ny = 1500, drop = out(win(t, 2.4, 3.2)), aim = io(win(t, 4.35, 4.65)), spray = t < 2.6 || t > 4.6, yank = io(win(t, 5.1, 5.6)), white = clamp((t - 5.4) / .7), A0 = lerp(-2.25, -1.42, aim);
  return (<><Frame bg="#1a0a08">
    <defs><radialGradient id="ctaSmoke" cx=".5" cy=".4"><stop offset="0" stopColor="#4a3a3a" /><stop offset=".6" stopColor="#24181a" /><stop offset="1" stopColor="#0a0608" /></radialGradient></defs>
    <rect width={1080} height={1920} fill="url(#ctaSmoke)" />
    {/* обгоревшие остатки сплит-экрана: сажа, угли, дымок */}
    {Array.from({ length: 16 }, (_, i) => { const k = (t * .4 + i / 16) % 1; return <circle key={'sm' + i} cx={(i * 137) % 1080 + Math.sin(t + i) * 40} cy={1700 - k * 1500} r={60 + k * 140} fill="#6a6060" opacity={.25 * (1 - k)} />; })}
    {Array.from({ length: 22 }, (_, i) => <circle key={'cl' + i} cx={(i * 97) % 1080} cy={1850 - (i % 4) * 30} r={6 + (i % 3) * 3} fill="#ff6a1a" opacity={(.3 + .5 * Math.abs(Math.sin(t * 3 + i))) * (1 - foam * .7)} />)}
    {/* пена: струя из огнетушителя и шапки пены, растут поверх огня */}
    {spray && <g filter="url(#ffSoft)" opacity={t < 2.6 ? clamp(t / .2) * clamp((2.6 - t) / .3) : clamp((t - 4.6) / .15)}>{[0, 1, 2].map(j => { const L = (t < 2.6 ? clamp((t - .05) / .4) : clamp((t - 4.6) / .3)) * 1500, a = A0 + j * .06 + Math.sin(t * 9 + j) * .03, ex = nx + Math.cos(a) * L, ey = ny + Math.sin(a) * L;
      return <path key={j} d={`M${nx},${ny} Q${(nx + ex) / 2 + 60},${(ny + ey) / 2 + 120} ${ex},${ey + 200}`} stroke="#ffffff" strokeWidth={60 + j * 40} fill="none" strokeLinecap="round" opacity={.8 - j * .2} />; })}</g>}
    {spray && Array.from({ length: 18 }, (_, i) => { const u = ((t * 1.4 + i / 18) % 1), a = A0 + Math.sin(i * 3) * .15, d = u * 1400; return <circle key={'fs' + i} cx={nx + Math.cos(a) * d} cy={ny + Math.sin(a) * d + 220 * u} r={30 + u * 90} fill="#ffffff" opacity={.55 * (1 - u)} />; })}
    {Array.from({ length: 30 }, (_, i) => { const x = (i * 71) % 1120 - 20, y = 1940 - ((i * 53) % 260) * foam, r = (60 + (i % 5) * 26) * foam; return <g key={'fm' + i}><circle cx={x} cy={y} r={r} fill="#f4f8ff" /><circle cx={x - r * .3} cy={y - r * .3} r={r * .35} fill="#fff" /></g>; })}
    {/* огнетушитель */}
    <g transform={`translate(${lerp(-200, 0, roll)},0)`}>
      <rect x={720} y={1560} width={90} height={260} rx={30} fill="#e5383b" stroke="#8a1010" strokeWidth={5} /><rect x={730} y={1570} width={20} height={240} rx={10} fill="#fff" opacity={.3} />
      <rect x={728} y={1650} width={74} height={70} rx={8} fill="#fffaf0" /><text x={765} y={1695} fontSize={22} fontWeight={900} textAnchor="middle" fill="#e5383b" fontFamily="Unb, Mont">ОУ-5</text>
      <rect x={745} y={1520} width={40} height={44} fill="#2a2a2a" /><circle cx={790} cy={1540} r={16} fill="#f4f4f4" stroke="#2a2a2a" strokeWidth={4} />
      <path d={`M765,1520 Q760,1470 ${nx + 10},${ny + 10}`} stroke="#1a1a1a" strokeWidth={14} fill="none" /><path d={`M${nx + 10},${ny + 10} L${nx - 20},${ny - 26}`} stroke="#2a2a2a" strokeWidth={22} strokeLinecap="round" />
      <ChibiSlime x={480} y={1830} s={1.15} t={T} mouth={m} point={.6} look={1} /></g>
    {/* остатки огня гаснут под пеной */}
    <g opacity={1 - foam}><FinalFire t={FIRE_AT + 3} /></g>
  </Frame>

    {/* кнопка подписки (в стиле обычного приложения — призыв к зрителю, Inter) */}
    {t > 1.3 && <div style={html({ left: 20, top: 520, width: 800, transform: `scale(${sub * (tap && t < 4.05 ? .9 : 1)})`, opacity: 1 - white, textAlign: 'center', fontFamily: 'Int' })}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 22, background: tap ? '#3a3a48' : 'linear-gradient(135deg,#ff3a3a,#c81e3a)', color: '#fff', borderRadius: 60, padding: '26px 54px', fontSize: 64, fontWeight: 900, boxShadow: tap ? 'none' : '0 0 60px rgba(255,60,60,.7), 0 18px 40px rgba(0,0,0,.5)' }}>
        <span>{tap ? '✓' : '🔔'}</span><span>{tap ? 'ВЫ ПОДПИСАНЫ' : 'ПОДПИСАТЬСЯ'}</span></div>
      <div style={{ marginTop: 22, fontSize: 40, fontWeight: 800, color: '#ffd23f', fontFamily: DISPLAY, opacity: clamp((t - 1.8) / .3) }}>ПОМОГИ БОБИКУ!</div>
      {tap && t < 4.4 && [0, 1].map(i => { const u = clamp((t - 3.85 - i * .1) / .45); return <div key={i} style={{ position: 'absolute', left: 400 - u * 300, top: 30 - u * 100, width: 400 + u * 600, height: 120 + u * 200, borderRadius: 999, border: `${8 * (1 - u)}px solid #fff`, opacity: 1 - u }} />; })}</div>}
    {/* Бобик свешивается сверху вниз головой — озабоченно тянется к кнопке; потом его смывает пеной вверх */}
    {t > 2.4 && <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}><g transform={`translate(0,${lerp(-1000, 0, drop) - yank * 1100}) rotate(${Math.sin(t * 2.4) * 4 + yank * 30} 900 0)`}>
      <path d={`M900,-40 L900,${150}`} stroke="#d8d0c0" strokeWidth={6} />
      <Person x={900} y={140} s={.95} t={T} rot={180} pose={t > 3.45 ? { armL: [.9, -1.2], armR: [-.4, .4], legL: [-.1, .1], legR: [.1, -.1] } : { armL: [.3, -.2], armR: [-.3, .2], legL: [-.1, .1], legR: [.1, -.1] }}
        expr={t > 4.6 ? 'scared' : 'sad'} eye={t > 4.6 ? [0, 0] : [-.8, .6]} mouth={t > 4.6 ? .8 : 0} noBlink={t > 4.6} shadow={false} />
      {t > 3.45 && t < 4.7 && (() => { const r = out(win(t, 3.45, 3.85)); const hx = lerp(860, 730, r), hy = lerp(640, 590, r); return <g><path d={`M890,650 L${hx},${hy}`} stroke="#9aa0b8" strokeWidth={36} strokeLinecap="round" /><circle cx={hx} cy={hy} r={22} fill="#f6d2b8" stroke="#3a2a2a" strokeWidth={4} /></g>; })()}</g></svg>}
    {t > 4.75 && t < 5.7 && <div style={html({ left: 330, top: 260, fontSize: 120, fontWeight: 900, fontFamily: DISPLAY, color: '#fff', WebkitTextStroke: '10px #14121c', paintOrder: 'stroke fill', transform: `rotate(-10deg) scale(${spr(t, 4.75, { damping: 8 })})` })}>ПШШШ!</div>}
    <AbsoluteFill style={{ background: '#fff', opacity: white }} /></>); };
