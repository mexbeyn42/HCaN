// "Sor EMİR": API kullanmaz, soru cihazdan çıkmaz. Cevabı işlem, sözlük ve ders notlarından bulur.
{
const sade = s => String(s).toLocaleLowerCase("tr").replace(/[âîû]/g, c => ({ "â": "a", "î": "i", "û": "u" })[c]).replace(/\[\[.*?\]\]/g, " ");
const sozcukler = s => sade(s).replace(/['’]\p{L}+/gu, "").match(/[\p{L}\d]+/gu) || [];
const BOS = new Set("ne neden nedir nelerdir nasıl niçin niye kim kimdir hangi hangisi hangisidir kaç mi mı mu mü midir mıdır bir bu şu o ve ile de da için gibi demek demektir anlamı anlama gelir anlat anlatır mısın bana olan olarak denir şey var yok en çok az ya veya ben sen biz hakkında bilgi ver söyle lütfen acaba soru neyi neyin neye nelere nerede nereye zaman hesaplanır hesaplarız bulunur bulunuz yapılır yapar olur oldu eder".split(" "));
// Türkçe ekler yüzünden sözcüklerin ilk 5 harfi karşılaştırılır.
const kokler = s => [...new Set(sozcukler(s).filter(k => k.length > 1 && !BOS.has(k)).map(k => k.slice(0, 5)))];

// ---- İşlem
function hesapla(m) {
  let s = sade(m).replace(/(\d)\.(?=\d{3}\b)/g, "$1").replace(/(\d),(\d)/g, "$1.$2")
    .replace(/çarpı|kere|×|(?<=\d\s*)x(?=\s*\d)/g, "*").replace(/bölü|÷|:/g, "/").replace(/artı/g, "+").replace(/eksi|−/g, "-")
    .replace(/kaç(tır| eder| yapar)?|işleminin|işlemi|sonucu|nedir|hesapla|[?=]/g, "").trim();
  if (!/^[\d\s.+\-*/()]{3,60}$/.test(s) || !/\d\s*[+\-*/]\s*[\d(]/.test(s)) return;
  const l = s.match(/\d+(\.\d+)?|[+\-*/()]/g); let i = 0;
  const birim = () => { const t = l[i++]; if (t === "(") { const v = toplam(); if (l[i++] !== ")") throw 0; return v; } if (t === "-") return -birim(); if (!/^\d/.test(t)) throw 0; return +t; };
  const carpim = () => { let v = birim(); while (l[i] === "*" || l[i] === "/") { const o = l[i++], b = birim(); if (o === "/" && !b) throw 1; v = o === "*" ? v * b : v / b; } return v; };
  const toplam = () => { let v = carpim(); while (l[i] === "+" || l[i] === "-") { const o = l[i++], b = carpim(); v = o === "+" ? v + b : v - b; } return v; };
  const yaz = v => v.toLocaleString("tr-TR", { maximumFractionDigits: 3 });
  try {
    const v = toplam(); if (i < l.length || !isFinite(v)) return;
    const ifade = l.map(t => ({ "*": "×", "/": "÷" })[t] || (/^\d/.test(t) ? yaz(+t) : t)).join(" ");
    const b = l.length === 3 && l[1] === "/" && Number.isInteger(+l[0]) && Number.isInteger(+l[2]) && +l[0] % +l[2];
    return { m: `${ifade} = ${b ? Math.floor(+l[0] / +l[2]) + ", kalan " + b : yaz(v)}` + (/[*\/]/.test(s) && /[+\-]/.test(s) ? "\nÖnce çarpma ve bölme, sonra toplama ve çıkarma yapılır. Parantez varsa o en önce yapılır." : "") };
  } catch (x) { if (x === 1) return { m: "Bir sayı sıfıra bölünemez." }; }
}

// ---- Sözlük
let sozler;
function sozluktenBul(m) {
  sozler ||= Object.entries(SOZLUK).flatMap(([tur, t]) => t.trim().split("\n").map(l => { const i = l.indexOf("="); return { tur, k: l.slice(0, i), v: l.slice(i + 1) }; }));
  const s = sade(m).replace(/[?!"“”.]/g, "").trim(), ing = /ingilizce/.test(s), turkce = /türkçe/.test(s);
  const ara = s.replace(/\b(ne demek(tir)?|ne anlama gelir|anlamı( ne(dir)?)?|ingilizce(si)?( ne(dir)?| nasıl (denir|söylenir))?|türkçe(si)?( ne(dir)?)?|sözcüğü(nün)?|kelimesi(nin)?|deyimi(nin)?|atasözü(nün)?|nedir|ne)\b/gu, " ").replace(/(?<![\p{L}])(ingilizcesi?|türkçesi?|anlamı|sözcüğünün|kelimesinin)(?![\p{L}])/gu, " ").replace(/['’]\p{L}+/gu, "").replace(/\s+/g, " ").trim();
  if (!ara) return;
  const sonsuz = x => sade(x).replace(/\.$/, "");
  const bul = ing ? sozler.find(x => x.tur === "ingilizce" && sonsuz(x.v).split(", ").includes(ara)) || sozler.find(x => x.tur === "ingilizce" && sonsuz(x.k) === ara)
    : sozler.find(x => sonsuz(x.k) === ara && (turkce ? x.tur === "ingilizce" : true));
  if (bul) return { m: bul.tur === "ingilizce" ? `İngilizce "${bul.k}" = Türkçe "${bul.v}"` : `${bul.k}: ${bul.v}` };
}

// ---- Ders notları
let notlar, agirlik;
function hazirla() {
  notlar = [];
  for (const t of Object.values(KONU)) {
    const ad = new Set(kokler(t.ad));
    for (const x of [...t.a, ...t.ip]) notlar.push({ t, m: x.replace(/\[\[.*?\]\]/g, "").trim(), ad, bas: kokler(x).slice(0, 2), tanim: /denir|demektir|[dt][ıiuü]r\./.test(x), k: new Set(kokler(x)) });
  }
  const say = {}; for (const n of notlar) for (const k of new Set([...n.k, ...n.ad])) say[k] = (say[k] || 0) + 1;
  agirlik = k => Math.log(1 + notlar.length / (1 + (say[k] || 0)));
}
function dersBul(m) {
  if (!notlar) hazirla();
  const q = kokler(m); if (!q.length) return;
  const tum = q.reduce((n, k) => n + agirlik(k), 0);
  const sira = notlar.map(n => { let kapsam = 0, puan = 0; for (const k of q) { const ic = n.k.has(k), ust = n.ad.has(k); if (ic || ust) kapsam += agirlik(k); puan += agirlik(k) * ((ic ? 1 : 0) + (ust ? 0.6 : 0)); } puan *= 1 + (n.bas.some(k => q.includes(k)) ? 0.5 : 0) + (n.tanim && /nedir|ne demek/.test(sade(m)) ? 0.3 : 0); return { n, kapsam: kapsam / tum, puan: puan / (1 + n.k.size / 60) }; })
    .filter(x => x.kapsam >= 0.6).sort((a, b) => b.kapsam - a.kapsam || b.puan - a.puan);
  if (!sira.length) return;
  const t = sira[0].n.t;
  return { m: sira.filter(x => x.n.t === t).slice(0, 2).map(x => x.n.m).join("\n\n"), konu: t.id };
}

const TEHLIKE = /kendime zarar|kendimi öldür|intihar|ölmek isti|yaşamak istemi|dövüyor|dövdü|bana vur|zorbalı|korkuyorum|dokunuyor|dokundu|tehdit/;
App.cevapla = m => {
  const s = sade(m).trim();
  if (TEHLIKE.test(s)) return { m: "Bunu yazman çok iyi oldu. Yalnız değilsin ve bu senin suçun değil. Hemen güvendiğin bir büyüğüne (annene, babana ya da öğretmenine) anlat. Acil bir tehlike varsa 112'yi ara." };
  if (/^(merhaba|selam|günaydın|iyi günler|iyi akşamlar)[\s!.,]*(emir)?[\s!.]*$/.test(s)) return { m: "Merhaba! Derslerinden bir şey sorabilir, bir işlem yazabilir ya da bir sözcüğün anlamını öğrenebilirsin." };
  if (/^(teşekkür|sağ ?ol)/.test(s)) return { m: "Rica ederim. Başka sorun olursa buradayım." };
  return hesapla(m) || sozluktenBul(m) || dersBul(m) || { bulunamadi: 1, m: "Bunun cevabını ders notlarında bulamadım. Daha kısa yazmayı dene (örnek: \"kesir nedir\"). İstersen İletişim bölümünden sorabilirsin." };
};
}
