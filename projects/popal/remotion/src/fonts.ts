import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
loadFont({ family: 'Mont', url: staticFile('fonts/Montserrat-VF.ttf'), weight: '100 900' });
loadFont({ family: 'JBM', url: staticFile('fonts/JetBrainsMono-VF.ttf'), weight: '100 800' });
loadFont({ family: 'Unb', url: staticFile('fonts/Unbounded-VF.ttf'), weight: '200 900' }); // v14: заголовки/интерфейс (OFL)
loadFont({ family: 'Rub', url: staticFile('fonts/Rubik-VF.ttf'), weight: '300 900' }); // v14: субтитры (OFL)
