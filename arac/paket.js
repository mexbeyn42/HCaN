// Yayın için index.html'deki betikleri tek dosyada birleştirir. Kullanım (yayinla.sh çağırır): node arac/paket.js <yayın klasörü>
// Dosya adı içeriğe göre değişir: içerik aynıysa cihazdaki kopya kullanılır, değiştiyse eskisiyle karışmaz.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), k = process.argv[2];
// Boşluk ve açıklamalar atılır, yerel adlar kısalır; dosyalar arası ortak adlar değişmez.
const { execFileSync } = require("child_process"), SURUM = "esbuild@0.25.12";
const kucult = (y, tur) => { const c = execFileSync("npx", ["-y", SURUM, "--minify", "--charset=utf8", "--legal-comments=inline", "--loader=" + tur, ...(tur === "js" ? ["--target=es2022"] : [])], { input: y, maxBuffer: 1e8, stdio: ["pipe", "pipe", "inherit"] }).toString(); if (c.length < y.length / 3) throw new Error("küçültme bozuk"); return c; };
const oz = b => crypto.createHash("sha256").update(b).digest("hex").slice(0, 10);
let h = fs.readFileSync(path.join(k, "index.html"), "utf8");
const l = [...h.matchAll(/<script src="([\w\/.-]+\.js)"><\/script>\n?/g)];
if (l.length < 40) throw new Error("index.html içinde betikler bulunamadı");
// İki paket: dersler ve kütüphane seyrek değişir, uygulama sık değişir. Küçük bir güncellemede yalnız ikincisi iner.
const son = l.findIndex(m => m[1] === "ses.js"); if (son < 30) throw new Error("ses.js sırası beklenmedik");
const adlar = [l.slice(0, son), l.slice(son)].map(g => { const kisa = kucult(g.map(m => `// ${m[1]}\n` + fs.readFileSync(path.join(k, m[1]), "utf8")).join("\n;\n"), "js"), a = `paket-${oz(kisa)}.js`; fs.writeFileSync(path.join(k, a), kisa); return a; }), ad = adlar.join(" ");
// Pakete giren betikler yayında ikinci kez durmaz.
for (const m of l) { h = h.replace(m[0], ""); fs.unlinkSync(path.join(k, m[1])); }
h = h.replace("<!--paket-->", () => adlar.map(a => `<script defer src="${a}"></script>`).join("\n"));
if (!adlar.every(a => h.includes(a))) throw new Error("index.html içinde <!--paket--> yok");
fs.writeFileSync(path.join(k, "index.html"), h);
const kalan = d => { for (const x of fs.readdirSync(path.join(k, d), { withFileTypes: true })) { const p = path.join(d, x.name); if (x.isDirectory()) kalan(p); else if (/\.(js|css)$/.test(p) && p !== "sw.js" && !adlar.includes(p) && p !== "supabase.js") fs.writeFileSync(path.join(k, p), kucult(fs.readFileSync(path.join(k, p), "utf8"), p.split(".").pop())); } };
kalan("");
// sw.js: her dosyanın özeti yazılır; değişmeyen dosya yeniden indirilmez.
const f = path.join(k, "sw.js"), s = fs.readFileSync(f, "utf8"), o = {};
const gez = d => { for (const x of fs.readdirSync(path.join(k, d), { withFileTypes: true })) { const p = d ? d + "/" + x.name : x.name; if (x.isDirectory()) { if (["yazi", "ikon", "kitap"].includes(p)) gez(p); } else if (/\.(js|css|svg|png|webp|woff2|webmanifest|json)$/.test(p) && p !== "sw.js" && !l.some(m => m[1] === p)) o[p] = oz(fs.readFileSync(path.join(k, p))); } };
gez("");
const y = s.replace("/*OZET*/{}", () => JSON.stringify(o)); if (y === s) throw new Error("sw.js içinde özet yeri yok");
fs.writeFileSync(f, y); console.log(ad, l.length + " betik");
