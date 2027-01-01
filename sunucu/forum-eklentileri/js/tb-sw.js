// XenForo'nun arka plan servisi olduğu gibi kullanılır (bildirimler). Tek fark: sayfa istekleri servisten geçmez.
// Oradan geçen sayfanın baş kısmı iPhone'da ve Android Chrome'da bazen kayboluyor, kod ekranda yazı olarak görünüyordu.
self.addEventListener("install", e => {
  try { if (e.addRoutes) e.waitUntil(Promise.resolve(e.addRoutes({ condition: { requestMode: "navigate" }, source: "network" })).catch(() => {})); } catch (x) {}
});
self.addEventListener("fetch", e => e.stopImmediatePropagation());
importScripts("service_worker.js");
