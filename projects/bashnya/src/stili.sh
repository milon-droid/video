#!/bin/bash
# страница вариантов: ждёт съёмку четырёх планов → v1..v5.mp4 и постеры в ../page/stili
cd "$(dirname "$0")"; B=/tmp/claude-0/s/935394983640/scratchpad/big; until grep -q "^n_instr" $B/b2/done.txt && [ $(ls $B/b2/b_instr 2>/dev/null | wc -l) -ge 14 ]; do sleep 5; done
rm -rf $B/msk/n_kafe; J=2 bash maska.sh n_kafe n_365; P="n_kafe n_zhel n_365 n_instr"; python3 montaj.py $B/s1 $P & BUK=1 python3 montaj.py $B/s2 $P; wait
SEG=$(python3 -c "import json;S=json.load(open('timeline.json'))['shot'];print(' '.join(f'{round(S[k][0]*30)}:{round(S[k][1]*30)}' for k in '$P'.split()))"); echo $SEG
one(){ s=$1; shift; W=$B/s$s/v; mkdir -p $W; rm -f $W/*; [ $s = 1 ] && C="{\"st\":1,\"baza\":\"$B/s1/f\",\"mbaza\":\"$B/s1/m\"}" || C="{\"st\":$s,\"baza\":\"$B/s$([ $s = 2 ] && echo 2 || echo 1)/f\"}"; i=0; for q in $SEG; do node kino.js film "$C" $W/$i.mp4 ${q%:*} ${q#*:} > /dev/null; echo "file '$W/$i.mp4'" >> $W/l.txt; i=$((i+1)); done
AF=$(python3 -c "q=[[int(x)/30 for x in z.split(':')] for z in '$SEG'.split()];print(''.join(f'[1:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=.02,afade=t=out:st={b-a-.03}:d=.03[a{i}];' for i,(a,b) in enumerate(q))+''.join(f'[a{i}]' for i in range(4))+'concat=n=4:v=0:a=1[a]')")
ffmpeg -v error -y -f concat -safe 0 -i $W/l.txt -i ../render/mix.wav -filter_complex "$AF" -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 23 -maxrate 4M -bufsize 8M -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart ../page/stili/v$s.mp4; ffmpeg -v error -y -ss 4.6 -i ../page/stili/v$s.mp4 -frames:v 1 -q:v 4 ../page/stili/p$s.jpg; }
export -f one; export B SEG; printf '%s\n' 1 2 3 4 5 | xargs -P3 -I{} bash -c "one {}"; ls -la ../page/stili
