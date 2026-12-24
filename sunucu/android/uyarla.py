# Eski Bilgin.apk'dan yeni adresi açan sürümü hazırlar (imzasız). Kod aynı kalır; yalnız adres, kimlik, sürüm ve simgeler değişir.
# Doğrudan çağrılmaz; sunucu/android/apk.sh kullanır. Sürüm app/build.gradle dosyasından okunur.
import struct, sys, zipfile, os, re
TUR = (sys.argv[3:] or [""])[0]; FORUM = TUR == "forum"; SITE = TUR in ("site", "forum")  # "site": bütün siteyi (blog ve forum), "forum": doğrudan forumu açan uygulama
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), *((TUR, "res") if SITE else ("app", "src", "main", "res")))
def havuz(b, o, degis, ek=()):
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
    Y = [degis(x) for x in L] + list(ek); veri = b""; yeni = []
    uz = lambda x: bytes([x]) if x < 128 else bytes([x >> 8 | 128, x & 255])
    for x in Y:
        yeni.append(len(veri))
        if u8: e = x.encode(); veri += uz(len(x.encode("utf-16-le")) // 2) + uz(len(e)) + e + b"\0"
        else: e = x.encode("utf-16-le"); assert len(e) < 65000; veri += struct.pack("<H", len(e) // 2) + e + b"\0\0"
    veri += b"\0" * (-len(veri) % 4); bicim = b[o + bas + 4 * n:o + ys] if ns else b""; sy = b[o + ss:o + boy] if ns else b""
    ys2 = bas + 4 * len(Y) + len(bicim); ss2 = ys2 + len(veri) if ns else 0; g = struct.pack(f"<{len(Y)}I", *yeni) + bicim + veri + sy
    return struct.pack("<HHIIIIII", tip, bas, bas + len(g), len(Y), ns, bayrak & ~1, ys2, ss2) + b[o + 28:o + bas] + g, boy, L, Y
def dosya(b, o, degis, ek=()):
    h, eski, L, Y = havuz(b, o, degis, ek); s = b[:o] + h + b[o + eski:]; return s[:4] + struct.pack("<I", len(s)) + s[8:], L, Y
KIMLIK, EV = ("com.tkbilgin." + TUR, "www.tkbilgin.com") if SITE else ("com.tkbilgin.okul", "bilgin.tkbilgin.com")
G = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), *((TUR, "surum.txt") if SITE else ("app", "build.gradle")))).read(); SURUM = re.search(r'versionName "([\d.]+)"', G)[1]; KOD = int(re.search(r"versionCode (\d+)", G)[1])
# Uygulamanın içinde tam ekran açılacak öbür adres; onun assetlinks.json dosyasında da KIMLIK bulunmalıdır.
EK_ADRES = ["https://bilgin.tkbilgin.com"] if SITE else []; YOL = "/forum/" if FORUM else "/"; EK_AD = ["android.support.customtabs.trusted.ADDITIONAL_TRUSTED_ORIGINS"] if SITE else []
YENI = {"https://mexbeyn42.github.io/HCaN/": f"https://{EV}{YOL}", "mexbeyn42.github.io": EV, "/HCaN/": YOL, "com.tkbilgin.bilgin": KIMLIK, "1.5": SURUM}
def man(x): return YENI.get(x, x.replace("com.tkbilgin.bilgin.", KIMLIK + "."))
z = zipfile.ZipFile(sys.argv[1]); m, L, Y = dosya(z.read("AndroidManifest.xml"), 8, man, EK_AD); print([(a, c) for a, c in zip(L, Y) if a != c])
ML = L
# versionCode: 0x0101021b özniteliği
v = L.index("versionCode"); n = 0
for i in range(8, len(m) - 20, 4):
    ad, ham, boyut, bos, tur, deger = struct.unpack_from("<iIHBBI", m, i)
    if ad == v and boyut == 8 and tur == 0x10 and deger == 6: m = m[:i + 12] + struct.pack("<I", KOD) + m[i + 16:]; n += 1
assert n == 1
r, L, Y = dosya(z.read("resources.arsc"), 12, lambda x: ("Tek Bilgin Forum" if FORUM else "Tek Bilgin") if SITE and x == "Bilgin" else x.replace("https://mexbeyn42.github.io", f"https://{EV}"), EK_ADRES); print([c for a, c in zip(L, Y) if a != c])
# kaynak paketinin adı: sabit 256 baytlık alan
e, y = ("com.tkbilgin.bilgin".encode("utf-16-le"), KIMLIK.encode("utf-16-le")); assert r.count(e) == 1; r = r.replace(e, y + b"\0" * (len(e) - len(y)))
# Açılış zemini ve çubuklar, simgenin koyu zeminiyle aynı renk
e, y = bytes.fromhex("eae9e9ff"), bytes.fromhex("212121ff"); assert r.count(e) == 1; r = r.replace(e, y)
def parcalar(b, o, son):
    while o < son: t, h, u = struct.unpack_from("<HHI", b, o); yield o, t, u; o += u
if SITE:
    # Kaynak tablosuna yeni bir "array" türü eklenir: içinde tek yazı, EK_ADRES.
    p = next(o for o, t, u in parcalar(r, 12, len(r)) if t == 0x200); pb, pu, pid = struct.unpack_from("<HII", r, p + 2); ts, sg, ks = struct.unpack_from("<III", r, p + 268)
    th, te, T1, _ = havuz(r, p + ts, lambda x: x, ["array"]); tur = len(T1) + 1; kh, ke, K1, _ = havuz(r, p + ks, lambda x: x, ["ek_adresler"]); assert ts < ks and ks == ts + te
    govde = r[p + ks + ke:p + pu]; ayar = next(struct.unpack_from("<I", govde, o + 20)[0] for o, t, u in parcalar(govde, 0, len(govde)) if t == 0x201)
    belirt = struct.pack("<HHIBBHI", 0x202, 16, 20, tur, 0, 0, 1) + struct.pack("<I", 0)
    kayit = struct.pack("<HHIII", 16, 1, len(K1), 0, 1) + struct.pack("<IHBBI", 0x02000000, 8, 0, 3, len(L))
    tip = struct.pack("<HHIBBHII", 0x201, 20 + ayar, 20 + ayar + 4 + len(kayit), tur, 0, 0, 1, 20 + ayar + 4) + struct.pack("<I", ayar) + b"\0" * (ayar - 4) + struct.pack("<I", 0) + kayit
    bas = bytearray(r[p:p + ts]); struct.pack_into("<I", bas, 4, ts + len(th) + len(kh) + len(govde) + len(belirt) + len(tip)); struct.pack_into("<I", bas, 276, ts + len(th))
    r = r[:p] + bytes(bas) + th + kh + govde + belirt + tip + r[p + pu:]; r = r[:4] + struct.pack("<I", len(r)) + r[8:]
    # Manifestte STATUS_BAR_COLOR satırının eşi yazılır; adı ve gösterdiği kaynak değişir.
    a, y, N = (ML.index("android.support.customtabs.trusted.STATUS_BAR_COLOR"), len(ML), list(parcalar(m, 8, len(m))))
    i = next(i for i, (o, t, u) in enumerate(N) if t == 0x102 and struct.pack("<IHBBI", a, 8, 0, 3, a) in m[o:o + u]); (o, _, u), (o2, t2, u2) = N[i], N[i + 1]; assert t2 == 0x103
    e = m[o:o + u].replace(struct.pack("<IHBBI", a, 8, 0, 3, a), struct.pack("<IHBBI", y, 8, 0, 3, y)); j = e.index(struct.pack("<HBB", 8, 0, 1)); e = e[:j + 4] + struct.pack("<I", pid << 24 | tur << 16) + e[j + 8:]
    m = m[:o] + e + m[o2:o2 + u2] + m[o:]; m = m[:4] + struct.pack("<I", len(m)) + m[8:]
RES = {"res/o-.png": "mipmap-xxxhdpi/ic_launcher.png", "res/XD.webp": "drawable-xxxhdpi/on.webp", "res/dA.webp": "drawable-xxxhdpi/acilis.webp", "res/z4.webp": "drawable-xxxhdpi/acilis_kare.webp"}
with zipfile.ZipFile(sys.argv[2], "w") as c:
    for i in z.infolist():
        if re.match(r"META-INF/(MANIFEST\.MF|\w+\.(SF|RSA)|version-control)", i.filename): continue
        b = m if i.filename == "AndroidManifest.xml" else r if i.filename == "resources.arsc" else open(os.path.join(K, RES.pop(i.filename)), "rb").read() if i.filename in RES else z.read(i)
        y = zipfile.ZipInfo(i.filename, (1981, 1, 1, 1, 1, 2)); y.compress_type = i.compress_type; c.writestr(y, b)
assert not RES, RES
