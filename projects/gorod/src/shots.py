"""«Свой город», серия 1. Сцены башни берутся из projects/bashnya, мир вокруг — настоящий Бир-Тавиль (pustynya.py). SHOTS=.../gorod/src/shots.py film.py <план> …"""
G_ = os.path.dirname(os.path.abspath(os.environ['SHOTS'])); os.environ['SHOTS'] = G_ + '/../../bashnya/src/shots.py'
exec(open(os.environ['SHOTS']).read())
BSRC = HERE; HERE = G_
for _f in ('pustynya', 'mir', 'plan_goroda', 'gorodok', 'oazis', 'krazha', 'stroyka', 'igl', 'more', 'nov3'):
    if os.path.exists(f'{G_}/{_f}.py'): exec(open(f'{G_}/{_f}.py').read())
if os.environ.get('IKON'): exec(open(BSRC + '/ikon3d.py').read()); exec(open(HERE + '/ikon_g.py').read()); exec(open(HERE + '/ikon_v3.py').read())
