# Tek Bilgin uygulamasının simgeleri: sitenin mevcut simgesinden (asil/simge.png) üretilir. Kullanım: python3 sunucu/android/site/ikon.py
from PIL import Image
import os
K = os.path.dirname(os.path.abspath(__file__)); Z = (33, 33, 33)  # forumdaki simgenin zemini
s = Image.open(os.path.join(K, "asil", "simge.png")).convert("RGBA"); s = s.crop(s.getbbox())
def yap(ad, boy, oran, zemin=Z, **o):
    r = Image.new("RGBA", (boy, boy), zemin + (255,) if zemin else (0, 0, 0, 0)); w = round(boy * oran); h = round(w * s.height / s.width); m = s.resize((w, h), Image.LANCZOS)
    r.alpha_composite(m, ((boy - w) // 2, (boy - h) // 2)); (r.convert("RGB") if zemin else r).save(os.path.join(K, "res", ad), **o)
yap("mipmap-xxxhdpi/ic_launcher.png", 192, .92)
yap("drawable-xxxhdpi/on.webp", 432, .62, quality=94)  # yuvarlak kesen telefonlarda kenarı kırpılmaz
yap("drawable-xxxhdpi/acilis.webp", 512, .8, quality=92)
yap("drawable-xxxhdpi/acilis_kare.webp", 1152, .54, None, quality=92)
