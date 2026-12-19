// с.2 ч.4 v38 — Назарбаева: сцена с девочкой по раскадровке автора (2026-12-18):
// «сперва с обстановкой познакомить, потом дать ребёнка крупняком, её плач, ситуацию, и потом только наших ребят;
//  когда общаются — хочется видеть их лица, их оценку; потом общаются с ребёнком, узнают, что у неё там, потом слышат машину,
//  сигнал от него, и только потом обратят внимание, когда машина уже близко и летит к ним».
// Всё в одном месте: NazBack (сталинки, ЦВЕТЫ, карагачи, зебра к девочке).
import React from 'react';
import { ShotP, tk } from '../common2';
import { D } from '../timeline.mjs';
import { ease, lerp } from '../kit';
import { Person } from '../../s1/rig';
import { Layer, Cam2, Fig, Pave } from './street';
import { Shot, vo, NazBack, NearWalk2, Blur } from './v24';

const KX = 610, KY = 1040;
const HER = ['alik', 'dias', 'beka', 'alish'] as const;
const relax: any = [{ hand: [-110, 380], pose: 'relaxed' }, { hand: [110, 380], pose: 'relaxed' }];

// 1. обстановка: тёмная улица, машины с аварийками, вдали у дерева маленькая фигурка; наши идут по ближнему тротуару
export const NazWide: React.FC<ShotP> = ({ t, T, dur }) => { const k = Math.min(1, t / dur); const cam: Cam2 = { x: lerp(-60, 30, k), z: lerp(1.0, 1.06, k), y: 120 };
  return <Shot t={t} id="nzw" hh={2}><NazBack t={t} T={T} cam={cam} kidTalk={false} />
    <NearWalk2 t={t} cam={cam} trees={[-60, 1120]} />
    <Layer cam={cam} p={1}>
      {HER.map((w, i) => { const x = lerp(-260, 330, k) + i * 165, y = 1640 + (i % 2) * 30;
        return <Fig key={w} who={w} x={x} y={y} s={.42} t={t} back walk={1} seed={i + 40} look={[0, 0]} dark={.5} torch={w === 'alik' ? 1 : 0} beam="down" beamDx={40} />; }).reverse()}
    </Layer>
  </Shot>; };

// 2. девочка крупно (длинный фокус через дорогу): плачет, зовёт маму
export const KidCU: React.FC<ShotP> = ({ t, T, dur }) => { const k = Math.min(1, t / dur);
  const cam: Cam2 = { x: (KX - 540) * .9, z: lerp(2.7, 3.0, k), y: (KY - 900) * .75 + lerp(0, 10, k) };
  return <Shot t={t} id="kcu" hh={3}><NazBack t={t} T={T} cam={cam} kidTalk={tk('kid', T)} /></Shot>; };

// 3. лица наших — они услышали, переглядываются (обратная точка: за ними ближняя сторона улицы, размыта)
export const React3: React.FC<ShotP> = ({ t, T }) => { const b6 = vo('b6', T, t); const turn = ease(t, b6 - .3, b6 + .2);
  const cam: Cam2 = { x: 300, z: 1.7, y: 160 };
  const R: Record<string, { x: number; y: number; e: any; lk: [number, number]; a: any }> = {
    alik: { x: 200, y: 820, e: 'worried', lk: [.55, -.05], a: relax },
    dias: { x: 430, y: 760, e: 'tense', lk: [.5, -.1], a: relax },
    beka: { x: 680, y: 790, e: 'worried', lk: [lerp(.6, -.3, turn), -.05], a: [{ hand: [-110, 380], pose: 'relaxed' }, { hand: [lerp(110, 260, turn), lerp(380, 150, turn)], pose: turn > .5 ? 'point_side' : 'relaxed', hint: [1, -.3] }] },
    alish: { x: 920, y: 840, e: 'focus', lk: [.45, 0], a: [{ hand: [-30, 300], pose: 'fist', hint: [-1, .5] }, { hand: [110, 380], pose: 'relaxed' }] } };
  return <Shot t={t} id="r3" hh={3}>
    <Blur b={9}><NazBack t={t} T={T} cam={cam} kidTalk={false} noKid /></Blur>
    <rect width={1080} height={1920} fill="#05070d" opacity={.25} />
    {HER.map((w, i) => { const r = R[w]; return <Person key={w} who={w} x={r.x} y={r.y + Math.sin(t * 2 + i) * 3} s={.9} t={t} expr={r.e} talk={tk(w, T)} seed={i + 1} look={r.lk} L={{ dark: .45 }} arms={r.a} />; })}
  </Shot>; };

// 5. у девочки: Алихан присел к ней, Беке рядом, Диас и Нурсултан оглядываются. 6. (horn) — далёкий сигнал, Диас оборачивается,
// слева по дороге растёт свет фар (самой машины ещё не видно)
export const KidTalk: React.FC<ShotP & { horn?: boolean }> = ({ t, T, dur, horn = false }) => { const k = Math.min(1, t / dur);
  const d9 = horn ? vo('d9', T, t) : 99; const look = horn ? ease(t, .15, .55) : 0; const glow = horn ? ease(t, 0, dur) : 0;
  const cam: Cam2 = { x: (KX - 540) * .9 - 140, z: lerp(2.0, 2.06, k), y: (KY - 900) * .75 - 20 };
  const kid2 = vo('kid2', T, t), b7 = vo('b7', T, t); const hand = horn ? 1 : ease(t, b7 + .05, b7 + .45);
  /* 2026-12-19 правки v2 §3.2.8 («9 с одного кадра — главная яма»): ракурс на каждую реплику. a12 — общий, лёгкий наезд на Алихана и девочку;
     kid2 — наезд на лицо девочки; b7 — склейка: Беке присел рядом на уровне её глаз, камера на высоте ребёнка, рука на плечо. */
  const ph = horn ? 2 : t < kid2 - .15 ? 0 : t < b7 - .1 ? 1 : 2; const crouchB = ph === 2;
  const pk = ph === 1 ? ease(t, kid2 - .15, kid2 + .45) : 0;
  const [fx, fy, zz] = ph === 0 ? [lerp(540, 480, k * 2), lerp(960, 1020, k * 2), lerp(1, 1.1, Math.min(1, k * 2))]
    : ph === 1 ? [lerp(480, 650, pk), lerp(1020, 1080, pk), lerp(1.1, 1.75, pk) + .04 * (t - kid2)] : [horn ? 600 : 740, horn ? 1000 : 1080, horn ? 1.1 : 1.42 + .03 * (t - b7)];
  const camG = `translate(540,960) scale(${zz}) translate(${-fx},${-fy})`; const cam2: Cam2 = { ...cam, z: cam.z * (1 + (zz - 1) * .5), x: cam.x + (fx - 540) * .3 };
  return <Shot t={t} id={horn ? 'hrn' : 'ktk'} hh={2}>
    <Blur b={3 + (zz - 1) * 6}><NazBack t={t} T={T} cam={cam2} kidTalk={false} noKid /></Blur><g transform={camG}>
    {/* они на дальнем тротуаре, у домов: дорога — за камерой, за спинами только тротуар, деревья и фасад */}<Pave y0={985} y1={1920} /><rect x={0} y={985} width={1080} height={8} fill="#000" opacity={.3} />
    {/* дальние: Нурсултан и Диас (в «сигнале» Диас выходит вперёд и оборачивается налево) */}
    <Person who="alish" x={960} y={830} s={.62} t={t} expr="focus" seed={4} look={horn ? [-.8, 0] : [.3, .05]} L={{ dark: .5 }} arms={relax} />
    <Person who="dias" x={horn ? lerp(170, 140, look) : 170} y={horn ? 760 : 800} s={horn ? .76 : .64} t={t} expr={horn ? 'tense' : 'worried'} talk={tk('dias', T)} seed={3}
      look={horn ? [lerp(.2, -.9, look), 0] : [-.5, .05]} L={{ dark: .45 }} arms={relax} />
    {/* Беке стоит над девочкой, на «Найдём» кладёт руку ей на плечо */}
    {!crouchB && <Person who="beka" x={760} y={700} s={.8} t={t} expr="worried" talk={tk('beka', T)} seed={2} look={[-.35, .45]} L={{ dark: .4 }}
      arms={[{ hand: [-110, 380], pose: 'relaxed' }, { hand: [110, 380], pose: 'relaxed' }]} />}
    {/* девочка */}
    <Person who="kid" x={660} y={1040} s={.62} t={t} expr="sad" talk={tk('kid', T)} seed={9} look={horn ? [-.7, 0] : [-.4, .05]} L={{ dark: .35 }} bs={{ tear: 1, brow: .8 }}
      arms={[{ hand: [-30, 220], pose: 'fist', hint: [-1, .6] }, { hand: [40, 230], pose: 'fist', hint: [1, .6] }]} />
    {/* Беке присел к девочке (её рост), на «Найдём» — ладонь ей на плечо; в «сигнале» так и сидит и оборачивается */}
    {crouchB && <Person who="beka" pose="crouch" x={830} y={1000} s={.8} t={t} expr={horn ? 'tense' : 'worried'} talk={tk('beka', T)} seed={2} look={horn ? [-.8, .05] : [-.55, .1]} L={{ dark: .4 }}
      arms={[{ hand: [lerp(-60, -165, hand), lerp(330, 190, hand)], pose: 'open_palm', view: 'back', hint: [-1, .3] }, { hand: [110, 330], pose: 'relaxed' }]} />}
    {/* Алихан присел перед ней (видно по пояс, ниже кадра — колени) */}
    <Person who="alik" x={300} y={1340} s={.9} t={t} expr="worried" talk={tk('alik', T)} seed={1} look={horn ? [-.7, 0] : [.45, .1]} L={{ dark: .4 }}
      arms={[{ hand: [-120, 420], pose: 'relaxed' }, { hand: [240, 120], pose: 'open_palm', view: 'palm', hint: [1, -.2] }]} />
    {horn && <g style={{ mixBlendMode: 'screen' } as any}><ellipse cx={-60} cy={1000} rx={lerp(60, 380, glow)} ry={lerp(30, 160, glow)} fill="url(#fWarm)" opacity={.35 + .45 * glow} />
      <path d={`M-80,980 L${lerp(200, 900, glow)},${lerp(1000, 1150, glow)} L${lerp(200, 900, glow)},${lerp(1080, 1500, glow)} L-80,1060Z`} fill="#fff4d0" opacity={.06 + .14 * glow} style={{ filter: 'blur(24px)' }} /></g>}
    {/* лица подсвечены телефоном-фонариком Алихана */}<circle cx={480} cy={1000} r={420} fill="url(#fCold)" opacity={.18} /></g>
  </Shot>; };
