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
G = 'https://raw.githubusercontent.com/mexbeyn42/HCaN/f7608bcf3b73c30b8ec6cb19596e54a9808f63c2/rontgen/magaza/forum/gorsel/'
def afis(ad): return f'[CENTER][IMG]{G}{ad}.jpg[/IMG][/CENTER]\n'
def kapak(ad, baslik, soz, maddeler): return afis(ad) + f'[CENTER][SIZE=7][B]{baslik}[/B][/SIZE]\n[SIZE=5]{soz}[/SIZE]\n\n' + '\n'.join(f'{s} [B]{a}[/B] {b}' for s, a, b in maddeler) + '[/CENTER]\n\n'
ORTAK = [('🔍', '12 donanım testi:', 'ekrandan şarj girişine kadar'), ('🔋', 'Pil sağlığı:', 'tahmin, döngü ve anlık watt'), ('🤝', 'İkinci el kontrolü:', 'puan ve paylaşılabilir rapor'), ('📈', 'Canlı izleme:', 'çekirdekler, RAM, ağ ve ısı'), ('🧹', 'Sistem temizliği:', 'root gerekmeden'), ('🌙', 'Aydınlık ve karanlık tema', '')]
KAPAK = {
    'testter': kapak('testter-1-kapak', 'TestTer', 'Telefonunuzun içini görün. Android 7 ve üstü, ücretsiz.', ORTAK),
    'testter-premium': kapak('premium-1-kapak', 'TestTer Premium', 'Bütün özellikler açık. Reklam yok, internet izni yok.', ORTAK + [('📄', 'PDF rapor:', 'cihaz dökümü ve ikinci el raporu')]),
    'bilgin': kapak('bilgin-1-kapak', 'Bilgin', '4. sınıfın bütün dersleri tek yerde.', [('📚', 'Konu anlatımı', 've sesli okuma'), ('✏️', 'Testler', 've denemeler'), ('🎲', 'Oyunlar:', 'tek başına veya arkadaşlarla'), ('🗺️', 'Haritalar,', 'sözlük ve kitaplar')]),
}
AFIS = {'Donanım testleri': 'testter-2-testler', 'İkinci el telefon kontrolü': 'testter-3-ikinciel', 'Canlı izleme': 'testter-4-izleme', 'Görünüm, dil ve pil kullanımı': 'testter-5-karanlik'}
def susle(ad, x):
    for b, g in AFIS.items(): x = x.replace(f'[HEADING=2]{b}[/HEADING]\n', f'[HEADING=2]{b}[/HEADING]\n{afis(g)}\n')
    son = '\n[CENTER][SIZE=5][B]Denediniz mi?[/B][/SIZE]\nSonucunuzu, sorunuzu veya önerinizi bu konunun altına yazın.[/CENTER]\n'
    return KAPAK[ad] + x + son
SINIR = 9500  # XenForo'nun olağan mesaj sınırı 10.000 karakterdir; uzun konu ikinci mesaja taşar.
def bol(x):
    l, s = [], ''
    for b in re.split(r'(?=\[HEADING=2\])', x):
        if s and len(s) + len(b) > SINIR: l.append(s); s = ''
        s += b
    return l + [s]
for ad, dosya, m in (('testter', K, True), ('testter-premium', K, False), ('bilgin', B + '/bilgin.txt', True)):
    for i, x in enumerate(bol(susle(ad, bb(open(dosya).read(), m))), 1): open(f'{B}/{ad}-{i}.mesaj.txt', 'w').write(x.strip() + '\n')
