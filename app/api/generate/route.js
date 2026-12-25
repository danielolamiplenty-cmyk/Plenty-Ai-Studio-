export async function GET(req) {
  const u = new URL(req.url).searchParams;
  const prompt = u.get("prompt") || "a red car";
  const width = u.get("width") || "720";
  const height = u.get("height") || "1280";
  const seed = u.get("seed") || String(Date.now());
  const image = u.get("image");
  const raw = String(u.get("model") || "flux").toLowerCase();

  const chains = {
    gptimage: ["gptimage-large", "gptimage"],
    chatgpt: ["gptimage-large", "gptimage"],
    nanobanana: ["nanobanana-pro", "nanobanana"],
    gemini: ["nanobanana-pro", "nanobanana"],
    kontext: ["kontext", "nanobanana-pro"],
    turbo: ["flux"],
    carbon: ["flux"],
    flux: ["zimage", "flux"],
    argon: ["zimage", "flux"],
  };
  const models = chains[raw] || [raw];

  const key = process.env.POLLINATIONS_KEY || process.env.POLLINATIONS_API_KEY;
  if (!key) return new Response("ERROR: No API key found", { status: 500 });

  let lastError = "";
  for (const model of models) {
    let url = "https://gen.pollinations.ai/image/" + encodeURIComponent(prompt)
      + "?model=" + encodeURIComponent(model)
      + "&width=" + width + "&height=" + height
      + "&seed=" + seed + "&nologo=true";
    if (model.startsWith("gptimage")) url += "&quality=high";
    if (image) url += "&image=" + encodeURIComponent(image);

    try {
      const res = await fetch(url, { headers: { Authorization: "Bearer " + key } });
      if (res.ok) {
        return new Response(await res.arrayBuffer(), {
          headers: { "Content-Type": res.headers.get("content-type") || "image/jpeg" }
        });
      }
      lastError = model + " " + res.status + ": " + (await res.text()).slice(0, 200);
    } catch (e) {
      lastError = model + " crash: " + e.message;
    }
  }
  return new Response("POLLINATIONS ERROR " + lastError, { status: 502 });
}
