"""Forum eklentisinin _data dosyalarını, simgelerini ve kurulum zip'lerini üretir. Kullanım: python3 hazirla.py [zip klasörü] [lucide klasörü]
Kod: TekBilgin/<Ad>/*.php · şablonlar: sablon/ · bu dosya: eklenti bilgisi, şablon değişiklikleri, ayarlar."""
from xml.sax.saxutils import escape
import json, os, re, sys, zipfile
from xml.sax.saxutils import quoteattr as Q
K = os.path.dirname(os.path.abspath(__file__)); ZIP = sys.argv[1] if len(sys.argv) > 1 else ''; LUC = sys.argv[2] if len(sys.argv) > 2 else ''
def cd(s): assert ']]>' not in s; return f'<![CDATA[{s}]]>'
def simge(ad): return re.sub(r'\s+', ' ', re.search(r'<svg[^>]*>(.*)</svg>', open(f'{LUC}/{ad}.svg').read(), re.S)[1]).strip()
def veriurl(ad):
    s = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'>" + simge(ad).replace('"', "'") + '</svg>'
    return '"data:image/svg+xml,' + s.replace('<', '%3C').replace('>', '%3E') + '"'
# ön ek no: (simge, zemin, yazı)
ONEK = {1: ('wrench', '#f7b500', '#1d1500'), 2: ('book-open', '#c62828', '#fff'), 3: ('key-round', '#9bc31c', '#141a00'), 4: ('life-buoy', '#1b7a2b', '#fff'), 5: ('megaphone', '#b71c1c', '#fff'), 6: ('bandage', '#b3470f', '#fff'), 7: ('cpu', '#1c2430', '#fff'), 8: ('image', '#12b5e5', '#00222d'), 9: ('rotate-ccw', '#66707d', '#fff'), 10: ('layers', '#37474f', '#fff'), 11: ('wand-sparkles', '#0c756f', '#fff'), 12: ('lightbulb', '#c2450a', '#fff'), 13: ('git-compare', '#b8094f', '#fff'), 14: ('usb', '#3a1c9e', '#fff'), 15: ('app-window', '#a32424', '#fff'), 16: ('newspaper', '#7424b4', '#fff'), 17: ('smartphone', '#15508f', '#fff')}
AFIS = {'kurucu': ('crown', '#b71c1c', '#fff'), 'moderator': ('shield-check', '#1b7a2b', '#fff'), 'premium': ('gem', '#f7b500', '#1d1500'), 'kayitli': ('user-check', '#4a5a70', '#fff'), 'misafir': ('user', '#5d6673', '#fff')}
ROZET = {'m': 'message-square-text', 'k': 'pen-line', 'o': 'eye', 't': 'thumbs-up', 'v': 'heart-handshake', 'b': 'compass', 'c': 'circle-check-big', 'd': 'folder-up', 'u': 'trophy', 'y': 'calendar-check', 'kurucu': 'crown', 'moderator': 'shield-check', 'premium': 'gem', 'oncu': 'flag'}
ONEKAD = {1: 'Nasıl Yapılır?', 2: 'Nedir?', 3: 'Root', 4: 'Yardım', 5: 'Duyuru', 6: 'Fix', 7: 'Rom', 8: 'Wallpaper', 9: 'TWRP', 10: 'Kernel', 11: 'Magisk', 12: 'İpuçları', 13: 'Farklar', 14: 'Driver', 15: 'Program', 16: 'Haber', 17: 'Uygulama'}
AFISAD = {'kurucu': 'Kurucu afişi', 'moderator': 'Moderatör afişi', 'premium': 'Premium afişi', 'kayitli': 'Kayıtlı üye afişi', 'misafir': 'Misafir afişi'}
# seçilebilen simgeler
SIMGE = {'wrench': 'Anahtar (tamir)', 'book-open': 'Açık kitap', 'key-round': 'Anahtar', 'life-buoy': 'Can simidi', 'megaphone': 'Megafon', 'bandage': 'Yara bandı', 'cpu': 'İşlemci', 'image': 'Resim', 'rotate-ccw': 'Geri dön', 'layers': 'Katmanlar', 'wand-sparkles': 'Sihirli değnek', 'lightbulb': 'Ampul', 'git-compare': 'Karşılaştır', 'usb': 'USB', 'app-window': 'Pencere', 'newspaper': 'Gazete', 'smartphone': 'Telefon', 'crown': 'Taç', 'shield-check': 'Kalkan', 'gem': 'Elmas', 'user-check': 'Onaylı üye', 'user': 'Üye', 'star': 'Yıldız', 'heart': 'Kalp', 'flame': 'Alev', 'zap': 'Şimşek', 'bell': 'Zil', 'rocket': 'Roket', 'trophy': 'Kupa', 'medal': 'Madalya', 'download': 'İndir', 'settings': 'Dişli', 'terminal': 'Komut satırı', 'code': 'Kod', 'bug': 'Böcek', 'lock': 'Kilit', 'circle-help': 'Soru işareti', 'circle-check': 'Onay', 'triangle-alert': 'Uyarı', 'info': 'Bilgi', 'gift': 'Hediye', 'pin': 'Raptiye', 'package': 'Paket', 'camera': 'Kamera', 'music': 'Nota', 'gamepad-2': 'Oyun kolu', 'battery-charging': 'Pil', 'wifi': 'Kablosuz ağ'}
# yalnız ön ek ve afişlerde seçilen ek simgeler (kutu.svg büyümesin diye ayrı)
SIMGE_EK = {'laptop': 'Dizüstü', 'monitor': 'Ekran', 'tablet': 'Tablet', 'watch': 'Saat', 'tv': 'Televizyon', 'headphones': 'Kulaklık', 'speaker': 'Hoparlör', 'printer': 'Yazıcı', 'router': 'Modem', 'bluetooth': 'Bluetooth', 'cable': 'Kablo', 'plug': 'Fiş', 'hard-drive': 'Disk', 'memory-stick': 'Bellek', 'server': 'Sunucu', 'cloud': 'Bulut', 'globe': 'Dünya', 'bot': 'Robot', 'brain': 'Beyin', 'sparkles': 'Parıltı', 'puzzle': 'Eklenti', 'palette': 'Palet', 'brush': 'Fırça', 'video': 'Video', 'play': 'Oynat', 'mic': 'Mikrofon', 'film': 'Film', 'file-text': 'Belge', 'file-archive': 'Arşiv dosyası', 'folder': 'Klasör', 'save': 'Kaydet', 'upload': 'Yükle', 'link': 'Bağlantı', 'search': 'Büyüteç', 'clock': 'Saat (zaman)', 'calendar': 'Takvim', 'map-pin': 'Konum', 'shopping-cart': 'Sepet', 'tag': 'Etiket', 'percent': 'İndirim', 'banknote': 'Para', 'message-circle': 'Konuşma', 'circle-question-mark': 'Soru (daire)', 'thumbs-up': 'Beğeni', 'users': 'Üyeler', 'flag': 'Bayrak', 'target': 'Hedef', 'graduation-cap': 'Mezuniyet', 'scale': 'Terazi', 'hammer': 'Çekiç', 'scissors': 'Makas', 'eye': 'Göz', 'sun': 'Güneş', 'moon': 'Ay', 'snowflake': 'Kar tanesi', 'coffee': 'Kahve', 'car': 'Araba', 'swords': 'Kılıçlar', 'ban': 'Yasak', 'archive': 'Arşiv', 'check': 'Tik', 'x': 'Çarpı', 'plus': 'Artı'}
YAZI = '#fff=Beyaz\n#1d1500=Koyu'
O_OZ = [
    ('tbOnBicim', 'radio', '2px', 'Köşeler', '', 'OnekGenel', '0=Köşeli\n2px=Az yuvarlak\n6px=Yuvarlak\n99px=Hap'),
    ('tbOnDolgu', 'radio', 'dolu', 'Dolgu', '', 'OnekGenel', 'dolu=Dolu renk\nacik=Açık zemin, renkli yazı\ncerceve=Yalnız çerçeve'),
    ('tbOnParlak', 'boolean', True, 'Hafif parlaklık ve alt gölge', '', 'OnekGenel'),
    ('tbOnBoy', 'number', 19, 'Ön ek yüksekliği (piksel)', '16 ile 30 arası.', 'OnekGenel'),
    ('tbOnPunto', 'number', 11, 'Ön ek yazı boyu (piksel)', '', 'OnekGenel'),
    ('tbOnBuyuk', 'boolean', False, 'Yazı büyük harf olsun', '', 'OnekGenel'),
    ('tbOnSimge', 'boolean', True, 'Simge görünsün', '', 'OnekGenel'),
    ('tbOnTek', 'boolean', False, 'Telefonda konu listesinde yalnız simge kalsın', 'Başlıklara daha çok yer açar.', 'OnekGenel'),
    ('tbOnHareket', 'radio', 'salla', 'Simgenin hareketi', '', 'OnekGenel', 'salla=Sallanma\nnabiz=Büyüyüp küçülme\nzipla=Zıplama\ndon=Dönme\nyok=Hareketsiz'),
    ('tbOnSure', 'number', 24, 'Hareketin süresi (saniyenin onda biri)', '24 yazılırsa 2,4 saniye. Konu başlığında ve mesajda biraz daha yavaş oynar.', 'OnekGenel'),
    ('tbOnSurekli', 'boolean', False, 'Listede de sürekli oynasın', 'Kapalıyken listede iki kez oynar ve durur.', 'OnekGenel'),
]
O_VG = {'OnekGenel': 'Bütün ön ek ve afişler'}
_ph = lambda d: '[' + ', '.join(f"'{k}' => ['s' => '{v[0]}', 'z' => '{v[1]}', 'y' => '{v[2]}']" for k, v in d.items()) + ']'
open(K + '/TekBilgin/Onek/Temel.php', 'w').write("<?php\n// hazirla.py üretir: başlangıç tasarımları ve seçilebilen simgeler\nreturn [\n\t'onek' => " + _ph(ONEK) + ",\n\t'afis' => " + _ph(AFIS) + ",\n\t'simge' => [" + ', '.join(f"'{k}' => '{v}'" for k, v in {**SIMGE, **SIMGE_EK}.items()) + "],\n];\n")
T_VG = {'Genel': 'Genel', 'AnaSayfa': 'Ana sayfa ve kategoriler', 'KonuListesi': 'Konu listesi', 'Mesaj': 'Konu sayfası ve mesajlar', 'Uyelik': 'Giriş ve üyelik'}
HESAP = {'news-feed': 'rss', 'member': 'messages-square', 'reactions': 'thumbs-up', 'account-details': 'user-pen', 'security': 'shield-check', 'privacy': 'lock', 'preferences': 'sliders-horizontal', 'signature': 'signature', 'upgrades': 'gem', 'connected-accounts': 'link', 'following': 'users', 'ignored': 'user-x', 'cikis': 'log-out'}
if LUC: open(K + '/sablon/tb_hesap.less', 'w').write('// hazirla.py üretir: hesap menüsü simgeleri (sayfanın içinde gider, ayrı istek yok)\n.tbh { display: flex; align-items: center; gap: 9px; &:before { content: ""; flex: none; width: 18px; height: 18px; background: @xf-tbIkon; -webkit-mask: var(--s) center/contain no-repeat; mask: var(--s) center/contain no-repeat; } }\n.tbh--cikis { color: #c62828; &:before { background: #c62828; } }\n' + '\n'.join(f'.tbh--{a} {{ --s: url({veriurl(b)}); }}' for a, b in HESAP.items()) + '\n')
# sayfanın en başındaki betik: kaynağı kisisel/on.js
_on = open(K + '/../kisisel/on.js').read().replace('__S__', __import__('hashlib').sha256(open(K + '/../kisisel/kisisel.js', 'rb').read()).hexdigest()[:8]).replace('__G__', __import__('hashlib').sha256(open(K + '/../kisisel/gun.js', 'rb').read()).hexdigest()[:8])
open(K + '/sablon/tb_kisisel.html', 'w').write('<script>' + re.sub(r'\n+', '\n', re.sub(r'^/\*.*?\*/$', '', _on, flags=re.M)).strip() + '</script>')
def sab(a): return open(f'{K}/sablon/{a}').read().replace('{SIMGELER}', ''.join(f'<label title="{b}"><input type="radio" name="tbks" value="{i}" aria-label="{b}" /><svg aria-hidden="true"><use href="{{$g}}#{i}"></use></svg></label>' for i, b in SIMGE.items()))
if LUC:
    open(K + '/sablon/tb_onek_simge.less', 'w').write('// hazirla.py üretir: simge listesi (yalnız kullanılan simge sayfaya gider)\n' + '\n'.join(f'.tbsim({a}) {{ --s: url({veriurl(a)}); }}' for a in {**SIMGE, **SIMGE_EK}) + '\n')
    os.makedirs(K + '/js', exist_ok=True)
    open(K + '/js/rozet.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg">' + ''.join(f'<symbol id="{k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{simge(v)}</symbol>' for k, v in ROZET.items()) + '</svg>')
    open(K + '/js/onek.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg">' + ''.join(f'<symbol id="{k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">{simge(k)}</symbol>' for k in {**SIMGE, **SIMGE_EK}) + '</svg>')
    open(K + '/js/kutu.svg', 'w').write('<svg xmlns="http://www.w3.org/2000/svg">' + ''.join(f'<symbol id="{k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{simge(v)}</symbol>' for k, v in ((x, x) for x in SIMGE)) + '</svg>')
K_OZ = [
    ('tbSpKalin', 'boolean', True, 'Düğme yazısı kalın olsun', '', 'KutuDugme'),
    ('tbSpSimge', 'select', 'yok', 'Varsayılan simge', 'Kutu eklerken başka simge seçilmediyse bu kullanılır.', 'KutuDugme', 'yok=Simge yok\n' + '\n'.join(f'{a}={b}' for a, b in SIMGE.items())),
    ('tbSpoilerBicim', 'radio', 'tema', 'Varsayılan düğme', '', 'KutuDugme', 'tema=Temanın düğmesi\ndolu=Aşağıdaki renk\ncerceve=Yalnız çerçeve'),
    ('tbSpoilerRenk', 'color', '#1f73b7', 'Düğme rengi', '', 'KutuDugme'),
    ('tbSpYazi', 'color', '#ffffff', 'Düğme yazısının rengi', '', 'KutuDugme'),
    ('tbSpPunto', 'number', 12, 'Yazı boyu (piksel)', '', 'KutuDugme'),
    ('tbSpKose', 'number', 4, 'Köşe yuvarlaklığı (piksel)', '', 'KutuDugme'),
    ('tbSpOk', 'boolean', False, 'Açılır oku görünsün', '', 'KutuDugme'),
    ('tbSpoilerTam', 'boolean', False, 'Düğme satır boyunca uzasın', '', 'KutuDugme'),
    ('tbSpoiler', 'boolean', True, 'Yalnız başlık yazsın', 'Kapatılırsa başına "Spoiler:" gelir.', 'KutuDugme'),
    ('tbSpoilerYazi', 'string', '', 'Başlıksız kutunun düğme yazısı', 'Boşsa "Daha fazla gör" yazar.', 'KutuDugme'),
    ('tbSpoilerAcik', 'boolean', False, 'Kutular açık gelsin', '', 'KutuAlt'),
    ('tbSpZemin', 'color', {'default': '#f4f4f4', 'alternate': '#1b1f25'}, 'Alttaki kutunun rengi', '', 'KutuAlt'),
    ('tbSpCizgiRenk', 'color', '#12c2b0', 'Yan çizginin rengi', '', 'KutuAlt'),
    ('tbSpCizgi', 'number', 4, 'Yan çizginin kalınlığı (piksel)', '0 yazılırsa çizgi kalkar.', 'KutuAlt'),
    ('tbSpSatirKalin', 'boolean', True, 'Alt satırlar kalın olsun', '', 'KutuAlt'),
    ('tbSpIm', 'radio', '›', 'Satır başı işareti', '', 'KutuAlt', '›=Ok ›\n•=Nokta •\n–=Çizgi –\nyok=İşaret yok'),
    ('tbSpAyrac', 'boolean', True, 'Satırların arasında çizgi olsun', '', 'KutuAlt'),
]
K_VG = {'KutuDugme': 'Düğme (üstteki yer)', 'KutuAlt': 'Açılan kutu ve satırlar'}
def deg(k, t, bul, yeni, is_='preg_replace', no=10): return dict(k=k, t=t, bul=bul, yeni=yeni, is_=is_, no=no)
# ad, tür (boolean/number/string/color/unit), değer, başlık, açıklama, alan
T_OZ = [
    ('tbKare', 'boolean', True, 'Resimler kare olsun', 'Kapatılırsa üye resimleri temanın kendi köşe ayarını kullanır.', 'Genel'),
    ('tbKose', 'unit', '3px', 'Resim köşe yuvarlaklığı', '0 tam köşeli yapar.', 'Genel'),
    ('tbTuruncu', 'color', '#e8890c', 'Vurgu rengi (turuncu)', '', 'Genel'),
    ('tbMesajBaslik', 'color', {'default': '#c81e2b', 'alternate': '#ff7a7a'}, 'Konu içindeki başlıkların rengi', '', 'Genel'),
    ('tbAcikMavi', 'color', '#2b86c8', 'Etiket kenarının rengi', 'Etiketin üstüne gelince.', 'Genel'),
    ('tbIkon', 'color', {'default': '#1b5e96', 'alternate': '#5aa0d6'}, 'Sayı kartı simgesi (koyu ton)', '', 'Genel'),
    ('tbIkon2', 'color', '#94b4cc', 'Sayı kartı simgesi (açık ton)', '', 'Genel'),
    ('tbGuc', 'boolean', True, 'Başlıktaki hareketli logo', 'Sayfa başlığının sağındaki silik simge.', 'Genel'),
    ('tbOynat', 'boolean', True, 'Ön ek ve afiş simgeleri oynasın', '', 'Genel'),
    ('tbSimge', 'boolean', True, 'Menü ve düğmelere simge', '', 'Genel'),
    ('tbKonuSayisi', 'number', 2, 'Bölüm başına son konu', '1 ile 5 arası.', 'AnaSayfa'),
    ('tbKonuMobil', 'boolean', False, 'Son konular telefonda da görünsün', 'Kapalıyken telefonda yalnız bölüm adı ve sayılar durur.', 'AnaSayfa'),
    ('tbAnaBaslik', 'boolean', False, 'Ana sayfada başlık barı', 'Site adı, "Yeni mesajlar" ve "Konu aç" düğmeleri.', 'AnaSayfa'),
    ('tbAciklama', 'boolean', False, 'Bölüm açıklamaları görünsün', '', 'AnaSayfa'),
    ('tbDaralt', 'boolean', True, 'Kategoriler açılıp kapansın', '', 'AnaSayfa'),
    ('tbKapali', 'string', '', 'Başta kapalı gelecek kategoriler', 'Kategori numaraları, virgülle. Üye açarsa açık kalır.', 'AnaSayfa'),
    ('tbKatZemin1', 'color', {'default': '#cfd1d4', 'alternate': '#2b3037'}, 'Kategori başlığı zemini (sol)', '', 'AnaSayfa'),
    ('tbKatZemin2', 'color', {'default': '#e8e9eb', 'alternate': '#20242a'}, 'Kategori başlığı zemini (sağ)', 'İki renk aynı yapılırsa geçiş kalkar.', 'AnaSayfa'),
    ('tbKatYazi', 'color', {'default': '#15181c', 'alternate': '#f1f2f4'}, 'Kategori başlığı yazısı', '', 'AnaSayfa'),
    ('tbKatCizgi', 'number', 4, 'Başlığın üst çizgisi (piksel)', '0 yazılırsa çizgi kalkar.', 'AnaSayfa'),
    ('tbKatSimge', 'boolean', True, 'Başlığın sağındaki silik simge', '', 'AnaSayfa'),
    ('tbKatGuc', 'boolean', True, 'Kategori başında güç düğmesi', 'Kategoride okunmamış konu varsa tema renginde yanar, yoksa silik durur.', 'AnaSayfa'),
    ('tbKatSerit', 'boolean', True, 'Satırlar bir koyu bir açık olsun', '', 'AnaSayfa'),
    ('tbKatOk', 'radio', '»', 'Alt bölüm işareti', '', 'AnaSayfa', '»=Çift ok »\n›=Tek ok ›\n•=Nokta •\n–=Çizgi –'),
    ('tbToplam', 'boolean', True, 'Kategori toplamları', '', 'AnaSayfa'),
    ('tbGelen', 'boolean', True, 'Son gelen üyeler', '', 'AnaSayfa'),
    ('tbGelenSaat', 'number', 48, 'Son gelenler kaç saat', '1 ile 168 arası.', 'AnaSayfa'),
    ('tbGelenAdet', 'number', 60, 'En çok kaç üye yazılsın', '1 ile 60 arası.', 'AnaSayfa'),
    ('tbGelenSira', 'radio', 'son', 'Üyelerin sırası', '', 'AnaSayfa', 'son=Son giren önce\nad=Ada göre\nmesaj=Mesajı çok olan önce'),
    ('tbGelenBicim', 'radio', 'ad', 'Üyeler nasıl görünsün', '', 'AnaSayfa', 'ad=Yalnız ad\nresim=Yalnız resim\niki=Resim ve ad'),
    ('tbGelenYazi', 'string', 'Son {saat} saatte gelenler', 'Kutunun başlığı', '{saat} ve {sayi} yerine sayılar yazılır.', 'AnaSayfa'),
    ('tbYanKapali', 'boolean', True, 'Telefonda alttaki kutular kapalı gelsin', 'En yeni üyeler, son mesajlar, trend içerikler gibi kutular dokununca açılır. Geniş ekranda hep açıktır.', 'AnaSayfa'),
    ('tbBar', 'boolean', True, 'Sabit ve normal konu ayırıcısı', '', 'KonuListesi'),
    ('tbBarSabit', 'string', 'Sabit konular', 'Sabit konu yazısı', '', 'KonuListesi'),
    ('tbBarNormal', 'string', 'Normal konular', 'Normal konu yazısı', '', 'KonuListesi'),
    ('tbBarSabitRenk', 'color', '#e8890c', 'Sabit konu çizgisi', '', 'KonuListesi'),
    ('tbBarNormalRenk', 'color', '#2b86c8', 'Normal konu çizgisi', '', 'KonuListesi'),
    ('tbBarSimge', 'boolean', True, 'Ayırıcıda simge olsun', '', 'KonuListesi'),
    ('tbBarSayi', 'boolean', False, 'Ayırıcıda konu sayısı yazsın', '', 'KonuListesi'),
    ('tbSabitZemin', 'boolean', False, 'Sabit konuların zemini hafif renkli olsun', 'Sabit konu çizgisinin rengi kullanılır.', 'KonuListesi'),
    ('tbHizliKonu', 'boolean', False, 'Listenin başında hızlı konu kutusu', 'Kapalıyken konu "Konu aç" düğmesiyle açılır.', 'KonuListesi'),
    ('tbListeSerit', 'boolean', True, 'Konular bir beyaz bir gri olsun', '', 'KonuListesi'),
    ('tbEditorBoy', 'number', 420, 'Konu açarken yazı alanının yüksekliği (piksel)', '', 'Mesaj'),
    ('tbEditorSabit', 'boolean', True, 'Yazı araçları üstte sabit kalsın', 'Uzun yazıda sayfa kaydırılınca araç çubuğu ekranın üstünde durur.', 'Mesaj'),
    ('tbTekSatir', 'boolean', True, 'Konu başlığı tek satırlık bar olsun', 'Uzun başlık üç nokta ile kısalır, dokununca açılır.', 'Mesaj'),
    ('tbCerceve', 'boolean', True, 'Kıdeme göre resim çerçevesi', '', 'Mesaj'),
    ('tbCerceveKalin', 'number', 3, 'Çerçeve kalınlığı (piksel)', '', 'Mesaj'),
    ('tbCerceveGun', 'string', '22,32,42,52', 'Çerçeve günleri', 'Dört kenarın renkleneceği üyelik günü, virgülle.', 'Mesaj'),
    ('tbCerceveUst', 'color', '#4285f4', 'Üst kenar', '', 'Mesaj'),
    ('tbCerceveSag', 'color', '#ea4335', 'Sağ kenar', '', 'Mesaj'),
    ('tbCerceveAlt', 'color', '#fbbc05', 'Alt kenar', '', 'Mesaj'),
    ('tbCerceveSol', 'color', '#34a853', 'Sol kenar', '', 'Mesaj'),
    ('tbCerceveBicim', 'radio', 'solid', 'Çerçeve biçimi', '', 'Mesaj', 'solid=Düz\ndashed=Kesik\ndotted=Noktalı\ndouble=Çift'),
    ('tbCerceveEkip', 'boolean', False, 'Yöneticilerin çerçevesi hep tam olsun', '', 'Mesaj'),
    ('tbCerceveIsik', 'boolean', False, 'Tam çerçeve hafif parlasın', '', 'Mesaj'),
    ('tbUyeKod', 'boolean', True, 'Üyelikte resimli güvenlik kodu', 'Resimdeki beş rakam yazılır.', 'Uyelik'),
    ('tbUyeKutu', 'boolean', True, 'Üyelikte "Ben insanım" kutusu', 'Dokununca tarayıcı arkada küçük bir hesap yapar. Güvenlik kodu kapalıysa bu kutu her zaman çıkar.', 'Uyelik'),
    ('tbHizliSira', 'string', 'google, facebook, github', 'Hızlı giriş düğmelerinin sırası', 'Virgülle. Yazılmayanlar sona gelir.', 'Uyelik'),
    ('tbHizliUst', 'boolean', True, 'Üye olurken hızlı giriş düğmeleri görünsün', '', 'Uyelik'),
    ('tbGirisYazi', 'string', 'Tek Bilgin’e hoş geldiniz', 'Giriş penceresinin üst yazısı', '', 'Uyelik'),
    ('tbUyeYazi', 'string', 'Aramıza katılın', 'Üyelik penceresinin üst yazısı', '', 'Uyelik'),
    ('tbBenzerRenk', 'color', '#1f73b7', 'Benzer konular rengi', 'Seçili sekme, satır çizgileri ve önceki konu. Sonraki konu temanın turuncu rengini kullanır.', 'Mesaj'),
]
T_DEG = [
    # Bölümdeki konu listesinin 10. konusundan sonra liste görünümlü (feed içi) reklam; kısa listede çıkmaz
    deg('tb_feed_reklam', 'forum_view', r'#(<xf:foreach loop="\$threads" value="\$thread")(>[\s\S]*?args="\{\$templateOverrides\.thread_list_macro_args\}"\s*/>)(\s*</xf:foreach>)#', '$1 i="$tbSira"$2\n<xf:if is="$tbSira == 10 && count($threads) > 14 && !$xf.visitor.isMemberOf($xf.options.tbReklamGizli.forum)"><div class="tb-rk tb-rk-feed" role="complementary" aria-label="Reklam"><ins class="adsbygoogle" style="display:block" data-ad-format="fluid" data-ad-layout-key="-hx-1b-17-2f+jb" data-ad-client="ca-pub-7173821337229444" data-ad-slot="1851241787"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></div></xf:if>$3'),
    # Konu listesinde açanın resmi yeter; üstündeki küçük "siz de yazdınız" resmi basılmaz
    deg('tb_kucuk_resim', 'thread_list_macros', r'#<xf:if is="\$thread\.getUserPostCount\(\)">\s*<xf:avatar user="\$xf\.visitor"[\s\S]*?</xf:if>#', ''),
    # Sayfa iskeleti: XenForo'nun kendi şablonları elle değiştirilmez, bütün farklar burada
    deg('tb_kisisel', 'PAGE_CONTAINER', '/<head>/', '<head>\n<xf:include template="tb_kisisel" /><script>if(!window.tbKisi)(function(h,z){h.style.visibility="hidden";try{z=+sessionStorage.getItem("tbEks")||0;if(Date.now()-z>6e4){sessionStorage.setItem("tbEks",Date.now());window.tbEks=1;location.reload()}}catch(e){}})(document.documentElement)</script>'),
    # Sayfa arka plan servisinden geçmez (js/tb-sw.js); başı eksik gelen sayfa yazı görünmeden gizlenir ve bir kez yenilenir
    deg('tb_servis', 'helper_js_global', r'#<xf:if is="\$xf\.serviceWorkerPath !== null">\s*serviceWorkerPath: \'[^\n]*\',#', '<xf:if is="true">\nserviceWorkerPath: \'{{ base_url(\'tb-sw.js\')|escape(\'js\') }}\','),
    deg('tb_eksik', 'PAGE_CONTAINER', r'#<div class="p-pageWrapper"#', '<script>if(!window.tbKisi)(function(s,n,z){while(n=s.previousSibling)n.remove();if(window.tbEks)return;document.documentElement.style.visibility="";try{z=+sessionStorage.getItem("tbEks")||0;if(Date.now()-z>6e4){sessionStorage.setItem("tbEks",Date.now());location.reload()}}catch(e){}})(document.currentScript)</script>\n$0'),
    # Ölçüm tek yerde (tb_bas, gecikmeli); XenForo'nun hemen inen ikinci kopyası çift sayıyordu
    deg('tb_olcum_tek', 'google_analytics', r'#\A.*\z#s', '', 'preg_replace', 1000),
    deg('tb_bas', 'PAGE_CONTAINER', r'#<meta charset="utf-8" />(?=\s*<title><xf:title )#', '$0\n\t<xf:include template="tb_bas" />', 'preg_replace', 5),
    deg('tb_uygulama', 'PAGE_CONTAINER', '<link rel="manifest" href="{{ base_url(\'webmanifest.php\') }}">', '<link rel="manifest" href="/indir/forum.webmanifest?v=4"><link rel="icon" type="image/png" sizes="192x192" href="/indir/ikon/forum-192.png?v=3"><link rel="icon" href="/forum/favicon.ico" sizes="any"><link rel="apple-touch-icon" sizes="180x180" type="image/png" href="/indir/ikon/forum-180.png?v=3">', 'str_replace'),
    deg('tb_serit_kaldir', 'PAGE_CONTAINER', r'#<xf:if contentcheck="true">\s*<div class="p-staffBar">.*?</xf:if>(?=\s*<header class="p-header")#s', '', 'preg_replace', 20),
    deg('tb_baslik_kaldir', 'PAGE_CONTAINER', '#<header class="p-header" id="header">.*?</header>#s', '', 'preg_replace', 21),
    deg('tb_logo', 'PAGE_CONTAINER', r'#(<div class="p-nav-smallLogo">\s*<a href="[^"]*")>\s*<xf:macro id="style_variation_macros::picture".*?/>\s*</a>#s', '$1>Tek Bilgin</a>'),
    deg('tb_alt_menu', 'PAGE_CONTAINER', r'#(<xf:set var="\$subNavHtml">).*?(</xf:set>)#s', '$1$2'),
    deg('tb_stil', 'extra.less', r'#\A(?!.*tb_tema\.less)#s', "<xf:if is=\"$xf.style.getId()\">\n{{ include('tb_govde.less') }}\n{{ include('tb_tema.less') }}\n</xf:if>\n"),
    deg('tb_konu_ac_konu', 'thread_view', r'#<xf:if is="\$canInlineMod">\s*<xf:macro id="inline_mod_macros::button" />\s*</xf:if>(?=\s*<xf:if is="\$thread\.discussion_state == \'deleted\')#', '$0<xf:if is="!$xf.visitor.user_id OR $forum.canCreateThread() OR $forum.canCreateThreadPreReg()"><xf:button href="{{ link(\'forums/post-thread\', $forum) }}" class="button--cta" icon="write" rel="nofollow"><b>{{ phrase(\'post_thread\') }}</b></xf:button></xf:if>'),
    deg('tb_konu_etiket', 'thread_view', r'#(</xf:macro>\s*)(<xf:widgetpos id="thread_view_sidebar")#', '$1<xf:if is="$xf.options.enableTagging AND ($thread.canEditTags() OR $thread.tags)">\n<li>\n<xf:macro id="tag_macros::list" arg-tags="{$thread.tags}" arg-tagList="tagList--thread-{$thread.thread_id}" arg-editLink="{{ $thread.canEditTags() ? link(\'threads/tags\', $thread) : \'\' }}" />\n</li>\n</xf:if>\n$2'),
    deg('tb_ilk_alinti', 'post_macros', r'#(<xf:if is="\$xf\.options\.multiQuote AND \$xf\.visitor\.user_id">\s*<a href="\{\$quoteLink\}".*?data-quote-href="\{\{ link\(\'posts/quote\', \$post\) \}\}">\{\{ phrase\(\'reply\'\) \}\}</a>)(?!\s*</xf:if>\s*</xf:if>\s*</xf:contentcheck>)#s', '<xf:if is="!$post.isFirstPost()">$1</xf:if>'),
    *[deg(k, **v) for k, v in json.load(open(K + '/sablon/ust_degisiklik.json')).items()],
    # Giriş ve üyelik: XenForo'nun formu durur, çevresi ve sırası değişir (görünüş tb_giris.less)
    deg('tb_giris_bas', 'login', r'#\A#', '<xf:css src="tb_giris.less" /><xf:set var="$providers" value="{{ tb_sira($providers, property(\'tbHizliSira\')) }}" /><div class="tbu"><p class="tbu-u"><b>{{ property(\'tbGirisYazi\') }}</b>Kaldığınız yerden devam edin.</p>'),
    deg('tb_giris_gecis', 'login', r'#<li>\s*<xf:form action="\{\{ link\(\'login/login\'\) \}\}" data-xf-init="webauthn".*?</xf:form>\s*</li>#s', ''),
    deg('tb_giris_veya', 'login', '<div class="blocks-textJoiner">', '<div class="tbu-v">veya</div><div class="blocks-textJoiner">', 'str_replace'),
    deg('tb_giris_son', 'login', r'#\z#', '<xf:if is="$xf.options.registrationSetup.enabled"><p class="tbu-a">Hesabınız yok mu? <a href="{{ link(\'register\') }}">Üye olun</a></p></xf:if></div>'),
    deg('tb_uye_bas', 'register_form', r'#\A#', '<xf:css src="tb_giris.less" /><xf:set var="$providers" value="{{ property(\'tbHizliUst\') ? tb_sira($providers, property(\'tbHizliSira\')) : [] }}" /><div class="tbu tbu--k"><p class="tbu-u"><b>{{ property(\'tbUyeYazi\') }}</b>Üyelik ücretsizdir, hesabınız hemen açılır.</p>'),
    deg('tb_uye_veya', 'register_form', '<xf:form action="{{ link(\'register/register\') }}"', '<xf:if is="$providers is not empty"><div class="tbu-v">veya bilgilerinizi yazın</div></xf:if><xf:form action="{{ link(\'register/register\') }}"', 'str_replace'),
    # Doğum tarihi: gün, ay, yıl sırası ve ay kutusunda "Ay" yazısı
    deg('tb_dogum_sira', 'helper_user_dob_edit', r'#(<xf:select name="dob_month".*?</xf:select>)\s*(<span class="inputGroup-splitter"></span>)\s*(<xf:textbox name="dob_day".*?/>)#s', '$3\n$2\n$1'),
    deg('tb_dogum_ay', 'helper_user_dob_edit', '<xf:option value="0"></xf:option>', '<xf:option value="0">{{ phrase(\'month\') }}</xf:option>', 'str_replace'),
    deg('tb_uye_son', 'register_form', r'#\z#', '<p class="tbu-a">Zaten üye misiniz? <a href="{{ link(\'login\') }}">Giriş yapın</a></p></div>'),
    # Hesap menüsü simgeleri: adres dile göre değişir, sınıf değişmez
    deg('tb_menu_simge', 'account_visitor_menu', r'#(<a href="\{\{ link\(\'(?:account/|whats-new/|search/)([a-z-]+)\'[^>]*?class="menu-linkRow)"#', '$1 tbh tbh--$2"'),
    deg('tb_menu_stil', 'account_visitor_menu', r'#\A#', '<xf:css src="tb_hesap.less" />'),
    deg('tb_menu_cikis', 'account_visitor_menu', r'#(<a href="\{\{ link\(\'logout\'[^>]*?class="menu-linkRow)"#', '$1 tbh tbh--cikis"'),
    deg('tb_hizli_konu', 'forum_view', r'#<xf:macro id="\{\{ \$templateOverrides\.quick_thread_macro.*?/>#s', '<xf:if is="property(\'tbHizliKonu\')">$0</xf:if>'),
    deg('tb_konu_aciklama', 'forum_post_thread', '#\\A#', '<xf:description meta="false">{$forum.title} bölümünde yeni konu</xf:description>\n'),
    deg('tb_editor_boy', 'forum_post_thread', '<xf:editorrow name="message"', '<xf:editorrow name="message" data-min-height="{{ property(\'tbEditorBoy\') }}"', 'str_replace'),
    deg('tb_konu_secenek', 'forum_post_thread', r'#<hr class="formRowSep" />(\s*<xf:if is="!\$xf\.visitor\.user_id AND[^>]*>.*?<xf:elseif is="\$xf\.visitor\.user_id" />\s*)(.*?)(\s*</xf:if>\s*<xf:captcharow)#s', '$1<details class="tbo"><summary>Diğer seçenekler <span>takip, konu durumu, arama motoru</span></summary>$2</details>$3'),
    deg('tb_liste_sayi', 'thread_list_macros', '#<li>(<xf:username user="\\$thread\\.User" defaultname="\\{\\$thread\\.username\\}" />)</li>#', '<li class="tbl-u"><xf:username user="$thread.User" defaultname="{$thread.username}" rich="true" /></li><li class="tbl-s"><xf:macro id="tb_tema_ek::ikon" arg-ad="okuma" />{$thread.view_count|number_short}</li><li class="tbl-s"><xf:macro id="tb_tema_ek::ikon" arg-ad="cevap" />{$thread.reply_count|number_short}</li><li class="tbl-d">{{ date($thread.last_post_date, \'d.m.Y\') }} · {{ time($thread.last_post_date, \'H:i\') }}</li>', 'preg_replace', 1000),
    deg('tb_baslik', 'thread_view', "<xf:h1>{{ prefix('thread', $thread) }}{$thread.title}</xf:h1>", '<xf:h1>{{ prefix(\'thread\', $thread) }}<span class="tb-bs" tabindex="0">{$thread.title}</span></xf:h1>', 'str_replace', 1000),
    deg('tb_seo_konu', 'thread_view', '#(<xf:set var="\\$ldJson"\\s+value=.*?/>)#s', '$1<xf:if is="$ldJson"><xf:set var="$ldJson" value="{{ tb_seo_konu($ldJson, $thread, $tbPy.url) }}" /></xf:if>', 'preg_replace', 1000),
    deg('tb_paylas', 'thread_view', '<xf:set var="$fpSnippet"', '<xf:set var="$tbPy" value="{{ tb_paylas($thread, $firstPost) }}" /><xf:if is="$tbPy.url"><xf:head option="metaOgImage"><meta property="og:image" content="{$tbPy.url}" /><xf:if is="$tbPy.en"><meta property="og:image:width" content="{$tbPy.en}" /><meta property="og:image:height" content="{$tbPy.boy}" /></xf:if><meta property="og:image:alt" content="{$thread.title}" /><meta name="twitter:image" content="{$tbPy.url}" /></xf:head></xf:if>\n<xf:set var="$fpSnippet"', 'str_replace', 1000),
    deg('tb_seo_makale', 'thread_view', '<xf:page option="ldJsonHtml">', '<xf:macro id="metadata_macros::metadata" arg-type="article" arg-shareUrl="{{ link(\'canonical:threads\', $thread) }}" arg-canonicalUrl="{{ link(\'canonical:threads\', $thread, {\'page\': $page}) }}" arg-description="{{ snippet($firstPost.message, 0, {\'stripBbCode\': true}) }}" />\n<xf:head option="tbKart"><meta name="twitter:card" content="{{ $xf.options.tbPaylasKart ?: \'summary_large_image\' }}" /></xf:head>\n<xf:head option="tbMakale"><meta property="article:published_time" content="{{ date($thread.post_date, \'c\') }}" />\n<meta property="article:modified_time" content="{{ date($thread.last_post_date, \'c\') }}" />\n<meta property="article:section" content="{$forum.title}" />\n<xf:foreach loop="$thread.tags" value="$tbE"><meta property="article:tag" content="{$tbE.tag}" />\n</xf:foreach></xf:head>\n<xf:page option="ldJsonHtml">', 'str_replace', 1000),
    deg('tb_etiket_dizin', 'tag_view', '#\\A#', '<xf:if is="$tag.use_count < 2"><xf:head option="metaNoindex"><meta name="robots" content="noindex, follow" /></xf:head></xf:if>\n', 'preg_replace', 1000),
    deg('tb_seo_etiket', 'tag_view', '#\\A#', '<xf:macro id="metadata_macros::metadata" arg-description="{$tag.tag} hakkında {$totalResults|number} konu: anlatımlar, çözümler ve indirme bilgileri Tek Bilgin Forum’da.{{ $page > 1 ? \' Sayfa \' . $page . \'.\' : \'\' }}" arg-shareUrl="{{ link(\'canonical:tags\', $tag) }}" />\n', 'preg_replace', 1000),
    deg('tb_seo_ana', 'forum_list', '#\\A#', '<xf:page option="ldJsonHtml"><script type="application/ld+json">{{ tb_seo_ana([\'https://x.com/tekbilgin\',\'https://www.instagram.com/tekbilgin\',\'https://www.facebook.com/share/g/195j8oAZ2L/\',\'https://www.pinterest.com/tekbilgin\',\'https://www.youtube.com/tekbilgin\'])|json(true)|raw }}</script></xf:page>\n', 'preg_replace', 1000),
    deg('tb_seo_bolum', 'forum_view', '#\\A#', '<xf:page option="ldJsonHtml"><script type="application/ld+json">{{ tb_seo_bolum($forum, $threads)|json(true)|raw }}</script></xf:page>\n', 'preg_replace', 1000),
    deg('tb_liste_dogrudan', 'thread_list_macros', "link('threads' . (($thread.isUnread() AND !$forceRead) ?", "link('threads' . (($thread.isUnread() AND !$forceRead AND $thread.reply_count) ?", 'str_replace', 900),
    deg('tb_yan', 'PAGE_CONTAINER', '{$sidebarHtml}', '<xf:if is="$template == \'forum_list\' && property(\'tbYanKapali\')">{{ tb_yan($sidebarHtml) }}<xf:else />{$sidebarHtml}</xf:if>', 'str_replace', 900),
    deg('tb_alt', 'PAGE_CONTAINER', '#<footer class="p-footer" id="footer">.*?</footer>#s', '<xf:include template="tb_alt" />', 'preg_replace', 900),
    # Yazı tipi (25 Aralık): latin + latin-ext yerine Türkçe harfleri de içeren tek dosya, ikisi önden iner; ana içerik işareti
    deg('tb_okundu', 'PAGE_CONTAINER', '</head>', '<xf:macro id="tb_tema_ek::okundu" /></head>', 'str_replace', 1000),
    deg('tb_konu_okundu', 'thread_view', r'#\A#', '<xf:macro id="tb_tema_ek::konuokundu" arg-t="{$thread}" arg-son="{$lastPost}" />'),
    deg('tb_main', 'PAGE_CONTAINER', '<div class="p-body-content">', '<div class="p-body-content" role="main">', 'str_replace', 900),
    # Adresi olmayan <a> yerine gerçek düğme: açılır menü okları, yan menü kapatma, yüzen "Geri" (görünüş tb_tema.less'te aynı tutulur)
    deg('tb_dugme_ok', 'PAGE_CONTAINER', r'#<a (data-xf-key="[^"]*"\s+data-xf-click="menu"\s+data-menu-pos-ref="< \.p-navEl"\s+class="p-navEl-splitTrigger")\s+role="button"\s+tabindex="0"([^<>]*)></a>#', '<button type="button" $1$2></button>', 'preg_replace', 1000),
    deg('tb_dugme_kapat', 'PAGE_CONTAINER', r'#<a (class="offCanvasMenu-closer" data-menu-close="true") role="button" tabindex="0"([^<>]*)></a>#', '<button type="button" $1$2></button>', 'preg_replace', 1000),
    deg('tb_dugme_geri', 'PAGE_CONTAINER', '<xf:button href="javascript:" class="button--scroll">', '<xf:button class="button--scroll">', 'str_replace', 1000),
    deg('tb_giris_ad', 'PAGE_CONTAINER', '#(p-navgroup-link--logIn")#', '$1 aria-label="{{ phrase(\'log_in\')|for_attr }}"', 'preg_replace', 1000),
    deg('tb_kayit_ad', 'PAGE_CONTAINER', '#(p-navgroup-link--register")#', '$1 aria-label="{{ phrase(\'register\')|for_attr }}"', 'preg_replace', 1000),
    deg('tb_ilk_resim_0', 'bb_code_tag_attach', 'loading="lazy"', '<xf:callback class="TekBilgin\\Kalkan\\Bolum" method="getYukleme"></xf:callback>', 'str_replace', 1000),
    deg('tb_ilk_resim_1', 'bb_code_tag_img', 'loading="lazy"', '<xf:callback class="TekBilgin\\Kalkan\\Bolum" method="getYukleme"></xf:callback>', 'str_replace', 1000),
    deg('tb_ilk_resim_2', 'lightbox_macros', 'loading="lazy"', '<xf:callback class="TekBilgin\\Kalkan\\Bolum" method="getYukleme"></xf:callback>', 'str_replace', 1000),
    deg('tb_reklam_ust', 'post_macros', "{{ bb_code($post.message, 'post', $post) }}", "{{ $displayAds ? tb_reklam(bb_code($post.message, 'post', $post), $post) : bb_code($post.message, 'post', $post) }}", 'str_replace', 1000),
    deg('tb_paylas_alt', 'thread_view', '#<div class="blockMessage blockMessage--none">\\s*<xf:macro id="share_page_macros::buttons"[^>]*/>\\s*</div>#', '', 'preg_replace', 1000),
    deg('tb_foto', 'member_view', '#\\A#', '<xf:include template="tb_foto" />\n', 'preg_replace', 1000),
    deg('tb_etiket_yeri', 'thread_view', '#(<xf:if is="\\$xf\\.options\\.enableTagging AND \\(\\$thread\\.canEditTags\\(\\) OR \\$thread\\.tags\\)">\\s*)<li>(\\s*<xf:macro id="tag_macros::list".*?/>\\s*)</li>#s', '$1<details class="tbt"><summary><h2><xf:macro id="tb_tema_ek::ikon" arg-ad="etiket" />Anahtar kelimeler</h2><span class="tbt-k" aria-hidden="true"></span></summary>$2</details>', 'preg_replace', 1000),
    deg('tb_konu_bilgi', 'thread_view', '#<xf:description meta="false">.*?</xf:description>#s', '', 'preg_replace', 1000),
    deg('tb_konu_satir', 'post_macros', '#<li class="u-concealed">\\s*(<a href="[^"]*" rel="nofollow"[^\\n]*>\\s*<xf:date time="\\{\\$post\\.post_date\\}"[^\\n]*/>\\s*</a>)\\s*</li>#s', '<xf:if is="$post.isFirstPost() && !$showUser"><xf:macro id="tb_tema_ek::konubilgi" arg-t="{$thread}" /><xf:else /><li class="u-concealed">$1</li></xf:if>', 'preg_replace', 1000),
    deg('tb_bolum_aciklama', 'node_list_forum', '#<a href="\\{\\{ link\\(\\\'forums\\\', \\$node\\) \\}\\}" data-xf-init=.*?</h3>.*?(?=\\s*<div class="node-meta">)#s', '<a href="{{ link(\'forums\', $node) }}">{$node.title}</a>\n\t\t\t\t</h3>\n\t\t\t\t<xf:if is="property(\'tbAciklama\') && $node.description"><div class="node-description">{$node.description|raw}</div></xf:if>\n', 'preg_replace', 990),
    # Ekran okuyucu: çevrim içi işareti, mesaj sahibi ve öne çıkanlar kaydırıcısı
    deg('tb_erisim_cevrim', 'message_macros', '<span class="message-avatar-online" tabindex="0"', '<span class="message-avatar-online" role="img" tabindex="0"', 'str_replace', 1000),
    deg('tb_erisim_ad', 'message_macros', '<h4 class="message-name">', '<h4 class="message-name" role="none">', 'str_replace', 1000),
    deg('tb_erisim_one', 'widget_featured_content', '#<(ul class="carousel-body[^"]*"|li class="carousel-container")#', '<$1 role="none"', 'preg_replace', 1000),
    deg('tb_erisim_gundem', 'widget_trending_content', '#<(ul class="carousel-body[^"]*"|li class="carousel-container")#', '<$1 role="none"', 'preg_replace', 1000),
    deg('tb_bolum', 'node_list_forum', '#<div class="node-meta">.*?<xf:if is="\\$bonusInfo is not empty">(.*?)</xf:if>\\s*</div>\\s*<xf:if is="!\\{\\$extras\\.privateInfo\\}">\\s*<div class="node-stats">.*?</xf:if>\\s*</div>\\s*</div>\\s*</div>\\s*(?=<xf:if is="\\{\\$depth\\} == 1">)#s', '\n\t\t\t\t<xf:if is="!{$extras.privateInfo}"><xf:macro id="tb_tema_ek::sayilar" arg-x="{$extras}" arg-id="{$node.node_id}" /></xf:if>\n\t\t\t\t<xf:if is="$depth == 2 && $children is not empty"><ul class="tbb-a"><xf:foreach loop="$children" value="$tbC"><li><xf:if is="is_addon_active(\'TekBilgin/Simge\') && $tbC.record.tb_simge && property(\'tbSmAlt\')"><xf:macro id="tb_simge::kutu" arg-node="{$tbC.record}" arg-alt="{{ true }}" /></xf:if><a href="{{ link($tbC.record.node_type_id == \'Forum\' ? \'forums\' : ($tbC.record.node_type_id == \'Category\' ? \'categories\' : ($tbC.record.node_type_id == \'Page\' ? \'pages\' : ($tbC.record.node_type_id == \'LinkForum\' ? \'link-forums\' : \'search-forums\'))), $tbC.record) }}">{$tbC.record.title}</a></li></xf:foreach></ul></xf:if>\n\t\t\t\t<xf:if is="$bonusInfo is not empty">$1</xf:if>\n\t\t\t</div>\n\t\t\t<xf:if is="!{$extras.privateInfo}"><div class="tbb-r"><xf:foreach loop="{{ tb_son_konu($node.node_id, property(\'tbKonuSayisi\')) }}" value="$tbT">{{ tb_satir($tbT) }}</xf:foreach></div></xf:if>\n\t\t</div>\n\t</div>\n\t', 'preg_replace', 1000),
    deg('tb_bolum_baslik', 'node_list_category', '#<h2 class="block-header">\\s*(<a href="[^\\n]*</a>)\\s*(?:<xf:if is="\\{\\$node\\.description\\}">[^\\n]*</xf:if>\\s*)?</h2>\\s*<div class="block-body">(.*?)</div>\\s*</div>\\s*</div>\\s*</xf:macro>#s', '<xf:set var="$tbK" value="{{ base_url(\'js/tekbilgin/bolum.svg?v=6\') }}#k{{ in_array($node.node_id, [1,10,26,29,33,68,14,79,18,5,40,23,94,105]) ? $node.node_id : 0 }}" />\n\t\t\t<xf:set var="$tbA" value="{{ !property(\'tbDaralt\') || tb_kat_acik($node.node_id) }}" />\n\t\t\t<h2 class="block-header tbc"><xf:if is="property(\'tbKatSimge\')"><svg class="tbc-b" aria-hidden="true"><use href="{$tbK}"></use></svg></xf:if>\n\t\t\t\t<div class="block-header--left">$1<xf:if is="property(\'tbAciklama\') && $node.description"><span class="block-desc">{$node.description|raw}</span></xf:if></div>\n\t\t\t\t<xf:if is="property(\'tbDaralt\')"><button type="button" class="collapseTrigger collapseTrigger--block{{ $tbA ? \' is-active\' : \'\' }}" aria-label="Aç veya kapat" data-xf-click="toggle" data-target=".block--category{$node.node_id} .block-body" data-xf-init="toggle-storage" data-storage-type="cookie" data-storage-expiry="31556926" data-storage-key="_node-{$node.node_id}"></button></xf:if>\n\t\t\t</h2>\n\t\t\t<div class="block-body block-body--collapsible{{ $tbA ? \' is-active\' : \'\' }}">$2</div>\n\t\t\t<xf:if is="property(\'tbToplam\')"><xf:macro id="tb_tema_ek::toplam" arg-x="{$extras}" arg-id="{$node.node_id}" /></xf:if>\n\t\t</div>\n\t</div>\n</xf:macro>', 'preg_replace', 1000),
    deg('tb_istatistik', 'widget_forum_statistics', '#^.*$#s', '<xf:macro id="tb_tema_ek::cevrim" arg-w="{$widget}" arg-s="{$forumStatistics}" />', 'preg_replace', 1000),
    deg('tb_mod_rozet', 'PAGE_CONTAINER', '#(p-nav-menuTrigger"[^>]*>\\s*<i aria-hidden="true"></i>)#s', '$1<xf:macro id="tb_tema_mod::rozet" />', 'preg_replace', 1000),
    deg('tb_uye_sira', 'widget_member_stat', '#^(.*)$#s', '<xf:if is="$widget.key == \'uyeistatistikleri\'"><xf:macro id="tb_cihaz::sira" arg-w="{$widget}" arg-baslik="{$title}" /><xf:else />$1</xf:if>', 'preg_replace', 1000),
    deg('tb_cihaz_kutu', 'widget_members_online', '#<div class="block" data-widget-section="onlineNow".*$#s', '<xf:macro id="tb_cihaz::cevrim" arg-w="{$widget}" arg-baslik="{$title}" arg-o="{$online}" />', 'preg_replace', 1000),
    deg('tb_cevrim_sayi', 'widget_online_statistics', '#^#', '<xf:set var="$counts" value="{{ tb_cevrim($counts) }}" />', 'preg_replace', 1000),
    deg('tb_cihaz_son_liste', 'online_list', r'#(<li><xf:date time="\{\$activity\.view_date\}" /></li>.*?</ul>\s*</div>)#s', '$1\n<xf:if is="$activity.User"><xf:macro id="tb_cihaz::son" arg-uye="{$activity.User}" /></xf:if>', 'preg_replace', 1000),
    deg('tb_cihaz_son_mesaj', 'message_macros', r'#(</div>\s*<xf:if is="\$user\.user_id">\s*<xf:set var="\$extras")#', '<xf:if is="$user.user_id"><xf:macro id="tb_uye::yildiz" arg-uye="{$user.user_id}" /><xf:macro id="tb_cihaz::son" arg-uye="{$user}" /></xf:if>\n$1', 'preg_replace', 2000),
    deg('tb_uye_kart', 'member_view', r'#(<h2 class="block-tabHeader block-tabHeader--memberTabs)#', '<xf:macro id="tb_uye::kart" arg-uye="{$user}" />\n\t\t$1', 'preg_replace', 5),
    deg('tb_uye_yildiz', 'member_view', '<div class="memberHeader-blurbContainer">', '<div class="memberHeader-blurbContainer"><xf:macro id="tb_uye::ust" arg-uye="{$user}" />', 'str_replace', 1000),
    deg('tb_uye_giris', 'member_view', r'#(</div>\s*</div>\s*</div>\s*</xf:profilebanner>)#', '<xf:macro id="tb_cihaz::son" arg-uye="{$user}" />\n$1', 'preg_replace', 1000),
    deg('tb_uye_alan', 'account_details', r'#(<xf:macro id="custom_fields_macros::custom_fields_edit"[^>]*?arg-group="personal")#s', '<span class="u-anchorTarget" id="tb-uye"></span>\n$1', 'preg_replace', 1000),
    deg('tb_takip_kaldir', 'thread_view', r"#<xf:if is=\"\$thread\.canWatch\(\)\">\s*<xf:button href=\"\{\{ link\('threads/watch'.*?</xf:button>\s*</xf:if>#s", '', 'preg_replace', 1000),
    deg('tb_takip_menu', 'thread_view', '<!--[XF:thread_tools_menu:top]-->', '<!--[XF:thread_tools_menu:top]-->\n<xf:if is="$thread.canWatch()"><a href="{{ link(\'threads/watch\', $thread) }}" class="menu-linkRow" data-xf-click="switch-overlay" data-menu-closer="true" data-sk-watch="{{ phrase(\'watch\') }}" data-sk-unwatch="{{ phrase(\'unwatch\') }}"><xf:if is="{$thread.Watch.{$xf.visitor.user_id}}">{{ phrase(\'unwatch\') }}<xf:else />{{ phrase(\'watch\') }}</xf:if></a></xf:if>', 'str_replace', 1000),
    deg('tb_mod_menu', 'PAGE_CONTAINER', '<div class="js-offCanvasNavTarget"></div>', '<xf:macro id="tb_tema_mod::menu" /><div class="js-offCanvasNavTarget"></div><xf:macro id="tb_tema_mod::kapali" />', 'str_replace', 1000),
    deg('tb_mod_ust', 'PAGE_CONTAINER', '#(<ul class="p-nav-list js-offCanvasNavSource">.*?)(</ul>)#s', '$1<xf:macro id="tb_tema_mod::ust" />$2', 'preg_replace', 1000),
    deg('tb_cerceve', 'message_macros', '#<xf:avatar user="\\$user" size="(m|s)" defaultname="\\{\\$fallbackName\\}"#', '$0 class="{{ tb_cerceve($user) }}"', 'preg_replace', 1000),
    deg('tb_konu_ac_ust', 'forum_view', '#<xf:pageaction if="\\$forum\\.canCreateThread\\(\\).*?</xf:pageaction>#s', '', 'preg_replace', 1000),
    deg('tb_konu_ac', 'forum_view', '#(<xf:if is="\\$canInlineMod">\\s*<xf:macro id="inline_mod_macros::button" />\\s*</xf:if>)#', '$1\n\t\t\t\t\t<xf:if is="$forum.canCreateThread() OR $forum.canCreateThreadPreReg()">\n\t\t\t\t\t\t<xf:button href="{{ link(\'forums/post-thread\', $forum) }}" class="button--cta" icon="write" rel="nofollow"><b>{{ $forum.TypeHandler.getTypeActionPhrase(\'cta\') ?: phrase(\'post_thread\') }}</b></xf:button>\n\t\t\t\t\t</xf:if>', 'preg_replace', 1000),
    deg('tb_sabit_bar', 'forum_view', '#(<div class="structItemContainer-group structItemContainer-group--sticky">)#', '$1<xf:macro id="tb_tema_ek::bar" arg-tur="sabit" arg-n="{$stickyThreads|count}" />', 'preg_replace', 1000),
    deg('tb_normal_bar', 'forum_view', '#(<div class="structItemContainer-group js-threadList">)(\\s*<xf:if is="\\$threads is not empty">)#', '<xf:if is="$stickyThreads is not empty"><xf:macro id="tb_tema_ek::bar" arg-tur="normal" arg-n="{$total}" /></xf:if>$1$2', 'preg_replace', 1000),
]
S = 'TekBilgin\\%s\\Listener'

# Lisans: alan adı kilidi. Public (doğrulama) anahtarı; gizli anahtar yalnız satıcıdadır, depoya girmez.
LACIK = '7fa293272301f7d0474c53c3d9141881bc14c12753efd5161bb6e998dc2b6bbf'
LISANS = {'Asistan','Backlink','Baglanti','Benzer','Bot','Destek','Dil','Etiket','Kutu','Onek','Rozet','Simge','Tarih','Tema','Urun','Vitrin'}  # lisans kilidi olan ürünler
def yaz_lisans(a):
    t = open(f'{K}/lisans/sablon.php').read()
    t = t.replace('__NS__', a).replace('__URUN__', a).replace('__AYAR__', 'tbLisans' + a).replace('__ACIK__', LACIK).replace('__CID__', 'TekBilgin/' + a)
    open(f'{K}/TekBilgin/{a}/Lisans.php', 'w').write(t)

E = {
 'Tema': dict(uz=[('XF\\Job\\ContentIndexNow', 'TekBilgin\\Tema\\XF\\Job\\ContentIndexNow'), ('XF\\Pub\\Controller\\RegisterController', 'TekBilgin\\Tema\\XF\\Pub\\Controller\\RegisterController'), ('XF\\Entity\\Forum', 'TekBilgin\\Tema\\XF\\Entity\\Forum'), ('XF\\ControllerPlugin\\LoginPlugin', 'TekBilgin\\Tema\\XF\\ControllerPlugin\\LoginPlugin'), ('XF\\ConnectedAccount\\ProviderData\\GoogleProviderData', 'TekBilgin\\Tema\\XF\\ConnectedAccount\\ProviderData\\GoogleProviderData'), ('XF\\ConnectedAccount\\ProviderData\\FacebookProviderData', 'TekBilgin\\Tema\\XF\\ConnectedAccount\\ProviderData\\FacebookProviderData'), ('XF\\Repository\\ConnectedAccountRepository', 'TekBilgin\\Tema\\XF\\Repository\\ConnectedAccountRepository')], ad='Tek Tema', ac='Tek Bilgin temasının çalışan kodu: hız, cihaz simgeleri, reklam yerleri, arama motoru verileri. Görünüm şablonları, renkler ve ölçüler temanın kendisindedir (Görünüm ve diller, Temalar, Tek Bilgin).', simge='fa-palette', renk=('palette', '#1b3558'), dinle='sablon', dinle2=[('app_complete', 'baglanti', ''), ('app_pub_complete', 'stil', ''), ('app_pub_complete', 'marka', ''), ('app_setup', 'ziyaretci', 'XF\\Pub\\App'), ('visitor_setup', 'uye', ''), ('entity_post_delete', 'uyeSilindi', 'XF\\Entity\\User')],
   # Görünüm şablonları eklentide değil temanın içinde (stil 21); tema_yaz.py yazar
   deg=T_DEG, oz=T_OZ, ayar=[('tbCihaz', 'onoff', 'boolean', '1', '', 'Çevrim içi üyelerin cihazı görünsün', 'Android, iPhone, Windows gibi. Yalnız sunucu belleğinde tutulur.'), ('tbCihazSon', 'onoff', 'boolean', '1', '', 'Üyenin son girişi simgeyle görünsün', 'Mesajlarda ve çevrim içi listesinde tarayıcı, işletim sistemi ve ülke. IP adresi gösterilmez ve saklanmaz. Çevrim içi durumunu gizleyen üyede çıkmaz.'), ('tbYildizVeren', 'textbox', 'positive_integer', '1', '', 'Yıldız verebilen üyenin numarası', 'Altın yıldızı yalnız bu üye verir; öbür yöneticiler veremez. Bu ayarı da yalnız şu anda yetkili olan üye değiştirebilir.'), ('tbPaylas', 'onoff', 'boolean', '1', '', 'Paylaşım resmi', 'Konu bağlantısı WhatsApp, Facebook ya da X\'te paylaşılınca çıkan resim ilk mesajdan seçilir.'),
     ('tbPaylasResim', 'textbox', 'string', 'https://www.tkbilgin.com/wp-content/uploads/2026/12/tekbilgin-kapak-2.webp', '', 'Yedek paylaşım resmi', 'Konuda uygun resim yoksa bu kullanılır. En iyi boy 1200 x 630.'),
     ('tbPaylasEn', 'spinbox', 'positive_integer', '200', 'min=0\nmax=1200\nstep=50', 'En az genişlik (piksel)', 'Bundan küçük ekler paylaşım resmi olmaz.'),
     ('tbPaylasDis', 'onoff', 'boolean', '1', '', 'Başka siteden gelen resim de olsun', 'Haberlerde kaynağın resmi kullanılır.'),
     ('tbPaylasHaric', 'textbox', 'string', '', '', 'Hep yedek resim kullanılacak bölümler', 'Bölüm numaraları, virgülle.'),
     ('tbPaylasKart', 'radio', 'string', 'summary_large_image', 'summary_large_image=Büyük resim\nsummary=Küçük resim', 'X kart biçimi', ''),
     ('tbRk', 'onoff', 'boolean', '1', '', 'Yazının içinde reklam', 'Konunun ilk mesajında paragraf aralarında çıkar. Yazının üstündeki ve altındaki reklamlar Reklam bölümünden gelir.'),
     ('tbRkBirim', 'textbox', 'string', '6911996771', '', 'Bu reklamın AdSense birim numarası', 'Yazı içi (in-article) birim olmalı.'),
     ('tbRkEnAz', 'spinbox', 'positive_integer', '250', 'min=0\nmax=5000\nstep=50', 'En az kaç harflik yazıda çıksın', 'En az 1000 harf sayılır.'),
     ('tbRkOrta', 'onoff', 'boolean', '1', '', 'Uzun yazıda birden çok reklam (en çok 3)', 'Kapalıyken yazının içinde en çok bir reklam olur.'),
     ('tbRkAralik', 'spinbox', 'positive_integer', '2500', 'min=1000\nmax=10000\nstep=250', 'Yazı içindeki reklamlar arasında kaç harf olsun', ''),
     ('tbAltBaslik', 'textbox', 'string', 'Türkçe teknoloji topluluğu', '', 'Sayfa altı: başlık', ''),
     ('tbAltYazi', 'textbox', 'string', 'Android, Samsung ve Xiaomi rehberleri, ROM dosyaları ve hata çözümleri.', 'rows=2', 'Sayfa altı: tanıtım yazısı', ''),
     ('tbAltSosyal', 'textbox', 'string', 'x | https://x.com/tekbilgin\nig | https://www.instagram.com/tekbilgin\nfb | https://www.facebook.com/share/g/195j8oAZ2L/\npn | https://www.pinterest.com/tekbilgin\nyt | https://www.youtube.com/tekbilgin', 'rows=6', 'Sayfa altı: sosyal hesaplar', 'Her satır: kısa ad | adres. Kısa adlar: x, ig (Instagram), fb (Facebook), pn (Pinterest), yt (YouTube), tg (Telegram), wa (WhatsApp), dc (Discord), tt (TikTok). Satırı silersen simge kalkar.'),
     ('tbAltListe', 'textbox', 'string', '# Rehberler\nAndroid rehberi | /forum/konular/android-nasil-yapilir.28/\nPC rehberi | /forum/konular/pc-nasil-yapilir.27/\nRoot ve ADB | /forum/konular/system-nasil-yapilir.92/\nTerimler sözlüğü | /forum/konular/terimler-sozlugu-nedir.53/\nSoru sor | /forum/konular/mobil-cihazlar-soru.54/\n# Dosyalar ve ROM\nSamsung ROM | /forum/konular/samsung-rom.36/\nSamsung root | /forum/konular/samsung-root.35/\nSamsung TWRP | /forum/konular/samsung-twrp.66/\nXiaomi ROM | /forum/konular/xiaomi-rom.71/\nAndroid APK | /forum/konular/uygulamalar.77/\n# Tek Bilgin\nBlog | https://www.tkbilgin.com/\nBilgin dersleri | https://bilgin.tkbilgin.com/\nUygulamalar | /indir/\nDuyurular | /forum/konular/duyurular.2/\nRSS | {rss}\n# Kurallar\nForum kuralları | {kurallar}\nGizlilik | {gizlilik}\nÇerezler | {cerezler}\nYardım | {yardim}\nİletişim | {iletisim}', 'rows=16', 'Sayfa altı: sütunlar', '# ile başlayan satır sütunun başlığıdır. Altındaki satırlar: yazı | adres. Hazır adresler: {kurallar}, {gizlilik}, {cerezler}, {yardim}, {iletisim}, {rss}.'),
     ('tbAltSon', 'textbox', 'string', 'Tek Bilgin © 2011 - {yil} · İçerikler izinsiz kopyalanamaz. (Emir ❤️ Burak)', '', 'Sayfa altı: son satır', '{yil} yerine içinde bulunulan yıl yazılır.')],
   soz={'tb_tema_toplam': 'Toplam', 'admin_navigation.tbTema': 'Gelişmiş Tema Ayarları', 'admin_navigation.tbTemaOnek': 'Ön Ek ve Afiş', 'admin_navigation.tbTemaKutu': 'Açılır Kutu Ayarları'}),
 'Etiket': dict(ad='Tek Etiket', ac='Konu açılırken başlıktan, insanların aramada yazdığı biçimde dört anahtar kelime çıkarır ve konuya ekler; Google arama önerilerinden yararlanır.', simge='fa-tags', renk=('tags', '#4c7f1f'),
   uz=[('XF\\Service\\Thread\\CreatorService', 'TekBilgin\\Etiket\\XF\\Service\\Thread\\CreatorService')],
   ayar=[('tbEtiketAdet', 'spinbox', 'positive_integer', '4', 'min=0\nmax=10', 'Konu başına anahtar kelime', 'Üye 3 ya da daha çok etiket yazdıysa eklenmez. 0 yazılırsa eklenti durur.'), ('tbEtiketOneri', 'onoff', 'boolean', '1', '', 'Google arama önerilerinden yararlan', 'Yalnız herkese açık konularda, başlıktaki birkaç söz Google önerilerinde aranır. Kapalıyken etiketler yalnız başlıktan çıkar.'), ('tbEtiketHaric', 'textbox', 'string', '89,90,91', '', 'Hariç bölümler', 'Anahtar kelime yazılmayacak bölümlerin numaraları, virgülle. RSS ile gelen haberler zaten hariçtir.'), ('tbEtiketYasak', 'textbox', 'string', '', 'rows=3', 'Yazılmayacak sözler', 'Virgülle ya da alt alta. Bu sözlerin geçtiği anahtar kelime eklenmez.')],
   deg=[deg('tb_etiket_not', 'tag_macros', r'#(<xf:explain>\s*\{\{ phrase\(\'multiple_tags_may_be_separated_by_commas\'\) \}\})#', "$1<xf:if is=\"$xf.options.tbEtiketAdet && $xf.reply.template == 'forum_post_thread'\"> {{ phrase('tb_etiket_not') }}</xf:if>")],
   soz={'tb_etiket_not': 'Boş bırakırsan konu başlığına uygun anahtar kelimeler kendiliğinden yazılır.'}),
 'Benzer': dict(ad='Tek Benzer Konular', ac='Konu altında sekmeli liste: benzer konular, bölümün en yenileri, bölümün en çok okunanları ve en çok yorum alanları. İlk mesajın altında önceki ve sonraki konu. Hepsi ayarlanabilir.', simge='fa-layer-group', renk=('layers', '#1f73b7'), dinle='sablon',
   sab=['tb_benzer.html', 'tb_onceki.html', 'tb_benzer.less'], ayar=[('tbBenzerAdet', 'spinbox', 'positive_integer', '6', 'min=3\nmax=10', 'Sekme başına konu', ''),
     ('tbBenzer1', 'onoff', 'boolean', '1', '', 'Birinci sekme: benzer konular', ''), ('tbBenzerIlk', 'radio', 'string', 'benzer', 'benzer=Benzer konular\nyeni=Bölümün en yenileri\nhit=Bölümün çok okunanları\nyorum=Bölümün çok yorum alanları', 'Başta açık gelen sekme', ''),
     ('tbBenzerKim', 'radio', 'string', 'hepsi', 'hepsi=Herkes\nuye=Yalnız üyeler\nmisafir=Yalnız ziyaretçiler', 'Kim görsün', ''),
     ('tbBenzerMobil', 'radio', 'string', '0', '0=Bilgisayardaki kadar\n3=3\n4=4\n5=5\n6=6\n8=8', 'Telefonda sekme başına konu', ''), ('tbBenzerAd1', 'textbox', 'string', 'Benzer', '', 'Birinci sekmenin adı', ''),
     ('tbBenzer2', 'onoff', 'boolean', '1', '', 'İkinci sekme: bölümün en yenileri', ''), ('tbBenzerAd2', 'textbox', 'string', 'En yeni', '', 'İkinci sekmenin adı', ''),
     ('tbBenzer3', 'onoff', 'boolean', '1', '', 'Üçüncü sekme: bölümün çok okunanları', ''), ('tbBenzerAd3', 'textbox', 'string', 'Çok okunan', '', 'Üçüncü sekmenin adı', ''),
     ('tbBenzer4', 'onoff', 'boolean', '1', '', 'Dördüncü sekme: bölümün en çok yorum alanları', ''), ('tbBenzerAd4', 'textbox', 'string', 'Çok yorum', '', 'Dördüncü sekmenin adı', ''),
     ('tbBenzerGun', 'spinbox', 'positive_integer', '90', 'min=7\nmax=3650', 'Çok okunan ve çok yorum alanlar kaç günden seçilsin', 'Yeterli konu yoksa bütün zamanlara bakılır.'),
     ('tbBenzerBolum', 'onoff', 'boolean', '0', '', 'Benzerler yalnız aynı bölümden gelsin', ''),
     ('tbBenzerSutun', 'radio', 'string', '2', '2=İki sütun\n1=Tek sütun', 'Bilgisayarda görünüm', 'Telefonda hep tek sütundur.'),
     ('tbBenzerResim', 'onoff', 'boolean', '1', '', 'Kapak resmi', ''), ('tbBenzerYazar', 'onoff', 'boolean', '1', '', 'Yazar adı', ''), ('tbBenzerBilgi', 'onoff', 'boolean', '1', '', 'Cevap, okunma ve tarih', ''),
     ('tbBenzerHaric', 'textbox', 'string', '', '', 'Sekmelerin çıkmayacağı bölümler', 'Bölüm numaraları, virgülle.'),
     ('tbOs', 'onoff', 'boolean', '1', '', 'Önceki ve sonraki konu', ''),
     ('tbOsYer', 'radio', 'string', 'ilk', 'ilk=İlk mesajın altında\nust=Benzer konuların üstünde\nalt=Benzer konuların altında', 'Önceki ve sonraki konunun yeri', ''),
     ('tbOsSira', 'radio', 'string', 'acilis', 'acilis=Açılış tarihine göre\nmesaj=Son mesaja göre', 'Sıralama', ''),
     ('tbOsKapsam', 'radio', 'string', 'bolum', 'bolum=Aynı bölüm\nforum=Bütün forum', 'Hangi konular', ''),
     ('tbOsOnceki', 'textbox', 'string', 'Önceki konu', '', 'Önceki yazısı', ''), ('tbOsSonraki', 'textbox', 'string', 'Sonraki konu', '', 'Sonraki yazısı', ''),
     ('tbOsResim', 'onoff', 'boolean', '1', '', 'Önceki ve sonraki konuda resim', ''), ('tbOsBilgi', 'onoff', 'boolean', '1', '', 'Önceki ve sonraki konuda yazar ve tarih', ''),
     ('tbOsMobil', 'onoff', 'boolean', '1', '', 'Önceki ve sonraki konu telefonda da çıksın', ''),
     ('tbOsHaric', 'textbox', 'string', '', '', 'Önceki ve sonraki konunun çıkmayacağı bölümler', 'Bölüm numaraları, virgülle.')],
   deg=[deg('tb_benzer', 'thread_view', '<xf:extension id="below_quick_reply"></xf:extension>', '<xf:extension id="below_quick_reply"></xf:extension>\n<xf:macro id="tb_onceki::kutu" arg-konu="{$thread}" arg-yer="ust" /><xf:include template="tb_benzer" /><xf:macro id="tb_onceki::kutu" arg-konu="{$thread}" arg-yer="alt" />', 'str_replace'),
        deg('tb_onceki', 'thread_view', '<xf:extension id="messages_block_body_after_post"></xf:extension>', '<xf:extension id="messages_block_body_after_post"></xf:extension><xf:if is="$post.post_id == $thread.first_post_id"><xf:macro id="tb_onceki::kutu" arg-konu="{$thread}" arg-yer="ilk" /></xf:if>', 'str_replace'),
        deg('tb_onceki_sabit', 'thread_view', '<xf:extension id="above_messages_below_pinned"></xf:extension>', '<xf:extension id="above_messages_below_pinned"></xf:extension><xf:if is="$pinnedPost && $page == 1"><xf:macro id="tb_onceki::kutu" arg-konu="{$thread}" arg-yer="ilk" /></xf:if>', 'str_replace')]),
 'Onek': dict(ad='Tek Ön Ek ve Afiş', ac='Konu ön eklerinin ve üye afişlerinin (Kurucu, Moderatör, Premium) hareketli simgeli yeni tasarımı. İstediğin kadar ön ek eklenir; her birinin rengi, simgesi ve hareketi ayrı ayarlanır.', simge='fa-bookmark', renk=('bookmark', '#e8890c'),
   dinle='sablon', sab=['tb_onek.less', 'tb_onek_simge.less'], asab=['tb_onek_yonet.html', 'tb_onek_form.html'], rota=[('admin', 'tb-onek', '', 'TekBilgin\\Onek:Onek', 'tbTemaOnek')], oz=O_OZ, deg=[deg('tb_onek', 'PAGE_CONTAINER', r'#\A#', '<xf:css src="tb_onek.less" />')]),
 'Kutu': dict(ad='Tek Açılır Kutu', ac='Mesajlardaki açılır (gizli) kutu: kalın başlık, simge, düğme ve kutu renkleri, alt alta satırlar. Editördeki gizli metin düğmesinden eklenir.', simge='fa-caret-square-down', renk=('square-chevron-down', '#1f73b7'), dinle='sablon',
   sab=['tb_kutu.html', 'tb_kutu.less', 'tb_kutu_pencere.html'], oz=K_OZ, bb=[('satir', '<div class="tbku-r"><span>{text}</span></div>', '<div>{text}</div>', '{text}')],
   ayar=[('tbKutuSatir', 'spinbox', 'positive_integer', '10', 'min=1\nmax=30', 'En çok kaç alt satır eklenebilsin', '')], soz={'custom_bb_code_title.satir': 'Açılır kutu satırı', 'custom_bb_code_desc.satir': 'Açılır kutunun içindeki tek satır.', 'custom_bb_code_example.satir': '', 'custom_bb_code_output.satir': ''},
   deg=[deg('tb_kutu', 'bb_code_tag_spoiler', '#^.*$#s', '<xf:include template="tb_kutu" />', 'preg_replace', 1000), deg('tb_kutu_pencere', 'editor_dialog_spoiler', '#^.*$#s', '<xf:include template="tb_kutu_pencere" />', 'preg_replace', 1000)]),
 'Rozet': dict(ad='Tek Rozet', ac='On başarı rozeti ve zengin profil. Sayılar forumun mevcut verisinden gelir.', simge='fa-award', renk=('award', '#b52b55'), dinle='sablon',
   sab=['tb_rozet_profil.html', 'tb_rozet_mini.html', 'tb_rozet.less'], cron=('tbRozetSaatlik', 'TekBilgin\\Rozet\\Cron\\Saatlik', 'calis', 17),
   ayar=[('tbRozetMini', 'spinbox', 'integer', '4', 'min=0\nmax=10', 'Mesajda kaç rozet görünsün', '0 yazılırsa mesajlarda rozet çıkmaz.'),
     ('tbRozetDuzey', 'radio', 'string', '2', '1=Bronz ve üstü\n2=Gümüş ve üstü\n3=Altın ve üstü\n4=Yalnız elmas', 'Mesajda hangi düzeyler görünsün', ''),
     ('tbRozetPuan', 'onoff', 'boolean', '1', '', 'Profilde puan yazsın', ''), ('tbRozetKonu', 'spinbox', 'integer', '5', 'min=0\nmax=20', 'Profilde çok okunan konu sayısı', '0 yazılırsa liste çıkmaz.'),
     ('tbRozetListe', 'textbox', 'string', 'm | Söz ustası | mesaj | 10, 100, 500, 2000\nk | Yazar | konu | 5, 25, 100, 500\no | Okunan kalem | okunma | 1000, 10000, 100000, 1000000\nt | Beğenilen | tepki puanı | 10, 100, 500, 2500\nv | Takdir eden | verilen tepki | 10, 50, 250, 1000\nb | Kâşif | farklı bölüm | 3, 10, 20, 40\nc | Çözüm bulan | çözüm | 1, 5, 20, 50\nd | Paylaşımcı | dosya | 5, 25, 100, 500\nu | Ödül avcısı | kupa | 1, 3, 6, 9\ny | Kıdemli | yıl | 1, 2, 3, 5', 'rows=11', 'Rozetler', 'Her satır: harf | ad | birim | bronz, gümüş, altın, elmas için gereken sayı. Satırı silersen o rozet kalkar, yerini değiştirirsen sırası değişir. Baştaki harf değişmez.'),
     ('tbRozetAdlar', 'textbox', 'string', 'Bronz, Gümüş, Altın, Elmas', '', 'Düzeylerin adı', 'Dört ad, virgülle.'), ('tbRozetPuanlar', 'textbox', 'string', '10, 25, 60, 120', '', 'Düzeylerin puanı', 'Dört sayı, virgülle. Sıralama bir saat içinde yenilenir.')],
   deg=[deg('tb_rozet_mini', 'message_macros', r'#(<xf:userbanners user="\$user" tag="div" class="message-userBanner"[^\n]*/>)#', '$1\n\t\t\t<xf:include template="tb_rozet_mini" />'),
        deg('tb_rozet_profil', 'member_view', r'#(<h2 class="block-tabHeader block-tabHeader--memberTabs)#', '<xf:include template="tb_rozet_profil" />\n\t\t$1')]),
}
G = lambda acik, koyu: {'default': acik, 'alternate': koyu}
SM_OZ = [
    ('tbSmBoy', 'number', 36, 'Simge boyu (piksel)', '20 ile 64 arası.', 'SimgeGenel'),
    ('tbSmMobil', 'number', 0, 'Telefonda simge boyu (piksel)', '0 yazılırsa yukarıdaki boy kullanılır.', 'SimgeGenel'),
    ('tbSmRenk', 'radio', 'gri', 'Resimlerin rengi', '', 'SimgeGenel', 'gri=Hep gri\nokunan=Yeni mesaj varsa renkli, yoksa gri\nrenkli=Hep renkli'),
    ('tbSmUst', 'boolean', False, 'Üstüne gelince simge büyüsün', '', 'SimgeGenel'),
    ('tbSmAlt', 'boolean', False, 'Alt bölüm bağlantılarında da küçük simge çıksın', '', 'SimgeGenel'),
    ('tbSmZemin', 'radio', 'yok', 'Simgenin arkasında zemin', '', 'SimgeRenk', 'yok=Zemin yok\n0=Köşeli\n8px=Yuvarlatılmış\n50%=Daire'),
    ('tbSmZeminRenk', 'color', G('#eef3f8', '#262e38'), 'Zemin rengi', 'Bölümün kendi zemini varsa o kullanılır.', 'SimgeRenk'),
    ('tbSmFa', 'color', G('#5d6673', '#94b4cc'), 'Font Awesome ve yazı simgelerin rengi', '', 'SimgeRenk'),
    ('tbSmFaYeni', 'color', G('#1f73b7', '#8cc6f0'), 'Yeni mesaj varken rengi', '', 'SimgeRenk'),
]
V_OZ = [
    ('tbVBoy', 'number', 421, 'Listenin en çok yüksekliği (piksel)', 'Uzun liste kendi içinde kayar. 0 yazılırsa liste sonuna kadar açık durur.', 'VitGenel'),
    ('tbVKaydir', 'boolean', True, 'Kaydırma çubuğu görünsün', '', 'VitGenel'),
    ('tbVDar', 'number', 650, 'Dar görünüm kaç pikselden başlasın', 'Ekran bundan darsa telefon görünümü çıkar.', 'VitGenel'),
    ('tbVMobil', 'radio', 'sade', 'Telefonda satır', '', 'VitGenel', 'sade=Resim ve başlık\ncevap=Resim, başlık, cevap sayısı\niki=Başlığın altında bölüm, cevap, okunma'),
    ('tbVCizgi', 'color', G('hsl(34.3, 17.1%, 83.9%)', '#343c46'), 'Sekme çubuğunun çerçevesi', '', 'VitSekme'),
    ('tbVUst', 'color', G('#f2930d', '#343c46'), 'Sekme çubuğunun üst çizgisi', '', 'VitSekme'),
    ('tbVAra', 'color', G('#2b86c8', '#343c46'), 'Sekmelerin arasındaki çizgi', '', 'VitSekme'),
    ('tbVYazi', 'color', G('hsl(180, 4.8%, 4.1%)', '#f4f4f4'), 'Sekme yazısı', '', 'VitSekme'),
    ('tbVSecili', 'color', G('hsl(34.3, 17.1%, 83.9%)', '#1f659f'), 'Seçili sekmenin zemini', '', 'VitSekme'),
    ('tbVSeciliYazi', 'color', G('hsl(180, 4.8%, 4.1%)', '#ffffff'), 'Seçili sekmenin yazısı', '', 'VitSekme'),
    ('tbVAlt', 'color', G('#04c8c8', '#dae0e7'), 'Seçili sekmenin alt çizgisi', '', 'VitSekme'),
    ('tbVUyeRenk', 'radio', 'gece', 'Seçili sekme, üyenin kişiselleştirmede seçtiği renkte olsun', '', 'VitSekme', 'gece=Yalnız gece görünümünde\nhep=Her zaman\nyok=Hayır, yukarıdaki renk'),
    ('tbVUzeri', 'color', G('hsl(30, 20%, 96.1%)', '#2f3946'), 'Üstüne gelinen sekmenin zemini', '', 'VitSekme'),
    ('tbVUzeriYazi', 'color', G('hsl(0, 67.7%, 45%)', '#ffffff'), 'Üstüne gelinen sekmenin yazısı', '', 'VitSekme'),
    ('tbVSekmePunto', 'number', 15, 'Sekme yazı boyu (piksel)', '', 'VitSekme'),
    ('tbVSimge', 'radio', 'hep', 'Sekme simgeleri', '', 'VitSekme', 'hep=Simge ve yazı\nmobil=Telefonda yalnız simge (seçili sekmede yazı da)\nyok=Yalnız yazı'),
    ('tbVPunto', 'number', 13, 'Satır yazı boyu (piksel)', '', 'VitSatir'),
    ('tbVSatir', 'number', 3, 'Satırın üst ve alt boşluğu (piksel)', '', 'VitSatir'),
    ('tbVSatirCizgi', 'color', G('#e6e6e6', '#2b323b'), 'Satır çizgisi', '', 'VitSatir'),
    ('tbVSerit', 'boolean', True, 'Satırlar bir açık bir koyu olsun', '', 'VitSatir'),
    ('tbVSeritRenk', 'color', G('#f5f5f5', '#191d23'), 'Koyu satırın rengi', '', 'VitSatir'),
    ('tbVKalin', 'boolean', True, 'Okunmamış konu kalın yazılsın', '', 'VitSatir'),
    ('tbVOnek', 'boolean', True, 'Ön ek görünsün', '', 'VitSatir'),
    ('tbVBaslik', 'boolean', False, 'Sütun adları görünsün', 'Listenin üstüne Konu, Bölüm, Cevap, Okunma yazar.', 'VitSutun'),
    ('tbVSira', 'boolean', False, 'Sıra numarası', '', 'VitSutun'),
    ('tbVResim', 'boolean', True, 'Üye resmi', '', 'VitSutun'),
    ('tbVResimBoy', 'number', 25, 'Üye resminin boyu (piksel)', '', 'VitSutun'),
    ('tbVOnline', 'boolean', False, 'Çevrim içi noktası', 'Üye resmi açıkken çalışır.', 'VitSutun'),
    ('tbVSonYazan', 'boolean', False, 'Son yazan', '', 'VitSutun'),
    ('tbVBolum', 'boolean', True, 'Bölüm adı', '', 'VitSutun'),
    ('tbVBolumEn', 'number', 163, 'Bölüm adının genişliği (piksel)', '', 'VitSutun'),
    ('tbVTarih', 'boolean', False, 'Tarih', '', 'VitSutun'),
    ('tbVCevap', 'boolean', True, 'Cevap sayısı', '', 'VitSutun'),
    ('tbVOkunma', 'boolean', True, 'Okunma sayısı', '', 'VitSutun'),
]
B_OZ = [
    ('tbBgBicim', 'radio', 'kutu', 'Uyarının biçimi', '', 'BgGizli', 'kutu=Renkli kutu\nince=Kesik çizgili ince kutu\nyazi=Yazının içinde, kutusuz'),
    ('tbBgSimge', 'boolean', True, 'Kilit simgesi görünsün', '', 'BgGizli'),
    ('tbBgZemin', 'color', G('hsl(136, 66%, 94%)', 'hsl(213, 46%, 14%)'), 'Kutunun zemini', '', 'BgGizli'),
    ('tbBgYaziRenk', 'color', G('hsl(120, 75%, 17%)', 'hsl(213, 22%, 70%)'), 'Kutunun yazısı', '', 'BgGizli'),
    ('tbBgSimgeZemin', 'color', G('#1d8239', 'hsl(211, 41%, 44%)'), 'Simgenin zemini', 'Çıkış sayfasındaki harf kutusu da bu renktedir.', 'BgGizli'),
    ('tbBgSimgeRenk', 'color', '#ffffff', 'Simgenin rengi', '', 'BgGizli'),
    ('tbBgKose', 'number', 8, 'Köşe yuvarlaklığı (piksel)', '', 'BgGizli'),
    ('tbBgPunto', 'number', 14, 'Yazı boyu (piksel)', '', 'BgGizli'),
]
OZ_AD = {'Tema': (T_VG, 'Gelişmiş Tema Ayarları'), 'Onek': (O_VG, 'Ön Ek ve Afiş'), 'Kutu': (K_VG, 'Açılır Kutu'), 'Simge': ({'SimgeGenel': 'Genel', 'SimgeRenk': 'Zemin ve renkler'}, 'Bölüm Simgeleri'),
    'Vitrin': ({'VitGenel': 'Genel', 'VitSekme': 'Sekmeler', 'VitSatir': 'Satırlar', 'VitSutun': 'Satırda görünecekler'}, 'Vitrin'), 'Baglanti': ({'BgGizli': 'Ziyaretçiye gizlenen bağlantı'}, 'Bağlantılar')}
_ic = lambda alt: '<xf:if is="$node.tb_simge%s"><xf:macro id="tb_simge::kutu" arg-node="{$node}" arg-yeni="{$extras.hasNew}"%s /><xf:else />$2</xf:if>' % ((" && property('tbSmAlt')", ' arg-alt="{{ true }}"') if alt else ('', ''))
SM_DEG = []
for _t in ('forum', 'link_forum', 'page', 'search_forum', 'category'):
    SM_DEG.append(deg('tb_simge_' + _t, 'node_list_' + _t, r'#(<span class="node-icon"[^>]*>)(.*?)(</span>)#s', '$1' + _ic(0) + '$3', 'preg_replace', 500))
    SM_DEG.append(deg('tb_simge_alt_' + _t, 'node_list_' + _t, r'#(class="subNodeLink[^>]*>\s*)((?:<xf:fa[^>]*>)?)(\s*\{\$node\.title\})#', '$1' + _ic(1) + '$3', 'preg_replace', 500))
for _t in ('forum_edit', 'link_forum_edit', 'page_edit', 'search_forum_edit', 'category_edit'):
    SM_DEG.append(dict(deg('tb_simge_' + _t, _t, r'#<xf:macro[^>]*id="node_edit_macros::description"[^>]*/>#', '$0\n\t\t\t<xf:macro id="tb_simge_form::satir" arg-node="{$node}" />'), tip='admin'))
SM_DEG.append(dict(deg('tb_simge_node_list', 'node_list', r'#(<xf:macro id="node_icon" arg-node="!">)(.*?)(</xf:macro>)#s', '$1<xf:if is="$node.tb_simge"><xf:macro id="tb_simge_form::kucuk" arg-node="{$node}" /><xf:else />$2</xf:if>$3', 'preg_replace', 500), tip='admin'))
VK = lambda y: '<xf:macro id="tb_vitrin::kutu" arg-yer="%s" />' % y
E.update({
 'Simge': dict(ad='Tek Bölüm Simgesi', ac='Her bölüme kendi simgesi: resim, Font Awesome, emoji ya da harf. Yeni mesaj varken başka simge, renk ve zemin. Hepsi tek sayfadan değişir.', simge='fa-icons', renk=('shapes', '#0e7490'), dinle='sablon',
   dinle2=[('entity_structure', 'dugum', 'XF\\Entity\\Node'), ('icon_usage_analyzer_steps', 'simge', '')], sab=['tb_simge.html', 'tb_simge.less'], asab=['tb_simge_form.html', 'tb_simge_yonet.html'], oz=SM_OZ, deg=SM_DEG,
   uz=[(f'XF\\Admin\\Controller\\{c}Controller', f'TekBilgin\\Simge\\XF\\Admin\\Controller\\{c}Controller') for c in ('Category', 'Forum', 'LinkForum', 'Page', 'SearchForum')],
   rota=[('admin', 'tb-simge', '', 'TekBilgin\\Simge:Simge', 'tbSimge')], nav=[('tbSimge', 'appearance', 13, 'tb-simge', 'fa-icons', 'node', 'Bölüm Simgeleri')]),
 'Vitrin': dict(ad='Tek Vitrin', ac='Ana sayfadaki sekmeli konu listesi: yeni konular, yeni mesajlar, gündem, öne çıkanlar, cevap bekleyenler, üyeler ve daha fazlası. Her sekmenin bölümü, ön eki, günü ve kimlere çıkacağı ayrı ayarlanır.', simge='fa-th-list', renk=('layout-list', '#4338ca'), dinle='sablon',
   dinle2=[('icon_usage_analyzer_steps', 'simge', '')], sab=['tb_vitrin.html', 'tb_vitrin_liste.html', 'tb_vitrin_yanit.html', 'tb_vitrin.less'], asab=['tb_vitrin_yonet.html', 'tb_vitrin_tur.html', 'tb_vitrin_duzenle.html'], oz=V_OZ,
   ayar=[('tbVitrinYer', 'radio', 'string', 'ekmek_ust', 'ekmek_ust=Sayfanın en üstünde\nekmek_alt=Başlığın üstünde\nicerik_ust=İçeriğin üstünde\nicerik_alt=İçeriğin altında\nelle=Kendim yerleştireceğim', 'Vitrin nerede çıksın', 'Kendin yerleştirmek için reklam ya da şablona şunu yaz: &lt;xf:macro id="tb_vitrin::kutu" arg-yer="elle" /&gt;'),
     ('tbVitrinSayfa', 'radio', 'string', 'ana', 'ana=Yalnız ana sayfa\nhepsi=Bütün sayfalar', 'Hangi sayfalarda', ''),
     ('tbVitrinKim', 'radio', 'string', 'hepsi', 'hepsi=Herkes\nuye=Yalnız üyeler\nmisafir=Yalnız ziyaretçiler', 'Kim görsün', ''),
     ('tbVitrinAdet', 'spinbox', 'positive_integer', '30', 'min=1\nmax=100', 'Sekme başına satır', 'Sekmenin kendi sayısı varsa o geçerlidir.'),
     ('tbVitrinHedef', 'radio', 'string', 'ilk', 'ilk=Konunun başı\nyeni=İlk okunmamış mesaj\nson=Son mesaj', 'Başlığa tıklayınca açılan yer', ''),
     ('tbVitrinOnizle', 'onoff', 'boolean', '0', '', 'Üstüne gelince konunun önizlemesi çıksın', ''),
     ('tbVitrinSabitUst', 'onoff', 'boolean', '1', '', 'Sabit konular "Konular" ve "Mesajlar" sekmelerinin üstüne tutturulsun', 'Konunun üç nokta menüsündeki "Ana sayfada sabitle" ile seçilenler üste gelir; sabit ve normal konular başlık barıyla ayrılır.'),
     ('tbVitrinBaslik', 'textbox', 'string', '', '', 'Vitrinin başlığı', 'Boşsa başlık çıkmaz.'),
     ('tbVitrinKapat', 'onoff', 'boolean', '0', '', 'Ziyaretçi vitrini kapatabilsin', 'Başlığa tıklayınca kapanır, seçim hatırlanır.'),
     ('tbVitrinHatirla', 'onoff', 'boolean', '0', '', 'Son seçilen sekme hatırlansın', ''),
     ('tbVitrinYenile', 'spinbox', 'positive_integer', '0', 'min=0\nmax=3600\nstep=30', 'Kaç saniyede bir kendiliğinden tazelensin', 'Yalnız üyelerde çalışır. En az 30. 0 yazılırsa kapalıdır.')],
   deg=[deg('tb_vitrin_ekmek_ust', 'PAGE_CONTAINER', '<xf:ad position="container_breadcrumb_top_above" />', VK('ekmek_ust') + '\n$0', 'str_replace', 500), deg('tb_vitrin_ekmek_alt', 'PAGE_CONTAINER', '<xf:ad position="container_breadcrumb_top_below" />', VK('ekmek_alt') + '\n$0', 'str_replace', 500),
     deg('tb_vitrin_icerik_ust', 'PAGE_CONTAINER', '<xf:ad position="container_content_above" />', VK('icerik_ust') + '\n$0', 'str_replace', 500), deg('tb_vitrin_icerik_alt', 'PAGE_CONTAINER', '<xf:ad position="container_content_below" />', '$0\n' + VK('icerik_alt'), 'str_replace', 500),
     deg('tb_vitrin_sabitle', 'thread_view', '<!--[XF:thread_tools_menu:before_footer]-->', '<xf:if is="$thread.canStickUnstick() OR $xf.visitor.is_admin">\n\t\t\t\t<form action="{{ link(\'tb-vitrin-sabit\', $thread) }}" method="post" class="tbv-pinform"><xf:css>.tbv-pinform { margin: 0; } button.tbv-pin { display: block; width: 100%; margin: 0; text-align: start; border-top: 0; border-right: 0; border-bottom: 0; border-radius: 0; outline-offset: -2px; background: none; font: inherit; cursor: pointer; } .menu .tbv-pinform button.tbv-pin, .menu .tbv-pinform button.tbv-pin:is(:hover, :focus, :active) { color: inherit; background: none; border-left-color: transparent; text-decoration: none; -webkit-tap-highlight-color: transparent; }</xf:css>\n\t\t\t\t\t<xf:csrf />\n\t\t\t\t\t<button type="submit" class="menu-linkRow tbv-pin"><xf:if is="$thread.tb_vitrin_sabit">{{ phrase(\'tb_vitrin_sabit_kaldir\') }}<xf:else />{{ phrase(\'tb_vitrin_sabitle\') }}</xf:if></button>\n\t\t\t\t</form>\n\t\t\t</xf:if>\n\t\t\t$0', 'str_replace', 1000)],
   uz=[('XF\\Entity\\Thread', 'TekBilgin\\Vitrin\\XF\\Entity\\Thread')],
   soz={'tb_vitrin_sabitle': 'Ana sayfada sabitle', 'tb_vitrin_sabit_kaldir': 'Ana sayfa sabitini kaldır', 'tb_vitrin_sabitlendi': 'Konu ana sayfada sabitlendi.', 'tb_vitrin_kaldirildi': 'Konunun ana sayfa sabiti kaldırıldı.'},
   rota=[('public', 'tb-vitrin', ':int<sekme_id>/', 'TekBilgin\\Vitrin:Sekme', 'forums'), ('public', 'tb-vitrin-sabit', ':int<thread_id>/', 'TekBilgin\\Vitrin:Sabit', 'forums'), ('admin', 'tb-vitrin', ':int<sekme_id,baslik>/', 'TekBilgin\\Vitrin:Vitrin', 'tbVitrin')], nav=[('tbVitrin', 'appearance', 14, 'tb-vitrin', 'fa-table', 'option', 'Vitrin')]),
 'Baglanti': dict(ad='Tek Bağlantı', ac='Dış bağlantılar güvenli çıkış sayfasından açılır, ziyaretçiye mesajdaki bağlantılar gizlenir. Alan adı ve bölüm hariç tutulabilir.', simge='fa-link', renk=('external-link', '#1d8239'),
   sab=['tb_baglanti.html', 'tb_baglanti_gizli.html', 'tb_baglanti.less'], oz=B_OZ, uz=[('XF\\BbCode\\Renderer\\Html', 'TekBilgin\\Baglanti\\XF\\BbCode\\Renderer\\Html')],
   ayar=[('tbBgCikis', 'radio', 'string', 'hepsi', 'hepsi=Herkese\nmisafir=Yalnız ziyaretçilere\nkapali=Kapalı', 'Dış bağlantılarda çıkış sayfası', 'Bağlantı önce "siteden ayrılıyorsun" sayfasını açar.'),
     ('tbBgSure', 'spinbox', 'positive_integer', '6', 'min=0\nmax=60', 'Kaç saniye sonra kendiliğinden açılsın', '0 yazılırsa yalnız düğmeyle açılır.'),
     ('tbBgCikisHaric', 'textbox', 'string', '', 'rows=4', 'Doğrudan açılacak siteler', 'Her satıra bir alan adı: github.com. Alt alan adları da sayılır. tkbilgin.com zaten doğrudan açılır.'),
     ('tbBgBaslik', 'textbox', 'string', 'Siteden ayrılıyorsun', '', 'Çıkış sayfasının başlığı', ''),
     ('tbBgAciklama', 'textbox', 'string', 'Bu bağlantı başka bir siteye gidiyor. Adresi kontrol et, güveniyorsan devam et.', 'rows=2', 'Çıkış sayfasının açıklaması', ''),
     ('tbBgGit', 'textbox', 'string', 'Siteye git', '', 'Devam düğmesinin yazısı', ''),
     ('tbBgGizle', 'onoff', 'boolean', '1', '', 'Mesajlardaki bağlantılar ziyaretçiye gizlensin', ''),
     ('tbBgGizleIc', 'onoff', 'boolean', '0', '', 'Kendi sitemizin bağlantıları da gizlensin', 'Kapalıyken tkbilgin.com bağlantıları herkese açıktır.'),
     ('tbBgGizleHaric', 'textbox', 'string', '', 'rows=4', 'Ziyaretçiye açık kalacak siteler', 'Her satıra bir alan adı.'),
     ('tbBgGizleBolum', 'textbox', 'string', '', '', 'Bağlantıların gizlenmeyeceği bölümler', 'Bölüm numaraları, virgülle.'),
     ('tbBgYazi', 'textbox', 'string', 'Ziyaretçiler göremez, görmek için', '', 'Gizli bağlantının yerine çıkan yazı', ''),
     ('tbBgDugme', 'textbox', 'string', 'giriş yap ya da üye ol', '', 'Yazının sonundaki bağlantı', '')],
   rota=[('public', 'yonlendirme', '', 'TekBilgin\\Baglanti:Git', 'forums')], nav=[]),
})
E['Bot'] = dict(ad='Tek Konu Botu', ac='Seçilen sitelerdeki rehberleri okur, Gemini ile sıfırdan Türkçe konu yazar, kapak ve özet görsellerini çizer, konuyu doğru bölüme açar. Onaylı ya da kendiliğinden yayın.', simge='fa-robot', renk=('pen-line', '#0f766e'),
  sab=['alert_user_tb_bot_onay.html', 'alert_thread_tb_bot_yayin.html', 'push_user_tb_bot_onay.html', 'push_thread_tb_bot_yayin.html'], asab=['tb_bot_yonet.html', 'tb_bot_kaynak.html', 'tb_bot_onizle.html', 'tb_bot_sil.html', 'tb_bot_bolum.html', 'tb_bot_ver.html', 'tb_bot_hedef_tur.html', 'tb_bot_hedef_form.html', 'tb_bot_paylasim.html'],
  uz=[('XF\\Service\\Thread\\ApproverService', 'TekBilgin\\Bot\\XF\\Service\\Thread\\ApproverService'), ('XF\\Service\\Thread\\CreatorService', 'TekBilgin\\Bot\\XF\\Service\\Thread\\CreatorService')], cron=('tbBot', 'TekBilgin\\Bot\\Cron', 'bak', list(range(3, 60, 5))),
  rota=[('admin', 'tb-bot', ':int<kaynak_id,baslik>/', 'TekBilgin\\Bot:Bot', 'tbBot')], nav=[('tbBot', 'content', 15, 'tb-bot', 'fa-robot', 'option', 'Konu Botu'), ('tbPaylas', 'content', 16, 'tb-bot/paylasim', 'fa-share-alt', 'option', 'Sosyal Medya')],
  ayar=[('tbKbAcik', 'onoff', 'boolean', '0', '', 'Bot açık olsun', 'Kapalıyken yalnız "Şimdi bir konu hazırla" düğmesi çalışır.'),
    ('tbKbYayin', 'radio', 'string', 'onay', 'onay=Önce ben onaylayayım (bildirim gelir)\notomatik=Kendiliğinden yayınlansın', 'Yayın', 'Onayda bekleyen konuyu yalnız yöneticiler görür. Konuyu açıp "Onayla" düğmesine basınca yayınlanır.'),
    ('tbKbGunluk', 'spinbox', 'positive_integer', '5', 'min=1\nmax=60', 'Günde kaç yazı', 'Gece saatleri bu sayının içindedir; multimedya konuları ayrıca eklenir.'),
    ('tbKbSaatIlk', 'spinbox', 'positive_integer', '9', 'min=0\nmax=23', 'İlk konu en erken saat', 'İlk konu bu saatte, son konu aşağıdaki saatte çıkar; öbürleri araya eşit yayılır. Konular önceden hazırlanıp saatini bekler.'),
    ('tbKbSaatSon', 'spinbox', 'positive_integer', '21', 'min=1\nmax=24', 'Son konu en geç saat', ''),
    ('tbKbGece', 'textbox', 'string', '', '', 'Gece saatleri', 'Bu saatlerin her birinde bir yazı çıkar. Örnek: 02:00, 04:00'),
    ('tbKbSaatler', 'textbox', 'string', '', '', 'Kesin saatler', 'Doluysa yukarıdaki üç ayar yerine bunlar geçerlidir. Örnek: 10:00, 13:30, 19:15'),
    ('tbKbYazar', 'username', 'string', 'CaN', '', 'Konuları açan kullanıcı', 'Bildirim de bu kullanıcıya gelir.'),
    ('tbKbUzun', 'radio', 'string', 'uzun', 'orta=Orta (700-900 kelime)\nuzun=Uzun (1300-1700 kelime)\ncok=Çok uzun (1900-2500 kelime)', 'Konu uzunluğu', ''),
    ('tbKbGorsel', 'radio', 'string', 'cizim', 'cizim=Bot çizsin (ücretsiz)\ngemini=Kapağı Gemini üretsin (ücretli kota ister, olmazsa bot çizer)\nyok=Resim olmasın', 'Görseller', ''),
    ('tbKbDosya', 'onoff', 'boolean', '1', '', 'Gerekli dosyalar konuya yüklensin', "Yalnız GitHub'da açık kaynak lisansıyla yayınlanan araçların resmî son sürümü alınır. Diğerleri resmî bağlantı olarak yazılır."),
    ('tbKbDosyaBoy', 'spinbox', 'positive_integer', '60', 'min=1\nmax=300', 'En büyük dosya (MB)', ''),
    ('tbKbPaylas', 'onoff', 'boolean', '1', '', 'Yeni konular sosyal medyada kendiliğinden paylaşılsın', 'Sizin ve botun açtığı konular, açıldığı anda bağlı hesaplara gider. Üyelerin konuları paylaşılmaz.'),
    ('tbKbMedya', 'onoff', 'boolean', '1', '', 'Multimedya konuları', 'Bot sırayla telefon duvar kâğıdı, zil sesi, PC duvar kâğıdı ve WhatsApp çıkartması konusu açar. Dosyaları kendisi üretir; kota harcamaz.'),
    ('tbKbMedyaAdet', 'spinbox', 'positive_integer', '1', 'min=1\nmax=24', 'Günde kaç multimedya konusu', 'Yazıların arasına eşit dağıtılır.'),
    ('tbKbKaynak', 'onoff', 'boolean', '0', '', 'Konunun sonunda kaynak bağlantısı olsun', 'Bot yazıyı baştan yazdığı için varsayılanı kapalıdır.'),
    ('tbKbOzgun', 'spinbox', 'positive_integer', '70', 'min=40\nmax=95', 'En düşük özgünlük puanı', 'Altında kalan konu yeniden yazılır, yine olmazsa atlanır.'),
    ('tbKbYas', 'spinbox', 'positive_integer', '365', 'min=7\nmax=3650', 'En eski kaynak yazı (gün)', ''),
    ('tbKbHaric', 'textbox', 'string', '2,3,4,45,54,12,42,52,56,89,90,91', '', 'Botun konu açmayacağı bölümler', 'Bölüm numaraları, virgülle.'),
    ('tbKbAnahtar', 'textbox', 'string', '', '', 'Gemini anahtarı', 'Birden çok anahtar virgülle ayrılır; birinin günlük hakkı dolunca sıradakine geçilir. Yalnız ücretsiz sınıftaki anahtarları yazın.'),
    ('tbKbModel', 'textbox', 'string', 'gemini-3.5-flash, gemini-3.5-flash-lite, gemini-3.7-flash', '', 'Yazı modelleri', 'Sırayla denenir; birinin kotası dolarsa öbürüne geçer.'),
    ('tbKbOpenRouter', 'textbox', 'string', '', '', 'OpenRouter anahtarı', 'Ücretsiz: openrouter.ai/settings/keys. Yalnız ücretsiz modeller kullanılır. Asistan ve Tarihte Bugün de yararlanır.'),
    ('tbKbOpenRouterModel', 'textbox', 'string', '', '', 'OpenRouter modelleri', 'Boşsa hazır liste kullanılır. Adı “:free” ile bitmeyen model hiç çağrılmaz.'),
    ('tbKbZai', 'textbox', 'string', '', '', 'Z.ai anahtarı', 'Ücretsiz: z.ai/manage-apikey/apikey-list. Yalnız ücretsiz GLM-4.7-Flash modeli çağrılır.'),
    ('tbKbCloudflare', 'textbox', 'string', '', '', 'Cloudflare hesap kimliği ve anahtarı', 'Araya virgül koyun: hesap kimliği, anahtar. Hakkı yalnız Bilgin kullanır. Ücretsiz planda günlük hak dolunca istek reddedilir, ücret yazmaz.'),
    ('tbKbGroq', 'textbox', 'string', '', '', 'Groq anahtarı', 'Ücretsiz: console.groq.com/keys. Kısa işlerde kullanılır; uzun konu yazmaya hakkı yetmez.'),
    ('tbKbResimModel', 'textbox', 'string', 'gemini-3.1-flash-image', '', 'Görsel modeli', '')])
# Yalnız kendi sitemizde: satış kaydı ve paketler. satis.py bunu PAKETLEMEZ, lisans kilidi yoktur, kod üretmez.
E['Satis'] = dict(ad='Tek Satış', ac='Satılan eklentilerin müşteri, alan adı ve lisans kodu kayıtları ile satış paketleri. Yalnız site sahibi görür.', simge='fa-receipt', renk=('receipt-text', '#0f766e'),
  asab=['tb_satis_yonet.html', 'tb_satis_form.html', 'tb_satis_sil.html'], rota=[('admin', 'tb-satis', ':int<satis_id,musteri>/', 'TekBilgin\\Satis:Satis', 'tbSatis')], nav=[('tbSatis', 'content', 17, 'tb-satis', 'fa-receipt', 'option', 'Satış ve Lisans')])
E['Backlink'] = dict(ad='Tek Backlink', ac='Siteye bağlantı alınabilecek kaynaklar, hazır metinler ve alınan bağlantıların takibi. Bağlantının durup durmadığını ve dofollow olup olmadığını haftada bir kendisi denetler, ziyaretçi yollayan siteleri bulur.', simge='fa-link', renk=('milestone', '#7c3aed'),
  asab=['tb_backlink_yonet.html', 'tb_backlink_form.html'], cron=('tbBacklink', 'TekBilgin\\Backlink\\Cron', 'saat', 17),
  rota=[('admin', 'tb-backlink', ':int<site_id,ad>/', 'TekBilgin\\Backlink:Backlink', 'tbBacklink')], nav=[('tbBacklink', 'content', 16, 'tb-backlink', 'fa-link', 'option', 'Backlink Takibi')],
  ayar=[('tbBlGun', 'spinbox', 'positive_integer', '7', 'min=1\nmax=30', 'Bağlantılar kaç günde bir denetlensin', 'Saatte en çok üç bağlantıya bakılır, sunucuya yük olmaz.'),
    ('tbBlGelen', 'onoff', 'boolean', '1', '', 'Ziyaretçi yollayan siteleri bul', 'Sunucunun erişim günlüğündeki yeni satırlar saatte bir okunur. IP ya da kişisel bilgi saklanmaz.')])
TK = lambda y: '<xf:macro id="tb_tarih::kutu" arg-yer="%s" />' % y
E['Tarih'] = dict(ad='Tek Tarihte Bugün', ac='Her gün o günün tarihini anlatan konu açar: önce Türkiye, sonra dünya. Kapağını çizer, ana sayfada barını gösterir. Bilgiyi Vikipedi’den alır, Gemini anahtarını Konu Botu ayarlarından kullanır.', simge='fa-calendar-star', renk=('calendar-days', '#c4122f'), dinle='sablon',
  sab=['tb_tarih.html', 'tb_tarih.less'], asab=['tb_tarih_yonet.html'], cron=('tbTarih', 'TekBilgin\\Tarih\\Cron', 'bak', list(range(1, 60, 5))),
  rota=[('admin', 'tb-tarih', '', 'TekBilgin\\Tarih:Tarih', 'tbTarih')], nav=[('tbTarih', 'content', 15, 'tb-tarih', 'fa-calendar-star', 'option', 'Tarihte Bugün')],
  deg=[deg('tb_tarih_ekmek_ust', 'PAGE_CONTAINER', '<xf:ad position="container_breadcrumb_top_above" />', TK('ekmek_ust') + '\n$0', 'str_replace', 510), deg('tb_tarih_ekmek_alt', 'PAGE_CONTAINER', '<xf:ad position="container_breadcrumb_top_below" />', TK('ekmek_alt') + '\n$0', 'str_replace', 510),
    deg('tb_tarih_icerik_ust', 'PAGE_CONTAINER', '<xf:ad position="container_content_above" />', TK('icerik_ust') + '\n$0', 'str_replace', 510), deg('tb_tarih_icerik_alt', 'PAGE_CONTAINER', '<xf:ad position="container_content_below" />', '$0\n' + TK('icerik_alt'), 'str_replace', 510)],
  ayar=[('tbTrAcik', 'onoff', 'boolean', '1', '', 'Her gün konu açsın', 'Yarının konusunu 23.00’te hazırlar, 00.00’dan sonra yayınlar.'),
    ('tbTrBolum', 'spinbox', 'positive_integer', '56', 'min=1', 'Bölüm numarası', 'Konular bu bölümde açılır.'),
    ('tbTrYazar', 'username', 'string', 'CaN', '', 'Konuyu açan üye', ''),
    ('tbTrBar', 'onoff', 'boolean', '1', '', 'Ana sayfada bar göstersin', 'Tıklayınca günün konusu açılır.'),
    ('tbTrYer', 'radio', 'string', 'ekmek_ust', 'ekmek_ust=Sayfanın üstünde, konu listesinin altında\nekmek_alt=Başlığın üstünde\nicerik_ust=İçeriğin üstünde\nicerik_alt=İçeriğin altında', 'Bar nerede çıksın', 'Vitrin ile aynı yer seçilirse bar vitrinin altında durur.')])
E['Dil'] = dict(ad='Tek Dil', ac='Her konunun üstünde Türkçe ve English sekmesi. İngilizcesi konu açılınca ücretsiz yapay zekâ servisleriyle çevrilir, kaydedilir ve hazır gelir. Konu Botu\'na girilen anahtarları kullanır.', simge='fa-language', renk=('languages', '#1d4ed8'),
  dinle2=[('entity_post_save', 'mesaj', 'XF\\Entity\\Post')], sab=['tb_dil.html', 'tb_dil.less'], cron=('tbDil', 'TekBilgin\\Dil\\Cron', 'saat', [6, 16, 26, 36, 46, 56]), rota=[('public', 'tb-dil', '', 'TekBilgin\\Dil:Dil', '')],
  deg=[deg('tb_dil_sekme', 'post_macros', '#<xf:macro id="post_user_content" arg-post="\\{\\$post\\}" arg-thread="\\{\\$thread\\}" />#', '<xf:if is="$post.isFirstPost()"><xf:macro id="tb_dil::sekme" arg-post="{$post}" /></xf:if>\n$0', 'preg_replace', 1000)],
  ayar=[('tbDlModel', 'textbox', 'string', 'groq:openai/gpt-oss-20b, gemini-3.5-flash-lite, gemini-3.1-flash-lite, groq:qwen/qwen3.8-27b, gemma-4-31b-it, openrouter:particle-ai/particle-1:free, openrouter:z-ai/glm-5.3:free', '', 'Çeviri modelleri', 'Virgülle ayrılır. Biri dolunca kalan satırlar sıradakine geçer; hepsi ücretsizdir. OpenRouter modeli :free ile bitmelidir.'),
    ('tbDlOto', 'onoff', 'boolean', '1', '', 'Yurt dışından gelene İngilizce açılsın', 'Türkiye, Kıbrıs, Azerbaycan, Kazakistan, Kırgızistan, Özbekistan ve Türkmenistan ile cihaz dili Türkçe olanlarda Türkçe açılır. Botlara her zaman Türkçe gösterilir. Ziyaretçinin seçtiği dil hatırlanır.'),
    ('tbDlGunluk', 'spinbox', 'positive_integer', '200', 'min=1\nmax=5000', 'Günde en çok kaç konu çevrilsin', 'Hazır çeviriler bu sınıra girmez.'),
    ('tbDlOnce', 'spinbox', 'positive_integer', '1', 'min=0\nmax=5', 'Saatte kaç konu önceden hazırlansın', 'En çok okunan konulardan başlanır. Yeni ve düzenlenen konular ayrıca hemen hazırlanır. 0 yazılırsa yalnız istenen konular çevrilir.')])
E['Asistan'] = dict(ad='Tek Asistan', ac='Yapay zekâ yardımcısı. Cevapsız kalan sorulara forumun kendi konularına dayanarak cevap yazar, ekran görüntüsünü okur, adıyla çağrılınca devam eder ve yeni üyelerin reklam ya da hakaret içeren mesajlarını yetkililere bildirir.', simge='fa-robot', renk=('bot', '#5b3fd1'),
  dinle='sablon', dinle2=[('entity_post_save', 'mesaj', 'XF\\Entity\\Post'), ('entity_post_save', 'begeni', 'XF\\Entity\\ReactionContent'), ('entity_post_delete', 'begeniSil', 'XF\\Entity\\ReactionContent')], sab=['tb_asistan_rozet.html', 'tb_asistan_sor.html', 'tb_asistan_profil.html', 'tb_asistan.less'], asab=['tb_asistan.html'],
  deg=[deg('tb_asistan_sor', 'quick_reply_macros', r'#<div class="formButtonGroup-primary">[\s\S]*?</div>#', '$0\n\t\t<xf:include template="tb_asistan_sor" />', 'preg_replace', 1100), deg('tb_asistan_rozet', 'message_macros', r'#<xf:userbanners user="\$user" tag="div" class="message-userBanner"[^\n]*/>#', '$0\n\t\t\t<xf:include template="tb_asistan_rozet" />', 'preg_replace', 1100)]
    + [deg('tb_asistan_' + a, a, '<xf:contentcheck><xf:userbanners user="$user" /></xf:contentcheck>', '<xf:contentcheck><xf:userbanners user="$user" /><xf:include template="tb_asistan_rozet" /></xf:contentcheck>', 'str_replace') for a in ('member_view', 'member_tooltip')]
    + [deg('tb_asistan_profil', 'member_view', r'#(<h2 class="block-tabHeader block-tabHeader--memberTabs)#', '<xf:include template="tb_asistan_profil" />\n\t\t$1', 'preg_replace', 5)],
  rota=[('admin', 'tb-asistan', ':int<is_id,title>/', 'TekBilgin\\Asistan:Asistan', 'tbAsistan')], nav=[('tbAsistan', 'content', 14, 'tb-asistan', 'fa-robot', 'option', 'Yapay Asistan')],
  ayar=[('tbAsAcik', 'onoff', 'boolean', '1', '', 'Asistan açık olsun', ''),
    ('tbAsAnahtar', 'textbox', 'string', '', '', 'Asistanın kendi Gemini anahtarı', 'Girilirse Asistan yalnız bunu kullanır, Konu Botu’nun günlük hakkından yemez. Boşsa ortak anahtar kullanılır. Birden çok anahtar virgülle ayrılır.'),
    ('tbAsKonu', 'onoff', 'boolean', '1', '', 'Cevapsız sorulara cevap yazsın', 'Yetkili üyelerin açtığı konulara yazmaz.'),
    ('tbAsBot', 'onoff', 'boolean', '1', '', 'Bot konularına hemen yorum yazsın', 'Konu Botu ve Tarihte Bugün konu açınca altına ek bilgi ve ilgili forum konularını yazar.'),
    ('tbAsEski', 'spinbox', 'positive_integer', '24', 'min=0\nmax=240', 'Günde kaç eski konuya baksın', 'Hiç cevap almamış eski konulara güne yayarak yazar: önce üyelerin konuları, sonra en çok okunan rehberler. Katacak bilgisi yoksa yazmaz. 0 kapatır.'),
    ('tbAsBekle', 'spinbox', 'positive_integer', '10', 'min=0\nmax=1440', 'Kaç dakika beklesin', 'Bu sürede bir üye cevap verirse asistan yazmaz.'),
    ('tbAsCagri', 'onoff', 'boolean', '1', '', 'Çağrılınca cevap versin', 'Mesajda @ ile adı yazılırsa ya da cevabı alıntılanırsa.'),
    ('tbAsYayin', 'radio', 'string', 'oto', 'oto=Hemen yayınlansın\nonay=Önce ben onaylayayım', 'Cevaplar', 'Onay bekleyenler Yapay Asistan sayfasında durur.'),
    ('tbAsEmin', 'spinbox', 'positive_integer', '65', 'min=0\nmax=100', 'En az ne kadar emin olsun', 'Altında kalırsa cevap yazmaz.'),
    ('tbAsResim', 'onoff', 'boolean', '1', '', 'Ekran görüntülerini okusun', 'Mesaja eklenen en çok iki resim.'),
    ('tbAsAra', 'onoff', 'boolean', '1', '', 'İnternette araştırsın', 'Kendi arama motoruyla bütün internette arar, en uygun sayfaları okur. Gerekirse Vikipedi, GitHub ve Stack Exchange’e de bakar.'),
    ('tbAsGoogle', 'textbox', 'string', '', '', 'Google araması anahtarı (isteğe bağlı)', 'serper.dev anahtarı girilirse Google sonuçlarına da bakar. Boşsa anahtarsız arama kullanılır.'),
    ('tbAsSeviye', 'textbox', 'string', 'Çırak | 0\nYardımcı | 25\nUzman | 100\nUsta | 300\nÜstat | 750\nBilge | 2000', 'rows=6', 'Seviyeler', 'Her satır: ad | gereken puan. Her cevap 1, öğrendiği her bilgi 1, çözüm seçilen her cevap 5 puandır. Seviyesi avatarında, adının altında ve profilinde görünür.'),
    ('tbAsAd', 'textbox', 'string', 'Tek Asistan', '', 'Asistanın adı', 'Üyelik gerekmez, cevaplarda bu ad yazar.'),
    ('tbAsHesap', 'username', 'string', '', '', 'Üye hesabıyla yazsın (isteğe bağlı)', 'Boş kalırsa yukarıdaki adla yazar.'),
    ('tbAsBolum', 'textbox', 'string', '', '', 'Yalnız bu bölümler', 'Bölüm numaraları, virgülle. Boşsa bütün bölümler.'),
    ('tbAsHaric', 'textbox', 'string', '2,3,4,89,90,91', '', 'Karışmayacağı bölümler', 'Bölüm numaraları, virgülle.'),
    ('tbAsGunluk', 'spinbox', 'positive_integer', '40', 'min=1\nmax=1000', 'Günde en çok kaç cevap', ''),
    ('tbAsKonuSinir', 'spinbox', 'positive_integer', '5', 'min=1\nmax=50', 'Bir konuda günde en çok kaç cevap', ''),
    ('tbAsKisiSinir', 'spinbox', 'positive_integer', '8', 'min=1\nmax=100', 'Bir üyeye günde en çok kaç cevap', ''),
    ('tbAsDenet', 'onoff', 'boolean', '1', '', 'Yeni üyelerin mesajlarını denetlesin', 'Reklam, hakaret ve zararlı paylaşımı yetkililere rapor eder. Mesajı silmez.'),
    ('tbAsDenetSinir', 'spinbox', 'positive_integer', '20', 'min=1\nmax=1000', 'Kaç mesaja kadar yeni üye sayılsın', ''),
    ('tbAsDenetEsik', 'spinbox', 'positive_integer', '80', 'min=30\nmax=100', 'Rapor için en az puan', ''),
    ('tbAsModel', 'textbox', 'string', 'gemini-3.5-flash, gemini-3.5-flash-lite', '', 'Cevap modelleri', 'Sırayla denenir.'),
    ('tbAsDenetModel', 'textbox', 'string', 'gemini-3.5-flash-lite, gemini-3.5-flash', '', 'Denetim modelleri', '')])
E['Destek'] = dict(ad='Tek Destek', ac='Destek bölümleri için Sorun, Destek, Yardım, Soru ve Çözüldü ön ekleri. Konu sahibi tek düğmeyle ya da sorununun bittiğini yazarak konuyu çözüldü yapar. Açık, çözülen ve toplam konular Destek Merkezi kutusunda görünür. Tek Asistan bu bölümlerdeki her soruya bakar.', simge='fa-life-ring', renk=('life-buoy', '#1b7a2b'),
  dinle='sablon', dinle2=[('entity_post_save', 'konu', 'XF\\Entity\\Thread'), ('entity_post_delete', 'konuSil', 'XF\\Entity\\Thread')], sab=['tb_destek.html', 'tb_destek.less', 'alert_thread_tb_destek_cozuldu.html', 'alert_thread_tb_destek_bak.html', 'push_thread_tb_destek_cozuldu.html', 'push_thread_tb_destek_bak.html'], cron=('tbDestek', 'TekBilgin\\Destek\\Cron', 'saat', 27),
  rota=[('public', 'tb-destek', ':int<thread_id,title>/', 'TekBilgin\\Destek:Destek', 'forums')],
  deg=[deg('tb_destek_ana', 'forum_overview_wrapper', '<xf:ad position="forum_overview_bottom" />', '<xf:ad position="forum_overview_bottom" />\n<xf:if is="$xf.options.tbDsAna"><xf:macro id="tb_destek::kutu" /></xf:if>', 'str_replace', 1000),
       deg('tb_destek_bolum', 'forum_view', '<xf:ad position="forum_view_below_thread_list" arg-forum="{$forum}" />', '<xf:ad position="forum_view_below_thread_list" arg-forum="{$forum}" />\n<xf:if is="tb_destek_mi($forum.node_id)"><xf:macro id="tb_destek::kutu" /></xf:if>', 'str_replace', 1000),
       deg('tb_destek_konu', 'thread_view', '<xf:extension id="above_messages"></xf:extension>', '<xf:macro id="tb_destek::cubuk" arg-konu="{$thread}" /><xf:extension id="above_messages"></xf:extension>', 'str_replace', 1000),
       deg('tb_destek_mesaj', 'post_macros', '#(<xf:macro id="post_action_bar"[^>]*>\\s*<xf:if contentcheck="true">\\s*<div class="actionBar-set actionBar-set--external">\\s*<xf:contentcheck>)#', '$1<xf:macro id="tb_destek::mesaj" arg-konu="{$thread}" arg-mesaj="{$post}" />', 'preg_replace', 1000)],
  ayar=[('tbDsBolum', 'textbox', 'string', '12,54', '', 'Destek bölümleri', 'Bölüm numaraları, virgülle.'),
    ('tbDsAsistan', 'onoff', 'boolean', '1', '', 'Tek Asistan bu bölümlere baksın', 'Her soruya cevap yazar, konu sahibi yazdıkça devam eder, sorun bitince konuyu çözüldü yapar.'),
    ('tbDsBekle', 'spinbox', 'positive_integer', '2', 'min=0\nmax=1440', 'Asistan kaç dakika beklesin', 'Bu sürede bir üye cevap verirse asistan yazmaz.'),
    ('tbDsAna', 'onoff', 'boolean', '1', '', 'Destek Merkezi forum ana sayfasında da çıksın', 'Destek bölümlerinin altında her zaman çıkar.'),
    ('tbDsBildir', 'textbox', 'string', '1', '', 'Bildirim gidecek üyeler', 'Asistan konuyu çözüldü yapınca ya da çözülmüş görünce haber verilir. Üye numaraları, virgülle; boşsa bildirim gitmez.'),
    ('tbDsOnek', 'textbox', 'string', '', '', 'Ön ek numaraları', 'Kurulumda kendiliğinden yazılır, değiştirmeyin.')])
E['Urun'] = dict(ad='Tek Cihaz', ac='Yeni telefon ve bilgisayarların özellik, fiyat ve satış bağlantısı konularını kendiliğinden açar, fiyatları her gün yeniler. Bölüm üstünde kayan cihaz şeridi, cihaz listesi ve yan yana karşılaştırma sayfası vardır. Sözlük bölümlerine alfabetik harf çubuğu ekler. Yapay zekâ hakkı kullanmaz.', simge='fa-mobile', renk=('monitor-smartphone', '#1d4f91'),
  dinle='sablon', dinle2=[('entity_post_delete', 'konuSil', 'XF\\Entity\\Thread'), ('entity_post_save', 'konu', 'XF\\Entity\\Thread')], sab=['tb_urun.html', 'tb_urun.less', 'tb_urun_liste.html', 'tb_urun_kars.html'], cron=('tbUrun', 'TekBilgin\\Urun\\Bot', 'calis', [3, 13, 23, 33, 43, 53]),
  uz=[('XF\\Pub\\Controller\\ForumController', 'TekBilgin\\Urun\\XF\\Pub\\Controller\\ForumController')],
  rota=[('public', 'cihazlar', '', 'TekBilgin\\Urun:Urun', 'forums'), ('public', 'cihaz-karsilastir', ':str<cift>/', 'TekBilgin\\Urun:Kars', 'forums')],
  deg=[deg('tb_urun_harf', 'forum_view', '<div class="filterBar">', '<div class="filterBar"><xf:macro id="tb_urun::harf" arg-forum="{$forum}" arg-filtre="{$filters}" />', 'str_replace', 1000),
       deg('tb_urun_bolum', 'forum_view', '<xf:extension id="above_node_list"></xf:extension>', '<xf:extension id="above_node_list"></xf:extension>\n<xf:macro id="tb_urun::serit" arg-bolum="{$forum.node_id}" />', 'str_replace', 1000),
       deg('tb_urun_kategori', 'category_view', '<xf:if is="$nodeTree">', '<xf:macro id="tb_urun::serit" arg-bolum="{$category.node_id}" />\n<xf:if is="$nodeTree">', 'str_replace', 1000),
       deg('tb_urun_konu', 'thread_view', '<xf:extension id="above_messages"></xf:extension>', '<xf:if is="$page == 1"><xf:macro id="tb_urun::kart" arg-konu="{$thread}" /></xf:if><xf:extension id="above_messages"></xf:extension>', 'str_replace', 1010)],
  ayar=[('tbUrAcik', 'onoff', 'boolean', '1', '', 'Cihaz botu çalışsın', '10 dakikada bir birkaç ürün sayfası okur, fiyatları yeniler ve sırası gelen konuyu açar.'),
    ('tbUrGunluk', 'spinbox', 'positive_integer', '12', 'min=0\nmax=40', 'Günde kaç cihaz konusu', '09.00 ile 23.00 arasına eşit dağılır. 0 yazılırsa yeni konu açılmaz, fiyatlar yenilenmeye devam eder.'),
    ('tbUrBolum', 'textbox', 'string', '', 'rows=8', 'Bölümler', 'Her satırda bir bölüm: numara=tür|marka. Türler: telefon, laptop, masaustu. Marka yerine * yazılan bölüm öteki markaları alır.'),
    ('tbUrHarf', 'textbox', 'string', '', '', 'Harf çubuğu çıkacak bölümler', 'Bölüm numaraları, virgülle. Bu bölümlerde konular alfabetik sıralanır.')])
# 0 yazılabilen sayı: XenForo positive_integer türünde 0'ı 1 yapar
for e in E.values(): e['ayar'] = [(i, b, 'unsigned_integer' if t == 'positive_integer' and 'min=0' in p else t, d, p, ad, ac) for i, b, t, d, p, ad, ac in e.get('ayar', [])]
# yeni sürümü çıkan eklentiler; öbürleri 1.3.0
SURUM = {'Satis': (1000170, '1.0.1'), 'Kutu': (1030170, '1.3.1'), 'Urun': (1010170, '1.1.1'), 'Tarih': (1010670, '1.1.6'), 'Onek': (1040270, '1.4.2'), 'Vitrin': (1070770, '1.7.7'), 'Destek': (1020470, '1.2.4'), 'Tema': (1102570, '1.10.25'), 'Simge': (1030270, '1.3.2'), 'Rozet': (1040270, '1.4.2'), 'Benzer': (1050370, '1.5.3'), 'Etiket': (1040170, '1.4.1'), 'Bot': (1180370, '1.18.3'), 'Backlink': (1020270, '1.2.2'), 'Dil': (1020370, '1.2.3'), 'Asistan': (1090770, '1.9.7'), 'Baglanti': (1030470, '1.3.4')}
DENET = {'tbYildizVeren': ' validation_class="TekBilgin\\Tema\\Uye" validation_method="ayarDenetle"'}
for a, e in E.items():
    y = f'{K}/TekBilgin/{a}/'; no, ys = SURUM.get(a, (1030070, '1.3.0')); surum = f'version_id="{no}" version_string="{ys}"'; os.makedirs(y + '_data', exist_ok=True)
    if a in LISANS:
        yaz_lisans(a)
        e.setdefault('ayar', [])
        if not any(o[0] == 'tbLisans' + a for o in e['ayar']):
            e['ayar'].append(('tbLisans' + a, 'textbox', 'string', '', '', 'Lisans anahtarı', 'Bu ürün için size verilen, alan adınıza özel anahtardır. Boşsa ya da yanlışsa eklentinin özellikleri kapalı kalır. Yardım için satıcınıza yazın.'))
    json.dump(dict(legacy_addon_id='', title=e['ad'], description=e['ac'], version_id=no, version_string=ys, dev='Tek Bilgin', dev_url='https://www.tkbilgin.com/', faq_url='', support_url='https://www.tkbilgin.com/forum/', extra_urls=[['Tek Bilgin', 'https://www.tkbilgin.com/']], require={'XF': [2030000, 'XenForo 2.3.0+'], 'php': ['8.0.0', 'PHP 8.0+'], **({'TekBilgin/Tema': [1030070, 'Tek Tema 1.3.0+']} if a in ('Benzer', 'Onek') else {'TekBilgin/Onek': [1040070, 'Tek Ön Ek 1.4.0+']} if a == 'Destek' else {})}, icon='simge.png'), open(y + 'addon.json', 'w'), ensure_ascii=False, indent=4)
    def veri(ad, l):
        # Liste boşaldıysa dosya boş yazılır; eskisi kalırsa kaldırılan öğeler forumda durur
        if l or os.path.exists(f'{y}_data/{ad}.xml'): open(f'{y}_data/{ad}.xml', 'w').write(f'<?xml version="1.0" encoding="utf-8"?>\n<{ad}>\n' + '\n'.join(l) + f'\n</{ad}>\n')
    veri('templates', [f'  <template type="public" title="{s.removesuffix(".html")}" {surum}>{cd(sab(s))}</template>' for s in e.get('sab', [])] + [f'  <template type="admin" title="{s.removesuffix(".html")}" {surum}>{cd(sab("admin/" + s))}</template>' for s in e.get('asab', [])])
    veri('template_modifications', [f'  <modification type="{d.get("tip", "public")}" template="{d["t"]}" modification_key="{d["k"]}" description="[{e["ad"]}]" execution_order="{d["no"]}" enabled="1" action="{d["is_"]}">\n    <find>{cd(d["bul"])}</find>\n    <replace>{cd(d["yeni"])}</replace>\n  </modification>' for d in e.get('deg', [])])
    if 'dinle' in e or 'dinle2' in e: veri('code_event_listeners', ([f'  <listener event_id="templater_setup" execute_order="10" callback_class="{S % a}" callback_method="{e["dinle"]}" active="1"/>'] if 'dinle' in e else []) + [f'  <listener event_id="{x}" execute_order="10" callback_class="{S % a}" callback_method="{m}" hint="{h}" active="1"/>' for x, m, h in e.get('dinle2', [])])
    veri('class_extensions', [f'  <extension from_class="{x}" to_class="{z}" execute_order="10" active="1"/>' for x, z in e.get('uz', [])])
    if 'cron' in e: i, c, m, dk = e['cron']; veri('cron', [f'  <entry entry_id="{i}" cron_class="{c}" cron_method="{m}" active="1">' + cd('{"day_type":"dom","dom":[-1],"hours":[-1],"minutes":%s}' % json.dumps(dk if isinstance(dk, list) else [dk], separators=(',', ':'))) + '</entry>'])
    veri('bb_codes', [f'  <bb_code bb_code_id="{i}" bb_code_mode="replace" has_option="no" trim_lines_after="1" plain_children="0" disable_smilies="0" disable_nl2br="0" disable_autolink="0" allow_empty="0" allow_signature="0" active="1">\n    <replace_html>{cd(h)}</replace_html>\n    <replace_html_email>{cd(m)}</replace_html_email>\n    <replace_text>{cd(t)}</replace_text>\n  </bb_code>' for i, h, m, t in e.get('bb', [])])
    soz = dict(e.get('soz', {}))
    if LUC: open(f'{K}/ikon/{a}.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="7" fill="{e["renk"][1]}"/><path d="M0 40h48v1a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7z" fill="#f39a16"/><g transform="translate(11.500 8) scale(1.040)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{simge(e["renk"][0])}</g></svg>')
    # Kural: logosuz eklenti paketlenmez
    if LUC and not os.path.exists(y + 'simge.png'): __import__('subprocess').run(['node', K + '/logo.js'], check=True)
    if not os.path.exists(y + 'simge.png'): raise SystemExit(f'LOGO YOK: {a} (node logo.js)')
    if 'oz' in e:
        x = lambda v: escape(str(v), {'"': '&quot;'})
        gad = 'Tek Bilgin: ' + OZ_AD[a][1]
        soz['style_prop_group.tb' + a] = gad; soz['style_prop_group_desc.tb' + a] = e['ac']
        for i, _, _, ad, ac, *_ in e['oz']: soz['style_prop.' + i] = ad; soz['style_prop_desc.' + i] = ac
        for i, ad in OZ_AD[a][0].items(): soz['style_prop_vgroup.' + i] = ad
        renk = lambda d: d if isinstance(d, dict) else {'default': d}
        veri('style_property_groups', [f'  <style_property_group group_name="tb{a}" title="{x(gad)}" description="{x(e["ac"])}" display_order="{list(OZ_AD).index(a) + 1}"/>'])
        veri('style_properties', [f'  <style_property property_name="{o[0]}" group_name="tb{a}" title="{x(o[3])}" description="{x(o[4])}" property_type="value" value_type="{o[1]}" has_variations="{int(o[1] == "color")}" value_group="{x(o[5])}" display_order="{(n + 1) * 10}">\n    <value>{cd(json.dumps(renk(o[2]) if o[1] == "color" else o[2], ensure_ascii=False))}</value>' + (f'\n    <value_parameters>{cd(o[6])}</value_parameters>' if len(o) > 6 else '') + '\n  </style_property>' for n, o in enumerate(e['oz'])])
    if e.get('rota'):
        veri('routes', [f'  <route route_type="{t}" route_prefix="{p}" format="{escape(f)}" controller="{c}" context="{x}"/>'.replace(' format=""', '') for t, p, f, c, x in e['rota']])
    if e.get('nav'):
        veri('admin_navigation', [f'  <admin_navigation_entry navigation_id="{i}" parent_navigation_id="{u}" display_order="{n}" link="{l}" icon="{f}" admin_permission_id="{y}" debug_only="0" development_only="0" hide_no_children="0"/>' for i, u, n, l, f, y, _ in e['nav']])
        for i, *_, ad in e['nav']: soz['admin_navigation.' + i] = ad
    if a == 'Tema':
        veri('routes', ['  <route route_type="admin" route_prefix="tb-tema" controller="TekBilgin\\Tema:Tema" context="tbTema"/>', '  <route route_type="public" route_prefix="tb-yildiz" format=":int&lt;user_id,username&gt;/" controller="TekBilgin\\Tema:Yildiz" context="members"/>'])
        veri('admin_navigation', [f'  <admin_navigation_entry navigation_id="{i}" parent_navigation_id="appearance" display_order="{n}" link="{l}" icon="{f}" admin_permission_id="style" debug_only="0" development_only="0" hide_no_children="0"/>' for i, n, l, f in [('tbTema', 10, 'tb-tema', 'fa-palette'), ('tbTemaOnek', 11, 'tb-onek', 'fa-bookmark'), ('tbTemaKutu', 12, 'tb-tema/kutu', 'fa-caret-square-down')]])
    if e.get('ayar'):
        g = 'tb' + a; veri('option_groups', [f'  <group group_id="{g}" icon="{e["simge"]}" display_order="5010" debug_only="0"/>']); soz['option_group.' + g] = e['ad']; soz['option_group_description.' + g] = e['ac']
        veri('options', [f'  <option option_id="{i}" edit_format="{b}" data_type="{t}"{DENET.get(i, "")} advanced="0">\n    <default_value>{d}</default_value>' + (f'\n    <edit_format_params>{p}</edit_format_params>' if p else '') + f'\n    <relation group_id="{g}" display_order="{(n + 1) * 10}"/>\n  </option>' for n, (i, b, t, d, p, _, _) in enumerate(e['ayar'])])
        for i, _, _, _, _, ad, ac in e['ayar']: soz['option.' + i] = ad; soz['option_explain.' + i] = ac
    if 'cron' in e: soz['cron_entry.' + e['cron'][0]] = e['ad'] + (': önden çeviri' if a == 'Dil' else ': saat denetimi' if a in ('Bot', 'Backlink', 'Tarih') else ': konu takibi' if a == 'Destek' else ': fiyat ve yeni cihaz' if a == 'Urun' else ': saatlik sayım')
    veri('phrases', [f'  <phrase title="{k}" {surum}>{cd(v)}</phrase>' for k, v in soz.items()])
    if ZIP:
        os.makedirs(ZIP, exist_ok=True)
        with zipfile.ZipFile(f'{ZIP}/TekBilgin-{a}-{ys}.zip', 'w', zipfile.ZIP_DEFLATED) as z:
            for d, _, f in os.walk(y): [z.write(os.path.join(d, x), 'upload/src/addons/TekBilgin/' + os.path.relpath(os.path.join(d, x), K + '/TekBilgin')) for x in sorted(f)]
            if a == 'Tema': z.write(K + '/../forum-gorunum/kategori.svg', 'upload/js/tekbilgin/bolum.svg'); z.write(K + '/js/uye.svg', 'upload/js/tekbilgin/uye.svg')
            if a == 'Tema': z.write(K + '/js/tb-sw.js', 'upload/tb-sw.js')
            if a == 'Tema': z.write(K + '/veri/ulke4.bin', 'upload/src/addons/TekBilgin/Tema/ulke4.bin'); [z.write(f'{K}/js/cihaz/{x}', f'upload/js/tekbilgin/cihaz/{x}') for x in sorted(os.listdir(K + '/js/cihaz'))]
            if a == 'Kutu': [z.write(f'{K}/js/{x}', f'upload/js/tekbilgin/{x}') for x in ('kutu.svg', 'tek-kutu.js')]
            if a == 'Dil': z.write(K + '/js/tek-dil.js', 'upload/js/tekbilgin/tek-dil.js')
            if a == 'Vitrin': z.write(K + '/js/tek-vitrin.js', 'upload/js/tekbilgin/tek-vitrin.js')
            if a == 'Onek': z.write(K + '/js/onek.svg', 'upload/js/tekbilgin/onek.svg')
            if a == 'Rozet': z.write(K + '/js/rozet.svg', 'upload/js/tekbilgin/rozet.svg')
print('hazır')
