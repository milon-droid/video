// с.2: карта Алматы между улицами — где мы, куда идём (кафе на Арбате), где может быть Аружан, сколько осталось.
// Данные — OSM (scripts/citymap.py → world/citymap.json), метры от Абая×Байтурсынова, x — восток, z — север.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import M from './world/citymap.json';
import { ease, lerp, clamp } from './kit';

type XZ = [number, number];
const route = M.route as XZ[];
const segL = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i][0], p[1] - route[i][1]));
export const ROUTE_LEN = segL.reduce((a, b) => a + b, 0);
// точка маршрута на расстоянии s (м) от дома
const at = (s: number): XZ => { let r = clamp(s, 0, ROUTE_LEN); for (let i = 0; i < segL.length; i++) { if (r <= segL[i]) { const k = r / segL[i]; return [lerp(route[i][0], route[i + 1][0], k), lerp(route[i][1], route[i + 1][1], k)]; } r -= segL[i]; } return route[route.length - 1]; };
const part = (s: number) => { const o: XZ[] = [route[0]]; let r = s; for (let i = 0; i < segL.length; i++) { if (r <= segL[i]) { o.push(at(s)); break; } o.push(route[i + 1]); r -= segL[i]; } return o; };
const LEG = M.legs as number[]; export const AT_ABAY = LEG[0], AT_NAZ = LEG[0] + LEG[1], AT_GOGOL = LEG[0] + LEG[1] + LEG[2]; export const AT_TOLE = AT_NAZ + Math.hypot(1712 - 1569, 1542 - 37); // v25: Толе би пересекает Назарбаева в точке маршрута [1569,1542] (OSM), а не +850 м
// v50 (2026-12-23): Назарбаева стоит → по Айтеке би на параллельную Тулебаева, мимо «Арасана», и по ней прямо к Арбату
const upTo = (x: number, z: number) => { let s = 0; for (let i = 1; i < route.length; i++) { s += segL[i - 1]; if (route[i][0] === x && route[i][1] === z) return s; } return s; }; export const AT_AIT = upTo(1533, 1910), AT_TUL = upTo(1669, 1926);
const km = (m: number) => (m / 1000).toFixed(1).replace('.', ',');

type View = { cx: number; cz: number; s: number }; // центр (м) и масштаб (px/м)
export type MapShot = { v0: View; v1: View; s0: number; s1: number; title: string; sub: string; pin?: { s: number; l1: string; l2: string }; done?: number };
export const MAPS: Record<string, MapShot> = {
  // v23: из мини-карты Казахстана — наезд на Алматы; виден весь путь, первый отрезок пройден, второй (по Абая до Назарбаева — переход, такси, пробка) рисуется
  map1: { v0: { cx: 900, cz: 900, s: .09 }, v1: { cx: 860, cz: 1000, s: .4 }, s0: AT_ABAY, s1: AT_TOLE, done: AT_ABAY, title: 'ДАЛЬШЕ — К ТОЛЕ БИ', sub: `до перекрёстка ${km(AT_TOLE - AT_ABAY)} км · до Арбата ${km(ROUTE_LEN - AT_ABAY)} км`, pin: { s: AT_TOLE, l1: 'НАЗАРБАЕВА × ТОЛЕ БИ', l2: 'светофоры не работают' } },
  map2: { v0: { cx: 60, cz: -150, s: 1.6 }, v1: { cx: 300, cz: -40, s: 1.25 }, s0: 160, s1: AT_ABAY, title: 'ПРОСПЕКТ АБАЯ', sub: `пройдено ${km(AT_ABAY)} км · осталось ${km(ROUTE_LEN - AT_ABAY)} км` },
  map3: { v0: { cx: 760, cz: 900, s: .52 }, v1: { cx: 1430, cz: 2150, s: .85 }, s0: AT_TOLE, s1: AT_TUL, title: 'УЛИЦА ТУЛЕБАЕВА', sub: `до Арбата ${Math.round(ROUTE_LEN - AT_TUL)} м` },
};
// v5: карта плотнее — ориентиры и районы (те же координаты, что в scripts/citymap.py: O = 43.24104, 76.92737)
const ll = (lat: number, lon: number): XZ => [(lon - 76.92737) * 111320 * Math.cos(43.24104 * Math.PI / 180), (lat - 43.24104) * 110540];
const LM: [string, XZ][] = [['Кок-Тобе', ll(43.2330, 76.9770)], ['Парк 28 панфиловцев', ll(43.2590, 76.9530)], ['Зелёный базар', ll(43.2650, 76.9500)], ['пл. Республики', ll(43.2380, 76.9450)],
  ['ЦПКиО', ll(43.2600, 76.9650)], ['КБТУ', ll(43.2550, 76.9430)], ['гост. «Казахстан»', ll(43.2440, 76.9580)]];
const DIST: [string, XZ][] = [['АЛМАЛИНСКИЙ', ll(43.2560, 76.9080)], ['МЕДЕУСКИЙ', ll(43.2520, 76.9700)], ['БОСТАНДЫКСКИЙ', ll(43.2250, 76.9150)]];
const W = (k: string) => (k === 'primary' || k === 'trunk' ? 7 : k === 'secondary' ? 4.5 : k === 'pedestrian' ? 3 : 2.6);
const C = (k: string) => (k === 'primary' || k === 'trunk' ? '#8a98c4' : k === 'secondary' ? '#6e7aa8' : k === 'pedestrian' ? '#b09a62' : '#56608c');
const ON_ROUTE: [string, string, XZ][] = [['Байтұрсын', 'ул. Байтурсынова', [70, -170]], ['Абай', 'пр. Абая', [900, 60]], ['Назарбаев', 'пр. Назарбаева', [1620, 1250]]];

export const MapShot2: React.FC<{ id: string; t: number; dur: number; clean?: boolean; k0?: number }> = ({ id, t, dur, clean = false, k0 }) => {
  const S = MAPS[id]; const k = k0 ?? ease(t, .15, dur - .5); const v: View = { cx: lerp(S.v0.cx, S.v1.cx, k), cz: lerp(S.v0.cz, S.v1.cz, k), s: Math.exp(lerp(Math.log(S.v0.s), Math.log(S.v1.s), k)) };
  const X = (p: XZ) => 540 + (p[0] - v.cx) * v.s, Y = (p: XZ) => 760 - (p[1] - v.cz) * v.s; // север — вверх
  const d = (ps: number[][]) => 'M' + ps.map(p => X(p as XZ).toFixed(1) + ',' + Y(p as XZ).toFixed(1)).join('L');
  const prog = lerp(S.s0, S.s1, ease(t, .5, dur - .3)); const me = at(prog); const pulse = .5 + .5 * Math.sin(t * 6);
  const intro = clean ? 1 : ease(t, 0, .35);
  return (<AbsoluteFill style={{ background: '#070b18', fontFamily: 'Inter', opacity: intro }}>
    <svg width={1080} height={1920}>
      <defs><radialGradient id="mpV" cx=".5" cy=".45" r=".75"><stop offset=".55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={.7} /></radialGradient>
        <linearGradient id="mpMt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2238" stopOpacity={0} /><stop offset="1" stopColor="#2a3452" /></linearGradient></defs>
      {/* сетка-подложка */}{Array.from({ length: 28 }, (_, i) => <line key={'g' + i} x1={0} x2={1080} y1={i * 70} y2={i * 70} stroke="#0e1428" strokeWidth={1} />)}
      {M.parks.map((p, i) => <path key={'p' + i} d={d(p.p) + 'Z'} fill="#13261e" stroke="#1c3a2c" strokeWidth={1} />)}
      {M.rivers.map((r, i) => <path key={'r' + i} d={d(r.p)} fill="none" stroke="#24507a" strokeWidth={Math.max(2, 9 * v.s)} strokeLinecap="round" opacity={.9} />)}
      {M.roads.map((r, i) => <path key={'d' + i} d={d(r.p)} fill="none" stroke={C(r.k)} strokeWidth={W(r.k) * Math.min(1.6, Math.max(.6, v.s * 1.2))} strokeLinecap="round" strokeLinejoin="round" />)}
      {!clean && <>{/* горы — на юге (внизу карты): v38 — три гряды с объёмом (свет с севера), снег по гребням, туман у подножия */}<g transform={`translate(0,${Y([0, -1400])})`}>
        <defs><linearGradient id="mpR1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a4566" /><stop offset="1" stopColor="#1a2036" /></linearGradient>
          <linearGradient id="mpR2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c3654" /><stop offset="1" stopColor="#121829" /></linearGradient>
          <linearGradient id="mpFog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#070b18" stopOpacity={0} /><stop offset="1" stopColor="#0c1224" stopOpacity={.9} /></linearGradient></defs>
        <path d="M0,-150 C60,-190 90,-250 150,-280 C200,-300 230,-250 270,-270 C330,-310 360,-380 420,-360 C470,-345 490,-300 540,-320 C600,-350 640,-410 700,-385 C760,-360 780,-300 840,-310 C900,-320 940,-370 1000,-340 C1040,-320 1060,-280 1080,-290 L1080,60 L0,60Z" fill="url(#mpR1)" opacity={.85} />
        <path d="M420,-360 C440,-352 450,-336 446,-322 C432,-330 420,-316 404,-328 C410,-344 414,-356 420,-360Z M700,-385 C722,-377 736,-356 730,-342 C714,-352 702,-336 686,-350 C690,-368 694,-380 700,-385Z M150,-280 C166,-272 174,-262 170,-252 C158,-258 148,-250 136,-258Z M1000,-340 C1016,-332 1026,-318 1022,-306 C1010,-314 998,-304 986,-314Z" fill="#dfe6f6" opacity={.8} />
        {[[420, -360], [700, -385], [150, -280], [1000, -340]].map(([x, y], i) => <path key={i} d={`M${x},${y} L${x + 70},${y + 200} L${x + 120},${y + 260}`} stroke="#0e1426" strokeWidth={10} fill="none" opacity={.5} />)}
        <path d="M0,-60 C80,-120 140,-150 210,-140 C280,-130 300,-190 380,-200 C450,-210 480,-150 560,-170 C640,-190 680,-230 760,-210 C840,-190 870,-140 950,-160 C1010,-175 1050,-150 1080,-160 L1080,80 L0,80Z" fill="url(#mpR2)" />
        <path d="M380,-200 L330,-110 M760,-210 L800,-120 M210,-140 L250,-70 M950,-160 L910,-80" stroke="#3e4a6e" strokeWidth={3} opacity={.6} />
        <rect x={0} y={-120} width={1080} height={200} fill="url(#mpFog)" /><rect x={0} y={60} width={1080} height={2400} fill="#0c1224" /></g></>}
      {!clean && DIST.map(([n, p], i) => <text key={'ds' + i} x={X(p)} y={Y(p)} fill="#5a6a9e" fontSize={Math.min(60, Math.max(30, 90 * v.s))} fontWeight={900} letterSpacing={8} textAnchor="middle" opacity={.9}>{n}</text>)}
      {!clean && LM.map(([n, p], i) => <g key={'lm' + i}><circle cx={X(p)} cy={Y(p)} r={9} fill="#c8d2f0" stroke="#070b18" strokeWidth={3} />
        <text x={X(p) + 16} y={Y(p) + 9} fill="#aab6dc" fontSize={25} fontWeight={700} stroke="#070b18" strokeWidth={7} paintOrder="stroke">{n}</text></g>)}
      {/* где может быть Аружан: такси ехало к кафе на Арбате */}
      {!clean && <circle cx={X(M.cafe as XZ)} cy={Y(M.cafe as XZ)} r={Math.min(200, Math.max(60, 300 * v.s)) * (1 + .06 * pulse)} fill="#ff4d8a" opacity={.1 + .05 * pulse} stroke="#ff4d8a" strokeWidth={3} strokeDasharray="14 10" />}
      {/* маршрут: пройдено — сплошная, впереди — пунктир */}
      <path d={d(route)} fill="none" stroke="#ffb43a" strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" opacity={.75} />
      <path d={d(part(prog))} fill="none" stroke="#ffb43a" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      {ON_ROUTE.map(([, n, p], i) => <text key={'n' + i} x={X(p)} y={Y(p)} fill="#c8d2f0" fontSize={30} fontWeight={800} textAnchor="middle" stroke="#070b18" strokeWidth={8} paintOrder="stroke"
        transform={i === 1 ? `rotate(-4 ${X(p)} ${Y(p)})` : i === 2 ? `rotate(-84 ${X(p)} ${Y(p)})` : `rotate(-88 ${X(p)} ${Y(p)})`}>{n}</text>)}
      {/* дом */}{(() => { const x = X(M.home as XZ), y = Y(M.home as XZ); return <g><path d={`M${x - 26},${y + 4} L${x},${y - 24} L${x + 26},${y + 4} L${x + 18},${y + 4} L${x + 18},${y + 26} L${x - 18},${y + 26} L${x - 18},${y + 4}Z`} fill="#e8ecf6" />
        <text x={x + 40} y={y + 12} fill="#e8ecf6" fontSize={30} fontWeight={800} stroke="#070b18" strokeWidth={8} paintOrder="stroke">ДОМ</text></g>; })()}
      {/* Арбат / кафе */}{(() => { const x = X(M.cafe as XZ), y = Y(M.cafe as XZ); return <g><circle cx={x} cy={y} r={16} fill="#ff4d8a" stroke="#fff" strokeWidth={4} />
        <text x={x} y={y - 34} fill="#fff" fontSize={32} fontWeight={900} textAnchor="middle" stroke="#070b18" strokeWidth={8} paintOrder="stroke">{clean ? 'АРБАТ' : 'АРБАТ · КАФЕ'}</text>
        {!clean && <text x={x} y={y + 58} fill="#ff8ab0" fontSize={27} fontWeight={800} textAnchor="middle" stroke="#070b18" strokeWidth={8} paintOrder="stroke">Аружан — где-то здесь?</text>}</g>; })()}
      {S.done != null && <path d={d(part(S.done))} fill="none" stroke="#8a6a3a" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
      {!clean && S.pin && (() => { const p = at(S.pin.s); const x = X(p), y = Y(p); const k = ease(t, .9, 1.3); return <g opacity={k} transform={`translate(${x},${y}) scale(${.6 + .4 * k})`}>
        <circle r={28 + 10 * pulse} fill="#ff5a4a" opacity={.25} /><circle r={16} fill="#ff5a4a" stroke="#fff" strokeWidth={4} />
        <g transform="translate(-22,-110)"><rect x={-8} y={-6} width={60} height={92} rx={10} fill="#1a1c22" stroke="#fff" strokeWidth={3} />{[0, 1, 2].map(i => <circle key={i} cx={22} cy={14 + i * 28} r={10} fill="#3a3c44" />)}</g>
        <text x={0} y={-140} fill="#fff" fontSize={32} fontWeight={900} textAnchor="middle" stroke="#070b18" strokeWidth={8} paintOrder="stroke">{S.pin.l1}</text>
        <text x={0} y={60} fill="#ff9a8a" fontSize={26} fontWeight={800} textAnchor="middle" stroke="#070b18" strokeWidth={8} paintOrder="stroke">{S.pin.l2}</text></g>; })()}
      {/* мы */}<circle cx={X(me)} cy={Y(me)} r={22 + 14 * pulse} fill="#ffb43a" opacity={.25} /><circle cx={X(me)} cy={Y(me)} r={14} fill="#ffb43a" stroke="#fff" strokeWidth={4} />
      <text x={X(me) - 30} y={Y(me) + 8} fill="#ffd27a" fontSize={30} fontWeight={900} textAnchor="end" stroke="#070b18" strokeWidth={8} paintOrder="stroke">МЫ</text>
      <rect width={1080} height={1920} fill="url(#mpV)" />
    </svg>
    {/* плашка: улица и сколько осталось */}
    {!clean && <div style={{ position: 'absolute', left: 60, right: 60, top: 1430, padding: '26px 34px', borderRadius: 18, background: 'rgba(8,12,26,.82)', border: '2px solid rgba(255,180,58,.55)', transform: `translateY(${(1 - ease(t, .2, .6)) * 40}px)`, opacity: ease(t, .2, .6) }}>
      <div style={{ color: '#ffb43a', fontSize: 50, fontWeight: 900, letterSpacing: 2 }}>{S.title}</div>
      <div style={{ color: '#c8d2f0', fontSize: 34, fontWeight: 700, marginTop: 8 }}>{S.sub}</div>
    </div>}
    <div style={{ position: 'absolute', right: 40, bottom: 40, color: '#5a6690', fontSize: 18 }}>Карта: © OpenStreetMap contributors</div>
  </AbsoluteFill>); };

// v6: виджет маршрута поверх города (вместо повторных полноэкранных карт): контур пути, пройдено — оранжевым, «мы» мигает, сколько осталось
const BB = (() => { const xs = route.map(p => p[0]), zs = route.map(p => p[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }; })();
export const RouteWidget: React.FC<{ k: number; t: number }> = ({ k, t }) => { const W = 150, H = 190, sc = Math.min(W / (BB.x1 - BB.x0), H / (BB.z1 - BB.z0));
  const X = (p: XZ) => 20 + (p[0] - BB.x0) * sc, Y = (p: XZ) => 20 + H - (p[1] - BB.z0) * sc; const d = (ps: XZ[]) => 'M' + ps.map(p => X(p).toFixed(1) + ',' + Y(p).toFixed(1)).join('L');
  const s = k * ROUTE_LEN; const me = at(s); const o = ease(t, 0, .3);
  return (<div style={{ position: 'absolute', right: 34, top: 96, width: 300, padding: '10px 12px 12px', borderRadius: 18, background: 'rgba(8,12,26,.72)', border: '2px solid rgba(255,180,58,.45)', opacity: o, fontFamily: 'Inter' }}>
    <svg width={W + 40} height={H + 40} style={{ position: 'absolute', right: 6, top: 4 }}>
      <path d={d(route)} fill="none" stroke="#5a6690" strokeWidth={4} strokeDasharray="3 7" strokeLinecap="round" />
      <path d={d(part(s))} fill="none" stroke="#ffb43a" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={X(M.cafe as XZ)} cy={Y(M.cafe as XZ)} r={8} fill="#ff4d8a" stroke="#fff" strokeWidth={2} />
      <circle cx={X(me)} cy={Y(me)} r={7 + 4 * (.5 + .5 * Math.sin(t * 6))} fill="#ffb43a" opacity={.35} /><circle cx={X(me)} cy={Y(me)} r={6} fill="#ffb43a" stroke="#fff" strokeWidth={2} /></svg>
    <div style={{ height: H + 10, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div style={{ color: '#ffb43a', fontSize: 15, fontWeight: 900, letterSpacing: 1 }}>ДО АРБАТА</div>
      <div style={{ color: '#fff', fontSize: 30, fontWeight: 900 }}>{km(ROUTE_LEN - s)} км</div></div></div>); };

// v47 (2026-12-22, автор: «интерфейс поверх, немного пространства, красиво и креативно, чтобы видно было, что они передвигаются по Алматы»):
// линза-компас 190 px: улицы OSM вращаются так, что ход всегда вверх; янтарный след, точка-четвёрка, вокруг — кольцо пройденного пути, засечка — Арбат
export const LENS_ID: Record<string, [number, number, string]> = { /* v55 (автор: «радар подкидывает по +10 метров, хотя они даже через полосу не прошли»): стоят на месте — число стоит; переходят дорогу — ровно её ширина */ stars: [AT_TOLE, AT_TOLE, 'НАЗАРБАЕВА'], rug: [AT_TOLE, AT_TOLE, 'НАЗАРБАЕВА'], cross: [AT_TOLE, AT_TOLE, 'НАЗАРБАЕВА'], taxi: [AT_TOLE, AT_TOLE + 14, 'НАЗАРБАЕВА'],
runner: [AT_TUL - 8, AT_TUL - 8, 'АЙТЕКЕ БИ'], kidcu: [AT_TUL - 8, AT_TUL - 8, 'ТУЛЕБАЕВА'], react: [AT_TUL - 8, AT_TUL - 8, 'ТУЛЕБАЕВА'], run: [AT_TUL - 8, AT_TUL + 6, 'ТУЛЕБАЕВА'], kidtalk: [AT_TUL + 6, AT_TUL + 6, 'ТУЛЕБАЕВА'], horn: [AT_TUL + 6, AT_TUL + 6, 'ТУЛЕБАЕВА'] };
export const LensMap: React.FC<{ id: string; t: number; dur: number; T: number }> = ({ id, t, dur, T }) => { const [a, b, name] = LENS_ID[id]; const s = lerp(a, b, id === 'runner' ? ease(t, .3, 1.7) : clamp(t / dur)); const me = at(s), nx = at(s + 60), pv = at(s - 60); const ang = Math.atan2(nx[0] - pv[0], nx[1] - pv[1]);
  const R = 95, k = .16, co = Math.cos(ang), si = Math.sin(ang); const pt = (p: number[]) => { const x = p[0] - me[0], z = p[1] - me[1]; return [(x * co - z * si) * k, -(x * si + z * co) * k + 22]; }; const d = (ps: number[][]) => 'M' + ps.map(p => pt(p).map(v => v.toFixed(1)).join(',')).join('L');
  const near = (ps: number[][]) => ps.some(p => Math.hypot(p[0] - me[0], p[1] - me[1]) < 850); const q = s / ROUTE_LEN, C2 = 2 * Math.PI * 103; const cafe = pt(M.cafe), cr = Math.hypot(cafe[0], cafe[1]), ck = Math.min(1, 80 / cr); const pulse = (T * 1.3) % 1; const o = id === 'stars' ? ease(t, .15, .45) : 1;
  return <div data-box="ui" data-name="lens" style={{ position: 'absolute', left: 44, top: 214, width: 224, height: 262, opacity: o }}><svg width={224} height={262} viewBox="-112 -112 224 262"><defs><clipPath id="lzC"><circle r={R} /></clipPath><radialGradient id="lzB"><stop offset="0" stopColor="#1b2542" /><stop offset="1" stopColor="#070a16" /></radialGradient></defs>
    <circle r={111} fill="#05070f" opacity={.7} /><circle r={R} fill="url(#lzB)" opacity={.94} />
    <g clipPath="url(#lzC)">{(M.parks as any[]).filter(r => r.p.length > 2 && near(r.p)).map((r, i) => <path key={'p' + i} d={d(r.p) + 'Z'} fill="#24523c" opacity={.6} />)}{(M.roads as any[]).filter(r => near(r.p)).map((r, i) => <path key={i} d={d(r.p)} fill="none" stroke={C(r.k)} strokeWidth={Math.max(1.1, W(r.k) * .6)} opacity={.75} strokeLinecap="round" />)}
      <path d={d(route)} fill="none" stroke="#ffc65a" strokeWidth={3} strokeDasharray="2 6" strokeLinecap="round" opacity={.85} /><path d={d(part(s))} fill="none" stroke="#ffc65a" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></g>
    <g transform={`translate(${cafe[0] * ck},${cafe[1] * ck})`}><path d="M0,9 Q-11,-3 -9,-10 A9.5,9.5 0 1 1 9,-10 Q11,-3 0,9Z" fill="#ff5a8a" stroke="#fff" strokeWidth={1.6} /><circle cy={-11} r={3.2} fill="#fff" /></g>
    <circle cy={22} r={7 + pulse * 26} fill="none" stroke="#ffc65a" strokeWidth={2} opacity={1 - pulse} />{([['#ff9a3c', -5, 26], ['#5ad0ff', 5, 26], ['#ffd34a', -4, 17], ['#ff5a4a', 5, 17]] as const).map(([c, x, y], i) => <circle key={i} cx={x} cy={y + Math.sin(T * 9 + i * 1.7) * 1.2} r={4.4} fill={c} stroke="#0b0a12" strokeWidth={1.4} />)}
    <circle r={103} fill="none" stroke="#39415a" strokeWidth={7} /><circle r={103} fill="none" stroke="#ffc65a" strokeWidth={7} strokeDasharray={`${C2 * q} ${C2}`} transform="rotate(-90)" strokeLinecap="round" />{Array.from({ length: 24 }, (_, i) => <path key={i} d="M0,-99 L0,-107" stroke="#07080c" strokeWidth={2} transform={`rotate(${i * 15})`} />)}
    <text y={132} textAnchor="middle" fontFamily="Unb" fontWeight={700} fontSize={19} fill="#ffc65a" stroke="#05070f" strokeWidth={5} paintOrder="stroke" letterSpacing={1}>{name}</text></svg><div style={{ position: 'absolute', left: 0, right: 0, bottom: -18, textAlign: 'center', fontFamily: 'JBM', fontWeight: 800, fontSize: 21, color: '#f4f1ea', textShadow: '0 0 6px #000, 0 0 3px #000' }}>до Арбата {Math.round((ROUTE_LEN - (id === 'taxi' || id === 'run' ? (t > dur - .35 ? b : a) : s)) / 10) * 10} м</div></div>; };
