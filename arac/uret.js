// Resim setini (ikonlar.js) ve sabit matematik sorularını üretir. Kullanım: node arac/uret.js <fluent icons.json> <circle-flags icons.json>
const fs = require("fs"), vm = require("vm"), U = __dirname + "/../uygulama/", D = U + "dersler/";
const src = fs.readdirSync(D).filter(f => f !== "ek-matematik-sorular.js").sort((a, b) => sira(a) - sira(b));
function sira(f) { return f.startsWith("ek-") ? 1 : f.startsWith("konu-") ? 2 : 0; }
const c = vm.createContext({ console });
let kod = fs.readFileSync(U + "cekirdek.js", "utf8"); for (const f of src) kod += "\n" + fs.readFileSync(D + f, "utf8");
const { KONU, URET } = vm.runInContext(kod + ";({KONU,URET})", c);
const BAY = JSON.parse(fs.readFileSync(process.argv[3])).icons, ULKE = { turkey: 'tr', germany: 'de', france: 'fr', italy: 'it', japan: 'jp', greece: 'gr', bulgaria: 'bg', georgia: 'ge', iran: 'ir', iraq: 'iq', syria: 'sy', azerbaijan: 'az', kazakhstan: 'kz', kyrgyzstan: 'kg', uzbekistan: 'uz', turkmenistan: 'tm' };
const set = JSON.parse(fs.readFileSync(process.argv[2])), out = {}, yok = new Set();
const EK = ["books", "party-popper", "trophy", "locked", "waving-hand"];
for (const t of Object.values(KONU)) for (const r of t.r) for (const [i] of r.l || []) if (i[0] !== "=") EK.push(i);
for (const i of EK) {
  if (i.startsWith('flag-')) { const b = BAY[ULKE[i.slice(5)]]; b ? out[i] = `<svg viewBox="0 0 512 512" width="32" height="32">${b.body.replace(/(id="|url\(#|href="#)/g, '$1' + i)}</svg>` : yok.add(i); continue; }
  const x = set.icons[i] || set.icons[set.aliases?.[i]?.parent]; x ? out[i] = x.body : yok.add(i); }
if (yok.size) console.log("BULUNAMAYAN RESİM:", [...yok].join(" "));
fs.writeFileSync(U + "ikonlar.js", "// Fluent Emoji Flat, Microsoft, MIT lisansı. Bayraklar: circle-flags, MIT lisansı\nconst IKON = {\n" + Object.entries(out).map(([k, v]) => JSON.stringify(k) + ":" + JSON.stringify(v)).join(",\n") + "\n};\nwindow.App?.ikonGeldi();\n");
let s = 7; vm.runInContext("Math.random=()=>0", c); c.Math; vm.runInContext("{let s=12345;Math.random=()=>(s=(s*1103515245+12345)%2147483648)/2147483648}", c);
const n = x => String(x).replace(/\B(?=(\d{3})+$)/g, "."), rnd = a => a[(s = (s * 48271) % 2147483647) % a.length];
let m = "// arac/uret.js ile üretildi, elle değiştirme\nek(`\n";
for (const id in URET) {
  m += "## " + id + "\n"; const g = new Set(KONU[id].s.map(q => q.q)); let k = 0, dene = 0;
  while (k < 18 && dene++ < 6000) {
    const q = URET[id](); if (g.has(q.q) || (q.w && q.w.length < 2)) continue;
    let w = q.w;
    if (!w) {
      const a = String(q.a), h = new Set();
      if (/^\d+\/\d+$/.test(a)) { const [p, r] = a.split("/").map(Number); for (const x of [[p + 1, r], [p, r + 1], [p + 2, r], [r, p], [p, r + 2]]) h.add(x.join("/")); if (p > 1) h.add(p - 1 + "/" + r); }
      else if (/^\d\d\.\d\d$/.test(a)) { const [p, r] = a.split(".").map(Number), z = (x, y) => String(x).padStart(2, 0) + "." + String(y).padStart(2, 0); h.add(z(p % 11 + 1, r)); h.add(z(p, (r + 5) % 60)); h.add(z(p, (r + 15) % 60)); h.add(z(p % 11 + 1, (r + 10) % 60)); }
      else { const v = +a.replace(/\./g, ""), b = v >= 1000 ? [100, -100, 10, 1000, -10, 90] : v >= 100 ? [10, -10, 100, 1, -20, 20] : [1, -1, 2, 10, -2, 3]; for (const d of b) if (v + d > 0) h.add(n(v + d)); }
      h.delete(a); w = []; const l = [...h]; while (w.length < 3) { const x = rnd(l); if (!w.includes(x)) w.push(x); }
    }
    g.add(q.q); k++; m += `? ${q.q.replace(/ \(Örnek: [^)]*\)/, "")} | ${q.a} | ${w.join(" | ")}${q.y ? " = " + q.y : ""}\n`;
  }
}
fs.writeFileSync(D + "ek-matematik-sorular.js", m + "`);\n");
console.log("ikon", Object.keys(out).length, (fs.statSync(U + "ikonlar.js").size / 1024 | 0) + " KB");
