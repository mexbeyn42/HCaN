// Bağımsız Android uygulamasında tarayıcı seslendirmesi yoktur; telefonun motoru (TekSes, android/.../Ses.java) aynı adlarla sunulur.
if (!("speechSynthesis" in window) && window.TekSes) {
  let su = null, no = 0, diller = [];
  window.SpeechSynthesisUtterance = class { constructor(x) { this.text = x; this.lang = "tr-TR"; this.rate = 1; } };
  const kopru = {
    onvoiceschanged: null,
    get speaking() { return !!su; },
    getVoices: () => diller,
    speak(u) { su = u; u.no = ++no; TekSes.soyle(no, String(u.text), u.lang, u.rate); },
    cancel() { su = null; TekSes.sus(); }
  };
  Object.defineProperty(window, "speechSynthesis", { value: kopru });
  window.tekSesDil = (tr, en) => { diller = [tr && { name: "Telefon", lang: "tr-TR" }, en && { name: "Telefon", lang: "en-US" }].filter(Boolean); kopru.onvoiceschanged?.(); };
  window.tekSesOlay = (n, ne) => {
    const u = su; if (!u || u.no !== n) return;
    if (ne === "start") return u.onstart?.({});
    su = null; ne === "end" ? u.onend?.({}) : u.onerror?.({ error: ne });
  };
  TekSes.ac();
}
