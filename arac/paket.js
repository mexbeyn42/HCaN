// Yayın için index.html'deki betikleri tek dosyada birleştirir. Kullanım (yayinla.sh çağırır): node arac/paket.js <yayın klasörü>
// Dosya adı içeriğe göre değişir: içerik aynıysa cihazdaki kopya kullanılır, değiştiyse eskisiyle karışmaz.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), k = process.argv[2];
const oz = b => crypto.createHash("sha256").update(b).digest("hex").slice(0, 10);
let h = fs.readFileSync(path.join(k, "index.html"), "utf8");
const l = [...h.matchAll(/<script src="([\w\/.-]+\.js)"><\/script>\n?/g)];
if (l.length < 40) throw new Error("index.html içinde betikler bulunamadı");
const js = l.map(m => `// ${m[1]}\n` + fs.readFileSync(path.join(k, m[1]), "utf8")).join("\n;\n"), ad = `paket-${oz(js)}.js`;
fs.writeFileSync(path.join(k, ad), js);
for (const m of l) h = h.replace(m[0], "");
h = h.replace("<!--paket-->", () => `<script defer src="${ad}"></script>`);
if (!h.includes(ad)) throw new Error("index.html içinde <!--paket--> yok");
fs.writeFileSync(path.join(k, "index.html"), h);
// sw.js: her dosyanın özeti yazılır; değişmeyen dosya yeniden indirilmez.
const f = path.join(k, "sw.js"), s = fs.readFileSync(f, "utf8"), o = {};
const gez = d => { for (const x of fs.readdirSync(path.join(k, d), { withFileTypes: true })) { const p = d ? d + "/" + x.name : x.name; if (x.isDirectory()) { if (["yazi", "ikon", "kitap"].includes(p)) gez(p); } else if (/\.(js|css|svg|png|webp|woff2|webmanifest|json)$/.test(p) && p !== "sw.js" && !l.some(m => m[1] === p)) o[p] = oz(fs.readFileSync(path.join(k, p))); } };
gez("");
const y = s.replace("/*OZET*/{}", () => JSON.stringify(o)); if (y === s) throw new Error("sw.js içinde özet yeri yok");
fs.writeFileSync(f, y); console.log(ad, l.length + " betik");
