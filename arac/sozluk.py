#!/usr/bin/env python3
"""Büyük sözlüğü (uygulama/sozluk-buyuk.js) açık kaynaklardan üretir.
Kullanım: python3 arac/sozluk.py <klasör>  (klasörde: turkish_wordnet.xml, eng-tur.tei, tr_50k.txt, en.txt)
Kaynaklar: uygulama/KAYNAKLAR.txt"""
import re, sys, json, html, pathlib, collections
K = pathlib.Path(sys.argv[1]); U = pathlib.Path(__file__).parent.parent / "uygulama"
oku = lambda f: (K / f).read_text(encoding="utf8")
kucuk = lambda s: s.replace("I", "ı").replace("İ", "i").lower()
FREK = {}
for l in oku("tr_50k.txt").split("\n"):
    p = l.split()
    if len(p) == 2: FREK[p[0]] = int(p[1])
def frek(w):
    if " " in w: return min(frek(x) for x in w.split())
    n = FREK.get(w, 0)
    if re.search(r"m[ae]k$", w) and len(w) > 4:
        g = w[:-3]; n += sum(FREK.get(g + e, 0) for e in ("di","dı","du","dü","ti","tı","tu","tü","iyor","ıyor","uyor","üyor","yor","in","ın","er","ar","ir","ır","meye","maya","me","ma"))
    return n
# Çocuklara uygun olmayan maddeler çıkarılır (sözcük başında eşleşir).
YASAK_TR = r"seks|cinsel|cinsî|porno|erotik|şehvet|fahişe|orospu|pezevenk|kahpe|kaltak|ibne|eşcinsel|lezbiyen|travesti|genelev|fuhuş|fahiş kadın|zina|tecavüz|ırza|taciz|sapık|penis|vajina|meni|testis|döl yatağı|kamış yolu|adet görme|âdet görme|gebelik önle|kürtaj|prezervatif|intihar|canına kıy|uyuşturucu|esrar|eroin|kokain|afyon|keyif verici|sarhoş|içki|rakı|şarap|votka|viski|likör|meyhane|kumar|bahis|küfür|sövgü|argo|kaba |kabaca|müstehcen|açık saçık|metres|kapatma|zampara|hovarda|çapkın|gayrimeşru|sövme"
YASAK_TAM = {"abd","abe","am","göt","sik","sikmek","sikiş","piç","bok","meme","kaka","çiş","döl","şıllık","kevaşe","sürtük","yosma","dümbük","godoş","avrat","azgın","yatmak","becermek","düzmek","kaymak altı","bira","cin","bar","pavyon","haşiş","ot içmek"}
yasak_re = re.compile(r"(?<!\w)(" + YASAK_TR + r")")
def uygun(k, v): return k not in YASAK_TAM and not yasak_re.search(kucuk(k + " . " + v)) and not (set(kucuk(v).replace(",", " ").split()) & {"sikişmek","bok","göt","piç"})
def temiz(s, n=150):
    s = html.unescape(s).replace("`", "'").replace("${", "{").replace("\\", "")
    s = re.sub(r"\s+", " ", s).strip(" .;:,")
    if len(s) > n: s = s[:n].rsplit(" ", 1)[0].rstrip(",;") + "…"
    return (kucuk(s[:1]) + s[1:]) if s[1:2].islower() else s
src = (U / "sozluk.js").read_text(encoding="utf8")
VAR = {k: {kucuk(l.split("=")[0].strip()) for l in v.strip().split("\n")} for k, v in re.findall(r"^(\w+): `(.*?)`", src, re.S | re.M)}
assert len(VAR) == 8, list(VAR)
SYN, ID = [], {}
for b in re.findall(r"<SYNSET>.*?</SYNSET>", oku("turkish_wordnet.xml"), re.S):
    lit = [(m.group(1), int(m.group(2)), "FOREIGN" in m.group(3)) for m in re.finditer(r"<LITERAL>([^<]+)<SENSE>(\d+)</SENSE>(.*?)</LITERAL>", b)]
    d = re.search(r"<DEF>(.*?)</DEF>", b, re.S); d = d.group(1).split("|")[0] if d else ""
    pos = re.search(r"<POS>(\w)</POS>", b); s = dict(lit=lit, d=d, pos=pos.group(1) if pos else "", zit=re.findall(r"<SR>([^<]+)<TYPE>ANTONYM", b))
    SYN.append(s); ID[re.search(r"<ID>([^<]+)</ID>", b).group(1)] = s
harfli = re.compile(r"^[a-zçğıöşüâîû]+( [a-zçğıöşüâîû]+){0,3}$")
tanim = {}
for s in SYN:
    for w, n, y in s["lit"]:
        if harfli.match(w) and s["d"] and kucuk(temiz(s["d"])) != w and (w not in tanim or n < tanim[w][0]): tanim[w] = (n, temiz(s["d"]))
BEDEN = set("ağız ağzı ağzına ağzından ağzını göz gözü gözünü gözüne gözden gözünden gözleri baş başı başını başına baştan burnu burnunu burnundan kulak kulağı kulağına kulakları ayak ayağı ayağını ayağına ayakta el eli elini eline elden elinden yüz yüzü yüzünü yüzüne can canı canını canına kan kanı dil dili dilini diline dilinde yürek yüreği yüreğine içi içine içini kafa kafayı kafası kafasına kafasını parmak parmağını diş dişini boyun boynu boynunu bel belini sırt sırtı sırtını diz dizini kol kolu kollarını akıl aklı aklını aklına gönül gönlü gönlünü kalp kalbi kalbini ciğeri nefes söz sözü sözünü laf lafı ateş ateşe su suya taş taşı yol yolu yolunu hava havaya toz tozu ekmek ekmeğini iş işi işe gün günü".split())
sirali = sorted(tanim, key=lambda w: (-frek(w), w))
deyim = [w for w in sirali if " " in w and re.search(r"m[ae]k$", w) and w.split()[0] in BEDEN and uygun(w, tanim[w][1]) and w not in VAR["deyim"]][:1800]
turkce = [w for w in sirali if " " not in w and len(w) > 2 and frek(w) > 0 and uygun(w, tanim[w][1]) and w not in VAR["turkce"]][:6500]
es, gorulen = [], set(VAR["esanlam"])
for s in SYN:
    l = [w for w, n, y in s["lit"] if n <= 2 and " " not in w and harfli.match(w) and frek(w) >= 40 and uygun(w, s["d"])]
    l.sort(key=lambda w: -frek(w))
    if len(l) > 1 and l[0] not in gorulen: gorulen.add(l[0]); es.append((l[0], ", ".join(l[1:3])))
es.sort(key=lambda x: -frek(x[0])); es = es[:1500]
zit, gorulen = [], set(VAR["zit"])
for s in SYN:
    for z in s["zit"]:
        t = ID.get(z)
        if not t: continue
        a = [w for w, n, y in s["lit"] if n <= 3 and harfli.match(w) and frek(w) >= 20 and uygun(w, s["d"])]
        b = [w for w, n, y in t["lit"] if n <= 3 and harfli.match(w) and frek(w) >= 20 and uygun(w, t["d"])]
        if a and b and a[0] != b[0] and a[0] not in gorulen: gorulen |= {a[0], b[0]}; zit.append((a[0], b[0]))
# İngilizce - Türkçe
YASAK_EN = re.compile(r"sex|porn|erotic|nude|naked|rape|drug|cocaine|heroin|marijuana|cannabis|viagra|cialis|casino|poker|gambl|betting|lottery|whisk|vodka|wine|beer|liquor|alcohol|cigar|tobacco|suicide|breast|penis|vagina|anal|oral|orgasm|fetish|escort|bdsm|hentai|milf|slut|whore|bitch|dick|cock|pussy|boob|lesbian|gay|bisexual|incest|condom|abortion|sperm|lingerie|bikini|thong|strip|adult|xxx|nipple|genital|erect|semen|vibrator|masturb|horny|kink|twink|shemale|hardcore|playboy|webcam|lolita|teen|booty|tits|busty|virgin|seduc|affair|mistress|prostit|brothel")
EN = collections.OrderedDict()
for e in re.findall(r"<entry>.*?</entry>", oku("eng-tur.tei"), re.S):
    o = re.search(r"<orth>(.*?)</orth>", e)
    if o: EN.setdefault(o.group(1), []).extend(re.findall(r"<quote>(.*?)</quote>", e, re.S))
ing = []
for w in [w for w in oku("en.txt").split()[150:]]:
    if len(ing) >= 6500 or len(w) < 3 or w not in EN or w in VAR["ingilizce"] or YASAK_EN.search(w): continue
    q = []
    for x in EN[w]:
        x = temiz(re.split(r"\. |…", html.unescape(x))[0], 90)
        if x and len(x) <= 35 and not x.startswith("-") and "(" not in x and ")" not in x and uygun(x.split()[0], x) and x != w and x not in q: q.append(x)
    if q: ing.append((w, ", ".join(q[:3])))
B = dict(turkce=[(w, tanim[w][1]) for w in turkce], deyim=[(w, tanim[w][1]) for w in deyim], ingilizce=ing, esanlam=es, zit=zit)
govde = ",\n".join(f"{k}: `\n" + "\n".join(f"{a}={b}" for a, b in v) + "`" for k, v in B.items())
(U / "sozluk-buyuk.js").write_text("// arac/sozluk.py üretir; elle değiştirme. Kaynaklar ve lisanslar: KAYNAKLAR.txt\n{ const EK = {\n" + govde + "\n}; for (const [k, t] of Object.entries(EK)) SOZLUK[k] = SOZLUK[k].trim() + \"\\n\" + t.trim(); }\n", encoding="utf8")
say = {k: len(v.strip().split("\n")) + len(B.get(k, [])) for k, v in re.findall(r"^(\w+): `(.*?)`", src, re.S | re.M)}
src = re.sub(r"\nconst SOZLUK_SAYI = .*\n", "", src).rstrip() + "\nconst SOZLUK_SAYI = " + json.dumps(say) + ";\n"
(U / "sozluk.js").write_text(src, encoding="utf8")
print(say, sum(say.values()))
