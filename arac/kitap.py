# arac/kitap/*.txt kitaplarından uygulama/kitap/*.json üretir. Kullanım: python3 arac/kitap.py
# Biçim: ilk satırlar "ad:", "yazar:", "tur:", "sira:", "renk:", "simge:", "not:"; sonra "## Bölüm" ve boş satırla ayrılmış paragraflar.
import glob,json,os,re
K=os.path.dirname(os.path.abspath(__file__));U=K+"/../uygulama/kitap/";os.makedirs(U,exist_ok=True);L=[]
for f in sorted(glob.glob(K+"/kitap/*.txt")):
    m={};s=open(f,encoding="utf8").read();b,g=re.split(r"\n(?=## )",s,maxsplit=1)
    for x in b.strip().splitlines():a,v=x.split(":",1);m[a.strip()]=v.strip()
    bol=[]
    for x in re.split(r"(?m)^## ",g):
        if not x.strip():continue
        a,_,t=x.partition("\n");p=[re.sub(r"\s+"," ",y).strip() for y in re.split(r"\n\s*\n",t)];p=[y for y in p if y];assert p,(f,a);bol.append([a.strip(),p])
    i=os.path.basename(f)[:-4];n=sum(len(y.split()) for _,p in bol for y in p)
    json.dump({"bol":bol},open(U+i+".json","w",encoding="utf8"),ensure_ascii=False,separators=(",",":"))
    L.append([int(m.get("sira",50)),{"id":i,"ad":m["ad"],"yazar":m["yazar"],"tur":m["tur"],"renk":m["renk"],"simge":m["simge"],"not":m.get("not",""),"kaynak":m.get("kaynak",""),"b":len(bol),"n":n}])
L=[x for _,x in sorted(L,key=lambda x:x[0])];json.dump(L,open(U+"liste.json","w",encoding="utf8"),ensure_ascii=False,separators=(",",":"));print(len(L),"kitap,",sum(x["n"] for x in L),"sözcük");[print(" ",x["id"],x["b"],x["n"]) for x in L]
