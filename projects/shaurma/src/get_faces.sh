#!/bin/bash
# Скачать персонажей и нарезать головы в $LIB/heads. Blender Studio (CC BY 4.0), 100Avatars и MakeHuman (CC0), эмодзи HQ3DMOD (CC BY)
cd "$(dirname "$0")"; SRC=$PWD; export LIB=${LIB:-/tmp/claude-0/s/470318469109/scratchpad}; mkdir -p $LIB/{ch,av,em,ext,heads}; B=https://studio.blender.org/download-source/files
while read n z f dn ex; do F=$LIB/ch/$n/a.${f##*.}; mkdir -p $LIB/ch/$n; [ -s $F ] || curl -sL -o $F $B/$f; [ ${f##*.} = zip ] && (cd $LIB/ch/$n; unzip -qo a.zip); python3 $SRC/cut_head.py $n "$(find $LIB/ch/$n -name '*.blend' | head -1)" $dn $ex | grep "^$n "; done <<'L'
snow - f0/18/f018ab9b9af1b33ce5ce1ae13fa7582b-6.zip 0.3 xx
rain - ec/a3/eca33a5611bd4ac174e6e03c4e5f4c7d-4.blend 0.35 scarf
ellie - 01/01a02cb0fed8e700b38bdaf7b4ef75df/01a02cb0fed8e700b38bdaf7b4ef75df.blend 0.65 handker
phil - c1/c1a19179f6136a2f8c7b802d1201ea3b/c1a19179f6136a2f8c7b802d1201ea3b.blend 0.55 shirt,arms
rex - cb/cb8d453b64a548d03bcee7671f83e599/cb8d453b64a548d03bcee7671f83e599.blend 0.75 shirt,vest
jay - 5f/5fe2b56638e96ce325e47b916524ded5/5fe2b56638e96ce325e47b916524ded5.blend 0.7 chain,jacket
victoria - f3/f399fb2523e10448b6d6e7b77d2eaa26/f399fb2523e10448b6d6e7b77d2eaa26.blend 0.75 necklace
L
A=LordPiggington,WeirdCat,CatEye,MrSquirrel,PossumEnjoyer,CoolTiger,UrbanTV,Eugenia,LilShark
python3 - $A <<'P'
import json, os, sys, urllib.request as U
g = lambda u: U.urlopen(U.Request(u, headers={'User-Agent': 'video-research/1.0'}), timeout=90).read(); R = 'https://raw.githubusercontent.com/ToxSam/open-source-avatars/main/data/avatars/100avatars-r%d.json'
L = {a['name'].replace(' ', ''): a['model_file_url'] for r in (1, 3) for a in json.loads(g(R % r))}
for n in sys.argv[1].split(','): p = f"{os.environ['LIB']}/av/{n}.glb"; os.path.exists(p) or open(p, 'wb').write(g(L[n]))
P
i=0; for u in d8d04cf2a9db4a8caa27f4d4db2093b8 ff83d0d3ce744ba4aa50338bd5c3f3be bf0e6418ea2e4d3bb7ab5b752109512f; do i=$((i+1)); python3 -I ../../manul/tools3d/find3d.py get $u $LIB/em/e$i.glb; done
# MPFB: ссылка архива — extensions.blender.org/api/v1/extensions, id mpfb -> $LIB/ext/mpfb.zip; ассеты makehuman_system_assets_cc0.zip
[ -s $LIB/ext/mhsys.zip ] || curl -sL -o $LIB/ext/mhsys.zip https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip
python3 - <<'P'
import json, os, urllib.request as U
L = os.environ['LIB']; H = {'User-Agent': 'video-research/1.0'}; f = L + '/ext/mpfb.zip'
if not os.path.exists(f): d = json.loads(U.urlopen(U.Request('https://extensions.blender.org/api/v1/extensions/?platform=linux-x64&blender_version=5.3.1', headers=H)).read())['data']; open(f, 'wb').write(U.urlopen(U.Request(next(x for x in d if x['id'] == 'mpfb')['archive_url'], headers=H)).read())
import bpy; bpy.ops.extensions.package_install_files(filepath=f, repo='user_default', enable_on_install=True)
P
D=/root/.config/blender/5.3/extensions/.user/user_default/mpfb/data; mkdir -p $D; (cd $D && unzip -qo $LIB/ext/mhsys.zip)
python3 cut_avatar.py $A; python3 cut_glb.py em1=$LIB/em/e1.glb em2=$LIB/em/e2.glb em3=$LIB/em/e3.glb; python3 mpfb_people.py ded,apa,muzh,hud,teta,devka
