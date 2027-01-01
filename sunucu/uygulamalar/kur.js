// Uygulama kurma yardımı: cihazı ve tarayıcıyı tanır, o cihaz için en kolay yolu yazar.
// Forum, blog ve /indir/ sayfası bu dosyayı yükler; Bilgin'in içine yama.js ile aynı metin girer.
(function(w){
var K="https://www.tkbilgin.com/indir/",V="?v=9",n=navigator,U=n.userAgent,ICI=/; wv\)|FBAN|FBAV|Instagram|WhatsApp|Line\//.test(U);
var AD={forum:["Forum","TekBilgin-Forum","https://www.tkbilgin.com/forum/?kur=1"],blog:["Blog","TekBilgin","https://www.tkbilgin.com/?kur=1"],bilgin:["Bilgin","Bilgin","https://bilgin.tkbilgin.com/#yukle"]};
/** android, huawei, harmony (apk kurulmayan yeni HarmonyOS), ios, pc */
w.tbCihaz=function(){return /OpenHarmony|ArkWeb/.test(U)&&!/Android/.test(U)?"harmony":/iPhone|iPad|iPod/.test(U)||/Macintosh/.test(U)&&n.maxTouchPoints>1?"ios":/Huawei|HMSCore|HarmonyOS/i.test(U)?"huawei":/Android/.test(U)?"android":"pc"};
function ol(l){return "<ol><li>"+l.join("</li><li>")+"</li></ol>"}
function dug(a,y,d,ik){return '<p><a class="btn'+(ik?"":" pri")+'" href="'+a+'"'+(d?' download="'+d+'"':"")+">"+y+"</a></p>"}
function tarayici(c){
if(c==="huawei"||c==="harmony")return ol(["Tarayıcının menüsüne (⋮ ya da dört nokta) dokun.","<b>Ana ekrana ekle</b>'yi seç.","<b>Ekle</b>'ye dokun."]);
if(/SamsungBrowser/.test(U))return ol(["Alttaki menüye (☰) dokun.","<b>Sayfayı ekle</b>, sonra <b>Ana ekran</b>'ı seç.","<b>Ekle</b>'ye dokun."]);
if(/Firefox/.test(U))return ol(["Menüye (⋮) dokun.","<b>Ana ekrana ekle</b>'yi seç.","<b>Ekle</b>'ye dokun."]);
return ol(["Tarayıcının menüsüne (⋮) dokun.","<b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>'yi seç.","<b>Yükle</b>'ye dokun."])}
function bilgisayar(){var m=/Macintosh/.test(U);
if(/Firefox/.test(U))return "<p>Firefox bilgisayarda siteyi uygulama olarak kurmayı her sürümde sunmuyor. Siteyi Chrome ya da Edge ile açıp kurabilirsin.</p>";
if(m&&/Safari/.test(U)&&!/Chrom|Edg/.test(U))return ol(["Üst menüden <b>Dosya</b>'yı aç.","<b>Dock'a Ekle</b>'yi seç.","<b>Ekle</b>'ye tıkla. Uygulama Dock'ta durur."]);
return ol([/Edg\//.test(U)?"Sağ üstteki menüyü (…) aç, <b>Diğer araçlar</b> altında <b>Uygulamalar</b>'a gel.":"Adres çubuğunun sağındaki kurma simgesine tıkla. Görünmüyorsa sağ üstteki menüyü (⋮) aç.",/Edg\//.test(U)?"<b>Bu siteyi uygulama olarak yükle</b>'yi seç.":"Menüde <b>Yayınla, kaydet ve paylaş</b> altında <b>Sayfayı uygulama olarak yükle</b>'yi seç.","<b>Yükle</b>'ye tıkla. Simge masaüstüne gelir."])}
/** app: forum, blog, bilgin. c: cihaz. o.kur: tarayıcının kendi kurma penceresi hazır. o.uzak: başka bir sayfadayız, önce site açılmalı. */
w.tbKurHtml=function(app,c,o){var a=AD[app],s="";c=c||w.tbCihaz();o=o||{};
var ben=c===w.tbCihaz(),git=o.uzak&&ben?dug(a[2],a[0]+" sayfasını aç ve kur","",1):"";
if(o.kur)s+='<p><button type="button" class="pri" data-tbkur>Hemen kur</button></p>';
if(ICI&&ben)s+='<p class="tip">Bu sayfa başka bir uygulamanın içinde açılmış. Önce menüden “Tarayıcıda aç”ı seç.</p>';
if(c==="android"||c==="huawei"){
var ad=ol(["İnen dosyaya dokun.","Telefon sorarsa “bu kaynaktan yüklemeye izin ver”i aç.","<b>Yükle</b>'ye dokun."]),chr=c==="android";
if(chr)s+="<h3>Google Chrome uygulaması (önerilen)</h3><p>Chrome'daki oturumun ve kayıtlı şifrelerin burada da geçerlidir. "+(app==="bilgin"?"Bildirimler":"Reklamlar ve bildirimler")+" sitedeki gibi çalışır. Telefonda Chrome yüklü olmalı.</p>"+dug(K+a[1]+".apk"+V,a[0]+" uygulamasını indir",a[0]+".apk")+ad;
s+="<h3>Bağımsız uygulama</h3><p>"+(chr?"Telefonunda Chrome yoksa bunu kur. Android 7 ve üstünde çalışır.":"Google hizmeti istemez, Huawei telefonlarda da çalışır.")+"</p>"+dug(K+a[1]+"-Bagimsiz.apk"+V,a[0]+(chr?" (bağımsız) indir":" uygulamasını indir"),a[0]+(chr?"-Bagimsiz":"")+".apk",chr)+(chr?"":ad);
s+="<h3>Dosya indirmeden</h3>"+git+tarayici(c)}
else if(c==="harmony")s+="<h3>Ana ekrana ekle</h3>"+git+tarayici(c);
else if(c==="ios")s+="<h3>Ana ekrana ekle</h3>"+git+ol(["Safari'de <b>Paylaş</b> düğmesine dokun (kare içinde yukarı ok). Chrome ve Edge'de de aynı düğme vardır.","<b>Ana Ekrana Ekle</b>'yi seç.","<b>Ekle</b>'ye dokun."])
+"<h3>Profil ile</h3>"+dug(K+a[1]+".mobileconfig"+V,a[0]+" profilini indir","",1)+ol(["Safari'de açıp <b>İzin Ver</b> de.","<b>Ayarlar</b>'da en üstte çıkan <b>Profil İndirildi</b>'ye dokun.","<b>Yükle</b> de. Simge ana ekrana gelir."]);
else s+="<h3>Windows, Mac, Linux ve Chromebook</h3>"+git+bilgisayar();
return s};
w.tbKurStil=".tbkur h3{font-size:18px;line-height:1.3;margin:18px 0 4px;padding:0;color:inherit;background:none;border:0}.tbkur p{margin:0 0 10px}.tbkur ol{margin:0 0 10px;padding-left:24px;list-style:decimal}.tbkur li{margin:3px 0}.tbkur .btn,.tbkur .pri{display:block;box-sizing:border-box;width:100%;min-height:50px;padding:13px 14px;border-radius:10px;border:2px solid #1769aa;background:none;color:inherit;font:600 17px/1.3 system-ui,sans-serif;text-align:center;text-decoration:none;cursor:pointer}.tbkur .pri{background:#1769aa;color:#fff}.tbkur .btn:focus-visible,.tbkur .pri:focus-visible{outline:3px solid #f39c12;outline-offset:2px}.tbkur .tip{padding:10px 14px;border-radius:10px;background:#f39c1233}";
/** Forum ve blogda açılan pencere */
w.tbKurAc=function(app,e){var d=document,o=d.createElement("div"),h=d.documentElement,k=h.getAttribute("data-theme")==="dark"||h.getAttribute("data-color-scheme")==="dark",on=d.activeElement;if(d.getElementById("tbKurP"))return;
o.id="tbKurP";o.innerHTML="<style>"+w.tbKurStil+"#tbKurP{position:fixed;top:0;right:0;bottom:0;left:0;z-index:100000;background:#000a;display:flex;align-items:flex-end;justify-content:center;font:16px/1.5 system-ui,sans-serif}#tbKurP>div{box-sizing:border-box;width:100%;max-width:560px;max-height:88vh;overflow:auto;padding:16px 20px 24px;border-radius:18px 18px 0 0;background:#fff;color:#1c2430}#tbKurP.koyu>div{background:#212429;color:#eef1f5}#tbKurP h2{margin:0;font-size:21px;color:inherit}#tbKurP header{display:flex;align-items:center;gap:12px;margin:0;padding:0;background:none}#tbKurP header img{width:48px;height:48px;border-radius:11px}#tbKurP header button{margin-left:auto;width:44px;height:44px;border:0;background:none;color:inherit;font-size:22px;cursor:pointer}#tbKurP a.tum{color:inherit;text-decoration:underline}@media(min-width:700px){#tbKurP{align-items:center}#tbKurP>div{border-radius:18px}}</style><div class=\"tbkur\" role=\"dialog\" aria-modal=\"true\" aria-label=\"Uygulamayı kur\"><header><img src=\"/indir/ikon/"+app+"-192.png?v=3\" alt=\"\"><h2>"+AD[app][0]+" uygulamasını kur</h2><button type=\"button\" data-kapat aria-label=\"Kapat\">✕</button></header>"+w.tbKurHtml(app,"",{kur:!!e})+'<p><a class="tum" href="/indir/?tum=1">Bütün uygulamalar ve cihazlar</a></p></div>';
if(k)o.className="koyu";function kapat(){o.remove();d.removeEventListener("keydown",tus);on&&on.focus&&on.focus()}function tus(x){x.key==="Escape"&&kapat()}
o.addEventListener("click",function(x){var t=x.target;if(t===o||t.closest("[data-kapat]"))return kapat();if(t.closest("[data-tbkur]")&&e){e.prompt();e.userChoice.then(function(){w.tbKur=null;kapat()})}});
d.addEventListener("keydown",tus);d.body.appendChild(o);o.querySelector("[data-kapat]").focus()};
})(window);
