// EMİR: telefona mesaj bildirimi (Web Push). Supabase > Edge Functions'a "bildir" adıyla yayınlanır.
// "Verify JWT" ayarı KAPALI olmalı: kimlik denetimini aşağıdaki kod yapar.
// Bildirimde mesaj içeriği gönderilmez; telefonda yalnızca "yeni mesajın var" yazar.
import { createClient } from "npm:@supabase/supabase-js@2";

const gizli = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default;
const db = createClient(Deno.env.get("SUPABASE_URL")!, gizli, { auth: { persistSession: false } });
const BASLIK = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "authorization, apikey, content-type, x-client-info",
};
const cevap = (govde: unknown, durum = 200) => new Response(JSON.stringify(govde), { status: durum, headers: { ...BASLIK, "content-type": "application/json" } });
const b64 = (v: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(v))).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
const metin = (o: unknown) => b64(new TextEncoder().encode(JSON.stringify(o)));

async function rpc(i: string, v: unknown = {}) {
  const { data, error } = await db.rpc("emir_push", { i, v });
  if (error) throw new Error(error.message);
  return data;
}

async function anahtar() {
  const var_ = await rpc("anahtar");
  if (var_.genel) return var_;
  const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  return await rpc("anahtar-yaz", { genel: b64(await crypto.subtle.exportKey("raw", k.publicKey)), ozel: await crypto.subtle.exportKey("jwk", k.privateKey) });
}

async function yolla(adres: string, a: { genel: string; ozel: JsonWebKey }, omur = 86400) {
  const k = await crypto.subtle.importKey("jwk", a.ozel, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const govde = metin({ typ: "JWT", alg: "ES256" }) + "." + metin({ aud: new URL(adres).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: "https://mexbeyn42.github.io/HCaN/" });
  const imza = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, new TextEncoder().encode(govde));
  const r = await fetch(adres, { method: "POST", headers: { Authorization: `vapid t=${govde}.${b64(imza)}, k=${a.genel}`, TTL: String(omur), Urgency: "high" }, redirect: "manual", signal: AbortSignal.timeout(10000) });
  await r.body?.cancel();
  // Abonelik iptal edilmişse kayıt silinir.
  if (r.status === 404 || r.status === 410) await rpc("sil", { e: adres });
  return r.status;
}

Deno.serve(async (istek) => {
  if (istek.method === "OPTIONS") return new Response("ok", { headers: BASLIK });
  try {
    const v = await istek.json().catch(() => ({}));
    // Zamanlanmış haber (iftar, kandil, bayram): veritabanındaki zamanlayıcı kendi jetonuyla çağırır. Yazıyı cihaz kendisi yazar.
    if (v.is === "zaman") {
      const { l } = await rpc("zaman", { jeton: typeof v.jeton === "string" ? v.jeton : "" });
      if (!l.length) return cevap({ gonderildi: 0 });
      const a = await anahtar(); let n = 0;
      for (let i = 0; i < l.length; i += 50) n += (await Promise.all(l.slice(i, i + 50).map((e: string) => yolla(e, a, 240).catch(() => 0)))).filter((d) => d >= 200 && d < 300).length;
      return cevap({ gonderildi: n });
    }
    const jeton = (istek.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
    const { data } = await db.auth.getUser(jeton);
    if (!data?.user) return cevap({ hata: "Giriş gerekli." }, 401);
    const a = await anahtar();
    if (v.is === "anahtar") return cevap({ k: a.genel });
    const kanal = v.is === "deneme" ? "deneme" : v.kanal === "iletisim" ? "iletisim" : "ozel";
    const { l } = await rpc("hedef", { kimden: data.user.id, id: typeof v.id === "string" && /^[0-9a-f-]{36}$/.test(v.id) ? v.id : "", kanal });
    const durumlar = await Promise.all(l.map((e: string) => yolla(e, a).catch(() => 0)));
    return cevap({ gonderildi: durumlar.filter((d) => d >= 200 && d < 300).length, toplam: l.length });
  } catch (x) {
    console.error(x);
    return cevap({ hata: "Bildirim gönderilemedi." }, 500);
  }
});
