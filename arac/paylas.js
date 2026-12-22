// Paylaşım sayfaları ve önizleme resimleri. Kullanım: NODE_PATH=$(npm root -g) node arac/paylas.js
// Her konu için uygulama/p/<konu>.html ve uygulama/paylas/<konu>.jpg, ana bağlantı için ikon/onizleme2.jpg üretir.
const fs = require("fs"), vm = require("vm"), path = require("path"), { chromium } = require("playwright");
const kok = path.join(__dirname, "..", "uygulama"), ADRES = "https://mexbeyn42.github.io/HCaN/";
const oku = f => fs.readFileSync(path.join(kok, f), "utf8");
const c = { console }; vm.createContext(c);
const liste = oku("index.html").match(/src="(cekirdek\.js|konu-simge\.js|dersler\/[^"]+)"/g).map(x => x.slice(5, -1));
vm.runInContext(liste.map(oku).join("\n;\n") + "\n;this.D = DERS; this.S = KSIM", c);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tur = ["latin", "latin-ext"].map((k, i) => `@font-face{font-family:Y${i};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(kok, "yazi", `nunito-${k}-800-normal.woff2`)).toString("base64")});font-weight:800}`).join("");
const css = `<style>${tur}*{margin:0;box-sizing:border-box}body{font-family:Y0,Y1,sans-serif;font-weight:800;color:#fff}</style>`;
const isaret = "data:image/png;base64," + fs.readFileSync(path.join(kok, "ikon/bilgin2-512.png")).toString("base64");
(async () => {
  const b = await chromium.launch(), s = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await s.setContent(`${css}<div style="width:1200px;height:630px;background:#eaf6ff;display:flex;align-items:center;gap:60px;padding:0 70px;color:#103452"><img src="${isaret}" style="width:430px;height:430px"><div><div style="font-size:120px;line-height:1">Bilgin</div><div style="font-size:46px;margin-top:20px">4. sınıfın bütün dersleri<br>tek yerde</div></div></div>`);
  await s.evaluate(() => document.fonts.ready); await s.screenshot({ path: path.join(kok, "ikon/onizleme2.jpg"), type: "jpeg", quality: 85 });
  for (const d of ["p", "paylas"]) { fs.rmSync(path.join(kok, d), { recursive: true, force: true }); fs.mkdirSync(path.join(kok, d)); }
  await s.setViewportSize({ width: 800, height: 420 }); let n = 0;
  for (const d of c.D) for (const t of d.u.flatMap(u => u.k)) {
    await s.setContent(`${css}<div style="width:800px;height:420px;background:${d.renk};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 40px;gap:12px"><div style="font-size:130px;line-height:1.15">${c.S[t.id] || "📘"}</div><div style="font-size:${t.ad.length > 36 ? 36 : 46}px;line-height:1.2">${esc(t.ad)}</div><div style="font-size:25px;opacity:.9">${esc(d.ad)} · Bilgin</div></div>`);
    await s.evaluate(() => document.fonts.ready); await s.screenshot({ path: path.join(kok, "paylas", t.id + ".jpg"), type: "jpeg", quality: 72 });
    const baslik = esc(`${t.ad} · ${d.ad}`), aciklama = esc(`Bilgin'de 4. sınıf ${d.ad} konusu: anlatım, çalışma ve test.`);
    fs.writeFileSync(path.join(kok, "p", t.id + ".html"), `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><title>${baslik} · Bilgin</title><meta name="viewport" content="width=device-width,initial-scale=1">
<meta property="og:type" content="article"><meta property="og:site_name" content="Bilgin"><meta property="og:title" content="${baslik}"><meta property="og:description" content="${aciklama}">
<meta property="og:url" content="${ADRES}p/${t.id}.html"><meta property="og:image" content="${ADRES}paylas/${t.id}.jpg"><meta property="og:image:width" content="800"><meta property="og:image:height" content="420"><meta name="twitter:card" content="summary_large_image">
<script>location.replace("../#${t.id}")</script></head><body><p><a href="../#${t.id}">${baslik}</a></p></body></html>
`); n++;
  }
  await b.close(); console.log(n, "konu");
})();
