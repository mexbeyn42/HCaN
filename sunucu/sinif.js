// Sınıf seçimi. 4. sınıf uygulamanın içindedir; öbür sınıfların konuları sinif/<n>.json dosyasından gelir, cihazda saklanır ve arkada tazelenir.
{
const SN = Math.min(12, Math.max(1, +localStorage.getItem("bilgin-sinif") || 4)), DEPO = "bilgin-sinif", IKON = { hayat: "🌱", edebiyat: "📜", fizik: "🧲", kimya: "⚗️", biyoloji: "🧬", tarihd: "🏛️", cografya: "🌍", inkilap: "🇹🇷", felsefe: "🤔", bilisim: "💻", turkce: "📖", matematik: "🔢", fen: "🔬", sosyal: "🗺️", ingilizce: "🔤", din: "🌙" };
Object.assign(SIMGE, { hayat: '<path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 14c0-3 3-5 7-5 0 3-3 5-7 5z"/>', edebiyat: '<path d="M20 4C12 4 7 9 6 20M6 20c5 0 12-3 14-16M9 14h6"/>', fizik: '<circle cx="12" cy="12" r="1.500"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
  kimya: '<path d="M9 3h6M10 3v6L4.500 18.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7 15h10"/>', biyoloji: '<path d="M7 3c0 9 10 9 10 18M17 3c0 9-10 9-10 18M8 6h8M8 18h8M10 10h4M10 14h4"/>', inkilap: '<path d="M5 21V4M5 4h13l-3 4.500L18 13H5"/>', tarihd: '<path d="M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18"/>',
  cografya: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9s.5-6 3.500-9z"/>', felsefe: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c.8.700 1 1.500 1 2.500h6c0-1 .2-1.800 1-2.500A6 6 0 0 0 12 3z"/>', bilisim: '<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8M12 16v4M9 8l-2 2 2 2M15 8l2 2-2 2"/>' });
const yer = f => new URL("sinif/" + f, document.baseURI).href, dort = SN === 4;
/** Önce cihazdaki kopya; yoksa ağ. Kopya varsa sunucudaki yenisi arkada iner, sonraki açılışta görünür. */
async function dosya(f, taze) {
  const u = yer(f), c = await caches.open(DEPO).catch(() => null), v = await c?.match(u).catch(() => null);
  const ag = async () => { const r = await fetch(u, { cache: "no-cache" }); if (!r.ok) throw new Error(f + " " + r.status); c?.put(u, r.clone()).catch(() => {}); return r.text(); };
  if (v) { if (taze) setTimeout(() => ag().catch(() => {}), 4000); return v.text(); } return ag();
}
const AD4 = {}; for (const k in KONU) AD4[k] = KONU[k].ad;
const nere = k => +(/^s(\d+)-/.exec(k)?.[1] || (AD4[k] ? 4 : 0));
App.konuAd = k => KONU[k]?.ad || AD4[k] || (nere(k) ? nere(k) + ". sınıf konusu" : "Konu");
// başka sınıfın konusuna giden bağlantı: sorup o sınıfı açar
document.addEventListener("click", e => { const k = e.target.closest?.('a[href^="#"]')?.getAttribute("href").slice(1), n = k && !KONU[k] && nere(k); if (!n || n === App.sinif) return; e.preventDefault(); if (confirm(`Bu konu ${n}. sınıfta. Sınıfın ${n}. sınıf olarak değiştirilsin mi? Profilinden geri alabilirsin.`)) { history.replaceState(null, "", "#" + k); App.sinifSec(n, k).catch(x => alert(x.message)); } }, true);
/** Misafirin üst paneli: forumdaki gibi kişiselleştirme, giriş ve kayıt. */
App.misafir = m => { let a = document.getElementById("ada"); if (m && !a) { a = document.createElement("div"); a.id = "ada"; document.querySelector("#ust nav").append(a); } if (!m) return a?.querySelectorAll(".mis").forEach(x => x.remove()); if (a.querySelector(".mis")) return;
  const d = (id, ad, ic) => `<button type="button" class="mis" data-mis="${id}" title="${ad}" aria-label="${ad}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ic}</svg></button>`;
  if (!a.querySelector("#kis")) a.insertAdjacentHTML("beforeend", `<button type="button" id="kis" data-kis aria-label="Kişiselleştirme" title="Kişiselleştirme" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.500 0 2-1 2-2 0-1.200-.8-1.500-.8-2.500 0-.9.7-1.500 1.800-1.500h2a4 4 0 0 0 4-4C21 6.500 17 3 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>${[[7.2, 12, "#e5484d"], [9.3, 7.900, "#f5a524"], [14, 7.300, "#30a46c"], [17.300, 10.800, "#3b82f6"]].map(([x, y, c], i) => `<circle cx="${x}" cy="${y}" r="1.700" fill="${c}" style="--i:${i}"/>`).join("")}</svg></button>`);
  a.insertAdjacentHTML("beforeend", d("sg", "Giriş yap", '<path d="M13 4h7v16h-7"/><path d="M3 12h11M10 8l4 4-4 4" stroke="#30a46c"/>') + d("sk", "Kayıt ol", '<circle cx="10" cy="8" r="4.500"/><path d="M2.500 21a7.500 7.500 0 0 1 11.500-6.300"/><path d="M18.500 14.500v7M15 18h7" stroke="#e5484d"/>')); };
document.addEventListener("click", e => { const b = e.target.closest?.("[data-mis]"); if (!b) return; const f = document.getElementById(b.dataset.mis); f?.click(); (document.getElementById("gf") || f)?.scrollIntoView({ behavior: "smooth", block: "center" }); });
App.bekleyen = {}; App.sinif = SN; App.sinifDosya = f => dosya(f, 1); App.sinifHazir = null;
// Bağlantı bir an koparsa ya da cihazdaki kopya bozuksa üç kez denenir; olmazsa arkada denenmeye devam eder ve açılınca sayfa kendiliğinden yenilenir.
const bekle = ms => new Promise(r => setTimeout(r, ms));
const al = async (n = 0) => { try { const j = JSON.parse(await dosya(SN + ".json", 1)); if (!j.d?.length) throw new Error("boş"); return j; } catch (x) { if (n > 1) throw x; await (await caches.open(DEPO).catch(() => null))?.delete(yer(SN + ".json")).catch(() => {}); await bekle(400 + n * 900); return al(n + 1); } };
const sonraAc = async () => { for (let i = 0; i < 20; i++) { await bekle(Math.min(60, 6 + i * 6) * 1000); if (document.hidden || !/^#?(ana)?$/.test(location.hash)) continue; try { await al(2); let k = 0; try { k = +sessionStorage["bilgin-sinif-d"] || 0; sessionStorage["bilgin-sinif-d"] = k + 1; } catch {} if (k < 2) location.reload(); return; } catch {} } };
if (!dort) App.sinifHazir = al().then(j => {
  App.bekleyen = j.b || {};
  DERS.length = YENI.length = 0; for (const o of [KONU, App.SORU, URET]) for (const k in o) delete o[k];
  for (const [id, ad, renk, m] of j.d) ders(id, ad, renk, "", m);
  for (const k in KONU) { KSIM[k] = IKON[KONU[k].ders.id] || "📘"; for (const q of KONU[k].s) App.SORU[q.k] = q; }
  App.denemeDers(DERS.filter(d => d.u.length).map(d => d.id)); // denemeler bu sınıfın derslerinden
}).catch(x => { console.warn("Sınıf açılamadı", x); App.sinif = 4; App.sinifBos = SN; App.bekleyen = {}; sonraAc(); }).finally(() => { App.sinifHazir = null; });
/** Sınıfı değiştirir: üyenin hesabına yazılır, uygulama o sınıfla yeniden açılır. */
App.sinifSec = async (n, k) => { n = +n; if (App.uye) { const { error } = await App.parca.SB.rpc("emir_ozellik", { i: "sinif", v: { n } }); if (error) throw new Error("Bağlanılamadı. Biraz sonra yeniden dene."); } App.sinifYaz(n, k); };
App.sinifYaz = (n, k) => { if (!(n >= 1 && n <= 12) || n === SN) return; localStorage.setItem("bilgin-sinif", n); for (const x of ["bilgin-ana6", "bilgin-sayfa6", "bilgin-ana", "bilgin-sayfa"]) localStorage.removeItem(x); if (!k && !/^(#ana)?$/.test(location.hash) && location.hash !== "#profil") history.replaceState(null, "", "#ana"); App.bellekSil?.(); location.reload(); }; // cihazdaki eski yanıtlar önceki sınıfı geri getirmesin
App.sinifler = s => [["İlkokul", 1], ["Ortaokul", 5], ["Lise", 9]].map(([a, b]) => `<optgroup label="${a}">${[0, 1, 2, 3].map(i => `<option value="${b + i}"${b + i === +s ? " selected" : ""}>${b + i}. sınıf</option>`).join("")}</optgroup>`).join("");
App.sinifKutu = () => `<label class="snf"><span>${simge("kitaplar") || simge("sozluk")}Dersler ve konular</span><select id="snf" aria-label="Sınıf seç">${App.sinifler(App.sinifBos || App.sinif)}</select></label>${App.sinifBos ? `<p class="not snb">${App.sinifBos}. sınıfın dersleri şu an açılamadı, şimdilik 4. sınıf görünüyor. Bağlantı gelince kendiliğinden açılacak.</p>` : ""}`;
/** Yapay zekânın henüz hazırlamadığı konular; dokunulan konu sırada öne geçer. */
App.bekSay = d => (App.bekleyen[d] || []).length;
App.bekKutu = d => { const l = d ? App.bekleyen[d] || [] : Object.values(App.bekleyen).flat(); return l.length ? `<details class="kat fk bkl"${d ? " open" : ""}><summary><i aria-hidden="true">${simge("takvim") || simge("sozluk")}</i><span><b>Hazırlanan konular</b></span></summary><p class="not">Bu ${l.length} konu sırayla ekleniyor. İstediğine dokun, önce o hazırlansın.</p><div class="bkl-l">${l.slice(0, d ? 200 : 24).map(([id, a]) => `<button type="button" data-bk="${id}">${App.esc(a)}</button>`).join("")}</div></details>` : ""; };
document.addEventListener("click", e => { const b = e.target.closest?.("[data-bk]"); if (!b || b.disabled) return; b.disabled = true; App.parca.SB.rpc("emir_mufredat", { i: "istek", v: { k: b.dataset.bk } }).then(({ error }) => { if (error) b.disabled = false; else b.append(" ✓ öne alındı"); }); });
document.addEventListener("change", e => { if (e.target.id !== "snf") return; const s = e.target; s.disabled = true; App.sinifSec(s.value).catch(x => { s.disabled = false; s.value = App.sinifBos || App.sinif; alert(x.message); }); });
// Gerçek sınavların ders dağılımı ve süresiyle denemeler; sorular bu sınıfın hazır konularından gelir.
const SINAV = { 5: ["bursluluk"], 6: ["bursluluk"], 7: ["bursluluk"], 8: ["lgs"], 9: ["tyt"], 10: ["tyt"], 11: ["tyt"], 12: ["tyt", "ayt"] }, DUZEN = {
  bursluluk: ["Bursluluk (İOKBS) denemesi", 120, { turkce: 25, matematik: 25, fen: 25, sosyal: 25 }],
  lgs: ["LGS denemesi", 155, { turkce: 20, inkilap: 10, din: 10, ingilizce: 10, matematik: 20, fen: 20 }],
  tyt: ["TYT denemesi", 165, { edebiyat: 40, tarihd: 5, cografya: 5, felsefe: 5, din: 5, matematik: 40, fizik: 7, kimya: 7, biyoloji: 6 }],
  ayt: ["AYT sayısal denemesi", 180, { matematik: 40, fizik: 14, kimya: 13, biyoloji: 13 }] };
const havuz = id => DERS.find(d => d.id === id)?.u.flatMap(u => u.k.flatMap(t => t.s)) || [];
/** Aynı sorular dönmesin diye genel deneme sayısı hazır soru kadar olur. */
App.denemeSay = n => { const l = DERS.map(d => havuz(d.id).length / 5 | 0).filter(Boolean); return l.length ? Math.min(n, ...l) : 0; };
// Çıkmış sorular kopyalanmaz: sınavı yapan kurumun kendi kitapçık ve cevap anahtarı sayfasına gidilir.
const CIKMIS = [[5, 11, "Bursluluk (İOKBS) 2026", "MEB", "https://odsgm.meb.gov.tr/www/ilkogretim-ve-ortaogretim-kurumlari-bursluluk-sinavi-iokbs-2026-soru-kitapciklari-ve-cevap-anahtarlari-yayimlandi/icerik/1615/tr"],
  [8, 8, "LGS 2026", "MEB", "https://odsgm.meb.gov.tr/www/lgs-kapsamindaki-merkezi-sinavin-soru-kitapciklari-ve-cevap-anahtarlari-yayimlandi/icerik/1678"], [8, 8, "LGS örnek soruları", "MEB", "https://odsgm.meb.gov.tr/www/mebi039de-lgs-ogrencileri-icin-mart-ayi-ornek-sorulari-yayimlandi/icerik/1550"],
  [9, 12, "TYT ve AYT 2026", "ÖSYM", "https://www.osym.gov.tr/2026yks-tyt-ayt-ve-ydt-temel-soru-kitapciklari-ve-cevap-anahtarlari"], [9, 12, "Önceki yılların YKS sayfaları", "ÖSYM", "https://www.osym.gov.tr/SinavGrubu/Index/2"]];
App.cikmisKutu = () => { const l = CIKMIS.filter(([a, b]) => App.sinif >= a && App.sinif <= b); return l.length ? `<h2>Çıkmış sorular</h2><p>Gerçek sınav kitapçıkları ve cevap anahtarları. Sınavı yapan kurumun kendi sayfasında açılır.</p><div class="list">${l.map(([, , ad, k, u]) => `<a class="uy" href="${u}" target="_blank" rel="noopener"><b>${ad}</b><small>${k} resmî sayfası ↗</small></a>`).join("")}</div>` : ""; };
App.sinavKutu = S => { const l = App.sinifBos ? [] : SINAV[App.sinif] || []; return l.length ? `<h2>Sınav denemeleri</h2><p>Ders dağılımı ve süre gerçek sınavdaki gibidir. Sorular ${App.sinif}. sınıf konularından seçilir, her seferinde değişir.</p><div class="list">${l.map(a => { const [ad, dk, d] = DUZEN[a], hep = Object.values(d).reduce((x, y) => x + y), var_ = Object.entries(d).reduce((x, [k, n]) => x + Math.min(n, havuz(k).length), 0), son = S.d.filter(x => x.ad === ad).at(-1), ac = var_ >= hep / 2;
  return `<button class="uy" data-sd="${a}"${ac ? "" : " disabled"}><b>${ad}</b><small>${ac ? `${var_} soru, ${Math.round(dk * var_ / hep)} dakika${son ? ". Son sonuç: " + son.d + " / " + son.n : ""}` : `Hazırlanıyor: ${hep} sorunun ${var_} tanesi hazır`}</small></button>`; }).join("")}</div>` : ""; };
App.sinavBagla = (basla, kar) => document.querySelectorAll("[data-sd]").forEach(b => b.onclick = () => { const [ad, dk, d] = DUZEN[b.dataset.sd], hep = Object.values(d).reduce((x, y) => x + y), l = Object.entries(d).flatMap(([k, n]) => kar(havuz(k)).slice(0, n)); basla(l, { ad, don: "deneme", den: 1, dk: Math.round(dk * l.length / hep) }); });
}
