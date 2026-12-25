#!/bin/bash
# полный рендер пролёта; перезапускается, если процесс упал, готовые кадры не трогает
export S=/tmp/claude-0/s/423230473234/scratchpad; export PERS=$S/pers PD=1; cd "$(dirname "$0")"
for i in 1 2 3 4 5 6 7 8; do rm -f $S/pol/*.lock; nice -n 5 /opt/bl/blender -b -t 4 --python-use-system-env --python polet_bl.py -- $S/pol ${1:-$(python3 -c "print(','.join(map(str,list(range(0,336,2))+list(range(1,336,2)))))")} 576 8 >> $S/pol.log 2>&1; [ $(ls $S/pol/0*.exr | wc -l) -ge ${2:-336} ] && break; done; echo ГОТОВО >> $S/pol.log
