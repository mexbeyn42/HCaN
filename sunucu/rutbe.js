// Rütbe ve başarı rozetleri: forumdaki kare rozetler. d dizgisi her rozetin düzeyi (0-4), emir_rozet "hepsi" ile beş dakikada bir gelir; kart başına istek yapılmaz.
const RR = ["#0f6f93", "#b3470f", "#1f73b7", "#4c7f1f", "#b52b55", "#1b3558", "#1b7a2b", "#5a4a9c", "#8a5a00", "#3d444d"], DZ = ["", "Bronz", "Gümüş", "Altın", "Elmas"], RUTBE = ["#5d6779", "#0d6fb0", "#8a5a00", "#b3261e", "#ad1a63", "#7a22b0", "#1e7d44", "#b34700"];
const cizgi = c => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CIZ[c]}</svg>`;
const rz = (i, d) => `<i class="rz rz${d}" style="--a:${RR[i]}"${d ? ` role="img" title="${FAAL[i][0]}: ${DZ[d]}" aria-label="${FAAL[i][0]}: ${DZ[d]}"` : ""}>${cizgi(FAAL[i][1])}</i>`;
/** Üyenin rütbesi: ad, renk, simge. Bilinmiyorsa null. */
App.rutbe = id => { const r = herkes[id]; return r ? { s: r[0], ad: (AD[r[2]] || AD.ogrenci)[r[0]], renk: RUTBE[r[0]], ik: cizgi(IM[r[0]]), puan: r[4] || 0 } : null; };
/** Kazanılan rozetler, yüksek düzey önce; kurucuda yıldız. n: en çok kaç tane. */
App.rozetSira = (id, n = 10) => { const r = herkes[id]; if (!r) return ""; return [...(r[3] || "")].map((d, i) => [+d, i]).filter(x => x[0]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, n).map(([d, i]) => rz(i, d)).join("") + (r[1] ? '<i class="rz-y" role="img" title="Bilgin yıldızı" aria-label="Bilgin yıldızı"></i>' : ""); };
App.rozetTaze = () => { for (const e of document.querySelectorAll("[data-rz]")) { const h = App.rozetSira(e.dataset.rz, +e.dataset.n || 10); if (e.rz !== h) { e.rz = h; e.innerHTML = h; } } App.seritTaze?.(); App.profilTaze?.(); };
/** Başarı rozetleri bölümü. m yoksa (başkasının profili) yalnız düzeyler görünür, sayılar gönderilmez. */
App.rozetBlok = (id, m) => {
  const r = herkes[id], d = m ? FAAL.map(([, , , f, e]) => e.filter(x => f(m) >= x).length) : [...(r?.[3] || "")].map(Number); if (!d.length) return "";
  const p = m ? puan(m) : r?.[4] || 0, s = seviye(p), adlar = AD[m?.rol || r?.[2]] || AD.ogrenci, son = ESIK[s + 1], sy = n => n.toLocaleString("tr-TR");
  return `<section class="blok rzb"><h2>Başarı rozetleri <small>${d.filter(Boolean).length}/10 · ${sy(p)} puan</small></h2><ul class="rzg">${FAAL.map(([a, , b, f, e], i) => { const n = m ? f(m) : 0, k = d[i] || 0; return `<li class="${k ? "" : "yok"}">${rz(i, k)}<div><b>${a}</b><span>${m ? `${k ? DZ[k] : "Bronz için"} · ${sy(n)}${k < 4 ? "/" + sy(e[k]) : ""} ${b}` : k ? DZ[k] : "Henüz yok"}</span></div>${m || k ? `<u><i style="width:${m ? k > 3 ? 100 : Math.min(100, 100 * n / e[k]) : 25 * k}%"></i></u>` : ""}</li>`; }).join("")}</ul></section>
  <section class="blok rzb"><h2>Rütbe</h2><ul class="rzg tek"><li><i class="rz" style="--a:${RUTBE[s]}">${cizgi(IM[s])}</i><div><b>${adlar[s]}</b><span>${son ? `${sy(p)}/${sy(son)} puan · sırada ${adlar[s + 1]}` : `${sy(p)} puan · en yüksek rütbe`}</span></div><u><i style="width:${son ? Math.min(100, 100 * p / son) : 100}%"></i></u></li></ul>
  <details class="rzd"><summary>Bütün rütbeler</summary><ul class="rzg">${adlar.map((a, i) => `<li class="${i <= s ? "" : "yok"}"><i class="rz" style="--a:${RUTBE[i]}">${cizgi(IM[i])}</i><div><b>${a}</b><span>${i <= s ? "Kazanıldı" : sy(ESIK[i]) + " puanda"}</span></div></li>`).join("")}</ul><p class="not">Puan: her dakika çalışma ve dinleme 1, her soru 1, okunan konu 10, aktif gün 15, test 20, biten oyun 2, kazanılan oyun 5 puan daha.</p></details></section>`;
};
// Profil açılırken istek öne alınır; son sayılar saklanır, sayfa beklemeden dolar.
const hazir = {}, bk = id => "bilgin-rz-" + id;
App.rozetOn = id => (hazir[id] ||= sayilar(id).finally(() => setTimeout(() => delete hazir[id], 15e3)));
async function profilRozet(el, id) {
  el.dataset.u = id; const cizR = m => {
    // Kendi oyunların cihazdan da okunur: sunucudaki sayım geriden gelebilir.
    if (m) { const oy = id === App.uye.id && App.oku().oy; if (oy) { m.oyun = Math.max(+m.oyun || 0, oy.n); m.galip = Math.max(+m.galip || 0, oy.g); m.cesit = Math.max(+m.cesit || 0, oy.l.length); }
      for (const k of ["sn", "dinle", "cevap", "test", "konu", "gun", "bag", "oyun", "galip", "cesit"]) m[k] = +m[k] || 0;
      const p = puan(m); herkes[id] = [seviye(p), m.sahip || m.yildiz ? 1 : 0, m.rol, FAAL.map(([, , , f, e]) => e.filter(x => f(m) >= x).length).join(""), p]; App.rozetTaze(); }
    const h = App.rozetBlok(id, m); if (el.rz !== h) { el.rz = h; el.innerHTML = h; }
  };
  const benim = id === App.uye.id; let e = null; if (benim) try { e = JSON.parse(sessionStorage.getItem(bk(id))); } catch {} if (e || !benim) cizR(e);
  const m = await App.rozetOn(id); if (!el.isConnected || el.dataset.u !== id) return; if (m && benim) try { sessionStorage.setItem(bk(id), JSON.stringify(m)); } catch {} cizR(m);
}

App.yildizYaz = (id, v) => { if (herkes[id]) { herkes[id][1] = v ? 1 : 0; App.rozetTaze(); } };
