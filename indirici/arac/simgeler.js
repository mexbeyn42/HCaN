// Renkli simgeleri çizer: node arac/simgeler.js  ->  res/drawable-nodpi/i_*.webp (Playwright gerekir)
// Kıvrımlı kare zemin, ince ışık kenarı, yarı saydam katmanlar. Bütün çizimler özgündür.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const KOK = path.join(__dirname, '..'), R = KOK + '/app/src/main/res/drawable-nodpi/';

const kare = (() => { // süper elips
  let d = '';
  for (let i = 0; i < 180; i++) {
    const a = i * Math.PI / 90, c = Math.cos(a), s = Math.sin(a), u = 2 / 4.2;
    d += (i ? 'L' : 'M') + (50 + 47 * Math.sign(c) * Math.abs(c) ** u).toFixed(2) + ' ' + (50 + 47 * Math.sign(s) * Math.abs(s) ** u).toFixed(2);
  }
  return d + 'Z';
})();
const MAVI = ['#48b8f5', '#3b78cb'], LACI = ['#4fb0f8', '#1a6af7'], GOK = ['#3db2ef', '#1683c9'], YESIL = ['#45b72f', '#0b8a73'], TURUNCU = ['#ff6c2c', '#cb3b17'],
  SARI = ['#ffd04a', '#f2b001'], KOYU = ['#3a3a3a', '#1b1b1b'], ACIK = ['#f4f4f4', '#d3d3d3'], KIRMIZI = ['#f4625c', '#b81f26'], MOR = ['#a77bf5', '#6438cf'], CAM = ['#3fc9c0', '#0f8290'];
const B = '#f3f6f9', K = 'stroke-linecap="round" stroke-linejoin="round"';
const yan = (a, b, c) => `<g clip-path="url(#k)"><rect x="70" y="0" width="30" height="35" fill="${a}"/><rect x="70" y="35" width="30" height="32" fill="${b}"/><rect x="70" y="67" width="30" height="33" fill="${c}"/></g>`;
const disli = (n, r1, r2, w) => { let d = ''; for (let i = 0; i < n; i++) d += `<rect x="${50 - w / 2}" y="${50 - r2}" width="${w}" height="${r2 - r1 + 2}" rx="1" transform="rotate(${i * 360 / n} 50 50)"/>`; return d; };

// ad: [zemin, içerik, gölgesiz arka]
const S = {
  muzik: [TURUNCU, `<path d="M42 34 70 27v8L42 42z" fill="${B}"/><path d="M42 32v36M70 27v34" stroke="${B}" stroke-width="5" ${K}/><ellipse cx="35.500" cy="68" rx="9" ry="7.500" fill="${B}"/><ellipse cx="63.500" cy="61" rx="9" ry="7.500" fill="#ffc3a8"/>`],
  video: [KIRMIZI, `<path d="M64 46 78 37c1.500-1 3 0 3 1.500v23c0 1.500-1.500 2.500-3 1.500L64 54z" fill="#ffb3af"/><rect x="20" y="33" width="47" height="34" rx="8" fill="${B}"/><path d="M38 42.500v15l13-7.500z" fill="#cf3436"/>`],
  resim: [ACIK, `<circle cx="64" cy="35" r="9" fill="#f9b81a"/><path d="M19 71 40 39c1.500-2 3.500-2 5 0l21 32z" fill="#33a852"/><path d="M43 71 60 49c1.500-2 3.500-2 5 0l17 22z" fill="#3b8df0" opacity=".86"/>`],
  dosya: [MAVI, `<path d="M33 22h23l15 15v36a5 5 0 0 1-5 5H33a5 5 0 0 1-5-5V27a5 5 0 0 1 5-5z" fill="${B}"/><path d="M56 22l15 15H60a4 4 0 0 1-4-4z" fill="#a9d3f6"/><path d="M37 48h25M37 57h25M37 66h16" stroke="#6aa9e0" stroke-width="3.500" ${K}/>`],
  klasor: [KOYU, `<path d="M20 34a5 5 0 0 1 5-5h16l6 6h28a5 5 0 0 1 5 5v8H20z" fill="#e96a10"/><rect x="25" y="39" width="50" height="22" rx="3" fill="#fbbf24"/><rect x="28" y="43" width="44" height="20" rx="3" fill="${B}"/><path d="M20 48h60v20a5 5 0 0 1-5 5H25a5 5 0 0 1-5-5z" fill="#4b9fe6" opacity=".93"/><path d="M20 48h60" stroke="#a5d4fb" stroke-width="1"/>`],
  depo: [KOYU, `<circle cx="50" cy="50" r="23" fill="none" stroke="#5a5a5a" stroke-width="10"/><path d="M50 27a23 23 0 0 1 21.900 30.100" fill="none" stroke="#4aa8f2" stroke-width="10"/><path d="M71.900 57.100A23 23 0 0 1 44 72.200" fill="none" stroke="#fbbf24" stroke-width="10"/><path d="M44 72.200A23 23 0 0 1 29 59.700" fill="none" stroke="#ef6a1c" stroke-width="10"/><circle cx="50" cy="50" r="6" fill="${B}"/>`],
  ev: [TURUNCU, `<path d="M29 46h42v24a5 5 0 0 1-5 5H34a5 5 0 0 1-5-5z" fill="${B}"/><path d="M21 50 47 26c2-1.700 4-1.700 6 0l26 24" fill="none" stroke="#ffc9b0" stroke-width="7" ${K}/><path d="M43 75V60a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v15z" fill="#dd5222"/>`],
  ayar: [KOYU, `<g fill="#c9c9c9">${disli(24, 27, 32, 4)}</g><circle cx="50" cy="50" r="25" fill="none" stroke="#c9c9c9" stroke-width="6"/><path d="M50 28v44M31 39l38 22M31 61l38-22" stroke="#b2b2b2" stroke-width="4"/><circle cx="50" cy="50" r="10" fill="#c9c9c9"/><circle cx="50" cy="50" r="4" fill="#2a2a2a"/>`],
  belge: [['#2487d0', '#1b6fb6'], `<path d="M20 36h38M20 47h38M20 58h38M20 69h22" stroke="#dcefff" stroke-width="5" ${K}/>`, yan('#8fdcff', '#05a8c4', '#0752a3')],
  tablo: [['#3a824e', '#2f6e41'], `<rect x="19" y="33" width="41" height="35" rx="4" fill="#dff7e5"/><path d="M19 45h41M19 56.500h41M33 33v35M46.500 33v35" stroke="#3a824e" stroke-width="3"/>`, yan('#8dfca8', '#05c55c', '#06a273')],
  sunum: [['#e0702a', '#bf5212'], `<path d="M38 34a17 17 0 1 0 17 17H38z" fill="#ffe3cf"/><path d="M43 29a17 17 0 0 1 17 17H43z" fill="#ffb787"/>`, yan('#ffc28f', '#f58a1f', '#a63f06')],
  pdf: [['#c93a3a', '#b22c2c'], `<path d="M25 26h19l12 12v31a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V30a4 4 0 0 1 4-4z" fill="#ffe2e2"/><path d="M44 26l12 12H47a3 3 0 0 1-3-3z" fill="#f79a9a"/><path d="M29 50h19M29 58h19M29 66h11" stroke="#c93a3a" stroke-width="3.500" ${K}/>`, yan('#ff9090', '#c40000', '#9b0000')],
  kitap: [YESIL, `<path d="M50 34c-7-6-17-7-27-6v40c10-1 20 0 27 6z" fill="${B}"/><path d="M50 34c7-6 17-7 27-6v40c-10-1-20 0-27 6z" fill="#a8efc4"/><path d="M30 39c5 0 9 1 13 3M30 48c5 0 9 1 13 3" stroke="#3ba55c" stroke-width="3" fill="none" ${K}/>`],
  apk: [YESIL, `<path d="M50 23 75 36v28L50 77 25 64V36z" fill="#8ff0b4"/><path d="M50 50 75 36v28L50 77z" fill="#58d890"/><path d="M50 23 75 36 50 50 25 36z" fill="${B}"/><path d="M37 29.500 62 43v10" stroke="#2f9e5b" stroke-width="4" fill="none" ${K}/>`],
  arsiv: [SARI, `<rect x="25" y="27" width="50" height="48" rx="7" fill="#fff6dc"/><path d="M25 42h50" stroke="#f0b323" stroke-width="2.500"/><g fill="#e08a00"><rect x="45" y="27" width="5" height="5"/><rect x="50" y="32" width="5" height="5"/><rect x="45" y="37" width="5" height="5"/><rect x="50" y="42" width="5" height="5"/></g><rect x="43.500" y="49" width="13" height="16" rx="4" fill="#e08a00"/><rect x="47.500" y="56" width="5" height="6" rx="2" fill="#fff6dc"/>`],
  bilgi: [GOK, `<circle cx="50" cy="50" r="28" fill="#62c9ff"/><circle cx="50" cy="37.500" r="4.800" fill="#fff"/><path d="M50 49v15" stroke="#fff" stroke-width="8" ${K}/>`],
  kalkan: [YESIL, `<path d="M50 22 74 31v18c0 15-10 24-24 30-14-6-24-15-24-30V31z" fill="#8cf0ae"/><path d="M50 22v57c-14-6-24-15-24-30V31z" fill="${B}"/><path d="M39 50l8 8 15-16" stroke="#138a5a" stroke-width="5.500" fill="none" ${K}/>`],
  kisi: [MAVI, `<circle cx="50" cy="37" r="12" fill="#dcecfb"/><path d="M27 73c0-13 10-20 23-20s23 7 23 20c0 1.500-1 2.500-2.500 2.500h-41C28 75.500 27 74.500 27 73z" fill="${B}"/>`],
  posta: [LACI, `<rect x="21" y="31" width="58" height="40" rx="6" fill="#c3dcf8"/><path d="M23 69 45 49h10l22 20c-1 1.300-2.500 2-4 2H27c-1.500 0-3-.7-4-2z" fill="#9cc3ee"/><path d="M22.500 33C23.500 31.800 25 31 27 31h46c2 0 3.500.8 4.500 2L54 55c-2.500 2.200-5.500 2.200-8 0z" fill="${B}"/>`],
  forum: [MAVI, `<path d="M44 42h29a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7h-1v8l-9-8H44a7 7 0 0 1-7-7V49a7 7 0 0 1 7-7z" fill="#9dcdf5"/><path d="M27 25h32a7 7 0 0 1 7 7v17a7 7 0 0 1-7 7H39l-9 9v-9h-3a7 7 0 0 1-7-7V32a7 7 0 0 1 7-7z" fill="${B}"/><path d="M31 36.500h24M31 45h15" stroke="#5aa5e2" stroke-width="3.500" ${K}/>`],
  kod: [KOYU, `<path d="M36 35 21 50l15 15" stroke="#4aa8f2" stroke-width="6.500" fill="none" ${K}/><path d="M64 35l15 15-15 15" stroke="#fbbf24" stroke-width="6.500" fill="none" ${K}/><path d="M55 30 45 70" stroke="${B}" stroke-width="6" ${K}/>`],
  kosul: [ACIK, `<rect x="27" y="22" width="46" height="57" rx="6" fill="#fff"/><path d="M27 34V28a6 6 0 0 1 6-6h34a6 6 0 0 1 6 6v6z" fill="#e5493a"/><path d="M36 45h28M36 54h28M36 63h11" stroke="#a9adb3" stroke-width="3.500" ${K}/><path d="M53 66l5 5 11-12" stroke="#2f9e5b" stroke-width="5" fill="none" ${K}/>`],
  liste: [CAM, `<g fill="${B}"><rect x="38" y="29" width="41" height="9" rx="4.500"/><rect x="38" y="45.500" width="41" height="9" rx="4.500"/><rect x="38" y="62" width="41" height="9" rx="4.500"/></g><g fill="#a9f0ea"><circle cx="26" cy="33.500" r="5"/><circle cx="26" cy="50" r="5"/><circle cx="26" cy="66.500" r="5"/></g>`],
  motor: [ACIK, `<path d="M28 46a23 23 0 0 1 40-11" fill="none" stroke="#2b2b2b" stroke-width="7" ${K}/><path d="M73 23v17H56z" fill="#2b2b2b"/><path d="M72 54a23 23 0 0 1-40 11" fill="none" stroke="#f06a12" stroke-width="7" ${K}/><path d="M27 77V60h17z" fill="#f06a12"/>`],
  odul: [SARI, `<path d="M22 37l14 11 14-20 14 20 14-11-6 31H28z" fill="#fffaf0"/><path d="M50 28l14 20 14-11-6 31H50z" fill="#ffe6a6"/><rect x="28" y="70" width="44" height="6" rx="3" fill="#fffaf0"/><circle cx="50" cy="57" r="5" fill="#ef6a1c"/>`],
  paylasinca: [YESIL, `<path d="M35 50 65 33M35 50l30 17" stroke="#7df0ad" stroke-width="5.500"/><circle cx="34" cy="50" r="10" fill="${B}"/><circle cx="66" cy="32" r="9" fill="${B}"/><circle cx="66" cy="68" r="9" fill="#b5f5cd"/>`],
  reklam: [TURUNCU, `<path d="M33 58h10l4 17c.4 2-1 3-2.500 3h-5c-1.500 0-2.500-1-3-2.500z" fill="#ffc3a8"/><path d="M28 41h16v19H28a7 7 0 0 1-7-7v-5a7 7 0 0 1 7-7z" fill="#ffd9c7"/><path d="M44 41 67 27c2-1 4 0 4 2v43c0 2-2 3-4 2L44 60z" fill="${B}"/><path d="M77 43c4 4 4 11 0 15" stroke="#ffd9c7" stroke-width="4.500" fill="none" ${K}/>`],
  reklamsiz: [ACIK, `<rect x="24" y="34" width="52" height="32" rx="6" fill="#4b9fe6"/><path d="M32 44h19M32 52h12" stroke="#fff" stroke-width="4" ${K}/><rect x="56" y="43" width="13" height="14" rx="3" fill="#cfe6fb"/><circle cx="50" cy="50" r="29" fill="none" stroke="#dc3a33" stroke-width="6.500"/><path d="M29.500 70.500l41-41" stroke="#dc3a33" stroke-width="6.500"/>`],
  tema: [ACIK, `<circle cx="35" cy="38" r="9" fill="#f9a90f"/><g stroke="#f9a90f" stroke-width="3.500" ${K}><path d="M35 22v2M19 38h2M23.700 26.700l1.400 1.400M46.300 26.700l-1.400 1.400M23.700 49.300l1.400-1.400"/></g><path d="M74 66A14.500 14.500 0 1 1 61 46.500 12 12 0 0 0 74 66z" fill="#f2f5fa"/>`, `<path d="M100 0v100H0z" fill="#262a33" clip-path="url(#k)"/>`],
  wifi: [GOK, `<path d="M21 43c17-16 41-16 58 0" stroke="#a6dfff" stroke-width="7.500" fill="none" ${K}/><path d="M32 55c11-10 25-10 36 0" stroke="#d6f0ff" stroke-width="7.500" fill="none" ${K}/><circle cx="50" cy="68" r="6.500" fill="#fff"/>`],
  pano: [SARI, `<rect x="27" y="27" width="46" height="51" rx="6" fill="#fffaf0"/><path d="M40 24h20a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H40a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3z" fill="#e7841a"/><path d="M50 42v20M41 54l9 9 9-9" stroke="#f0a51a" stroke-width="5.500" fill="none" ${K}/>`],
};
const svg = ([z, ic, arka = '']) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="192" height="192"><defs>
<linearGradient id="z" x2="0" y2="1"><stop stop-color="${z[0]}"/><stop offset="1" stop-color="${z[1]}"/></linearGradient>
<linearGradient id="e" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>
<filter id="g" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1.800" stdDeviation="1.500" flood-color="#000" flood-opacity=".3"/></filter>
<clipPath id="k"><path d="${kare}"/></clipPath></defs><path d="${kare}" fill="url(#z)"/>${arka}<g filter="url(#g)">${ic}</g><path d="${kare}" fill="none" stroke="url(#e)" stroke-width="1.100"/></svg>`;

// Uygulama simgesi: klasöre inen ok
const ok = `<g filter="url(#g)"><path d="M29 42a4.500 4.500 0 0 1 4.500-4.500h11l5 5h17A4.500 4.500 0 0 1 71 47v6H29z" fill="#bfe0fd"/><path d="M29 50h42v16.500a4.500 4.500 0 0 1-4.500 4.500h-33a4.500 4.500 0 0 1-4.500-4.500z" fill="${B}"/></g><g filter="url(#g)"><path d="M46 28h8v20h8.500L50 62 37.500 48H46z" fill="#fbb31c"/></g>`;
const on = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="432" height="432"><defs><filter id="g" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="1.300" stdDeviation="1.200" flood-color="#00224f" flood-opacity=".35"/></filter></defs>${ok}</svg>`;
const buyut = `<g transform="translate(50 50) scale(1.350) translate(-50 -49.500)">${ok}</g>`;

(async () => {
  const t = await chromium.launch(), s = await t.newPage();
  const yaz = async (kaynak, en, dosya, tur = 'image/webp') => {
    const d = await s.evaluate(async ([k, n, m]) => {
      const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(k); await i.decode();
      const c = Object.assign(document.createElement('canvas'), { width: n, height: n }); c.getContext('2d').drawImage(i, 0, 0, n, n); return c.toDataURL(m, .92);
    }, [kaynak, en, tur]);
    fs.writeFileSync(dosya, Buffer.from(d.split(',')[1], 'base64'));
  };
  for (const a in S) await yaz(svg(S[a]), 192, `${R}i_${a}.webp`);
  await yaz(on, 432, R + 'simge_on.webp');
  const tam = svg([LACI, '', buyut]);
  await yaz(tam, 192, R + 'simge_eski.webp');
  await yaz(tam, 192, KOK + '/site/indirici/simge.png', 'image/png');
  // Mağaza simgesi kare olmalı; köşeleri Google Play yuvarlar
  await yaz(tam.replace(`<path d="${kare}" fill="url(#z)"/>`, '<rect width="100" height="100" fill="url(#z)"/>').replace(/<path d="[^"]+" fill="none" stroke="url\(#e\)"[^>]*>/, ''), 512, KOK + '/magaza/simge-512.png', 'image/png');
  await t.close();
})();
