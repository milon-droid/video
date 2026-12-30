"""lines.py → assets/vo/lines.json для tools/vo-qwen.py. SAY — реплики, где читать надо не как написано."""
import json, os, re
from lines import L, SAY, STAR
H = os.path.dirname(os.path.abspath(__file__)); d = json.load(open(H + '/../../../himeji/assets/vo/lines.json'))
R = [('1845', 'тысяча восемьсот с+орок пятом'), ('1907', 'тысяча девятьсот седьм+ом'), ('1796 год', 'Тысяча семьсот девян+осто шестой год'), ('1875 год', 'Тысяча восемьсот с+емьдесят пятый год'), ('1910', 'тысяча девятьсот десятом')]
R += [('Гарри Поттера', 'Г+арри П+оттера'), ('Стройкино', 'Стр+ойкино'), ('в окна', 'в +окна'), ('Дартмура', 'Д+артмура'), ('Кэджвит', 'К+эджвит'), ('из скалы', 'из скал+ы'), ('Тевеннек', 'Тевенн+ек'), ('Седюизан', 'Седюиз+ан'), ('тысяча восемьсот', 'т+ысяча восемьс+от')]
def say(i, s):
    s = SAY.get(i, s)
    for a, b in R: s = s.replace(a, b)
    return s
json.dump({'roles': d['roles'], 'lines': [{'id': i, 'role': 'n', 'text': s, 'say': say(i, s)} for i, s in L if i not in STAR]}, open(H + '/../assets/vo/lines.json', 'w'), ensure_ascii=False, indent=0)
