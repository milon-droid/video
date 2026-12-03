// v10: текст не вылезает из плашек (отзыв «проверь, чтобы тексты не вышли из границ, из фигур, областей»).
// Меряем ширину шрифтом в браузере (canvas) и уменьшаем кегль; сильное ужатие (< 70 %) пишем в лог — его ловит scripts/sheet.mjs и textcheck.
let ctx: CanvasRenderingContext2D | null = null;
export const textW = (text: string, family: string, weight: number | string, size: number) => {
  if (typeof document === 'undefined') return text.length * size * .6;
  ctx = ctx || document.createElement('canvas').getContext('2d'); if (!ctx) return text.length * size * .6;
  ctx.font = `${weight} ${size}px ${family}`; return ctx.measureText(text).width;
};
export const fit = (text: string, family: string, weight: number | string, size: number, maxW: number, tag = '') => {
  const w = textW(text, family, weight, size); if (w <= maxW) return size;
  const s = size * maxW / w; if (s < size * .7) console.warn(`TEXT-FIT ${tag}: «${text}» ужат до ${Math.round(s / size * 100)}%`);
  return Math.floor(s);
};
