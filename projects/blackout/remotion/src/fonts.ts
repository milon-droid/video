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
