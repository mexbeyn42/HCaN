// XenForo'nun arka plan servisi olduğu gibi kullanılır. Tek fark: Safari'de (iPhone, iPad) sayfa istekleri
// servisten geçmez; oradan geçen sayfanın baş kısmı bazen kayboluyor ve kod ekranda yazı olarak görünüyordu.
self.addEventListener("fetch", e => {
  const u = navigator.userAgent;
  if (/AppleWebKit\//.test(u) && !/Chrom(e|ium)\//.test(u)) e.stopImmediatePropagation();
});
importScripts("service_worker.js");
