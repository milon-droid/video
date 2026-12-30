"""Общий темп голоса, чтобы ролик вышел ≈ 1:59: печатает atempo (не быстрее 1.06 и не медленнее .97)"""
import glob, wave, os
H = os.path.dirname(os.path.abspath(__file__)); d = sum((lambda w: w.getnframes() / w.getframerate())(wave.open(f)) for f in glob.glob(H + '/../assets/vo/v5/[a-z][0-9].wav')); from lines import L
print(round(min(1.06, max(.97, d / (118.6 - 1.3 - .3 * (len(L) - 7) - 1.99))), 3))
