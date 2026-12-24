# Telefona kurulunca çıkan bütün simgeler: koyu zemin, Tek Bilgin logosu ve altında turuncu BLOG, FORUM ya da BİLGİN şeridi.
# Kullanım: python3 sunucu/android/ikon.py   (logo: site/asil/simge.png; web simgeleri uygulamalar/ikon içine yazılır)
from PIL import Image, ImageDraw, ImageFont
import os
K = os.path.dirname(os.path.abspath(__file__)); Z = (33, 33, 33, 255); W = os.path.join(K, "..", "uygulamalar", "ikon"); os.makedirs(W, exist_ok=True)
YAZI = os.environ.get("YAZI", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
s = Image.open(os.path.join(K, "site", "asil", "simge.png")).convert("RGBA"); L = s.crop(s.getbbox()); L = L.resize((L.width * 2, L.height * 2), Image.LANCZOS)
def logo(yazi):
    F = Image.new("RGBA", (L.width, round(L.height * 1.36))); F.alpha_composite(L); c = ImageDraw.Draw(F); y = round(L.height * 1.07); h = F.height - y
    c.rounded_rectangle((0, y, F.width - 1, F.height - 1), h // 4, fill="#F39C12")
    c.text((F.width / 2, y + h * .5 + (h * .06 if "İ" in yazi else 0)), yazi, "#212121", font=ImageFont.truetype(YAZI, round(h * (.72 if "İ" in yazi else .82))), anchor="mm"); return F
def yap(m, yol, boy, oran, zemin=True, **o):
    r = Image.new("RGBA", (boy, boy), Z if zemin else (0, 0, 0, 0)); g = round(boy * oran); h = round(g * m.height / m.width); r.alpha_composite(m.resize((g, h), Image.LANCZOS), ((boy - g) // 2, (boy - h) // 2))
    (r.convert("RGB") if zemin else r).save(yol, **o)
for ad, yazi, res in (("blog", "BLOG", "site/res"), ("forum", "FORUM", "forum/res"), ("bilgin", "BİLGİN", "app/src/main/res")):
    m = logo(yazi); r = os.path.join(K, res)
    for d in ("mipmap-xxxhdpi", "drawable-xxxhdpi"): os.makedirs(os.path.join(r, d), exist_ok=True)
    yap(m, r + "/mipmap-xxxhdpi/ic_launcher.png", 192, .8)
    yap(m, r + "/drawable-xxxhdpi/on.webp", 432, .53, quality=94)  # yuvarlak kesen telefonlarda kenarı kırpılmaz
    yap(m, r + "/drawable-xxxhdpi/acilis.webp", 512, .7, quality=92)
    yap(m, r + "/drawable-xxxhdpi/acilis_kare.webp", 1152, .46, False, quality=92)
    for b in (180, 192, 512): yap(m, f"{W}/{ad}-{b}.png", b, .8, optimize=True)
    yap(m, f"{W}/{ad}-maske-512.png", 512, .62, optimize=True)
