#!/usr/bin/env python3
"""Model kodu -> pazar adı listesini üretir (assets/cihaz/00..3f).
Kaynak: https://storage.googleapis.com/play_public/supported_devices.csv
Kullanım: python3 arac/cihaz.py supported_devices.csv"""
import collections, csv, os, re, sys, zlib
hedef = os.path.join(os.path.dirname(__file__), '../app/src/main/assets/cihaz')
m = collections.defaultdict(dict)
for x in csv.reader(open(sys.argv[1], encoding='utf-16')):
    if len(x) < 4 or x[3] == 'Model': continue
    ad, aygit, model = (re.sub(r'\s+', ' ', a).strip() for a in x[1:4])
    if not ad or not model or ad.lower() == model.lower() or '\\' in ad + model: continue
    m[model.lower()].setdefault(ad, aygit.lower())
parca = collections.defaultdict(list)
for model, adlar in m.items():
    ilk = {a.lower() for a in adlar}
    # Aynı kodu birden çok cihaz kullanıyorsa aygıt adıyla ayrılır.
    for ad, aygit in (list(adlar.items())[:1] if len(ilk) == 1 else adlar.items()):
        parca[zlib.crc32(model.encode()) % 64].append(f"{model}{'' if len(ilk) == 1 else '|' + aygit}\t{ad}")
os.makedirs(hedef, exist_ok=True)
for i in range(64): open(f'{hedef}/{i:02x}', 'w', encoding='utf-8').write('\n'.join(sorted(parca[i])) + '\n')
print(sum(map(len, parca.values())), 'ad')
