"""3D-планы «Хогвартс-экспресса». Помощники, люди, небо и трава — из «Побега». Проба: bash src/l.sh …"""
_ek = os.path.dirname(os.path.abspath(os.environ['SHOTS'])); os.environ['SHOTS'] = _ek + '/../../pobeg/src/scen.py'; exec(open(os.environ['SHOTS']).read()); os.environ['SHOTS'] = _ek + '/scen.py'; SH.clear()
exec(open(_ek + '/poezd.py').read())
exec(open(_ek + '/lyudi_ek.py').read())
exec(open(_ek + '/doroga.py').read())
exec(open(_ek + '/gory.py').read())
exec(open(_ek + '/vokzal.py').read())
exec(open(_ek + '/detali.py').read())
exec(open(_my + '/stol.py').read().split('@shot')[0]) if 'stol_' not in globals() else None
exec(open(_ek + '/novoe.py').read())
exec(open(_ek + '/novoe2.py').read())
exec(open(_ek + '/stancia.py').read())
exec(open(_ek + '/melkie.py').read())
exec(open(_ek + '/kupe.py').read())
def day(k=.7, az=-150, el=34): sky('kloofendal_48d_partly_cloudy_puresky', k, 75, 5); sun(az, el, 8.5, (1, .84, .62))      # солнце сильнее неба: иначе серо
exec(open(_ek + '/novoe3.py').read())
exec(open(_ek + '/novoe4.py').read())
