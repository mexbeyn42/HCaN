// Kurulum dosyalarını hazırlar: node hazirla.js <boş klasör>
const fs = require("fs"), path = require("path"), cp = require("child_process");
const K = path.resolve(process.argv[2]), B = __dirname, oku = f => fs.readFileSync(path.join(B, f), "utf8");
const yaz = (f, s) => { f = path.join(K, f); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
if (fs.existsSync(K) && fs.readdirSync(K).length) throw new Error("Klasör boş değil: " + K);
const A = "forum/src/addons/TekBilgin/Download/", V = JSON.parse(oku(A + "addon.json")), surum = `version_id="${V.version_id}" version_string="${V.version_string}"`;
const cd = s => { if (s.includes("]]>")) throw new Error("CDATA"); return `<![CDATA[${s}]]>`; }, x = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const veri = (ad, l) => yaz(A + `_data/${ad}.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<${ad}>\n${l.join("\n")}\n</${ad}>\n`);

fs.cpSync(path.join(B, "forum"), path.join(K, "forum"), { recursive: true }); fs.rmSync(path.join(K, A, "_data"), { recursive: true });
fs.cpSync(path.join(B, "blog"), path.join(K, "blog"), { recursive: true });
for (const [f, ns, s] of [["VirusTotal", "namespace TekBilgin\\Download;", "VirusTotal"], ["Tur", "namespace TekBilgin\\Download;", "Tur"]]) yaz(A + f + ".php", oku(`ortak/${f}.php`).replace("/*NS*/", ns).replace("/*SINIF*/", s));
for (const [f, s] of [["VirusTotal", "TekDL_VirusTotal"], ["Tur", "TekDL_Tur"]]) yaz(`blog/tek-download/${f}.php`, oku(`ortak/${f}.php`).replace("/*NS*/", "defined( 'ABSPATH' ) || exit;").replace("/*SINIF*/", s));
yaz("forum/styles/tekdownload/ikon.svg", oku("ortak/ikon.svg")); yaz("blog/tek-download/ikon.svg", oku("ortak/ikon.svg"));

yaz("forum/js/tekbilgin/tek-serit.js", oku("ortak/serit.js") + oku("ortak/tablo.js")); yaz("blog/tek-download/serit.js", oku("ortak/serit.js") + oku("ortak/tablo.js"));

const css = oku("ortak/kart.css"), renk = { zemin: "@xf-contentAltBg", cizgi: "@xf-borderColor", yazi: "@xf-textColor", soluk: "@xf-textColorMuted", iyi: "@xf-successColor", orta: "@xf-warningColor" };
const less = css.replace(/var\(--tdl-(\w+)\)/g, (_, r) => { if (!renk[r]) throw new Error(r); return renk[r]; }).replace("1/-1", `~"1 / -1"`).replace(/minmax\(0,1fr\)/g, `~"minmax(0, 1fr)"`);
yaz("blog/tek-download/kart.css", css);
const sab = (t, s) => `  <template type="public" title="${t}" ${surum}>${cd(s)}</template>`;
veri("templates", [sab("tek_download.less", less + oku(A + "_data/sablonlar.less")), sab("tek_dl", oku(A + "_data/tek_dl.html")), sab("tek_dl_indirenler", oku(A + "_data/tek_dl_indirenler.html"))]);

const deg = (k, t, ac, bul, yeni, is = "preg_replace") => `  <modification type="public" template="${t}" modification_key="${k}" description="[Tek Download] ${ac}" execution_order="10" enabled="1" action="${is}">\n    <find>${cd(bul)}</find>\n    <replace>${cd(yeni)}</replace>\n  </modification>`;
veri("template_modifications", [
  deg("tek_dl_ekler", "message_macros", "Dosya kartları ve resim şeridi", `#(<xf:macro id="attachments"[^>]*>).*?(</xf:macro>)#s`, `$1
	<xf:macro id="tek_dl::ekler" arg-attachments="{$attachments}" arg-message="{$message}" arg-canView="{$canView}" />
$2`),
  deg("tek_dl_icerik", "bb_code_tag_attach", "Mesajın içindeki dosya kartı", `#<xf:elseif is="!\\$attachment\\.has_thumbnail" /><xf:trim>.*?</xf:trim>#s`, `<xf:elseif is="!$attachment.has_thumbnail" /><xf:trim>
	<xf:macro id="tek_dl::kart" arg-a="{$attachment}" arg-canView="{$canView}" />
</xf:trim>`),
  deg("tek_dl_yukle", "helper_attach_upload", "Parçalı yükleme", `#(<xf:js prod="[^"]*attachment_manager-compiled\\.js"[^>]*/>)#`, `$1
	<xf:js src="tekbilgin/tek-yukle.js" />`),
  deg("tek_dl_reklam", "post_macros", "Dosyalı mesajda iki reklam üst üste gelmesin", `#<xf:if is="\\$displayAds">(\\s*<xf:ad position="post_below_content")#`, `<xf:if is="$displayAds AND !tek_dosyali($post)">$1`),
]);
const uz = (a, b) => `  <extension from_class="${a}" to_class="TekBilgin\\Download\\${b}" execute_order="10" active="1"/>`;
veri("class_extensions", ["Pub\\Controller\\AttachmentController", "Pub\\View\\Attachment\\View", "ControllerPlugin\\AttachmentPlugin", "Attachment\\PostHandler"].map(c => uz("XF\\" + c, "XF\\" + c)));
veri("code_event_listeners", [`  <listener event_id="entity_structure" execute_order="10" callback_class="TekBilgin\\Download\\Listener" callback_method="ekYapisi" active="1" hint="XF\\Entity\\Attachment"/>`, `  <listener event_id="templater_setup" execute_order="10" callback_class="TekBilgin\\Download\\Listener" callback_method="sablon" active="1"/>`]);
veri("cron", [`  <entry entry_id="tekDlSaatlik" cron_class="TekBilgin\\Download\\Cron\\Saatlik" cron_method="calis" active="1">${cd('{"day_type":"dom","dom":[-1],"hours":[-1],"minutes":[23]}')}</entry>`]);
veri("option_groups", [`  <group group_id="tekDownload" icon="fa-download" display_order="5000" debug_only="0"/>`]);
const S = [
  ["tekDlAnahtar", "textbox", "string", "", "", "VirusTotal anahtarı", `Ücretsiz anahtarı <a href="https://www.virustotal.com/gui/my-apikey" target="_blank" rel="noopener">VirusTotal hesabından</a> kopyalayıp buraya yapıştır. Anahtar sunucuda kapalı bir dosyada saklanır; burada yalnız son dört harfi görünür. Silmek için kutuyu boşalt.`, ` validation_class="TekBilgin\\Download\\Option\\Anahtar" validation_method="dogrula"`],
  ["tekDlTarama", "onoff", "boolean", "1", "", "Dosyaları VirusTotal ile tara", "Herkese açık konulardaki dosyalar VirusTotal'a gönderilir. Özel mesajdaki dosyalar hiç gönderilmez."],
  ["tekDlHizli", "onoff", "boolean", "1", "", "Hızlı indirme", "Dosyayı PHP yerine web sunucusu verir; yarım kalan indirme kaldığı yerden sürer. İndirmede sorun olursa kapat."],
  ["tekDlReklam", "onoff", "boolean", "1", "", "Dosyaların altında yatay reklam", ""],
  ["tekDlReklamSayfa", "spinbox", "positive_integer", "2", "", "Bir sayfada en çok kaç dosya reklamı olsun?", ""],
  ["tekDlReklamMusteri", "textbox", "string", "ca-pub-7173821337229444", "", "AdSense yayıncı numarası", ""],
  ["tekDlReklamYer", "textbox", "string", "7979302997", "", "AdSense reklam birimi numarası", ""],
];
veri("options", S.map(([id, bicim, tip, on, par,,, ek], i) => `  <option option_id="${id}" edit_format="${bicim}" data_type="${tip}"${ek || ""} advanced="0">\n    <default_value>${x(on)}</default_value>${par ? `\n    <edit_format_params>${x(par)}</edit_format_params>` : ""}\n    <relation group_id="tekDownload" display_order="${(i + 1) * 10}"/>\n  </option>`));
veri("permissions", [`  <permission permission_group_id="general" permission_id="tekDlIndirenler" permission_type="flag" interface_group_id="generalPermissions" display_order="9000"/>`]);
const soz = (t, m) => `  <phrase title="${t}" ${surum}>${cd(m)}</phrase>`;
veri("phrases", [soz("permission.general_tekDlIndirenler", "Dosyaları indirenlerin listesini görebilir (Tek Download)"), soz("option_group.tekDownload", "Tek Download"), soz("option_group_description.tekDownload", "Dosya indirme kartları, VirusTotal, indirenler listesi ve reklam"), soz("cron_entry.tekDlSaatlik", "Tek Download: temizlik ve VirusTotal sırası"), ...S.flatMap(s => [soz("option." + s[0], s[5]), soz("option_explain." + s[0], s[6])])]);
for (const f of fs.readdirSync(path.join(B, A, "_data"))) if (!/^(sablonlar\.less|tek_dl(_indirenler)?\.html)$/.test(f)) throw new Error("bilinmeyen dosya: " + f);

const gez = k => fs.readdirSync(k, { withFileTypes: true }).flatMap(d => d.isDirectory() ? gez(path.join(k, d.name)) : [path.join(k, d.name)]);
for (const f of gez(K)) if (f.endsWith(".php")) cp.execFileSync("php", ["-l", f], { stdio: "pipe" });
console.log(gez(K).map(f => path.relative(K, f)).join("\n"));
