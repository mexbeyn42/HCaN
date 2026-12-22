// Ek profil bilgileri, doğum günü kutlaması, en yeni üye ve yöneticinin canlı takip ekranı.
{
const { $, app, esc } = App, { SB, form, dkYaz } = App.parca;
const ROL = { ogrenci: "Öğrenci", ebeveyn: "Veli", ogretmen: "Öğretmen", yonetici: "Yönetici" };
const KAN = ["A Rh+", "A Rh-", "B Rh+", "B Rh-", "AB Rh+", "AB Rh-", "0 Rh+", "0 Rh-"];
async function rpc(i, v) {
  const { data, error } = await SB.rpc("emir_sosyal", { i, v: v || {} });
  if (!error) return data;
  throw new Error(error.code === "PGRST202" ? "Bu bölüm henüz kurulmadı." : /^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene.");
}
const kurulum = x => esc(x.message) + (App.uye?.rol === "yonetici" && /kurulmadı/.test(x.message) ? " supabase/sosyal.sql dosyasını çalıştır." : "");

// ---- Üyenin baktığı sayfa (yönetici canlı takip ekranında görür)
let bekle, eksik = false;
async function bildir() {
  if (!SB || !App.uye || document.hidden || eksik) return;
  const { error } = await SB.rpc("emir_sosyal", { i: "sayfa", v: { s: location.hash.slice(1) } });
  if (error?.code === "PGRST202") eksik = true;
}
const sonra = () => { clearTimeout(bekle); bekle = setTimeout(bildir, 1500); };
addEventListener("hashchange", sonra); document.addEventListener("visibilitychange", sonra);
setInterval(bildir, 6e4); setTimeout(bildir, 3000);

const SAYFA = { "": "Ana sayfa", ana: "Ana sayfa", deneme: "Deneme sınavları", sozluk: "Sözlük", harita: "Haritalar", sor: "Sor EMİR", yanlislar: "Yanlışlarım", ilerleme: "İlerlemesine bakıyor", profil: "Profil", hesap: "Profil", panel: "Yönetici paneli", iletisim: "İletişim", sohbet: "Mesajlar", cevrim: "Çevrim içi listesi", uyeler: "Üye listesi", tarih: "Tarihte bugün", gorunum: "Ayarlar", canli: "Canlı takip", rehber: "Üyeler listesi" };
function sayfaAdi(h) {
  if (h in SAYFA) return SAYFA[h];
  const d = id => DERS.find(x => x.id === id), [bas, ...kalan] = h.split("-"), son = kalan.join("-");
  if (KONU[h]) return "Konu: " + KONU[h].ad;
  if (d(h)) return d(h).ad + " dersi";
  if (["sohbet", "iletisim"].includes(bas)) return SAYFA[bas];
  if (bas === "profil") return "Bir profile bakıyor";
  if (bas === "uye") return "Üye ayrıntısı";
  const k = KONU[son] || d(son);
  return k ? (/test/i.test(bas) ? "Test: " : /calis|alistir/i.test(bas) ? "Çalışma: " : "") + k.ad : bas === "deneme" ? "Deneme sınavı" : h;
}

let zaman = 0;
const resim = x => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.foto || "") ? `<img class="av" src="${x.foto}" alt="">` : App.kisi.avatar(x.id, x.ad);
async function canli() {
  clearInterval(zaman);
  app.innerHTML = `<div class="w nar"><a class="btn" href="#ana">‹ Ana sayfa</a><h1>Şu an sitede</h1><div id="cl"><p>Yükleniyor...</p></div>${App.uye.rol === "yonetici" ? `<p><a class="btn" href="#panel">Yönetici paneli</a></p>` : ""}</div>`;
  const ciz = async () => {
    const yon = App.uye.rol === "yonetici";
    try {
      const { data, error } = await SB.rpc("emir_canli");
      let j = data;
      if (error) {
        if (error.code !== "PGRST202") throw new Error("Bağlanılamadı. Biraz sonra yeniden dene.");
        if (!yon) throw new Error("Bu bölüm henüz kurulmadı.");
        j = await rpc("canli");
      }
      const el = $("#cl"); if (!el || location.hash !== "#canli") return;
      el.innerHTML = (error ? `<p class="tip">Bu ekranı bütün üyelere açmak için supabase/canli.sql dosyasını çalıştır.</p>` : "") + `<p><b>${j.l.length}</b> üye, <b>${+j.ziyaretci}</b> ziyaretçi.</p>` + (j.l.map(x => {
        const ben = x.id === App.uye.id, git = yon ? "uye-" + x.id : ben ? "profil" : "profil-" + x.id;
        return `<div class="cl uk" style="margin-top:8px"><a href="#${esc(git)}">${resim(x)}<span style="min-width:0">${App.kisi.isim(x.id, x.ad, x.rol)} <small>${ROL[x.rol]}${ben ? " (sen)" : ""}</small><br><b>${esc(sayfaAdi(x.sayfa))}</b><br><small>${j.simdi - x.son < 70 ? "şimdi" : Math.round((j.simdi - x.son) / 60) + " dk önce"}${x.sn == null ? "" : " · sitede toplam " + dkYaz(x.sn)}</small></span></a>${ben ? "" : `<div class="row"><a class="btn pri" href="#sohbet-${esc(x.id)}">Mesaj</a></div>`}</div>`;
      }).join("") || "<p>Şu an kimse yok.</p>") + `<p class="not">Liste 20 saniyede bir yenilenir. Mesaj içerikleri burada görünmez.</p>`;
    } catch (x) { if ($("#cl")) $("#cl").innerHTML = `<p class="tip">${kurulum(x)}</p>`; }
  };
  zaman = setInterval(() => { if (location.hash !== "#canli") clearInterval(zaman); else if (!document.hidden) ciz(); }, 2e4);
  bildir(); ciz();
}

// ---- Profildeki ek bilgiler
const tarihYaz = d => new Date(d + "T12:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
async function profil(el, id, benim) {
  if (!el) return;
  let b; try { b = await rpc("bilgi", { id }); } catch (x) { el.innerHTML = benim || App.uye.rol === "yonetici" ? `<p class="tip">${kurulum(x)}</p>` : ""; return; }
  if (!benim) { el.innerHTML = `<ul class="les"><li><b>Doğum tarihi:</b> ${b.dogum ? tarihYaz(b.dogum) : "-"}</li><li><b>Memleketi:</b> ${esc(b.memleket || "-")}</li><li><b>Kan grubu:</b> ${esc(b.kan || "-")}</li></ul>`; return; }
  el.innerHTML = `<h2>Ek bilgilerim</h2><form id="ef"><label class="al" for="dogum">Doğum tarihim<input id="dogum" name="dogum" type="date" min="1920-01-01" max="${new Date().toISOString().slice(0, 10)}" value="${esc(b.dogum || "")}"></label>
    <label class="al" for="memleket">Memleketim<input id="memleket" name="memleket" maxlength="40" value="${esc(b.memleket || "")}" placeholder="Örneğin: Kayseri"></label>
    <label class="al" for="kan">Kan grubum (istersen)<select id="kan" name="kan"><option value="">Seç</option>${KAN.map(k => `<option ${k === b.kan ? "selected" : ""}>${k}</option>`).join("")}</select></label>
    <label class="al ck" for="kutlama"><input type="checkbox" id="kutlama" name="kutlama" value="1" ${b.kutlama === false ? "" : "checked"}><span>Doğum günümde adım ana sayfada kutlansın (yaşım görünmez).</span></label>
    <p class="not">Bu bilgileri sen, yönetici ve seni takip eden öğretmenin ya da velin görür.</p><button class="pri">Ek bilgileri kaydet</button><div class="fb" aria-live="polite"></div></form>`;
  form(el.querySelector("#ef"), async v => { await rpc("bilgi-yaz", v); return "Kaydedildi."; });
}

// ---- Ana sayfa: tek satır selam, en yeni üye, tıklanabilir çevrim içi kutusu, doğum günü kutlaması
function sigdir() { const h = $("h1.selam"); if (!h) return; h.style.fontSize = ""; let p = parseFloat(getComputedStyle(h).fontSize); while (h.scrollWidth > h.clientWidth && p > 11) h.style.fontSize = (p -= 0.5) + "px"; }
addEventListener("resize", sigdir);
async function anaEk() {
  sigdir();
  const kok = $("#syc"); if (!kok || kok.dataset.s || !App.uye) return; kok.dataset.s = 1;
  const rol = App.uye.rol;
  const kutu = kok.querySelector("#syc2>div");
  if (kutu) { const a = document.createElement("a"); a.href = "#canli"; a.className = "tikla"; a.innerHTML = kutu.innerHTML + " ›"; kutu.replaceWith(a); }
  kok.querySelector("#syt>div").insertAdjacentHTML("afterend", `<div><b class="kisa" id="enyeni">…</b>En yeni üye</div>`);
  let j; try { await document.fonts.ready; sigdir(); j = await rpc("ana"); } catch (x) { if (kok.isConnected) { $("#enyeni").textContent = "-"; if (rol === "yonetici" && /kurulmadı/.test(x.message)) kok.insertAdjacentHTML("beforeend", `<p class="tip">${kurulum(x)}</p>`); } return; }
  if (!kok.isConnected) return;
  $("#enyeni").textContent = j.yeni || "-";
  if (j.dogum.length) {
    const ben = j.dogum.some(x => x.id === App.uye.id);
    app.insertAdjacentHTML("beforeend", `<div class="w"><div class="kutlama"><span aria-hidden="true">🎂 🎈 🎉</span><h2>${ben ? "Doğum günün kutlu olsun!" : "Bugün doğum günü olanlar"}</h2><p>${j.dogum.map(x => `<b><a href="#profil-${esc(x.id)}">${esc(x.ad)}</a></b>`).join(", ")}</p><p>Nice mutlu, sağlıklı yıllara!</p></div></div>`);
  }
}
new MutationObserver(anaEk).observe(app, { childList: true });

App.sosyal = { profil, sayfaAdi };
Object.assign(App.sayfa, { canli });
}
