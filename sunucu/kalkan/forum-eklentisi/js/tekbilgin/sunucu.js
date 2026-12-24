// Forum panelindeki canlı sunucu durumu: ekrandayken 5 saniyede bir küçük bir yanıt alır, sekme arkadayken durur.
(function () {
  "use strict";
  var K = document.getElementById("tbs-canli"); if (!K || !window.fetch) return;
  var V = JSON.parse(K.dataset.v), T = JSON.parse(K.dataset.temel), IK = K.dataset.ikon, A = ["forum", "wp", "bilgin"], AD = { forum: "Forum", wp: "Blog", bilgin: "Bilgin" };
  var ping = null, cpu = null, bek = null, onceki = null, son = 0, hata = 0, gorunur = true, sec = null;
  var $ = function (s) { return K.querySelector(s); };
  var kac = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var ikon = function (a) { return '<svg aria-hidden="true"><use href="' + IK + "#" + a + '"/></svg>'; };
  var tas = function (a) { return '<span class="tbs-ik">' + ikon(a) + "</span>"; };
  var sayi = function (n, o) { return n.toLocaleString("tr-TR", { maximumFractionDigits: o || 0 }); };
  var sure = function (ms) { return ms < 1000 ? sayi(ms) + " ms" : sayi(ms / 1000, 1) + " sn"; };
  var saat = function (sn) { return new Date(sn * 1000).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }); };
  // Bir dakikalık satır: [dakika, forum n w c y, blog n w c y, bilgin n w c y]
  var al = function (d, a) { var i = 1 + a * 4; return { n: d[i], w: d[i + 1], c: d[i + 2], y: d[i + 3] }; };
  var topla = function (l, a) { return l.reduce(function (t, d) { var x = al(d, a); t.n += x.n; t.w += x.w; t.c += x.c; t.y += x.y; return t; }, { n: 0, w: 0, c: 0, y: 0 }); };
  // 0 normal, 1 yavaş, 2 çok yavaş: uygulamanın kendi 24 saatlik ortalamasına göre
  var derece = function (ms, a) { var t = Math.max(T[A[a]] || 0, 100); return ms > Math.max(5 * t, 2000) ? 2 : ms > Math.max(2.5 * t, 600) ? 1 : 0; };

  function yavaslamalar() {
    var l = [];
    A.forEach(function (ad, a) {
      var o = null;
      V.dk.forEach(function (d) {
        var x = al(d, a), ms = x.n ? x.w / x.n : 0;
        if (x.n < 3 || !derece(ms, a)) return;
        if (o && d[0] - o.son <= 2) { o.son = d[0]; o.w += x.w; o.n += x.n; o.k = Math.max(o.k, derece(ms, a)); } else l.push(o = { ad: ad, bas: d[0], son: d[0], w: x.w, n: x.n, k: derece(ms, a) });
      });
    });
    return l.sort(function (a, b) { return b.son - a.son; });
  }

  function neden(enk) {
    if (V.disk > 150) return "sunucunun diski geç yanıt veriyor (" + sure(V.disk) + ")";
    if (cpu !== null && cpu > 85 || V.cek && V.yuk / V.cek > .9) return "sunucunun işlemcisi dolu (diğer sitelerle ortak)";
    if (bek !== null && bek > 20) return "sunucu diski bekliyor";
    if (V.mem > 93) return "sunucunun belleği dolmak üzere";
    var s = topla(V.dk.slice(-4), enk), g = topla(V.dk.slice(0, -4), enk);
    if (g.n && s.n / 4 > 3 * g.n / 56) return "istek sayısı birden arttı";
    return s.c / 1000 > .6 * s.w ? "sayfalar çok işlem yapıyor" : "veritabanı ya da dış bağlantı bekleniyor";
  }

  function kutu(ik, ad, deger, alt, sinif) { return '<div class="tbs-kart ' + (sinif || "") + '">' + tas(ik) + "<span>" + ad + "</span><b>" + deger + "</b><small>" + alt + "</small></div>"; }

  function ciz() {
    var s = V.dk.slice(-4), enk = -1, enk_d = 0, h = "", toplam = 0;
    A.forEach(function (ad, a) {
      var x = topla(s, a), ms = x.n ? x.w / x.n : null, d = ms === null || x.n < 5 ? 0 : derece(ms, a), t = T[ad];
      toplam += x.n; if (d > enk_d) { enk_d = d; enk = a; }
      h += kutu(ad, AD[ad], ms === null ? "–" : sure(ms), d ? (d > 1 ? "çok yavaş" : "yavaş") + ", normali " + sure(t) : ms === null ? "son 4 dk istek yok" : t ? "günlük ort. " + sure(t) : "", "is-" + ad + (d ? " tbs-d" + d : ""));
    });
    h += kutu("istek", "İstek", sayi(toplam / Math.max(1, 3 + (V.z % 60) / 60), 0) + "<em>/dk</em>", "PHP çalıştıran");
    h += kutu("islemci", "İşlemci", cpu === null ? "%" + sayi(100 * V.yuk / (V.cek || 1)) : "%" + sayi(cpu), cpu === null ? "ölçülüyor" : "bütün sunucu", cpu > 85 ? "tbs-d1" : "");
    h += kutu("bellek", "Bellek", "%" + V.mem, "bütün sunucu", V.mem > 93 ? "tbs-d1" : "");
    h += kutu("disk", "Disk yanıtı", sayi(V.disk, V.disk < 10 ? 1 : 0) + "<em> ms</em>", V.disk > 150 ? "yavaş yanıt" : "kısa yazma", V.disk > 150 ? "tbs-d1" : "");
    h += kutu("ag", "Bağlantın", ping === null ? "–" : sayi(ping) + "<em> ms</em>", "senden sunucuya");
    var kap = $(".tbs-hizlar"), oy = [].findIndex.call(kap.children, function (e) { return e.querySelector(".tbs-oyna"); }); kap.innerHTML = h;
    if (oy >= 0) kap.children[oy].firstChild.classList.add("tbs-oyna");
    var b = $(".tbs-durum"); b.className = "tbs-durum tbs-d" + enk_d;
    b.innerHTML = tas(enk_d ? "uyari" : "tamam") + "<div><b>" + (enk_d ? AD[A[enk]] + (enk_d > 1 ? " şu an çok yavaş" : " şu an yavaşladı") : "Site normal hızda") + "</b>" + (enk_d ? "<small>Olası neden: " + neden(enk) + "</small>" : "") + "</div>";
    $(".tbs-canli").textContent = hata > 1 ? "canlı veri kesildi" : "canlı, " + new Date(V.z * 1000).toLocaleTimeString("tr-TR", { timeZone: "Europe/Istanbul" });
    grafik();
    var y = yavaslamalar(), l = $(".tbs-olay");
    l.innerHTML = y.length ? y.slice(0, 6).map(function (o) { return '<li class="tbs-d' + o.k + '">' + ikon("uyari") + "<b>" + saat(o.bas * 60) + (o.son > o.bas ? "–" + saat(o.son * 60 + 60) : "") + "</b> " + AD[o.ad] + ", ortalama " + sure(o.w / o.n) + "</li>"; }).join("") : '<li class="tbs-d0">' + ikon("tamam") + "Son bir saatte yavaşlama olmadı.</li>";
    $(".tbs-yavas").innerHTML = V.yavas.length ? V.yavas.slice(0, 8).map(function (x) { return "<tr><td>" + saat(x.z) + "</td><td>" + AD[x.u] + "<small>" + kac(x.a) + "</small></td><td>" + sure(x.w) + "<small>işlemci " + sure(x.c) + "</small></td></tr>"; }).join("") : "<tr><td>Kayıtlı yavaş sayfa yok.</td></tr>";
  }

  // Son bir saatin yanıt süresi: her uygulama bir çizgi
  var R = { forum: "var(--f)", wp: "var(--w)", bilgin: "var(--b)" }, W = 600, H = 130, S = 40, U = 8;
  function grafik() {
    var kap = $(".tbs-grafik"); if (!kap.clientWidth) return; var w = Math.max(280, kap.clientWidth), d = V.dk.slice(0, -1), en = 200; W = w;
    var seri = A.map(function (ad, a) { return d.map(function (x) { var v = al(x, a); return v.n ? v.w / v.n : null; }); });
    var hep = [].concat.apply([], seri).filter(function (v) { return v !== null; }).sort(function (a, b) { return a - b; });
    if (hep.length) en = Math.max(200, hep[hep.length - 1]);
    var adim = [100, 200, 250, 500, 1000, 2000, 5000, 10000, 20000, 60000].find(function (x) { return en / x <= 3; }) || en; en = Math.ceil(en / adim) * adim;
    var X = function (i) { return S + (w - S - 8) * i / (d.length - 1); }, Y = function (v) { return U + (H - U - 20) * (1 - v / en); }, h = "";
    for (var g = 0; g <= en; g += adim) h += '<line x1="' + S + '" x2="' + (w - 8) + '" y1="' + Y(g) + '" y2="' + Y(g) + '" class="tbs-iz"/><text x="' + (S - 5) + '" y="' + (Y(g) + 4) + '" text-anchor="end">' + (g >= 1000 ? sayi(g / 1000, 1) + " sn" : g || "0 ms") + "</text>";
    [0, 20, 40, d.length - 1].forEach(function (i, n) { h += '<text x="' + X(i) + '" y="' + (H - 4) + '" text-anchor="' + (n ? n > 2 ? "end" : "middle" : "start") + '">' + saat(d[i][0] * 60) + "</text>"; });
    seri.forEach(function (l, a) {
      var p = "", o = -9; l.forEach(function (v, i) { if (v === null) return; p += (i - o > 5 ? "M" : "L") + X(i).toFixed(1) + " " + Y(v).toFixed(1); o = i; });
      if (p) h += '<path d="' + p + '" style="stroke:' + R[A[a]] + '"/>';
    });
    h += '<g class="tbs-sec"></g>';
    kap.querySelector("svg").setAttribute("viewBox", "0 0 " + w + " " + H); kap.querySelector("svg").innerHTML = h;
    kap.x = X; kap.y = Y; kap.seri = seri; kap.d = d; goster();
  }
  function goster() {
    var kap = $(".tbs-grafik"), k = kap.querySelector(".tbs-ipucu"), g = kap.querySelector(".tbs-sec"); if (sec === null || !kap.d) { k.hidden = true; if (g) g.innerHTML = ""; return; }
    var i = sec, x = kap.x(i);
    g.innerHTML = '<line x1="' + x + '" x2="' + x + '" y1="' + U + '" y2="' + (H - 20) + '" class="tbs-imlec"/>' + kap.seri.map(function (l, a) { return l[i] === null ? "" : '<circle r="4" cx="' + x + '" cy="' + kap.y(l[i]) + '" style="fill:' + R[A[a]] + '"/>'; }).join("");
    k.hidden = false; k.innerHTML = "<b>" + saat(kap.d[i][0] * 60) + "</b>" + A.map(function (ad, a) { var v = al(kap.d[i], a); return '<span class="is-' + ad + '"><i></i>' + AD[ad] + " <b>" + (v.n ? sure(v.w / v.n) : "–") + "</b> " + v.n + " istek</span>"; }).join("");
    k.style.left = Math.max(0, Math.min(W - k.offsetWidth, x - k.offsetWidth / 2)) + "px";
  }
  var gr = $(".tbs-grafik"), nere = function (e) { var r = gr.getBoundingClientRect(); sec = Math.max(0, Math.min(58, Math.round((e.clientX - r.left - S) / (W - S - 8) * 58))); goster(); };
  gr.addEventListener("pointermove", nere); gr.addEventListener("pointerdown", nere); gr.addEventListener("pointerleave", function () { sec = null; goster(); });
  gr.addEventListener("keydown", function (e) { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault(); sec = Math.max(0, Math.min(58, (sec === null ? 58 : sec) + (e.key === "ArrowLeft" ? -1 : 1))); goster(); });
  gr.addEventListener("blur", function () { sec = null; goster(); });

  function sor() {
    if (document.hidden || !gorunur || !K.open || Date.now() - son < 4500) return;
    son = Date.now(); var t = performance.now();
    fetch(K.dataset.adres, { credentials: "same-origin", cache: "no-store" }).then(function (r) { ping = performance.now() - t; if (r.status === 403) { clearInterval(z); hata = 9; } if (!r.ok) throw 0; return r.json(); }).then(function (v) {
      if (V.cpu && v.cpu && v.cpu[0] > V.cpu[0]) onceki = V.cpu;
      if (onceki && v.cpu) { var f = v.cpu[0] - onceki[0]; if (f > 0) { cpu = Math.max(0, 100 * (1 - (v.cpu[1] - onceki[1]) / f)); bek = 100 * (v.cpu[2] - onceki[2]) / f; } }
      V = v; hata = 0; ciz();
    }).catch(function () { hata++; if (hata > 1) ciz(); });
  }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { gorunur = e[e.length - 1].isIntersecting; if (gorunur) sor(); }).observe(K);
  document.addEventListener("visibilitychange", sor); addEventListener("resize", grafik);
  // Başlığa ya da karta dokununca simgesi oynar; açık ve kapalı bölümler hatırlanır.
  var D = document.getElementById("sunucu-durumu"), AN = "tbsAcik", acik = {};
  try { acik = JSON.parse(localStorage.getItem(AN)) || {}; } catch (e) {}
  D.addEventListener("click", function (e) {
    var h = e.target.closest(".tbs-k > summary, .tbs-kart, .tbs-ana, .tbs-durum"), i = h && h.querySelector(".tbs-ik"); if (!i) return;
    i.classList.remove("tbs-oyna"); void i.getBoundingClientRect(); i.classList.add("tbs-oyna"); setTimeout(function () { [].forEach.call(D.querySelectorAll(".tbs-oyna"), function (x) { x.classList.remove("tbs-oyna"); }); }, 750);
  });
  [].forEach.call(D.querySelectorAll(".tbs-k"), function (k) {
    if (k.id in acik) k.open = acik[k.id];
    k.addEventListener("toggle", function () { acik[k.id] = k.open; try { localStorage.setItem(AN, JSON.stringify(acik)); } catch (e) {} if (k === K && k.open) { ciz(); sor(); } });
  });
  ciz(); var z = setInterval(sor, 5000); setTimeout(sor, 1200);
})();
