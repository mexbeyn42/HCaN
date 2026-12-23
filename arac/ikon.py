# Uygulama simgeleri ve logo: arac/okul.png (Tek Bilgin Okul) resminden web ve Android dosyalarını üretir.
# Kullanım: python3 arac/ikon.py   (Pillow ve numpy ister)
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
N = 1248
im = Image.open(os.path.join(KOK, "arac/okul.png")).convert("RGB").resize((N, N), Image.LANCZOS)
# Kenar payı: resmin kenar dokusu aynalanarak dışarı uzatılır (telefon simgeyi daire de kesebilir).
def pay(k):
    d, kalan = np.array(im), k
    while kalan > 0: n = min(kalan, N // 22); d = np.pad(d, ((n, n), (n, n), (0, 0)), "symmetric"); kalan -= n
    z = Image.fromarray(d).filter(ImageFilter.GaussianBlur(9)); ic = Image.new("L", (N, N))
    ImageDraw.Draw(ic).rectangle((30, 30, N - 31, N - 31), fill=255); z.paste(im, (k, k), ic.filter(ImageFilter.GaussianBlur(12))); return z
# Web PNG'leri 256 renge indirilir: gözle ayırt edilmez, dosya küçülür.
def yaz(r, n, yol, **ek):
    yol = os.path.join(KOK, yol); r = r.resize((n, n), Image.LANCZOS)
    if yol.endswith(".png") and "/uygulama/" in yol: r = r.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    r.save(yol, **(ek or {"optimize": True})); print(yol[len(KOK) + 1:], os.path.getsize(yol) // 1024, "KB")
W, A = "uygulama/ikon/okul3-", "android/app/src/main/res/"
yaz(im, 192, W + "192.png"); yaz(im, 512, W + "512.png"); yaz(im, 180, W + "apple-180.png"); yaz(pay(int(N * .13)), 512, W + "maske-512.png")
yaz(im, 192, A + "mipmap-xxxhdpi/ic_launcher.png"); yaz(pay(N // 3), 432, A + "drawable-xxxhdpi/on.png"); yaz(im, 512, A + "drawable-xxxhdpi/acilis.png")
yaz(im, 192, W + "192.webp", quality=86, method=6)
