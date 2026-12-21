// Profil, grup renkleri ve yönetici paneli.
{
const { $, app, esc } = App, { SB, form, dkYaz } = App.parca;
const ROL = { ogrenci: "Öğrenci", ebeveyn: "Veli", ogretmen: "Öğretmen", yonetici: "Yönetici" };
let profiller = {}, kimin = null;
async function rpc(fn, i, v) {
  const { data, error } = await SB.rpc(fn, { i, v: v || {} });
  if (!error) return data;
  throw new Error(error.code === "PGRST202" ? "Bu bölüm henüz kurulmadı." : /^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene.");
}
const resimMi = f => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f || "");
const avatar = (id, ad, b = "") => { const f = profiller[id]?.foto; return resimMi(f) ? `<img class="av ${b}" src="${f}" alt="">` : `<span class="av ${b}" aria-hidden="true">${esc((ad || "?").trim().charAt(0).toLocaleUpperCase("tr"))}</span>`; };
/** Grubun renginde takma ad (yoksa ad). Yöneticide asıl ad da yanında yazar. */
const isim = (id, ad, rol) => { const n = profiller[id]?.nick, y = App.uye?.rol === "yonetici"; return `<span class="nk nk-${ROL[rol] ? rol : "ogrenci"}">${esc(n || ad)}</span>${n && y && n !== ad ? ` <small>(${esc(ad)})</small>` : ""}`; };
async function yukle() {
  if (!SB || !App.uye) return;
  try { const j = await rpc("emir_profil", "hepsi"); profiller = Object.fromEntries(j.l.map(p => [p.id, p])); ust(); } catch {}
}
// Üst şeritte kendi resmin ve takma adın
function ust() {
  $("#ben")?.remove(); const u = App.uye; if (!u) return;
  $("#menu").insertAdjacentHTML("beforebegin", `<a id="ben" href="#profil">${avatar(u.id, u.ad)}<span>${isim(u.id, u.ad.split(" ")[0], u.rol)}<small>${ROL[u.rol]}</small></span></a>`);
}

// Seçilen resmi ortadan kare kırpıp küçültür.
async function kare(dosya) {
  const img = new Image(), url = URL.createObjectURL(dosya);
  try { img.src = url; await img.decode(); } catch { throw new Error("Bu dosya açılamadı. Bir fotoğraf seç."); } finally { URL.revokeObjectURL(url); }
  const c = document.createElement("canvas"), k = Math.min(img.naturalWidth, img.naturalHeight); c.width = c.height = 256;
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256);
  g.drawImage(img, (img.naturalWidth - k) / 2, (img.naturalHeight - k) / 2, k, k, 0, 0, 256, 256);
  for (const q of [0.82, 0.65, 0.5, 0.35]) { const d = c.toDataURL("image/jpeg", q); if (d.length < 85000) return d; }
  throw new Error("Resim çok büyük.");
}

async function profil(id) {
  const benim = !id || id === App.uye.id;
  app.innerHTML = `<div class="w nar"><h1>${benim ? "Profilim" : "Profil"}</h1><div id="pr"><p>Yükleniyor...</p></div></div>`;
  let p; try { p = await rpc("emir_profil", "al", { id }); } catch (x) { if ($("#pr")) $("#pr").textContent = x.message; return; }
  if (!$("#pr")) return;
  profiller[p.id] = { nick: p.nick, foto: p.foto, rol: p.rol };
  const bilgi = [["Sınıf / şube", p.sube], ["En sevdiği ders", p.ders], ["Hedefi", p.hedef], ["Hakkında", p.hakkinda]];
  $("#pr").innerHTML = `<div class="pk"><div id="pa">${avatar(p.id, p.ad, "buyuk")}</div><div><h2 style="margin:0">${isim(p.id, p.ad, p.rol)}</h2><p style="margin:4px 0">${ROL[p.rol]}</p></div></div>` +
    (!benim ? `<ul class="les">${bilgi.map(([a, v]) => `<li><b>${a}:</b> ${esc(v || "-")}</li>`).join("")}</ul><div class="row"><a class="btn" href="#uye-${esc(p.id)}">Çalışmalarını gör</a>${App.uye.rol === "yonetici" ? `<a class="btn" href="#iletisim-${esc(p.id)}">Mesaj yaz</a><button class="teh" id="tm">Profili temizle</button>` : ""}</div>`
      : `<form id="pf"><label class="al" for="rs">Profil resmi (kare olarak kırpılır)<input id="rs" type="file" accept="image/*"></label><div class="row"><button type="button" id="rk" ${p.foto ? "" : "hidden"}>Resmi kaldır</button></div>
      <label class="al" for="nick">Takma ad<input id="nick" name="nick" maxlength="20" value="${esc(p.nick)}" autocomplete="off"></label>
      <label class="al" for="sube">Sınıf / şube<input id="sube" name="sube" maxlength="10" value="${esc(p.sube)}" placeholder="4-A"></label>
      <label class="al" for="ders">En sevdiğim ders<select id="ders" name="ders"><option value="">Seç</option>${DERS.map(d => `<option ${d.ad === p.ders ? "selected" : ""}>${d.ad}</option>`).join("")}</select></label>
      <label class="al" for="hedef">Hedefim<input id="hedef" name="hedef" maxlength="120" value="${esc(p.hedef)}"></label>
      <label class="al" for="hakkinda">Hakkımda<textarea id="hakkinda" name="hakkinda" maxlength="300" rows="3">${esc(p.hakkinda)}</textarea><small>Adres, telefon ve okul adı yazma. Profilini sen, yönetici ve seni takip eden öğretmenin ya da velin görür.</small></label>
      <button class="pri">Profili kaydet</button><div class="fb" aria-live="polite"></div></form><p><a href="#hesap">Hesap ayarları (şifre, görünüm, çıkış)</a></p>`);
  if (!benim) { if ($("#tm")) $("#tm").onclick = async e => { e.target.disabled = true; try { await rpc("emir_profil", "temizle", { id: p.id }); delete profiller[p.id]; profil(id); } catch (x) { e.target.textContent = x.message; } }; return; }
  let foto = p.foto || "";
  const goster = () => { profiller[p.id] = { ...profiller[p.id], foto }; $("#pa").innerHTML = avatar(p.id, p.ad, "buyuk"); $("#rk").hidden = !foto; };
  $("#rs").onchange = async e => { const m = $("#pf .fb"); try { if (e.target.files[0]) { foto = await kare(e.target.files[0]); goster(); m.className = "fb g"; m.textContent = "Resim hazır. Kaydetmeyi unutma."; } } catch (x) { m.className = "fb b"; m.textContent = x.message; } };
  $("#rk").onclick = () => { foto = ""; goster(); };
  form($("#pf"), async v => { await rpc("emir_profil", "kaydet", { ...v, foto }); await yukle(); return "Profilin kaydedildi."; });
}

// ---- Bağlantı: yönetici isimle arayıp anne, baba ya da öğretmeni öğrenciye bağlar.
const duz = s => String(s).toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, c => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" })[c]).trim();
const YAKIN = ["Anne", "Baba", "Öğretmen", "Diğer yakını"];
async function bagKutu(el, u) {
  const ogr = u.rol === "ogrenci"; // öğrenci sayfasında büyük aranır, büyük sayfasında öğrenci
  el.innerHTML = `<h2>${ogr ? "Anne, baba veya öğretmen bağla" : "Öğrenci bağla"}</h2><div id="bl"><p>Yükleniyor...</p></div>
  <label class="al" for="ba">${ogr ? "Kişinin adını yazmaya başla" : "Öğrencinin adını yazmaya başla"}<input id="ba" type="search" autocomplete="off" placeholder="Örneğin: Can Navruz"></label><div id="bs"></div><div id="bc"></div><p class="fb" aria-live="polite" id="bm"></p>`;
  let L = [], baglar = [];
  const mesaj = (m, h) => { const f = el.querySelector("#bm"); f.className = "fb " + (h ? "b" : "g"); f.textContent = m; };
  const yukle2 = async () => {
    baglar = (await rpc("emir_bag", "liste", { id: u.id })).l;
    el.querySelector("#bl").innerHTML = baglar.map((b, i) => { const id = ogr ? b.takipci : b.ogrenci; return `<div class="cl row" style="margin-top:0">${avatar(id, ogr ? b.tad : b.oad)}<span style="flex:1"><a href="#uye-${esc(id)}">${isim(id, ogr ? b.tad : b.oad, ogr ? b.trol : "ogrenci")}</a><br><small>${esc(b.iliski || (ogr ? ROL[b.trol] : "Bağlantı"))}</small></span><button data-k="${i}">Bağı kaldır</button></div>`; }).join("") || "<p>Henüz bağlantı yok.</p>";
  };
  try { L = (await rpc("emir", "uyeler")).l.filter(x => x.id !== u.id); await yukle2(); }
  catch (x) { el.querySelector("#bl").innerHTML = `<p class="tip">${esc(x.message)}${/kurulmadı/.test(x.message) ? " supabase/bag.sql dosyasını çalıştır." : ""}</p>`; return; }
  el.querySelector("#bl").onclick = async e => { const b = e.target.closest("[data-k]"); if (!b) return; b.disabled = true; const x = baglar[b.dataset.k]; try { await rpc("emir_bag", "kaldir", { takipci: x.takipci, ogrenci: x.ogrenci }); await yukle2(); mesaj("Bağ kaldırıldı."); } catch (y) { mesaj(y.message, 1); b.disabled = false; } };
  el.querySelector("#ba").oninput = e => {
    const q = duz(e.target.value).split(/\s+/).filter(Boolean); el.querySelector("#bc").innerHTML = ""; mesaj("");
    const S = q.join("").length < 2 ? [] : L.filter(x => (ogr ? x.rol !== "ogrenci" : x.rol === "ogrenci") && q.every(k => duz(x.ad + " " + (profiller[x.id]?.nick || "")).includes(k))).slice(0, 8);
    el.querySelector("#bs").innerHTML = S.map(x => `<button type="button" class="cl row" style="width:100%;margin-top:6px;text-align:left" data-s="${esc(x.id)}">${avatar(x.id, x.ad)}<span style="flex:1">${isim(x.id, x.ad, x.rol)}<br><small>${ROL[x.rol]}, ${esc(x.kad)}${x.durum === "etkin" ? "" : ", onaylı değil"}</small></span></button>`).join("") || (q.join("").length < 2 ? "" : `<p>Bu adda ${ogr ? "veli, öğretmen ya da yönetici" : "öğrenci"} üye yok. Kişi üye değilse önce kayıt olmalı; öğrenci olarak kayıt olduysa üyelik türünü değiştir.</p>`);
  };
  el.querySelector("#bs").onclick = e => {
    const b = e.target.closest("[data-s]"); if (!b) return; const x = L.find(x => x.id === b.dataset.s), buyuk = ogr ? x : u;
    el.querySelector("#bs").innerHTML = "";
    el.querySelector("#bc").innerHTML = `<div class="cl"><p><b>${esc(x.ad)}</b> seçildi. ${esc(buyuk.ad)} bu öğrencinin nesi?</p><div class="row">${YAKIN.map(a => `<button type="button" data-y="${a}" aria-pressed="${a === "Öğretmen" && buyuk.rol === "ogretmen"}">${a}</button>`).join("")}</div></div>`;
    el.querySelector("#bc").onclick = async e => {
      const d = e.target.closest("[data-y]"); if (!d) return; d.disabled = true;
      try { await rpc("emir_bag", "ekle", { takipci: buyuk.id, ogrenci: ogr ? u.id : x.id, iliski: d.dataset.y }); el.querySelector("#bc").innerHTML = ""; el.querySelector("#ba").value = ""; await yukle2(); mesaj(`${x.ad} bağlandı (${d.dataset.y}).`); }
      catch (y) { mesaj(y.message, 1); d.disabled = false; }
    };
  };
}

// ---- Yönetici paneli
const tarih = z => new Date(z * 1e3).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const kutu = l => `<div class="say">${l.map(([a, b]) => `<div><b>${b}</b>${a}</div>`).join("")}</div>`;
async function panel() {
  app.innerHTML = `<div class="w"><h1>Yönetici paneli</h1><div id="yp"><p>Yükleniyor...</p></div></div>`;
  let u, j = null, hata = "";
  try { u = await rpc("emir", "uyeler"); } catch (x) { if ($("#yp")) $("#yp").textContent = x.message; return; }
  try { await yukle(); j = await rpc("emir_profil", "panel"); } catch (x) { hata = x.message; }
  if (!$("#yp")) return;
  const L = u.l, acik = L.filter(x => u.simdi - x.son < 150), say = f => L.filter(f).length, top = k => L.reduce((n, x) => n + +x[k], 0);
  const sira = (k, yaz) => L.filter(x => x.rol === "ogrenci" && +x[k]).sort((a, b) => b[k] - a[k]).slice(0, 10).map(x => `<li><a href="#uye-${esc(x.id)}">${isim(x.id, x.ad, x.rol)}</a>: <b>${yaz(x[k])}</b></li>`).join("") || "<li>Henüz veri yok.</li>";
  const bek = L.filter(x => x.durum === "bekliyor"), T = Object.values(KONU), enc = j ? Math.max(1, ...j.gunler.map(g => +g.sn)) : 1;
  const sozSay = Object.values(SOZLUK).reduce((n, t) => n + t.trim().split("\n").length, 0);
  $("#yp").innerHTML = (hata ? `<p class="tip">${esc(hata)} Ayrıntılı bölümler için supabase/profil.sql dosyasını çalıştır.</p>` : "") +
    `<div class="row"><a class="btn pri" href="#uyeler">Üyeleri yönet</a><a class="btn" href="#iletisim">Mesajlar${j && +j.mesaj ? ` <b class="rozet">${+j.mesaj}</b>` : ""}</a><a class="btn" href="#cevrim">Çevrim içi</a><button id="csv">Üye listesini indir</button><button id="yn">Yenile</button></div>
    <h2>Üyeler</h2>${kutu([["Toplam", L.length], ["Çevrim içi", acik.length], ["Onay bekleyen", bek.length], ["Askıda", say(x => x.durum === "askida")], ...Object.entries(ROL).map(([k, a]) => [a, say(x => x.rol === k)])])}
    <h2>Çalışmalar (toplam)</h2>${kutu([["Çalışma", dkYaz(top("sn"))], ["Bugün", dkYaz(top("bugun"))], ["Ders dinleme", dkYaz(top("dinle"))], ["Cevaplanan soru", top("cevap")], ["Çözülen test", top("test")], ["Başarı", top("soru") ? "%" + Math.round(top("dogru") / top("soru") * 100) : "-"]])}
    <h2>Onay bekleyenler</h2>${bek.map(x => `<div class="cl row" style="margin-top:0"><span style="flex:1">${isim(x.id, x.ad, x.rol)}<br><small>${esc(x.kad)}, ${ROL[x.rol]}</small></span><a class="btn" href="#uye-${esc(x.id)}">İncele</a><button class="pri" data-on="${esc(x.id)}">Onayla</button></div>`).join("") || "<p>Bekleyen üyelik yok.</p>"}
    <h2>Şu an çevrim içi</h2><p>${acik.map(x => `<a href="#uye-${esc(x.id)}">${isim(x.id, x.ad, x.rol)}</a>`).join(", ") || "Kimse yok."}</p>
    ${j ? `<h2>Son 14 gün</h2>${j.gunler.map(g => `<div style="margin:8px 0"><b>${new Date(g.gun + "T12:00").toLocaleDateString("tr-TR", { weekday: "short", day: "numeric", month: "long" })}</b> ${+g.kisi} kişi, ${dkYaz(g.sn)} çalışma, ${dkYaz(g.dinle)} dinleme, ${+g.soru} soru${App.cubuk(g.sn / enc * 100, "#8b0000")}</div>`).join("")}` : ""}
    <h2>En çok çalışanlar</h2><ol class="les">${sira("sn", dkYaz)}</ol><h2>En çok soru çözenler</h2><ol class="les">${sira("cevap", x => +x + " soru")}</ol><h2>En çok ders dinleyenler</h2><ol class="les">${sira("dinle", dkYaz)}</ol>
    ${j ? `<h2>Son testler</h2><ul class="les">${j.testler.map(t => `<li><a href="#uye-${esc(t.id)}">${isim(t.id, t.kisi, t.rol)}</a>: <b>${+t.dogru} / ${+t.soru}</b> ${esc(t.ad)}, ${tarih(t.zaman)}</li>`).join("") || "<li>Henüz test yok.</li>"}</ul>
    <h2>Takip bağlantıları</h2><ul class="les">${j.baglar.map(b => `<li>${esc(b.takipci)} (${ROL[b.trol]}) → ${esc(b.ogrenci)}</li>`).join("") || "<li>Henüz bağlantı yok.</li>"}</ul>
    <h2>Yeni kayıt</h2><p>Şu an <b>${j.kayit ? "açık" : "kapalı"}</b>.</p><button id="ka">${j.kayit ? "Kayıtları kapat" : "Kayıtları aç"}</button>` : ""}
    <h2>Uygulama içeriği</h2>${kutu([["Ders", DERS.length], ["Konu", T.length], ["Soru", T.reduce((n, t) => n + t.s.length, 0)], ["Sözlük maddesi", sozSay]])}
    <h2>Grup renkleri</h2><p>${Object.entries(ROL).map(([k, a]) => `<span class="nk nk-${k}">${a}</span>`).join(" · ")}</p>`;
  $("#yn").onclick = panel;
  if ($("#ka")) $("#ka").onclick = async e => { e.target.disabled = true; try { await rpc("emir", "kayit-ayar", { acik: j.kayit ? 0 : 1 }); panel(); } catch (x) { e.target.textContent = x.message; } };
  app.querySelectorAll("[data-on]").forEach(b => b.onclick = async () => { b.disabled = true; try { const r = await rpc("emir", "onay", { id: b.dataset.on }); await SB.auth.signInWithOtp({ email: r.eposta, options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname } }); panel(); } catch (x) { b.textContent = x.message; } });
  $("#csv").onclick = () => {
    // Formül gibi başlayan hücreler tablo programında çalışmasın.
    const h = s => { s = String(s); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const satir = [["Ad soyad", "E-posta", "Grup", "Durum", "Çalışma (dk)", "Dinleme (dk)", "Cevaplanan soru", "Test", "Doğru", "Testteki soru"], ...L.map(x => [x.ad, x.kad, ROL[x.rol], x.durum, Math.round(x.sn / 60), Math.round(x.dinle / 60), x.cevap, x.test, x.dogru, x.soru])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + satir.map(r => r.map(h).join(";")).join("\r\n")], { type: "text/csv" })); a.download = "emir-uyeler.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}

App.kisi = { avatar, isim, yukle, ust, bagKutu, sifirla: () => { profiller = {}; $("#ben")?.remove(); } };
Object.assign(App.sayfa, { profil: () => profil(), panel: () => App.uye.rol === "yonetici" ? panel() : (location.hash = "") });
const kapi = App.kapi;
App.kapi = h => {
  if (kapi(h)) return true;
  const m = h.match(/^profil-([0-9a-f-]{36})$/); if (m && App.uye) { profil(m[1]); return true; }
  return false;
};
}
