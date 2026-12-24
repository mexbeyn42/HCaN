# Simgelerin sol üstüne kırmızı kutuda NEW yazar. Kullanım: python3 sunucu/android/ikon.py  (asıl resimler android/ klasöründen okunur)
from PIL import Image, ImageDraw, ImageFont
import os
K = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(K, "..", "..", "android", "app", "src", "main", "res"); B = os.path.join(K, "app", "src", "main", "res")
YAZI = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def rozet(ad, x, y, w, **o):
    """x, y, w: resmin kenarına oranla rozetin sol üst köşesi ve genişliği"""
    r = Image.open(os.path.join(A, ad)); m = r.mode; r = r.convert("RGBA"); b = r.width; k = 4; W = round(w * b * k); H = round(W * .44); p = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(p); c = round(H * .1)
    d.rounded_rectangle((0, 0, W - 1, H - 1), H * .28, fill="#fff"); d.rounded_rectangle((c, c, W - 1 - c, H - 1 - c), H * .2, fill="#e01414")
    f = ImageFont.truetype(YAZI, round(H * .6)); d.text((W / 2, H / 2), "NEW", font=f, fill="#fff", anchor="mm"); p = p.resize((W // k, H // k), Image.LANCZOS)
    r.alpha_composite(p, (round(x * b), round(y * b))); r.convert(m).save(os.path.join(B, ad), **o)
rozet("mipmap-xxxhdpi/ic_launcher.png", .04, .04, .4)
rozet("drawable-xxxhdpi/on.webp", .3, .22, .26, quality=92)       # yuvarlak kesen telefonlarda da görünür
rozet("drawable-xxxhdpi/acilis.webp", .04, .04, .4, quality=90)
rozet("drawable-xxxhdpi/acilis_kare.webp", .27, .27, .2, quality=90)
