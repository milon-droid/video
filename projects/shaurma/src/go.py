"""python3 go.py <план,план> [--w 360] [--spp 16] [--out папка] [--th 2]"""
import sys, os, argparse; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib as L, people, scena as S_, importlib, time
for m in ('shots2', 'shots3'):
    try: importlib.import_module(m); S_.SH.update({k[5:]: v for k, v in vars(sys.modules[m]).items() if k.startswith('shot_')})
    except ModuleNotFoundError as e: print(e)
a = argparse.ArgumentParser(); a.add_argument('n'); a.add_argument('--w', type=int, default=360); a.add_argument('--spp', type=int, default=14); a.add_argument('--out', default=L.LIB + '/r'); a.add_argument('--th', type=int, default=2); a = a.parse_args(); os.makedirs(a.out, exist_ok=True)
for n in a.n.split(','): t = time.time(); people.CH.clear(); L.MS.clear(); S_.SH[n](); L.render(f'{a.out}/{n}.png', a.w, a.w * 16 // 9, a.spp, .0, th=a.th); print(n, round(time.time() - t), 'с', flush=True)
