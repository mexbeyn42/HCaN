# Gelişmiş harita verisini üretir: uygulama/harita2-veri.js, uygulama/harita/<plaka>.json, uygulama/harita/kabartma.webp
# Kullanım: python3 arac/harita2.py <kaynak klasörü>. Kaynaklar: Overture Maps (il/ilçe sınırı, ODbL), Natural Earth (ırmak, göl, ülke), AWS Terrain Tiles (yükselti).
import sys,json,io,math,os,zipfile,numpy as np,shapely,shapefile,pyarrow.parquet as pq
from shapely.geometry import shape,box
from shapely.ops import unary_union
from pyproj import Geod
from PIL import Image,ImageDraw,ImageFilter
K=sys.argv[1];U=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../uygulama");os.makedirs(U+"/harita",exist_ok=True)
B0,B1,E0,E1=25.3,45.1,35.6,42.4;W=1000
m=lambda e:np.degrees(np.log(np.tan(np.pi/4+np.radians(e)/2)));S=W/(B1-B0);H=round(float((m(E1)-m(E0))*S),1)
P=lambda b,e:((np.asarray(b)-B0)*S,(m(E1)-m(np.asarray(e)))*S)
pr=lambda g:shapely.transform(shapely.force_2d(g),lambda a:np.column_stack(P(a[:,0],a[:,1])));geod=Geod(ellps="WGS84")
def yol(g,n=1,enaz=0,ox=0,oy=0,k=1):
    o=[]
    for q in getattr(g,"geoms",[g]):
        if q.is_empty:continue
        h=[q.exterior,*q.interiors] if q.geom_type=="Polygon" else [q] if q.geom_type=="LineString" else []
        if q.geom_type=="Polygon" and q.area<enaz:continue
        for r in h:
            c=[(round((x-ox)*k*10**n),round((y-oy)*k*10**n)) for x,y in r.coords];s="";p=None
            f=lambda v:(("%.*f"%(n,v/10**n)).rstrip("0").rstrip(".") if n else str(v)) or "0"
            for x,y in c:
                if p is None:s="M"+f(x)+" "+f(y)+"l"
                elif (x,y)==p:continue
                else:s+=f(x-p[0])+(" " if y-p[1]>=0 else "")+f(y-p[1])+" "
                p=(x,y)
            if s[-1]!="l":o.append(s.strip().replace(" -","-")+("z" if q.geom_type=="Polygon" else ""))
    return "".join(o)
iller=json.load(open(K+"/tn/package/src/data/cityNamesByCode.json"))
t=pq.read_table(K+"/alan.parquet",filters=[("subtype","=","county")]).to_pylist()
ad=[(r["region"][3:],r["names"]["primary"]) for r in t];g=[shapely.from_wkb(r["geometry"]) for r in t]
i=ad.index(("48","Kara Ada"));j=ad.index(("48","Bodrum"));g[j]=g[j].union(g[i]);del g[i],ad[i];assert len(ad)==973
alan=[abs(geod.geometry_area_perimeter(shapely.simplify(x,.0002))[0])/1e6 for x in g]
g=list(shapely.coverage_clean([pr(x) for x in g]));assert shapely.coverage_is_valid(g)
ince=shapely.coverage_simplify(g,.09);kaba=shapely.coverage_simplify(g,.32)
# yükselti
d=np.load(K+"/dem.npz");D=d["d"];z=2**int(d["z"])*256;px=lambda b:(b+180)/360*z-int(d["x0"])*256;py=lambda e:(0.5-m(e)/360)*z-int(d["y0"])*256
kx=(px(B1)-px(B0))/W
il={}
for p in sorted(iller):
    ix=[i for i,a in enumerate(ad) if a[0]==p];q=unary_union([kaba[i] for i in ix]);f=unary_union([ince[i] for i in ix])
    M=Image.new("L",(D.shape[1],D.shape[0]));dr=ImageDraw.Draw(M)
    for r in getattr(f,"geoms",[f]):dr.polygon([(px(B0)+x*kx,py(E1)+y*kx) for x,y in r.exterior.coords],fill=1)
    v=D[np.asarray(M)>0];bu=max(getattr(q,"geoms",[q]),key=lambda a:a.area);c=shapely.maximum_inscribed_circle(bu,.5).coords[0]
    il[p]={"ad":iller[p],"d":yol(q,1,.4),"m":[round(c[0]),round(c[1])],"km":round(sum(alan[i] for i in ix)),"y":int(round(float(np.clip(v,0,None).mean()),-1)),"i":"|".join(sorted("Merkez" if ad[i][1]==iller[p]+" Merkez" else ad[i][1] for i in ix)),"_":q}
    x0,y0,x1,y1=f.bounds;k=1000/max(x1-x0,(y1-y0));l=[]
    for i in sorted(ix,key=lambda i:ad[i][1]):
        a=ince[i];bu=max(getattr(a,"geoms",[a]),key=lambda a:a.area);c=shapely.maximum_inscribed_circle(bu,.05).coords[0];n=ad[i][1]
        l.append(["Merkez" if n==iller[p]+" Merkez" else n,yol(a,0,.002,x0,y0,k),round((c[0]-x0)*k),round((c[1]-y0)*k),round(alan[i])])
    json.dump({"k":[round((x1-x0)*k),round((y1-y0)*k)],"l":l},open(f"{U}/harita/{p}.json","w"),ensure_ascii=False,separators=(",",":"))
for p in il:il[p]["k"]=[q for q in il if q!=p and il[p]["_"].intersection(il[q]["_"]).length>.6]
tr=unary_union([x["_"] for x in il.values()])
def oku(f):
    a=zipfile.ZipFile(f"{K}/ham/{f}.zip");n=[x[:-4] for x in a.namelist() if x.endswith(".shp")][0]
    return [(s.record.as_dict(),shape(s.shape.__geo_interface__)) for s in shapefile.Reader(shp=io.BytesIO(a.read(n+".shp")),dbf=io.BytesIO(a.read(n+".dbf")),encoding="utf8",encodingErrors="replace").iterShapeRecords() if s.shape.points]
C=box(B0,E0,B1,E1);al=lambda f:[(a,pr(q.intersection(C))) for a,q in oku(f) if q.intersects(C)]
AD={"Tigris":"Dicle","Al Furat":"Fırat","Firat":"Fırat","Evros":"Meriç","Akhurian":"Arpaçay","Delice":"Delice Irmağı","Fliyos":"Filyos Çayı","S. Göksu":"Göksu","Simav":"Simav Çayı","Porsuk":"Porsuk Çayı","Çekerek":"Çekerek Irmağı","Tundzha":"Tunca","Carsamba":"Çarşamba Çayı","Goksu (northern branch)":"Göksu","Aksu":"Aksu Çayı","Tohma":"Tohma Çayı"}
GOL={"Ataturk Barajt":"Atatürk Barajı","Beyşehir":"Beyşehir Gölü","Eğirdir":"Eğirdir Gölü","Keban Baraji":"Keban Barajı","Lake Tuz":"Tuz Gölü","Lake Van":"Van Gölü","Durusu Golu":"Terkos Gölü","Erçek":"Erçek Gölü","Hazar Dagi":"Hazar Gölü","Kyceiz Gölü":"Köyceğiz Gölü","Seyhan Baraji":"Seyhan Barajı","Çıldır":"Çıldır Gölü","Saksak Dagi":"Karakaya Barajı"}
yk=tr.buffer(1);ir={}
for f in ["ne_10m_rivers_lake_centerlines","ne_10m_rivers_europe"]:
    for a,q in al(f):
        q=q.intersection(yk);n=a.get("name") or ""
        if q.is_empty or q.length<4:continue
        ir.setdefault(AD.get(n,n),[]).append(q)
irm=[[n,yol(shapely.simplify(shapely.line_merge(unary_union(l)),.25))] for n,l in ir.items()]
gol=[]
for f in ["ne_10m_lakes","ne_10m_lakes_europe"]:
    for a,q in al(f):
        q=q.intersection(yk);n=a.get("name") or ""
        if q.is_empty or not q.area:continue
        gol.append([GOL.get(n,n),yol(shapely.simplify(q,.1),1),*[round(v) for v in q.centroid.coords[0]]])
ulke=[yol(shapely.simplify(q,.35),1,.5) for a,q in al("ne_10m_admin_0_countries") if a["ADM0_A3"]!="TUR"]
for p in il:del il[p]["_"]
V={"kutu":[W,H],"b":[B0,B1,E0,E1],"il":il,"irmak":irm,"gol":gol,"ulke":ulke}
open(U+"/harita2-veri.js","w").write("// arac/harita2.py ile üretildi. İl ve ilçe sınırları: © OpenStreetMap katkıcıları, Overture Maps (ODbL). Irmak, göl, ülke: Natural Earth. Yükselti: AWS Terrain Tiles.\nconst HARITA2 = "+json.dumps(V,ensure_ascii=False,separators=(",",":"))+";\n")
# kabartma
w=2000;h=round(H*2);X=px(B0)+(np.arange(w)+.5)/w*(px(B1)-px(B0));Y=py(E1)+(np.arange(h)+.5)/h*(py(E0)-py(E1))
R=np.asarray(Image.fromarray(D).resize((w,h),Image.LANCZOS,box=(px(B0),py(E1),px(B1),py(E0))))
gy,gx=np.gradient(R,720)
A=np.radians(315);hz=2.6;n=np.sqrt(1+(gx*hz)**2+(gy*hz)**2);l=np.clip((0.7071+0.7071*(gx*hz*0.7071+gy*hz*0.7071))/n,0,1)
DU=[0,100,300,500,1000,1500,2000,2500,3000,5200];RE=[(118,176,110),(140,192,118),(172,208,132),(214,220,146),(238,214,138),(226,178,104),(200,140,82),(168,106,66),(140,84,60),(250,246,240)]
rgb=np.stack([np.interp(R,DU,[c[i] for c in RE]) for i in range(3)],-1)
rgb=np.clip(rgb*(0.45+0.78*l[...,None]),0,255)
kara=Image.new("L",(w,h));dr=ImageDraw.Draw(kara)
for q in [tr]+[pr(q.intersection(C)) for a,q in oku("ne_10m_admin_0_countries") if q.intersects(C) and a["ADM0_A3"]!="TUR"]:
    for r in getattr(q,"geoms",[q]):
        if r.geom_type=="Polygon":dr.polygon([(x*2,y*2) for x,y in r.exterior.coords],fill=255)
T=Image.new("L",(w,h));dr=ImageDraw.Draw(T)
for r in getattr(tr,"geoms",[tr]):dr.polygon([(x*2,y*2) for x,y in r.exterior.coords],fill=255)
ka=np.asarray(kara.filter(ImageFilter.GaussianBlur(.7)))[...,None]/255;ta=np.asarray(T.filter(ImageFilter.GaussianBlur(.7)))[...,None]/255
dn=np.clip(-R,0,2500)/2500;su=np.stack([150-70*dn,200-60*dn,226-36*dn],-1);dis=rgb*.42+np.array([225,225,222])*.58
o=su*(1-ka)+(dis*(1-ta)+rgb*ta)*np.maximum(ka,ta)
o=np.where(ta>ka,rgb*ta+su*(1-ta),o)
Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save(U+"/harita/kabartma.webp",quality=74,method=6)
print(W,H,sum(x["km"] for x in il.values()),{il[p]["ad"]:(il[p]["km"],il[p]["y"],il[p]["i"].count("|")+1) for p in ["42","06","77","65","34","30"]},[x[0] for x in irm],[x[0] for x in gol])
