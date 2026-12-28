#!/bin/bash
# t17cue.sh <папка wav клипов> — тайминг из src/g29.tsx → z/mixt17.py → public/mix/T17.wav
cd /home/user/video/projects/futbol-kz/remotion2; T=$(mktemp -d); npx esbuild src/g29.tsx --bundle --platform=node --format=cjs --loader:.json=json --log-level=error --outfile=$T/o.cjs && NODE_PATH=node_modules node -e "const m=require('$T/o.cjs');require('fs').writeFileSync('$T/c.json',JSON.stringify({cue:m.CUE,D:m.T17.D}));console.log(m.T17.D,m.CUE.map(c=>c.t.toFixed(1)+' '+c.s).join(' | '));process.exit(0)" && python3 ../z/mixt17.py $T/c.json $1
