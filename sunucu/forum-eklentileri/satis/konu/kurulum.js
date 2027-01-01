// Ortak kurulum rehberi resmi (1200x700). Kullanım: node kurulum.js <çıktı.png>
const {chromium}=require('playwright'),fs=require('fs'),F=__dirname+'/../../TekBilgin/Bot/varlik/';
const font=[['Outfit_500Medium','400 600'],['Outfit_700Bold','700 900']].map(([a,w])=>`@font-face{font-family:Outfit;font-weight:${w};src:url(data:font/ttf;base64,${fs.readFileSync(F+a+'.ttf').toString('base64')})}`).join('');
const dos=(ad,c)=>`<div class="ds"><i style="background:${c}">${ad.endsWith('txt')?'TXT':'ZIP'}</i>${ad}</div>`;
const pen=(b,ic)=>`<div class="pb"><u></u><u></u><u></u><span>${b}</span></div><div class="pi">${ic}</div>`;
const S=[
['Zip’i açın','İndirdiğiniz paketin içinden iki dosya çıkar.',pen('İndirilenler',dos('TekBilgin-….zip','#1f6feb')+dos('KURULUM.txt','#64748b'))],
['Yedek alın','Forumun ve veritabanının yedeğini alın.',pen('Yedek','<div class="sr"><b>Forum dosyaları</b><em>✓</em></div><div class="sr"><b>Veritabanı</b><em>✓</em></div>')],
['Eklentiler’i açın','Yönetim panelinde “Arşivden kur/güncelle”ye basın.',pen('Yönetim paneli › Eklentiler','<div class="dg">Arşivden kur/güncelle</div><div class="cz"></div><div class="cz k"></div>')],
['Kurun','İçteki TekBilgin zip’ini seçip kurun.',pen('Arşivden kur',dos('TekBilgin-….zip','#1f6feb')+'<div class="dg y">Kur</div>')],
['Anahtarı girin','Kurulum › Seçenekler’de eklentinin adını açıp yapıştırın.',pen('Seçenekler','<div class="et">Lisans anahtarı</div><div class="kt">••••••••••••••••••</div><div class="dg y">Kaydet</div>')],
['Kullanmaya başlayın','Ayarları yapın, özellikler hemen açılır.',pen('forumunuz.com','<div class="tm">✓</div><div class="et o">Lisans geçerli</div>')]];
const css=font+`*{box-sizing:border-box;margin:0}body{width:1200px;height:700px;overflow:hidden;font-family:Outfit;color:#fff;background:radial-gradient(900px 600px at 90% 0,#1d4ed866,transparent),radial-gradient(700px 500px at 0 100%,#0ea5e944,transparent),#0d1526;padding:32px 44px}
h1{font-size:42px;font-weight:800;line-height:1.1}h1+p{font-size:20px;color:#b8c4da;margin-top:4px}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:20px}.s{background:#ffffff12;border:1px solid #ffffff26;border-radius:18px;padding:14px;height:252px}
.w{height:134px;background:#f4f6fa;border-radius:11px;overflow:hidden;color:#1b2433}.pb{height:26px;background:#dfe5ee;display:flex;align-items:center;gap:5px;padding:0 10px;font-size:13px}.pb u{width:8px;height:8px;border-radius:9px;background:#a9b4c5}.pb span{margin-left:6px}
.pi{padding:9px 12px;display:flex;flex-direction:column;gap:7px;height:108px;justify-content:center}.ds{display:flex;align-items:center;gap:9px;font-size:16px;font-weight:700}.ds i{font-style:normal;font-size:12px;color:#fff;border-radius:6px;padding:6px 7px}
.sr{display:flex;justify-content:space-between;background:#fff;border:1px solid #d5dce7;border-radius:8px;padding:6px 11px;font-size:16px}.sr em{color:#15803d;font-style:normal;font-weight:800}
.dg{align-self:flex-start;background:#1f6feb;color:#fff;font-size:15px;font-weight:700;border-radius:8px;padding:6px 14px}.dg.y{background:#c2410c}.cz{height:9px;border-radius:9px;background:#d5dce7}.cz.k{width:65%}
.et{font-size:14px;font-weight:700}.kt{background:#fff;border:2px solid #1f6feb;border-radius:8px;padding:2px 10px;font-size:16px;letter-spacing:1px}.tm{align-self:center;width:52px;height:52px;border-radius:50%;background:#15803d;color:#fff;font-size:30px;font-weight:800;display:grid;place-items:center}.o{text-align:center;font-size:16px}
.b{display:flex;align-items:center;gap:9px;font-size:21px;font-weight:800;margin-top:11px}.b i{font-style:normal;background:#f97316;border-radius:50%;width:28px;height:28px;display:grid;place-items:center;font-size:17px}.a{font-size:16px;line-height:1.3;color:#c9d3e6;margin-top:5px}
.f{display:flex;justify-content:space-between;font-size:16px;color:#b8c4da;margin-top:15px}`;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:700},deviceScaleFactor:2});
await p.setContent(`<meta charset=utf8><style>${css}</style><h1>6 adımda kurulum</h1><p>Bütün Tek eklentilerinde aynı. Ekranlar temsilîdir.</p><div class="g">${S.map(([t,a,w],i)=>`<div class="s"><div class="w">${w}</div><div class="b"><i>${i+1}</i>${t}</div><div class="a">${a}</div></div>`).join('')}</div><div class="f"><span>Tek Tema ve Tek Kalkan’ın ek adımı KURULUM.txt dosyasındadır.</span><b>www.tkbilgin.com</b></div>`);
await p.evaluate(()=>document.fonts.ready);console.log('taşan',await p.evaluate(()=>[...document.querySelectorAll('.s,.pi,body')].filter(e=>e.scrollHeight>e.clientHeight+1).length));
await p.screenshot({path:process.argv[2]});await b.close()})();
