#!/usr/bin/env python3
"""Çevrilmemiş ifadeleri Türkçeye bağlar: derle.py <dil.txt (json satırları)> <parçalı ifadeler.json> <çıkış.json>"""
import json, os, re, sys
K = os.path.dirname(os.path.abspath(__file__)); oku = lambda a: open(os.path.join(K, a), encoding="utf-8").read()
L = [json.loads(x) for x in open(sys.argv[1], encoding="utf-8") if x.startswith('["')]; asil = {x[0]: x[2] for x in L}
D, b = {}, None
for s in oku("adlar.txt").splitlines():
    if s.startswith("# "): b = D[s[2:]] = {}
    elif s: b.update(p.split("=", 1) for p in s.split(";"))
C, kalan = {}, []
for s in oku("ceviri.txt").splitlines():
    if s.strip(): a, m = s.split(" = ", 1); C[a] = m.replace("\\n", "\n")
ekle = lambda e: D["emoji-ek"][re.sub(r"^(medium) (light|dark)", r"\1-\2", e.lower())]
def emoji(m):
    if m in D["emoji"]: return D["emoji"][m]
    ad, _, ek = m.partition(": "); return D["emoji"][ad] + ": " + ", ".join(ekle(e.strip()) for e in ek.split(","))
for a, m in asil.items():
    if a in C: continue
    if a.startswith("emoji."): C[a] = emoji(m.strip())
    elif a.startswith("language_code."): C[a] = D["dil"][m.strip()]
    elif a.startswith("utc_"):
        o, yer = re.match(r"(\(UTC[^)]*\)) (.*)", m).groups(); C[a] = o + " " + ", ".join(D["yer"].get(y, y) for y in yer.split(", "))
    elif not re.search("[çğışöüÇĞİŞÖÜ]", m): kalan.append(a + " | " + m.strip()[:70])
P = json.load(open(sys.argv[2], encoding="utf-8"))
for blok in oku("parca.txt").strip().split("\n\n"):
    a, *S = blok.splitlines(); m = P[a]
    for s in S:
        e, y = s.split(" => "); assert m.count(e) == 1, (a, e); m = m.replace(e, y)
    asil[a] = P[a]; C[a] = m
# Değişkenler, kod ve bağlantılar korunmuş mu?
iz = lambda m: sorted(re.findall(r"\{[^}\s]+\}|\$\w+|https?://[^\s\"<]+|<(?:/?\w+)|\\XF[\\\w]+|\[/?\w+", m)); hata = 0
for a, m in C.items():
    if a not in asil: print("BİLİNMEYEN", a) if a not in P else asil.setdefault(a, P[a])
    if a in asil and iz(asil[a]) != iz(m): hata += 1; print("FARK", a, set(iz(asil[a])) ^ set(iz(m)))
C = {a: m for a, m in C.items() if asil.get(a) != m}
json.dump(C, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(C), "çeviri,", hata, "fark; olduğu gibi kalan", len(kalan)); print(" ; ".join(kalan))
