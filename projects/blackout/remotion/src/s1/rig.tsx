// «Блэкаут» с.1 v6.1 — герои 2.5D в ПОЛНЫЙ РОСТ (2026-12-03, отзыв: «слишком старо, покрасивее, у них ног нет»).
// Стиль: cel-shading — чёткая граница света и тени (тень = форма, сдвинутая от света), контровая кромка и контур фильтром,
// крупные выразительные глаза с бликами, современные причёски с бликом и одежда (футболка, бомбер, олимпийка, овершот, кроссовки).
// Начало координат — центр головы; голова ≈ 230 по высоте при s=1; пояс ≈ y 480; стопы ≈ y 1095 (сидя — ≈ 900).
import { DB_HAIR, DB_LOR } from './dbhair';
import React, { useEffect, useId, useRef } from 'react';
import { getInputProps } from 'remotion';
import { PROBE, probeLog, effOpacity, rectOf, TextProbe, scanTexts } from '../probe';
import { blink, clamp, lerp, mix, noise } from '../anim';
import { ArmRig, ArmSpec } from './arm';

export type Who = 'cred1' | 'cred2' | 'cred3' | 'alishK' | 'erlan' | 'nurM' | 'taxp' | 'sher' | 'tom' | 'sum' | 'dias' | 'diasH' | 'beka' | 'alik' | 'anchor' | 'aru' | 'bride' | 'groom' | 'tamada' | 'g1' | 'g2' | 'g3' | 'g4' | 'g5' | 'g6' | 'g7' | 'shopw' | 'mama' | 'alish' | 'drv' | 'taxd' | 'c1' | 'c2' | 'c3' | 'c4' | 'babu' | 'thief' | 'tour1' | 'tour2' | 'cond' | 'zhen' | 'kid' | 'clerk' | 'waiter' | 'dad' | 'wash' | 'melon' | 'diasK' | 'aruK' | 'nurK' | 'timur' | 'teach' | 'k1' | 'k2' | 'k3' | 'k4' | 'k5' | 'k6' | 'diasP' | 'aruP' | 'nurP' | 'nurKb' | 'nurPb' | 'timurP' | 'k1P' | 'k2P' | 'k3P' | 'k4P' | 'k5P' | 'k6P' | 's1' | 's2' | 's3' | 's4' | 'shopk' | 'apa' | 'oper' | 'asaba';
export type Expr = 'neutral' | 'smile' | 'grin' | 'worried' | 'shock' | 'focus' | 'sad' | 'hope' | 'annoyed' | 'tense'; // tense — 2026-12-18: просто взволнован (не улыбка, не злость)
export type Light = { dark?: number; tv?: number; rim?: string; dir?: [number, number] };
type LookT = { skin: string; hair: string; hair2: string; iris: string; sw: number; jaw: number; glasses?: boolean; fem?: boolean; adult?: boolean;
  top: string; top2: string; sleeve: 'short' | 'long'; pants: string; shoe: string; sole: string; over?: string; hairAs?: Who; hat?: 'saukele' | 'kalpak' | 'takiya' | 'beanie' | 'cap' | 'lamp' | 'phones' | 'bangs'; /** с.2 */ puffer?: boolean; scarf?: string; pack?: string;
  /** v11: свои причёски для массовки, усы/борода, возраст */ glam?: boolean; /** 2026-12-18 */ eyeK?: number; browFlat?: boolean; style?: 'crop' | 'buzz' | 'bald' | 'bun' | 'scarf' | 'braid' | 'slick' | 'bob' | 'spiky' | 'wavy' | 'tails'; stache?: string; beard?: string; old?: boolean; /** v16 */ stubble?: string; chain?: boolean; pretty?: boolean; vline?: boolean; /** веснушки и родинка */ freckles?: boolean; /** FD 2026-12-12: школьники — детские пропорции и форма */ kid?: boolean; uni?: 'boy' | 'girl' };
export const LOOKS: Record<Who, LookT> = {
  dias: { skin: '#F3D2B6', hair: '#1A1512', hair2: '#6E5240', iris: '#3A2414', sw: 116, jaw: .84, glasses: false, adult: true, pretty: true, vline: true, chain: true, top: '#22384A', top2: '#E9E2D2', sleeve: 'long', pants: '#23252E', shoe: '#F4F4F2', sole: '#D8D8D8', over: '#F5F2EC' },
  beka: { skin: '#CF9568', hair: '#120E0C', hair2: '#4A3424', iris: '#3A2414', sw: 134, jaw: 1.0, adult: true, pretty: true, stubble: '#1E1410', top: '#8E2436', top2: '#E8E0D8', sleeve: 'long', pants: '#1E1F25', shoe: '#F2F2F0', sole: '#C83A3A' },
  alik: { skin: '#F0C7A2', hair: '#4A2A16', hair2: '#8A5430', iris: '#2F6A4A', sw: 112, jaw: .88, top: '#B4532E', top2: '#5E2414', sleeve: 'long', pants: '#33507E', shoe: '#6A4026', sole: '#2A1A10', over: '#1C1C22' },
  // 2026-12-15 с.2, лифт в Караганде — отсылка к «500 дней лета» (реф assets/ref-s2/smiths/kadry.jpg): Том и Саммер
  sher: { skin: '#C99472', hair: '#0C0A09', hair2: '#3A2E28', iris: '#24160E', sw: 114, jaw: .9, adult: true, vline: true, eyeK: .62, browFlat: true, style: 'crop', stubble: '#2A201A', top: '#6A6A50', top2: '#ECEAE2', sleeve: 'long', pants: '#ECEAE4', shoe: '#2A2018', sole: '#111' }, // 2026-12-18 певец на тое — по фото Шерхана Пирназара 2025–26 (от автора): коротко по бокам, объёмный верх с чёлкой вверх-вправо, прямые густые брови, узкие глаза, вытянутое лицо; оливковый пиджак, рубашка в полоску, белые брюки
  tom: { skin: '#EDC6A6', hair: '#2A1A12', hair2: '#5A3A26', iris: '#5A3A24', sw: 112, jaw: .84, adult: true, top: '#8E8B86', top2: '#F4F2EC', over: '#F4F2EC', sleeve: 'long', pants: '#3A3632', shoe: '#2A2420', sole: '#111', hat: 'phones' },
  sum: { skin: '#F4D8C6', hair: '#24140E', hair2: '#5A3424', iris: '#3E78C0', sw: 92, jaw: .7, fem: true, adult: true, top: '#F7F5F0', top2: '#FFFFFF', sleeve: 'short', pants: '#7E7C78', shoe: '#5A4634', sole: '#222', hat: 'bangs' },
  aru: { skin: '#F2CBA8', hair: '#4A2416', hair2: '#C8844A', iris: '#3E7A4A', sw: 94, jaw: .72, fem: true, glam: true, top: '#D9829A', top2: '#FBE8EE', sleeve: 'long', pants: '#2A2A34', shoe: '#F2F2F0', sole: '#D8D8D8' },
  // v11: люди в той-шоу — тем же ригом, что герои
  bride: { skin: '#F0CCAA', hair: '#1E1214', hair2: '#5A3A30', iris: '#3A2414', sw: 96, jaw: .78, fem: true, top: '#FBF7F2', top2: '#E8C060', sleeve: 'long', pants: '#FBF7F2', shoe: '#FBF7F2', sole: '#E0D6C8', hat: 'saukele' },
  groom: { skin: '#D9A47C', hair: '#16100E', hair2: '#4A3424', iris: '#2A1A10', sw: 124, jaw: .95, adult: true, top: '#8A1A2A', top2: '#E8C060', sleeve: 'long', pants: '#16141A', shoe: '#16141A', sole: '#000', style: 'buzz', hat: 'kalpak' },
  tamada: { skin: '#D6A07A', hair: '#1A1412', hair2: '#8A8A8A', iris: '#2A1A10', sw: 132, jaw: 1.0, adult: true, top: '#15151C', top2: '#F2F2F2', sleeve: 'long', pants: '#15151C', shoe: '#000', sole: '#000', style: 'slick', stache: '#1A1412' },
  // гости: все разные и ни на кого из героев не похожи (возраст, причёска, головной убор, усы/очки)
  g1: { skin: '#E2B08A', hair: '#F4F0E6', hair2: '#B0283A', iris: '#3A2414', sw: 104, jaw: .9, fem: true, adult: true, old: true, top: '#5A1A3A', top2: '#E8C060', sleeve: 'long', pants: '#5A1A3A', shoe: '#222', sole: '#222', style: 'scarf' },
  g2: { skin: '#C8926A', hair: '#C8C8C4', hair2: '#FFFFFF', iris: '#2A1A10', sw: 118, jaw: 1.0, adult: true, old: true, top: '#3A2A1E', top2: '#C8A060', sleeve: 'long', pants: '#22242C', shoe: '#222', sole: '#111', style: 'bald', beard: '#D8D8D4', stache: '#E0E0DC', hat: 'takiya' },
  g3: { skin: '#F2D2B4', hair: '#0E0A0C', hair2: '#4A3A44', iris: '#2A1A10', sw: 94, jaw: .76, fem: true, top: '#E8B83A', top2: '#FFF0C0', sleeve: 'long', pants: '#E8B83A', shoe: '#222', sole: '#222', style: 'bun' },
  g4: { skin: '#DCA880', hair: '#241A14', hair2: '#5A4A3A', iris: '#2A1A10', sw: 136, jaw: 1.0, adult: true, glasses: true, top: '#F2F0EA', top2: '#2A3A6A', sleeve: 'long', pants: '#2A2C34', shoe: '#222', sole: '#111', style: 'buzz', stache: '#241A14' },
  g5: { skin: '#EAC09A', hair: '#2A1610', hair2: '#7A4A2A', iris: '#3A2414', sw: 92, jaw: .76, fem: true, top: '#1A8A8A', top2: '#E0FFF8', sleeve: 'long', pants: '#1A8A8A', shoe: '#222', sole: '#222', style: 'braid' },
  g6: { skin: '#D8A27E', hair: '#5A1420', hair2: '#B0405A', iris: '#2A1A10', sw: 100, jaw: .84, fem: true, adult: true, top: '#6A2AA0', top2: '#F0E0FF', sleeve: 'long', pants: '#6A2AA0', shoe: '#222', sole: '#222', style: 'bob' },
  g7: { skin: '#DCA880', hair: '#241A14', hair2: '#5A4A3A', iris: '#2A1A10', sw: 134, jaw: 1.0, adult: true, glasses: true, top: '#2C3446', top2: '#F2F2F2', sleeve: 'long', pants: '#2C3446', shoe: '#111', sole: '#000', style: 'buzz' }, // гость в костюме (Шымкент)
  // v13: мама Беки — свой персонаж (будет в следующих сериях): кожа и глаза как у Беки, очки, пучок с проседью, зелёная кофта — не похожа на гостей тоя
  mama: { skin: '#CF9568', hair: '#241A15', hair2: '#8A7A70', iris: '#3A2414', sw: 108, jaw: .9, fem: true, adult: true, glasses: true, top: '#4A6A3A', top2: '#EDE4D0', sleeve: 'long', pants: '#3A3A40', shoe: '#222', sole: '#222', style: 'bun' },
  // с.2 (2026-12-05): Алишер — худой, длинная шея, шапка-бини, оливковый пуховик нараспашку, шарф, лямка рюкзака (ТЗ: «пуховик, рюкзак, шарф»)
  alish: { skin: '#C38E64', hair: '#1C120C', hair2: '#6A4630', iris: '#2A1A10', sw: 118, jaw: .97, glasses: true, vline: true, adult: true, style: 'wavy', puffer: true, top: '#26282E', top2: '#C8962A', sleeve: 'long', pants: '#3E4450', shoe: '#3A3530', sole: '#1A1714', pack: '#2A2E36' }, // v7b (2026-12-11, «оба почти одинаковые»): Нурсултан — горчичная шапка, дутая куртка, смуглее и шире лицо, хаки с оранжевой подкладкой
  // водитель самосвала (ТЗ: кепка, жилет, усы; лицо простыми формами)
  drv: { skin: '#D19A70', hair: '#2A1C14', hair2: '#6A5040', iris: '#2A1A10', sw: 130, jaw: 1.0, adult: true, old: true, style: 'buzz', stache: '#2A1C14', hat: 'cap', top: '#3E5A7A', top2: '#E8A030', sleeve: 'long', pants: '#2A2C34', shoe: '#222', sole: '#111' },
  // таксист (2026-12-22, автор: «людей надо по-разному делать»): раньше был тот же drv, что в КамАЗе
  taxd: { skin: '#C08A60', hair: '#17110E', hair2: '#4A3A30', iris: '#2A1A10', sw: 138, jaw: 1.04, adult: true, old: true, style: 'buzz', beard: '#1C1512', stache: '#1C1512', hat: 'beanie', top: '#2E3F33', top2: '#D07A2A', sleeve: 'long', pants: '#22242C', shoe: '#222', sole: '#111' },
  // прохожие на проспекте (не похожи на героев)
  c1: { skin: '#E6B892', hair: '#2A1A12', hair2: '#6A4A30', iris: '#3A2414', sw: 96, jaw: .76, fem: true, adult: true, style: 'bob', top: '#7A2A3A', top2: '#E8D0C0', sleeve: 'long', pants: '#22242C', shoe: '#222', sole: '#111' },
  c2: { skin: '#C8926A', hair: '#1A1412', hair2: '#8A8A8A', iris: '#2A1A10', sw: 126, jaw: 1.0, adult: true, old: true, style: 'bald', top: '#4A4A3A', top2: '#C8B890', sleeve: 'long', pants: '#22242C', shoe: '#222', sole: '#111', hat: 'cap' },
  taxp: { skin: '#E0AC84', hair: '#241410', hair2: '#6A4632', iris: '#4A2E1A', sw: 92, jaw: .77, fem: true, adult: true, vline: true, pretty: true, freckles: true, hairAs: 'aru', top: '#C8963A', top2: '#F0E4CC', sleeve: 'long', pants: '#22242C', shoe: '#222', sole: '#111' }, // 2026-12-22 автор: «моложе, причёска похожа на Аружан, но не лицо»
  c3: { skin: '#F0C8A4', hair: '#3A2418', hair2: '#8A5A38', iris: '#3A2414', sw: 98, jaw: .78, fem: true, style: 'braid', top: '#2A5A7A', top2: '#E0F0FF', sleeve: 'long', pants: '#22242C', shoe: '#222', sole: '#111' },
  c4: { skin: '#D8A47C', hair: '#120E0C', hair2: '#4A3424', iris: '#2A1A10', sw: 120, jaw: .95, adult: true, style: 'buzz', top: '#1E2A22', top2: '#8A9A80', sleeve: 'long', pants: '#22242C', shoe: '#222', sole: '#111', hat: 'beanie' },
  // с.2 (2026-12-06): бабушка, которую грабят (седой пучок, очки, тёмное пальто, сумка) и молодой грабитель (капюшон-кепка, тёмная куртка)
  babu: { skin: '#D8A884', hair: '#B8B4AC', hair2: '#E8E4DC', iris: '#3A2414', sw: 104, jaw: .86, fem: true, adult: true, old: true, glasses: true, style: 'bun', top: '#3A2E3A', top2: '#C8B8A8', sleeve: 'long', pants: '#2A2228', shoe: '#2A2020', sole: '#111' },
  // с.3: трое, кому должен Нурсултан — все разные: крупный в кожанке, худой в кепке, коренастый в шапке
  cred1: { skin: '#CF9A70', hair: '#14100E', hair2: '#3A2E28', iris: '#24160E', sw: 146, jaw: 1.04, adult: true, eyeK: .7, browFlat: true, style: 'bald', beard: '#1A1310', stache: '#1A1310', top: '#3A2018', top2: '#6A4030', sleeve: 'long', pants: '#1C1D24', shoe: '#111', sole: '#000', chain: true },
  cred2: { skin: '#E4B48C', hair: '#2A1C14', hair2: '#5A4030', iris: '#2A1A10', sw: 106, jaw: .84, adult: true, eyeK: .72, browFlat: true, style: 'buzz', hat: 'cap', stubble: '#2A201A', top: '#2E4438', top2: '#C8CCD0', sleeve: 'long', pants: '#23252E', shoe: '#E0E0E0', sole: '#777' },
  cred3: { skin: '#C48A60', hair: '#120E0C', hair2: '#3A2A20', iris: '#2A1A10', sw: 134, jaw: 1.0, adult: true, eyeK: .7, browFlat: true, style: 'buzz', hat: 'beanie', stache: '#1A1310', top: '#4A4E5A', top2: '#8A8E9A', sleeve: 'long', pants: '#1A1C24', shoe: '#222', sole: '#111' },
  thief: { skin: '#E2B28A', hair: '#120E0C', hair2: '#3A2A20', iris: '#2A1A10', sw: 100, jaw: .8, adult: true, style: 'buzz', hat: 'cap', top: '#1A1C22', top2: '#3A3E48', sleeve: 'long', pants: '#1A1C24', shoe: '#E8E8E8', sole: '#888' },
  // с.2 v7 — массовка хаоса на проспекте и филлер
  tour1: { skin: '#F2D2B8', hair: '#8A5A30', hair2: '#C89A60', iris: '#3A5A7A', sw: 118, jaw: .95, adult: true, style: 'buzz', beard: '#8A5A30', hat: 'beanie', top: '#2A6A8A', top2: '#E8E0D0', sleeve: 'long', pants: '#5A5040', shoe: '#5A3A20', sole: '#2A1A10', pack: '#C8562A' },
  tour2: { skin: '#F4D8C4', hair: '#C8A060', hair2: '#E8C890', iris: '#3A6A5A', sw: 96, jaw: .76, fem: true, adult: true, style: 'braid', top: '#B8402A', top2: '#F0E6D8', sleeve: 'long', pants: '#2A3A5A', shoe: '#E8E4DA', sole: '#888', pack: '#3A5A3A' },
  cond: { skin: '#D8A27E', hair: '#3A2418', hair2: '#8A6A50', iris: '#2A1A10', sw: 116, jaw: .9, fem: true, adult: true, old: true, style: 'bun', hat: 'cap', top: '#C8E038', top2: '#1E2A44', sleeve: 'long', pants: '#2A2A30', shoe: '#222', sole: '#111' },
  // с.2 v24: женщина у дворца, звонит маме — тёмно-синее пальто, горчичный шарф, пучок (не фиолетовая, не как массовка)
  zhen: { old: true, skin: '#DCA882', hair: '#4A423E', hair2: '#A89C92', iris: '#2A1A10', sw: 100, jaw: .82, fem: true, adult: true, style: 'bun', top: '#2E4A6A', top2: '#D8C8B0', sleeve: 'long', pants: '#24262E', shoe: '#222', sole: '#111', scarf: '#C8A040' },
  kid: { kid: true, skin: '#F0C8A4', hair: '#2A1A12', hair2: '#5A3A24', iris: '#2A1A10', sw: 84, jaw: .74, style: 'tails', top: '#E8C83A', top2: '#F8F0D0', sleeve: 'long', pants: '#3A5A8A', shoe: '#C83A3A', sole: '#fff' },
  clerk: { skin: '#E0AE88', hair: '#1A1210', hair2: '#4A3424', iris: '#2A1A10', sw: 110, jaw: .86, adult: true, style: 'buzz', top: '#2E7A3A', top2: '#F0F0E8', sleeve: 'short', pants: '#22242C', shoe: '#222', sole: '#111' },
  waiter: { skin: '#E6B892', hair: '#16100E', hair2: '#4A3424', iris: '#2A1A10', sw: 104, jaw: .82, adult: true, style: 'slick', top: '#F2F0EA', top2: '#16161A', sleeve: 'long', pants: '#16161A', shoe: '#111', sole: '#000' },
  // 2026-12-17 города: продавец (Шымкент, жара — короткий рукав, тюбетейка), апа (Павлодар, платок), оператор Байконура
  shopk: { skin: '#B8805A', hair: '#141010', hair2: '#5A5A5A', iris: '#2A1A10', sw: 132, jaw: 1.04, adult: true, style: 'buzz', stache: '#241C18', stubble: '#3A2E28', top: '#4E7A9A', top2: '#E8E4DA', sleeve: 'short', pants: '#2A2C34', shoe: '#2A2018', sole: '#111', hat: 'takiya' },
  shopw: { skin: '#D8A27C', hair: '#1E1410', hair2: '#5A3A28', iris: '#2A1A10', sw: 108, jaw: .86, fem: true, adult: true, style: 'bun', top: '#7A3A4A', top2: '#F0E6DA', sleeve: 'long', pants: '#2A2C34', shoe: '#2A2018', sole: '#111' }, // продавщица, уроженка Павлодара (18.12)
  apa: { skin: '#D4A07C', hair: '#2E4A7A', hair2: '#E8D8B0', iris: '#3A2414', sw: 108, jaw: .9, fem: true, adult: true, old: true, style: 'scarf', scarf: '#8A2A3A', top: '#5A4A6A', top2: '#D8C8A8', sleeve: 'long', pants: '#2A2228', shoe: '#2A2020', sole: '#111' },
  asaba: { skin: '#D0A07A', hair: '#120E0C', hair2: '#4A4A4A', iris: '#2A1A10', sw: 128, jaw: 1.0, adult: true, style: 'slick', stubble: '#3A2E28', top: '#1E2A4A', top2: '#F4F0E8', sleeve: 'long', pants: '#1E2A4A', shoe: '#111', sole: '#000' },
  oper: { skin: '#B98462', hair: '#9A9894', hair2: '#D4D2CC', iris: '#2A1A10', sw: 142, jaw: 1.14, adult: true, old: true, stache: '#8A8682', browFlat: true, eyeK: .85, style: 'crop', /* 2026-12-19 правки v2 §2.2: был копией Беке → 50 лет, седой, шире лицо, усы, без очков, гарнитура */ top: '#E8ECF0', top2: '#9AA4B0', sleeve: 'long', pants: '#2A3040', shoe: '#222', sole: '#111', hat: 'phones' },
  dad: { skin: '#C89068', hair: '#1A1410', hair2: '#6A6A6A', iris: '#2A1A10', sw: 134, jaw: 1.05, adult: true, old: true, style: 'buzz', stache: '#3A3430', top: '#5A4A3A', top2: '#8A7A60', sleeve: 'long', pants: '#2A2620', shoe: '#2A2018', sole: '#111' },
  wash: { skin: '#D0986C', hair: '#1A1410', hair2: '#4A3424', iris: '#2A1A10', sw: 118, jaw: .95, adult: true, style: 'buzz', hat: 'cap', top: '#2A4A8A', top2: '#E8C83A', sleeve: 'long', pants: '#2A4A8A', shoe: '#222', sole: '#111' },
  melon: { skin: '#D8A47C', hair: '#2A1A12', hair2: '#6A4A30', iris: '#3A2414', sw: 112, jaw: .86, fem: true, adult: true, style: 'scarf', top: '#6A2A5A', top2: '#E8C8A0', sleeve: 'long', pants: '#3A2A3A', shoe: '#222', sole: '#111' },
  // филлер «Одна галочка» (2026-12-12): 7 «Б», 2019 — дети 13 лет (adult нет → круглее лицо), школьная форма Казахстана (тёмно-синий пиджак, белое)
  diasH: { kid: true, skin: '#F3D2B6', hair: '#1A1512', hair2: '#6E5240', iris: '#3A2414', sw: 104, jaw: .74, hairAs: 'dias', top: '#5A6A8A', top2: '#D8DEE8', sleeve: 'long', pants: '#1E2E52', shoe: '#1A1A1E', sole: '#111' }, // 7 класс дома, без формы (филлер v8)
  diasK: { kid: true, uni: 'boy', skin: '#F3D2B6', hair: '#1A1512', hair2: '#6E5240', iris: '#3A2414', sw: 104, jaw: .74, hairAs: 'dias', top: '#1E2E52', top2: '#F4F2EC', sleeve: 'long', pants: '#1E2E52', shoe: '#1A1A1E', sole: '#111' },
  aruK: { kid: true, uni: 'girl', skin: '#F2CBA8', hair: '#4A2416', hair2: '#C8844A', iris: '#3E7A4A', sw: 88, jaw: .68, fem: true, hairAs: 'aru', top: '#F6F2EE', top2: '#1E2E52', sleeve: 'long', pants: '#2A2E3E', shoe: '#1A1A1E', sole: '#111' },
  nurK: { kid: true, uni: 'boy', skin: '#B5784E', hair: '#1C120C', hair2: '#6A4630', iris: '#2A1A10', sw: 96, jaw: .92, style: 'wavy', top: '#5A4E3C', top2: '#E8E4DA', sleeve: 'long', pants: '#2C3440', shoe: '#3A3028', sole: '#1A1410', pack: '#4A4030' }, // v2: горчичная шапка (как взрослый в с.2), тонкий, пиджак с чужого плеча — не как Бека
  nurKb: { kid: true, uni: 'boy', skin: '#B5784E', hair: '#0E0A08', hair2: '#3A2A20', iris: '#2A1A10', sw: 96, jaw: .92, style: 'buzz', top: '#5A4E3C', top2: '#E8E4DA', sleeve: 'long', pants: '#2C3440', shoe: '#3A3028', sole: '#1A1410', pack: '#4A4030' },
  nurM: { kid: true, uni: 'boy', skin: '#DDB08A', hair: '#1C120C', hair2: '#6A4630', iris: '#2A1A10', sw: 108, jaw: .74, style: 'spiky', top: '#1E2E52', top2: '#F4F2EC', sleeve: 'long', pants: '#1E2E52', shoe: '#222', sole: '#111' }, // 2026-12-23 Нурсултан на школьном фото
  timur: { kid: true, uni: 'boy', skin: '#E8BC94', hair: '#2A1A10', hair2: '#7A5030', iris: '#3A2414', sw: 106, jaw: .78, style: 'spiky', top: '#1E2E52', top2: '#F4F2EC', sleeve: 'long', pants: '#1E2E52', shoe: '#E8E8E8', sole: '#888' },
  teach: { skin: '#E6B48E', hair: '#3A2620', hair2: '#9A8A80', iris: '#3A2414', sw: 104, jaw: .86, fem: true, adult: true, glasses: true, style: 'bun', top: '#7A4A5A', top2: '#EDE4D8', sleeve: 'long', pants: '#2E2A30', shoe: '#2A2020', sole: '#111' },
  alishK: { uni: 'boy', kid: true, skin: '#C38E64', hair: '#1C120C', hair2: '#6A4630', iris: '#2A1A10', sw: 100, jaw: .92, style: 'wavy', top: '#1E2E52', top2: '#F4F2EC', sleeve: 'long', pants: '#1E2E52', shoe: '#1A1A1E', sole: '#111' }, // v52: Нурсултан школьником — его лицо, школьная форма
  erlan: { skin: '#D9A47C', hair: '#16100E', hair2: '#4A3424', iris: '#2A1A10', sw: 122, jaw: .93, adult: true, style: 'wavy', top: '#2F5D50', top2: '#E8E0CC', sleeve: 'long', pants: '#16141A', shoe: '#16141A', sole: '#000' }, // v52: Ерлан, парень девушки с остановки
  k1: { kid: true, uni: 'girl', skin: '#F0C8A4', hair: '#1A1210', hair2: '#5A3A24', iris: '#2A1A10', sw: 90, jaw: .68, fem: true, style: 'braid', top: '#F6F2EE', top2: '#1E2E52', sleeve: 'long', pants: '#2A2E3E', shoe: '#222', sole: '#111' },
  k2: { kid: true, uni: 'boy', skin: '#D8A47C', hair: '#120E0C', hair2: '#4A3424', iris: '#2A1A10', sw: 110, jaw: .8, style: 'buzz', glasses: true, top: '#1E2E52', top2: '#F4F2EC', sleeve: 'long', pants: '#1E2E52', shoe: '#222', sole: '#111' },
  k3: { kid: true, uni: 'girl', skin: '#EAC09A', hair: '#6A3A1A', hair2: '#B07A40', iris: '#3A5A3A', sw: 88, jaw: .66, fem: true, style: 'bob', top: '#F6F2EE', top2: '#1E2E52', sleeve: 'long', pants: '#2A2E3E', shoe: '#222', sole: '#111' },
  k4: { kid: true, uni: 'boy', skin: '#C8926A', hair: '#0E0A08', hair2: '#3A2A20', iris: '#2A1A10', sw: 112, jaw: .82, style: 'slick', top: '#1E2E52', top2: '#F4F2EC', sleeve: 'long', pants: '#1E2E52', shoe: '#222', sole: '#111' },
  k5: { kid: true, uni: 'girl', skin: '#F2D2B4', hair: '#1E1214', hair2: '#5A3A30', iris: '#2A1A10', sw: 90, jaw: .68, fem: true, style: 'bun', top: '#F6F2EE', top2: '#1E2E52', sleeve: 'long', pants: '#2A2E3E', shoe: '#222', sole: '#111' },
  k6: { kid: true, uni: 'boy', skin: '#DCA880', hair: '#241A14', hair2: '#5A4A3A', iris: '#2A1A10', sw: 104, jaw: .76, style: 'spiky', top: '#1E2E52', top2: '#F4F2EC', sleeve: 'long', pants: '#1E2E52', shoe: '#222', sole: '#111' },
  // выпускной 2024 (17 лет): костюмы, платье
  diasP: { skin: '#F3D2B6', hair: '#1A1512', hair2: '#6E5240', iris: '#3A2414', sw: 112, jaw: .8, adult: true, pretty: true, hairAs: 'dias', top: '#1A1C26', top2: '#F4F2EC', sleeve: 'long', pants: '#1A1C26', shoe: '#111', sole: '#000' },
  aruP: { skin: '#F2CBA8', hair: '#4A2416', hair2: '#C8844A', iris: '#3E7A4A', sw: 92, jaw: .7, fem: true, glam: true, hairAs: 'aru', top: '#E8B4C8', top2: '#FBE8EE', sleeve: 'short', pants: '#E8B4C8', shoe: '#F4E8E0', sole: '#C8B8B0' },
  nurP: { skin: '#C38E64', hair: '#1C120C', hair2: '#6A4630', iris: '#2A1A10', sw: 104, jaw: .97, glasses: true, vline: true, adult: true, style: 'wavy', top: '#3E4A3A', top2: '#E8E4DA', sleeve: 'long', pants: '#2E3440', shoe: '#111', sole: '#000' },
  nurPb: { skin: '#C38E64', hair: '#1C120C', hair2: '#6A4630', iris: '#2A1A10', sw: 104, jaw: .97, glasses: true, vline: true, adult: true, style: 'wavy', top: '#3E4A3A', top2: '#E8E4DA', sleeve: 'long', pants: '#2E3440', shoe: '#111', sole: '#000' }, // v3: выпускной — без шапки
  anchor: { skin: '#F2CDAE', hair: '#241418', hair2: '#6A3A40', iris: '#4A2A1A', sw: 100, jaw: .8, fem: true, top: '#1E2A44', top2: '#EFE6DA', sleeve: 'long', pants: '#1E2A44', shoe: '#1A1416', sole: '#1A1416' },
  // филлер Диаса (2026-12-13): выпускники = те же одноклассники повзрослевшие (k*P, timurP); студенты КБТУ s1–s4 — только для филлера.
  // Людей из других серий (c1–c4, g1–g6 и т.д.) в филлер не брать — проверка scripts/castcheck.mjs.
  timurP: { skin: '#E8BC94', hair: '#2A1A10', hair2: '#7A5030', iris: '#3A2414', sw: 112, jaw: .84, adult: true, style: 'spiky', top: '#2A2E3A', top2: '#F4F2EC', sleeve: 'long', pants: '#2A2E3A', shoe: '#111', sole: '#000' },
  k1P: { skin: '#F0C8A4', hair: '#1A1210', hair2: '#5A3A24', iris: '#2A1A10', sw: 92, jaw: .7, fem: true, glam: true, style: 'braid', top: '#3A7AC8', top2: '#DDEBFA', sleeve: 'short', pants: '#3A7AC8', shoe: '#E8E0D8', sole: '#B8B0A8' },
  k2P: { skin: '#D8A47C', hair: '#120E0C', hair2: '#4A3424', iris: '#2A1A10', sw: 116, jaw: .86, adult: true, style: 'buzz', glasses: true, top: '#F4F2EC', top2: '#1E2E52', sleeve: 'long', pants: '#22262E', shoe: '#111', sole: '#000' },
  k3P: { skin: '#EAC09A', hair: '#2A1610', hair2: '#7A4A2A', iris: '#3A2414', sw: 92, jaw: .72, fem: true, glam: true, top: '#C83A5A', top2: '#F8DDE4', sleeve: 'short', pants: '#C83A5A', shoe: '#F4E8E0', sole: '#C8B8B0' },
  k4P: { skin: '#C8926A', hair: '#1A1412', hair2: '#3A2A20', iris: '#2A1A10', sw: 114, jaw: .9, adult: true, top: '#3A4A3A', top2: '#E8E4DA', sleeve: 'long', pants: '#2A2E2A', shoe: '#111', sole: '#000' },
  k5P: { skin: '#F2D2B4', hair: '#0E0A0C', hair2: '#4A3A44', iris: '#2A1A10', sw: 90, jaw: .72, fem: true, glam: true, top: '#E8C060', top2: '#FFF4D0', sleeve: 'short', pants: '#E8C060', shoe: '#F4E8E0', sole: '#C8B8B0' },
  k6P: { skin: '#E6B892', hair: '#2A1A12', hair2: '#6A4A30', iris: '#3A2414', sw: 110, jaw: .82, adult: true, style: 'spiky', top: '#5A2A3A', top2: '#F4F2EC', sleeve: 'long', pants: '#1E1E26', shoe: '#111', sole: '#000' },
  s1: { skin: '#ECC4A0', hair: '#3A2214', hair2: '#8A5A34', iris: '#3A2414', sw: 92, jaw: .72, fem: true, style: 'bob', top: '#E8E0D0', top2: '#3A5A7A', sleeve: 'long', pants: '#3A4A6A', shoe: '#F4F4F4', sole: '#C8C8C8' },
  s2: { skin: '#D8A47C', hair: '#0E0A08', hair2: '#3A2A20', iris: '#2A1A10', sw: 112, jaw: .86, adult: true, style: 'spiky', top: '#2A6A5A', top2: '#E8F4EE', sleeve: 'long', pants: '#22262E', shoe: '#E8E8E8', sole: '#888' },
  s3: { skin: '#F2D2B4', hair: '#1A1210', hair2: '#5A3A24', iris: '#2A1A10', sw: 94, jaw: .72, fem: true, style: 'braid', top: '#8A4AA0', top2: '#F0E0FF', sleeve: 'long', pants: '#2A2E3E', shoe: '#222', sole: '#111' },
  s4: { skin: '#C8926A', hair: '#1A1412', hair2: '#4A3424', iris: '#2A1A10', sw: 118, jaw: .92, adult: true, glasses: true, top: '#C86A2A', top2: '#FFE8D0', sleeve: 'long', pants: '#2A2E3A', shoe: '#111', sole: '#000' },
};

// свет сцены → цвета (свет / тень) и направление на источник
export const lightOf = (L: Light) => { const d = clamp(L.dark ?? 0), tv = clamp(L.tv ?? 0);
  const dir: [number, number] = L.dir ?? [lerp(-.55, 0, d), lerp(-.85, .95, d)]; // v17: L.dir — свой источник (хук: фонарь из двери)
  const lit = (c: string) => { let a = mix(c, '#fff4de', .08); a = mix(a, mix(mix(c, '#0b1222', .45), '#9fd2ff', .32), d); if (tv) a = mix(a, mix(c, '#7a92ff', .4), tv * .55); return a; };
  const sh = (c: string) => { let a = mix(c, '#4b2246', .34); a = mix(a, mix(c, '#02040a', .86), d); if (tv) a = mix(a, mix(c, '#0a1030', .72), tv * .55); return a; };
  return { d, dir, lit, sh }; };
export type LT = ReturnType<typeof lightOf>;

// cel-форма: тень целиком, поверх — свет, сдвинутый к источнику; граница чёткая
export const Cel: React.FC<{ d: string; c: string; lt: LT; off?: number; id: string; children?: React.ReactNode }> = ({ d, c, lt, off = 14, id, children }) => (<g>
  <clipPath id={id}><path d={d} /></clipPath>
  <path d={d} fill={lt.sh(c)} />
  <g clipPath={`url(#${id})`}><path d={d} fill={lt.lit(c)} transform={`translate(${lt.dir[0] * off},${lt.dir[1] * off})`} />{children}
    <path d={d} fill={lt.d > .5 ? 'url(#formD)' : 'url(#formL)'} style={{ mixBlendMode: 'soft-light' } as any} /><path d={d} fill="url(#formAO)" /></g>
</g>);
// конечность одной формой через сустав: A (ra) → B (rb) → C (rc)
export const limb = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number, ra: number, rb: number, rc: number) => {
  const n = (x1: number, y1: number, x2: number, y2: number) => { const a = Math.atan2(y2 - y1, x2 - x1); return [-Math.sin(a), Math.cos(a)]; };
  const [n1x, n1y] = n(ax, ay, bx, by), [n2x, n2y] = n(bx, by, cx, cy); let mx = n1x + n2x, my = n1y + n2y; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml;
  return `M${ax + n1x * ra},${ay + n1y * ra} Q${bx + mx * rb * 1.05},${by + my * rb * 1.05} ${cx + n2x * rc},${cy + n2y * rc} A${rc},${rc} 0 0 0 ${cx - n2x * rc},${cy - n2y * rc} Q${bx - mx * rb * 1.05},${by - my * rb * 1.05} ${ax - n1x * ra},${ay - n1y * ra} A${ra},${ra} 0 0 0 ${ax + n1x * ra},${ay + n1y * ra}Z`; };
// «капсула» от точки A (радиус ra) до B (rb)
const cap = (ax: number, ay: number, bx: number, by: number, ra: number, rb: number) => { const a = Math.atan2(by - ay, bx - ax), nx = -Math.sin(a), ny = Math.cos(a);
  return `M${ax + nx * ra},${ay + ny * ra} L${bx + nx * rb},${by + ny * rb} A${rb},${rb} 0 0 0 ${bx - nx * rb},${by - ny * rb} L${ax - nx * ra},${ay - ny * ra} A${ra},${ra} 0 0 0 ${ax + nx * ra},${ay + ny * ra}Z`; };

export const RigDefs: React.FC<{ rim?: string; id?: string; thin?: boolean }> = ({ rim = '#ffe2b0', id = 'rimLit', thin }) => (<defs>{/* thin — для крупных планов (фигура ×2–3): обводка и контровой свет в 2,5 раза тоньше (правки v2 §2.2 «наклейка») */}
  {PROBE && <TextProbe />}
  {id === 'rimLit' && <><linearGradient id="formL" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".35" stopColor="#fff" stopOpacity=".12" /><stop offset=".7" stopColor="#000" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity=".6" /></linearGradient>
    <linearGradient id="formD" x1="0" y1="1" x2=".2" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".45" /><stop offset=".45" stopColor="#fff" stopOpacity=".05" /><stop offset="1" stopColor="#000" stopOpacity=".55" /></linearGradient>
 <radialGradient id="footSh"><stop offset="0" stopColor="#000" stopOpacity=".55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
    <radialGradient id="formAO" cx=".5" cy=".45" r=".62"><stop offset=".6" stopColor="#1a0a20" stopOpacity="0" /><stop offset="1" stopColor="#1a0a20" stopOpacity=".32" /></radialGradient></>}
  <filter id={id} x="-15%" y="-10%" width="130%" height="120%" colorInterpolationFilters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius={thin ? 1 : 2.2} result="dil" /><feFlood floodColor="#0c0a14" floodOpacity={thin ? .75 : .9} result="ink" /><feComposite in="ink" in2="dil" operator="in" result="outline" />
    <feOffset in="SourceAlpha" dx={thin ? -2.4 : -6} dy={thin ? 2 : 5} result="o1" /><feComposite in="SourceAlpha" in2="o1" operator="out" result="rimA" /><feGaussianBlur in="rimA" stdDeviation={thin ? .8 : 1.4} result="rimB" />
    <feFlood floodColor={rim} floodOpacity={thin ? .7 : .9} /><feComposite in2="rimB" operator="in" result="rimC" /><feComposite in="rimC" in2="SourceAlpha" operator="in" result="rim" />
    <feMerge><feMergeNode in="outline" /><feMergeNode in="SourceGraphic" /><feMergeNode in="rim" /></feMerge></filter></defs>);

// ── лицо: крупные глаза, брови-формы, нос тенью, рот по реплике ──
const BROW: Record<Expr, [number, number]> = { neutral: [0, 0], smile: [-3, 4], grin: [-4, 6], worried: [-8, -16], shock: [-16, -6], focus: [5, 12], sad: [-6, -18], hope: [-9, -10], annoyed: [6, 16], tense: [-7, -9] };
// 2026-12-04: плавные «ползунки» лица (как blendshapes MediaPipe/ARKit). Без bs — прежние выражения.
// smile −1..1, jaw 0..1 (рот), brow/browR — высота/наклон бровей (как BROW), open — раскрытие век, squint 0..1 — нижнее веко вверх (смех),
// pupil — размер радужки, blush/sweat/tear 0..1
export type BS = { smile?: number; jaw?: number; brow?: number; browR?: number; open?: number; squint?: number; pupil?: number; blush?: number; sweat?: number; tear?: number; /** слёзы ручьём: секунды плача */ stream?: number; round?: number; grim?: number; /** рот по звуку речи (Rhubarb): A B C D E F G H X */ vis?: string };
/* V7f-2 липсинк: «Диас говорит „Землетрясение“, а рот закрыт» — если голос героя звучит (LIP.fn: огибающая реплики, 30 к/с),
   рот открывается по слогам сам, даже если кадр не передал talk; в паузах внутри реплики — закрыт. LIP.T ставит S1 (время серии). */
/** рты по звукам речи, буквы — как у Rhubarb Lip Sync: A м/б/п, B и/с/к, C э, D а, E о, F у, G ф/в, H л, X покой */
export const VisMouth: React.FC<{ k: string; ink: string }> = ({ k, ink }) => { const st = { stroke: ink, strokeWidth: 3.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }, dk = '#4a1420', tg = '#d9606c', th = '#fbf4ee';
  if (k === 'X') return <path d="M-20,3 Q0,7 20,3" fill="none" {...st} />;
  if (k === 'A') return <g><path d="M-23,2 Q-10,-3 0,0 Q10,-3 23,2" fill="none" {...st} strokeWidth={5} /><path d="M-10,13 Q0,17 10,13" fill="none" {...st} strokeWidth={2.4} opacity={.5} /></g>;
  if (k === 'B') return <g><path d="M-27,-3 Q0,-9 27,-3 Q22,13 0,14 Q-22,13 -27,-3Z" fill={th} {...st} /><path d="M-24,4 Q0,7 24,4" stroke="#a08c84" strokeWidth={2} fill="none" /></g>;
  if (k === 'C') return <g><path d="M-26,-4 Q0,-11 26,-4 Q24,24 0,26 Q-24,24 -26,-4Z" fill={dk} {...st} /><path d="M-20,-4 Q0,-9 20,-4 L17,3 Q0,6 -17,3Z" fill={th} /><ellipse cy={19} rx={13} ry={5} fill={tg} /></g>;
  if (k === 'D') return <g><path d="M-28,-6 Q0,-15 28,-6 Q32,38 0,44 Q-32,38 -28,-6Z" fill={dk} {...st} /><path d="M-22,-6 Q0,-12 22,-6 L19,4 Q0,7 -19,4Z" fill={th} /><ellipse cy={33} rx={17} ry={8} fill={tg} /></g>;
  if (k === 'E') return <g><ellipse cy={9} rx={18} ry={17} fill={dk} {...st} /><path d="M-11,-3 Q0,-8 11,-3 L9,1 Q0,3 -9,1Z" fill={th} /><ellipse cy={20} rx={9} ry={4} fill={tg} /></g>;
  if (k === 'F') return <g><ellipse cy={6} rx={14} ry={12} fill={mix('#c0505a', '#8a3040', .4)} opacity={.55} /><ellipse cy={6} rx={8} ry={7.5} fill={dk} {...st} /></g>;
  if (k === 'G') return <g><path d="M-22,-2 Q0,-8 22,-2 Q18,12 0,13 Q-18,12 -22,-2Z" fill={dk} {...st} /><path d="M-17,-3 Q0,-8 17,-3 L15,8 Q0,11 -15,8Z" fill={th} /><path d="M-18,9 Q0,15 18,9" fill="none" stroke="#c0505a" strokeWidth={5} strokeLinecap="round" /></g>;
  return <g><path d="M-25,-4 Q0,-12 25,-4 Q23,24 0,26 Q-23,24 -25,-4Z" fill={dk} {...st} /><path d="M-19,-4 Q0,-9 19,-4 L16,2 Q0,4 -16,2Z" fill={th} /><path d="M-9,22 Q-8,0 0,-1 Q8,0 9,22Z" fill={tg} /></g>; };
export const LIP: { vis?: (who: string, T: number) => string | null; T: number | null; fn: ((who: string, T: number) => number | null) | null } = { T: null, fn: null };
export const Face: React.FC<{ who: Who; t: number; expr?: Expr; talk?: boolean; hx?: number; look?: [number, number]; seed?: number; lt: LT; glare?: string; uid: string; bs?: BS }> = ({ who, t, expr = 'neutral', talk, hx = 0, look = [0, 0], seed = 1, lt, glare, uid, bs }) => {
  const P = LOOKS[who]; const ox = hx * 22; const bl = blink(t, seed); const [bY, bR] = bs?.brow != null ? [bs.brow, bs.browR ?? 0] : BROW[expr]; const ink = '#1a1020'; const d = lt.d;
  const moK = who === 'dias' ? .6 : 1; /* v17 (ТЗ): Диасу — меньше открывать рот, без карикатурности */
  const lm = LIP.fn && LIP.T != null ? LIP.fn(who, LIP.T) : null; const tOn = lm != null || !!talk;
  /* 2026-12-17 (разбор с.2 §5, «лип-синк хотя бы по 4–5 формам рта»): форма рта меняется по слогам (~6.5 в секунду) —
     А (широко), О (кругло), У (узко, мало открыт), Э (шире, плоско), полуоткрыт; М/Б/П — закрытые паузы огибающей голоса */
  const syl = Math.floor((LIP.T ?? t) * 6.5 + seed * 3.1); const sh01 = (n: number) => { const v = Math.sin(n * 91.7 + 13.3) * 43758.5; return v - Math.floor(v); };
  const VIS: [number, number][] = [[0, 1], [.45, .9], [.7, .55], [-.18, .7], [.15, .8]]; const vis = tOn && !bs?.round ? VIS[Math.floor(sh01(syl) * 5)] : [0, 1];
  const mo0 = (lm != null ? clamp(.04 + .96 * lm) : talk ? clamp(.22 + .55 * Math.abs(noise('m' + who, t, 9)) + .2 * Math.sin(t * 17)) : expr === 'shock' ? .8 : expr === 'grin' ? .4 : 0) * moK;
  const mo = bs?.jaw != null ? clamp(bs.jaw + (tOn ? mo0 * .75 * vis[1] : 0)) : mo0 * (tOn ? vis[1] : 1);
  const smile = bs?.smile != null ? bs.smile : expr === 'smile' || expr === 'grin' ? 1 : expr === 'hope' ? .35 : expr === 'sad' || expr === 'worried' ? -.6 : expr === 'annoyed' ? -.35 : expr === 'tense' ? -.3 : 0;
  const open = bs?.open != null ? bs.open : expr === 'shock' ? 1.22 : expr === 'focus' || expr === 'annoyed' ? .8 : expr === 'smile' || expr === 'grin' ? .82 : 1;
  const eye = (sx: number) => { const far = hx && sx === -Math.sign(hx); const k = far ? 1 - Math.abs(hx) * .3 : 1; const ex = sx * 40 + ox * (far ? .8 : 1.15), ey = 0; const h = (P.eyeK ?? 1) * 24 * (P.glam ? Math.max(open, .98) * 1.12 : open) * bl * (P.adult ? (P.vline ? .74 : P.pretty ? .8 : .66) : 1);
    const ix = look[0] * 9, iy = look[1] * 6 + 2;
    /* v48: детские глаза — круглые, без ресниц-стрелок; внутренние концы бровей вверх (грусть), зажмурилась — дуги вниз */
    if (who === 'kid') { const w = clamp(open * bl), shut = w < .34, u = expr === 'sad' ? 1 : 0; const br = `M-24,${-46 - u * 13} Q2,${-52 - u * 6} 24,${-42 + u * 7}`;
      return <g key={sx} transform={`translate(${sx * 43 + ox * (far ? .8 : 1.15)},4) scale(${k * sx},1)`}><path d={br} stroke={P.hair} strokeWidth={7} fill="none" strokeLinecap="round" />
        {shut ? <><path d="M-26,-2 Q0,18 26,2" stroke={ink} strokeWidth={6.5} fill="none" strokeLinecap="round" /><path d="M-22,-14 Q0,-6 20,-12 M-18,18 Q0,26 18,18" stroke={lt.sh(P.skin)} strokeWidth={3.5} fill="none" strokeLinecap="round" /></>
          : <><clipPath id={`${uid}k${sx}`}><ellipse cy={2} rx={27} ry={29 * Math.min(1, w * 1.15)} /></clipPath><ellipse cy={2} rx={27} ry={29 * Math.min(1, w * 1.15)} fill={mix('#fbf8f4', '#1d2a44', d * .6)} /><g clipPath={`url(#${uid}k${sx})`}><circle cx={ix * sx} cy={iy + 3} r={20} fill="#4a2c18" /><circle cx={ix * sx} cy={iy + 8} r={13} fill="#7a4c2a" opacity={.7} /><circle cx={ix * sx} cy={iy + 3} r={10.5} fill="#0a0608" /><circle cx={ix * sx - 7 * sx} cy={iy - 5} r={7} fill="#fff" /><circle cx={ix * sx + 7 * sx} cy={iy + 11} r={3.4} fill="#fff" opacity={.9} />{u > 0 && <path d="M-26,24 Q0,12 26,24 L26,34 L-26,34Z" fill="#d8efff" opacity={.75} />}</g>
            <path d={`M-28,${-6 * w} Q0,${-38 * w} 28,${2 + u * 3}`} stroke={ink} strokeWidth={5.5} fill="none" strokeLinecap="round" /></>}</g>; }
    return (<g key={sx} transform={`translate(${ex},${ey}) scale(${k * sx * (P.vline ? 1.12 : 1)},1)`}>
      {P.glam && <path d={`M-34,2 Q-8,${-h - 22} 36,-6 Q8,${-h - 2} -34,2Z`} fill="#C8708A" opacity={.35} />}
      <clipPath id={`${uid}e${sx}`}><path d={`M-28,2 Q-6,${-h - 4} 28,-2 Q8,${h * .8} -28,2Z`} /></clipPath>
      <path d={`M-28,2 Q-6,${-h - 4} 28,-2 Q8,${h * .8} -28,2Z`} fill={mix('#fbf8f4', '#1d2a44', d * .7)} />
      {bl > .2 && <g clipPath={`url(#${uid}e${sx})`}>
        <circle cx={ix * sx} cy={iy} r={(P.adult ? (P.pretty ? 15 : 14) : 17) * (bs?.pupil ?? 1)} fill={P.iris} /><circle cx={ix * sx} cy={iy + 5} r={13} fill={mix(P.iris, '#fff', .25)} opacity={.6} />
        <circle cx={ix * sx} cy={iy} r={7.5 * (bs?.pupil ?? 1)} fill="#08050a" /><circle cx={ix * sx - 6} cy={iy - 6} r={5} fill={glare ? '#ffb0b0' : '#fff'} /><circle cx={ix * sx + 5} cy={iy + 6} r={2.2} fill="#fff" opacity={.8} />
        <path d={`M-30,-30 L30,-30 L30,${-h * .45} Q0,${-h * .9} -30,${-h * .2}Z`} fill="#000" opacity={.18} /></g>}
      {(bs?.squint ?? 0) > .02 && (() => { const q = bs!.squint!; const lid = `M-30,${3 - q * h * .7} Q-4,${4 - q * h * 1.5} 30,${-1 - q * h * .7}`;
        return <g><g clipPath={`url(#${uid}e${sx})`}><path d={`${lid} L32,30 L-32,30Z`} fill={lt.lit(P.skin)} /></g><path d={lid} fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" opacity={Math.min(1, q * 1.6)} /></g>; })()}
      <path d={`M-30,4 Q-8,${-h - 7} 30,-2`} fill="none" stroke={ink} strokeWidth={6} strokeLinecap="round" />
      
      {P.glam ? <g stroke={ink} strokeLinecap="round" fill="none"><path d={`M26,-4 Q36,-8 42,-16`} strokeWidth={5} />
        {[.28, .42, .56, .7, .82].map((u, i) => { const lx = (1 - u) ** 2 * -30 + 2 * u * (1 - u) * -8 + u * u * 30, ly = (1 - u) ** 2 * 4 + 2 * u * (1 - u) * (-h - 7) + u * u * -2;
          return <path key={i} d={`M${lx},${ly} q${2 + u * 6},${-7 - u * 3} ${5 + u * 12},${-9 - u * 2}`} strokeWidth={2.6} />; })}
        <path d={`M-18,${h * .45 + 2} Q4,${h * .6 + 3} 24,${h * .28}`} strokeWidth={1.6} opacity={.3} /></g>
      : P.pretty || P.browFlat ? null : <path d={`M24,-4 l12,-8`} stroke={ink} strokeWidth={P.fem ? 4 : 3} strokeLinecap="round" />}
      {P.fem && !P.glam && <path d="M14,-12 l10,-10 M2,-16 l6,-12" stroke={ink} strokeWidth={3} strokeLinecap="round" />}
      {!P.glam && !P.vline && <path d={`M-20,${h * .7 + 2} Q4,${h * .9 + 4} 24,${h * .5}`} fill="none" stroke={ink} strokeWidth={1.6} opacity={.35} />}
      {/* бровь — форма */}
      {P.browFlat && <path d={`M-26,${-h * .9 - 3} Q0,${-h * 1.35 - 6} 30,${-h * .7 - 4}`} fill="none" stroke={lt.sh(P.skin)} strokeWidth={2.5} strokeLinecap="round" opacity={.45} />}
      {P.browFlat ? <path d={`M-24,${-24 + bY} Q4,${-33 + bY - bR * .3} 40,${-30 + bY + bR * .45} L38,${-24 + bY + bR * .45} Q4,${-25 + bY - bR * .3} -22,${-14 + bY}Z`} fill={P.hair} stroke={P.hair} strokeWidth={3} strokeLinejoin="round" /> : P.glam ? <path d={`M-30,${-34 + bY} Q2,${-54 + bY - bR * .3} 36,${-40 + bY + bR * .45} Q4,${-46 + bY - bR * .3} -30,${-30 + bY}Z`} fill="#4A2416" stroke="#4A2416" strokeWidth={2} strokeLinejoin="round" /> :
      <path d={`M-32,${-36 + bY - sx * 0} Q0,${-48 + bY - bR * .3} 34,${-38 + bY + bR * .45} Q2,${-40 + bY - bR * .3} -32,${-30 + bY}Z`} fill={P.fem ? '#3a2226' : P.hair} stroke={P.fem ? '#3a2226' : P.hair} strokeWidth={P.fem || P.glasses ? 3 : P.adult ? 2.5 : 6} strokeLinejoin="round" transform={P.freckles ? 'translate(8,0) scale(.78,1)' : P.vline ? 'translate(0,-3) scale(1.04,1.08)' : undefined} />}
    </g>); };
  const mw = (24 + smile * 5) * (1 - .35 * (bs?.round ?? vis[0])); const grim = bs?.grim ?? 0;
  return (<g>
    {eye(-1)}{eye(1)}
    <path d={`M${ox * 1.15 + 4},10 Q${ox * 1.25 + 12},32 ${ox * 1.15 + 4},38 L${ox * 1.15 - 8},38`} fill="none" stroke={lt.sh(P.skin)} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    <ellipse cx={ox * 1.15 - 2} cy={28} rx={6} ry={4} fill="#fff" opacity={.25 * (1 - d)} />
    {who === 'sher' && <g fill="none" stroke={lt.sh(P.skin)} strokeLinecap="round"><path d={`M${ox - 70},34 Q${ox - 56},58 ${ox - 40},66`} strokeWidth={3} opacity={.3} /><path d={`M${ox + 70},34 Q${ox + 56},58 ${ox + 40},66`} strokeWidth={3} opacity={.3} /></g>}
    <g transform={`translate(${ox * 1.1},60)`}>
      {(bs?.vis ?? LIP.vis?.(who, LIP.T ?? 0)) ? <VisMouth k={(bs?.vis ?? LIP.vis?.(who, LIP.T ?? 0))!} ink={ink} /> : grim > .3 ? (() => { const gw = 30 + grim * 10, gh = 8 + (bs?.jaw ?? 0) * 18; /* страх/напряжение: растянутый рот, зубы сжаты, уголки вниз */
        return <g><path d={`M${-gw},${4} Q${-gw * .5},${-gh * .55} 0,${-gh * .5} Q${gw * .5},${-gh * .55} ${gw},${4} Q${gw * .55},${gh + 2} 0,${gh + 3} Q${-gw * .55},${gh + 2} ${-gw},${4}Z`} fill="#3a1018" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M${-gw * .82},${2} Q0,${-gh * .35} ${gw * .82},${2} L${gw * .8},${2 + gh * .42} Q0,${gh * .2} ${-gw * .8},${2 + gh * .42}Z`} fill="#fbf4ee" />
          <path d={`M${-gw * .78},${2 + gh * .42} Q0,${gh * .2} ${gw * .78},${2 + gh * .42} L${gw * .7},${gh * .95} Q0,${gh * 1.05} ${-gw * .7},${gh * .95}Z`} fill="#f1e6dc" />
          {[-.5, -.17, .17, .5].map(u => <path key={u} d={`M${u * gw},${-gh * .2} L${u * gw},${gh * .9}`} stroke="#c9b9ad" strokeWidth={1.4} />)}
          <path d={`M${-gw - 4},${2} q-6,6 -8,12 M${gw + 4},${2} q6,6 8,12`} stroke={ink} strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={.6} /></g>; })() : <>
      {mo > .08 && smile <= 0 ? <>{/* v11: тревожный/нейтральный рот — овал с опущенными уголками, без «улыбки» */}
        <path d={`M${-mw * .5},${4} Q${-mw * .52},${-4 - mo * 4} 0,${-3 - mo * 3} Q${mw * .52},${-4 - mo * 4} ${mw * .5},${4} Q${mw * .44},${10 + mo * 22} 0,${12 + mo * 24} Q${-mw * .44},${10 + mo * 22} ${-mw * .5},${4}Z`} fill="#4a1420" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        {mo > .3 && <path d={`M${-mw * .34},${-1 - mo * 2} Q0,${-3 - mo * 3} ${mw * .34},${-1 - mo * 2} L${mw * .3},${1} Q0,${0} ${-mw * .3},${1}Z`} fill="#fbf4ee" opacity={.9} />}
        <ellipse cx={0} cy={8 + mo * 16} rx={mw * .28} ry={mo * 5} fill="#d9606c" opacity={.75} /></>
        : mo > .08 ? <><path d={`M${-mw * .85},${-smile * 4} Q0,${-7 - smile * 3} ${mw * .85},${-smile * 4} Q0,${10 + mo * 28} ${-mw * .85},${-smile * 4}Z`} fill="#4a1420" stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        {mo > .25 && <path d={`M${-mw * .55},${-3 - smile * 3} Q0,-2 ${mw * .55},${-3 - smile * 3} L${mw * .45},3 Q0,5 ${-mw * .45},3Z`} fill="#fbf4ee" />}
        <ellipse cx={0} cy={4 + mo * 16} rx={mw * .4} ry={mo * 6} fill="#d9606c" opacity={.8} /></>
        : P.glam ? null : <><path d={`M${-mw * .75},${-smile * 6} Q0,${smile * 10 + 2} ${mw * .75},${-smile * 6}`} fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />{P.pretty && <path d={`M-13,${4 + smile * 3} Q0,${16 + smile * 5} 13,${4 + smile * 3} Q0,${8 + smile * 4} -13,${4 + smile * 3}Z`} fill={mix(P.skin, '#c0505a', .45)} opacity={.7} />}</>}
      {P.glam && mo <= .08 && <g>{/* v11: губы — полнее, «лук Купидона», блеск */}
        <path d={`M${-mw * .72},${-smile * 5} Q${-mw * .35},${-10 - smile * 3} -3,${-6 - smile * 2} L0,${-4 - smile * 2} L3,${-6 - smile * 2} Q${mw * .35},${-10 - smile * 3} ${mw * .72},${-smile * 5} Q0,${smile * 4 + 1} ${-mw * .72},${-smile * 5}Z`} fill="#C24A62" />
        <path d={`M${-mw * .66},${-smile * 5 + 1} Q0,${smile * 4 + 3} ${mw * .66},${-smile * 5 + 1} Q${mw * .45},${smile * 5 + 10} 0,${smile * 5 + 11} Q${-mw * .45},${smile * 5 + 10} ${-mw * .66},${-smile * 5 + 1}Z`} fill="#D45A72" />
        <ellipse cx={4} cy={smile * 5 + 6} rx={6} ry={2} fill="#fff" opacity={.55} /><path d={`M${-mw * .72},${-smile * 5} Q0,${smile * 4 + 1} ${mw * .72},${-smile * 5}`} stroke="#7A2034" strokeWidth={2} fill="none" /></g>}
      {P.fem && !P.glam && mo <= .08 && <path d={`M${-mw * .6},${-smile * 5 + 1} Q0,${smile * 8 + 9} ${mw * .6},${-smile * 5 + 1}Z`} fill="#c4505e" opacity={.85} />}
    </>}
    </g>
    {P.stubble && <g transform={`translate(${ox * 1.05},0)`} fill={P.stubble} opacity={.2 * (1 - d * .5)}><path d="M-80,26 Q-82,94 -42,118 Q0,134 42,118 Q82,94 80,26 Q72,70 54,90 Q30,106 0,108 Q-30,106 -54,90 Q-72,70 -80,26Z" /><path d="M-26,52 Q0,42 26,52 Q0,58 -26,52Z" opacity={1.4} /></g>}
    {P.beard && <g transform={`translate(${ox * 1.05},0)`}><path d="M-74,66 Q-66,140 0,150 Q66,140 74,66 Q52,104 0,106 Q-52,104 -74,66Z" fill={lt.lit(P.beard)} /><path d="M-20,92 Q0,124 20,92 Q0,100 -20,92Z" fill={lt.sh(P.beard)} opacity={.5} /></g>}
    {P.stache && <g transform={`translate(${ox * 1.1},58)`}><path d="M-34,-2 Q-18,-16 0,-8 Q18,-16 34,-2 Q36,8 26,8 Q12,-2 0,0 Q-12,-2 -26,8 Q-36,8 -34,-2Z" fill={lt.lit(P.stache)} /></g>}
    {P.old && <g stroke={lt.sh(P.skin)} strokeWidth={3} fill="none" opacity={.7} strokeLinecap="round"><path d={`M${-36 + ox},-86 Q${ox},-92 ${36 + ox},-86 M${-28 + ox},-74 Q${ox},-78 ${28 + ox},-74`} /><path d={`M${-80 + ox},-6 l-10,-6 M${-80 + ox},4 l-12,2 M${80 + ox},-6 l10,-6 M${80 + ox},4 l12,2`} /><path d={`M${-56 + ox},22 Q${-40 + ox},28 ${-24 + ox},22 M${24 + ox},22 Q${40 + ox},28 ${56 + ox},22`} /></g>}
    {P.freckles && <g fill={mix(P.skin, '#7a3a20', .55)} opacity={.5 * (1 - d * .5)}>{[[-54, 24], [-42, 32], [-30, 25], [-62, 34], [-48, 42], [54, 24], [42, 32], [30, 25], [62, 34], [48, 42], [-9, 20], [8, 23]].map(([x, y], i) => <circle key={i} cx={x + ox} cy={y} r={i % 3 ? 2.6 : 3.4} />)}<circle cx={34 + ox} cy={66} r={4.5} fill="#3a1e16" /></g>}
    {!P.adult && <><ellipse cx={-48 + ox} cy={30} rx={18} ry={9} fill="#ff7a7a" opacity={(expr === 'smile' || expr === 'grin' || P.fem ? .32 : .14) * (1 - d)} />
    <ellipse cx={48 + ox} cy={30} rx={18} ry={9} fill="#ff7a7a" opacity={(expr === 'smile' || expr === 'grin' || P.fem ? .32 : .14) * (1 - d)} /></>}
    {P.adult && <g fill={lt.sh(P.skin)} opacity={P.vline ? 0 : P.pretty ? .18 : .45}><path d={`M${-82 + ox * .6},22 Q${-60 + ox * .6},44 ${-56 + ox * .6},78 Q${-74 + ox * .6},52 ${-84 + ox * .6},30Z`} /><path d={`M${82 + ox * .6},22 Q${60 + ox * .6},44 ${56 + ox * .6},78 Q${74 + ox * .6},52 ${84 + ox * .6},30Z`} />
      <path d={`M${-14 + ox},92 Q${ox},98 ${14 + ox},92 Q${ox},104 ${-14 + ox},92Z`} /></g>}
    {(bs?.blush ?? 0) > .02 && [-1, 1].map(sx => <ellipse key={'bl' + sx} cx={sx * 50 + ox} cy={30} rx={20} ry={9} fill="#ff6f6f" opacity={.35 * bs!.blush!} />)}
    {(bs?.tear ?? 0) > .02 && [-1, 1].map(sx => <path key={'te' + sx} d={`M${sx * 46 + ox},${14} q${sx * 6},${22 * bs!.tear!} 0,${30 * bs!.tear!} q${-sx * 7},-4 0,${-30 * bs!.tear!}Z`} fill="#bfe4ff" stroke="#6fa8d8" strokeWidth={2} opacity={.9} />)}
    {bs?.stream != null && [-1, 1].map(sx => <g key={'st' + sx}><path d={`M${sx * 44 + ox},16 Q${sx * 56 + ox},44 ${sx * 50 + ox * .8},84`} stroke="#bfe4ff" strokeWidth={9} fill="none" opacity={.55} strokeLinecap="round" /><path d={`M${sx * 42 + ox},18 Q${sx * 53 + ox},44 ${sx * 47 + ox * .8},80`} stroke="#fff" strokeWidth={2.5} fill="none" opacity={.6} strokeLinecap="round" />{[0, .5].map(q => { const u = (bs!.stream! * 1.1 + q + (sx > 0 ? .25 : 0)) % 1; return <path key={q} d="M0,-10 Q8,2 0,8 Q-8,2 0,-10Z" transform={`translate(${sx * (45 + 9 * Math.sin(u * 2.4)) + ox},${18 + u * 74}) scale(${.9 + u * .4})`} fill="#e6f6ff" stroke="#6fa8d8" strokeWidth={1.6} opacity={u > .9 ? (1 - u) * 10 : 1} />; })}</g>)}
    {bs?.stream != null && <ellipse cx={ox * 1.2} cy={34} rx={13} ry={8} fill="#ff6a6a" opacity={.4 * (1 - d * .6)} />}
    {(bs?.sweat ?? 0) > .02 && <g opacity={bs!.sweat}><path d={`M${92 + ox * .6},-70 q12,22 0,30 q-12,-8 0,-30Z`} fill="#cfeaff" stroke="#6fa8d8" strokeWidth={2.5} /><ellipse cx={88 + ox * .6} cy={-50} rx={2.5} ry={4} fill="#fff" /></g>}
    {P.glasses && <g transform={`translate(${ox * 1.12},0)`}>
      <rect x={-70} y={-24} width={60} height={46} rx={17} fill={glare || 'rgba(210,235,255,.07)'} stroke="#26222c" strokeWidth={4} /><rect x={10} y={-24} width={60} height={46} rx={17} fill={glare || 'rgba(210,235,255,.07)'} stroke="#26222c" strokeWidth={4} />
      <path d="M-10,-6 Q0,-12 10,-6 M-70,-10 L-90,-12 M70,-10 L90,-12" stroke="#26222c" strokeWidth={4} fill="none" />
      <path d="M-58,-14 l12,-8 M22,-14 l12,-8" stroke="#fff" strokeWidth={4} opacity={.55} strokeLinecap="round" /></g>}
  </g>);
};

// ── Диас: варианты причёски (выбор пользователя) ──
/* V7f-2: контур причёски Диаса (с образца) — общий для вида спереди и силуэта со спины */
export const DIAS_HAIR_D = "M-128.8,-107.1 C-128.4,-104.3 -123.4,-95.2 -120.4,-93.1 C-117.4,-91.0 -112.7,-95.0 -110.6,-94.5 C-108.5,-94.0 -105.6,-93.9 -107.8,-90.3 C-110.0,-86.7 -120.0,-79.7 -123.9,-72.8 C-127.8,-65.9 -128.9,-54.0 -130.9,-49.0 C-132.9,-44.0 -135.7,-44.8 -135.8,-42.7 C-135.9,-40.6 -133.9,-37.8 -131.6,-36.4 C-129.3,-35.0 -123.7,-35.9 -121.8,-34.3 C-119.9,-32.7 -122.6,-31.1 -120.4,-26.6 C-118.2,-22.0 -111.2,-10.7 -108.5,-7.0 C-105.8,-3.3 -105.8,-4.3 -104.3,-4.2 C-102.8,-4.1 -101.6,-6.2 -99.4,-6.3 C-97.2,-6.4 -93.2,-7.3 -91.0,-4.9 C-88.8,-2.4 -87.6,5.7 -86.1,8.4 C-84.6,11.1 -83.3,11.2 -81.9,11.2 C-80.5,11.2 -77.9,14.9 -77.7,8.4 C-77.5,1.9 -82.0,-21.2 -80.5,-28.0 C-79.0,-34.8 -70.7,-30.6 -68.6,-32.2 C-66.5,-33.8 -69.2,-36.9 -67.9,-37.8 C-66.6,-38.7 -62.8,-37.1 -60.9,-37.8 C-59.0,-38.5 -58.0,-41.4 -56.7,-42.0 C-55.4,-42.6 -53.7,-42.0 -53.2,-41.3 C-52.7,-40.6 -56.5,-38.4 -53.9,-37.8 C-51.3,-37.2 -42.7,-33.6 -37.8,-37.8 C-32.9,-42.0 -27.4,-58.9 -24.5,-63.0 C-21.6,-67.1 -21.5,-65.1 -20.3,-62.3 C-19.1,-59.5 -18.9,-50.2 -17.5,-46.2 C-16.1,-42.2 -14.6,-39.9 -11.9,-38.5 C-9.2,-37.1 -3.0,-34.5 -1.4,-37.8 C0.2,-41.1 -2.7,-50.6 -2.1,-58.1 C-1.5,-65.6 -5.6,-78.6 2.1,-82.6 C9.8,-86.6 34.2,-83.3 44.1,-81.9 C54.0,-80.5 59.4,-81.5 61.6,-74.2 C63.8,-66.8 54.5,-44.0 57.4,-37.8 C60.3,-31.6 75.5,-44.0 79.1,-37.1 C82.7,-30.2 78.4,-2.8 79.1,3.5 C79.8,9.8 82.0,2.6 83.3,0.7 C84.6,-1.2 84.3,-6.5 86.8,-7.7 C89.2,-8.9 95.4,-6.1 98.0,-6.3 C100.6,-6.5 99.4,-5.6 102.2,-9.1 C105.0,-12.6 112.2,-21.0 114.8,-27.3 C117.4,-33.6 115.4,-43.0 117.6,-46.9 C119.8,-50.8 125.1,-48.4 128.1,-50.4 C131.1,-52.4 134.9,-56.6 135.8,-58.8 C136.7,-61.0 136.1,-61.8 133.7,-63.7 C131.2,-65.6 123.5,-66.7 121.1,-70.0 C118.6,-73.3 120.9,-80.5 119.0,-83.3 C117.1,-86.1 112.6,-82.5 109.9,-86.8 C107.2,-91.1 106.6,-102.3 102.9,-109.2 C99.2,-116.1 92.6,-123.7 87.5,-128.1 C82.4,-132.5 78.6,-135.0 72.1,-135.8 C65.6,-136.6 54.5,-130.0 48.3,-133.0 C42.1,-136.0 38.7,-149.4 35.0,-154.0 C31.3,-158.6 28.7,-159.1 25.9,-160.3 C23.1,-161.5 21.5,-159.8 18.2,-161.0 C14.9,-162.2 11.3,-166.1 6.3,-167.3 C1.3,-168.5 -5.0,-168.8 -11.9,-168.0 C-18.8,-167.2 -27.1,-165.9 -35.0,-162.4 C-42.9,-158.9 -49.7,-155.4 -59.5,-147.0 C-69.3,-138.6 -86.0,-118.7 -93.8,-112.0 C-101.6,-105.3 -101.6,-107.4 -106.4,-107.1 C-111.2,-106.8 -118.8,-109.9 -122.5,-109.9 C-126.2,-109.9 -129.1,-109.9 -128.8,-107.1Z";
export let DIAS_HV = 23; // v16: пряди-«клочья» с объёмом (ClumpHair) // v16: как на фото пользователя — объём вверх, чёлка набок, короткие виски // v16: «бабник» — объёмная укладка назад (G)
export const setDiasHv = (n: number) => { DIAS_HV = n; };
// v16: причёска DiceBear для любого персонажа: 'a:short03' (adventurer, CC BY 4.0) или 'l:variant05' (lorelei, CC0)
// 2026-12-15: Нурсултан — причёска из библиотеки DiceBear Adventurer short09 (CC BY 4.0), выбор пользователя из 05/08/09/14/16/17, по просьбе «бери из библиотеки с аватарами»
export const DBH: Partial<Record<string, string>> = { tom: 'a:short06', alish: 'a:nshort09', nurK: 'a:nshort09', nurP: 'a:nshort09', nurPb: 'a:nshort09' };
// 2026-12-15, проба «Бека — это Нурс, а Нурс — это Бека»: меняем местами лицо и причёску (одежда остаётся у роли). Включается inputProps.swapNB
const FACE = ['skin', 'hair', 'hair2', 'iris', 'sw', 'jaw', 'glasses', 'vline', 'pretty', 'stubble', 'style', 'hairAs'] as const;
export const swapNB = () => { const b: any = LOOKS.beka, n: any = LOOKS.alish; const fb: any = {}, fn: any = {}; FACE.forEach((k) => { fb[k] = b[k]; fn[k] = n[k]; });
  for (const w of ['alish', 'nurP', 'nurPb'] as Who[]) { const o: any = LOOKS[w]; FACE.forEach((k) => { o[k] = fb[k]; }); o.hairAs = 'beka'; delete (DBH as any)[w]; }
  { const o: any = LOOKS.alishK; FACE.filter(k => k !== 'sw').forEach((k) => { o[k] = fb[k]; }); o.hairAs = 'beka'; }
  FACE.forEach((k) => { b[k] = fn[k]; }); b.hairAs = undefined; DBH.beka = 'a:nshort09'; };
// 2026-12-15: пользователь выбрал обмен («давай поменяем всё-таки») — включён во всём сериале; старый вид — inputProps.noSwap
try { if (!(getInputProps() as any)?.noSwap) swapNB(); } catch { swapNB(); }
// линия кончиков прядей: точки [x,y], y больше — кончик
const tipLine = (pts: number[][], o: number) => { let d = ''; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const tip = y1 > y0; d += ` Q${(x0 + x1) / 2 + (tip ? 5 : -2) + o},${(y0 + y1) / 2 + (tip ? 5 : -3)} ${x1 + (i < pts.length - 1 ? o : 0)},${y1}`; } return d; };
// ── v16: «волосы как у корейцев — опрятные»: новый способ — купол с объёмным градиентом, блик-кольцо (angel ring) по макушке,
// чёлка из отдельных заострённых прядей с градиентом корень→кончик и тонкой тенью-разделителем, тень от чёлки на лбу, виски — фейд
const lock2 = (x0: number, y0: number, x1: number, y1: number, w: number, b: number) => { const mx = (x0 + x1) / 2 + b, my = (y0 + y1) / 2;
  return `M${x0 - w},${y0} Q${mx - w * .7},${my} ${x1},${y1} Q${mx + w * .5},${my} ${x0 + w},${y0}Z`; };
const ClumpHair: React.FC<{ lt: LT; o: number; c: string; back?: boolean; uid: string; skin: string }> = ({ lt, o, c, back, uid, skin }) => {
  const base = lt.sh(c), mid = lt.lit(c), hi = mix(lt.lit(c), '#8a86a0', .5);
  if (back) return <path d="M-104,0 Q-120,-150 0,-168 Q120,-150 104,0 L98,30 Q0,44 -98,30Z" fill={base} />;
  // пряди чёлки: корень у макушки → кончик над бровью; метут вправо, между 3-й и 4-й — просвет лба
  const F = [[-70, -150, -96, -42, 22, -16], [-46, -160, -74, -50, 24, -12], [-20, -166, -44, -46, 24, -8], [4, -168, -12, -58, 20, -4],
    [30, -166, 30, -60, 22, 8], [54, -160, 62, -48, 24, 14], [78, -150, 92, -40, 22, 16], [96, -134, 108, -20, 16, 12]];
  const tip = F.map(([, , x1, y1]) => [x1 + o, y1]);
  return (<g>
    <defs><linearGradient id={uid + 'hg'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix(mid, '#fff', .06)} /><stop offset=".55" stopColor={mid} /><stop offset="1" stopColor={base} /></linearGradient>
      <linearGradient id={uid + 'lg'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={base} /><stop offset=".35" stopColor={mid} /><stop offset="1" stopColor={mix(mid, hi, .35)} /></linearGradient>
      <clipPath id={uid + 'hc'}><path d="M-110,-40 Q-128,-120 -94,-164 Q-48,-206 12,-202 Q84,-204 112,-158 Q130,-116 110,-40Z" /></clipPath></defs>
    {/* тень от чёлки на лбу */}
    <path d={`M-100,-60 ${tip.map(([x, y]) => `L${x},${y + 16}`).join(' ')} L110,-50 L110,-90 L-100,-90Z`} fill={mix(skin, '#5a2a30', .45)} opacity={.32} />
    {/* виски: короткий фейд, ухо открыто */}
    <path d="M-98,0 Q-104,-70 -90,-104 L-74,-96 Q-86,-60 -88,0Z M98,0 Q104,-70 90,-104 L74,-96 Q86,-60 88,0Z" fill={mix(lt.lit(c), skin, .45)} />
    {/* купол */}
    <path d="M-104,-50 Q-126,-120 -94,-164 Q-48,-206 12,-202 Q84,-204 112,-158 Q130,-116 108,-48 Q60,-96 0,-98 Q-60,-96 -104,-50Z" fill={`url(#${uid}hg)`} />
    {/* блик-кольцо по макушке, разбитый прядями */}
    <g clipPath={`url(#${uid}hc)`}>{[-80, -50, -20, 10, 40, 70].map((x, i) => <path key={i} d={`M${x + o * .3},${-172 + Math.abs(x) * .12} q14,-6 26,${2 + (i % 2) * 3}`} stroke={hi} strokeWidth={9} strokeLinecap="round" opacity={.55} fill="none" />)}</g>
    {/* пряди чёлки: сзади-наперёд, каждая — градиент и тёмная кромка */}
    {F.map(([x0, y0, x1, y1, w, b], i) => { const d = lock2(x0 + o * .4, y0, x1 + o, y1, w, b);
      return <g key={i}><path d={d} fill={`url(#${uid}lg)`} /><path d={`M${x0 + o * .4 + w * .8},${y0 + 10} Q${(x0 + x1) / 2 + b + o * .7 + w * .3},${(y0 + y1) / 2} ${x1 + o},${y1}`} stroke={base} strokeWidth={3} fill="none" opacity={.8} />
        <path d={`M${x0 + o * .4 - w * .3},${y0 + 30} Q${(x0 + x1) / 2 + b * .8 + o * .6},${(y0 + y1) / 2} ${lerp(x0, x1, .7) + o},${lerp(y0, y1, .7)}`} stroke={hi} strokeWidth={3} fill="none" opacity={.45} strokeLinecap="round" /></g>; })}
  </g>); };

const DiasHair: React.FC<{ lt: LT; o: number; c: string; hl: string; back?: boolean; uid: string; hv: number; Locks: React.FC<any> }> = ({ lt, o, c, hl, back, uid, hv, Locks }) => {
  const skin = LOOKS.dias.skin; const strands = (ls: number[][], col = lt.sh(c), w = 4) => <g fill="none" stroke={col} strokeWidth={w} strokeLinecap="round">{ls.map(([x0, y0, x1, y1, b = 8], i) => <path key={i} d={`M${x0 + o * .4},${y0} Q${(x0 + x1) / 2 + b + o * .5},${(y0 + y1) / 2} ${x1 + o * .7},${y1}`} />)}</g>;
  const shine = (d: string) => <path d={d} stroke={hl} strokeWidth={6} fill="none" strokeLinecap="round" opacity={.8} />;
  if (hv === 0) { // A: текстурный кроп с рваной чёлкой вперёд
    if (back) return <path d="M-100,-4 Q-112,-128 0,-148 Q112,-128 100,-4 L90,14 L-90,14Z" fill={lt.sh(c)} />;
    const top = `M-100,-4 Q-108,-100 -88,-130 Q-92,-146 -70,-150 Q-62,-166 -40,-162 Q-28,-178 -6,-168 Q12,-182 30,-166 Q52,-176 64,-156 Q88,-158 92,-134 Q110,-104 102,-4`;
    return <g><Cel id={uid + 'h'} lt={lt} c={c} off={9} d={top + tipLine([[102, -4], [98, -56], [84, -74], [76, -90], [62, -70], [50, -96], [32, -76], [18, -98], [0, -72], [-14, -100], [-30, -78], [-46, -96], [-62, -76], [-74, -94], [-88, -66], [-100, -4]], o) + 'Z'} />
      {strands([[-60, -146, -44, -96], [-24, -158, -10, -100], [10, -160, 18, -100], [44, -154, 50, -96], [72, -140, 76, -92]])}{shine(`M${-50 + o * .4},-150 Q${0 + o * .5},-168 ${56 + o * .5},-148`)}</g>; }
  if (hv === 1) { // B: шторки на пробор (к-поп), пряди до бровей
    if (back) return <path d="M-104,-10 Q-118,-140 0,-158 Q118,-140 104,-10 L94,20 L-94,20Z" fill={lt.sh(c)} />;
    const top = `M-104,-6 Q-116,-110 -88,-142 Q-50,-172 0,-170 Q50,-172 88,-142 Q116,-110 104,-6`;
    return <g><Cel id={uid + 'h'} lt={lt} c={c} off={9} d={top + tipLine([[104, -6], [100, -40], [92, -50], [84, -66], [74, -58], [58, -82], [40, -84], [24, -106], [12, -112], [4, -128], [-2, -118], [-10, -128], [-18, -108], [-36, -100], [-52, -84], [-70, -82], [-80, -62], [-92, -58], [-100, -36], [-104, -6]], o) + 'Z'} />
      {strands([[0, -164, 60, -84, 14], [0, -164, -62, -84, -14], [-30, -160, -90, -60, -12], [30, -160, 90, -60, 12], [10, -150, 34, -100, 6], [-10, -150, -32, -100, -6]])}{shine(`M${-60 + o * .4},-150 Q${-30 + o * .5},-166 ${-6 + o * .5},-160 M${60 + o * .4},-150 Q${30 + o * .5},-166 ${6 + o * .5},-160`)}</g>; }
  if (hv === 2) { // C: длинная косая чёлка набок, андеркат
    if (back) return <path d="M-100,0 Q-112,-124 0,-146 Q112,-124 100,0 L90,16 L-90,16Z" fill={mix(lt.sh(c), lt.sh(skin), .3)} />;
    return <g><path d="M-100,-2 Q-104,-80 -86,-112 L-72,-100 Q-88,-60 -92,-2Z M100,-2 Q104,-80 86,-112 L72,-100 Q88,-60 92,-2Z" fill={lt.lit(mix(c, skin, .45))} />
      <Cel id={uid + 'h'} lt={lt} c={c} off={9} d={`M-90,-106 Q-90,-160 -30,-176 Q40,-188 86,-150 Q102,-126 94,-100${tipLine([[94, -100], [70, -110], [50, -98], [30, -100], [10, -86], [-10, -84], [-30, -66], [-46, -64], [-62, -48], [-76, -52], [-86, -38], [-90, -70], [-90, -106]], o)}Z`} />
      {strands([[80, -150, -40, -80, 16], [60, -164, -64, -60, 20], [30, -172, -80, -50, 24], [86, -128, 10, -96, 10]])}{shine(`M${-30 + o * .4},-166 Q${20 + o * .5},-180 ${70 + o * .5},-156`)}</g>; }
  if (hv === 3) { // D: короткий фейд (почти под машинку), линия роста чёткая
    if (back) return null;
    return <g><path d="M-98,-30 Q-108,-128 0,-148 Q108,-128 98,-30 Q96,-70 80,-88 Q40,-104 0,-104 Q-40,-104 -80,-88 Q-96,-70 -98,-30Z" fill={lt.lit(mix(c, skin, .35))} />
      <Cel id={uid + 'h'} lt={lt} c={c} off={8} d="M-86,-96 Q-90,-136 0,-152 Q90,-136 86,-96 Q44,-110 0,-110 Q-44,-110 -86,-96Z" />
      {shine(`M${-40 + o * .4},-140 Q${0 + o * .5},-150 ${40 + o * .5},-140`)}</g>; }
  if (hv === 4) { // E: средняя волнистая укладка, объём, кончики у ушей
    if (back) return <path d="M-112,10 Q-128,-146 0,-166 Q128,-146 112,10 Q100,30 84,24 L-84,24 Q-100,30 -112,10Z" fill={lt.sh(c)} />;
    const top = `M-112,4 Q-130,-80 -104,-130 Q-80,-176 -20,-176 Q10,-190 40,-176 Q100,-170 112,-110 Q126,-60 112,4`;
    return <g><Cel id={uid + 'h'} lt={lt} c={c} off={10} d={top + tipLine([[112, 4], [104, -20], [98, -6], [92, -44], [80, -62], [70, -78], [50, -76], [34, -100], [14, -92], [-6, -108], [-24, -90], [-44, -98], [-60, -76], [-78, -72], [-92, -46], [-100, -14], [-108, -22], [-112, 4]], o) + 'Z'} />
      {strands([[-80, -150, -70, -86, -16], [-40, -168, -24, -100, 14], [0, -172, 20, -100, -14], [40, -166, 56, -86, 14], [80, -140, 90, -60, -12], [-100, -110, -100, -30, 10], [100, -110, 100, -30, -10]])}{shine(`M${-60 + o * .4},-158 Q${-10 + o * .5},-178 ${50 + o * .5},-162`)}</g>; }
  if (hv === 23) { // v16b: Диас по образцу пользователя (assets/ref-dias.webp) — волнистая укладка набок, объём, прядь на лоб; силуэт снят с образца, отрисовка наша (Cel, пряди, блик)
    if (back) return <path d="M-104,-20 Q-118,-150 0,-162 Q118,-150 104,-20 L96,30 L-96,30Z" fill={lt.sh(c)} />;
    return <g transform={`translate(${o * .4},0)`}><Cel id={uid + 'h'} lt={lt} c={c} off={10} d={DIAS_HAIR_D} />
      {['M48,-158 Q-6,-176 -60,-150 Q-100,-130 -120,-104', 'M70,-128 Q104,-118 122,-64', 'M14,-120 Q0,-80 -12,-36', 'M-30,-126 Q-56,-104 -64,-78 Q-80,-50 -104,-30', 'M40,-110 Q62,-86 70,-54', 'M-70,-150 Q-96,-140 -112,-120']
        .map((d, i) => <path key={i} d={d} stroke={lt.sh(mix(c, '#000', .35))} strokeWidth={4} fill="none" strokeLinecap="round" opacity={.9} />)}
      {['M-40,-156 Q8,-176 52,-150', 'M76,-122 Q98,-110 108,-84', 'M-90,-112 Q-102,-98 -108,-80']
        .map((d, i) => <path key={i} d={d} stroke={hl} strokeWidth={i ? 5 : 8} fill="none" strokeLinecap="round" opacity={.75} />)}</g>; }
  if (hv >= 17 && hv <= 22) { // v16: выбор пользователя «07 16 08 29 18 05» — adventurer short07/16/08 (CC BY 4.0) и lorelei variant29/18/05 (CC0)
    const col = (x: string) => x.replace(/HAIR/g, lt.lit(c)).replace(/LINE/g, lt.sh(c));
    if (hv <= 19) { if (back) return null; const k = ['short07', 'short16', 'short08'][hv - 17];
      return <g transform={`translate(${o * .5},-128) scale(.43,.47) translate(-366,-163)`}><g transform="translate(-161 -83)" dangerouslySetInnerHTML={{ __html: col(DB_HAIR[k]) }} /></g>; }
    const L = DB_LOR[['variant29', 'variant18', 'variant05'][hv - 20]];
    return <g transform={`translate(${o * .5},-128) scale(.42,.42) translate(-464,-231)`} dangerouslySetInnerHTML={{ __html: col(back ? L.b : L.f) }} />; }
  if (hv >= 11 && hv <= 16) { // v16: проба DiceBear Adventurer (CC BY 4.0, Lisa Wischofsky) — голова DiceBear (центр 366, макушка 163) → наша (0, −122)
    if (back) return null; const k = ['short06', 'short10', 'short09', 'short01', 'short07', 'short08'][hv - 11];
    const svg = DB_HAIR[k].replace(/HAIR/g, lt.lit(c)).replace(/LINE/g, lt.sh(c));
    return <g transform={`translate(${o * .5},-128) scale(.43,.47) translate(-366,-163)`}><g transform="translate(-161 -83)" dangerouslySetInnerHTML={{ __html: svg }} /></g>; }
  if (hv === 10) return <ClumpHair lt={lt} o={o} c={c} back={back} uid={uid} skin={skin} />;
  if (hv === 9) { // J (v16, корейская стрижка по фото): объёмная текстурная чёлка до бровей с лёгким пробором, пышная макушка, виски короткие (ухо видно)
    if (back) return <path d="M-104,-10 Q-120,-150 0,-170 Q120,-150 104,-10 L96,24 L-96,24Z" fill={lt.sh(c)} />;
    return <g><path d="M-98,4 Q-104,-80 -84,-110 L84,-110 Q104,-80 98,4 Q94,-40 86,-62 L-86,-62 Q-94,-40 -98,4Z" fill={lt.lit(mix(c, skin, .4))} />
      <Cel id={uid + 'h'} lt={lt} c={c} off={10} d={`M-102,-56 Q-132,-104 -112,-148 Q-76,-198 12,-196 Q96,-198 118,-146 Q134,-100 106,-56${tipLine([[106, -56], [96, -36], [88, -56], [76, -42], [66, -62], [52, -48], [42, -74], [32, -62], [26, -90], [14, -64], [2, -80], [-10, -50], [-24, -66], [-38, -44], [-52, -62], [-66, -40], [-80, -58], [-92, -34], [-102, -56]], o)}Z`} />
      <Locks col={c} ls={[[-74, -150, -82, -46, 20, -14], [-44, -160, -50, -44, 22, -10], [-14, -164, -12, -50, 22, -6], [12, -156, 8, -70, 16, -4], [48, -160, 56, -50, 20, 10], [80, -148, 92, -40, 18, 14]]} />
      {shine(`M${-60 + o * .4},-170 Q${-6 + o * .5},-194 ${60 + o * .5},-176`)}</g>; }
  if (hv === 8) { // I (v16, фото пользователя): андеркат-фейд на висках, пышный текстурный верх зачёсан вверх и вправо, чёлка падает на правую бровь
    if (back) return null;
    return <g><path d="M-96,10 Q-106,-104 -60,-130 L60,-130 Q106,-104 96,10 Q94,-50 82,-78 Q40,-96 0,-96 Q-40,-96 -82,-78 Q-94,-50 -96,10Z" fill={lt.lit(mix(c, skin, .5))} />
      <path d="M-96,10 Q-100,-40 -88,-70 M96,10 Q100,-40 88,-70" stroke={lt.sh(mix(c, skin, .3))} strokeWidth={8} fill="none" opacity={.6} />
      <Cel id={uid + 'h'} lt={lt} c={c} off={10} d={`M-90,-84 Q-110,-150 -70,-190 Q-20,-226 40,-214 Q100,-204 118,-150 Q128,-110 112,-70${tipLine([[112, -70], [100, -50], [96, -66], [84, -40], [74, -64], [58, -50], [52, -78], [34, -70], [24, -96], [4, -92], [-8, -108], [-30, -100], [-50, -104], [-70, -94], [-90, -84]], o)}Z`} />
      {strands([[-60, -110, -30, -200, -14], [-30, -106, 20, -210, -16], [0, -100, 64, -200, -14], [24, -92, 96, -170, -10], [50, -84, 110, -120, -6]])}
      {shine(`M${-40 + o * .4},-196 Q${20 + o * .5},-222 ${84 + o * .5},-186`)}
      <path d={`M${60 + o},-120 Q${96 + o},-90 ${84 + o},-44`} stroke={lt.sh(c)} strokeWidth={9} fill="none" strokeLinecap="round" /></g>; }
  if (hv === 7) { // H (v16, «студент»): пышные текстурные шторки на пробор, пряди падают на лоб до бровей, виски прикрыты
    if (back) return <path d="M-106,-6 Q-120,-144 0,-160 Q120,-144 106,-6 L96,20 L-96,20Z" fill={lt.sh(c)} />;
    const top = `M-106,-4 Q-120,-112 -90,-146 Q-50,-178 4,-176 Q56,-178 92,-146 Q120,-112 106,-4`;
    return <g><Cel id={uid + 'h'} lt={lt} c={c} off={9} d={top + tipLine([[106, -4], [102, -34], [94, -46], [88, -62], [76, -56], [66, -74], [50, -70], [34, -86], [20, -96], [10, -118], [2, -104], [-8, -122], [-20, -96], [-34, -84], [-50, -70], [-64, -74], [-76, -56], [-88, -62], [-96, -44], [-104, -30], [-106, -4]], o) + 'Z'} />
      {strands([[4, -170, 56, -74, 16], [4, -170, -50, -74, -16], [-36, -166, -88, -62, -12], [40, -166, 90, -62, 12], [14, -156, 28, -98, 6], [-6, -156, -22, -98, -6]])}
      {shine(`M${-64 + o * .4},-152 Q${-30 + o * .5},-170 ${-6 + o * .5},-164 M${66 + o * .4},-152 Q${32 + o * .5},-170 ${10 + o * .5},-164`)}</g>; }
  if (hv === 6) { // G (v16): помпадур — объём вверх и назад, короткие виски-фейд, одна выбившаяся прядь на лоб
    if (back) return null;
    return <g><path d="M-98,-20 Q-108,-128 0,-146 Q108,-128 98,-20 Q96,-70 82,-90 Q40,-102 0,-102 Q-40,-102 -82,-90 Q-96,-70 -98,-20Z" fill={lt.lit(mix(c, skin, .42))} />
      <Cel id={uid + 'h'} lt={lt} c={c} off={9} d={`M-88,-92 Q-100,-150 -50,-182 Q${0 + o * .3},-206 56,-190 Q100,-174 98,-126 Q96,-100 88,-90 Q60,-110 24,-110 Q-20,-114 -50,-104 Q-74,-100 -88,-92Z`} />
      {strands([[-66, -108, -20, -184, -12], [-38, -112, 20, -192, -12], [-8, -112, 52, -184, -10], [22, -110, 82, -164, -8], [52, -104, 94, -130, -6]])}
      {shine(`M${-50 + o * .4},-168 Q${0 + o * .5},-196 ${60 + o * .5},-178`)}
      <path d={`M${-16 + o * .6},-108 Q${-36 + o * .8},-84 ${-26 + o},-62 Q${-22 + o * .8},-86 ${-4 + o * .6},-104Z`} fill={lt.sh(c)} /></g>; }
  // F: зачёс назад (слик), пробор, блеск
  if (back) return <path d="M-100,-4 Q-112,-130 0,-150 Q112,-130 100,-4 L90,14 L-90,14Z" fill={lt.sh(c)} />;
  return <g><Cel id={uid + 'h'} lt={lt} c={c} off={9} d="M-100,-6 Q-108,-110 -80,-142 Q-30,-176 30,-172 Q96,-160 104,-100 Q106,-50 100,-6 Q96,-60 84,-84 Q50,-108 0,-110 Q-34,-112 -60,-104 Q-86,-90 -94,-60 Q-98,-30 -100,-6Z" />
    {strands([[-60, -104, -40, -166, 6], [-30, -108, -6, -170, 6], [0, -110, 26, -170, 6], [30, -108, 60, -160, 6], [60, -98, 86, -140, 6]], hl, 4)}<path d={`M${-40 + o * .4},-108 Q${-50 + o * .4},-140 ${-44 + o * .4},-160`} stroke={lt.sh(c)} strokeWidth={5} fill="none" /></g>;
};

const WHOLOG = !!(getInputProps() as any).wholog; const WHOSEEN = new Set<string>(); // учёт: кто реально в кадре (scripts, 2026-12-18)
// ── волосы: задняя масса и передние пряди с бликом ──
const Hair: React.FC<{ who: Who; lt: LT; hx: number; back?: boolean; uid: string; hv?: number; dbh?: string }> = ({ who, lt: lt0, hx, back, uid, hv = 0, dbh }) => {
  // v16: «будто выпали волосы» — в темноте свет не высветляет тёмные волосы до серого
  const lt = { ...lt0, lit: (x: string) => mix(lt0.lit(x), lt0.sh(x), .6 * lt0.d) };
  const P = LOOKS[who]; const W = P.hairAs || who; const o = hx * 16; const c = P.hair, hl = mix(P.hair2, '#fff', lt.d > .5 ? 0 : .1);
  // пряди-«капли»: корень (x0,y0) → кончик (x1,y1), ширина w, изгиб b
  const lock = (x0: number, y0: number, x1: number, y1: number, w: number, b = 0) => { const a = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(a), ny = Math.cos(a), mx = (x0 + x1) / 2 + nx * b, my = (y0 + y1) / 2 + ny * b;
    return `M${x0 + nx * w},${y0 + ny * w} Q${mx + nx * w * .7},${my + ny * w * .7} ${x1},${y1} Q${mx - nx * w * .7},${my - ny * w * .7} ${x0 - nx * w},${y0 - ny * w} Q${x0 - Math.cos(a) * w * 1.2},${y0 - Math.sin(a) * w * 1.2} ${x0 + nx * w},${y0 + ny * w}Z`; };
  const Locks: React.FC<{ ls: number[][]; col: string; tip?: string }> = ({ ls, col, tip }) => (<g>{ls.map(([x0, y0, x1, y1, w, b], i) => { const d = lock(x0 + o * .5, y0, x1 + o, y1, w, b);
    return (<g key={i}><path d={d} fill={lt.sh(col)} /><path d={d} fill={lt.lit(col)} transform={`translate(${lt.dir[0] * 6},${lt.dir[1] * 6}) scale(.94)`} style={{ transformOrigin: `${x0}px ${y0}px`, transformBox: 'view-box' } as any} />
      {tip && <path d={lock(lerp(x0, x1, .55) + o * .7, lerp(y0, y1, .55), x1 + o, y1, w * .5, b * .4)} fill={lt.lit(tip)} />}
      <path d={`M${lerp(x0, x1, .2) + o * .5},${lerp(y0, y1, .2)} Q${lerp(x0, x1, .45) + o * .7 + (b || 0) * .4},${lerp(y0, y1, .45)} ${lerp(x0, x1, .65) + o * .8},${lerp(y0, y1, .65)}`} stroke={hl} strokeWidth={4} fill="none" strokeLinecap="round" opacity={.75} /></g>); })}</g>);
  if (P.style && !(dbh ?? DBH[who])) { const st = P.style;
    if (st === 'crop') { // 2026-12-18 v2 Шерхан по фото автора: виски коротко (фейд), верх объёмный, чёлка поднята и чуть падает вправо, линия роста высокая
      if (back) return null;
      return <g><path d="M-94,-6 Q-100,-60 -90,-96 L-76,-80 Q-80,-40 -82,-6Z M94,-6 Q100,-60 90,-96 L76,-80 Q80,-40 82,-6Z" fill={lt.lit(mix(c, P.skin, .55))} />
        <Cel id={uid + 'h'} lt={lt} c={c} off={9} d={`M-92,-36 Q-108,-110 -84,-150 Q-48,-182 6,-180 Q62,-180 92,-146 Q112,-104 98,-44 Q94,-66 90,-84 Q${78 + o},-92 ${66 + o},-80 L${58 + o},-94 Q${46 + o},-78 ${34 + o},-70 L${30 + o},-86 Q${16 + o},-66 ${2 + o},-60 L${-2 + o},-76 Q${-16 + o},-58 ${-30 + o},-62 L${-30 + o},-78 Q${-46 + o},-64 ${-60 + o},-70 L${-62 + o},-84 Q${-76 + o},-70 -86,-60 Q-90,-48 -92,-36Z`} />
        {[[-64, -160, -60, -76], [-36, -172, -30, -66], [-6, -176, 0, -62], [24, -174, 30, -74], [52, -166, 60, -86], [76, -146, 80, -92]].map(([a, b, x2, y2], i) => <path key={i} d={`M${a + o * .3},${b} Q${(a + x2) / 2 + 8 + o * .5},${(b + y2) / 2} ${x2 + o},${y2}`} stroke={mix(c, '#6a5a50', .45)} strokeWidth={3.5} fill="none" strokeLinecap="round" />)}
        <path d={`M${-50 + o * .3},-168 Q${8 + o * .5},-184 ${64 + o * .5},-162`} stroke={hl} strokeWidth={5} fill="none" strokeLinecap="round" opacity={.6} /></g>; }
    if (st === 'buzz') return back ? null : <g><Cel id={uid + 'h'} lt={lt} c={mix(c, P.skin, .3)} off={6} d="M-94,-6 Q-100,-118 0,-128 Q100,-118 94,-6 Q88,-66 60,-84 Q0,-94 -60,-84 Q-88,-66 -94,-6Z" />
      <path d="M-92,-6 L-88,26 L-80,26 L-82,-20Z M92,-6 L88,26 L80,26 L82,-20Z" fill={c} opacity={.8} /></g>;
    if (st === 'wavy') { // 2026-12-14 Нурсултан без шапки: густой волнистый верх с объёмом, косой пробор слева, рваная чёлка вправо, виски короткие — уши открыты
      if (back) return <path d="M-104,-10 Q-120,-160 0,-170 Q120,-160 104,-10 L96,20 L-96,20Z" fill={lt.sh(c)} />;
      return <g><path d="M-98,6 Q-104,-80 -86,-100 L-84,-30Z M98,6 Q104,-80 86,-100 L84,-30Z" fill={lt.lit(mix(c, P.skin, .45))} />
        <Cel id={uid + 'h'} lt={lt} c={c} off={10} d={`M-96,-30 Q-124,-128 -70,-168 Q-10,-204 60,-184 Q124,-160 112,-80 Q110,-50 98,-34 Q96,-62 86,-78 Q${70 + o},-60 ${56 + o},-48 Q${50 + o},-70 ${30 + o},-74 Q${16 + o},-56 ${-2 + o},-60 Q${-8 + o},-82 ${-30 + o},-92 Q-56,-96 -74,-84 Q-90,-64 -96,-30Z`} />
        <Locks col={c} ls={[[-40, -150, 20, -70, 20, 16], [-14, -160, 58, -56, 20, 14], [16, -160, 92, -62, 18, 12], [48, -150, 106, -84, 16, 8], [-70, -140, -92, -60, 16, -6]]} />
        <path d={`M${-56 + o * .3},-170 Q${-54 + o * .3},-140 ${-46 + o * .4},-112`} stroke={lt.sh(c)} strokeWidth={5} fill="none" opacity={.85} />
        <path d={`M${-30 + o * .4},-176 Q${30 + o * .5},-190 ${84 + o * .5},-150`} stroke={hl} strokeWidth={6} fill="none" strokeLinecap="round" opacity={.8} /></g>; }
    if (st === 'bald') return back ? null : <g><path d="M-98,24 Q-108,-44 -74,-84 Q-82,-40 -84,24Z M98,24 Q108,-44 74,-84 Q82,-40 84,24Z" fill={lt.lit(c)} /><ellipse cx={-20 + o} cy={-104} rx={30} ry={10} fill="#fff" opacity={.25} /></g>;
    if (st === 'spiky') return back ? <Cel id={uid + 'h'} lt={lt} c={c} off={8} d="M-100,20 Q-112,-120 0,-140 Q112,-120 100,20Z" /> : <g>{/* с.2 v6: Алишер — торчащие пряди над повязкой фонаря */}
      <Cel id={uid + 'h'} lt={lt} c={c} off={8} d="M-100,6 Q-114,-96 -70,-128 L-58,-176 L-30,-140 L-6,-192 L18,-144 L50,-180 L58,-132 Q112,-110 100,6 Q92,-52 60,-74 Q0,-88 -60,-74 Q-92,-52 -100,6Z" /></g>;
    if (st === 'slick') return back ? null : <g><Cel id={uid + 'h'} lt={lt} c={c} off={8} d="M-98,10 Q-112,-122 0,-140 Q112,-122 98,10 Q94,-60 64,-86 Q0,-100 -64,-86 Q-94,-60 -98,10Z" />
      {[-50, -20, 10, 40].map(x => <path key={x} d={`M${x + o * .4},-96 Q${x + 10 + o * .4},-120 ${x + 30},-134`} stroke={hl} strokeWidth={4} fill="none" opacity={.6} strokeLinecap="round" />)}
      <path d="M-98,10 Q-102,-36 -86,-62 L-80,-20 Z M98,10 Q102,-36 86,-62 L80,-20Z" fill={P.hair2} opacity={.8} /></g>;
    if (st === 'bun') return back ? null : <g><g transform={`translate(${o * .6},-150)`}><Cel id={uid + 'bn'} lt={lt} c={c} off={6} d="M-46,0 A46,40 0 1,1 46,0 A46,40 0 1,1 -46,0Z" /><path d="M-24,-20 Q0,-34 24,-20" stroke={hl} strokeWidth={5} fill="none" opacity={.7} /><rect x={-40} y={26} width={80} height={10} rx={5} fill="#E8C060" /></g>
      <Cel id={uid + 'h'} lt={lt} c={c} off={8} d="M-96,30 Q-112,-124 0,-134 Q112,-124 96,30 Q94,-50 62,-82 Q0,-98 -62,-82 Q-94,-50 -96,30Z" />
      <path d={`M${-60 + o},-104 Q${o},-128 ${60 + o},-104`} stroke={hl} strokeWidth={6} fill="none" opacity={.7} strokeLinecap="round" />{who !== 'kid' && <><circle cx={-90} cy={44} r={7} fill="#E8C060" /><circle cx={90} cy={44} r={7} fill="#E8C060" /></>}</g>;
    if (st === 'braid') { if (back) return null; return <g><Cel id={uid + 'h'} lt={lt} c={c} off={8} d={`M-98,40 Q-112,-124 0,-136 Q112,-124 98,30 Q90,-50 60,-80 Q${-10 + o},-100 ${-40 + o},-70 Q-90,-40 -98,40Z`} />
      {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={96 + i * 3 + (i % 2 ? 6 : -6)} cy={20 + i * 34} rx={22 - i * 1.2} ry={20} fill={i % 2 ? lt.sh(c) : lt.lit(c)} stroke={lt.sh(c)} strokeWidth={2} />)}
      <path d={`M${30 + o},-120 Q${-20 + o},-110 ${-60 + o},-70`} stroke={hl} strokeWidth={5} fill="none" opacity={.7} strokeLinecap="round" /></g>; }
    // v48 (автор 2026-12-22: «ребёнку причёску поменяй, чтобы было понятно, что это ребёнок»): два хвостика с резинками, прямая чёлка, пробор
    if (st === 'tails') { const tail = (q: number) => <g key={q} transform={`translate(${q * 100},-52)`}><path d={`M${q * -6},-20 Q${q * 66},-54 ${q * 82},16 Q${q * 90},96 ${q * 44},146 Q${q * 40},104 ${q * 20},116 Q${q * 22},58 ${q * -8},22Z`} fill={back ? lt.sh(c) : c} stroke={lt.sh(c)} strokeWidth={3} /><path d={`M${q * 26},-14 Q${q * 62},14 ${q * 56},92 M${q * 12},4 Q${q * 40},40 ${q * 34},96`} stroke={hl} strokeWidth={4} fill="none" opacity={.6} strokeLinecap="round" /></g>;
      const tie = (q: number) => <g key={'r' + q} transform={`translate(${q * 100},-54)`}><circle r={17} fill="#E8486A" stroke="#7a1a34" strokeWidth={3} /><circle cx={-5} cy={-6} r={5} fill="#ffb8c8" /></g>;
      return back ? <g>{[-1, 1].map(tail)}<path d="M-100,-20 Q-114,-140 0,-142 Q114,-140 100,-20 Q100,60 62,92 Q0,112 -62,92 Q-100,60 -100,-20Z" fill={lt.sh(c)} /><path d="M0,-140 Q4,-20 0,96" stroke={P.skin} strokeWidth={4} opacity={.35} fill="none" />{[-1, 1].map(tie)}</g>
        : <g><Cel id={uid + 'h'} lt={lt} c={c} off={8} d={`M-100,14 Q-116,-130 0,-140 Q116,-130 100,14 Q92,-24 82,-58 Q${62 + o},-78 ${40 + o},-70 L${30 + o},-62 L${14 + o},-74 L${o},-62 L${-16 + o},-74 L${-32 + o},-62 Q${-62 + o},-78 -82,-58 Q-92,-24 -100,14Z`} />
          <path d={`M${o * .5},-138 Q${o * .8},-100 ${o},-62`} stroke={lt.sh(c)} strokeWidth={4} fill="none" /><path d={`M${-74 + o},-92 Q${-46 + o},-120 ${-14 + o},-122 M${20 + o},-122 Q${50 + o},-116 ${76 + o},-88`} stroke={hl} strokeWidth={6} fill="none" opacity={.6} strokeLinecap="round" />{[-1, 1].map(tie)}</g>; }
    if (st === 'bob') return back ? <path d="M-114,-30 Q-126,-146 0,-146 Q126,-146 114,-30 L120,104 Q60,116 0,112 Q-60,116 -120,104Z" fill={lt.sh(c)} />
      : <g><Cel id={uid + 'h'} lt={lt} c={c} off={8} d={`M-118,104 Q-124,-128 0,-140 Q124,-128 118,104 Q100,110 92,60 Q100,-10 86,-50 L${-86 + o},-56 Q-100,-10 -92,60 Q-100,110 -118,104Z`} />
        <path d={`M${-80 + o},-112 Q${o},-134 ${80 + o},-112`} stroke={hl} strokeWidth={8} fill="none" opacity={.7} strokeLinecap="round" />{who !== 'kid' && <><circle cx={-92} cy={40} r={6} fill="#E8C060" /><circle cx={92} cy={40} r={6} fill="#E8C060" /></>}</g>;
    if (st === 'scarf') return back ? <path d="M-120,-20 Q-132,-156 0,-162 Q132,-156 120,-20 L156,250 Q0,290 -156,250Z" fill={lt.sh(c)} />
      : <g><Cel id={uid + 'h'} lt={lt} c={c} off={8} d="M-120,96 Q-140,-156 0,-166 Q140,-156 120,96 Q106,108 96,64 Q102,-44 70,-78 Q0,-104 -70,-78 Q-102,-44 -96,64 Q-106,108 -120,96Z" />
        <path d="M-96,64 Q-102,-44 -70,-78 Q0,-104 70,-78 Q102,-44 96,64" stroke={P.hair2} strokeWidth={8} fill="none" />
        {[[-60, -126], [0, -140], [60, -126], [-104, -40], [104, -40], [-108, 40], [108, 40]].map(([x, y], i) => <g key={i} transform={`translate(${x},${y})`}><circle r={9} fill={P.hair2} /><circle r={4} fill="#E8C060" /></g>)}</g>;
  }
  const dk = dbh ?? DBH[who];
  if (dk) { const col = (x: string) => x.replace(/HAIR/g, lt.lit(c)).replace(/LINE/g, lt.sh(c)); const [lib, k] = dk.split(':');
    if (lib === 'a') return back ? null : <g transform={`translate(${o * .5},-128) scale(.43,.47) translate(-527,-246)`} dangerouslySetInnerHTML={{ __html: col(DB_HAIR[k]) }} />;
    const Lr = DB_LOR[k]; return <g transform={`translate(${o * .5},-128) scale(.42,.42) translate(-464,-231)`} dangerouslySetInnerHTML={{ __html: col(back ? Lr.b : Lr.f) }} />; }
  if (W === 'dias') return <DiasHair lt={lt} o={o} c={c} hl={hl} back={back} uid={uid} hv={hv} Locks={Locks} />;
  if (W === 'beka') { // v16: аккуратный текстурный кроп, фейд на висках; тёмные пряди с тёплым бликом (не седеют в луче фонаря)
    if (back) return null;
    return (<g><path d="M-96,10 Q-104,-104 0,-128 Q104,-104 96,10 Q94,-46 82,-70 Q0,-88 -82,-70 Q-94,-46 -96,10Z" fill={lt.lit(mix(P.hair, P.skin, .4))} />
      <Cel id={uid + 'h2'} lt={lt} c={c} off={8} d="M-86,-66 Q-90,-128 0,-144 Q90,-128 88,-66 Q50,-84 10,-82 Q-44,-84 -86,-66Z" />
      <Locks col={c} ls={[[-62, -96, -84, -70, 20, 6], [-36, -112, -58, -80, 22, 6], [-6, -118, -28, -84, 22, 6], [24, -116, 4, -86, 20, 5], [52, -104, 36, -80, 18, 4]]} />
      <path d={`M${-50 + o * .4},-128 Q${0 + o * .5},-146 ${50 + o * .5},-128`} stroke="#8a6a50" strokeWidth={5} fill="none" opacity={.5} strokeLinecap="round" /></g>); }
  if (W === 'alik') { const cs = [[-92, -20, 28], [-96, -62, 30], [-74, -100, 32], [-38, -126, 32], [4, -134, 32], [44, -124, 32], [80, -98, 30], [98, -60, 28], [96, -18, 26], [-60, -70, 28], [-20, -86, 30], [22, -90, 30], [60, -72, 28]];
    return back ? <g fill={lt.sh(c)}>{cs.slice(0, 9).map(([x, y, r], i) => <circle key={i} cx={x * 1.06} cy={y + 6} r={r + 6} />)}</g>
      : <g>{cs.map(([x, y, r], i) => <g key={i}><circle cx={x + (y < -80 ? o * .6 : o * .3)} cy={y} r={r} fill={lt.sh(c)} /><circle cx={x + (y < -80 ? o * .6 : o * .3) + lt.dir[0] * 7} cy={y + lt.dir[1] * 7} r={r - 5} fill={lt.lit(c)} />
        <path d={`M${x - 10 + o * .4},${y - 8} q10,-8 18,2`} stroke={hl} strokeWidth={4} fill="none" strokeLinecap="round" opacity={.8} /></g>)}</g>; }
  // v11: Аружан — своя внешность (не как диктор): каштановые волосы, высокий хвост с розовой резинкой, косая чёлка, пряди у лица
  // v11b: Аружан — пышные каштановые волны ниже плеч, косой пробор, пряди у лица, розовая заколка (не как диктор: та — прямые тёмные)
  if (W === 'aru') { const sw = Math.sin((hv || 0) * 3) * 5;
    if (back) return (<g><path fill={lt.sh(c)} d={`M-112,-40 Q-134,-156 0,-158 Q134,-156 112,-40 Q146,40 ${128 + sw},110 Q${156 + sw},176 ${126 + sw},236 Q96,266 62,238 L-62,238 Q-96,266 ${-126 + sw},236 Q${-156 + sw},176 ${-128 + sw},110 Q-146,40 -112,-40Z`} />
      {[-1, 1].map(k => <path key={k} d={`M${k * 112},20 Q${k * 140},80 ${k * 120 + sw},130 Q${k * 100},180 ${k * 124 + sw},226`} stroke={hl} strokeWidth={6} fill="none" opacity={.5} strokeLinecap="round" />)}</g>);
    return (<g><Cel id={uid + 'h'} lt={lt} c={c} off={10} d={`M-106,60 Q-126,-136 4,-146 Q122,-138 110,40 Q108,-40 88,-78 Q60,-106 34,-120 Q${0 + o},-84 ${-60 + o},-66 Q-92,-40 -100,60Z`} />
      {/* косая чёлка-волна от пробора */}
      <Cel id={uid + 'bg'} lt={lt} c={c} off={6} d={`M34,-124 Q${-30 + o},-112 ${-80 + o},-60 Q-100,-20 -92,20 Q-78,-34 ${-40 + o},-62 Q${10 + o},-84 34,-124Z`} />
      <Locks col={c} ls={[[-96, -20, -112, 90, 16, 16], [-104, 70, -96, 190, 15, -14], [96, -20, 112, 90, 15, -16], [104, 70, 100, 180, 14, 14]]} />
      <path d={`M${24 + o},-118 Q${-34 + o},-102 ${-72 + o},-56`} stroke={hl} strokeWidth={6} fill="none" strokeLinecap="round" opacity={.75} />
      {who !== 'taxp' && <g transform="translate(66,-112) rotate(-20)"><rect x={-22} y={-7} width={44} height={14} rx={7} fill="#E86A92" /><circle cx={-16} r={5} fill="#fff" opacity={.8} /><circle cx={0} r={5} fill="#fff" opacity={.8} /><circle cx={16} r={5} fill="#fff" opacity={.8} /></g>}</g>); }
  return back ? <path d={`M-110,-30 Q-124,-140 0,-140 Q124,-140 110,-30 L124,250 Q70,290 0,280 Q-70,290 -124,250Z`} fill={lt.sh(c)} />
    : <g><Cel id={uid + 'h'} lt={lt} c={c} off={10} d={`M-104,60 Q-118,-120 0,-134 Q112,-128 106,40 Q100,-40 74,-72 Q${30 + o},-104 ${-24 + o},-80 Q-66,-58 -82,-10 Q-90,30 -86,70Z`} />
      <path d={`M${-70 + o},-100 Q${0 + o},-130 ${80 + o},-80`} stroke={hl} strokeWidth={9} fill="none" strokeLinecap="round" opacity={.8} /></g>;
};

// ── тело ──
export type ArmT = ArmSpec;
const ik = (sx: number, sy: number, hx: number, hy: number, L1: number, L2: number, bend: number): [number, number] => {
  const dx = hx - sx, dy = hy - sy; const dd = clamp(Math.hypot(dx, dy), 10, L1 + L2 - 1); const a = Math.atan2(dy, dx);
  const c = clamp((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd), -1, 1); const b = Math.acos(c) * bend; return [sx + Math.cos(a + b) * L1, sy + Math.sin(a + b) * L1]; };

// v17 (2026-12-04): риг тела из записей движений (projects/rigtest/mocap/front.py). Все точки — в системе Person (s=1).
// neck — основание шеи (y 160 рисунка), hip — таз (y 560), lat — ось ширины корпуса (поворот/сужение), legs [правая, левая] — бедро/колено/голеностоп,
// fr/mir — поворот и зеркало кроссовка. part 'over' — второй проход: только конечности, лежащие поверх мебели (ноги на столе, руки на столе).
export type BodyRig = { hip: [number, number]; neck: [number, number]; lat: [number, number]; tilt?: number; sit?: number;
  legs: { h: [number, number]; k: [number, number]; a: [number, number]; fr: number; mir?: boolean }[]; part?: 'all' | 'over';
  /** тень у ног [x, y, rx] — при движениях из записей (char/motion.ts), чтобы герой не «висел» */ shadow?: [number, number, number]; over?: { legs?: boolean[]; arms?: boolean[] } };
/** v8 (2026-12-23): объёмный свет сцены для ВСЕХ героев внутри (как Lit в серии 2): li — направление на источник, c — цвет канта, r — ширина тени, o — сила тени, k — сила канта */
export type VolT = { li: [number, number]; c: string; r: number; o: number; k: number; dk?: string }; export const VolCtx = React.createContext<VolT | null>(null);
export const Person: React.FC<{ who: Who; x: number; y: number; s?: number; t: number; expr?: Expr; talk?: boolean; hx?: number; tilt?: number; look?: [number, number];
  L?: Light; arms?: [ArmT?, ArmT?]; seed?: number; glare?: string; lean?: number; outfit?: 'jacket' | 'base'; noBody?: boolean; rimId?: string; pose?: 'stand' | 'sit' | 'crouch'; hv?: number; dbh?: string; bs?: BS; rig?: BodyRig; backView?: boolean; folds?: number; flare?: number }> =
  ({ who, x, y, s = 1, t, expr, talk, hx = 0, tilt = 0, look, L = {}, arms = [], seed = 1, glare, lean = 0, outfit = 'base', noBody, rimId = 'rimLit', pose = 'stand', hv = DIAS_HV, dbh, bs, rig, backView, folds: F = 1, flare }) => { if (WHOLOG && !WHOSEEN.has(who)) { WHOSEEN.add(who); console.log('WHO:' + who); } const SH = false; /* 2026-12-18: слепок с фото отклонён автором («не наш стиль»); выбран рисованный вариант 2 */ const FL = flare ?? F; const HEM = 590 - 60 * (1 - Math.min(1, FL)); /* без flare сидя кофта кончается у пояса — колени и бёдра в брюках (с.2 «верхняя одежда на ноги лезет») */ /* flare — расширение низа кофты сидя (0 = как стоя), folds — складки */
  const pref = useRef<SVGGElement>(null);
  useEffect(() => { if (!PROBE || !pref.current) return; const sw0 = LOOKS[who].sw; // framecheck: где человек, есть ли тень, какая поза рук
    const sig = [0, 1].map(i => { const A = arms[i]; const sx = i ? 1 : -1; if (!A) return 'default'; const hx0 = A.hand[0] - (rig ? rig.neck[0] : 0) - sx * sw0 * .84, hy0 = A.hand[1] - (rig ? rig.neck[1] + 18 : 178);
      return `${A.pose || A.grip || 'relaxed'}:${Math.round(Math.atan2(hy0, hx0) * 57.3 / 45)}:${Math.hypot(hx0, hy0) > 160 ? 1 : 0}${A.item ? ':item' : ''}${!A.item && hy0 > 170 && hy0 < 330 && Math.abs(hx0) < 70 && ['relaxed', 'fist', 'open_palm', undefined].includes(A.pose as any) ? ':waist' : ''}`; });
    scanTexts(); const el = pref.current; setTimeout(() => probeLog('person', { who, ord: Array.from(document.querySelectorAll('[data-person]')).indexOf(el), bg: (() => { for (let e: Element | null = el.parentElement; e; e = e.parentElement) { const f = getComputedStyle(e).filter; if (f && f.includes('blur')) return true; } return false; })(), r: rectOf(el), op: +effOpacity(el).toFixed(2), shadow: noBody ? null : rig ? (!!rig.shadow || !!el.parentElement?.querySelector(':scope > [data-shadow]')) : true, sit: rig ? (rig.sit ?? 0) > .5 : pose !== 'stand', body: rig ? 'rig' : pose, sig }), 0); });
  const vol0 = React.useContext(VolCtx); const vol = SH || rig ? null : vol0;
  const uid = useId().replace(/:/g, ''); const lt = lightOf(L); const P = LOOKS[who]; const br = Math.sin(t * 2.1 + seed) * 3; const sw = P.sw;
  const jacket = outfit === 'jacket'; const top = jacket ? '#24324F' : P.top; const sleeveC = jacket ? '#24324F' : who === 'alik' ? P.top : P.top;
  const shortSl = P.sleeve === 'short' && !jacket;
  // рисунок → кадр: при rig — аффинно по оси шея→таз и оси ширины lat; без rig — тождественно
  const RM = rig ? (() => { const [nx, ny] = rig.neck, [hx2, hy2] = rig.hip; const c = (hx2 - nx) / 400, d = (hy2 - ny) / 400;
    return { a: rig.lat[0], b: rig.lat[1], c, d, e: nx - 160 * c, f: ny - 160 * d }; })() : null;
  const M = (px: number, py: number): [number, number] => RM ? [RM.a * px + RM.c * py + RM.e, RM.b * px + RM.d * py + RM.f] : [px, py];
  const only = rig?.part === 'over';
  // голова: над шеей по оси корпуса; при наклоне к камере шея короче, но не меньше 0.7
  const kS = P.kid ? (who === 'kid' ? ' translate(0,14) scale(1.06)' : ' scale(1.14)') : ''; /* 2026-12-19 правки v2 §4.5.4: девочке 6 лет — голова крупнее (≈5 голов в рост), иначе «уменьшенный взрослый» */
  const hT0 = rig ? (() => { const [nx, ny] = rig.neck, [hx2, hy2] = rig.hip; const L0 = Math.hypot(nx - hx2, ny - hy2) || 1; const k0 = 160 * Math.max(.7, L0 / 400) / L0;
    return `translate(${nx + (nx - hx2) * k0 + hx * 6},${ny + (ny - hy2) * k0 + br * .5}) rotate(${(rig.tilt || 0) + tilt})`; })() : `translate(${hx * 6},${br * .5}) rotate(${tilt})`; const hT = hT0 + kS;
  const sh = (sx: number): [number, number] => M(sx * sw * .84, 178 + br * .3);
  let n = 0; const k = () => `${uid}c${n++}`;
  // ноги
  const sit = rig ? (rig.sit ?? 0) > .5 : pose === 'sit', crouch = !rig && pose === 'crouch';
  // ── ноги v8: бедро → колено → голеностоп → стопа; колено всегда чуть согнуто, вес переносится с ноги на ногу ──
  const sway = Math.sin(t * .9 + seed * 2.3);
  const leg = (sx: number) => { const hipX = sx * sw * .42, hipY = 560;
    const load = sit || crouch ? 0 : clamp(.5 + .5 * sway * sx); // 1 — опорная (прямее), 0 — свободная (колено вперёд/внутрь)
    const kb = sit || crouch ? 0 : (1 - load) * 26 + 8;
    const kx = sx * sw * (sit ? .62 : crouch ? .8 : .5) - sx * kb * .6, ky = sit ? 600 : crouch ? 700 : 790 - kb * .25; // v16b: сидя спереди — бедро в ракурсе (колено чуть ниже таза)
    const ax = sx * sw * (sit ? .56 : crouch ? .58 : .5) + sx * kb * .15, ay = sit ? (backView ? 895 : 850) /* V7g: «ноги короче будто стали» — сзади голени до пола */ : crouch ? 880 : 1000 - (1 - load) * 6;
    let fr = sit ? 4 * sx : crouch ? 10 * sx : (1 - load) * 7 * sx; // поворот стопы
    const pc = P.pants; let hX = hipX, hY = hipY, KX = kx, KY = ky, AX = ax, AY = ay, mir = 1;
    if (rig) { const R = rig.legs[sx < 0 ? 0 : 1]; [hX, hY] = R.h; [KX, KY] = R.k; [AX, AY] = R.a; fr = R.fr; mir = R.mir ? -1 : 1; }
    return legDraw(sx, hX, hY, KX, KY, AX, AY, fr, mir, kb, pc); };
  const legDraw = (sx: number, hipX: number, hipY: number, kx: number, ky: number, ax: number, ay: number, fr: number, mir: number, kb: number, pc: string) => {
    return (<g key={'l' + sx}>
      <Cel id={k()} lt={lt} c={pc} d={cap(hipX, hipY, kx, ky, 56, 44)} />
      <Cel id={k()} lt={lt} c={pc} d={cap(kx, ky, ax, ay - (sit ? 34 : 8), 44, 36)} />{/* сидя: низ голени внутри ботинка, не вылезает под подошву (с.2) */}
      {/* складки на колене и у щиколотки */}
      {!(sit && F < 1) && <path d={`M${kx - 30},${ky - 6} q30,${14 + kb * .3} 60,0 M${kx - 22},${ky + 18} q22,10 44,0`} stroke={lt.sh(pc)} strokeWidth={5} fill="none" strokeLinecap="round" opacity={.8} />}
      <path d={`M${ax - 32},${ay - 26} q32,-10 64,0`} stroke={lt.sh(pc)} strokeWidth={4} fill="none" opacity={.7} />
      {who === 'beka' && <path d={`M${hipX + sx * 32},${hipY} L${kx + sx * 30},${ky} L${ax + sx * 26},${ay - 14}`} stroke="#fff" strokeWidth={5} fill="none" strokeLinejoin="round" opacity={.8 * (1 - lt.d * .7)} />}
      <g transform={`translate(${ax},${ay}) scale(${mir},1) rotate(${fr})`}>
        <Cel id={k()} lt={lt} c={P.shoe} off={8} d={`M${-40 + sx * 6},6 Q${-44 + sx * 6},-30 ${sx * 6},-32 Q${30 + sx * 16},-30 ${44 + sx * 22},-10 Q${54 + sx * 22},-2 ${50 + sx * 22},6Z`} />
        <path d={`M${-14 + sx * 6},-26 q14,10 28,0`} stroke={lt.sh(P.shoe)} strokeWidth={4} fill="none" />
        <path d={`M${-42 + sx * 6},6 L${52 + sx * 22},6 L${50 + sx * 22},18 Q${4 + sx * 10},22 ${-40 + sx * 6},18Z`} fill={lt.lit(P.sole)} /></g></g>); };
  // ── руки v9: единая система arm.tsx (ArmRig + HandPose + GripAnchor), см. projects/blackout/hands.md ──
  const arm = (A: ArmT | undefined, sx: number) => { if (!A) A = sit ? { hand: [sx * sw * .45, HEM + 40], pose: 'relaxed', hint: [sx, .4] } : { hand: [sx * sw * .8, 560], pose: 'relaxed' };
    const watch = A.watch ?? (sx === -1 ? (who === 'beka' ? 'smart' : who === 'alik' ? 'classic' : undefined) : undefined);
    return <ArmRig key={'a' + sx} A={{ ...A, watch, watchOn: talk }} sx={sx} shoulder={sh(sx)} L1={168} L2={150} r={who === 'beka' ? 31 : who === 'anchor' ? 25 : 28}
      sleeve={sleeveC} skin={P.skin} skinArm={shortSl} lt={lt} k={k} t={t} seed={who + sx} talk={talk} detail={s > 1.4} />; };
  const [A0, A1] = arms; const front = (A?: ArmT) => (A && !A.behind) || (sit && !A); /* сидя рука по умолчанию лежит на коленях — перед кофтой (с.2 «проблема со слоем») */
  [A0, A1].forEach((A, i) => { const sx = i ? 1 : -1; const h = A ? A.hand : null; if (sit && A && A.behind && h && Math.abs(h[0]) < sw * .85 && h[1] > 300 && h[1] < 640)
    console.warn(`LAYER: рука ${who}${sx < 0 ? ' левая' : ' правая'} сидя на животе/коленях, но нарисована ЗА кофтой (behind)`); });
  const torso = `M${-sw},${200 + br} Q${-sw - 4},${160 + br} ${-sw * .6},${150 + br} L${sw * .6},${150 + br} Q${sw + 4},${160 + br} ${sw},${200 + br} Q${sw * .9},360 ${sw * .8},480 ${sit ? `Q${sw * (.88 + .22 * FL)},${(480 + HEM) / 2} ${sw * (.88 + .14 * FL)},${HEM} Q${sw * .6},${HEM + 20 * FL} ${sw * .3},${HEM + 10 * FL} Q0,${HEM + 28 * FL} ${-sw * .3},${HEM + 10 * FL} Q${-sw * .6},${HEM + 20 * FL} ${-sw * (.88 + .14 * FL)},${HEM} Q${-sw * (.88 + .22 * FL)},${(480 + HEM) / 2} ${-sw * .8},480` : `L${sw * .88},580 L${-sw * .88},580 L${-sw * .8},480`} Q${-sw * .9},360 ${-sw},${200 + br}Z`;
  const ov = (i: number, kind: 'legs' | 'arms') => !only || !!rig?.over?.[kind]?.[i];
  // наушники Тома: на голове — в слое головы; на шее — ПОВЕРХ рук и кофты (2026-12-18: «проваливаются под героя»)
  // наушники (Том, оператор Байконура). 2026-12-18, правки автора по варианту Б:
  // • на голове мы смотрим прямо на лицо — чашки видны с ребра (узкие овалы), а не круглыми «блинами»;
  // • дужка есть ВСЕГДА: на голове — над макушкой; пока снимает — уходит за затылок (рисуется за головой, видна по бокам);
  //   на шее — чёрная, от каждой чашки к шее и за неё (не висит в воздухе);
  // • на шее чашки боком «обнимают» шею, лежат на воротнике поверх рук и кофты (иначе «проваливаются»).
  const PH = () => { const n = Math.max(0, Math.min(1, (bs as any)?.phonesNeck || 0)); const end = [62, 186], mid = [122, 104];
    const cx = n < .5 ? lerp(108, mid[0], n * 2) : lerp(mid[0], end[0], n * 2 - 1), cy = n < .5 ? lerp(12, mid[1], n * 2) : lerp(mid[1], end[1], n * 2 - 1);
    return { n, cx, cy, rx: lerp(11, 12, n), ry: lerp(32, 29, n) }; };
  const phonesBack = (): React.ReactNode => { const { n, cx, cy, ry } = PH(); if (n < .12 || n > .75) return null; const ay = lerp(-160, 150, (n - .12) / .63);
    return <path d={`M${-cx},${cy - ry * .8} Q${-cx - 4},${ay} 0,${ay - 6} Q${cx + 4},${ay} ${cx},${cy - ry * .8}`} fill="none" stroke="#1A1A1E" strokeWidth={14} />; };
  const phonesEl = (): React.ReactNode => { const { n, cx, cy, rx, ry } = PH(); const lift = (bs as any)?.phonesLift || 0;
    const Cup = ({ x, sx }: any) => <g transform={`rotate(${sx * -8 * n} ${x} ${cy})`}>
      {n > .85 && <ellipse cx={x + sx * 3} cy={cy + ry * .8} rx={rx * 1.3} ry={ry * .22} fill="#000" opacity={.3 * (n - .85) / .15} />}
      {/* подушка к голове/шее и сама чашка с ребра */}<ellipse cx={x - sx * rx * .55} cy={cy} rx={rx * .55} ry={ry * .9} fill="#2a2a30" />
      <ellipse cx={x} cy={cy} rx={rx} ry={ry} fill="#0e0e12" /><ellipse cx={x} cy={cy} rx={rx} ry={ry} fill="none" stroke="#b8bcc6" strokeWidth={3.5} />
      <ellipse cx={x + sx * rx * .2} cy={cy - ry * .3} rx={rx * .25} ry={ry * .2} fill="#fff" opacity={.15} /></g>;
    return <g transform={`translate(${hx * (10 - n * 6)},0)`}>
      {n < .12 && <g><path d={`M${-cx},${cy - ry * .8} Q-112,-150 0,-158 Q112,-150 ${cx},${cy - ry * .8}`} fill="none" stroke="#1A1A1E" strokeWidth={14} /><path d="M-98,-20 Q-106,-140 0,-148 Q106,-140 98,-20" fill="none" stroke="#5A5A62" strokeWidth={3} opacity={.6} /></g>}
      {n > .6 && [-1, 1].map(sx => <path key={'nb' + sx} d={`M${sx * cx},${cy - ry * .85} Q${sx * (cx - 2)},${cy - ry - 14} ${sx * 40},${cy - ry - 6}`} stroke="#1A1A1E" strokeWidth={13} fill="none" strokeLinecap="round" opacity={Math.min(1, (n - .6) * 4)} />)}
      {[-1, 1].map(sx => <g key={sx} transform={sx > 0 && lift && !n ? `translate(${lift * 66},${-lift * 44}) rotate(${lift * 18} ${sx * 108} 10)` : undefined}><Cup x={sx * cx} sx={sx} /></g>)}
      <path d={`M${-cx},${cy + ry} Q${-cx - 10},${cy + ry + 90} ${-cx + 12},${cy + ry + 170}`} stroke="#111" strokeWidth={4} fill="none" /></g>; };
  return (<g ref={pref} data-person={who} transform={`translate(${x},${y}) scale(${s}) rotate(${rig ? 0 : lean + (pose === "stand" ? sway * .9 : 0)})`}>
    {!noBody && !rig && <ellipse cx={0} cy={sit ? 875 : crouch ? 905 : 1022} rx={sw * 1.5} ry={30} fill="url(#footSh)" />}
    {!noBody && rig?.shadow && rig.part !== 'over' && <ellipse cx={rig.shadow[0]} cy={rig.shadow[1]} rx={rig.shadow[2]} ry={30} fill="url(#footSh)" />}
    {vol && <filter id={uid + 'vol'} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
      <feOffset in="SourceAlpha" dx={vol.li[0] * vol.r * 1.5} dy={vol.li[1] * vol.r * 1.5} result="a" /><feGaussianBlur in="a" stdDeviation={vol.r * .62} result="ab" /><feComposite in="SourceAlpha" in2="ab" operator="out" result="sh" />
      <feFlood floodColor={vol.dk || '#04050f'} floodOpacity={vol.o} /><feComposite in2="sh" operator="in" result="shade" /><feOffset in="SourceAlpha" dx={-vol.li[0] * 13} dy={-vol.li[1] * 13} result="b" /><feGaussianBlur in="b" stdDeviation={5} result="bb" /><feComposite in="SourceAlpha" in2="bb" operator="out" result="ri" />
      <feFlood floodColor={vol.c} floodOpacity={vol.k} /><feComposite in2="ri" operator="in" result="rim" /><feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="shade" /><feMergeNode in="rim" /></feMerge></filter>}
    <g style={{ filter: vol ? `url(#${rimId}) url(#${uid}vol)` : `url(#${rimId})` }}>
    {!only && <g transform={rig || P.kid ? hT : undefined}><Hair who={who} lt={lt} hx={hx} back uid={uid + 'b'} hv={hv} dbh={dbh} /></g>}
    {!noBody && <>
      {ov(0, 'legs') && leg(-1)}{ov(1, 'legs') && leg(1)}
      {!front(A0) && ov(0, 'arms') && arm(A0, -1)}{!front(A1) && ov(1, 'arms') && arm(A1, 1)}
      {!only && <g transform={RM ? `matrix(${RM.a},${RM.b},${RM.c},${RM.d},${RM.e},${RM.f})` : undefined}>
      {/* шея */}
      <Cel id={k()} lt={lt} c={P.skin} off={10} d={`M-34,70 L-38,${160 + br} Q0,${176 + br} 38,${160 + br} L34,70Z`} />
      <path d={`M-36,96 Q0,128 36,96 L36,74 L-36,74Z`} fill="#2a0e14" opacity={.22} />
      {/* корпус и одежда */}
      <path data-box="body" data-who={who} d={torso} fill="none" stroke="none" />{/* 2026-12-19: рамка торса для overlapcheck */}
      <Cel id={k()} lt={lt} c={top} d={torso}>
        {who === 'dias' && !jacket && !backView && <>{/* белая футболка в распахнутой джинсовой рубашке */}
          <path d={`M-50,${150 + br} L-40,600 L40,600 L50,${150 + br} Q0,${192 + br} -50,${150 + br}Z`} fill={lt.lit(P.over!)} /><path d={`M-50,${150 + br} Q0,${192 + br} 50,${150 + br}`} fill="none" stroke={lt.sh(P.over!)} strokeWidth={8} />
          <path d={`M-14,${300} L-8,600 L8,600 L14,300Z`} fill={lt.sh(P.over!)} opacity={.25} />
          <path d={`M-50,${150 + br} L-40,600 M50,${150 + br} L40,600`} stroke={lt.sh(P.top)} strokeWidth={9} />
          {/* v16: студент — бомбер с трикотажным воротником и полосками, лямка рюкзака через плечо */}
          <path d={`M-56,${146 + br} Q-60,${176 + br} -48,${200 + br} M56,${146 + br} Q60,${176 + br} 48,${200 + br}`} stroke={lt.lit(P.top2)} strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d={`M-56,${146 + br} Q-60,${176 + br} -48,${200 + br} M56,${146 + br} Q60,${176 + br} 48,${200 + br}`} stroke="#9a2a2a" strokeWidth={4} fill="none" />
          <path d={`M${-sw * .86},548 L-44,548 M44,548 L${sw * .86},548`} stroke={lt.lit(P.top2)} strokeWidth={22} /><path d={`M${-sw * .86},548 L-44,548 M44,548 L${sw * .86},548`} stroke="#9a2a2a" strokeWidth={4} />
          <path d={`M${-sw * .7},${150 + br} Q${-sw * .62},330 ${-sw * .78},520`} stroke="#151515" strokeWidth={26} fill="none" strokeLinecap="round" /><rect x={-sw * .74 - 14} y={330} width={28} height={22} rx={4} fill="#c8c8c8" />
          <path d={`M54,${200 + br} L44,600`} stroke="#b8b4ae" strokeWidth={4} strokeDasharray="7 4" />{[-1, 1].map(px => <path key={'gl' + px} d={`M${px * 92},${240 + br} Q${px * 100},380 ${px * 88},520`} stroke="#fff" strokeWidth={6} opacity={.12} fill="none" strokeLinecap="round" />)}
          {P.chain && <><path d={`M-34,${156 + br} Q0,${232 + br} 34,${156 + br}`} stroke="#d9dde3" strokeWidth={4} fill="none" strokeDasharray="5 3" /><rect x={-6} y={218 + br} width={12} height={16} rx={2} fill="#e4e7ec" /></>}
          <path d="M-60,580 L-40,600 M60,580 L40,600" stroke={lt.sh(P.top)} strokeWidth={6} /></>}
        {jacket && !backView && <><path d={`M-42,${150 + br} Q0,${190 + br} 42,${150 + br}`} fill="none" stroke="#151c2e" strokeWidth={22} /><path d="M0,190 L0,580" stroke="#c9b06a" strokeWidth={5} /><path d={`M${-sw * .82},560 L${sw * .82},560`} stroke="#151c2e" strokeWidth={30} /><rect x={-sw * .6} y={330} width={40} height={6} fill="#c9b06a" /></>}
        {P.puffer && <>{/* с.2: пуховик нараспашку — стёганые полосы, под ним тёмный свитер, шарф, лямка рюкзака */}
          {!backView && <><path d={`M-46,${150 + br} L-36,600 L36,600 L46,${150 + br}Z`} fill={lt.lit(P.top2)} /><path d={`M-46,${150 + br} L-36,600 M46,${150 + br} L36,600`} stroke={lt.sh(P.top)} strokeWidth={10} /></>}
          {[250, 330, 410, 490].map(py => <path key={py} d={`M${-sw - 4},${py} Q${-sw * .7},${py + 14} ${backView ? 0 : -48},${py + 6} ${backView ? `Q${sw * .7},${py + 14} ${sw + 4},${py}` : `M48,${py + 6} Q${sw * .7},${py + 14} ${sw + 4},${py}`}`} stroke={lt.sh(P.top)} strokeWidth={6} fill="none" opacity={.75} />)}
          {[-1, 1].map(px => <path key={'pg' + px} d={`M${px * 90},${270 + br} Q${px * 98},380 ${px * 86},500`} stroke="#fff" strokeWidth={8} opacity={.1} fill="none" strokeLinecap="round" />)}
          {P.pack && <path d={backView ? `M${-sw * .78},${160 + br} L${-sw * .5},600` : `M${sw * .74},${150 + br} Q${sw * .66},330 ${sw * .82},520`} stroke={lt.lit(P.pack)} strokeWidth={backView ? 140 : 26} fill="none" strokeLinecap="round" opacity={backView ? .0 : 1} />}
          {P.pack && backView && <path d={`M${-sw * .62},${230 + br} Q0,${210 + br} ${sw * .62},${230 + br} L${sw * .56},520 Q0,544 ${-sw * .56},520Z`} fill={lt.lit(P.pack)} />}
          {P.pack && backView && <path d={`M${-sw * .4},330 L${sw * .4},330 M${-sw * .46},430 L${sw * .46},430`} stroke={lt.sh(P.pack)} strokeWidth={8} />}
          {P.scarf && <><path d={`M-62,${146 + br} Q0,${196 + br} 62,${146 + br} L58,${176 + br} Q0,${224 + br} -58,${176 + br}Z`} fill={lt.lit(P.scarf)} />
            {!backView && <path d={`M22,${190 + br} L34,${330 + br} L8,${336 + br} L4,${200 + br}Z`} fill={lt.sh(P.scarf)} />}</>}</>}
        {who === 'tom' && !backView && <>{/* Том: серый кардиган с V-вырезом, белая рубашка, ослабленный полосатый галстук, лямка сумки */}
          <path d={`M-56,${150 + br} L0,${340} L56,${150 + br}Z`} fill={lt.lit('#F4F2EC')} />
          <path d={`M-48,${148 + br} L-8,${186 + br} L-30,${206 + br}Z M48,${148 + br} L8,${186 + br} L30,${206 + br}Z`} fill={lt.lit('#FFFFFF')} stroke={lt.sh('#D8D4CC')} strokeWidth={3} />
          <g transform={`rotate(4 0 ${190 + br})`}><path d={`M-12,${180 + br} L12,${180 + br} L9,${202 + br} L-9,${202 + br}Z`} fill={lt.lit('#B23A44')} />
            <path d={`M-9,${202 + br} L9,${202 + br} L20,${330} L0,${352} L-18,${330}Z`} fill={lt.lit('#B23A44')} />
            {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M-14,${214 + br + i * 26} L18,${204 + br + i * 26}`} stroke={i % 2 ? '#8C8C90' : '#F2EEE6'} strokeWidth={8} />)}</g>
          <path d={`M-56,${150 + br} L0,${340} L56,${150 + br}`} fill="none" stroke={lt.sh(P.top)} strokeWidth={10} />
          <path d="M0,340 L0,600" stroke={lt.sh(P.top)} strokeWidth={5} />{[380, 440, 500, 560].map(py => <circle key={py} cx={0} cy={py} r={6} fill={lt.sh('#5A5650')} />)}
          <path d={`M${-sw * .72},${150 + br} L${sw * .78},540`} stroke={lt.lit('#9A8A64')} strokeWidth={30} strokeLinecap="round" /><path d={`M${-sw * .72},${150 + br} L${sw * .78},540`} stroke={lt.sh('#7A6A48')} strokeWidth={4} strokeDasharray="8 5" />
          <path d={`M${-sw * .86},565 L${sw * .86},565`} stroke={lt.sh(P.top)} strokeWidth={26} /></>}
        {who === 'sum' && !backView && <>{/* Саммер: белая блузка без рукавов с воротником и сборкой, серые брюки с высокой талией */}
          <path d={`M-46,${146 + br} L-6,${190 + br} L-34,${214 + br}Z M46,${146 + br} L6,${190 + br} L34,${214 + br}Z`} fill={lt.lit('#FFFFFF')} stroke={lt.sh('#DCD8D0')} strokeWidth={3} />
          <path d={`M0,${192 + br} L0,560`} stroke={lt.sh('#E4E0D8')} strokeWidth={6} />{[250, 320, 390, 460].map(py => <circle key={py} cx={0} cy={py} r={5} fill={lt.sh('#E8E4DC')} />)}
          {[-1, 1].map(px => [0, 1, 2].map(i => <path key={px + '' + i} d={`M${px * (24 + i * 22)},${250} Q${px * (30 + i * 22)},${330} ${px * (22 + i * 20)},${420}`} stroke={lt.sh('#E8E4DC')} strokeWidth={3} fill="none" />))}
          <path d={`M${-sw * .9},540 L${sw * .9},540 L${sw * .9},600 L${-sw * .9},600Z`} fill={lt.lit(P.pants)} /><rect x={-22} y={552} width={44} height={30} rx={4} fill="none" stroke={lt.sh('#6A6864')} strokeWidth={4} /></>}
        {who === 'sher' && !backView && <>{/* 2026-12-18 Шерхан: оливковый пиджак, рубашка в светлую полоску с расстёгнутым воротом */}
          <path d={`M-52,${150 + br} L0,${420 + br} L52,${150 + br} Q0,${184 + br} -52,${150 + br}Z`} fill={lt.lit(P.top2)} />
          <g opacity={.5}>{[-30, -15, 15, 30].map(px => <path key={px} d={`M${px},${160 + br} L${px * .3},${380 + br}`} stroke="#9AA6A0" strokeWidth={4} />)}</g>
          <path d={`M-22,${150 + br} L0,${226 + br} L22,${150 + br}Z`} fill={lt.sh(P.skin)} />
          <path d={`M-40,${148 + br} L-8,${232 + br} L-30,${236 + br}Z M40,${148 + br} L8,${232 + br} L30,${236 + br}Z`} fill={lt.lit(P.top2)} stroke={lt.sh(P.top2)} strokeWidth={3} />
          <path d={`M-58,${146 + br} L-6,${430 + br} L-40,${300 + br} L-84,${240 + br}Z M58,${146 + br} L6,${430 + br} L40,${300 + br} L84,${240 + br}Z`} fill={lt.sh(P.top)} />
          <circle cx={-14} cy={470 + br} r={7} fill={lt.sh(P.top)} /><circle cx={-14} cy={530} r={7} fill={lt.sh(P.top)} />
          <path d={`M${sw * .45},${330} l40,-6`} stroke={lt.sh(P.top)} strokeWidth={6} strokeLinecap="round" /></>}
        {who === 'drv' && <>{/* с.2: сигнальный жилет водителя */}<path d={`M${-sw * .9},${190 + br} L${-sw * .86},560 L-30,560 L-40,${160 + br}Z M${sw * .9},${190 + br} L${sw * .86},560 L30,560 L40,${160 + br}Z`} fill={lt.lit('#E8A030')} />
          <path d={`M${-sw * .88},430 L-32,430 M32,430 L${sw * .88},430`} stroke="#e8e8e0" strokeWidth={14} opacity={.85} /></>}
        {who === 'beka' && !backView && <><path d={`M-70,${150 + br} Q0,${120 + br} 70,${150 + br} Q60,${210 + br} 0,${214 + br} Q-60,${210 + br} -70,${150 + br}Z`} fill={lt.sh(P.top)} /><path d={`M-50,${156 + br} Q0,${196 + br} 50,${156 + br}`} fill="none" stroke={lt.lit(P.top)} strokeWidth={8} />
          <path d={`M-18,${200 + br} l-4,110 M18,${200 + br} l4,110`} stroke={lt.lit(P.top2)} strokeWidth={5} strokeLinecap="round" /><circle cx={-22} cy={312 + br} r={6} fill={lt.lit(P.top2)} /><circle cx={22} cy={312 + br} r={6} fill={lt.lit(P.top2)} />
          <path d="M-80,400 L80,400 L96,520 L-96,520Z" fill={lt.sh(P.top)} opacity={.7} /><path d={`M${-sw * .84},565 L${sw * .84},565`} stroke={lt.sh(P.top)} strokeWidth={34} /></>}
        {who === 'alik' && !backView && <><g opacity={.35}>{[-80, -40, 40, 80].map(px => <path key={px} d={`M${px},150 L${px * .9},600`} stroke={P.top2} strokeWidth={10} />)}{[240, 320, 400, 480].map(py => <path key={py} d={`M${-sw},${py} L${sw},${py}`} stroke={P.top2} strokeWidth={8} />)}</g>
          <path d={`M-40,150 L-26,600 L26,600 L40,150 Q0,190 -40,150Z`} fill={lt.lit(P.over || '#111')} /><path d={`M-40,150 L-8,230 M40,150 L8,230`} stroke={lt.sh(P.top)} strokeWidth={12} /></>}
        {backView && <>{/* V7g «вид сзади» (образцы пользователя): та же одежда, детали со спины */}
          {who === 'dias' && <><path d={`M-58,${150 + br} Q0,${178 + br} 58,${150 + br}`} stroke={lt.lit(P.top2)} strokeWidth={20} fill="none" strokeLinecap="round" /><path d={`M-58,${150 + br} Q0,${178 + br} 58,${150 + br}`} stroke="#9a2a2a" strokeWidth={4} fill="none" />
            <path d={`M${-sw * .9},548 L${sw * .9},548`} stroke={lt.lit(P.top2)} strokeWidth={22} /><path d={`M${-sw * .9},548 L${sw * .9},548`} stroke="#9a2a2a" strokeWidth={4} />
            <path d={`M${-sw * .5},${200 + br} Q${-sw * .2},${236 + br} 0,${226 + br} Q${sw * .2},${236 + br} ${sw * .5},${200 + br}`} stroke={lt.sh(P.top)} strokeWidth={6} fill="none" opacity={.7} />
            <path d={`M0,${230 + br} L0,540`} stroke={lt.sh(P.top)} strokeWidth={5} opacity={.5} /></>}
          {who === 'beka' && <><path d={`M${-sw * .64},${150 + br} Q0,${136 + br} ${sw * .64},${150 + br} Q${sw * .56},${262 + br} 0,${312 + br} Q${-sw * .56},${262 + br} ${-sw * .64},${150 + br}Z`} fill={lt.lit(mix(P.top, '#ffffff', .05))} />
            <path d={`M${-sw * .64},${150 + br} Q${-sw * .56},${262 + br} 0,${312 + br} Q${sw * .56},${262 + br} ${sw * .64},${150 + br}`} stroke={lt.sh(P.top)} strokeWidth={6} fill="none" />
            <path d={`M${-sw * .48},${176 + br} Q0,${262 + br} ${sw * .48},${176 + br}`} stroke={lt.sh(P.top)} strokeWidth={8} fill="none" opacity={.8} /><path d={`M${-sw * .84},565 L${sw * .84},565`} stroke={lt.sh(P.top)} strokeWidth={34} /></>}
          {who === 'alik' && <g opacity={.35}>{[-80, -40, 0, 40, 80].map(px => <path key={px} d={`M${px},150 L${px * .9},600`} stroke={P.top2} strokeWidth={px % 80 ? 6 : 12} />)}{[240, 320, 400, 480].map(py => <path key={py} d={`M${-sw},${py} L${sw},${py}`} stroke={P.top2} strokeWidth={py % 160 ? 6 : 12} />)}
            <path d={`M-52,152 Q0,176 52,152`} stroke={P.top2} strokeWidth={14} fill="none" /></g>}</>}
        {P.uni === 'boy' && (backView ? <path d={`M-50,${152 + br} Q0,${172 + br} 50,${152 + br}`} stroke={lt.lit(P.top2)} strokeWidth={12} fill="none" /> : <>{/* школьная форма: пиджак, рубашка, галстук, эмблема */}
          <path d={`M-44,${148 + br} L0,${292 + br} L44,${148 + br}Z`} fill={lt.lit(P.top2)} />
          <path d={`M-11,${168 + br} L11,${168 + br} L15,${262 + br} L0,${290 + br} L-15,${262 + br}Z`} fill={lt.lit('#8A2232')} /><path d={`M-12,${158 + br} L12,${158 + br} L8,${176 + br} L-8,${176 + br}Z`} fill={lt.sh('#8A2232')} />
          <path d={`M-48,${150 + br} L-34,${214 + br} L-4,${306 + br} M48,${150 + br} L34,${214 + br} L4,${306 + br}`} stroke={lt.lit(mix(P.top, '#ffffff', .18))} strokeWidth={9} fill="none" strokeLinejoin="round" />
          <circle cx={-4} cy={350} r={7} fill={lt.sh(P.top)} stroke={lt.lit(mix(P.top, '#ffffff', .3))} strokeWidth={2} /><circle cx={-4} cy={430} r={7} fill={lt.sh(P.top)} stroke={lt.lit(mix(P.top, '#ffffff', .3))} strokeWidth={2} />
          <path d={`M${sw * .3},250 L${sw * .72},250`} stroke={lt.sh(P.top)} strokeWidth={5} /><path d={`M${sw * .4},228 l12,-8 l12,8 l-2,16 l-10,6 l-10,-6Z`} fill={lt.lit('#E8C060')} />
          <path d={`M${-sw * .72},470 L${-sw * .3},470 M${sw * .3},470 L${sw * .72},470`} stroke={lt.sh(P.top)} strokeWidth={6} /></>)}
        {P.uni === 'girl' && (backView ? <path d={`M${-sw * .7},${154 + br} Q0,${190 + br} ${sw * .7},${154 + br} L${sw * .9},${200 + br} L${sw * .9},580 L${-sw * .9},580 L${-sw * .9},${200 + br}Z`} fill={lt.lit(P.top2)} /> : <>{/* сарафан поверх блузки, круглый воротничок */}
          <path d={`M${-sw * .56},${150 + br} L-26,${300 + br} Q0,${316 + br} 26,${300 + br} L${sw * .56},${150 + br} L${sw * .9},${210 + br} L${sw * .9},580 L${-sw * .9},580 L${-sw * .9},${210 + br}Z`} fill={lt.lit(P.top2)} />
          <path d={`M${-sw * .56},${150 + br} L-26,${300 + br} Q0,${316 + br} 26,${300 + br} L${sw * .56},${150 + br}`} stroke={lt.sh(P.top2)} strokeWidth={6} fill="none" />
          <path d={`M-46,${150 + br} Q-48,${190 + br} -4,${186 + br} Q-14,${164 + br} -40,${148 + br}Z M46,${150 + br} Q48,${190 + br} 4,${186 + br} Q14,${164 + br} 40,${148 + br}Z`} fill={lt.lit('#FFFFFF')} stroke={lt.sh(P.top)} strokeWidth={3} />
          <path d={`M${-sw * .88},420 L${sw * .88},420`} stroke={lt.sh(P.top2)} strokeWidth={8} /></>)}
        {who === 'anchor' && <><path d={`M-34,${148 + br} L0,${250 + br} L34,${148 + br}Z`} fill={lt.lit(P.top2)} /><path d={`M-40,${150 + br} L-6,${310 + br} L-30,330 M40,${150 + br} L6,${310 + br} L30,330`} stroke="#121a2c" strokeWidth={10} fill="none" /><circle cx={0} cy={210} r={6} fill="#f2d27a" /></>}
      </Cel>
      {sit && (() => { const cid = k(); return <><defs><clipPath id={cid}><path d={torso} /></clipPath></defs><g clipPath={`url(#${cid})`}><g fill="none" strokeLinecap="round" opacity={F} transform={`translate(0,470) scale(1,${(HEM - 470) / 126}) translate(0,-470)`}>{/* folds — сила складок (метро с.2: «ту мач» → .3); v16b: «сидя рубашки/толстовки не прямые» — ткань собирается на животе, низ топорщится */}
        <path d={`M${-sw * .78},470 Q${-sw * .3},505 ${-sw * .05},488 M${sw * .1},496 Q${sw * .45},512 ${sw * .8},474`} stroke={lt.sh(top)} strokeWidth={9} opacity={.75} />
        <path d={`M${-sw * .7},520 Q${-sw * .2},552 ${sw * .2},538 Q${sw * .5},530 ${sw * .74},516`} stroke={lt.sh(top)} strokeWidth={8} opacity={.6} />
        <path d={`M${-sw * .95},560 Q${-sw * .55},590 ${-sw * .2},572 M${sw * .15},578 Q${sw * .55},594 ${sw * .95},562`} stroke={lt.sh(top)} strokeWidth={10} opacity={.9} />
        <path d={`M${-sw * .45},592 Q${-sw * .35},575 ${-sw * .25},596 M${sw * .25},596 Q${sw * .38},574 ${sw * .5},594`} stroke={lt.sh(top)} strokeWidth={7} opacity={.85} />
        <path d={`M${-sw * .55},502 Q${-sw * .2},526 ${sw * .1},514 M${-sw * .6},578 Q${-sw * .35},592 ${-sw * .1},580`} stroke={lt.lit(top)} strokeWidth={5} opacity={.5} />
      </g></g></>; })()}
      {P.uni === 'girl' && (sit ? <path d={`M${-sw * .95},520 L${sw * .95},520 L${sw * 1.18},630 Q0,656 ${-sw * 1.18},630Z`} fill={lt.lit(P.top2)} stroke={lt.sh(P.top2)} strokeWidth={5} />
        : <g><path d={`M${-sw * .92},540 L${sw * .92},540 L${sw * 1.2},735 Q0,752 ${-sw * 1.2},735Z`} fill={lt.lit(P.top2)} />{[-.6, -.2, .2, .6].map(f => <path key={f} d={`M${sw * f * .92},548 L${sw * f * 1.2},740`} stroke={lt.sh(P.top2)} strokeWidth={5} />)}</g>)}
      {!sit && P.uni !== 'girl' && <path d={`M${-sw * .86},565 L${sw * .86},565`} stroke={lt.sh(P.pants)} strokeWidth={14} />}</g>}
    </>}
    {/* голова */}
    {!only && <g transform={hT}>{P.hat === 'phones' && phonesBack()}
      {!SH && <><ellipse cx={-90 + hx * 12 - (who === 'sher' ? 4 : 0)} cy={who === 'sher' ? 6 : 12} rx={who === 'sher' ? 20 : 16} ry={who === 'sher' ? 32 : 24} fill={lt.sh(P.skin)} opacity={hx > .6 ? 0 : 1} /><ellipse cx={90 + hx * 12 + (who === 'sher' ? 4 : 0)} cy={who === 'sher' ? 6 : 12} rx={who === 'sher' ? 20 : 16} ry={who === 'sher' ? 32 : 24} fill={lt.lit(P.skin)} opacity={hx < -.6 ? 0 : 1} /></>}
      {who === 'anchor' && <><circle cx={-90 + hx * 12} cy={38} r={7} fill="#f2d27a" /><circle cx={90 + hx * 12} cy={38} r={7} fill="#f2d27a" /></>}
      {P.glam && !backView && <><circle cx={-92 + hx * 12} cy={52} r={13} fill="none" stroke="#E8C060" strokeWidth={4} /><circle cx={92 + hx * 12} cy={52} r={13} fill="none" stroke="#E8C060" strokeWidth={4} />
        <path d={`M${-34 + hx * 8},168 Q${hx * 8},196 ${34 + hx * 8},168`} stroke="#E8C060" strokeWidth={2.5} fill="none" /><path d={`M${hx * 8},200 c-8,-8 -12,-16 -4,-18 c3,0 4,2 4,4 c0,-2 1,-4 4,-4 c8,2 4,10 -4,18Z`} fill="#E86A92" stroke="#E8C060" strokeWidth={1.5} /></>}
      {!SH && <Cel id={uid + 'face'} lt={lt} c={P.skin} off={12} d={P.vline ? `M-88,-30 Q-92,-118 0,-122 Q92,-118 88,-30 Q88,28 70,74 Q${40 + hx * 10},116 ${hx * 12},124 Q${-40 + hx * 10},116 -70,74 Q-88,28 -88,-30Z` : P.adult ? `M-90,-30 Q-94,-118 0,-122 Q94,-118 90,-30 Q90,34 72,80 Q${44 + hx * 10},120 ${hx * 12},128 Q${-44 + hx * 10},120 -72,80 Q-90,34 -90,-30Z` : `M-92,-30 Q-96,-118 0,-122 Q96,-118 92,-30 Q94,40 ${64 * P.jaw},${84 * P.jaw + 14} Q${30 + hx * 10},${112} ${hx * 12},114 Q${-30 + hx * 10},112 ${-64 * P.jaw},${84 * P.jaw + 14} Q-94,40 -92,-30Z`}>
        <ellipse cx={-30 + hx * 16} cy={-70} rx={40} ry={20} fill="#fff8ee" opacity={.14 * (1 - lt.d)} />
      </Cel>}
      {!SH && <rect data-box={backView ? 'nape' : 'face'} data-who={who} x={-96} y={-132} width={192} height={262} fill="none" stroke="none" />}{/* 2026-12-19 правки v2 §4.2: рамка лица для автопроверки scripts/overlapcheck.mjs (невидимая) */}
      {!backView && !SH && <Face who={who} t={t} expr={expr} talk={talk} hx={hx} look={look} seed={seed} lt={lt} glare={glare} uid={uid} bs={bs} />}
      {backView ? <g>{/* V7g вид сзади: затылок волосами, поверх — та же причёска героя, отражённая (контур, пряди, блики как спереди) */}
        <Cel id={uid + 'nape'} lt={{ ...lt, lit: (q: string) => mix(lt.lit(q), lt.sh(q), .6 * lt.d) }} c={P.hair} off={8} d={(P.hairAs || who) === 'beka' ? 'M-90,14 Q-100,-118 0,-132 Q100,-118 90,14 Q84,58 50,74 Q0,84 -50,74 Q-84,58 -90,14Z' : 'M-96,10 Q-106,-124 0,-140 Q106,-124 96,10 Q90,62 52,82 Q0,94 -52,82 Q-90,62 -96,10Z'} />
        <g transform="scale(-1,1)"><Hair who={who} lt={lt} hx={-hx} uid={uid + 'f'} hv={hv} dbh={dbh} /></g></g>
        : <Hair who={who} lt={lt} hx={hx} uid={uid + 'f'} hv={hv} dbh={dbh} />}
      {P.hat === 'beanie' && <g transform={`translate(${hx * 10},${backView ? -20 : -46})`}>{/* с.2: вязаная шапка с отворотом */}
        {backView && <path d="M-104,40 Q-112,-96 0,-110 Q112,-96 104,40 Q0,70 -104,40Z" fill={lt.sh((who === 'alish' || who === 'nurK' || who === 'nurP') ? '#B8782A' : '#5A2A2A')} />}
        <path d="M-98,6 Q-104,-96 0,-104 Q104,-96 98,6Z" fill={lt.lit((who === 'alish' || who === 'nurK' || who === 'nurP') ? '#B8782A' : '#5A2A2A')} /><path d="M0,-104 Q104,-96 98,6 L44,6 Q52,-60 0,-104Z" fill={lt.sh((who === 'alish' || who === 'nurK' || who === 'nurP') ? '#B8782A' : '#5A2A2A')} opacity={.55} />
        {[-60, -30, 0, 30, 60].map(x => <path key={x} d={`M${x},-2 Q${x * 1.05},-50 ${x * .7},-92`} stroke="#000" strokeWidth={4} opacity={.18} fill="none" />)}
        <path d="M-104,4 Q0,-14 104,4 L102,44 Q0,28 -102,44Z" fill={lt.lit(who === 'alish' ? '#4A505C' : '#6A3434')} />{[-80, -48, -16, 16, 48, 80].map(x => <path key={x} d={`M${x},${-4 + Math.abs(x) * .05} L${x},${38 - Math.abs(x) * .02}`} stroke="#000" strokeWidth={3} opacity={.2} />)}</g>}
      {P.hat === 'phones' && !(((bs as any)?.phonesNeck || 0) > 0) && phonesEl()}
      {P.hat === 'bangs' && <g transform={`translate(${hx * 12},0)`}>{/* Саммер: прямая густая чёлка до бровей и тонкий голубой ободок */}
        <path d="M-98,-30 Q-100,-130 0,-138 Q100,-130 98,-30 L84,-26 L70,-34 L54,-26 L38,-33 L22,-26 L6,-33 L-10,-26 L-26,-33 L-42,-26 L-58,-33 L-74,-26 L-88,-32Z" fill={lt.lit(P.hair)} />
        <path d="M-60,-120 Q-20,-80 -30,-34 M0,-130 Q10,-90 2,-34 M50,-118 Q30,-80 40,-34" stroke={lt.sh(P.hair)} strokeWidth={5} fill="none" opacity={.6} />
        <path d="M-102,-60 Q-98,-150 0,-156 Q98,-150 102,-60" fill="none" stroke="#7AB0E0" strokeWidth={9} /><path d="M-100,-64 Q-96,-148 0,-152 Q96,-148 100,-64" fill="none" stroke="#E8F4FF" strokeWidth={3} /></g>}
      {P.hat === 'lamp' && <g transform={`translate(${hx * 10},-54)`}>{/* с.2 v6: налобный фонарь бегуна на резинке */}
        <path d="M-100,-4 Q0,-26 100,-4 L100,12 Q0,-10 -100,12Z" fill={lt.lit('#22252C')} />
        {!backView && <><rect x={-24 + hx * 40} y={-28} width={48} height={32} rx={8} fill={lt.lit('#2A2E36')} /><circle cx={hx * 40} cy={-12} r={11} fill="#fff8e0" />
          <circle cx={hx * 40} cy={-12} r={34} fill="#fff4d0" opacity={.35} /></>}</g>}
      {P.hat === 'cap' && <g transform={`translate(${hx * 10},-60)`}>{/* с.2: кепка с козырьком */}
        <path d="M-94,10 Q-92,-80 0,-86 Q92,-80 94,10Z" fill={lt.lit('#2E3A4E')} /><path d="M0,-86 Q92,-80 94,10 L50,10Z" fill={lt.sh('#2E3A4E')} opacity={.5} />
        <path d={backView ? 'M-80,10 L80,10 L70,22 L-70,22Z' : `M${-96 + hx * 30},8 Q${hx * 30},-6 ${96 + hx * 30},8 Q${70 + hx * 40},46 ${hx * 40},48 Q${-70 + hx * 40},46 ${-96 + hx * 30},8Z`} fill={lt.sh('#26303F')} /><circle cy={-84} r={7} fill={lt.sh('#2E3A4E')} /></g>}
      {P.hat === 'saukele' && <g transform={`translate(${hx * 10},-92)`}><path d="M-90,0 Q-110,140 -96,300 L-70,300 Q-80,140 -60,10Z M90,0 Q110,140 96,300 L70,300 Q80,140 60,10Z" fill="#fff" opacity={.5} />
        <path d="M-62,6 L0,-250 L62,6Z" fill={lt.lit('#C4202E')} /><path d="M0,-250 L62,6 L20,6Z" fill={lt.sh('#C4202E')} /><path d="M-64,8 L64,8 L60,-14 L-60,-14Z" fill="#E8C060" />
        {[-70, -130, -190].map((y, i) => <path key={y} d={`M${-62 * (1 + y / 256)},${y} L${62 * (1 + y / 256)},${y}`} stroke="#E8C060" strokeWidth={8 - i * 2} />)}
        {[-40, 0, 40].map(x => <circle key={x} cx={x * .9} cy={-30} r={6} fill="#fff" />)}<circle cy={-256} r={12} fill="#E8C060" /><path d="M0,-256 L0,-300" stroke="#fff" strokeWidth={4} /></g>}
      {P.hat === 'takiya' && <g transform={`translate(${hx * 10},-84)`}><path d="M-82,8 Q-82,-56 0,-62 Q82,-56 82,8Z" fill={lt.lit('#16141A')} /><path d="M-82,8 L82,8" stroke="#E8E0D0" strokeWidth={5} />
        {[-50, -16, 18, 52].map(x => <path key={x} d={`M${x - 10},-8 q10,-24 20,0 q-10,-8 -20,0`} stroke="#F4EFE2" strokeWidth={3.5} fill="none" />)}</g>}
      {P.hat === 'kalpak' && <g transform={`translate(${hx * 10},-70)`}><path d="M-84,0 Q-70,-110 0,-118 Q70,-110 84,0Z" fill={lt.lit('#F4EFE2')} /><path d="M0,-118 Q70,-110 84,0 L40,0Z" fill={lt.sh('#F4EFE2')} opacity={.6} />
        <path d="M-94,4 L-70,-26 L70,-26 L94,4 Q0,20 -94,4Z" fill="#16141A" /><path d="M-40,-60 Q0,-80 40,-60" stroke="#16141A" strokeWidth={5} fill="none" /></g>}
    </g>}
    {!noBody && <>{front(A0) && ov(0, 'arms') && arm(A0, -1)}{front(A1) && ov(1, 'arms') && arm(A1, 1)}</>}
    {!only && P.hat === 'phones' && ((bs as any)?.phonesNeck || 0) > 0 && <g transform={hT}>{phonesEl()}</g>}
  </g></g>);
};

// ── реквизит ──
export const Phone: React.FC<{ on?: number; glow?: string; children?: React.ReactNode; w?: number }> = ({ on = 1, glow = '#bfe2ff', children, w = 56 }) => (<g transform={`translate(0,34) rotate(180)`}>
  <rect x={-w / 2} y={-w * .9} width={w} height={w * 1.9} rx={10} fill="#101218" stroke="#3a3d46" strokeWidth={2} />
  <rect x={-w / 2 + 4} y={-w * .9 + 6} width={w - 8} height={w * 1.9 - 12} rx={7} fill="#1a2236" opacity={.6 + .4 * on} /><rect x={-w / 2 + 4} y={-w * .9 + 6} width={w - 8} height={w * 1.9 - 12} rx={7} fill={glow} opacity={.08 * on} />{children}</g>);
export const PhoneGlow: React.FC<{ x: number; y: number; r?: number; c?: string; o?: number }> = ({ x, y, r = 360, c = '#5f7fc0', o: o0 = .55 }) => {
  const o = o0 * .38; /* v18: переписка тёмная → телефон светит тускло-синим, не белым */ const id = useId().replace(/:/g, ''); return (<g style={{ mixBlendMode: 'screen' }}><defs><radialGradient id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset=".45" stopColor={c} stopOpacity={o * .35} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs><circle cx={x} cy={y} r={r} fill={`url(#${id})`} /></g>); };

// v11: аватар Аружан (её «фото» в мессенджере) — тот же риг, кроп по голове в круг
export const AruAvatar: React.FC<{ r: number; t?: number; ring?: string }> = ({ r, t = 1, ring }) => { const id = 'av' + Math.round(r * 10);
  return (<g><defs><clipPath id={id}><circle r={r} /></clipPath><radialGradient id={id + 'g'} cx=".5" cy=".35" r=".8"><stop offset="0" stopColor="#ffd6c2" /><stop offset="1" stopColor="#b8607a" /></radialGradient></defs>
    <circle r={r} fill={`url(#${id}g)`} /><g clipPath={`url(#${id})`}><Person who="aru" x={0} y={r * .2} s={r / 175} t={t} expr="smile" look={[.1, .1]} L={{}} noBody={false} seed={7} arms={[{ hand: [-90, 560], pose: 'relaxed' }, { hand: [90, 560], pose: 'relaxed' }]} /></g>
    {ring && <circle r={r} fill="none" stroke={ring} strokeWidth={r * .08} />}</g>); };
