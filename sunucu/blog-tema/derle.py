#!/usr/bin/env python3
"""Temanın varlik/ klasörünü üretir: kaynak/*.css sıkıştırılır, kisisel/on.js ikiye ayrılır.
bas.js  sayfa çizilmeden gereken bölüm (ölçü, görünüm, tb3), sayfanın içine yazılır.
son.js  geri kalanı (yan menü düğmeleri, yenileme, açılış ekranı, kurulum), ayrı dosyadır ve tarayıcıda kalır."""
import re, hashlib, pathlib
B = pathlib.Path(__file__).resolve().parent; V = B/'tekbilgin/varlik'; K = B/'kaynak'; KS = B.parent/'kisisel'
def css(m):
    m = re.sub(r'/\*.*?\*/', '', m, flags=re.S); m = re.sub(r'\s+', ' ', m)
    m = re.sub(r'\s*([{};,>])\s*', r'\1', m); m = re.sub(r':\s+(?=[^{}]*[;}])', ':', m)
    return m.replace(';}', '}').strip()
for f in K.glob('*.css'): (V/f.name).write_text(css(f.read_text()))
s = (KS/'on.js').read_text().replace('__S__', hashlib.sha256((KS/'kisisel.js').read_bytes()).hexdigest()[:8]).replace('__G__', hashlib.sha256((KS/'gun.js').read_bytes()).hexdigest()[:8]).replace('.alven-mobile-menu', '.tb-menu')
l = s.split('\n')
def yer(b): return next(i for i, x in enumerate(l) if x.startswith(b))
olcu = l[:yer('(function(){var h=document.documentElement,A=h')]
kisi0 = yer('(function(){var h=document.documentElement,X='); tb3 = yer('(function(){var L=[],A,O=')
bas = olcu + l[kisi0:tb3+1]; son = l[len(olcu):kisi0] + l[tb3+1:]
kapa = lambda x: re.sub(r'^/\*.*?\*/$', '', '\n'.join(x), flags=re.M)
(V/'bas.js').write_text(re.sub(r'\n+', '\n', kapa(bas)).strip()); (V/'son.js').write_text(re.sub(r'\n+', '\n', kapa(son)).strip())
(V/'tema.js').write_text(re.sub(r'\n+', '\n', re.sub(r'^\s*/\*.*?\*/\s*$', '', (K/'tema.js').read_text(), flags=re.M)).strip())
for f in sorted(V.iterdir()): print(f.name, f.stat().st_size)
