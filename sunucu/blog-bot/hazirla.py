#!/usr/bin/env python3
"""Blog botu zip'i: eklenti + forum botuyla ortak kapak çizici (tek kaynaktan). Kullanım: hazirla.py <cikti.zip>"""
import pathlib, sys, zipfile
B = pathlib.Path(__file__).resolve().parent; F = B.parent / 'forum-eklentileri/TekBilgin/Bot'; A = 'tekbilgin-blog-botu/'
g = (F / 'Gorsel.php').read_text()
for e, y in (('namespace TekBilgin\\Bot;', "defined( 'ABSPATH' ) || exit;"), ('class Gorsel', 'class TKBB_Gorsel'), ('\\XF\\Util\\File::getTempFile()', "tempnam( get_temp_dir(), 'tkbb' )"), ("__DIR__ . '/varlik/", "__DIR__ . '/")):
    assert e in g, e
    g = g.replace(e, y)
with zipfile.ZipFile(sys.argv[1], 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted((B / 'tekbilgin-blog-botu').glob('*.php')): z.write(f, A + f.name)
    z.writestr(A + 'varlik/gorsel.php', g)
    for f in sorted((F / 'varlik').rglob('*')):
        if f.is_file(): z.write(f, A + 'varlik/' + str(f.relative_to(F / 'varlik')))
