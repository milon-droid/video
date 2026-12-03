import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
loadFont({ family: 'Mont', url: staticFile('fonts/Montserrat-VF.ttf'), weight: '100 900' });
loadFont({ family: 'JBM', url: staticFile('fonts/JetBrainsMono-VF.ttf'), weight: '100 800' });
loadFont({ family: 'Unb', url: staticFile('fonts/Unbounded-VF.ttf'), weight: '200 900' }); // v14: заголовки/интерфейс (OFL)
loadFont({ family: 'Rub', url: staticFile('fonts/Rubik-VF.ttf'), weight: '300 900' }); // v14: субтитры (OFL)
// v15: «интерфейсы в обычной жизни другие» — приложения смартфона шрифтом Inter (OFL), фэнтези-интерфейс — Unbounded
loadFont({ family: 'Int', url: staticFile('fonts/Inter-Regular.otf'), weight: '400' });
loadFont({ family: 'Int', url: staticFile('fonts/Inter-SemiBold.otf'), weight: '600' });
loadFont({ family: 'Int', url: staticFile('fonts/Inter-Bold.otf'), weight: '700' });
loadFont({ family: 'Int', url: staticFile('fonts/Inter-Black.otf'), weight: '900' });
