import { renderFrame, grab, DURATION } from './story.js';
window.DURATION = DURATION; window.renderFrame = renderFrame; window.grab = grab;
window.ready = document.fonts.ready.then(() => document.fonts.load('900 40px IB')).then(() => document.fonts.load('600 40px IS'));
