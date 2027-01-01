// Paketten sonra: stil.css adresine içeriğinin özeti eklenir ki yeni sayfa hiçbir zaman eski stille açılmasın (tarayıcı ve sw önbelleği).
const fs = require("fs"), path = require("path"), K = process.argv[2], oku = f => fs.readFileSync(path.join(K, f), "utf8"), yaz = (f, s) => fs.writeFileSync(path.join(K, f), s);
const oz = require("crypto").createHash("sha256").update(oku("stil.css")).digest("hex").slice(0, 10), bir = (s, a, b) => { if (s.split(a).length !== 2) throw new Error("surum.js: bulunamadı: " + a); return s.replace(a, () => b); };
yaz("index.html", bir(oku("index.html"), 'href="stil.css"', `href="stil.css?v=${oz}"`));
let s = bir(oku("sw.js"), "    const c = await caches.open(AD), var_", `    // Başka sürümün stili istenirse bu sürümünki verilmez.\n    const st = e.request.url.match(/stil\\.css\\?v=(\\w+)/); if (st && st[1] !== "${oz}") return fetch(e.request);\n    const c = await caches.open(AD), var_`);
yaz("sw.js", s);
