# Telefona kurulunca çıkan bütün simgeler: koyu zemin, Tek Bilgin logosu ve altında turuncu BLOG, FORUM ya da BİLGİN şeridi.
# Kullanım: python3 sunucu/android/ikon.py   (logo: site/asil/simge.png; web simgeleri uygulamalar/ikon içine yazılır)
from PIL import Image, ImageDraw, ImageFont
import os
K = os.path.dirname(os.path.abspath(__file__)); Z = (33, 33, 33, 255); W = os.path.join(K, "..", "uygulamalar", "ikon"); os.makedirs(W, exist_ok=True)
YAZI = os.environ.get("YAZI", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
s = Image.open(os.path.join(K, "site", "asil", "simge.png")).convert("RGBA"); L = s.crop(s.getbbox()); L = L.resize((L.width * 2, L.height * 2), Image.LANCZOS)
# Açılış ekranında şeridin sağında dönen power işareti: sitenin başlığındaki logonun sağ parçası
G = Image.open(os.path.join(K, "..", "..", "uygulama", "ikon", "logo-ust2.webp")).convert("RGBA").crop((207, 6, 307, 106)).resize((200, 200), Image.LANCZOS)
def acilis(yazi):
    """Şeritte solda yazı, sağda power işaretinin yeri boş. İşaretin kutusu (sol, üst, boy) resmin enine göre oran olarak döner."""
    F = Image.new("RGBA", (L.width, round(L.height * 1.38))); F.alpha_composite(L); c = ImageDraw.Draw(F); y = round(L.height * 1.06); h = F.height - y
    c.rounded_rectangle((0, y, F.width - 1, F.height - 1), h // 4, fill="#F39C12"); g = round(h * .86); x = F.width - g - round(h * .12)
    c.text((x / 2 + h * .04, y + h * .5 + (h * .06 if "İ" in yazi else 0)), yazi, "#212121", font=ImageFont.truetype(YAZI, round(h * (.66 if "İ" in yazi else .74))), anchor="mm"); return F, (x, y + round(h * .07), g)
def logo(yazi):
    F = Image.new("RGBA", (L.width, round(L.height * 1.38))); F.alpha_composite(L); c = ImageDraw.Draw(F); y = round(L.height * 1.07); h = F.height - y
    c.rounded_rectangle((0, y, F.width - 1, F.height - 1), h // 4, fill="#F39C12")
    # Üç yazının harf boyu aynıdır; İ'nin noktası şeridin içinde kalsın diye bütün yazılar aynı taban çizgisine oturur.
    c.text((F.width / 2, y + h * .86), yazi, "#212121", font=ImageFont.truetype(YAZI, round(h * .80)), anchor="ms"); return F
def yap(m, yol, boy, oran, zemin=True, **o):
    r = Image.new("RGBA", (boy, boy), Z if zemin else (0, 0, 0, 0)); g = round(boy * oran); h = round(g * m.height / m.width); r.alpha_composite(m.resize((g, h), Image.LANCZOS), ((boy - g) // 2, (boy - h) // 2))
    (r.convert("RGB") if zemin else r).save(yol, **o)
for ad, yazi, res in (("blog", "BLOG", "site/res"), ("forum", "FORUM", "forum/res"), ("bilgin", "BİLGİN", "app/src/main/res")):
    m = logo(yazi); r = os.path.join(K, res)
    for d in ("mipmap-xxxhdpi", "drawable-xxxhdpi"): os.makedirs(os.path.join(r, d), exist_ok=True)
    yap(m, r + "/mipmap-xxxhdpi/ic_launcher.png", 192, .8)
    yap(m, r + "/drawable-xxxhdpi/on.webp", 432, .53, quality=94)  # yuvarlak kesen telefonlarda kenarı kırpılmaz
    a, (x, y, g) = acilis(yazi); d = a.copy(); d.alpha_composite(G.resize((g, g), Image.LANCZOS), (x, y))  # a: işaretsiz (işaret ayrı döner), d: hareketsiz tam hâli
    yap(d, r + "/drawable-xxxhdpi/acilis.webp", 640, .8625, quality=92)  # 160 dp içinde 138 dp
    yap(d, r + "/drawable-xxxhdpi/acilis_kare.webp", 1152, .48, False, quality=92)  # 288 dp içinde 138 dp
    yap(a, r + "/drawable-xxxhdpi/acilis_logo.webp", 1152, .48, False, quality=92); G.save(r + "/drawable-xxxhdpi/guc.webp", quality=92)
    a.resize((552, round(552 * a.height / a.width)), Image.LANCZOS).save(f"{W}/acilis-{ad}.webp", quality=88); G.save(W + "/guc.webp", quality=90)
    for b in (180, 192, 512): yap(m, f"{W}/{ad}-{b}.png", b, .8, optimize=True)
    yap(m, f"{W}/{ad}-maske-512.png", 512, .62, optimize=True)
print("işaretin yeri (ene göre):", round(x / a.width, 4), round(y / a.width, 4), round(g / a.width, 4), "resim oranı:", round(a.height / a.width, 4))
