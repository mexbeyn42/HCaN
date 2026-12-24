const EK_SAYFA = `<path fill="#fff" stroke="#c3ccd6" d="M5 .5h21.5L39.5 13.5V45a4.5 4.5 0 0 1-4.5 4.5H5A4.5 4.5 0 0 1 .5 45V5A4.5 4.5 0 0 1 5 .5z"/><path fill="#dfe5ec" stroke="#c3ccd6" stroke-linejoin="round" d="M26.5.5V10a3.5 3.5 0 0 0 3.5 3.5h9.5z"/>`, EK_IK = {
  pdf: ["k", `<g transform="translate(8.5 9) scale(.92)"><path d="M3.5 19.5c1.5-2.6 11.5-6.3 16.3-5 1.7.5 1.4 2.3-.3 2.3C15 16.8 9.6 8.5 10.8 4.2c.4-1.5 2.2-1.3 2.3.3C13.5 9 8.5 18.5 5.4 20.4c-1.3.8-2.6.3-1.9-.9z"/></g>`],
  png: ["c", `<g transform="translate(8.5 9) scale(.92)"><path fill="currentColor" stroke="none" d="M4 4h4v4H4zM12 4h4v4h-4zM8 8h4v4H8zM16 8h4v4h-4zM4 12h4v4H4zM12 12h4v4h-4zM8 16h4v4H8zM16 16h4v4h-4z"/></g>`],
  jpg: ["m", `<g transform="translate(8.5 9) scale(.92)"><rect x="2.5" y="4" width="19" height="16" rx="2.5"/><circle cx="8" cy="9.3" r="1.8"/><path fill="currentColor" stroke="none" d="M4 18.5v-2.3l4.3-3.7 3.4 2.8 4.3-4.8 4 4.3v3.7z"/></g>`],
  webp: ["t", `<g transform="translate(8.5 9) scale(.92)"><path d="M2.5 5h19v14h-19z"/><path fill="currentColor" stroke="none" d="M13.5 6.5 8 13h3.5l-1 4.8L16 11h-3.5z"/></g>`],
  gif: ["p", `<g transform="translate(8.5 9) scale(.92)"><path d="M6.5 3h15v12h-15z"/><path d="M2.5 7v12.5H18"/><path fill="currentColor" stroke="none" d="M11.8 6v6l5.2-3z"/></g>`]
};
const ekBoy = n => n >= 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
/** Mesaj ekinin "Tek Download" kartı: ikon, ad, boyut, yükleme tarihi, tür ve düğmeler. */
function ekKart(yol, a, ad) {
  const uz = yol.split(".").pop(), pdf = uz === "pdf", git = `href="${esc(a.u)}" target="_blank" rel="noopener noreferrer"`;
  const bil = (b, d) => `<span><i>${b}: </i><b>${esc(d)}</b></span>`, gun = new Date(a.z * 1000).toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" });
  // Simgeler ortak/ikon.svg ile aynıdır (d-sayfa, d-pdf, d-png, d-gif, d-webp, d-resim).
  const [renk, isaret] = EK_IK[uz] || EK_IK.jpg, ikon = `${EK_SAYFA}<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${isaret}</g>`;
  return (pdf ? "" : `<a ${git}><img src="${esc(a.u)}" alt="${esc(ad)}"></a>`) + `<span class="tekdl"><span class="tekdl-ik" data-r="${renk}"><svg viewBox="0 0 40 50" aria-hidden="true">${ikon}</svg><b data-n="${uz.length}">${esc(uz.toUpperCase())}</b></span><span><b class="tekdl-ad" title="${esc(ad)}">${esc(ad)}</b><span class="tekdl-bil">${bil("Boyut", ekBoy(a.b))}${bil("Yükleme", gun)}${bil("Tür", pdf ? "PDF belgesi" : "Resim")}</span></span><span class="tekdl-dug">${pdf ? `<a class="btn" ${git}>Aç</a>` : ""}<a class="btn" href="${esc(a.u)}" download="${esc(ad.toLowerCase().endsWith("." + uz) ? ad : ad + "." + uz)}">İndir</a></span></span>`;
}
