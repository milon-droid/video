# r.sh "a,b" "c,d" сэмплы — два процесса
S=/tmp/claude-0/s/423230473234/scratchpad; cd /home/user/video/projects/blackout/storyboard/bl
for g in "$1" "$2"; do [ -n "$g" ] && (timeout 285 /opt/bl/blender -b -t 2 --python proba2.py -- $S/l $g ${4:-lt} ${3:-20} 2>&1 | grep -E "Error|^  File" | grep -v "CUEW" | cut -c1-300) & done; wait
python3 list.py $S/p.jpg "$1,$2" ${5:-3}
