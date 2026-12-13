// Текст в плашке — только через FT (2026-12-13, повтор «текст вылезает за фигуру»; правило checks.md 2026-12-02/03).
// mw — ширина плашки минус поля. Шире — ужимается textLength (не зависит от загрузки шрифта); ужатие < 70 % → TEXT-FIT в лог.
// Сырой <text> в src/fd запрещён: ловит scripts/textcheck.mjs (в precheck).
import React from 'react';
import { textW } from '../s1/fit';
type P = React.SVGProps<SVGTextElement> & { mw: number; children: React.ReactNode };
export const FT: React.FC<P> = ({ mw, children, ...p }) => {
  const s = Array.isArray(children) ? children.join('') : String(children);
  const fs = Number(p.fontSize ?? 16), ls = Number(p.letterSpacing ?? 0);
  const fam = String(p.fontFamily ?? (p.style as any)?.fontFamily ?? 'sans-serif').split(',')[0].trim();
  const w = textW(s, fam, p.fontWeight ?? 400, fs) * 1.04 + ls * s.length;
  if (w > mw && mw / w < .7) console.warn(`TEXT-FIT FT: «${s}» ужат до ${Math.round(mw / w * 100)}%`);
  return <text {...p} {...(w > mw ? { textLength: mw, lengthAdjust: 'spacingAndGlyphs' } : {})}>{children}</text>;
};
