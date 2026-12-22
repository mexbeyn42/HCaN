#!/usr/bin/env python3
"""Bilgin uygulama ikonlarını Tek Bilgin logosundan üretir. Kullanım: python3 arac/ikon.py <logo.png|webp> <kalın yazı tipi>"""
import sys, pathlib
from PIL import Image, ImageDraw, ImageFont

logo = Image.open(sys.argv[1]).convert("RGBA"); logo = logo.crop(logo.getbbox())
# Logonun üst bölümündeki işaret; alttaki "TEK BİLGİN" yazısı alınmaz.
isaret = logo.crop((0, 0, logo.width, int(logo.height * .775))); isaret = isaret.crop(isaret.getbbox())

def ikon(n, oran, ad):
    """oran: içeriğin ikon içinde kapladığı genişlik (maskeli ikonda kenar payı büyük)."""
    k = 4; N = n * k; c = Image.new("RGBA", (N, N), (234, 246, 255, 255)); d = ImageDraw.Draw(c)
    w = int(N * oran); i = isaret.resize((w, int(w * isaret.height / isaret.width)), Image.LANCZOS)
    f = ImageFont.truetype(sys.argv[2], int(w * .30)); b = d.textbbox((0, 0), "Bilgin", font=f)
    ara = int(w * .06); y = (N - (i.height + ara + b[3] - b[1])) // 2
    c.alpha_composite(i, ((N - w) // 2, y))
    d.text(((N - (b[2] - b[0])) // 2 - b[0], y + i.height + ara - b[1]), "Bilgin", font=f, fill=(16, 52, 82, 255))
    c.convert("RGB").resize((n, n), Image.LANCZOS).save(pathlib.Path(__file__).parent.parent / "uygulama/ikon" / ad)

for n, o, ad in [(192, .82, "bilgin-192.png"), (512, .82, "bilgin-512.png"), (512, .62, "bilgin-maske-512.png"), (180, .80, "bilgin-apple-180.png")]:
    ikon(n, o, ad)
