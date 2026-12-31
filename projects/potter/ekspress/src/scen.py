"""3D-планы «Хогвартс-экспресса». Помощники, люди, небо и трава — из «Побега». Проба: bash src/l.sh …"""
_ek = os.path.dirname(os.path.abspath(os.environ['SHOTS'])); os.environ['SHOTS'] = _ek + '/../../pobeg/src/scen.py'; exec(open(os.environ['SHOTS']).read()); os.environ['SHOTS'] = _ek + '/scen.py'; SH.clear()
exec(open(_ek + '/poezd.py').read())
exec(open(_ek + '/doroga.py').read())
exec(open(_ek + '/vokzal.py').read())
exec(open(_ek + '/detali.py').read())
