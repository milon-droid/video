// Части Диаса (профиль, смотрит вправо) — SVG в координатах «стоя прямо»: таз (0,0), y вниз, рост ≈ 575.
// Каждая часть: { svg, box:[x0,y0,w,h] } — box в тех же координатах. Сборку в скелет делает build.js.
export const C = {
  skin: '#F3D2B6', skinSh: '#D9A988', hair: '#1A1512', hairHi: '#3a3036',
  top: '#22384A', topSh: '#182A39', topHi: '#2E4A60', tee: '#F5F2EC', teeSh: '#D8D2C6',
  rib: '#E9E2D2', ribLine: '#9a2a2a', pants: '#23252E', pantsSh: '#17181F', pantsHi: '#30333E',
  shoe: '#F4F4F2', shoeSh: '#D2D2D0', sole: '#BDBDBD', ol: '#1c1a24', iris: '#3A2414',
};
const OL = `stroke="${C.ol}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

// Геометрия скелета (мировые координаты стойки, угол в градусах: 0 — вправо, 90 — вниз, -90 — вверх)
export const BONES = [
  { name: 'root', parent: null, p: [0, 0], a: 0 },
  { name: 'hip', parent: 'root', p: [0, 0], a: -90 },
  { name: 'spine', parent: 'hip', p: [0, -40], a: -90, len: 145 },
  { name: 'neck', parent: 'spine', p: [0, -185], a: -90, len: 22 },
  { name: 'head', parent: 'neck', p: [0, -207], a: -90, len: 90 },
  { name: 'upperB', parent: 'spine', p: [2, -168], a: 90, len: 118 },
  { name: 'foreB', parent: 'upperB', p: [2, -50], a: 90, len: 110 },
  { name: 'handB', parent: 'foreB', p: [2, 60], a: 90, len: 55 },
  { name: 'upperF', parent: 'spine', p: [2, -168], a: 90, len: 118 },
  { name: 'foreF', parent: 'upperF', p: [2, -50], a: 90, len: 110 },
  { name: 'handF', parent: 'foreF', p: [2, 60], a: 90, len: 55 },
  { name: 'thighB', parent: 'hip', p: [0, 6], a: 90, len: 130 },
  { name: 'shinB', parent: 'thighB', p: [0, 136], a: 90, len: 130 },
  { name: 'footB', parent: 'shinB', p: [0, 266], a: 0, len: 55 },
  { name: 'thighF', parent: 'hip', p: [0, 6], a: 90, len: 130 },
  { name: 'shinF', parent: 'thighF', p: [0, 136], a: 90, len: 130 },
  { name: 'footF', parent: 'shinF', p: [0, 266], a: 0, len: 55 },
];

// ── голова (профиль): затылок слева, лицо справа ──
const headSvg = () => `
  <path d="M-12,-214 Q-30,-226 -40,-252 Q-46,-290 -14,-302 Q22,-310 38,-282 Q44,-266 42,-258 L47,-244 Q48,-240 43,-238 Q44,-230 40,-226 Q42,-219 37,-216 Q34,-205 22,-203 Q6,-201 -4,-206 Z" fill="${C.skin}" ${OL}/>
  <path d="M-12,-214 Q-30,-226 -38,-250 Q-20,-236 -6,-216 Z" fill="${C.skinSh}"/>
  <path d="M22,-203 Q8,-204 -2,-209 Q14,-207 26,-210 Z" fill="${C.skinSh}" opacity=".7"/>
  <!-- ухо -->
  <path d="M-6,-252 Q-20,-258 -20,-242 Q-19,-228 -6,-230 Z" fill="${C.skin}" ${OL}/>
  <path d="M-10,-248 Q-15,-246 -14,-240 Q-13,-235 -9,-235" fill="none" stroke="${C.skinSh}" stroke-width="3"/>
  <!-- волосы: объём вверх, чёлка набок на лоб, короткий висок -->
  <path d="M-44,-246 Q-52,-292 -22,-310 Q8,-326 36,-304 Q52,-292 48,-270 Q44,-262 40,-266 Q34,-282 22,-280 Q30,-270 28,-262 Q18,-276 6,-274 Q4,-262 -2,-258 Q-4,-262 -8,-264 L-10,-250 Q-24,-254 -26,-238 Q-34,-232 -40,-228 Z" fill="${C.hair}" ${OL}/>
  <path d="M-30,-300 Q-6,-318 24,-308" fill="none" stroke="${C.hairHi}" stroke-width="5" stroke-linecap="round"/>
  <path d="M-38,-280 Q-26,-298 -4,-302" fill="none" stroke="${C.hairHi}" stroke-width="4" stroke-linecap="round"/>
  <!-- бровь, нос, рот -->
  <path d="M20,-266 Q30,-270 39,-266" fill="none" stroke="${C.hair}" stroke-width="5" stroke-linecap="round"/>
  <path d="M41,-252 Q48,-243 44,-238" fill="none" stroke="${C.skinSh}" stroke-width="3" stroke-linecap="round"/>
  <path d="M33,-225 Q37,-224 40,-226" fill="none" stroke="#9a5a4a" stroke-width="3" stroke-linecap="round"/>
`;
const eyeOpen = () => `
  <path d="M25,-255 Q32,-260 38,-254 Q32,-249 25,-255 Z" fill="#fff" ${OL.replace('3"', '2"')}/>
  <circle cx="33.5" cy="-254.5" r="3.6" fill="${C.iris}"/><circle cx="34.5" cy="-255.6" r="1.1" fill="#fff"/>
  <path d="M24,-256 Q32,-262 39,-255" fill="none" stroke="${C.ol}" stroke-width="3.2" stroke-linecap="round"/>`;
const eyeShut = () => `<path d="M24,-254 Q32,-250 39,-254" fill="none" stroke="${C.ol}" stroke-width="3.2" stroke-linecap="round"/>`;

// ── корпус: бомбер нараспашку, футболка спереди, трикотажный воротник и низ, цепочка ──
const torsoSvg = () => `
  <path d="M-11,-214 L-13,-176 L13,-176 L11,-212 Z" fill="${C.skin}" ${OL}/>
  <path d="M-11,-212 L-12,-186 Q0,-182 6,-190 Z" fill="${C.skinSh}"/>
  <path d="M-30,-174 Q-40,-150 -36,-100 Q-32,-50 -30,0 L-28,22 L28,22 L30,0 Q32,-60 36,-120 Q38,-160 26,-178 Q0,-186 -30,-174 Z" fill="${C.top}" ${OL}/>
  <path d="M-30,-170 Q-38,-140 -34,-96 Q-30,-50 -28,20 L-14,20 Q-18,-60 -18,-120 Q-18,-160 -22,-176 Z" fill="${C.topSh}"/>
  <!-- футболка в распахе -->
  <path d="M18,-176 Q34,-150 34,-110 Q34,-60 30,22 L22,22 Q24,-60 22,-110 Q20,-150 10,-178 Z" fill="${C.tee}" ${OL}/>
  <path d="M22,-110 Q24,-60 22,22 L26,22 Q28,-60 27,-110 Z" fill="${C.teeSh}" opacity=".6"/>
  <!-- цепочка -->
  <path d="M12,-182 Q22,-168 30,-156" fill="none" stroke="#c9c9cf" stroke-width="2.6" stroke-dasharray="3 2"/>
  <!-- трикотажный воротник -->
  <path d="M-26,-176 Q-6,-190 18,-180 L20,-170 Q-4,-178 -28,-166 Z" fill="${C.rib}" ${OL}/>
  <path d="M-26,-171 Q-4,-183 19,-175" fill="none" stroke="${C.ribLine}" stroke-width="2.5"/>
  <!-- трикотажный низ -->
  <path d="M-30,6 L22,6 L22,24 L-29,24 Z" fill="${C.rib}" ${OL}/>
  <path d="M-29,15 L22,15" stroke="${C.ribLine}" stroke-width="3"/>
  <!-- шов и молния -->
  <path d="M14,-160 Q20,-80 16,4" fill="none" stroke="${C.topHi}" stroke-width="3" stroke-dasharray="6 4"/>
`;
// ── таз: «сиденье» брюк вокруг тазобедренного сустава (прячет стык бедра) ──
const pelvisSvg = () => `
  <path d="M-31,-6 Q-38,28 -20,40 Q4,48 24,36 Q34,22 30,-6 Z" fill="${C.pants}" ${OL}/>
  <path d="M-31,-6 Q-38,28 -20,40 Q-24,16 -18,-6 Z" fill="${C.pantsSh}"/>`;

// ── нога (брюки) от таза до щиколотки, стоя прямо ──
const legSvg = () => `
  <path d="M-29,-6 Q-33,60 -24,128 Q-26,150 -22,180 Q-20,232 -18,266 L18,266 Q20,230 20,180 Q22,150 22,128 Q28,60 28,-6 Z" fill="${C.pants}" ${OL}/>
  <path d="M-29,-6 Q-33,60 -24,128 Q-26,150 -22,180 Q-20,232 -18,266 L-8,266 Q-10,200 -10,150 Q-14,60 -14,-6 Z" fill="${C.pantsSh}"/>
  <path d="M8,10 Q14,70 10,130 Q8,200 8,262" fill="none" stroke="${C.pantsHi}" stroke-width="3"/>
`;
// ── кед: щиколотка (0,266), носок вправо ──
const shoeSvg = () => `
  <path d="M-22,256 Q-24,276 -20,281 L58,281 Q64,278 60,268 Q52,258 30,254 Q14,250 8,246 L-14,246 Q-22,248 -22,256 Z" fill="${C.shoe}" ${OL}/>
  <path d="M-21,272 L60,272 Q63,276 58,281 L-20,281 Q-23,277 -21,272 Z" fill="${C.sole}" ${OL}/>
  <path d="M4,252 L12,258 M12,250 L20,256 M20,251 L27,256" stroke="${C.shoeSh}" stroke-width="3" stroke-linecap="round"/>
  <path d="M-14,246 Q-20,252 -21,266" fill="none" stroke="${C.shoeSh}" stroke-width="4"/>
`;
// ── рукав: плечо (2,-168) → запястье (2,60), стоя рука висит ──
const sleeveSvg = () => `
  <path d="M-19,-170 Q-22,-188 2,-190 Q24,-188 22,-166 Q22,-110 18,-50 Q18,0 15,46 L-12,46 Q-15,0 -16,-50 Q-20,-110 -19,-170 Z" fill="${C.top}" ${OL}/>
  <path d="M-19,-170 Q-20,-110 -16,-50 Q-15,0 -12,46 L-4,46 Q-6,0 -6,-50 Q-8,-110 -8,-176 Z" fill="${C.topSh}"/>
  <path d="M-10,-56 Q2,-48 14,-56 M-8,-40 Q2,-34 12,-42" fill="none" stroke="${C.topSh}" stroke-width="3" stroke-linecap="round"/>
  <path d="M-13,40 L16,40 L15,62 L-12,62 Z" fill="${C.topSh}" ${OL}/>
  <path d="M-12,47 L15,47 M-12,54 L15,54" stroke="${C.top}" stroke-width="2"/>
`;
// ── кисти: запястье (2,60), кисть вниз (+y) ──
// relax — висит, тыльная сторона к нам, большой палец вперёд (+x), пальцы чуть согнуты вперёд
const handRelax = () => `
  <path d="M-9,58 Q-12,80 -10,96 Q-8,108 0,114 Q8,116 12,110 Q16,100 14,90 L16,76 Q19,66 14,58 Z" fill="${C.skin}" ${OL}/>
  <path d="M12,70 Q22,74 24,86 Q24,94 18,96 Q14,92 13,84" fill="${C.skin}" ${OL}/>
  <path d="M-9,58 Q-12,80 -10,96 Q-8,108 -2,112 Q-4,90 -2,60 Z" fill="${C.skinSh}"/>
  <path d="M-4,98 Q2,104 8,100 M-6,90 Q0,94 6,92" fill="none" stroke="${C.skinSh}" stroke-width="2.4" stroke-linecap="round"/>
`;
// flat — ладонь лежит на столе: стоя кисть вниз прямая, ладонь слева (-x), тыльная сторона справа
const handFlat = () => `
  <path d="M-9,58 L-10,92 Q-11,112 -6,122 Q-2,126 2,122 L8,110 Q14,92 14,76 Q15,64 12,58 Z" fill="${C.skin}" ${OL}/>
  <path d="M-10,64 Q-18,74 -16,88 Q-12,90 -9,84" fill="${C.skin}" ${OL}/>
  <path d="M-9,58 L-10,92 Q-11,112 -6,122 L-4,112 Q-6,90 -4,60 Z" fill="${C.skinSh}"/>
  <path d="M2,100 L8,104 M0,108 L6,112" stroke="${C.skinSh}" stroke-width="2.2" stroke-linecap="round"/>
`;
// cup — пальцы обхватывают (затылок, колено)
const handCup = () => `
  <path d="M-9,58 Q-14,78 -8,92 Q0,102 12,98 Q20,92 18,80 Q20,68 14,58 Z" fill="${C.skin}" ${OL}/>
  <path d="M-8,92 Q0,102 12,98 Q8,106 0,106 Q-8,104 -8,92 Z" fill="${C.skinSh}" ${OL}/>
  <path d="M12,66 Q24,70 24,80 Q20,84 15,80" fill="${C.skin}" ${OL}/>
`;

export const PARTS = {
  head: { svg: headSvg(), box: [-56, -332, 112, 136] },
  eyeOpen: { svg: eyeOpen(), box: [20, -266, 24, 18] },
  eyeShut: { svg: eyeShut(), box: [20, -260, 24, 12] },
  torso: { svg: torsoSvg(), box: [-44, -220, 84, 248] },
  pelvis: { svg: pelvisSvg(), box: [-42, -10, 78, 62] },
  leg: { svg: legSvg(), box: [-36, -10, 68, 280] },
  shoe: { svg: shoeSvg(), box: [-28, 240, 96, 46] },
  sleeve: { svg: sleeveSvg(), box: [-26, -194, 52, 260] },
  handRelax: { svg: handRelax(), box: [-16, 54, 44, 66] },
  handFlat: { svg: handFlat(), box: [-22, 54, 40, 74] },
  handCup: { svg: handCup(), box: [-18, 54, 46, 56] },
};
