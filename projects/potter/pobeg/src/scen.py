"""Планы «Побега». SHOTS=scen.py; шапка как у «Химэдзи»: люди и небо из Гайара, модели и помощники из mesto.py. Проба: himeji/src/t.sh → свой t.sh"""
_my = os.path.dirname(os.path.abspath(os.environ['SHOTS'])); _pr = _my + '/../../..'; _ga = _pr + '/gaillard/src'; _hi = _pr + '/himeji/src'
os.environ['SHOTS'] = _ga + '/shots3.py'; exec(open(_ga + '/shots3.py').read()); os.environ['SHOTS'] = _my + '/scen.py'
exec(open(_hi + '/tenshu.py').read()); exec(open(_hi + '/mesto.py').read()); exec(open(_hi + '/lyudi2.py').read()); SH.clear()
polar = lambda a, r, z, c=(0, 0): (c[0] + r * math.cos(a), c[1] + r * math.sin(a), z)
exec(open(_my + '/intro.py').read())
exec(open(_my + '/more.py').read()); NEBO = 'overcast_soil_puresky'
exec(open(_my + '/plany.py').read())
exec(open(_my + '/plany2.py').read())
exec(open(_my + '/plany3.py').read())
exec(open(_my + '/pustosh.py').read())
exec(open(_my + '/plany4.py').read())
exec(open(_my + '/stol.py').read())
exec(open(_my + '/plany5.py').read())
exec(open(_my + '/plany6.py').read())
exec(open(_my + '/plany7.py').read())
exec(open(_my + '/../../ekspress/src/lyudi_ek.py').read())
_M0 = Man; SRED = [0]                                                                # каменщики XIX века: рубаха и кепка вместо средневековых плащей; Анку остаётся в капюшоне
def Man(kind='robe', x=0, y=0, z=0, rz=0, tint=0, sc_=1., **p):
    if kind in ('robe', 'muzh', 'peas', 'star') and not SRED[0]: kind, tint = RAB[(tint if isinstance(tint, int) else int(abs(x) * 7)) % len(RAB)]
    b_ = set(bpy.data.materials.keys()); m_ = _M0(kind, x, y, z, rz, tint, sc_, **p)
    for n_ in set(bpy.data.materials.keys()) - b_:                                    # ткань матовая, а не «кожаная»
        M__ = bpy.data.materials[n_]
        if n_.startswith('lambert3'):                                                  # рубаха однотонная, льняная (у модели — гавайские цветы)
            T_ = M__.node_tree; mu = next((q for q in T_.nodes if q.type == 'VECT_MATH' and q.outputs[0].is_linked and q.outputs[0].links[0].to_socket.name == 'Base Color'), None)
            if not mu: continue
            r_ = T_.nodes.new('ShaderNodeValToRGB'); r_.color_ramp.elements[0].position = .22; r_.color_ramp.elements[0].color = (.085, .078, .07, 1); r_.color_ramp.elements[1].position = .32; r_.color_ramp.elements[1].color = (.62, .56, .47, 1); T_.links.new(mu.inputs[0].links[0].from_socket, r_.inputs[0]); T_.links.new(r_.outputs[0], mu.inputs[0])
        for q in (M__.node_tree.nodes if M__.use_nodes else ()):
            if q.type == 'BSDF_PRINCIPLED':
                [M__.node_tree.links.remove(l) for l in list(q.inputs['Roughness'].links)]; q.inputs['Roughness'].default_value = .92; q.inputs['Specular IOR Level'].default_value = .12
    return m_
RAB = [('luis_k', c) for c in ((.62, .55, .45), (.20, .19, .19), (.42, .46, .55), (.26, .20, .15), (.50, .38, .28), (.30, .33, .27))]
def _plash(k):                                                                      # Анку и великан — в плащах, не в кепках
    f_ = SH[k]
    def g_():
        SRED[0] = 1
        try: return f_()
        finally: SRED[0] = 0
    SH[k] = g_
for k_ in ('t5', 'g2', 'g3b'): _plash(k_)
