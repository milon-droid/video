import json, os
from lines import L
H = os.path.dirname(os.path.abspath(__file__)); Y = json.load(open(H + '/../../yurta/assets/vo/lines.json'))
Y['roles']['n']['ref_wav'] = os.path.abspath(H + '/../../yurta/assets/vo/ref/n.wav'); Y['roles']['n']['ref'] = open(H + '/../../yurta/assets/vo/ref/n.txt').read().strip()
json.dump(dict(roles=Y['roles'], lines=[dict(id=i, role='n', text=s, **({'say': p} if p else {})) for i, s, p in L]), open(H + '/../assets/vo/lines.json', 'w'), ensure_ascii=False, indent=1)
