"""Темп казахского голоса под русский хронометраж (просьба автора 29.12): python3 tempo_kz.py <папка с исходным голосом> [коэфф.]"""
import glob, json, os, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); I = sys.argv[1]; K = float(sys.argv[2]) if len(sys.argv) > 2 else 1.1254; O = H + '/../assets/vo/kz'
for f in glob.glob(I + '/*.wav'): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', f'atempo={K}', '-ar', subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=sample_rate', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip(), '-c:a', 'pcm_s16le', f'{O}/{os.path.basename(f)}'], check=True)
w = json.load(open(I + '/words.json')); json.dump({k: [round(x / K, 3) for x in v] for k, v in w.items()}, open(O + '/words.json', 'w'), ensure_ascii=False)
