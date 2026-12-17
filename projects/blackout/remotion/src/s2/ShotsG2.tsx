// «Блэкаут» с.2 v11 (сценарий ep2-scenario-v10.md): кадры, где герои ДЕЙСТВУЮТ — улики Нурсултана, сборы, хватка у полиции, «это же он».
import { Loc3Bg } from './flat/persp';
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ShotP } from './common2';
import { VO_AT } from './timeline.mjs';
import { Close } from './ShotsA2';
import { Bundle, Blood } from './F2';
import { ease, lerp, clamp } from './kit';

// фонарик в кулаке: корпус + луч, включается щелчком в момент on
export const TorchItem: React.FC<{ on: number }> = ({ on }) => <g>
  <rect x={-16} y={-70} width={32} height={120} rx={8} fill="#2a2c32" stroke="#4a4e58" strokeWidth={3} />
  <rect x={-22} y={-86} width={44} height={22} rx={6} fill="#3a3e48" />
  {on > 0 && <><ellipse cx={0} cy={-90} rx={18} ry={8} fill="#fff8e0" opacity={on} />
    <path d="M-22,-90 L-260,-900 L260,-900 L22,-90Z" fill="#fff4d0" opacity={on * .22} style={{ filter: 'blur(18px)' }} /></>}
</g>;

// ── СВЁРТОК: со стороны Беки (его плечо в фокусе спереди) — у Нурсултана из-под куртки торчит край тряпки с бурым пятном;
//    он ловит взгляд и закрывает её ладонью ──
export const BundleIns: React.FC<ShotP> = ({ t, T }) => { const hide = ease(t, .9, 1.4);
  return (<AbsoluteFill>
    <Close t={t} T={T} who="alish" expr={t > .9 ? 'annoyed' : 'focus'} look={t > .7 ? [-.5, .1] : [.2, .35]} s={2.5} y={430} x={560} push={.1} key2="bn" ots="beka"
      arms={[{ hand: [lerp(-150, -30, hide), lerp(560, 330, hide)], pose: t > .9 ? 'open_palm' : 'relaxed', view: 'back', hint: [-1, .4] }, { hand: [110, 560], pose: 'relaxed' }]} />
    {/* край свёртка у пояса — за ладонью уходит под куртку */}
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(${600},${1390 + hide * 70}) rotate(-12) scale(${.62})`} opacity={1 - hide * .85}><Bundle /><Blood x={60} y={-30} s={1.5} /></g>
    </svg></AbsoluteFill>); };

// ── СБОРЫ: четыре действия руками по 0,6–1,4 с (фонарь, звонок маме, сообщение Аружан, капюшон) ──
export const Prep: React.FC<ShotP> = ({ t, T }) => { const b8 = VO_AT('b8') - (T - t);
  const cuts = [0, .8, Math.max(2.1, b8 + 1.6), 0]; cuts[3] = cuts[2] + .6;
  if (t < cuts[1]) { const on = t > .18 ? 1 : 0; return <Close t={t} T={T} who="alik" expr="focus" look={[.3, -.2]} s={2.3} y={640} x={480} push={.2} key2="p1" ots={null}
    arms={[{ hand: [-96, 545], pose: 'relaxed' }, { hand: [170, 230], pose: 'fist', hint: [1, .5], item: <TorchItem on={on} />, itemUpright: true }]} />; } // 2026-12-17: фонарь в ближней (правой) руке — не через грудь
  if (t < cuts[2]) return <Close t={t - cuts[1]} T={T} who="beka" expr="worried" look={[-.3, .25]} s={2.35} y={620} x={540} push={.15} key2="p2" ots={null}
    arms={[{ hand: [-90, 540], pose: 'relaxed' }, { hand: [175, 60], pose: 'phone_grip', item: 'phone', itemOn: 1, hint: [1, .6] }]} />;
  if (t < cuts[3]) return <Close t={t - cuts[2]} T={T} who="dias" expr="sad" look={[.1, .5]} s={2.3} y={600} push={.2} key2="p3" ots={null}
    arms={[{ hand: [40, 330], pose: 'phone_grip', item: 'phoneScreen', itemOn: 1, hint: [1, .5] }, { hand: [-96, 545], pose: 'relaxed' }]} />;
  const z = ease(t - cuts[3], 0, .5);
  return <Close t={t - cuts[3]} T={T} who="alish" expr="annoyed" look={[-.4, 0]} s={2.3} y={600} push={.25} key2="p4" ots={null}
    arms={[{ hand: [-70, lerp(420, 260, z)], pose: 'fist', hint: [-1, .5] }, { hand: [70, lerp(420, 240, z)], pose: 'fist', hint: [1, .5] }]} />; };

// ── «ДАЖЕ НЕ ПРИГНУЛСЯ»: все пригнулись, Нурсултан стоит и смотрит в небо, рука на кармане ──
export const Calm: React.FC<ShotP> = ({ t, T }) => { const b9 = VO_AT('b9') - (T - t); const turn = ease(t, b9 + .4, b9 + .8);
  return <Close t={t} T={T} who="alish" expr={turn > .5 ? 'focus' : 'neutral'} look={[lerp(0, -.55, turn), lerp(-.7, 0, turn)]} s={2.2} y={700} push={.12} key2="cm" out ots="beka"
    arms={[{ hand: [-40, 360], pose: 'fist', hint: [-1, .5] }, { hand: [96, 545], pose: 'relaxed' }]} />; };

// ── ХВАТКА: Алихан машет полиции — Нурсултан (лицом к нам) перехватывает его руку: «Не надо к ним!» ──
export const Grab: React.FC<ShotP> = ({ t, T }) => { const g = ease(t, 0, .25);
  return <Close t={t} T={T} who="alish" expr="annoyed" look={[-.55, -.05]} s={2.25} y={680} x={600} push={.18} key2="gb" out ots="alik" hx={-.2}
    arms={[{ hand: [lerp(-120, -330, g), lerp(480, 170, g)], pose: 'fist', hint: [-1, -.1] }, { hand: [96, 545], pose: 'relaxed' }]} />; };

// ── «ЭТО ЖЕ… ОН»: Нурсултан в свете фар узнаёт водителя ──
export const Know: React.FC<ShotP> = ({ t, T }) => { const w = ease(t, 0, 1.6); const fl = .85 + .15 * Math.sin(t * 31);
  return (<AbsoluteFill>
    <Close t={t} T={T} who="alish" expr="shock" look={[0, -.05]} s={2.45} y={640} push={.02} key2="kn" out ots={null} bgEl={/* P2 (разбор §4.12): долли-зум — Алишер на месте, улица за ним «наезжает» */<g transform={`translate(540,760) scale(${lerp(1, 1.75, ease(t, .15, 1.5))}) translate(-540,-760)`}><Loc3Bg t={t} /></g>}
      arms={[{ hand: [-30, 300], pose: 'fist', hint: [-1, .5] }, { hand: [96, 545], pose: 'relaxed' }]} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(255,246,220,.0) 20%, rgba(255,240,200,.55) 100%)', opacity: clamp(w * fl), mixBlendMode: 'screen' }} />
    <AbsoluteFill style={{ background: '#fff4dc', opacity: .1 + w * .25, mixBlendMode: 'soft-light' }} />
  </AbsoluteFill>); };
