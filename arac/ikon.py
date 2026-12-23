# Uygulama simgeleri ve logo: arac/okul.png (Tek Bilgin Okul) resminden web ve Android dosyalarını üretir.
# Kullanım: python3 arac/ikon.py   (Pillow ve numpy ister)
import os
import numpy as np
from PIL import Image
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
N = 1248
im = Image.open(os.path.join(KOK, "arac/okul.png")).convert("RGB").resize((N, N), Image.LANCZOS)
# Uygulama simgesi: resim görünen alanın tamamını kaplar, çerçeve yoktur. Telefonun kestiği dış pay
# resmin kenar dokusu aynalanarak doldurulur (Android simgesi 108 birim çizilir, ortadaki 72'si görünür).
def pay(k): return Image.fromarray(np.pad(np.array(im), ((k, k), (k, k), (0, 0)), "symmetric"))
# Android 12+ açılış ekranı resmi daireye keser: kare, dairenin içine sığacak boyda ortalanır.
def kare(oran):
    z = Image.new("RGBA", (N, N), (0, 0, 0, 0)); k = int(N * oran); z.paste(im.resize((k, k), Image.LANCZOS), ((N - k) // 2,) * 2); return z
# Web PNG'leri 256 renge indirilir: gözle ayırt edilmez, dosya küçülür.
def yaz(r, n, yol, **ek):
    yol = os.path.join(KOK, yol); r = r.resize((n, n), Image.LANCZOS)
    if yol.endswith(".png") and "/uygulama/" in yol: r = r.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    r.save(yol, **(ek or {"optimize": True})); print(yol[len(KOK) + 1:], os.path.getsize(yol) // 1024, "KB")
W, A = "uygulama/ikon/okul3-", "android/app/src/main/res/"
yaz(im, 192, W + "192.png"); yaz(im, 512, W + "512.png"); yaz(im, 180, W + "apple-180.png"); yaz(pay(int(N * .06)), 512, "uygulama/ikon/okul4-maske-512.png")
yaz(im, 192, A + "mipmap-xxxhdpi/ic_launcher.png"); yaz(pay(N // 4), 432, A + "drawable-xxxhdpi/on.webp", quality=92, method=6); yaz(kare(.46), 1152, A + "drawable-xxxhdpi/acilis_kare.webp", quality=90, method=6); yaz(im, 512, A + "drawable-xxxhdpi/acilis.webp", quality=90, method=6)
yaz(im, 192, W + "192.webp", quality=86, method=6)
