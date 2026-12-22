// uygulama/harita-veri.js dosyasını üretir. Kullanım: node arac/harita.js <node_modules klasörü>
// Gerekli paketler: turkey-map-react (MIT), world-atlas (ISC, Natural Earth verisi), topojson-client (ISC).
const fs = require("fs"), path = require("path"), nm = path.resolve(process.argv[2]);
const iller = require(nm + "/turkey-map-react/lib/data").cities;
const topo = require(nm + "/topojson-client");
const yaz = n => +n.toFixed(1);
// İl sınırları: eğrilerin uç noktaları alınır, birbirine çok yakın noktalar atlanır.
const tr = {}; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
for (const c of iller) {
  let d = "";
  for (const parca of c.path.split(/(?=M)/)) {
    const P = [];
    for (const [, k, a] of parca.matchAll(/([MCL])([^MCLz]*)/g)) { const s = a.trim().split(/[\s,]+/).map(Number), adim = k === "C" ? 6 : 2; for (let i = adim - 2; i < s.length; i += adim) P.push([s[i], s[i + 1]]); }
    const Q = P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 0 && (i % 2 === 0 || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 2));
    for (const [x, y] of Q) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    if (Q.length > 2) d += "M" + Q.map(p => yaz(p[0]) + " " + yaz(p[1])).join("L") + "Z";
  }
  tr[c.plateNumber] = [c.name, d];
}
const kutu = [x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8].map(Math.round);
// Ülkeler: düz (eşit dikdörtgen) izdüşüm. pencere = [boylam1, enlem1, boylam2, enlem2]
function harita(dosya, pencere, olcek, sx) {
  const w = require(nm + "/world-atlas/" + dosya), [a, b, c, e] = pencere, out = [];
  for (const f of topo.feature(w, w.objects.countries).features) {
    if (f.properties.name === "Antarctica") continue;
    const P = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates; let d = "";
    for (const [halka] of P) {
      if (!halka.some(([x, y]) => x >= a && x <= c && y >= b && y <= e)) continue;
      let onceki, n = 0, s = "";
      for (let [x, y] of halka) {
        x = Math.min(c + 2, Math.max(a - 2, x)); y = Math.min(e + 2, Math.max(b - 2, y));
        const q = [yaz((x - a) * sx * olcek), yaz((e - y) * olcek)];
        // Tarih çizgisini geçen parçalar haritayı boydan boya kesmesin.
        const atla = onceki && Math.abs(q[0] - onceki[0]) > 180 * olcek;
        if (onceki && !atla && Math.hypot(q[0] - onceki[0], q[1] - onceki[1]) < 1.2) continue;
        s += (n++ && !atla ? "L" : "M") + q[0] + " " + q[1]; onceki = q;
      }
      if (n > 2) d += s + "Z";
    }
    if (d) out.push([f.properties.name, d]);
  }
  return { kutu: [0, 0, Math.round((c - a) * sx * olcek), Math.round((e - b) * olcek)], l: out };
}
const komsu = harita("countries-50m.json", [18, 29, 53, 47], 30, Math.cos(38 * Math.PI / 180));
const dunya = harita("countries-110m.json", [-180, -58, 180, 84], 3, 1);
fs.writeFileSync(path.join(__dirname, "../uygulama/harita-veri.js"), "// arac/harita.js ile üretildi. İller: turkey-map-react (MIT). Ülkeler: Natural Earth (world-atlas, ISC).\nconst HARITA = " + JSON.stringify({ tr: { kutu, il: tr }, komsu, dunya }) + ";\n");
