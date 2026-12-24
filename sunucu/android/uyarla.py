# Eski Bilgin.apk'dan yeni adresi açan sürümü hazırlar (imzasız). Kod aynı kalır; yalnız adres, kimlik, sürüm ve simgeler değişir.
# Doğrudan çağrılmaz; sunucu/android/apk.sh kullanır. Sürüm app/build.gradle dosyasından okunur.
import struct, sys, zipfile, os, re
SITE = sys.argv[3:] == ["site"]  # "site": bütün siteyi (blog ve forum) açan Tek Bilgin uygulaması
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), *(("site", "res") if SITE else ("app", "src", "main", "res")))
def havuz(b, o, degis):
    """b[o:] konumundaki yazı havuzunu yeniden yazar; yeni havuzu ve eski boyutu verir."""
    tip, bas, boy, n, ns, bayrak, ys, ss = struct.unpack_from("<HHIIIIII", b, o); u8 = bayrak & 256; yer = struct.unpack_from(f"<{n}I", b, o + bas); L = []
    for y in yer:
        p = o + ys + y
        if u8:
            p += 2 if b[p] & 128 else 1; u = b[p]; p += 1
            if u & 128: u = (u & 127) << 8 | b[p]; p += 1
            L.append(b[p:p + u].decode())
        else:
            u = struct.unpack_from("<H", b, p)[0]; p += 2
            if u & 32768: u = (u & 32767) << 16 | struct.unpack_from("<H", b, p)[0]; p += 2
            L.append(b[p:p + u * 2].decode("utf-16-le"))
    Y = [degis(x) for x in L]; veri = b""; yeni = []
    uz = lambda x: bytes([x]) if x < 128 else bytes([x >> 8 | 128, x & 255])
    for x in Y:
        yeni.append(len(veri))
        if u8: e = x.encode(); veri += uz(len(x.encode("utf-16-le")) // 2) + uz(len(e)) + e + b"\0"
        else: e = x.encode("utf-16-le"); assert len(e) < 65000; veri += struct.pack("<H", len(e) // 2) + e + b"\0\0"
    veri += b"\0" * (-len(veri) % 4); bicim = b[o + bas + 4 * n:o + ys] if ns else b""; sy = b[o + ss:o + boy] if ns else b""
    ys2 = bas + 4 * n + len(bicim); ss2 = ys2 + len(veri) if ns else 0; g = struct.pack(f"<{n}I", *yeni) + bicim + veri + sy
    return struct.pack("<HHIIIIII", tip, bas, bas + len(g), n, ns, bayrak & ~1, ys2, ss2) + b[o + 28:o + bas] + g, boy, L, Y
def dosya(b, o, degis):
    h, eski, L, Y = havuz(b, o, degis); s = b[:o] + h + b[o + eski:]; return s[:4] + struct.pack("<I", len(s)) + s[8:], L, Y
KIMLIK, EV = ("com.tkbilgin.site", "www.tkbilgin.com") if SITE else ("com.tkbilgin.okul", "bilgin.tkbilgin.com")
G = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), *(("site", "surum.txt") if SITE else ("app", "build.gradle")))).read(); SURUM = re.search(r'versionName "([\d.]+)"', G)[1]; KOD = int(re.search(r"versionCode (\d+)", G)[1])
YENI = {"https://mexbeyn42.github.io/HCaN/": f"https://{EV}/", "mexbeyn42.github.io": EV, "/HCaN/": "/", "com.tkbilgin.bilgin": KIMLIK, "1.5": SURUM}
def man(x): return YENI.get(x, x.replace("com.tkbilgin.bilgin.", KIMLIK + "."))
z = zipfile.ZipFile(sys.argv[1]); m, L, Y = dosya(z.read("AndroidManifest.xml"), 8, man); print([(a, c) for a, c in zip(L, Y) if a != c])
# versionCode: 0x0101021b özniteliği
v = L.index("versionCode"); n = 0
for i in range(8, len(m) - 20, 4):
    ad, ham, boyut, bos, tur, deger = struct.unpack_from("<iIHBBI", m, i)
    if ad == v and boyut == 8 and tur == 0x10 and deger == 6: m = m[:i + 12] + struct.pack("<I", KOD) + m[i + 16:]; n += 1
assert n == 1
r, L, Y = dosya(z.read("resources.arsc"), 12, lambda x: "Tek Bilgin" if SITE and x == "Bilgin" else x.replace("https://mexbeyn42.github.io", f"https://{EV}")); print([c for a, c in zip(L, Y) if a != c])
# kaynak paketinin adı: sabit 256 baytlık alan
e, y = ("com.tkbilgin.bilgin".encode("utf-16-le"), KIMLIK.encode("utf-16-le")); assert r.count(e) == 1; r = r.replace(e, y + b"\0" * (len(e) - len(y)))
if SITE:  # açılış zemini ve çubuklar, simgenin koyu zeminiyle aynı renk
    e, y = bytes.fromhex("eae9e9ff"), bytes.fromhex("212121ff"); assert r.count(e) == 1; r = r.replace(e, y)
RES = {"res/o-.png": "mipmap-xxxhdpi/ic_launcher.png", "res/XD.webp": "drawable-xxxhdpi/on.webp", "res/dA.webp": "drawable-xxxhdpi/acilis.webp", "res/z4.webp": "drawable-xxxhdpi/acilis_kare.webp"}
with zipfile.ZipFile(sys.argv[2], "w") as c:
    for i in z.infolist():
        if re.match(r"META-INF/(MANIFEST\.MF|\w+\.(SF|RSA)|version-control)", i.filename): continue
        b = m if i.filename == "AndroidManifest.xml" else r if i.filename == "resources.arsc" else open(os.path.join(K, RES.pop(i.filename)), "rb").read() if i.filename in RES else z.read(i)
        y = zipfile.ZipInfo(i.filename, (1981, 1, 1, 1, 1, 2)); y.compress_type = i.compress_type; c.writestr(y, b)
assert not RES, RES
