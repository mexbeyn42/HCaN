// Kendi sunucumuza (api/index.php) bağlanan küçük istemci. Uygulamanın geri kalanı değişmesin diye supabase.js ile aynı adları kullanır.
window.supabase = { createClient(url, anahtar, sec = {}) {
  const KAYIT = `sb-${new URL(url).hostname.split(".")[0]}-auth-token`, sakla = sec.auth?.persistSession !== false; let bellek = null;
  // Oturum her istekte cihazdan okunur: başka sekmede çıkış yapılınca burada da kapanır.
  const oku = () => { if (!sakla) return bellek; try { const x = JSON.parse(localStorage.getItem(KAYIT)); return x?.access_token ? x : null; } catch { return bellek; } };
  const yaz = o => { bellek = o; if (sakla) try { o ? localStorage.setItem(KAYIT, JSON.stringify(o)) : localStorage.removeItem(KAYIT); } catch {} };
  const adres = (is, ek = {}) => url + "index.php?" + new URLSearchParams({ is, ...ek });
  /** Ağ yoksa durum 0 döner; uygulama bunu "internet yok" diye anlar. */
  async function iste(is, govde, { ek, ham, sure = 20000, kapanis } = {}) {
    const j = oku()?.access_token, h = j ? { "X-Bilgin-Jeton": j } : {}; let r;
    if (!ham) h["Content-Type"] = "application/json"; else h["Content-Type"] = ham;
    try { r = await fetch(adres(is, ek), { method: "POST", headers: h, body: ham ? govde : JSON.stringify(govde ?? {}), credentials: "omit", cache: "no-store", keepalive: !!kapanis, signal: AbortSignal.timeout(sure) }); }
    catch (x) { return { data: null, status: 0, error: { name: "AuthRetryableFetchError", code: "", message: "Bağlantı yok", status: 0 } }; }
    let d = null, bozuk = false; try { d = await r.json(); } catch { bozuk = true; }
    if (r.ok && !bozuk) return { data: d, error: null, status: r.status };
    return { data: null, status: r.ok ? 502 : r.status, error: { name: "SunucuHatasi", code: d?.code || "", message: d?.message || "Sunucu cevap veremedi (" + r.status + ")", status: r.ok ? 502 : r.status } };
  }

  // ---- E-postadaki bağlantı: jeton bir kez oturuma çevrilir. Adresi uyelik.js temizler.
  const gelen = sakla && new URLSearchParams(location.hash.slice(1)), jeton = gelen && gelen.get("access_token"); let takas = null;
  if (jeton && gelen.get("type")) takas = iste("takas", { token: jeton }).then(r => { if (r.data?.session) yaz(r.data.session); else takas.olmadi = r.status ? "gecersiz" : "ag"; });
  const oturum = async is => { const r = await is; if (r.data?.session) yaz(r.data.session); return { data: { user: r.data?.user || r.data?.session?.user || null, session: r.data?.session || null }, error: r.error }; };
  const auth = {
    async getSession() { await takas; return { data: { session: takas?.olmadi ? null : oku() }, error: null }; },
    baglantiSorunu: () => takas?.olmadi || "",
    signInWithPassword: v => oturum(iste("giris", v)),
    signUp: ({ email, password, options }) => oturum(iste("kayit", { email, password, data: options?.data || {} })),
    async signOut({ scope = "global" } = {}) { const is = iste("cikis", { scope }, { kapanis: true, sure: 6000 }); if (scope !== "others") yaz(null); const r = await is; return { error: scope === "others" ? r.error : null }; },
    updateUser: v => iste("sifre", { password: v.password }).then(r => ({ data: { user: r.data?.user || null }, error: r.error })),
    resend: v => iste("yeniden", { email: v.email }), resetPasswordForEmail: email => iste("unuttum", { email }), signInWithOtp: v => iste("onay", { email: v.email }),
  };

  // ---- Mesaj ekleri
  const storage = { from: () => ({
    async upload(yol, dosya, o = {}) { const { data, error } = await iste("yukle", dosya, { ek: { y: yol }, ham: o.contentType || dosya.type, sure: 120000 }); return { data, error }; },
    async remove(l) { const { data, error } = await iste("ek-sil", { l }); return { data, error }; },
    async createSignedUrl(ad, sure) { const { data, error } = await iste("ek-bag", { ad, sure }); return { data: data && { signedUrl: new URL(data.yol, url).href, boyut: data.boyut, zaman: data.zaman }, error }; },
  }) };
  const functions = { invoke: (ad, o = {}) => iste(ad, o.body, { sure: 30000 }).then(({ data, error }) => ({ data, error })) };

  // ---- Canlı oyun odaları: açık kanalların hepsi tek istekte sorulur. Oyunda saniyede bir, yalnız çağrı beklenirken 6 saniyede bir, sekme gizliyken seyrek.
  const C = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, "0")).join(""), kanallar = new Set();
  let giden = [], birak = [], zam = 0, zamT = 0, calisiyor = false, hata = 0;
  const oyunda = () => [...kanallar].some(k => k.ad.startsWith("oyun-")), bekleme = () => hata ? Math.min(30000, 1000 * 2 ** hata) : document.hidden ? (oyunda() ? 5000 : 45000) : oyunda() ? 1000 : [...kanallar].every(k => k.durum) ? 6000 : 300;
  function planla(ms = bekleme()) { const t = Date.now() + ms; if (zam && zamT <= t) return; clearTimeout(zam); zam = 0; if (kanallar.size || giden.length || birak.length) { zamT = t; zam = setTimeout(yokla, ms); } }
  const durum = (k, d) => { if (k.durum === d || !kanallar.has(k)) return; k.durum = d; try { k.cb?.(d); } catch (x) { console.error(x); } };
  const olay = (k, tur, ad, v) => { for (const [t, a, f] of k.dinleyen) if (t === tur && a === ad) try { f(v); } catch (x) { console.error(x); } };
  async function yokla(kapanis) {
    clearTimeout(zam); zam = 0; if (calisiyor && !kapanis) return; if (!sakla || !oku()) { if (kanallar.size) planla(5000); const g = giden; giden = []; for (const x of g) x.bitti("error"); return; }
    const g = giden, b = birak, l = [...kanallar].filter(k => k.abone); giden = []; birak = []; if (!l.length && !g.length && !b.length) return;
    if (!kapanis) calisiyor = true;
    const r = await iste("kanal", { c: C, k: l.map(k => ({ ad: k.ad, son: k.son, ...(k.iz ? { a: k.anahtar, iz: k.iz } : {}) })), g: g.map(x => ({ k: x.ad, e: x.e, v: x.v })), b }, { sure: 10000, kapanis: kapanis === true });
    if (kapanis === true) return; calisiyor = false;
    if (r.error) {
      hata = Math.min(hata + 1, 5); birak = [...b, ...birak];
      if (hata > 1 || r.status) for (const k of l) durum(k, "CHANNEL_ERROR");
    } else {
      hata = 0;
      for (const k of l) {
        const c = r.data.k[k.ad]; if (!c || !kanallar.has(k)) continue; k.son = c.son;
        const kisi = JSON.stringify(c.p), degisti = kisi !== k.kisi; k.kisi = kisi; k.kisiler = c.p; durum(k, "SUBSCRIBED");
        if (degisti && kanallar.has(k)) olay(k, "presence", "sync");
        for (const [e, v] of c.l) if (kanallar.has(k)) olay(k, "broadcast", e, { type: "broadcast", event: e, payload: v });
      }
    }
    for (const x of g) x.bitti(r.error ? "error" : "ok");
    planla(giden.length || birak.length ? 20 : bekleme());
  }
  function channel(ad, o = {}) {
    const k = {
      ad, anahtar: o.config?.presence?.key || "", dinleyen: [], son: null, iz: null, kisi: null, kisiler: {}, durum: "", abone: false,
      on(tur, { event }, f) { k.dinleyen.push([tur, event, f]); return k; },
      subscribe(cb) { k.cb = cb; k.abone = true; kanallar.add(k); planla(10); return k; },
      send({ event, payload }) { return new Promise(bitti => { giden.push({ ad: ad, e: event, v: JSON.parse(JSON.stringify(payload)), bitti }); if (giden.length > 60) giden.shift().bitti("error"); if (!calisiyor) planla(20); }); },
      async track(v) { k.iz = v; planla(20); return "ok"; }, async untrack() { k.iz = null; birak.push(ad); planla(20); return "ok"; },
      presenceState: () => Object.fromEntries(Object.entries(k.kisiler).map(([a, v]) => [a, [v]])),
    }; return k;
  }
  async function removeChannel(k) { if (!kanallar.delete(k)) return "ok"; if (k.iz) birak.push(k.ad); k.abone = false; planla(20); return "ok"; }
  if (sakla) {
    document.addEventListener("visibilitychange", () => { if (!document.hidden && kanallar.size) { hata = 0; planla(20); } });
    addEventListener("online", () => { hata = 0; if (kanallar.size) planla(20); });
    // Sayfa kapanırken odadan çıkılır; geri gelinirse (telefonda) yeniden girilir.
    addEventListener("pagehide", () => { const l = [...kanallar].filter(k => k.iz); if (!l.length) return; birak.push(...l.map(k => k.ad)); for (const k of l) k.abone = false; yokla(true); for (const k of l) k.abone = true; });
    addEventListener("pageshow", e => { if (e.persisted) planla(20); });
  }
  return { rpc: (fn, a) => iste("rpc", a, { ek: { ad: fn } }), auth, storage, functions, channel, removeChannel };
} };
