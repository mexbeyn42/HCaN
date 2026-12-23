// index.html'deki satır içi betikler değişirse güvenlik kuralındaki özetler de yenilenir: node arac/csp.js
const fs = require("fs"), crypto = require("crypto"), f = __dirname + "/../uygulama/index.html";
const s = fs.readFileSync(f, "utf8");
const h = [...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${crypto.createHash("sha256").update(m[1]).digest("base64")}'`).join(" ");
const y = s.replace(/script-src 'self'[^;"]*/, `script-src 'self' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ ${h}`);
if (y !== s) { fs.writeFileSync(f, y); console.log("güncellendi"); if (process.argv[2] === "denetle") process.exit(1); }
