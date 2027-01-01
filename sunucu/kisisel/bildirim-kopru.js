// Bağımsız Android uygulamasında web bildirimi yoktur; aynı adlar telefonun bildirimine bağlanır (TekBildirim, android/.../Kopru.java).
if (window.TekBildirim && !("PushManager" in window)) {
  const T = window.TekBildirim, yap = k => ({ endpoint: new URL("api/cihaz/" + k, document.baseURI).href, options: {}, unsubscribe: async () => (T.birak(), true) });
  window.Notification = { get permission() { return T.izin(); }, requestPermission: () => T.izin() !== "default" ? Promise.resolve(T.izin()) : new Promise(r => { window.tekIzin = () => r(T.izin()); T.iste(); }) };
  window.PushManager = class {};
  const pm = { getSubscription: async () => { const k = T.cihaz(); return k ? yap(k) : null; }, subscribe: async () => yap(T.abone()) };
  Object.defineProperty(ServiceWorkerRegistration.prototype, "pushManager", { configurable: true, get: () => pm });
  ServiceWorkerRegistration.prototype.showNotification = async (b, o) => T.goster(b, o?.body || "");
}
