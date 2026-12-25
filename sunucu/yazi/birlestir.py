"""Türkçe metinde iki dosya (latin + latin-ext) yerine tek dosya: latin alt kümesine ĞğİŞş₺ eklenir.
Kullanım: python3 birlestir.py  -> poppins-400-tr.woff2, poppins-700-tr.woff2 (gerekir: pip install fonttools brotli)
"""
import os, tempfile
from fontTools import merge, subset
from fontTools.ttLib import TTFont

K = os.path.dirname(os.path.abspath(__file__)); HARF = 'ĞğİŞş₺'
for kalin in (400, 700):
    with tempfile.TemporaryDirectory() as g:
        ek = TTFont(f'{K}/poppins-{kalin}-latin-ext.woff2'); ek.flavor = None
        o = subset.Options(layout_features=[], notdef_outline=True, hinting=False)
        s = subset.Subsetter(o); s.populate(text=HARF); s.subset(ek); ek.save(f'{g}/ek.ttf')
        asil = TTFont(f'{K}/poppins-{kalin}-latin.woff2'); asil.flavor = None; asil.save(f'{g}/asil.ttf')
        yeni = merge.Merger().merge([f'{g}/asil.ttf', f'{g}/ek.ttf'])
        for t in ('head', 'hhea', 'OS/2'):  # satır yüksekliği asıl dosyayla aynı kalmalı
            for alan in {'head': ('yMax', 'yMin'), 'hhea': ('ascent', 'descent', 'lineGap'), 'OS/2': ('usWinAscent', 'usWinDescent', 'sTypoAscender', 'sTypoDescender', 'sTypoLineGap', 'fsSelection', 'usWeightClass')}[t]:
                setattr(yeni[t], alan, getattr(TTFont(f'{g}/asil.ttf')[t], alan))
        yeni.flavor = 'woff2'; yeni.save(f'{K}/poppins-{kalin}-tr.woff2')
        c = yeni.getBestCmap(); assert all(ord(h) in c for h in HARF + 'ıçöüÇÖÜâî')
        print(kalin, os.path.getsize(f'{K}/poppins-{kalin}-tr.woff2'))
