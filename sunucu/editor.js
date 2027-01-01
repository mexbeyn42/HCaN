// Forumdaki yazı kutusunun Bilgin'deki karşılığı (kendi kodumuz). App.editor(kutu, { metin, yer }) → { al, yaz, ekle, bos, odak }.
// Yazı, forumdaki gibi köşeli ayraçlı kodla saklanır: [b] [i] [u] [s] [renk=…] [liste] [alinti]. Ekrana basılırken önce her şey kaçışlanır.
{
const RENK = { kirmizi: "#c62828", turuncu: "#c25a00", yesil: "#1b7a3a", mavi: "#1565c0", mor: "#6a35a8", pembe: "#b3206b", kahve: "#7a4a21", gri: "#5c6570" };
const YUZ = "😀 😄 😁 😊 😍 😎 🤔 😮 😢 😴 👍 👏 🙏 💪 🎉 ❤️ ⭐ 📚 ✏️ 📏 💡 ❓ ✅ 🌍".split(" ");
const s = d => `<svg class="sg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const NOKTA = s('<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3"/>');
const D = { bold: [s('<path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z" stroke-width="2.600"/>'), "Kalın"], renk: [s('<path d="M12 3a9 9 0 1 0 0 18c1.500 0 2-1 2-2 0-1.200-.8-1.500-.8-2.500 0-.9.7-1.500 1.800-1.500h2a4 4 0 0 0 4-4C21 6.500 17 3 12 3z"/><path d="M7.500 12h.01M9.500 8h.01M14.500 7.500h.01"/>'), "Yazı rengi"], italic: [s('<path d="M10 4h8M6 20h8M14 4l-4 16"/>'), "Eğik"], underline: [s('<path d="M6 4v7a6 6 0 0 0 12 0V4M5 21h14"/>'), "Altı çizili"], strikeThrough: [s('<path d="M4 12h16M16 7c-1-2-7-3-8 0-.6 2 1 3 4 3M8 17c1 2 7 3 8 0"/>'), "Üstü çizili"],
  yuz: [s('<circle cx="12" cy="12" r="9"/><path d="M8.500 14.500a4.500 4.500 0 0 0 7 0M9 9.500h.01M15 9.500h.01"/>'), "Yüz ifadeleri"], insertUnorderedList: [s('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'), "Liste"], alinti: [s('<path d="M5 17c3-1 4-4 4-8H4v6h4M15 17c3-1 4-4 4-8h-5v6h4"/>'), "Alıntı"], undo: [s('<path d="M4 9h10a6 6 0 0 1 0 12h-3M4 9l4-4M4 9l4 4"/>'), "Geri al"], redo: [s('<path d="M20 9H10a6 6 0 0 0 0 12h3M20 9l-4-4M20 9l-4 4"/>'), "Yinele"], removeFormat: [s('<path d="M6 5h12M12 5l-2 14M4 4l16 16"/>'), "Biçimi temizle"], onizle: [s('<path d="M13 3H5v18h14V9zM13 3v6h6"/><circle cx="11" cy="14" r="2.500"/><path d="m13 16 2 2"/>'), "Önizle"] };
const esc = App.esc;
const bas = m => { let h = esc(m); for (const [k, e] of [["b", "b"], ["i", "em"], ["u", "u"], ["s", "s"]]) h = h.replace(new RegExp(`\\[${k}\\]([\\s\\S]*?)\\[/${k}\\]`, "g"), `<${e}>$1</${e}>`);
  h = h.replace(/\[renk=([a-z]+)\]([\s\S]*?)\[\/renk\]/g, (x, r, i) => RENK[r] ? `<span class="yr-${r}">${i}</span>` : i).replace(/\[alinti\]\n?([\s\S]*?)\n?\[\/alinti\]\n?/g, "<blockquote>$1</blockquote>").replace(/\[liste\]\n?([\s\S]*?)\n?\[\/liste\]\n?/g, (x, i) => `<ul>${i.split("[*]").slice(1).map(l => `<li>${l.trim()}</li>`).join("")}</ul>`);
  return h.replace(/\n/g, "<br>"); };
const duz = m => m.replace(/\[\/?(?:b|i|u|s|renk(?:=[a-z]+)?|liste|alinti|\*)\]/g, " ").replace(/\s+/g, " ").trim();
const hex = c => { const m = (c || "").match(/\d+/g); return /^#/.test(c || "") ? c.toLowerCase() : m ? "#" + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, "0")).join("") : ""; };
/** Kutudaki yazıyı koda çevirir; tanınmayan her biçim düz yazıya döner. */
function kod(d) {
  let c = ""; for (const n of d.childNodes) {
    if (n.nodeType === 3) { c += n.data.replace(/\u00a0/g, " ").replace(/[\r\n]+/g, " "); continue; } if (n.nodeType !== 1) continue; const e = n.tagName; if (e === "BR") { c += "\n"; continue; }
    let i = kod(n); const sar = (k, k2 = k) => { if (i.trim()) i = `[${k}]${i}[/${k2}]`; };
    if (e === "B" || e === "STRONG" || +n.style.fontWeight >= 600) sar("b"); if (e === "I" || e === "EM") sar("i"); if (e === "U") sar("u"); if (/^(S|STRIKE|DEL)$/.test(e)) sar("s");
    const r = n.className.match?.(/yr-(\w+)/)?.[1] || Object.keys(RENK).find(k => RENK[k] === hex(n.color || n.style.color)); if (r) sar("renk=" + r, "renk");
    if (e === "LI") c += "[*]" + i.trim() + "\n"; else if (e === "UL" || e === "OL") c += (c && !c.endsWith("\n") ? "\n" : "") + "[liste]\n" + i + "[/liste]\n"; else if (e === "BLOCKQUOTE") c += (c && !c.endsWith("\n") ? "\n" : "") + "[alinti]" + i.trim() + "[/alinti]\n"; else if (/^(DIV|P)$/.test(e)) c += (c && !c.endsWith("\n") ? "\n" : "") + i + (i.endsWith("\n") ? "" : "\n"); else c += i;
  } return c;
}
App.yazi = { bas, duz };
App.editor = (el, { metin = "", yer = "", ad = "Yorumun", degis } = {}) => {
  const dg = k => `<button type="button" data-k="${k}" title="${D[k][1]}" aria-label="${D[k][1]}">${D[k][0]}</button>`, dah = g => `<button type="button" data-p="${g}" title="Daha fazla" aria-label="Daha fazla" aria-expanded="false">${NOKTA}</button>`, al_ = (k, g) => `<button type="button" data-p="${g}" title="${D[k][1]}" aria-label="${D[k][1]}" aria-expanded="false">${D[k][0]}</button>`;
  el.classList.add("ed"); el.innerHTML = `<div class="ed-c" role="toolbar" aria-label="Yazı araçları">${dg("bold")}${al_("renk", "renk")}${dah("yazi")}<i></i>${al_("yuz", "yuz")}${dah("ekle")}<i class="ed-b"></i>${dg("undo")}${dah("geri")}<i></i>${dg("onizle")}</div>
<div class="ed-p" data-g="renk" hidden>${Object.entries(RENK).map(([k, c]) => `<button type="button" data-r="${c}" aria-label="${k}" style="--r:${c}"></button>`).join("")}</div><div class="ed-p" data-g="yazi" hidden>${["italic", "underline", "strikeThrough", "removeFormat"].map(dg).join("")}</div><div class="ed-p" data-g="yuz" hidden>${YUZ.map(x => `<button type="button" data-e="${x}">${x}</button>`).join("")}</div><div class="ed-p" data-g="ekle" hidden>${["insertUnorderedList", "alinti"].map(dg).join("")}</div><div class="ed-p" data-g="geri" hidden>${dg("redo")}</div>
<div class="ed-y" contenteditable="true" role="textbox" aria-multiline="true" aria-label="${ad}" data-yer="${esc(yer)}"></div><div class="ed-o" hidden></div>`;
  const y = el.querySelector(".ed-y"), o = el.querySelector(".ed-o"), al = () => kod(y).replace(/\n{3,}/g, "\n\n").trim(), bos = () => { y.classList.toggle("bos", !y.textContent.trim() && !y.querySelector("li")); degis?.(); }; let son = null;
  const yaz = m => { son = null; o.hidden = true; y.hidden = false; el.querySelectorAll(".ed-p").forEach(x => x.hidden = true); el.querySelectorAll("[data-p]").forEach(x => x.setAttribute("aria-expanded", false)); el.querySelector("[data-k=onizle]").setAttribute("aria-pressed", false); y.innerHTML = bas(m); bos(); }, isaret = () => { if (y.contains(getSelection().anchorNode)) { son = getSelection().getRangeAt(0).cloneRange(); for (const k of ["bold", "italic", "underline", "strikeThrough", "insertUnorderedList"]) { let a = false; try { a = document.queryCommandState(k); } catch {} el.querySelector(`[data-k=${k}]`).setAttribute("aria-pressed", a); } } };
  const odak = () => { const yer_ = son; y.focus({ preventScroll: true }); const g = getSelection(); if (yer_ && y.contains(yer_.startContainer)) { g.removeAllRanges(); g.addRange(yer_); } else { g.selectAllChildren(y); g.collapseToEnd(); } }, emir = (k, v) => { odak(); document.execCommand("styleWithCSS", false, false); document.execCommand(k, false, v); bos(); isaret(); };
  y.oninput = () => { bos(); isaret(); }; y.onkeyup = y.onmouseup = y.onfocus = isaret;
  y.onpaste = e => { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData.getData("text/plain") || "").slice(0, 2000)); }; y.ondrop = e => e.preventDefault();
  el.querySelector(".ed-c").onmousedown = el.onmousedown = e => { if (e.target.closest("button")) e.preventDefault(); }; // seçim kaybolmasın
  el.onclick = e => {
    const b = e.target.closest("button"); if (!b) return; const { k, p, r, e: yz } = b.dataset;
    if (p) { el.querySelectorAll(".ed-p").forEach(x => x.hidden = x.dataset.g !== p || !x.hidden); el.querySelectorAll("[data-p]").forEach(x => x.setAttribute("aria-expanded", !el.querySelector(`[data-g=${x.dataset.p}]`).hidden)); return; }
    if (r) return emir("foreColor", r); if (yz) return emir("insertText", yz); if (!k) return;
    if (k === "onizle") { const a = o.hidden; o.hidden = !a; y.hidden = a; b.setAttribute("aria-pressed", a); if (a) o.innerHTML = bas(al()) || "Önizlenecek yazı yok."; return; }
    if (k === "alinti") return emir("formatBlock", document.queryCommandValue("formatBlock") === "blockquote" ? "div" : "blockquote"); emir(k);
  };
  yaz(metin); return { al, yaz, bos: () => y.classList.contains("bos"), ekle: t => emir("insertText", t), odak, basa: () => { son = document.createRange(); son.setStart(y, 0); son.collapse(true); }, sona: () => { son = null; odak(); }, kutu: y };
};
}
