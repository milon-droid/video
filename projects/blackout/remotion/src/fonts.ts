import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
loadFont({ family: 'Mont', url: staticFile('fonts/Montserrat-VF.ttf'), weight: '100 900' });
loadFont({ family: 'JBM', url: staticFile('fonts/JetBrainsMono-VF.ttf'), weight: '100 800' });
loadFont({ family: 'Unb', url: staticFile('fonts/Unbounded-VF.ttf'), weight: '200 900' }); // s1 v6: титры
loadFont({ family: 'Rub', url: staticFile('fonts/Rubik-VF.ttf'), weight: '300 900' }); // s1 v6: субтитры
loadFont({ family: 'Int', url: staticFile('fonts/Inter-Regular.otf'), weight: '400' });
loadFont({ family: 'Int', url: staticFile('fonts/Inter-SemiBold.otf'), weight: '600' });
loadFont({ family: 'Int', url: staticFile('fonts/Inter-Bold.otf'), weight: '700' });
loadFont({ family: 'Int', url: staticFile('fonts/Inter-Black.otf'), weight: '900' });
// филлер 2D: почерк (Caveat, OFL — fonts/LICENSE-Caveat.txt); кириллица и латиница — отдельные семейства, запятая берётся из латиницы
loadFont({ family: 'HandC', url: staticFile('fonts/caveat-cyrillic-600-normal.woff2'), weight: '600' });
loadFont({ family: 'HandL', url: staticFile('fonts/caveat-latin-600-normal.woff2'), weight: '600' });
// 2026-12-18 автор: «в казахских буквах шрифт другой» — в Unbounded и JetBrains Mono нет Қ Ң Ө Ұ Ү Ә Ғ Һ; браузер брал системный шрифт.
// Страховка: эти буквы в семействах Unb и JBM берутся из Montserrat (тот же жирный гротеск, что у названий городов).
const KZ_RANGE = 'U+0492-0493,U+049A-049B,U+04A2-04A3,U+04AE-04B1,U+04BA-04BB,U+04D8-04D9,U+04E8-04E9';
loadFont({ family: 'Unb', url: staticFile('fonts/Montserrat-VF.ttf'), weight: '200 900', unicodeRange: KZ_RANGE });
loadFont({ family: 'JBM', url: staticFile('fonts/Montserrat-VF.ttf'), weight: '100 800', unicodeRange: KZ_RANGE });
