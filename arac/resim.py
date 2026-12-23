# Yayındaki resimleri kayıpsız küçültür (görüntü aynı kalır). Kullanım: python3 arac/resim.py <yayın klasörü>
# pip install mozjpeg-lossless-optimization pyoxipng
import glob, os, sys
from concurrent.futures import ThreadPoolExecutor
try: import mozjpeg_lossless_optimization as mj, oxipng
except ImportError: sys.exit("resim.py: eklentiler yok, resimler olduğu gibi kaldı")
def kucult(f):
    b = open(f, "rb").read(); y = mj.optimize(b) if f.endswith(".jpg") else oxipng.optimize_from_memory(b, level=6)
    if len(y) < len(b): open(f, "wb").write(y)
    return len(b) - min(len(y), len(b))
L = [f for u in ("jpg", "png") for f in glob.glob(os.path.join(sys.argv[1], "**/*." + u), recursive=True)]
with ThreadPoolExecutor(4) as t: print(f"resim: {len(L)} dosya, {sum(t.map(kucult, L)) // 1024} KB küçüldü")
