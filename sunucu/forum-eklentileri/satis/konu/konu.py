import sys,json,os,shutil,glob
sys.path.insert(0,'sat');from urun import *
L=json.load(open('sat/c/liste.json'));Z={}
tr=str.maketrans('çğıöşüÇĞİÖŞÜ','cgiosuCGIOSU')
os.makedirs('sat/yk',exist_ok=True);K=[]
for a in SIRA:
  t,c,renk,_,kart,oz,ay,ger,f=U[a];ad,s=L[a][0],L[a][1]
  z=f"{ad.translate(tr).replace(' ','-')}-{s}.zip";assert os.path.exists('sat/c/sat/'+z),z
  R=[(f'{a}-kapak.webp',f'{ad} tanıtım kapağı'),(f'{a}-ozellikler.webp',f'{ad} özellikleri (hareketli)')]+([('Panel-tam.webp','Tek Sunucu Paneli bilgisayar görünümü')] if a=='Panel' else [])+[('kurulum.webp','6 adımda kurulum: zip’i aç, yedek al, arşivden kur, lisans anahtarını gir')]
  li=lambda x:'[LIST]\n'+'\n'.join('[*]'+i for i in x)+'\n[/LIST]'
  r=lambda i:f'[CENTER][ATTACH type="full" alt="{R[i][1]}"]%{i}%[/ATTACH][/CENTER]'
  ornek={'Panel':'Resimlerdeki rakamlar örnektir.','Kalkan':'Resimlerdeki ekranlar örnek verilerle çizilmiştir.','Backlink':'Resimlerdeki ekran örnek verilerle çizilmiştir.','Baglanti':'Resimlerdeki ekran örnek verilerle çizilmiştir.'}.get(a,'')
  k=['Bu konunun altındaki zip dosyasını indirip bilgisayarınızda açın. İçinde KURULUM.txt ve kurulum zip’i bulunur.','Forumunuzun yedeğini alın.','Yönetim paneli > Eklentiler > “Arşivden kur” deyip içteki TekBilgin zip dosyasını seçin. Birden çoksa numara sırasıyla kurun.']
  if a=='Tema':k+=['Görünüm > Temalar > İçe aktar deyip Tek-Tema-stil.xml dosyasını yükleyin, sonra varsayılan tema yapın.']
  if a=='Kalkan':k+=['KURULUM.txt içindeki kısa bloğu src/config.php dosyasının sonuna ekleyin. Acil durumda tek boş dosyayla kapanır.']
  k+=['Yönetim paneli > Kurulum > Seçenekler sayfasında eklentinin adını açın, size verilen anahtarı “Lisans anahtarı” kutusuna yapıştırıp kaydedin. Anahtar alan adınıza özeldir.','Aynı sayfadan ayarlarınızı yapın.']
  m=f'''{r(0)}

[B][SIZE=5]{c}[/SIZE][/B]

{L[a][2]}

[HEADING=2]Öne çıkanlar[/HEADING]
{r(1)}

{li([f'[B]{x}:[/B] {y}' for x,y in kart])}

[HEADING=2]Bütün özellikler[/HEADING]
{li(oz)}
'''+(f'\n{r(2)}\n' if a=='Panel' else '')+(f'\n[I]{ornek}[/I]\n' if ornek else '')+f'''
[HEADING=2]Neleri ayarlayabilirsiniz?[/HEADING]
{li(ay)}

[HEADING=2]Gereksinimler[/HEADING]
{li(['XenForo 2.3 (lisansı ayrıca gerekir, pakete dahil değildir)','PHP 8.0 ve üstü']+([ger] if ger else []))}

[HEADING=2]Kurulum[/HEADING]
{r(len(R)-1)}

{li(k).replace('[LIST]','[LIST=1]')}

[HEADING=2]Paketin içinde ne var?[/HEADING]
{li(['Kurulmaya hazır eklenti dosyası'+(' ve tema dosyası' if a=='Tema' else ''),'Türkçe kurulum anlatımı']+(['Sayfa kodunda yapımcı künyesi olarak www.tkbilgin.com bağlantısı bulunur'] if a=='Tema' else [])+['Dosyalarda hiçbir sitenin giriş bilgisi, anahtarı ya da üye verisi yoktur'])}

[TABLE width="100%"]
[TR][TH]Ürün[/TH][TH]Sürüm[/TH][TH]Fiyat[/TH][/TR]
[TR][TD]{ad}[/TD][TD]{s}[/TD][TD][B][SIZE=5][COLOR=#c62828]{f} USD[/COLOR][/SIZE][/B][/TD][/TR]
[/TABLE]
Tek seferlik fiyattır, bir forum içindir. TL karşılığı satış günündeki kurla hesaplanır.

[B]Kurulum dosyası:[/B] {z}
[ATTACH]%z%[/ATTACH]'''
  K.append(dict(a=a,t=t,m=m,r=[x[0] for x in R],z=z))
  for x,_ in R: shutil.copy('sat/r/'+x,'sat/yk/'+x)
  shutil.copy('sat/c/sat/'+z,'sat/yk/'+z)
K.reverse() # Tema en son açılır, listede en üstte durur
json.dump(K,open('sat/yk/konular.json','w'),ensure_ascii=False)
print(len(K),sum(U[a][8] for a in U)); print(K[-1]['m'][:600])
