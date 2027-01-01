"""«Свой город», серия 1. Сцены башни берутся из projects/bashnya, мир вокруг — настоящий Бир-Тавиль (pustynya.py). SHOTS=.../gorod/src/shots.py film.py <план> …"""
G_ = os.path.dirname(os.path.abspath(os.environ['SHOTS'])); os.environ['SHOTS'] = G_ + '/../../bashnya/src/shots.py'
exec(open(os.environ['SHOTS']).read())
HERE = G_
for _f in ('pustynya', 'mir', 'gorodok', 'krazha'):
    if os.path.exists(f'{G_}/{_f}.py'): exec(open(f'{G_}/{_f}.py').read())
