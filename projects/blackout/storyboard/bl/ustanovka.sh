#!/bin/bash
# Всё для папки bl/ в новом контейнере: Blender 5.3, MPFB (люди MakeHuman), наборы одежды и кожи, мебель и машины. ≈10 мин, ≈6 ГБ.
set -e; cd "$(dirname "$0")"; W=$(pwd); T=$(mktemp -d); mkdir -p /opt/bl /opt/mh/packs /opt/ph /opt/obj; cd $T
[ -x /opt/bl/blender ] || { F=$(curl -s https://download.blender.org/release/Blender5.3/ | grep -oE 'blender-5\.3\.[0-9]+-linux-x64\.tar\.xz' | sort -uV | tail -1); curl -sSL -o bl.tar.xz https://download.blender.org/release/Blender5.3/$F; tar xJf bl.tar.xz -C /opt/bl --strip-components=1; }
curl -sSL -o mpfb.zip "$(curl -s https://extensions.blender.org/api/v1/extensions/ | python3 -c "import json,sys; print([x['archive_url'] for x in json.load(sys.stdin)['data'] if x['id']=='mpfb'][0])")"; /opt/bl/blender -b --command extension install-file -r user_default -e mpfb.zip | tail -1
U=https://files.makehumancommunity.org/asset_packs; DD=$HOME/.config/blender/5.3/extensions/.user/user_default/mpfb/data; mkdir -p $DD
printf '%s\n' makehuman_system_assets/makehuman_system_assets_cc0 {hair01/hair01,shirts01/shirts01,pants01/pants01,shoes01/shoes01,skins01/skins01,skins02/skins02,suits01/suits01,glasses01/glasses01,eyebrows01/eyebrows01,eyelashes01/eyelashes01,hats01/hats01}_cc0 {shirts02/shirts02,shirts03/shirts03,pants02/pants02,shoes02/shoes02,hair02/hair02,hair03/hair03}_ccby | xargs -P 5 -I{} sh -c 'f=/opt/mh/packs/$(basename {}).zip; [ -s $f ] || curl -sS -o $f '$U'/{}.zip'
for z in /opt/mh/packs/*.zip; do unzip -qo $z -d $DD; done
pip install -q opencv-contrib-python-headless OpenEXR opencolorio pillow numpy; cd /opt/ph; python3 $W/../p4v43/src/ph.py; python3 $W/ph_dom.py
cd $W; python3 ../p4v43/src/dl.py; python3 mashiny_skachat.py # нужен список /opt/obj/p.json.gz (object-paths из набора Objaverse)
echo УСТАНОВЛЕНО
