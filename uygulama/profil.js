// Profil, grup renkleri ve yönetici paneli.
{
const { $, app, esc } = App, { SB, form, dkYaz } = App.parca;
const ROL = { ogrenci: "Öğrenci", ebeveyn: "Veli", ogretmen: "Öğretmen", yonetici: "Yönetici" };
let profiller = {}, kimin = null, fotolar = {}, fotoYok = false, fotoZ = 0; const sorulan = new Set(), sira = []; try { fotolar = JSON.parse(localStorage.getItem("bilgin-foto")) || {}; } catch {}
async function rpc(fn, i, v) {
  const { data, error } = await SB.rpc(fn, { i, v: v || {} });
  if (!error) return data;
  throw new Error(error.code === "PGRST202" ? "Bu bölüm henüz kurulmadı." : /^(P0001|PT4)/.test(error.code) ? error.message : "Bağlanılamadı. Biraz sonra yeniden dene.");
}
const resimMi = f => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f || "");
// Rozet ve çevrim içi noktası resimle birlikte çizilir; sonradan eklenip yanıp sönmez.
const nokta = (id, ic) => `<span class="dotw ${App.acikSinif?.(id) || ""}" data-u="${esc(id || "")}">${ic}<i class="nokta"></i>${App.rozetKose?.(id) || ""}</span>`;
const avatar = (id, ad, b = "") => { const f = profiller[id]?.foto ?? fotolar[id]; if (f === undefined || !profiller[id]) fotoIste(id); return nokta(id, resimMi(f) ? `<img class="av ${b}" src="${f}" alt="">` : `<span class="av ${b}" aria-hidden="true">${esc((kisa(id, ad) || "?").charAt(0).toLocaleUpperCase("tr"))}</span>`); };
/** Grubun renginde takma ad (yoksa ad). Yönetici, öğretmen ve velide asıl ad da yanında yazar. */
// Görünen ad: nick, bilinmiyorsa ilk ad.
const kisa = (id, ad, n) => n || profiller[id]?.nick || (id && id === App.uye?.id && App.uye.nick) || String(ad || "").trim().split(/\s+/)[0];
const yalin = (id, ad, rol, n) => `<span data-n="${esc(id || "")}" class="nk nk-${ROL[rol] ? rol : "ogrenci"}">${esc(kisa(id, ad, n))}</span>`;
const isim = (id, ad, rol, n) => { const b = App.uye?.rol, y = b && b !== "ogrenci" && (b === "yonetici" || rol !== "yonetici") && id !== App.uye.id; return `${yalin(id, ad, rol, n)}${y && ad && kisa(id, ad, n) !== ad ? ` <small>(${esc(ad)})</small>` : ""}`; };
async function yukle() {
  if (!SB || !App.uye) return;
  try { const j = await rpc("emir_profil", "hepsi"); profiller = Object.fromEntries(j.l.map(p => [p.id, p]));
    const b = profiller[App.uye?.id]; try { b ? localStorage.setItem("emir-ben", JSON.stringify(b)) : localStorage.removeItem("emir-ben"); } catch {}
    tazele(); ust(); } catch { istenen = null; }
}
// Öteki üyelerin resimleri: ekranda adı geçen ve resmi bilinmeyen üyeler toplanıp bir kerede istenir (supabase/kurulum.sql).
function fotoIste(id) {
  if (!SB || !App.uye || fotoYok || !id || sorulan.has(id)) return; sorulan.add(id); sira.push(id); clearTimeout(fotoZ); fotoZ = setTimeout(fotoAl, 120);
}
async function fotoAl() {
  const kim = App.uye?.id, l = sira.splice(0, 40); if (!kim || !l.length) return; const { data, error } = await SB.rpc("emir_foto", { v: { l } }); if (kim !== App.uye?.id) return;
  if (error) { if (error.code === "PGRST202") fotoYok = true; else l.forEach(x => sorulan.delete(x)); return; }
  let d = false; for (const id of l) { const f = data[id] || ""; if ((fotolar[id] || "") !== f) { d = true; if (f) fotolar[id] = f; else delete fotolar[id]; } } if (d) { tazele(); fotoSakla(); }
  if (sira.length) fotoAl();
}
// Son görülen resimler saklanır ki açılışta önce baş harf çıkmasın.
const fotoSakla = () => { let b = 0; const o = {}; for (const [k, f] of Object.entries(fotolar).reverse()) if ((b += f.length) < 6e5) o[k] = f; try { localStorage.setItem("bilgin-foto", JSON.stringify(o)); } catch {} };
let istenen = null; // profil resimleri bu üye için istendi mi
// Sayfa, resimler sunucudan gelmeden çizilmiş olabilir (yenileme): ekrandaki baş harfler ve adlar güncellenir.
function tazele() {
  document.querySelectorAll(".dotw[data-u]").forEach(w => {
    const f = profiller[w.dataset.u]?.foto ?? fotolar[w.dataset.u], a = w.querySelector(":scope>span.av"); if (!a || !resimMi(f)) return;
    const img = document.createElement("img"); img.className = a.className; img.alt = ""; img.src = f; a.replaceWith(img);
  });
  document.querySelectorAll(".nk[data-n]").forEach(n => { const k = profiller[n.dataset.n]?.nick; if (k && n.textContent !== k) n.textContent = k; });
}
/** Sağ üstteki tek çerçeve: bildirim kutusu, gece / gündüz düğmesi ve profil resmi. */
App.ada = () => { let a = $("#ada"); if (!a) { a = document.createElement("div"); a.id = "ada"; $("#ust nav").append(a); }
  if (!a.querySelector("#kis")) a.insertAdjacentHTML("beforeend", `<button type="button" id="kis" data-kis aria-label="Kişiselleştirme" title="Kişiselleştirme" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.500 0 2-1 2-2 0-1.200-.8-1.500-.8-2.500 0-.9.7-1.500 1.800-1.500h2a4 4 0 0 0 4-4C21 6.500 17 3 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>${[[7.2, 12, "#e5484d"], [9.3, 7.900, "#f5a524"], [14, 7.300, "#30a46c"], [17.300, 10.800, "#3b82f6"]].map(([x, y, c], i) => `<circle cx="${x}" cy="${y}" r="1.700" fill="${c}" style="--i:${i}"/>`).join("")}</svg></button>`);
  // Admin girişi yalnız yöneticide, profil resminin solunda.
  const y = App.uye?.rol === "yonetici", m = a.querySelector("#adm"); if (!y) m?.remove(); else if (!m) a.insertAdjacentHTML("beforeend", `<a id="adm" href="#panel" title="Admin">${simge("kalkan")}<span>Admin</span></a>`); return a; };
// Üst şeritte kendi resmin ve takma adın
function ust() {
  const u = App.uye, eski = $("#ben"); if (!u) return eski?.remove();
  if (!profiller[u.id]) try { const b = JSON.parse(localStorage.getItem("emir-ben")); if (b?.id === u.id) profiller[u.id] = b; } catch {}
  // Açılışta resimler sunucudan bir kez istenir; yoksa yenilemede yalnız baş harf kalır.
  if (istenen !== u.id && SB) { istenen = u.id; yukle(); }
  const t = document.createElement("template");
  t.innerHTML = `<a id="ben" href="#profil">${avatar(u.id, u.ad)}<span>${yalin(u.id, u.ad, u.rol)}<small>${ROL[u.rol]}</small></span></a>`;
  const y = t.content.firstChild;
  // Aynıysa dokunulmaz (yanıp sönmesin); okunmamış rakamı ve rozet korunur.
  if (!eski) return App.ada().append(y);
  const oz = e => { const k = e.cloneNode(true); k.querySelectorAll(".rozet,.nsn").forEach(x => x.remove()); k.querySelectorAll(".dotw").forEach(x => { x.className = "dotw"; }); return k.innerHTML; };
  if (oz(eski) === oz(y)) return;
  const r = eski.querySelector(".rozet"), n = eski.querySelector(".dotw>.nsn"), d = y.querySelector(".dotw"); if (r) y.append(r); if (n && d && !d.querySelector(".nsn")) d.append(n);
  eski.replaceWith(y);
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

// Çalışma özeti ve başarı rozetleri (cihazdaki ilerlemeden)
function basari() {
  const S = App.oku(), t = Object.values(S.t || {}), okunan = t.filter(x => x.o).length, gecen = t.filter(x => x.b >= 60).length, tam = t.filter(x => x.b === 100).length, deneme = (S.d || []).length;
  const notlar = t.filter(x => x.b >= 0).map(x => x.b), ort = notlar.length ? Math.round(notlar.reduce((a, b) => a + b, 0) / notlar.length) : 0;
  return `<div class="ozet"><div><b>${okunan}</b>okunan konu</div><div><b>${gecen}</b>geçilen test</div><div><b>%${ort}</b>test ortalaması</div></div>
  <section class="blok"><h2>Derslere göre</h2><div class="dil">${DERS.map(d => { const y = App.yuzde(S, d); return `${d.ad} · %${y}<div class="bar" style="--c:${d.renk}"><i style="width:${y}%"></i></div>`; }).join("")}</div></section>`;
}

async function profil(id) {
  const benim = !id || id === App.uye.id;
  app.innerHTML = `<div class="w nar"><h1>${benim ? "Profilim" : "Profil"}</h1><div id="pr"><p>Yükleniyor...</p></div>${benim ? `<h2 id="hsb">Hesap ayarları</h2><div id="hs"></div>` : ""}</div>`;
  if (benim) App.parca.hesap($("#hs"));
  let p; try { p = await rpc("emir_profil", "al", { id }); } catch (x) { if (!$("#pr")) return; if (!benim && /yetkin yok/.test(x.message)) App.sohbet.kart($("#pr"), id); else $("#pr").textContent = x.message; return; }
  if (!$("#pr")) return;
  profiller[p.id] = { id: p.id, nick: p.nick, foto: p.foto, rol: p.rol };
  if (benim) { try { localStorage.setItem("emir-ben", JSON.stringify(profiller[p.id])); } catch {} ust(); }
  const bilgi = [["Sınıf / şube", p.sube], ["En sevdiği ders", p.ders], ["Hedefi", p.hedef], ["Hakkında", p.hakkinda]];
  $("#pr").innerHTML = (benim ? `<div class="sek">${[["ozet", "Özet"], ["bilgi", "Bilgilerim"], ["ayar", "Ayarlar"]].map(([k, a], i) => `<button type="button" data-tab="${k}" aria-pressed="${!i}">${a}</button>`).join("")}</div><div id="t-ozet">` : "") + `<div class="pk"><div id="pa">${avatar(p.id, p.ad, "buyuk")}</div><div><h2 style="margin:0">${isim(p.id, p.ad, p.rol)}</h2><p style="margin:4px 0">${ROL[p.rol]}</p></div></div><div id="sr"></div><div id="aile"></div><div id="nsn-yuva"></div>` + (benim ? `${basari()}<div class="row"><a class="btn pri" href="#sohbet">Mesajlarım</a><a class="btn" href="#ilerleme">İlerlemem</a></div></div><div id="t-bilgi" hidden><div class="pk">${avatar(p.id, p.ad, "buyuk")}<div><h2 style="margin:0">${isim(p.id, p.ad, p.rol)}</h2><p style="margin:4px 0">${ROL[p.rol]}</p></div></div><div class="ozet">${[["Nick", p.nick], ["Sınıf", p.sube], ["Sevdiğim ders", p.ders]].map(([a, v]) => `<div><b>${esc(v || "-")}</b>${a}</div>`).join("")}</div>` : "") + `<div id="ekb"></div>` +
    (!benim ? `<ul class="les">${bilgi.map(([a, v]) => `<li><b>${a}:</b> ${esc(v || "-")}</li>`).join("")}</ul><div class="row"><a class="btn pri" href="#sohbet-${esc(p.id)}">Mesaj gönder</a><a class="btn" href="#uye-${esc(p.id)}">Çalışmalarını gör</a>${App.uye.rol === "yonetici" ? `<a class="btn" href="#iletisim-${esc(p.id)}">Mesaj yaz</a><button class="teh" id="tm">Profili temizle</button>` : ""}</div>`
      : `<section class="blok kutu"><h2>Profil bilgilerim</h2><form id="pf"><label class="al" for="rs">Profil resmi (kare olarak kırpılır)<input id="rs" type="file" accept="image/*"></label><div class="row"><button type="button" id="rk" ${p.foto ? "" : "hidden"}>Resmi kaldır</button></div>
      <label class="al" for="nick">Nick (takma ad)<input id="nick" name="nick" minlength="2" maxlength="20" value="${esc(p.nick)}" autocomplete="off"><small>Herkes seni bu adla görür. Giriş yaparken de kullanabilirsin.</small></label>
      <label class="al" for="sube">Sınıf / şube<input id="sube" name="sube" maxlength="10" value="${esc(p.sube)}" placeholder="4-A"></label>
      <label class="al" for="ders">En sevdiğim ders<select id="ders" name="ders"><option value="">Seç</option>${DERS.map(d => `<option ${d.ad === p.ders ? "selected" : ""}>${d.ad}</option>`).join("")}</select></label>
      <label class="al" for="hedef">Hedefim<input id="hedef" name="hedef" maxlength="120" value="${esc(p.hedef)}"></label>
      <label class="al" for="hakkinda">Hakkımda<textarea id="hakkinda" name="hakkinda" maxlength="300" rows="3">${esc(p.hakkinda)}</textarea><small>Adres, telefon ve okul adı yazma. Nick'ini ve resmini mesajlaşmada bütün üyeler görür; diğer ayrıntıları sen, yönetici ve seni takip eden öğretmenin ya da velin görür.</small></label>
      <button class="pri">Profili kaydet</button><div class="fb" aria-live="polite"></div></form></section></div><div id="t-ayar" hidden><div id="bk"></div></div>`);
  sureYaz($("#sr"), p.id);
  // Kendi profilinde ek bilgiler formu, profil formunun altında durur.
  if (benim) {
    $("#t-bilgi").append($("#ekb")); $("#ekb").className = "blok kutu"; $("#t-ayar").append($("#hsb"), $("#hs")); App.sohbet.bildirimKutu($("#bk"));
    const sec = k => { for (const x of ["ozet", "bilgi", "ayar"]) { $("#t-" + x).hidden = x !== k; $(`[data-tab=${x}]`).setAttribute("aria-pressed", x === k); } };
    $(".sek").onclick = e => { const b = e.target.closest("[data-tab]"); if (b) sec(b.dataset.tab); };
    if (location.hash === "#hesap") sec("ayar");
    // Çıkış düğmesi gizli kalmasın: profilin altında, her sekmede görünür.
    const ck = $("#ck");
    if (ck && !$(".cik")) {
      const bolum = ck.closest("details"), eski = ck.parentElement, yeni = document.createElement("div");
      yeni.className = "row cik"; yeni.append(ck); $("#pr").append(yeni); eski.remove();
      if (bolum && bolum.children.length === 1) bolum.remove();
    }
  }
  App.sosyal.profil($("#ekb"), p.id, benim);
  aileYaz($("#aile"), p, benim);
  if (!benim) { if ($("#tm")) $("#tm").onclick = async e => { e.target.disabled = true; try { await rpc("emir_profil", "temizle", { id: p.id }); delete profiller[p.id]; profil(id); } catch (x) { e.target.textContent = x.message; } }; return; }
  let foto = p.foto || "";
  const goster = () => { profiller[p.id] = { ...profiller[p.id], foto }; $("#pa").innerHTML = avatar(p.id, p.ad, "buyuk"); $("#rk").hidden = !foto; };
  $("#rs").onchange = async e => { const m = $("#pf .fb"); try { if (e.target.files[0]) { foto = await kare(e.target.files[0]); goster(); m.className = "fb g"; m.textContent = "Resim hazır. Kaydetmeyi unutma."; } } catch (x) { m.className = "fb b"; m.textContent = x.message; } };
  $("#rk").onclick = () => { foto = ""; goster(); };
  form($("#pf"), async v => { await rpc("emir_profil", "kaydet", { ...v, foto }); await yukle(); { const b = profiller[App.uye.id]?.nick || ""; if (b) { v.nick = $("#nick").value = b; App.uye.nick = b; try { localStorage.setItem("sinif4-uye", JSON.stringify(App.uye)); } catch {} } } app.querySelectorAll("#t-bilgi .ozet b").forEach((x, i) => x.textContent = [v.nick, v.sube, v.ders][i] || "-"); return "Profilin kaydedildi."; });
}

// ---- Profilde bağlı kişiler: öğrencide anne, baba, öğretmen; velide ve öğretmende öğrenciler
async function aileYaz(el, p, benim) {
  if (!el) return;
  const baslik = p.rol === "ogrenci" ? (benim ? "Ailem ve öğretmenim" : "Ailesi ve öğretmeni") : p.rol === "ogretmen" ? (benim ? "Öğrencilerim" : "Öğrencileri") : (benim ? "Çocuğum" : "Bağlı öğrencileri");
  let l;
  try { l = (await rpc("emir_aile", "liste", { id: p.id })).l; }
  catch (x) {
    if (!/kurulmadı/.test(x.message)) { el.innerHTML = ""; return; }
    // Sunucu güncellenmeden önce: öğrenci kendi bağlarını yine görür.
    l = benim && App.uye.baglar ? App.uye.baglar.map(b => ({ ...b, ogrencisi: false })) : [];
    if (!l.length) { el.innerHTML = App.uye.rol === "yonetici" ? `<p class="tip">Bağlı kişiler için supabase/kurulum.sql dosyasını çalıştır.</p>` : ""; return; }
  }
  if (!el.isConnected) return;
  if (!l.length && p.rol === "yonetici") return;
  const sifat = k => !k.ogrencisi ? k.iliski || ROL[k.rol] : p.rol === "ogretmen" ? "Öğrenci" : "Çocuk";
  el.innerHTML = `<h2>${baslik}</h2>` + (l.map(k => `<div class="cl row" style="margin-top:8px">${resimMi(k.foto) ? nokta(k.id, `<img class="av" src="${k.foto}" alt="">`) : avatar(k.id, k.ad)}<a href="#profil-${esc(k.id)}" style="flex:1;min-width:0;text-decoration:none"><b>${esc(sifat(k))}:</b> ${isim(k.id, k.ad, k.rol)}</a><a class="btn" href="#sohbet-${esc(k.id)}">Mesaj</a></div>`).join("") || "<p>Henüz bağlı kimse yok. Bağlantıyı yönetici kurar ya da öğrenci takip kodunu yazar.</p>");
}

// ---- Bağlantı: yönetici isimle arayıp anne, baba ya da öğretmeni öğrenciye bağlar.
const duz = s => String(s).toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, c => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" })[c]).trim();
const YAKIN = ["Anne", "Baba", "Öğretmen", "Diğer yakını"];
async function bagKutu(el, u) {
  const ogr = u.rol === "ogrenci"; // öğrenci sayfasında büyük aranır, büyük sayfasında öğrenci
  el.innerHTML = `<div id="bl"><p>Yükleniyor...</p></div>
  <label class="al" for="ba">${ogr ? "Kişinin adını yazmaya başla" : "Öğrencinin adını yazmaya başla"}<input id="ba" type="search" autocomplete="off" placeholder="Örneğin: Can Navruz"></label><div id="bs"></div><div id="bc"></div><p class="fb" aria-live="polite" id="bm"></p>`;
  let L = [], baglar = [];
  const mesaj = (m, h) => { const f = el.querySelector("#bm"); f.className = "fb " + (h ? "b" : "g"); f.textContent = m; };
  const yukle2 = async () => {
    baglar = (await rpc("emir_bag", "liste", { id: u.id })).l;
    el.querySelector("#bl").innerHTML = baglar.map((b, i) => { const id = ogr ? b.takipci : b.ogrenci; return `<div class="cl row" style="margin-top:0">${avatar(id, ogr ? b.tad : b.oad)}<span style="flex:1"><a href="#uye-${esc(id)}">${isim(id, ogr ? b.tad : b.oad, ogr ? b.trol : "ogrenci")}</a><br><small>${esc(b.iliski || (ogr ? ROL[b.trol] : "Bağlantı"))}</small></span><button data-k="${i}">Bağı kaldır</button></div>`; }).join("") || "<p>Henüz bağlantı yok.</p>";
  };
  try { L = (await rpc("emir", "uyeler")).l.filter(x => x.id !== u.id); await yukle2(); }
  catch (x) { el.querySelector("#bl").innerHTML = `<p class="tip">${esc(x.message)}${/kurulmadı/.test(x.message) ? " supabase/kurulum.sql dosyasını çalıştır." : ""}</p>`; return; }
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

// ---- Admin
const tarih = z => z ? new Date(z * 1e3).toLocaleString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "hiç";
const kutu = l => `<div class="say">${l.map(([a, b]) => `<div><b>${b}</b>${a}</div>`).join("")}</div>`;
const rastgele = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");

// Üye sayfasında: hesap bilgileri, yeni şifre belirleme ve oturum kapatma.
async function hesapKutu(el, u, yet) {
  el.innerHTML = `<div id="hb"><p>Yükleniyor...</p></div>${yet ? `<form id="yp2"><label class="al" for="yeni">Yeni şifre<input id="yeni" name="yeni" type="text" minlength="8" maxlength="72" required autocomplete="off" autocapitalize="off" spellcheck="false"><small>Eski şifre görülemez; yenisini sen belirlersin. Kaydedince üyenin açık oturumları kapanır. Şifreyi yalnızca üyeye ya da velisine söyle.</small></label><div class="row"><button type="button" id="ru">Rastgele üret</button><button class="pri">Şifreyi değiştir</button></div><div class="fb" aria-live="polite"></div></form><div class="row"><button id="oc">Oturumlarını kapat</button></div><p class="fb" id="ocm" aria-live="polite"></p>` : ""}`;
  if (yet) {
    el.querySelector("#ru").onclick = () => { el.querySelector("#yeni").value = rastgele(); };
    form(el.querySelector("#yp2"), async v => { await rpc("emir_yonet", "sifre", { id: u.id, yeni: v.yeni }); return "Şifre değişti. Yeni şifre: " + v.yeni; });
    el.querySelector("#oc").onclick = async () => { const m = el.querySelector("#ocm"); try { await rpc("emir_yonet", "cikis", { id: u.id }); m.className = "fb g"; m.textContent = "Üyenin oturumları kapatıldı."; } catch (x) { m.className = "fb b"; m.textContent = x.message; } };
  }
  const hb = el.querySelector("#hb");
  try { const j = await rpc("emir_yonet", "bilgi", { id: u.id }); hb.innerHTML = `<ul class="les"><li><b>E-posta:</b> ${esc(u.kad)}</li><li><b>Kayıt tarihi:</b> ${tarih(j.kayit)}</li><li><b>Son giriş:</b> ${tarih(j.giris)}</li><li><b>E-posta doğrulaması:</b> ${j.dogrulandi ? "yapılmış" : "yapılmamış"}</li></ul>`; }
  catch (x) { hb.innerHTML = `<p class="tip">${esc(x.message)}${/kurulmadı/.test(x.message) ? " supabase/kurulum.sql dosyasını çalıştır." : ""}</p>`; }
}

let pAra = ""; // panelin parçaları; çerçevesi yonetim.js içinde
function uyeSekme(yp, u, ip = {}) {
  const L = u.l, bek = L.filter(x => x.durum === "bekliyor");
  const DR = { etkin: "", askida: "askıda", bekliyor: "onay bekliyor", dogrulama: "doğrulanmamış" };
  yp.innerHTML = `${kutu([["Toplam", L.length], ["Çevrim içi", L.filter(x => u.simdi - x.son < 150).length], ["Onay bekleyen", bek.length]])}
  <input id="pa2" type="search" aria-label="Üye ara" placeholder="Nick, ad veya e-posta ara" value="${esc(pAra)}">
  <div id="pl" class="ulist"></div>
  <details class="ekle"><summary class="btn">+ Yeni üye ekle</summary><form id="ue"><label class="al" for="uad">Ad soyad<input id="uad" name="ad" required maxlength="80" autocomplete="off"></label><label class="al" for="unk">Nick<input id="unk" name="nick" minlength="2" maxlength="20" autocomplete="off"><small>Boş bırakırsan ilk adı olur.</small></label><label class="al" for="uep">E-posta<input id="uep" name="eposta" type="email" required maxlength="100" autocomplete="off"></label><label class="al" for="usf">Şifre<input id="usf" name="sifre" type="text" required minlength="8" maxlength="72" autocomplete="off" value="${rastgele()}"></label><label class="al" for="urol">Üyelik türü<select id="urol" name="rol"><option value="ogrenci">Öğrenci</option><option value="ebeveyn">Veli</option><option value="ogretmen">Öğretmen</option></select></label><button class="pri">Üyeyi ekle</button><div class="fb" aria-live="polite"></div></form></details>`;
  const gorunen = () => { const q = duz(pAra); return L.filter(x => !q || duz(x.ad + " " + x.kad + " " + (profiller[x.id]?.nick || "")).includes(q) || ip[x.id]?.includes(pAra)).sort((a, b) => (b.durum === "bekliyor") - (a.durum === "bekliyor") || a.ad.localeCompare(b.ad, "tr")).slice(0, 200); };
  const ciz = () => {
    yp.querySelector("#pl").innerHTML = gorunen().map(x => `<a class="usat ${x.durum === "bekliyor" ? "bek" : ""}" href="#uye-${esc(x.id)}">${avatar(x.id, x.ad)}<span>${isim(x.id, x.ad, x.rol)}<small>${ROL[x.rol]}${DR[x.durum] ? " · " + DR[x.durum] : ""} · ${esc(x.kad)}</small></span><em>${x.durum === "bekliyor" ? "Onayla" : "Düzenle"}</em></a>`).join("") || "<p>Üye bulunamadı.</p>";
  };
  ciz();
  yp.querySelector("#pa2").oninput = e => { pAra = e.target.value; ciz(); };
  form(yp.querySelector("#ue"), async v => {
    const email = v.eposta.trim().toLowerCase(), ad = v.ad.trim();
    if (v.nick.trim()) { const { data } = await SB.rpc("emir_nick", { i: "bos", v: { k: v.nick.trim() } }); if (data?.hata) throw new Error(data.hata); }
    const { data, error } = await App.parca.ayriIstemci().auth.signUp({ email, password: v.sifre, options: { data: { ad, nick: v.nick.trim(), rol: v.rol, ...await App.yonetim.botGec(await App.sohbet.koruma.al()) } } });
    if (error) throw new Error(/already/i.test(error.message) ? "Bu e-posta zaten kayıtlı." : /database|^emir: /i.test(error.message) ? "Eklenemedi. Genel ayarlardan kayıtların açık olduğunu denetle ve yeniden dene." : "Eklenemedi: " + error.message);
    if (!data.user || (data.user.identities && !data.user.identities.length)) throw new Error("Bu e-posta zaten kayıtlı.");
    await rpc("emir", "uye-duzenle", { id: data.user.id, ad, rol: v.rol, durum: "etkin" });
    const bilgi = `${ad} eklendi. E-posta: ${email}, şifre: ${v.sifre}`;
    L.push({ id: data.user.id, ad, kad: email, rol: v.rol, durum: "etkin", son: 0, sn: 0, cevap: 0, dinle: 0, bugun: 0, test: 0, soru: 0, dogru: 0 }); ciz(); yp.querySelector("#ue").reset();
    return bilgi;
  });
}

async function ayarSekme(yp, u) {
  yp.innerHTML = `<h2>Duyuru</h2><form id="du"><label class="al" for="dm">Ana sayfada herkesin göreceği yazı (boş bırakırsan görünmez)<textarea id="dm" name="m" rows="3" maxlength="500"></textarea></label><button class="pri">Duyuruyu kaydet</button><div class="fb" aria-live="polite"></div></form>
  <h2>Yeni kayıt</h2><p>Yeni üyelik şu an <b>${u.acik ? "açık" : "kapalı"}</b>.</p><div class="row"><button id="ka">${u.acik ? "Kayıtları kapat" : "Kayıtları aç"}</button></div>
  <h2>Senin ayarların</h2><p><a class="btn" href="#profil">Profil, şifre ve görünüm</a></p>
  <h2>Grup renkleri</h2><p>${Object.entries(ROL).map(([k, a]) => `<span class="nk nk-${k}">${a}</span>`).join(" · ")}</p>`;
  form(yp.querySelector("#du"), async v => { await rpc("emir_yonet", "duyuru-yaz", { m: v.m || "" }); return v.m.trim() ? "Duyuru yayında." : "Duyuru kaldırıldı."; });
  yp.querySelector("#ka").onclick = async e => { e.target.disabled = true; try { await rpc("emir", "kayit-ayar", { acik: u.acik ? 0 : 1 }); App.git(false); } catch (x) { e.target.textContent = x.message; } };
  try { const j = await rpc("emir_yonet", "duyuru"); const t = yp.querySelector("#dm"); if (t && !t.value) t.value = j.duyuru; }
  catch (x) { const f = yp.querySelector("#du .fb"); if (f) { f.className = "fb b"; f.textContent = x.message + (/kurulmadı/.test(x.message) ? " supabase/kurulum.sql dosyasını çalıştır." : ""); } }
}

async function istSekme(yp, u) {
  let j = null, hata = "";
  try { j = await rpc("emir_profil", "panel"); } catch (x) { hata = x.message; }
  if (!yp.isConnected) return;
  const L = u.l, acik = L.filter(x => u.simdi - x.son < 150), say = f => L.filter(f).length, top = k => L.reduce((n, x) => n + +x[k], 0);
  const sira = (k, yaz) => L.filter(x => x.rol === "ogrenci" && +x[k]).sort((a, b) => b[k] - a[k]).slice(0, 10).map(x => `<li><a href="#uye-${esc(x.id)}">${isim(x.id, x.ad, x.rol)}</a>: <b>${yaz(x[k])}</b></li>`).join("") || "<li>Henüz veri yok.</li>";
  const bek = L.filter(x => x.durum === "bekliyor"), T = Object.values(KONU), enc = j ? Math.max(1, ...j.gunler.map(g => +g.sn)) : 1;
  const sozSay = Object.values(SOZLUK_SAYI).reduce((n, x) => n + x, 0);
  $("#yp").innerHTML = (hata ? `<p class="tip">${esc(hata)} Ayrıntılı bölümler için supabase/kurulum.sql dosyasını çalıştır.</p>` : "") +
    `<div class="row"><a class="btn" href="#iletisim">Mesajlar${j && +j.mesaj ? ` <b class="rozet">${+j.mesaj}</b>` : ""}</a><a class="btn" href="#cevrim">Çevrim içi</a><button id="csv">Üye listesini indir</button><button id="yn">Yenile</button></div>
    <h2>Üyeler</h2>${kutu([["Toplam", L.length], ["Çevrim içi", acik.length], ["Onay bekleyen", bek.length], ["Askıda", say(x => x.durum === "askida")], ...Object.entries(ROL).map(([k, a]) => [a, say(x => x.rol === k)])])}
    <h2>Çalışmalar (toplam)</h2>${kutu([["Çalışma", dkYaz(top("sn"))], ["Bugün", dkYaz(top("bugun"))], ["Ders dinleme", dkYaz(top("dinle"))], ["Cevaplanan soru", top("cevap")], ["Çözülen test", top("test")], ["Başarı", top("soru") ? "%" + Math.round(top("dogru") / top("soru") * 100) : "-"]])}
    <h2>Şu an çevrim içi</h2><p>${acik.map(x => `<a href="#uye-${esc(x.id)}">${isim(x.id, x.ad, x.rol)}</a>`).join(", ") || "Kimse yok."}</p>
    ${j ? `<h2>Son 14 gün</h2>${j.gunler.map(g => `<div style="margin:8px 0"><b>${new Date(g.gun + "T12:00").toLocaleDateString("tr-TR", { weekday: "short", day: "numeric", month: "long" })}</b> ${+g.kisi} kişi, ${dkYaz(g.sn)} çalışma, ${dkYaz(g.dinle)} dinleme, ${+g.soru} soru${App.cubuk(g.sn / enc * 100, "#8b0000")}</div>`).join("")}` : ""}
    <h2>En çok çalışanlar</h2><ol class="les">${sira("sn", dkYaz)}</ol><h2>En çok soru çözenler</h2><ol class="les">${sira("cevap", x => +x + " soru")}</ol><h2>En çok ders dinleyenler</h2><ol class="les">${sira("dinle", dkYaz)}</ol>
    ${j ? `<h2>Son testler</h2><ul class="les">${j.testler.map(t => `<li><a href="#uye-${esc(t.id)}">${isim(t.id, t.kisi, t.rol)}</a>: <b>${+t.dogru} / ${+t.soru}</b> ${esc(t.ad)}, ${tarih(t.zaman)}</li>`).join("") || "<li>Henüz test yok.</li>"}</ul>
    <h2>Takip bağlantıları</h2><ul class="les">${j.baglar.map(b => `<li>${esc(b.takipci)} (${ROL[b.trol]}) → ${esc(b.ogrenci)}</li>`).join("") || "<li>Henüz bağlantı yok.</li>"}</ul>` : ""}
    <h2>Uygulama içeriği</h2>${kutu([["Ders", DERS.length], ["Konu", T.length], ["Soru", T.reduce((n, t) => n + t.s.length, 0)], ["Sözlük maddesi", sozSay]])}`;
  $("#yn").onclick = () => App.git(false);
  $("#csv").onclick = () => {
    // Formül gibi başlayan hücreler tablo programında çalışmasın.
    const h = s => { s = String(s); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
    const satir = [["Ad soyad", "E-posta", "Grup", "Durum", "Çalışma (dk)", "Dinleme (dk)", "Cevaplanan soru", "Test", "Doğru", "Testteki soru"], ...L.map(x => [x.ad, x.kad, ROL[x.rol], x.durum, Math.round(x.sn / 60), Math.round(x.dinle / 60), x.cevap, x.test, x.dogru, x.soru])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + satir.map(r => r.map(h).join(";")).join("\r\n")], { type: "text/csv" })); a.download = "emir-uyeler.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}

// ---- Sitede geçirilen süre ve ziyaretçi sayısı: dakikada bir küçük bir nabız
const cihaz = () => { try { let k = localStorage.getItem("sinif4-cihaz"); if (!/^[0-9a-f]{32}$/.test(k)) localStorage.setItem("sinif4-cihaz", k = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("")); return k; } catch { return ""; } };
App.cihazNo = cihaz;
let dokunus = Date.now();
for (const x of ["pointerdown", "keydown", "scroll", "touchstart"]) addEventListener(x, () => { dokunus = Date.now(); }, { passive: true });
// Sunucu iki nabız arasını sayar. "1": bu arada uygulama ekrandaydı, süre eklensin. "0": yeni başlandı, sayma.
let kesintisiz = false, kimin_sayaci = null;
async function atim(gizlenirken) {
  if (!SB || (document.hidden && !gizlenirken)) return null;
  if ((App.uye?.id || null) !== kimin_sayaci) { kimin_sayaci = App.uye?.id || null; kesintisiz = false; }
  const c = kesintisiz && (Date.now() - dokunus < 3e5 || (typeof Ses !== "undefined" && Ses.durum === "oku")) ? "1" : "0";
  kesintisiz = !gizlenirken;
  try { return await rpc("emir_sayac", "nabiz", { k: cihaz(), c }); } catch { return null; }
}
setInterval(() => atim(), 6e4);
// Uygulama arkaya alınırken o ana kadarki süre yazılır; geri dönünce arada geçen zaman sayılmaz.
document.addEventListener("visibilitychange", () => atim(document.hidden));
addEventListener("pagehide", () => atim(true));
setTimeout(() => atim(), 1500);

async function sureYaz(el, id) {
  if (!el) return;
  setTimeout(() => { if (el.isConnected) atim().then(() => sureYaz(el, id)); }, 6e4);
  try { const j = await rpc("emir_sayac", "sure", { id }); el.innerHTML = `<div class="say"><div><b>${dkYaz(j.sn)}</b>Sitede geçirilen zaman</div></div>`; }
  catch (x) { el.innerHTML = App.uye?.rol === "yonetici" && /kurulmadı/.test(x.message) ? `<p class="tip">Süre sayacı için supabase/kurulum.sql dosyasını çalıştır.</p>` : ""; }
}

// Ana sayfanın en altı: forum tarzı sayı kartları
async function sayilar() {
  const T = Object.values(KONU), soz = Object.values(SOZLUK_SAYI).reduce((n, x) => n + x, 0);
  const kart = (i, a, b, id) => `<div class="kr">${simge(i)}<span>${a}<b ${id ? `id="${id}"` : ""}>${b}</b></span></div>`;
  app.insertAdjacentHTML("beforeend", `<div id="syc" class="w"><div class="kr genis">${simge("ilerleme")}<span>Şu anda uygulamamızda<b><span id="c-akt">…</span> kullanıcı aktif</b><small id="c-ay"></small></span><a class="btn" href="#canli">Çevrim içi kullanıcılar</a></div>
  ${App.saglikKart?.() || ""}
  <div class="krlar">${kart("sozluk", "Konular", T.length)}${kart("deneme", "Sorular", T.reduce((n, t) => n + t.s.length, 0).toLocaleString("tr-TR"))}${kart("rehber", "Kullanıcılar", "…", "c-uye")}${kart("profil", "Son üye", "…", "enyeni")}${kart("yanlislar", "Çözülen testler", "…", "c-test")}${kart("sohbet", "Sözlük maddesi", soz.toLocaleString("tr-TR"))}</div></div>`);
  const kok = $("#syc");
  const yaz = j => { if (!kok.isConnected) return; kok.querySelector("#c-akt").textContent = +j.cevrim + +j.ziyaretci; kok.querySelector("#c-ay").textContent = `${+j.cevrim} üye, ${+j.ziyaretci} ziyaretçi`; kok.querySelector("#c-uye").textContent = +j.uye; kok.querySelector("#c-test").textContent = +j.test; };
  try { yaz(JSON.parse(localStorage.getItem("emir-toplam"))); } catch {} // yenisi gelene kadar son sayılar
  await atim();
  let j; try { j = await rpc("emir_sayac", "toplam"); } catch (x) { if (kok.isConnected) ["#c-akt", "#c-uye", "#c-test"].forEach(s => { const e = kok.querySelector(s); if (e.textContent === "…") e.textContent = "-"; }); return; }
  try { localStorage.setItem("emir-toplam", JSON.stringify(j)); } catch {}
  yaz(j);
}

// Ana sayfada üstte duyuru, en altta bugünün tarihi ve o gün olanlar
function anaEk() {
  if (!app.querySelector(".shelf") || !App.uye || $("#anaek")) return;
  const b = new Date(), k = String(b.getMonth() + 1).padStart(2, "0") + "-" + String(b.getDate()).padStart(2, "0");
  const olay = [["turkiye", "Türkiye"], ["dunya", "Dünya"]].flatMap(([t, ad]) => App.tarih(t).filter(o => o[0] === k).slice(0, 1).map(o => `<p tabindex="0"><b>${ad}, ${esc(o[1])}:</b> ${esc(o[2])}</p>`)).join("");
  app.insertAdjacentHTML("afterbegin", `<div id="anaek" class="w" style="padding-block:0" hidden></div>`);
  app.insertAdjacentHTML("beforeend", `<div class="w" style="padding-block:0"><section class="tarih"><h2>📅 Tarihte bugün<small>${b.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" })}</small></h2>${olay || "<p>Bugün için kayıtlı bir olay yok.</p>"}<a href="#tarih">Diğer günler ›</a></section></div>`);
  app.querySelector(".tarih").onclick = e => e.target.closest("p")?.classList.toggle("acik");
  sayilar();
  const duyur = m => { const d = $("#anaek"); if (!d || d.dataset.m === m) return; d.dataset.m = m; d.innerHTML = m ? `<p class="tip"><b>Duyuru:</b> ${esc(m)}</p>` : ""; d.hidden = !m; };
  try { duyur(localStorage.getItem("emir-duyuru") || ""); } catch {}
  rpc("emir_yonet", "duyuru").then(j => { const m = j.duyuru || ""; try { localStorage.setItem("emir-duyuru", m); } catch {} duyur(m); }).catch(() => {});
}
new MutationObserver(anaEk).observe(app, { childList: true });
// Üye sayfasında yönetici: resim, profil, kişisel bilgiler ve e-posta.
const KANG = ["A Rh+", "A Rh-", "B Rh+", "B Rh-", "AB Rh+", "AB Rh-", "0 Rh+", "0 Rh-"];
App.uyeDuzen = async (el, m) => {
  let j; try { j = await rpc("emir_uye", "al", { id: m.id }); } catch (x) { el.innerHTML = `<p class="tip">${/kurulmadı/.test(x.message) ? "Resim, bilgi ve e-posta değiştirmek için supabase/kurulum.sql dosyasını bir kez çalıştır." : esc(x.message)}</p>`; return; }
  if (!el.isConnected) return;
  const p = j.profil, ek = j.ek, al = (ad, yazi, deger, ozn = "") => `<label class="al" for="u-${ad}">${yazi}<input id="u-${ad}" name="${ad}" value="${esc(deger || "")}" ${ozn}></label>`;
  const bolum = (b, ic) => `<details class="ac"><summary>${b}</summary>${ic}</details>`, son = '<button class="pri">Kaydet</button><div class="fb" aria-live="polite"></div>';
  let foto = p.foto || "";
  el.innerHTML = bolum("Resim ve profil", `<form id="uf1"><label class="al" for="u-rs">Profil resmi<input id="u-rs" type="file" accept="image/*"></label><button type="button" id="u-rk" ${foto ? "" : "hidden"}>Resmi kaldır</button>${al("nick", "Nick (takma ad)", p.nick, 'minlength="2" maxlength="20"')}${al("sube", "Sınıf / şube", p.sube, 'maxlength="10"')}<label class="al" for="u-ders">En sevdiği ders<select id="u-ders" name="ders"><option value="">Seç</option>${DERS.map(d => `<option ${d.ad === p.ders ? "selected" : ""}>${d.ad}</option>`).join("")}</select></label>${al("hedef", "Hedefi", p.hedef, 'maxlength="120"')}${al("hakkinda", "Hakkında", p.hakkinda, 'maxlength="300"')}${son}</form>`)
    + bolum("Kişisel bilgiler", `<form id="uf2">${al("dogum", "Doğum tarihi", ek.dogum, 'type="date" min="1920-01-01"')}${al("memleket", "Memleketi", ek.memleket, 'maxlength="40"')}<label class="al" for="u-kan">Kan grubu<select id="u-kan" name="kan"><option value="">Seç</option>${KANG.map(k => `<option ${k === ek.kan ? "selected" : ""}>${k}</option>`).join("")}</select></label><label class="al" for="u-kut">Doğum günü kutlaması<select id="u-kut" name="kutlama"><option value="1">Açık</option><option value="" ${ek.kutlama === false ? "selected" : ""}>Kapalı</option></select></label>${son}</form>`)
    + bolum("E-posta adresi", `<form id="uf3">${al("eposta", "Giriş e-postası", m.kad, 'type="email" required maxlength="100" autocomplete="off"')}${son}</form>`);
  const resim = () => { profiller[m.id] = { ...profiller[m.id], rol: m.rol, foto }; const a = $("#ua2"); if (a) a.innerHTML = avatar(m.id, m.ad, "buyuk"); el.querySelector("#u-rk").hidden = !foto; };
  el.querySelector("#u-rs").onchange = async e => { const f = el.querySelector("#uf1 .fb"); try { if (e.target.files[0]) { foto = await kare(e.target.files[0]); resim(); f.className = "fb g"; f.textContent = "Resim hazır. Kaydet'e dokun."; } } catch (x) { f.className = "fb b"; f.textContent = x.message; } };
  el.querySelector("#u-rk").onclick = () => { foto = ""; resim(); };
  form(el.querySelector("#uf1"), async v => { await rpc("emir_uye", "profil", { ...v, id: m.id, foto }); await yukle(); return "Kaydedildi."; });
  form(el.querySelector("#uf2"), async v => { await rpc("emir_uye", "ek", { ...v, id: m.id }); return "Kaydedildi."; });
  form(el.querySelector("#uf3"), async v => { await rpc("emir_uye", "eposta", { id: m.id, eposta: v.eposta }); m.kad = v.eposta.trim().toLowerCase(); return "E-posta değişti. Üye artık yeni adresle giriş yapar."; });
};
App.panelParca = { uye: uyeSekme, ayar: ayarSekme, ist: istSekme, ara: q => q === undefined ? pAra : pAra = q };
App.kisi = { kare, nokta, avatar, isim, yalin, kisa, yukle, ust, bagKutu, hesapKutu, sureYaz, sifirla: () => { profiller = {}; fotolar = {}; sorulan.clear(); try { localStorage.removeItem("bilgin-foto"); } catch {} $("#ada")?.remove(); } };
Object.assign(App.sayfa, { profil: () => profil(), hesap: () => { profil(); $("#hsb")?.scrollIntoView(); } });
const kapi = App.kapi;
App.kapi = h => {
  if (kapi(h)) return true;
  const m = h.match(/^profil-([0-9a-f-]{36})$/); if (m && App.uye) { profil(m[1]); return true; }
  return false;
};
}
