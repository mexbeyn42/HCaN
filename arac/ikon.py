# Uygulama simgeleri ve logo: arac/okul.png (Tek Bilgin Okul) resminden web ve Android dosyalarını üretir.
# Kullanım: python3 arac/ikon.py   (Pillow ve numpy ister)
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
N, R = 1248, 230
im = Image.open(os.path.join(KOK, "arac/okul.png")).convert("RGB").resize((N, N), Image.LANCZOS)
m = Image.new("L", (N * 2, N * 2)); ImageDraw.Draw(m).rounded_rectangle((0, 0, N * 2 - 1, N * 2 - 1), R * 2, fill=255); m = m.resize((N, N), Image.LANCZOS)
yuvarlak = im.convert("RGBA"); yuvarlak.putalpha(m)
# Kenar payı: resmin kenar renkleri dışarı uzatılıp yumuşatılır (telefon simgeyi daire de kesebilir).
def pay(k):
    z = Image.fromarray(np.pad(np.array(im), ((k, k), (k, k), (0, 0)), "edge")).filter(ImageFilter.GaussianBlur(14 + k // 3))
    ic = Image.new("L", (N, N)); ImageDraw.Draw(ic).rectangle((8, 8, N - 9, N - 9), fill=255); z.paste(im, (k, k), ic.filter(ImageFilter.GaussianBlur(4))); return z
def yaz(r, n, yol, **ek):
    yol = os.path.join(KOK, yol); r.resize((n, n), Image.LANCZOS).save(yol, **(ek or {"optimize": True})); print(yol[len(KOK) + 1:], os.path.getsize(yol) // 1024, "KB")
W, A = "uygulama/ikon/okul2-", "android/app/src/main/res/"
yaz(yuvarlak, 192, W + "192.png"); yaz(yuvarlak, 512, W + "512.png"); yaz(im, 180, W + "apple-180.png"); yaz(pay(int(N * .05)), 512, W + "maske-512.png")
yaz(yuvarlak, 144, W + "ust.webp", quality=88, method=6)
yaz(yuvarlak, 192, A + "mipmap-xxxhdpi/ic_launcher.png"); yaz(pay(N // 3), 432, A + "drawable-xxxhdpi/on.png"); yaz(yuvarlak, 512, A + "drawable-xxxhdpi/acilis.png")
