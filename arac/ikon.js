// Uygulama simgesi: Tek Bilgin işareti, "Bilgin" yazısı ve altında açık kitap.
// Kullanım: NODE_PATH=$(npm root -g) node arac/ikon.js
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const veri = f => fs.readFileSync(path.join(__dirname, "..", f)).toString("base64");
const KITAP = `<svg viewBox="0 0 220 74" width="270" style="display:block;margin-top:6px">
  <path d="M4 14 Q4 8 10 8 Q70 -2 110 20 Q150 -2 210 8 Q216 8 216 14 L216 62 Q216 68 210 67 Q150 56 110 72 Q70 56 10 67 Q4 68 4 62Z" fill="#103452"/>
  <path d="M14 15 Q66 7 105 26 L105 62 Q66 46 14 56Z" fill="#fff"/><path d="M206 15 Q154 7 115 26 L115 62 Q154 46 206 56Z" fill="#fff"/>
  <g stroke="#00a8f0" stroke-width="3.5" stroke-linecap="round" fill="none">
    <path d="M26 26 Q62 22 94 35"/><path d="M26 39 Q62 35 94 48"/><path d="M194 26 Q158 22 126 35"/><path d="M194 39 Q158 35 126 48"/></g></svg>`;
(async () => {
  const b = await chromium.launch(), s = await b.newPage({ viewport: { width: 512, height: 512 } });
  // oran: içeriğin ölçeği (maskeli simgede kenar payı büyük)
  for (const [n, oran, ad] of [[192, 1, "192"], [512, 1, "512"], [512, .76, "maske-512"], [180, .98, "apple-180"]]) {
    await s.setContent(`<style>@font-face{font-family:N;src:url(data:font/woff2;base64,${veri("uygulama/yazi/nunito-latin-800-normal.woff2")})}*{margin:0}body{width:512px;height:512px;background:#eaf6ff;display:flex;align-items:center;justify-content:center}</style>
    <div style="display:flex;flex-direction:column;align-items:center;transform:scale(${oran})"><img src="data:image/png;base64,${veri("arac/isaret.png")}" style="width:370px"><div style="font:800 132px/1 N;color:#103452;margin-top:6px">Bilgin</div>${KITAP}</div>`);
    await s.evaluate(() => document.fonts.ready);
    const buyuk = await s.screenshot();
    await s.setContent(`<canvas width="${n}" height="${n}"></canvas>`);
    const u = await s.evaluate(async ([d, n]) => { const i = new Image(); i.src = "data:image/png;base64," + d; await i.decode(); const c = document.querySelector("canvas"), x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(i, 0, 0, n, n); return c.toDataURL("image/png").split(",")[1]; }, [buyuk.toString("base64"), n]);
    fs.writeFileSync(path.join(__dirname, "..", "uygulama/ikon", `bilgin2-${ad}.png`), Buffer.from(u, "base64"));
  }
  await b.close();
})();
