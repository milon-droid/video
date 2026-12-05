// «Блэкаут» с.1 v6.1 — герои 2.5D в ПОЛНЫЙ РОСТ (2026-12-03, отзыв: «слишком старо, покрасивее, у них ног нет»).
// Стиль: cel-shading — чёткая граница света и тени (тень = форма, сдвинутая от света), контровая кромка и контур фильтром,
// крупные выразительные глаза с бликами, современные причёски с бликом и одежда (футболка, бомбер, олимпийка, овершот, кроссовки).
// Начало координат — центр головы; голова ≈ 230 по высоте при s=1; пояс ≈ y 480; стопы ≈ y 1095 (сидя — ≈ 900).
import { DB_HAIR, DB_LOR } from './dbhair';
import React, { useId } from 'react';
import { blink, clamp, lerp, mix, noise } from '../anim';
import { ArmRig, ArmSpec } from './arm';

export type Who = 'dias' | 'beka' | 'alik' | 'anchor' | 'aru' | 'bride' | 'groom' | 'tamada' | 'g1' | 'g2' | 'g3' | 'g4' | 'g5' | 'g6' | 'mama';
export type Expr = 'neutral' | 'smile' | 'grin' | 'worried' | 'shock' | 'focus' | 'sad' | 'hope' | 'annoyed';
export type Light = { dark?: number; tv?: number; rim?: string };
type LookT = { skin: string; hair: string; hair2: string; iris: string; sw: number; jaw: number; glasses?: boolean; fem?: boolean; adult?: boolean;
  top: string; top2: string; sleeve: 'short' | 'long'; pants: string; shoe: string; sole: string; over?: string; hairAs?: Who; hat?: 'saukele' | 'kalpak' | 'takiya';
  /** v11: свои причёски для массовки, усы/борода, возраст */ glam?: boolean; style?: 'buzz' | 'bald' | 'bun' | 'scarf' | 'braid' | 'slick' | 'bob'; stache?: string; beard?: string; old?: boolean; /** v16 */ stubble?: string; chain?: boolean; pretty?: boolean; vline?: boolean };
export const LOOKS: Record<Who, LookT> = {
  dias: { skin: '#F3D2B6', hair: '#1A1512', hair2: '#6E5240', iris: '#3A2414', sw: 116, jaw: .84, glasses: false, adult: true, pretty: true, vline: true, chain: true, top: '#22384A', top2: '#E9E2D2', sleeve: 'long', pants: '#23252E', shoe: '#F4F4F2', sole: '#D8D8D8', over: '#F5F2EC' },
  beka: { skin: '#CF9568', hair: '#120E0C', hair2: '#4A3424', iris: '#3A2414', sw: 134, jaw: 1.0, adult: true, pretty: true, stubble: '#1E1410', top: '#8E2436', top2: '#E8E0D8', sleeve: 'long', pants: '#1E1F25', shoe: '#F2F2F0', sole: '#C83A3A' },
  alik: { skin: '#F0C7A2', hair: '#4A2A16', hair2: '#8A5430', iris: '#2F6A4A', sw: 112, jaw: .88, top: '#B4532E', top2: '#5E2414', sleeve: 'long', pants: '#33507E', shoe: '#6A4026', sole: '#2A1A10', over: '#1C1C22' },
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
  // v13: мама Беки — свой персонаж (будет в следующих сериях): кожа и глаза как у Беки, очки, пучок с проседью, зелёная кофта — не похожа на гостей тоя
  mama: { skin: '#CF9568', hair: '#241A15', hair2: '#8A7A70', iris: '#3A2414', sw: 108, jaw: .9, fem: true, adult: true, glasses: true, top: '#4A6A3A', top2: '#EDE4D0', sleeve: 'long', pants: '#3A3A40', shoe: '#222', sole: '#222', style: 'bun' },
  anchor: { skin: '#F2CDAE', hair: '#241418', hair2: '#6A3A40', iris: '#4A2A1A', sw: 100, jaw: .8, fem: true, top: '#1E2A44', top2: '#EFE6DA', sleeve: 'long', pants: '#1E2A44', shoe: '#1A1416', sole: '#1A1416' },
};

// свет сцены → цвета (свет / тень) и направление на источник
export const lightOf = (L: Light) => { const d = clamp(L.dark ?? 0), tv = clamp(L.tv ?? 0);
  const dir: [number, number] = [lerp(-.55, 0, d), lerp(-.85, .95, d)];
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

export const RigDefs: React.FC<{ rim?: string; id?: string }> = ({ rim = '#ffe2b0', id = 'rimLit' }) => (<defs>
  {id === 'rimLit' && <><linearGradient id="formL" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".35" stopColor="#fff" stopOpacity=".12" /><stop offset=".7" stopColor="#000" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity=".6" /></linearGradient>
    <linearGradient id="formD" x1="0" y1="1" x2=".2" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".45" /><stop offset=".45" stopColor="#fff" stopOpacity=".05" /><stop offset="1" stopColor="#000" stopOpacity=".55" /></linearGradient>
 <radialGradient id="footSh"><stop offset="0" stopColor="#000" stopOpacity=".55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
    <radialGradient id="formAO" cx=".5" cy=".45" r=".62"><stop offset=".6" stopColor="#1a0a20" stopOpacity="0" /><stop offset="1" stopColor="#1a0a20" stopOpacity=".32" /></radialGradient></>}
  <filter id={id} x="-15%" y="-10%" width="130%" height="120%" colorInterpolationFilters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius={2.2} result="dil" /><feFlood floodColor="#0c0a14" floodOpacity={.9} result="ink" /><feComposite in="ink" in2="dil" operator="in" result="outline" />
    <feOffset in="SourceAlpha" dx={-6} dy={5} result="o1" /><feComposite in="SourceAlpha" in2="o1" operator="out" result="rimA" /><feGaussianBlur in="rimA" stdDeviation={1.4} result="rimB" />
    <feFlood floodColor={rim} floodOpacity={.9} /><feComposite in2="rimB" operator="in" result="rimC" /><feComposite in="rimC" in2="SourceAlpha" operator="in" result="rim" />
    <feMerge><feMergeNode in="outline" /><feMergeNode in="SourceGraphic" /><feMergeNode in="rim" /></feMerge></filter></defs>);
