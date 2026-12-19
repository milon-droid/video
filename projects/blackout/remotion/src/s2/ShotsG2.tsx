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
    <Close t={t} T={T} who="alish" expr="shock" look={[0, -.05]} s={1.95} push={.03} key2="kn" out ots={null} bgEl={/* P2 (разбор §4.12): долли-зум — Алишер на месте, улица за ним «наезжает» */<g transform={`translate(540,760) scale(${lerp(1, 1.75, ease(t, .15, 1.5))}) translate(-540,-760)`}><Loc3Bg t={t} /></g>}
      arms={[{ hand: [-30, 300], pose: 'fist', hint: [-1, .5] }, { hand: [96, 545], pose: 'relaxed' }]} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(255,246,220,.0) 20%, rgba(255,240,200,.32) 100%)', opacity: clamp(w * fl), mixBlendMode: 'screen' }} />
    <AbsoluteFill style={{ background: '#fff4dc', opacity: .06 + w * .14, mixBlendMode: 'soft-light' }} />
  </AbsoluteFill>); };

// ── 2026-12-18 автор: «Апа ну возьми — не надо; пусть опять посмотрит на кол-во звонков: мама — 9 раз без ответа красным, он маме — 5
//    после отключения. Покажи просто интерфейсом» — журнал звонков Беки во весь кадр ──
const CALLS: [string, string, string, string, boolean][] = [ // имя, подпись, время, иконка, красным
  ['Мама (5)', 'исходящие · не удалось', '20:07', 'out', false], ['Мама (9)', 'пропущенные · мобильный', '20:02', 'in', true], // 2026-12-18 автор: исходящие — сверху
  ['Диас', 'входящий', '19:41', 'in', false], ['Гүлзат КБТУ', 'исходящий', '18:12', 'out', false], ['Гүлапа', 'входящий', 'вчера', 'in', false]];
export const CallLog: React.FC<ShotP> = ({ t }) => { const push = 1 + .05 * ease(t, 0, 2.6); const n5 = t < .95 ? 4 : 5; const toast = ease(t, 1.25, 1.45) * (1 - ease(t, 2.3, 2.6));
  return <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, #1a1c24 0%, #07080c 75%)' }}>
    <div data-box="ui" data-name="phone" style={{ position: 'absolute', left: 110, top: 230, width: 860, height: 1380, borderRadius: 80, background: '#0b0c10', border: '10px solid #2a2c34', boxShadow: '0 30px 80px rgba(0,0,0,.7), inset 0 0 0 3px #44464e', overflow: 'hidden', transform: `scale(${push * .84})`, transformOrigin: '50% 0%', /* 2026-12-19 правки v2 §4.2.1: телефон меньше — снизу полка под субтитр вне зоны интерфейса Shorts */ fontFamily: 'Int' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '34px 60px 0', color: '#f4f1ea', fontSize: 34, fontWeight: 700 }}><span>20:07</span><span style={{ color: '#ff6a6a' }}>Нет сети</span></div>
      <div style={{ padding: '40px 56px 10px', color: '#f4f1ea', fontSize: 76, fontWeight: 900 }}>Недавние</div>
      <div style={{ margin: '0 56px 20px', display: 'flex', background: '#1c1e24', borderRadius: 16, padding: 6, fontSize: 30, fontWeight: 700 }}>
        <div style={{ flex: 1, textAlign: 'center', padding: '10px 0', borderRadius: 12, background: '#3a3c44', color: '#fff' }}>Все</div><div style={{ flex: 1, textAlign: 'center', padding: '10px 0', color: '#9a9ca4' }}>Пропущенные</div></div>
      {CALLS.map(([n, sub, tm, ic, red], i) => { const k = ease(t, .05 + i * .06, .3 + i * .06); const hi = i === 1 ? ease(t, .35, .6) : i === 0 ? ease(t, .9, 1.1) : 0;
        const name = i === 0 ? `Мама (${n5})` : n;
        return <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 26, padding: '26px 56px', borderBottom: '2px solid #1e2026', opacity: k * (i > 1 ? .55 : 1), background: hi ? `rgba(${i === 1 ? '255,60,60' : '255,255,255'},${.1 * hi})` : undefined, transform: `translateY(${(1 - k) * 20}px)` }}>
          <div style={{ width: 96, height: 96, borderRadius: 48, background: i < 2 ? '#5a4a6a' : '#33353d', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 44, fontWeight: 800 }}>{name[0]}</div>
          <svg width={36} height={36} viewBox="0 0 36 36">{ic === 'out' ? <path d="M8,28 L28,8 M14,8 L28,8 L28,22" stroke={red ? '#ff4a4a' : '#9a9ca4'} strokeWidth={4} fill="none" strokeLinecap="round" /> : <path d="M28,8 L8,28 M8,14 L8,28 L22,28" stroke={red ? '#ff4a4a' : '#9a9ca4'} strokeWidth={4} fill="none" strokeLinecap="round" />}</svg>
          <div style={{ flex: 1 }}><div style={{ fontSize: 50, fontWeight: 800, color: red ? '#ff4a4a' : '#f4f1ea', transform: i === 0 && t > .95 && t < 1.15 ? 'scale(1.06)' : undefined, transformOrigin: '0 50%' }}>{name}</div>
            <div style={{ fontSize: 30, color: i === 0 ? '#ff8a6a' : '#8a8c94', marginTop: 4 }}>{sub}</div></div>
          <div style={{ fontSize: 32, color: '#8a8c94' }}>{tm}</div></div>; })}
      <div style={{ position: 'absolute', left: 120, right: 120, bottom: 70, padding: '26px 30px', borderRadius: 26, background: 'rgba(40,12,14,.94)', border: '3px solid #ff4a4a', color: '#fff', fontSize: 32, fontWeight: 800, textAlign: 'center', whiteSpace: 'nowrap', opacity: toast, transform: `translateY(${(1 - toast) * 30}px)` }}>Вызов не удался · нет сети</div>
    </div>
  </AbsoluteFill>; };
