/** улучшенные кадры (tools/hd-assets.py): файл вырезан ровно под окно сцены, поэтому objectPosition у него 50% 50%. Нет в списке — берётся исходник.
 Имя: n_x-y_ш-в. Лог «SR …» собирает список нужных кадров (HDLOG=1). */
import M from './hd.json';
export const hd = (n: string, k: number, s0: number, r: number, x: number, y: number, w: number, h: number): string | null => { const id = `${n}_${Math.round(x)}-${Math.round(y)}_${w}-${h}`; if (process.env.REMOTION_HDLOG && k >= 0) console.log(`SR ${id} ${(Math.round(s0 * 30) + k * r).toFixed(2)}`); return (M as string[]).includes(id) ? `rv/hd/${id}.mp4` : null; };
