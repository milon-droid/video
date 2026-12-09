// Собрать cue-лист звука из таймлайна: node projects/gpk-put-dela/src/make-sfx.cjs → projects/gpk-put-dela/sfx.json
// затем: python3 tools/sfx.py projects/gpk-put-dela/sfx.json -o projects/gpk-put-dela/assets/sfx.wav --duration 60
const D = require('./timeline.js'), fs = require('fs'), path = require('path');
const c = D.cues();
c.push({ t: 0, type: 'file', path: 'projects/gpk-put-dela/assets/music.wav', gain: 0.15 });   // музыка (tools/music.py --style synthwave --bpm 96) — тихо под звуками событий
fs.writeFileSync(path.join(__dirname, '..', 'sfx.json'), JSON.stringify(c));
console.log('cues', c.length);
