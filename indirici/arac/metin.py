#!/usr/bin/env python3
"""Tek kaynak: app/src/main/assets/*.md. Siteye konacak yasal sayfaları ve forum konusunu üretir."""
import html, pathlib, re
K = pathlib.Path(__file__).resolve().parent.parent
A = K / 'app/src/main/assets'

def satirlar(ad):
    return [s.strip() for s in (A / f'{ad}.md').read_text().split('\n') if s.strip()]

def yaz_html(s):
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', html.escape(s, quote=False))
    return re.sub(r'\[(.+?)\]\((.+?)\)', r'<a href="\2">\1</a>', s)

def sayfa(ad):
    f = K / f'site/indirici/{ad}/index.html'
    o, liste = [], False
    for n, s in enumerate(satirlar(ad)):
        if s.startswith('- ') != liste:
            liste = not liste
            o.append('<ul>' if liste else '</ul>')
        if s.startswith('- '): o.append(f'<li>{yaz_html(s[2:])}</li>')
        elif s.startswith('## '): o.append(f'<h2>{yaz_html(s[3:])}</h2>')
        elif s.startswith('# '): o.append(f'<h1>{yaz_html(s[2:])}</h1>')
        else: o.append(f'<p{" class=" + chr(34) + "t" + chr(34) if n == 1 else ""}>{yaz_html(s)}</p>')
    if liste: o.append('</ul>')
    t = f.read_text()
    f.write_text(t[:t.index('</header>') + 9] + '\n' + '\n'.join(o) + '\n' + t[t.index('<footer>'):])

def konu():
    """%1%…%6%: magaza/ekran/1.png…6.png ek olarak yüklenince [ATTACH=full] numarası gelir."""
    resim = {'İlk indirme: paylaşarak': 2, 'Bağlantı yapıştırarak indirme': 1, 'İndirilen dosyalar': 3, 'Ayarlar': 4, 'Ücretsiz ve Premium arasındaki fark': 5, 'İndirmeyi durdurma ve yeniden deneme': 6}
    o, liste, bekleyen = [], None, None
    def kapat():
        nonlocal liste
        if liste: o.append('[/LIST]'); liste = None
    def resimle():
        nonlocal bekleyen
        if bekleyen: kapat(); o.append(f'\n%{bekleyen}%'); bekleyen = None
    for s in satirlar('tanitim'):
        if s.startswith('{p}'): continue
        if s[:3] in ('{m}', '{f}'): s = s[3:]
        s = s.replace('{ad}', 'İndirici')
        s = re.sub(r'\*\*(.+?)\*\*', r'[B]\1[/B]', s)
        s = re.sub(r'\[([^\[\]]+)\]\(mailto:(.+?)\)', r'[EMAIL]\2[/EMAIL]', s)
        s = re.sub(r'\[([^\[\]]+)\]\((.+?)\)', r"[URL='\2']\1[/URL]", s)
        if s.startswith('#'):
            resimle(); kapat()
            b = s.lstrip('# ')
            o.append(f'\n[HEADING=2]{b}[/HEADING]')
            bekleyen = resim.get(b)
            continue
        m = re.match(r'(- |\d+\. )(.*)', s)
        tur = m and ('[LIST]' if m[1] == '- ' else '[LIST=1]')
        if tur != liste:
            kapat()
            if tur: o.append(tur); liste = tur
        o.append(f'[*]{m[2]}' if m else s + '\n')
    resimle(); kapat()
    (K / 'magaza/forum').mkdir(parents=True, exist_ok=True)
    (K / 'magaza/forum/konu.txt').write_text('\n'.join(o).strip().replace('\n\n\n', '\n\n') + '\n')

for a in ('gizlilik', 'kosullar', 'lisanslar'): sayfa(a)
konu()
