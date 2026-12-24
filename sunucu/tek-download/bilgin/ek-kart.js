const ekBoy = n => n >= 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
/** Mesaj ekinin "Tek Download" kartı: ikon, ad, boyut, yükleme tarihi, tür ve düğmeler. */
function ekKart(yol, a, ad) {
  const uz = yol.split(".").pop(), pdf = uz === "pdf", git = `href="${esc(a.u)}" target="_blank" rel="noopener noreferrer"`;
  const bil = (b, d) => `<span><i>${b}: </i><b>${esc(d)}</b></span>`, gun = new Date(a.z * 1000).toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" });
  const ikon = pdf ? `<path d="M5 2.5h9l5 5v14H5z"/><path d="M14 2.5v5h5M8.5 12h7M8.5 15h7M8.5 18h4"/>` : `<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m4 18 5.5-5 3.5 3 3-2.5 4 3.5"/>`;
  return (pdf ? "" : `<a ${git}><img src="${esc(a.u)}" alt="${esc(ad)}"></a>`) + `<span class="tekdl"><span class="tekdl-ik${pdf ? " pdf" : ""}"><svg viewBox="0 0 24 24" aria-hidden="true">${ikon}</svg>${esc(uz.toUpperCase())}</span><span><b class="tekdl-ad" title="${esc(ad)}">${esc(ad)}</b><span class="tekdl-bil">${bil("Boyut", ekBoy(a.b))}${bil("Yükleme", gun)}${bil("Tür", pdf ? "PDF belgesi" : "Resim")}</span></span><span class="tekdl-dug">${pdf ? `<a class="btn" ${git}>Aç</a>` : ""}<a class="btn" href="${esc(a.u)}" download="${esc(ad.toLowerCase().endsWith("." + uz) ? ad : ad + "." + uz)}">İndir</a></span></span>`;
}
