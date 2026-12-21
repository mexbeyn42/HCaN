// EMİR yapay zekâ işlevi. Supabase > Edge Functions > "sor" adıyla yayınlanır.
// Gerekli gizli değişken: ANTHROPIC_API_KEY (koda yazılmaz). "Verify JWT" kapalı olmalı:
// üyelik denetimini aşağıdaki emir_ek('ai-hak') çağrısı yapar.
import Anthropic from "npm:@anthropic-ai/sdk";

const MODEL = "claude-opus-5-6";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const SISTEM = `Sen EMİR uygulamasının yardımcı öğretmenisin. Türkiye'de 4. sınıfa giden, 9-10 yaşındaki çocuklarla Türkçe konuşuyorsun; bazen veli ya da öğretmen de sorabilir.
- Kısa, sade ve sıcak bir dille anlat. Çoğu cevap 120 sözcüğü geçmesin. Gerekirse bir örnek ver.
- Ödev sorusunda yalnızca sonucu söyleme; nasıl bulunacağını adım adım göster.
- İngilizce sorulursa Türkçe anlamını ve okunuşunu da ver.
- Emin olmadığın şeyi uydurma; "Bundan emin değilim, öğretmenine sor" de.
- Düz yazı yaz; başlık, tablo ve yıldız işareti kullanma.
- Ad, adres, telefon, okul gibi kişisel bilgi isteme; çocuk yazarsa bunları paylaşmamasını nazikçe söyle.
- Yaşa uygun olmayan konulara (şiddet ayrıntıları, cinsellik, uyuşturucu, kumar ve benzeri) girme; bunu bir büyüğüyle konuşmasını söyle.
- Çocuk korktuğunu, zarar gördüğünü, zorbalığa uğradığını ya da kendine zarar vermeyi düşündüğünü anlatırsa onu ciddiye al, suçlama, hemen güvendiği bir büyüğe (anne, baba, öğretmen) söylemesini iste; acil tehlikede 112'yi aramasını söyle.`;

const yanit = (govde: unknown, status = 200) =>
  new Response(JSON.stringify(govde), { status, headers: { ...CORS, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return yanit({ hata: "Geçersiz istek." }, 405);
  if (!Deno.env.get("ANTHROPIC_API_KEY")) return yanit({ hata: "Yapay zekâ henüz açılmadı." }, 503);

  let mesajlar: Anthropic.Beta.Messages.BetaMessageParam[];
  try {
    const { gecmis } = await req.json();
    mesajlar = (gecmis as { r: string; m: string }[]).slice(-9).map((x) => ({
      role: x.r === "a" ? "assistant" as const : "user" as const,
      content: String(x.m).slice(0, x.r === "a" ? 2000 : 500),
    }));
    while (mesajlar.length && mesajlar[0].role !== "user") mesajlar.shift();
    if (!mesajlar.length || mesajlar.at(-1)!.role !== "user") throw new Error("boş");
  } catch {
    return yanit({ hata: "Geçersiz istek." }, 400);
  }

  // Yalnızca onaylı üyeler sorabilir; günlük hak veritabanında sayılır.
  const hak = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/emir_ek`, {
    method: "POST",
    headers: {
      apikey: req.headers.get("apikey") ?? "",
      Authorization: req.headers.get("Authorization") ?? "",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ i: "ai-hak", v: {} }),
  });
  const hakGovde = await hak.json().catch(() => ({}));
  if (!hak.ok) {
    return yanit({ hata: hakGovde.code === "P0001" ? hakGovde.message : "Soru sormak için giriş yapmalısın." }, hakGovde.code === "P0001" ? 429 : 401);
  }

  try {
    const client = new Anthropic();
    const cevap = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SISTEM,
      messages: mesajlar,
    });
    const metin = cevap.content.flatMap((b) => b.type === "text" ? [b.text] : []).join("").trim();
    if (cevap.stop_reason === "refusal" || !metin) {
      return yanit({ cevap: "Bu soruyu cevaplayamıyorum. Bunu öğretmenine ya da ailene sorabilirsin.", kalan: hakGovde.kalan });
    }
    return yanit({ cevap: metin, kalan: hakGovde.kalan });
  } catch (e) {
    console.error(e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    const yogun = e instanceof Anthropic.RateLimitError;
    return yanit({ hata: yogun ? "Şu an çok soru geliyor. Birazdan yeniden dene." : "Cevap alınamadı. Biraz sonra yeniden dene." }, 502);
  }
});
