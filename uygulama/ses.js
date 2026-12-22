// Türkçe sesli okuma: cihazın kendi sesini (Web Speech) kullanır. Metin kısa cümlelere bölünür, okunan satır işaretlenir.
const Ses = {
  sira: [], i: 0, durum: "dur", hiz: 1, no: 0, degis: null,
  var: () => "speechSynthesis" in window,
  sesler: () => speechSynthesis.getVoices(),
  // Doğal sesler önce gelir; üye kendi seçtiyse o kullanılır.
  trler() { const puan = v => (/natural|neural/i.test(v.name) ? 8 : 0) + (/online|network/i.test(v.name) ? 4 : 0) + (/enhanced|premium|yelda|emel|ahmet/i.test(v.name) ? 3 : 0) + (/google/i.test(v.name) ? 2 : 0); return this.sesler().filter(v => /^tr/i.test(v.lang)).sort((a, b) => puan(b) - puan(a)); },
  // Sesler cihazdan gelir; adı bilinenler kadın / erkek diye yazılır, bilinmeyenler numaralanır.
  cins: v => /female|kad[ıi]n|yelda|emel|filiz|seda/i.test(v.name) ? "Kadın" : /\bmale\b|erkek|ahmet|tolga/i.test(v.name) ? "Erkek" : "",
  secim() {
    const l = this.trler(); if (!l.length) return ""; let n = 0; const se = this.turkce();
    const sec = l.map(v => `<option value="${v.name.replace(/["<]/g, "")}" ${v === se ? "selected" : ""}>${this.cins(v) ? this.cins(v) + " sesi" : "Türkçe ses " + ++n}</option>`);
    const yok = n ? [] : ["Kadın", "Erkek"].filter(c => !l.some(v => this.cins(v) === c)).map(c => `<option disabled>${c} sesi: cihazda yok</option>`);
    return `<select data-s="ad" aria-label="Seslendiren">${sec.join("")}${yok.join("")}</select>`;
  },
  ayar(k, v) { try { if (v === undefined) return localStorage.getItem("emir-ses-" + k); localStorage.setItem("emir-ses-" + k, v); } catch { return null; } },
  turkce() { const t = this.trler(); return t.find(v => v.name === this.ayar("ad")) || t[0]; },
  temiz(s) {
    const DE = { 2: "ikide", 3: "üçte", 4: "dörtte", 5: "beşte", 6: "altıda", 7: "yedide", 8: "sekizde", 9: "dokuzda", 10: "onda", 11: "on birde", 12: "on ikide", 14: "on dörtte", 16: "on altıda", 20: "yirmide" };
    const B = { cm: "santimetre", mm: "milimetre", km: "kilometre", kg: "kilogram", mg: "miligram", mL: "mililitre", m: "metre", g: "gram", L: "litre", TL: "lira", dk: "dakika" };
    const K = [[/\bvb\./g, "ve benzeri"], [/\bvs\./g, "vesaire"], [/\b[Öö]rn\./g, "örneğin"], [/\bDr\./g, "doktor"], [/\bM\.?Ö\.?(?=\s|$)/g, "milattan önce"], [/\bM\.?S\.?(?=\s|$)/g, "milattan sonra"], [/\bT\.C\./g, "Türkiye Cumhuriyeti"], [/km\/sa\b/g, "kilometre bölü saat"], [/cm²/g, "santimetrekare"], [/m²/g, "metrekare"], [/°C/g, " santigrat derece"], [/°/g, " derece"], [/%\s?(\d+)/g, "yüzde $1"], [/\s[–—]\s/g, ", "], [/→/g, ", "]];
    for (const [a, b] of K) s = s.replace(a, b);
    return s.replace(/\[\[.*?\]\]/g, " ").replace(/(\d)\.(?=\d{3}(?!\d))/g, "$1").replace(/(\d\d)\.(\d\d)(?!\d)/g, "$1 $2")
      .replace(/(\d+)\/(\d+)/g, (m, a, b) => DE[b] ? DE[b] + " " + a : a + " bölü " + b)
      .replace(/(\d) ?(cm|mm|km|kg|mg|mL|TL|dk|m|g|L)(?![\wçğıöşü])/g, (m, a, b) => a + " " + B[b])
      .replace(/ ?× ?/g, " çarpı ").replace(/ ?÷ ?/g, " bölü ").replace(/ ?= ?/g, " eşittir ").replace(/ \+ /g, " artı ").replace(/(\d) - (?=\d)/g, "$1 eksi ")
      .replace(/ < /g, " küçüktür ").replace(/ > /g, " büyüktür ").replace(/_{2,}|\( \)/g, " boşluk ").replace(/["“”]/g, "").replace(/TBMM/g, "Türkiye Büyük Millet Meclisi").replace(/\s+/g, " ").replace(/ ([.,:;!?])/g, "$1").trim();
  },
  dil(s) { const e = (s.match(/\b(I|I'm|is|isn't|are|am|the|a|an|can|can't|don't|do|does|like|have|has|got|it|it's|she|he|her|his|my|your|you|they|we|what|where|from|in|on|under|at|yes|no|please|open|close|be|up|down|to|and|some|of)\b/gi) || []).length; const t = (s.match(/[çğışöüÇĞİŞÖÜ]/g) || []).length + (s.match(/\b(ve|bir|ile|sonra|gelir|denir|kurulur)\b/gi) || []).length * 2; return e * 2 > t ? "en" : "tr"; },
  parca(metin, ing) {
    const c = this.temiz(metin).match(ing ? /[^.!?:;,()\/]+[.!?:;,()\/]*/g : /[^.!?:;]+[.!?:;]*/g) || [];
    // Uzun cümle virgüllerden bölünür: daha doğal nefes alır, uzun metin yarıda kesilmez.
    return c.flatMap(x => x.length > 170 ? x.match(/[^,]{1,170}(,|$)|[^,]+,?/g) || [x] : [x]).map(x => x.replace(/[()\/]/g, " ").trim()).filter(x => /[\wçğıöşü]/i.test(x)).map(x => [x, ing ? this.dil(x) : "tr"]);
  },
  baslat(ogeler, ing) { this.dur(); this.sira = ogeler.flatMap(([el, m]) => this.parca(m, ing).map(([x, d]) => ({ el, x, d }))); this.i = 0; this.devam(); },
  devam() { if (!this.sira.length) return; this.durum = "oku"; this.no++; this.soyle(this.no); this.degis?.(); },
  soyle(no) {
    if (no !== this.no || this.durum !== "oku") return; const p = this.sira[this.i]; this.isaret(p?.el); if (!p) return this.dur();
    const u = new SpeechSynthesisUtterance(p.x), v = p.d === "en" ? this.sesler().find(v => /^en/i.test(v.lang)) : this.turkce();
    u.lang = p.d === "en" ? "en-US" : "tr-TR"; if (v) u.voice = v; u.rate = this.hiz; 
    let bitti = false; const son = () => { if (bitti || no !== this.no) return; bitti = true; this.i++; this.soyle(no); };
    u.onend = son; u.onerror = e => { if (/not-allowed|unavailable|synthesis-failed/.test(e.error)) { if (no === this.no) { this.dur(); this.degis?.("Ses çalınamadı. Cihazının sesli okuma ayarlarını kontrol et."); } } else son(); };
    this.u = u; speechSynthesis.speak(u); // this.u: bazı tarayıcılar referanssız sesi yarıda keser
  },
  isaret(el) { document.querySelectorAll(".oku").forEach(x => x.classList.remove("oku")); if (el) { el.classList.add("oku"); const r = el.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) el.scrollIntoView({ block: "center", behavior: "smooth" }); } },
  duraklat() { this.durum = "bekle"; this.no++; speechSynthesis.cancel(); this.degis?.(); },
  dur() { if (!this.var()) return; this.durum = "dur"; this.no++; this.i = 0; speechSynthesis.cancel(); this.isaret(); this.degis?.(); },
  // Bir bölümün üstüne okuma çubuğu koyar. al(): [[öğe, metin], ...]
  cubuk(kutu, al, ing) {
    if (!this.var()) { kutu.innerHTML = "<p>Bu tarayıcı sesli okumayı desteklemiyor.</p>"; return; }
    let hata = ""; const ciz = () => {
      if (!kutu.isConnected) return; const o = this.durum;
      kutu.innerHTML = `<button data-a="oku" class="${o === "oku" ? "" : "pri"}">${o === "oku" ? "Duraklat" : o === "bekle" ? "Devam" : "▶ Dinle"}</button>${o === "dur" ? "" : `<button data-a="dur">Durdur</button>`}${this.secim()}<select id="hiz" aria-label="Okuma hızı">${[[.75, "Yavaş"], [1, "Normal"], [1.25, "Hızlı"]].map(([v, a]) => `<option value="${v}" ${v === this.hiz ? "selected" : ""}>${a}</option>`).join("")}</select>${hata || (this.sesler().length && !this.turkce()) ? `<p>${hata || "Bu cihazda Türkçe ses yüklü görünmüyor. Ayarlar'da metin okuma (seslendirme) bölümünden Türkçe sesi indirebilirsin."}</p>` : ""}`;
    };
    this.degis = h => { hata = h || ""; const f = document.activeElement?.dataset?.a; ciz(); if (f) (kutu.querySelector(`[data-a=${f}]`) || kutu.querySelector("button"))?.focus({ preventScroll: true }); }; ciz();
    speechSynthesis.onvoiceschanged = () => this.durum === "dur" && ciz();
    kutu.onclick = e => { const a = e.target.dataset.a; if (a === "dur") this.dur(); else if (a === "oku") this.durum === "oku" ? this.duraklat() : this.durum === "bekle" ? this.devam() : this.baslat(al(), ing); };
    kutu.onchange = e => { if (e.target.dataset.s) this.ayar(e.target.dataset.s, e.target.value); else this.hiz = +e.target.value; if (this.durum === "oku") { this.no++; speechSynthesis.cancel(); this.devam(); } };
  }
};
addEventListener("pagehide", () => Ses.dur());
