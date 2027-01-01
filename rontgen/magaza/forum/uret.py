#!/usr/bin/env python3
"""Forum (XenForo) konularını üretir: python3 magaza/forum/uret.py
Kaynak: app/src/main/assets/rehber-tr.txt (uygulamadaki rehberle aynı) ve bilgin.txt."""
import os, re
B = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(B, '../../app/src/main/assets/rehber-tr.txt')
def bb(metin, m):
    cik, acik = [], None
    def kapa():
        nonlocal acik
        if acik: cik.append('[/LIST]')
        acik = None
    def kalin(x):
        i = x.find(': ')
        return x if i < 0 else f'[B]{x[:i] if x[:i].endswith("?") else x[:i + 1]}[/B]{x[i + 1:]}'
    for h in metin.split('\n'):
        if not h.strip() or h.startswith('{p}' if m else '{m}') or h.startswith('> '): continue
        h = re.sub(r'^\{[mp]\}', '', h); h = re.sub(r'\{m:([^|}]*)\|p:([^}]*)\}', r'\1' if m else r'\2', h)
        tur = '-' if h.startswith('- ') else '1' if re.match(r'\d+\. ', h) else ''
        if tur != (acik or ''):
            kapa()
            if tur: cik.append('[LIST]' if tur == '-' else '[LIST=1]'); acik = tur
        if h.startswith('# '): cik.append(f'\n[HEADING=2]{h[2:].split("|")[0]}[/HEADING]')
        elif tur == '-': cik.append('[*]' + kalin(h[2:]))
        elif tur == '1': cik.append('[*]' + h.split('. ', 1)[1])
        else: cik.append(h + '\n')
    kapa(); return '\n'.join(cik).strip() + '\n'
SINIR = 9500  # XenForo'nun olağan mesaj sınırı 10.000 karakterdir; uzun konu ikinci mesaja taşar.
def bol(x):
    l, s = [], ''
    for b in re.split(r'(?=\[HEADING=2\])', x):
        if s and len(s) + len(b) > SINIR: l.append(s); s = ''
        s += b
    return l + [s]
for ad, dosya, m in (('testter', K, True), ('testter-premium', K, False), ('bilgin', B + '/bilgin.txt', True)):
    for i, x in enumerate(bol(bb(open(dosya).read(), m)), 1): open(f'{B}/{ad}-{i}.mesaj.txt', 'w').write(x.strip() + '\n')
