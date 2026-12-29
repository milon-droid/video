from shots2 import *
import people
AN = [(x, None) for x in ('av_Eugenia', 'jay', 'victoria', 'phil', 'rex', 'snow', 'rain', 'ellie', 'victoria')]; EM = [(x, None) for x in ('em1', 'em2', 'em3')]
MH = [('mh_' + x, None) for x in ('ded', 'teta', 'muzh', 'apa', 'hud', 'devka')]; AV = [('av_' + x, None) for x in ('LilShark', 'WeirdCat', 'LordPiggington', 'CoolTiger', 'UrbanTV', 'PossumEnjoyer')]
def cmp_(cast, st=None, o=(0,)):
    people.CAST[:] = cast; people.STYLE = st; people.LH.clear(); world(); kiosk(); grill(); spit(spin=.1); L.camera((0, -3.9, 1.72), (0, 0, 1.62), 46, 6, 3.0); people.heads_on()
    if st == 'clay': clay_all()
def clay_all():                                              # пластилин: вмятины от пальцев в форме + матовый жирный блеск на всём
    import numpy as np; done = set(); seen = set(); rng = np.random.default_rng(4); K = rng.normal(size=(9, 3)); K /= np.linalg.norm(K, axis=1)[:, None]; PH = rng.uniform(0, 6.28, 9)
    def trees(t, out):
        if t in out: return out
        out.append(t); [trees(x.node_tree, out) for x in t.nodes if x.type == 'GROUP' and x.node_tree]; return out
    for o in list(L.sc.objects):
        if o.type != 'MESH' or not any(k in o.name.lower() for k in ('jacket', 'head', 'body', 'hair', 'hat', 'marilu', 'eyebrow', 'scrunchy')): continue
        d = o.data; sc = o.matrix_world.to_scale()[0] or 1
        if d not in seen:                                    # один раз на общий меш: копии остаются копиями, память не растёт
            seen.add(d); n = len(d.vertices); jk = o.name[:6] == 'jacket'; A = .42 if jk else .24; co = np.empty(n * 3, 'f'); no = np.empty(n * 3, 'f'); d.vertices.foreach_get('co', co); d.vertices.foreach_get('normal', no); co = co.reshape(-1, 3); w = co * sc; f = np.zeros(n)
            for j in range(9): q = 6.28 / (.15 if j < 5 else .05); f += (.0085 if j < 5 else .0028) * -np.abs(np.sin(w @ K[j] * q * .5 + PH[j] + 1.3 * np.sin(w @ K[(j + 3) % 9] * q * .4)))
            co += no.reshape(-1, 3) * ((f * A + (.008 if jk else .0105)) / sc)[:, None].astype('f'); d.vertices.foreach_set('co', co.ravel()); d.update()
        for m in o.data.materials:
            if not m or not m.use_nodes or m in done: continue
            done.add(m)
            for t in trees(m.node_tree, []):
                for B in [x for x in t.nodes if x.type == 'BSDF_PRINCIPLED']:
                    for k, v in (('Roughness', .58), ('Coat Weight', 0), ('Sheen Weight', 0), ('Subsurface Weight', .08), ('Specular IOR Level', .45)): [t.links.remove(l) for l in list(B.inputs[k].links)]; B.inputs[k].default_value = v
def shot_f_anim(): cmp_(AN)
def shot_f_real(): cmp_(MH)
def shot_f_zveri(): cmp_(AV)
def shot_f_clay(): cmp_(AN, 'clay')
def shot_f_emoji(): cmp_(EM)

def upor(cast, st=None):                                     # три лица в упор
    people.CAST[:] = cast; people.STYLE = None; people.LH.clear(); world(); kiosk(); grill(); L.camera((0, -2.9, .72), (0, 0, .60), 62, 7, 2.65)
    for j, (x, y, r) in enumerate([(0, 0, -.05), (-.56, .22, .30), (.56, .22, -.30), (-.28, .75, .1), (.32, .75, -.1)]): q = people.person(None, j + 1, col=(0, 3, 2, 5, 4)[j]) if 0 else people.person(None, [3, 1, 4, 2, 6][j]); q.location = (x, y, 0 if j < 3 else .32); q.rotation_euler = (0, 0, r)
    people.heads_on(); st == 'clay' and clay_all()
def shot_u_anim(): upor([(x, None) for x in ('phil', 'av_Eugenia', 'victoria', 'rex', 'ellie')])
def shot_u_real(): upor([('mh_' + x, None) for x in ('ded', 'hud', 'devka', 'muzh', 'teta')])
def shot_u_zveri(): upor([('av_' + x, None) for x in ('LordPiggington', 'WeirdCat', 'LilShark', 'UrbanTV', 'CoolTiger')])
def shot_u_clay(): upor([(x, None) for x in ('phil', 'av_Eugenia', 'victoria', 'rex', 'ellie')], 'clay')
def shot_u_emoji(): upor([(x, None) for x in ('em1', 'em2', 'em3', 'em2', 'em1')])
