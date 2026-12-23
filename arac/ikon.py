# Uygulama simgeleri: arac/okul.png (Tek Bilgin Okul) resminden web ve Android simgelerini üretir.
# Kullanım: python3 arac/ikon.py   (Pillow ve numpy ister)
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
im = Image.open(os.path.join(KOK, "arac/okul.png")).convert("RGB").crop((3, 3, 1249, 1246)).resize((1248, 1248), Image.LANCZOS)
N, R = 1248, 264
# Yuvarlak köşe maskesi (dışarıdaki siyah köşeler atılır)
m = Image.new("L", (N * 2, N * 2)); ImageDraw.Draw(m).rounded_rectangle((4, 4, N * 2 - 5, N * 2 - 5), R * 2, fill=255); m = m.resize((N, N), Image.LANCZOS)
saydam = im.convert("RGBA"); saydam.putalpha(m)
# Dolu kare: köşeler ve kenar payı, resmin en yakın kenar rengiyle doldurulur ve yumuşatılır.
def dolu(kenar):
    B = N + 2 * kenar; a = np.array(im, float); ic = R + 14
    y, x = np.mgrid[0:B, 0:B] - kenar
    px, py = np.clip(x, 8, N - 9).astype(float), np.clip(y, 8, N - 9).astype(float)
    r = ic - 8; cx, cy = np.clip(px, ic, N - 1 - ic), np.clip(py, ic, N - 1 - ic)
    d = np.hypot(px - cx, py - cy); o = np.where(d > r - 10, (r - 10) / np.maximum(d, 1), 1)
    px, py = cx + (px - cx) * o, cy + (py - cy) * o
    z = Image.fromarray(a[py.round().astype(int), px.round().astype(int)].astype("uint8")).filter(ImageFilter.GaussianBlur(14 + kenar // 3))
    ic_m = m.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(3)); z.paste(im, (kenar, kenar), ic_m); return z
def yaz(r, n, yol, renk=0):
    r = r.resize((n, n), Image.LANCZOS)
    if renk: r = r.quantize(renk, method=Image.Quantize.FASTOCTREE if r.mode == "RGBA" else Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    r.save(os.path.join(KOK, yol), optimize=True); print(yol, os.path.getsize(os.path.join(KOK, yol)) // 1024, "KB")
kare, genis, maske = dolu(0), dolu(N // 4), dolu(int(N * .05))
W, A = "uygulama/ikon/okul-", "android/app/src/main/res/"
yaz(saydam, 192, W + "192.png"); yaz(saydam, 512, W + "512.png"); yaz(kare, 180, W + "apple-180.png"); yaz(maske, 512, W + "maske-512.png")
yaz(saydam, 192, A + "mipmap-xxxhdpi/ic_launcher.png"); yaz(genis, 432, A + "drawable-xxxhdpi/on.png"); yaz(saydam, 512, A + "drawable-xxxhdpi/acilis.png")
