#!/bin/bash
# лист кадров прогрева v2: bash scripts/list-pg2.sh <новая папка> <ролик> [доли=.6] — по кадру из каждого плана
cd "$(dirname "$0")/.."; L=$(node -e "import('./src/pg/films.mjs').then(m=>{const F=m.build('$2'),o=[],W=(process.env.ONLY||'').split(',').filter(Boolean);for(const s of F.SHOTS)if(!W.length||W.includes(s.id))for(const u of '${3:-.6}'.split(','))o.push('$2:'+Math.round((s.a+(s.b-s.a)*u)*30));console.log(o.join(' '))})")
ENTRY=src/pg2/PG2.tsx SCALE=${SCALE:-.3} REMOTION_TELEMETRY=0 timeout 115 node scripts/kadr.mjs $1 $L 2>&1 | grep -v -i "mem" | tail -5 | cut -c1-500; montage $(ls $1/$2_*.jpg | sort -V) -tile ${TILE:-6}x -geometry +3+3 $1/$2.jpg
