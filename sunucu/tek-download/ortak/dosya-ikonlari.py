#!/usr/bin/env python3
"""Dosya simgeleri: ikon.svg içindeki d-* simgelerini ve Tur.php'deki listeyi yeniler, önizleme sayfası yazar. Kullanım: python3 dosya-ikonlari.py [önizleme.html]
Simge vektördür (her ekranda net). Sayfa (d-sayfa) ortaktır, işaretler 24x24 kutuda çizilir, renk karttan gelir (currentColor), her türün rengi ayrıdır; sağ alttaki aşağı ok d-sayfa'dadır, sol üstteki uzantı etiketi HTML'dir."""
import os, re, sys
B = os.path.dirname(os.path.abspath(__file__)) + '/'
D = 'fill="currentColor" stroke="none"'
I = {  # işaretler
 'zip': f'<path {D} d="M2 9h3v3H2zM8 9h3v3H8zM14 9h3v3h-3zM5 12h3v3H5zM11 12h3v3h-3zM17 12h3v3h-3zM20 9h2v3h-2z"/>',
 'rar': '<path d="M4 4h16v5H4zM4 9.500h16v5H4zM4 15h16v5H4z"/><path d="M10 4v16M14 4v16" /><path d="M9 10.500h6v3H9z" fill="currentColor"/>',
 '7z': '<path d="M3 4.500h7.500L6 19.500M13.500 10H21l-7.500 9.500H21" stroke-width="2.600"/>',
 'tar': '<path d="M3 5h18v5H3zM4.500 10v10h15V10M9.500 14h5"/>',
 'gz': '<path d="M12 2v5M9.500 4.700 12 7.200l2.500-2.500M12 22v-5M9.500 19.300 12 16.800l2.500 2.500M4 10h16v4H4z"/>',
 'apk': f'<path {D} fill-rule="evenodd" d="M2.500 18.500a9.500 9.500 0 0 1 19 0zM9 14.600a1.200 1.200 0 1 0-2.400 0 1.200 1.200 0 0 0 2.400 0zM17.400 14.600a1.200 1.200 0 1 0-2.400 0 1.200 1.200 0 0 0 2.400 0z"/><path d="m6.200 5.500 2.300 4M17.800 5.500l-2.300 4"/>',
 'xapk': f'<path {D} fill-rule="evenodd" d="M5 13.500a7 7 0 0 1 14 0zM10 10.700a.9.9 0 1 0-1.800 0 .9.9 0 0 0 1.800 0zM15.800 10.700a.9.9 0 1 0-1.800 0 .9.9 0 0 0 1.800 0z"/><path d="M8 3.500 9.500 6.500M16 3.500l-1.500 3M4 17h16M6 20.500h12"/>',
 'exe': f'<path {D} d="M3 5.600 11 4.500v7H3zM12.200 4.300 21 3v8.500h-8.800zM3 12.700h8v7l-8-1.100zM12.200 12.700H21V21l-8.800-1.200z"/>',
 'msi': '<path d="M3 4h18v12H3zM9 20h6M12 7v5.500M9.500 10.300l2.500 2.500 2.500-2.500"/>',
 'terminal': '<path d="M2.500 4h19v16h-19zM6.500 9l3.500 3-3.500 3M12.500 15.500h5"/>',
 'dll': '<circle cx="12" cy="12" r="3"/><path d="M12 3v3.500M12 17.500V21M3 12h3.500M17.500 12H21M5.600 5.600l2.500 2.500M15.900 15.900l2.500 2.500M5.600 18.400l2.500-2.500M15.900 8.100l2.500-2.500" stroke-width="2.800"/>',
 'dmg': '<path d="M6 4h12l3 11H3zM3 15h18v5H3zM17 17.500v.1M6.500 17.500h5"/>',
 'paket': '<path d="M12 2.500 3.500 7v10l8.500 4.500 8.500-4.500V7zM3.500 7l8.500 4.500L20.500 7M12 11.500v10M7.800 4.700l8.500 4.600"/>',
 'disk': '<circle cx="12" cy="12" r="9.500"/><circle cx="12" cy="12" r="2.600"/><path d="M12 6a6 6 0 0 1 6 6"/>',
 'bin': '<path d="M4.500 4H8v6.500H4.500zM15 13.500h3.500V20H15zM15 4l2-.6v7M5.500 14l2-.6v7M11.500 3.500v7M11.500 13.500v7"/>',
 'cip': '<path d="M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
 'imza': '<path d="M9 3 7 21M17 3l-2 18M3.500 8.500h17M3 15.500h17"/>',
 'pdf': '<path d="M3.500 19.500c1.500-2.600 11.500-6.300 16.300-5 1.700.5 1.400 2.300-.3 2.300C15 16.800 9.600 8.500 10.800 4.200c.4-1.500 2.200-1.300 2.300.3C13.500 9 8.500 18.500 5.400 20.400c-1.300.8-2.600.3-1.900-.9z"/>',
 'doc': '<path d="m2 6 2.500 9L7 8l2.500 7L12 6" stroke-width="2.400"/><path d="M15.500 7H22M15.500 11H22M15.500 15H22M2 20h20" stroke="#aab4c0"/>',
 'metin': '<path d="M3 5h18M3 10h18M3 15h18M3 20h11"/>',
 'xls': '<path d="M2.500 5h19v14h-19zM2.500 9.700h19M2.500 14.300h19M8.800 5v14M15.200 5v14"/>',
 'csv': '<path d="M3 4h5v4H3zM3 10h5v4H3zM3 16h5v4H3z" fill="currentColor"/><path d="M12 6h9M12 12h9M12 18h9"/>',
 'ppt': f'<path {D} d="M13 4a8.500 8.500 0 1 1-9.600 9.900L12 12.500z"/><path {D} opacity=".45" d="M10.500 2.500V11l-8 1.500a8.500 8.500 0 0 1 8-10z"/>',
 'md': '<path d="M2 6h20v12H2zM5.500 15V9.500l2.700 3 2.700-3V15M16.500 9.500V15M14.300 12.800l2.200 2.200 2.200-2.200"/>',
 'log': '<path d="M3 5h.1M7 5h14M3 10h.1M7 10h9M3 15h.1M7 15h14M3 20h.1M7 20h7"/>',
 'ayar': '<path d="M3 6h9M18 6h3M3 12h3M12 12h9M3 18h10M19 18h2"/><circle cx="15" cy="6" r="2.500"/><circle cx="9" cy="12" r="2.500"/><circle cx="16" cy="18" r="2.500"/>',
 'nota': f'<path d="M9 17.500V4.500L20 2.500v13"/><ellipse {D} cx="6.300" cy="17.700" rx="3.300" ry="2.800"/><ellipse {D} cx="17.300" cy="15.700" rx="3.300" ry="2.800"/>',
 'dalga': '<path d="M2.500 10v4M6.300 6.500v11M10.100 3v18M13.900 7.500v9M17.700 5v14M21.500 10v4" stroke-width="2.200"/>',
 'mikrofon': '<path d="M9 5.500a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3.500M8.500 21.500h7"/>',
 'video': f'<path {D} fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM9.500 7.500v9l7.500-4.500z"/>',
 'film': '<path d="M3 4h18v16H3zM7.500 4v16M16.500 4v16M3 8h4.500M3 12h18M3 16h4.500M16.500 8H21M16.500 16H21"/>',
 'altyazi': '<path d="M2.500 4.500h19v15h-19zM6 12h4M13 12h5M6 15.500h7M16 15.500h2"/>',
 'png': f'<path {D} d="M4 4h4v4H4zM12 4h4v4h-4zM8 8h4v4H8zM16 8h4v4h-4zM4 12h4v4H4zM12 12h4v4h-4zM8 16h4v4H8zM16 16h4v4h-4z"/>',
 'resim': f'<rect x="2.500" y="4" width="19" height="16" rx="2.500"/><circle cx="8" cy="9.300" r="1.800"/><path {D} d="M4 18.500v-2.300l4.300-3.700 3.400 2.800 4.300-4.800 4 4.300v3.700z"/>',
 'gif': f'<path d="M6.500 3h15v12h-15z"/><path d="M2.500 7v12.500H18"/><path {D} d="M11.800 6v6l5.200-3z"/>',
 'webp': f'<path d="M2.500 5h19v14h-19z"/><path {D} d="M13.500 6.500 8 13h3.500l-1 4.800L16 11h-3.500z"/>',
 'vektor': '<path d="M4.500 17A8.500 8.500 0 0 1 9.500 8M19.500 17a8.500 8.500 0 0 0-5-9M2.500 6.500h7M14.500 6.500h7M9.700 4.500h4.600v4H9.700z"/><circle cx="4.500" cy="19" r="2"/><circle cx="19.500" cy="19" r="2"/>',
 'katman': '<path d="m12 3 10 5-10 5L2 8zM3.500 12.500 12 17l8.500-4.500M3.500 17 12 21.500 20.500 17"/>',
 'ico': '<path d="M3 3h7.500v7.500H3zM13.500 3H21v7.500h-7.500zM3 13.500h7.500V21H3z"/><path d="M17.200 13.500 18.500 16l2.500 1.200-2.500 1.300-1.300 2.500-1.200-2.500-2.500-1.300L16 16z" fill="currentColor"/>',
 'kod': '<path d="m7.500 6.500-5.500 5.500 5.500 5.500M16.500 6.500 22 12l-5.500 5.500M13.700 4l-3.400 16" stroke-width="2.200"/>',
 'web': '<circle cx="12" cy="12" r="9.500"/><path d="M2.500 12h19M12 2.500c5 5.500 5 13.500 0 19-5-5.500-5-13.500 0-19z"/>',
 'css': '<path d="M4 3h16l-1.500 15.500L12 21l-6.500-2.500zM8 7.500h8l-.7 8L12 16.700l-3.300-1.200-.1-1.500M8.500 11.500h7"/>',
 'json': '<path d="M9 3.500C5.500 3.500 6.500 7 6.300 9c-.1 1.700-1 2.700-2.800 3 1.800.3 2.700 1.300 2.800 3 .2 2-.8 5.500 2.700 5.500M15 3.500c3.500 0 2.500 3.500 2.700 5.500.1 1.700 1 2.700 2.800 3-1.800.3-2.700 1.300-2.800 3-.2 2 .8 5.500-2.700 5.500" stroke-width="2.200"/>',
 'py': f'<path d="M8 7.500V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v4.500a2 2 0 0 1-2 2h-4a2 2 0 0 0-2 2V16H5.500a2 2 0 0 1-2-2v-4.500a2 2 0 0 1 2-2H12M16 8h2.500a2 2 0 0 1 2 2v4.500a2 2 0 0 1-2 2H12M16 16.500V19a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-3"/>',
 'java': '<path d="M5 10h12v5.500a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM17 11.500h1.500a2.500 2.500 0 0 1 0 5H17M9 7c-1.500-2 1.500-2.500 0-4.500M13 7c-1.500-2 1.500-2.500 0-4.500M4 22h14"/>',
 'vt': '<ellipse cx="12" cy="5" rx="8.500" ry="2.800"/><path d="M3.500 5v14c0 1.600 3.800 2.800 8.500 2.800s8.500-1.200 8.500-2.800V5M3.500 9.700c0 1.600 3.800 2.800 8.500 2.800s8.500-1.200 8.500-2.800M3.500 14.300c0 1.600 3.800 2.800 8.500 2.800s8.500-1.200 8.500-2.800"/>',
 'yazitipi': '<path d="M2 19 7.500 5 13 19M4 14.500h7"/><circle cx="18" cy="15.300" r="3.500"/><path d="M21.500 11.500V19"/>',
 'kitap': '<path d="M12 6C9.500 4 6 3.500 2.500 4v14.500c3.500-.5 7 0 9.500 2 2.500-2 6-2.500 9.500-2V4C18 3.500 14.500 4 12 6zM12 6v14.500"/>',
 'torrent': '<path d="M4 3v9a8 8 0 0 0 16 0V3h-5v9a3 3 0 0 1-6 0V3zM4 7.500h5M15 7.500h5"/>',
 'yedek': '<path d="M4 12a8.500 8.500 0 1 0 2.500-6L3.500 9M3.500 3.500V9H9M12 7.500V12l3.500 2"/>',
 'gecici': '<path d="M6 2.500h12M6 21.500h12M7.500 2.500c0 5 9 6 9 9.500s-9 4.500-9 9.500M16.500 2.500c0 5-9 6-9 9.500s9 4.500 9 9.500"/>',
 'anahtar': '<circle cx="7.500" cy="16.500" r="4.500"/><path d="M10.800 13.200 20.500 3.500M16 8l3.500 3.500M18.500 5.500l2.500 2.500"/>',
 'posta': '<path d="M2.500 5h19v14h-19zM3 6l9 7 9-7"/>',
 'kup': '<path d="M12 2.500 3.500 7.300v9.400l8.500 4.800 8.500-4.800V7.300zM3.500 7.300 12 12l8.500-4.700M12 12v9.500"/>',
 'dosya': f'<circle {D} cx="5" cy="12" r="2.300"/><circle {D} cx="12" cy="12" r="2.300"/><circle {D} cx="19" cy="12" r="2.300"/>',
}
K, Y, T, M, P, G, O, S, N, C = '#d6202c', '#2e7d32', '#0b7285', '#1a62d6', '#7a3fc0', '#5b6673', '#c2480a', '#9a6200', '#b3246b', '#0a72a8'
L = [  # uzantılar, işaret, renk, açıklama
 ('zip zipx', 'zip', '#f5a300', 'ZIP arşivi'), ('rar', 'rar', '#8e3fd1', 'RAR arşivi'), ('7z', '7z', '#3d4f66', '7-Zip arşivi'), ('tar', 'tar', '#a0522d', 'TAR arşivi'), ('gz tgz xz bz2 lz4 zst br', 'gz', '#c77700', 'Sıkıştırılmış dosya'), ('md5', 'imza', '#7a5c1e', 'TAR.MD5 (Odin) dosyası'), ('sha1 sha256', 'imza', '#6b7a90', 'Doğrulama özeti'),
 ('apk', 'apk', '#22a559', 'Android uygulaması'), ('xapk apks apkm aab', 'xapk', '#0f9d7a', 'Android uygulama paketi'),
 ('exe', 'exe', '#0a84e0', 'Windows programı'), ('msi', 'msi', '#3a5bd9', 'Windows kurulumu'), ('bat cmd ps1', 'terminal', '#27364a', 'Windows komut dosyası'), ('sh', 'terminal', '#2f6f4f', 'Komut dosyası'), ('dll sys lib so inf', 'dll', '#5c6b8a', 'Sistem dosyası'), ('dmg', 'dmg', '#7b8794', 'Mac programı'), ('pkg', 'paket', '#a56a43', 'Mac paketi'), ('deb rpm', 'paket', '#d70a53', 'Linux paketi'), ('appimage', 'paket', '#1295ba', 'Linux programı'), ('ipa', 'paket', '#007aff', 'iPhone uygulaması'),
 ('iso', 'disk', '#5f4bdb', 'Disk imajı'), ('img', 'disk', '#00909e', 'Disk imajı'), ('bin', 'bin', '#0c6e8a', 'BIN dosyası'), ('hex', 'bin', '#b0208f', 'HEX dosyası'), ('elf mbn pac ozip', 'cip', '#138a72', 'Cihaz yazılımı'), ('dat', 'bin', '#66788a', 'Veri dosyası'),
 ('pdf', 'pdf', '#f4122b', 'PDF belgesi'), ('doc docx', 'doc', '#1b74f0', 'Word belgesi'), ('odt rtf tex', 'metin', '#2a8fd8', 'Yazı belgesi'), ('txt', 'metin', '#5a7391', 'Metin dosyası'), ('md', 'md', '#3b3f98', 'Metin dosyası'), ('log', 'log', '#8a6d3b', 'Kayıt dosyası'), ('ini cfg conf prop', 'ayar', '#b8621b', 'Ayar dosyası'), ('xls xlsx ods', 'xls', '#58ab36', 'Excel tablosu'), ('csv', 'csv', '#1f8f4e', 'Tablo'), ('ppt pptx odp', 'ppt', '#f0660a', 'Sunum'), ('epub mobi', 'kitap', '#8b4a2b', 'E-kitap'),
 ('mp3 aac m4a ogg wma', 'nota', '#e0289a', 'Ses dosyası'), ('wav flac opus', 'dalga', '#a32cc4', 'Ses dosyası'), ('amr', 'mikrofon', '#c2185b', 'Ses kaydı'), ('mp4 mov webm m4v 3gp', 'video', '#e81c5a', 'Video'), ('mkv avi wmv flv vob mpg mpeg', 'film', '#b3123f', 'Video'), ('srt sub ass vtt', 'altyazi', '#d9480f', 'Altyazı'),
 ('png', 'png', '#22aee0', 'Resim'), ('jpg jpeg jpe bmp tif tiff avif heic', 'resim', '#1673f5', 'Resim'), ('webp', 'webp', '#0fa3a3', 'Resim'), ('gif', 'gif', '#9b4dea', 'Hareketli resim'), ('svg eps ai', 'vektor', '#8c8c8c', 'Çizim'), ('psd', 'katman', '#1757c2', 'Photoshop dosyası'), ('ico', 'ico', '#e09000', 'Simge'),
 ('html htm', 'web', '#e8491d', 'Web sayfası'), ('css scss sass', 'css', '#2563eb', 'Stil dosyası'), ('json yaml yml', 'json', '#cc8a00', 'Veri dosyası'), ('xml js ts php c cpp h hpp cs go rb swift kt dart lua pl', 'kod', '#5b5bd6', 'Kod dosyası'), ('py', 'py', '#3572a5', 'Python dosyası'), ('java jar', 'java', '#e06c00', 'Java dosyası'),
 ('sql db sqlite sqlite3 ldb ndx', 'vt', '#0e7fae', 'Veritabanı'), ('ttf otf woff woff2 eot', 'yazitipi', '#6a3bc0', 'Yazı tipi'), ('torrent', 'torrent', '#3aa335', 'Torrent dosyası'), ('bak old', 'yedek', '#4b7a8c', 'Yedek dosyası'), ('temp tmp swp', 'gecici', '#94806b', 'Geçici dosya'), ('key pem cer crt', 'anahtar', '#d19a00', 'Anahtar dosyası'), ('eml msg', 'posta', '#d8433b', 'E-posta'), ('stl obj dwg', 'kup', '#0b9488', 'Üç boyutlu çizim'),
]
kis = lambda s: re.sub(r'(\d)\.0+(?=\D)', r'\1', re.sub(r'(\.\d*?[1-9])0+(?=\D)', r'\1', s))
for u, i, *_ in L: assert i in I, i
OKLAR = '<path fill="currentColor" d="M36.500 33.500a1.500 1.500 0 0 1 1.500-1.500h4a1.500 1.500 0 0 1 1.500 1.500V42h3.300c1.100 0 1.600 1.200.9 2l-6.600 7.300a1.500 1.500 0 0 1-2.200 0L32.300 44c-.7-.8-.2-2 .9-2h3.300z"/>'
SAYFA = '<symbol id="d-sayfa" viewBox="0 0 48 52"><path fill="currentColor" d="M0 20h4v5z"/><path d="M0 20h4v5z" opacity=".45"/><path fill="#fff" stroke="#d3dae2" stroke-width=".8" d="M8.500.5H31L41.500 11v34.500a4.500 4.500 0 0 1-4.500 4.500H8.500A4.500 4.500 0 0 1 4 45.500V5A4.500 4.500 0 0 1 8.500.5z"/><path fill="#e3e8ee" stroke="#cdd5de" stroke-width=".8" stroke-linejoin="round" d="M31 .5V7.500A3.500 3.500 0 0 0 34.500 11h7z"/>' + OKLAR + '</symbol>'
sembol = [SAYFA] + [f'<symbol id="d-{a}" viewBox="0 0 48 52" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(9.500 23.500) scale(.9)">{s}</g></symbol>' for a, s in I.items()]
s = open(B + 'ikon.svg').read()
k = re.findall(r'<symbol(?:(?!</symbol>).)*?id="k-.*?</symbol>', s, re.S)
s = '<svg xmlns="http://www.w3.org/2000/svg">' + ''.join(k) + kis(''.join(sembol)) + '</svg>'; open(B + 'ikon.svg', 'w').write(s)
p = open(B + 'Tur.php').read()
l = '\n'.join(f"\t\t'{x}' => array( '{i}', '{r}', '{a}' )," for u, i, r, a in L for x in u.split())
p, n = re.subn(r"\tconst L = array\([^\n]*\n.*?\n\t\);", lambda m: "\tconst L = array( // dosya-ikonlari.py yazar\n" + l + "\n\t);", p, flags=re.S); assert n == 1; open(B + 'Tur.php', 'w').write(p)
print(len(k), 'küçük,', len(I), 'dosya simgesi,', sum(len(x[0].split()) for x in L), 'uzantı,', len(s), 'bayt')
if len(sys.argv) > 1:
    css = open(B + 'kart.css').read()
    k = lambda x, i, r: f'<span class="tekdl-ik" style="color:{r}"><svg viewBox="0 0 48 52" aria-hidden="true"><use href="#d-sayfa"/><use href="#d-{i}"/></svg><b data-n="{len(x[:7])}">{x[:7].upper()}</b></span>'
    open(sys.argv[1], 'w').write('<!doctype html><meta charset="utf-8"><style>body{margin:14px;font:14px Roboto,sans-serif;display:flex;flex-wrap:wrap;gap:12px}.koyu{background:#1d2127;padding:12px;display:flex;gap:12px}' + css + '</style>' + s.replace('<svg ', '<svg style="display:none" ') + ''.join(k(x, i, r) for u, i, r, a in L for x in u.split()) + k('XYZ', 'dosya', G) + '<div class="koyu">' + k('pdf', 'pdf', K) + k('zip', 'zip', S) + k('sqlite3', 'vt', T) + '</div>')
