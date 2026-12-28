"""Модель Смитсоновского музея сжата Draco: распаковать в npz + картинку цвета"""
import json, struct, sys, numpy as np, DracoPy
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]
bv = lambda i: B[j['bufferViews'][i].get('byteOffset', 0):][:j['bufferViews'][i]['byteLength']]
p = j['meshes'][0]['primitives'][0]; e = p['extensions']['KHR_draco_mesh_compression']; m = DracoPy.decode(bv(e['bufferView']))
print(j['nodes'], len(j['meshes']), m.points.shape, None if m.tex_coord is None else m.tex_coord.shape)
np.savez(sys.argv[2] + '.npz', v=m.points, f=m.faces, uv=m.tex_coord)
i = j['materials'][0]['pbrMetallicRoughness'].get('baseColorTexture'); open(sys.argv[2] + '.jpg', 'wb').write(bv(j['images'][j['textures'][i['index']]['source']]['bufferView'])) if i else None
