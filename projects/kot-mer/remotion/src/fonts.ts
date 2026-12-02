import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
loadFont({ family: 'Mont', url: staticFile('fonts/Montserrat-VF.ttf'), weight: '100 900' });
loadFont({ family: 'JBM', url: staticFile('fonts/JetBrainsMono-VF.ttf'), weight: '100 800' });
loadFont({ family: 'Alfa', url: staticFile('fonts/AlfaSlabOne-Regular.ttf'), weight: '400' }); // отсылка к Mortal Kombat (OFL)
