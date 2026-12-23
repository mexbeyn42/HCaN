# Uygulama simgeleri ve logo: arac/okul.png (Tek Bilgin Okul) resminden web ve Android dosyalarını üretir.
# Kullanım: python3 arac/ikon.py   (Pillow ister)
import os
from PIL import Image, ImageDraw
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
N = 1248
im = Image.open(os.path.join(KOK, "arac/okul.png")).convert("RGB").resize((N, N), Image.LANCZOS)
# Telefon, uygulama simgesini kendi biçimiyle (daire, yuvarlak köşe) keser. Resim bu yüzden kesilmeyen
# orta alana KARE olarak oturtulur: dört köşesi de her telefonda görünür.
def kare(oran, zemin):
    z = Image.new("RGBA", (N, N), zemin); k = int(N * oran); r = im.resize((k, k), Image.LANCZOS); c = max(2, k // 90)
    ImageDraw.Draw(r).rectangle((0, 0, k - 1, k - 1), outline=(38, 44, 56), width=c); z.paste(r, ((N - k) // 2,) * 2); return z
# Web PNG'leri 256 renge indirilir: gözle ayırt edilmez, dosya küçülür.
def yaz(r, n, yol, **ek):
    yol = os.path.join(KOK, yol); r = r.resize((n, n), Image.LANCZOS)
    if yol.endswith(".png") and "/uygulama/" in yol: r = r.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    r.save(yol, **(ek or {"optimize": True})); print(yol[len(KOK) + 1:], os.path.getsize(yol) // 1024, "KB")
W, A = "uygulama/ikon/okul3-", "android/app/src/main/res/"
yaz(im, 192, W + "192.png"); yaz(im, 512, W + "512.png"); yaz(im, 180, W + "apple-180.png")
yaz(im, 192, A + "mipmap-xxxhdpi/ic_launcher.png"); yaz(kare(.47, (255, 255, 255, 0)), 432, A + "drawable-xxxhdpi/on.webp", quality=92, method=6); yaz(kare(.46, (0, 0, 0, 0)), 1152, A + "drawable-xxxhdpi/acilis_kare.webp", quality=90, method=6); yaz(im, 512, A + "drawable-xxxhdpi/acilis.webp", quality=90, method=6)
yaz(im, 192, W + "192.webp", quality=86, method=6)
